import { service } from '../../../lib/supabase';

export const dynamic = 'force-dynamic';

// The property-media bucket is private. An anonymous visitor cannot mint a
// signed URL, so this server route does it with the service key and redirects.
export async function GET(req) {
  const p = new URL(req.url).searchParams.get('p');
  if (!p || p.includes('..')) return new Response('bad path', { status: 400 });
  try {
    const { data, error } = await service().storage.from('property-media').createSignedUrl(p, 600);
    if (error || !data || !data.signedUrl) return new Response('not found', { status: 404 });
    return Response.redirect(data.signedUrl, 302);
  } catch (e) {
    return new Response('media unavailable', { status: 503 });
  }
}
