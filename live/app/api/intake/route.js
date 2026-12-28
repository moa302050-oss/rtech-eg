import { anon, service } from '../../../lib/supabase';
import { buildOwner, buildSearch } from '../../../lib/intake';

export const dynamic = 'force-dynamic';

function bad(message, status = 400) {
  return Response.json({ ok: false, error: message }, { status });
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch (e) {
    return bad('طلب غير مقروء.');
  }
  const kind = body && body.kind;
  const idempotencyKey = String((body && body.idempotency_key) || '').slice(0, 64);
  if (!idempotencyKey) return bad('مفتاح التكرار ناقص.');

  const built = kind === 'owner'
    ? buildOwner(body.data, idempotencyKey)
    : kind === 'search'
      ? buildSearch(body.data, idempotencyKey)
      : { error: 'نوع الطلب غير معروف.' };
  if (built.error) return bad(built.error);

  const table = kind === 'owner' ? 'owner_requests' : 'search_requests';
  const sb = anon();

  // Insert as the anonymous visitor: RLS decides what is allowed.
  const { error } = await sb.from(table).insert(built.row);
  if (error) {
    const msg = /rate/i.test(error.message)
      ? 'استنى شوية قبل ما تبعت طلب تاني.'
      : 'مش قادرين نسجل الطلب دلوقتي. جرب تاني بعد شوية.';
    return Response.json({ ok: false, error: msg, detail: error.message }, { status: 502 });
  }

  // Anon may insert but not select, and the code is issued by the database, so
  // the only way to read it back is the service key, matched by the visitor's
  // own idempotency key. If that read fails the answer is null, never a code
  // the browser made up: a wrong code is worse than none, it fails silently at
  // the status page.
  let code = null;
  try {
    const admin = service();
    if (kind === 'owner') {
      const { data } = await admin
        .from('owner_requests')
        .select('tracking_code,created_at')
        .eq('idempotency_key', idempotencyKey)
        .maybeSingle();
      if (data) code = data.tracking_code;
    } else {
      const { data } = await admin
        .from('search_requests')
        .select('reference_code,created_at')
        .eq('idempotency_key', idempotencyKey)
        .maybeSingle();
      if (data) code = data.reference_code;
    }
  } catch (e) {
    // The row is in. The code is a nicety; the WhatsApp handoff still works.
  }

  // Consent row, same insert rules the form always had.
  if (body.consent) {
    try {
      await sb.from('contact_consents').insert({
        profile_id: null,
        phone: built.phone,
        scope: 'whatsapp',
        policy_version: String(body.policy_version || 'v1').slice(0, 20),
        granted: true,
        source: 'form',
        property_code: kind === 'owner' ? null : (body.property_code || null),
        search_request_code: kind === 'search' ? code : null,
      });
    } catch (e) {
      // Consent capture never blocks the request itself.
    }
  }

  return Response.json({ ok: true, kind, code });
}
