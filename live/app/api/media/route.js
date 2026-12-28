import { anon, service } from '../../../lib/supabase';

export const dynamic = 'force-dynamic';

// The property-media bucket is private. An anonymous visitor cannot mint a
// signed URL, so this server route does it with the service key and redirects.
//
// The service key signs ANY path in the project, so the path has to be checked
// first: it must be a real row in property_media, and the unit it belongs to
// must be published. Before this check, /api/media?p=<any path> returned a
// working link for any object in the bucket, including the photos of a unit
// still in review.
//
// The check runs as the anonymous visitor, not as the service key, so the
// answer comes from the same policy a browser would hit: property_media's
// select policy only returns rows whose unit is published. The service key is
// used for the signing step alone.
const SAFE_PATH = /^[A-Za-z0-9][A-Za-z0-9._/-]{0,300}$/;

function bad(status, text) {
  return new Response(text, { status });
}

export async function GET(req) {
  const p = new URL(req.url).searchParams.get('p');
  if (!p || p.includes('..') || p.startsWith('/') || !SAFE_PATH.test(p)) {
    return bad(400, 'bad path');
  }

  try {
    const { data: media, error: mediaError } = await anon()
      .from('property_media')
      .select('property_id')
      .eq('storage_path', p)
      .limit(1);
    if (mediaError || !media || media.length === 0) return bad(404, 'not found');

    const { data, error } = await service()
      .storage.from('property-media')
      .createSignedUrl(p, 600);
    if (error || !data || !data.signedUrl) return bad(404, 'not found');
    return Response.redirect(data.signedUrl, 302);
  } catch (e) {
    return bad(503, 'media unavailable');
  }
}
