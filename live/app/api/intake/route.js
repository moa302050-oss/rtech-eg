import { anon } from '../../../lib/supabase';
import { buildOwner, buildSearch } from '../../../lib/intake';
import { rejectForeignOrigin, rejectNonJson } from '../../../lib/origin';

export const dynamic = 'force-dynamic';

function bad(message, status = 400) {
  return Response.json({ ok: false, error: message }, { status });
}

export async function POST(req) {
  const foreign = rejectForeignOrigin(req);
  if (foreign) return foreign;
  const notJson = rejectNonJson(req);
  if (notJson) return notJson;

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
    // the database's own words stay on the server: a constraint name or a
    // policy message is a map of the schema for whoever reads the answer
    return Response.json({ ok: false, error: msg }, { status: 502 });
  }

  // Anon may insert but not select, and the code is issued by the database, so
  // it is read back through one narrow function that answers only the caller
  // who knows the idempotency key and the phone number on that row. If the read
  // fails the answer is null, never a code the browser made up: a wrong code
  // fails silently at the status page, a missing one is honest.
  let code = null;
  try {
    const { data } = await sb.rpc('claim_intake_code', {
      p_kind: kind,
      p_idempotency_key: idempotencyKey,
      p_phone: built.phone,
    });
    if (data) code = data;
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
