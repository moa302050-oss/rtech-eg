import { anon } from '../../../lib/supabase';
import { e164Egypt } from '../../../lib/intake';
import { rejectForeignOrigin, rejectNonJson } from '../../../lib/origin';

export const dynamic = 'force-dynamic';

// The unit page asks for a consent tick before the WhatsApp hand-off.
//
// The phone is optional here because the tick sits in a modal with no phone
// field: the unit page sends the code and the policy version only. A row with
// no phone is a weaker record than one with a phone (see the open item in
// docs/SECURITY-CHECKLIST.md, أ9), and it is what the page actually collects,
// so the server stores exactly that instead of inventing a number.
export async function POST(req) {
  const foreign = rejectForeignOrigin(req);
  if (foreign) return foreign;
  const notJson = rejectNonJson(req);
  if (notJson) return notJson;

  let body;
  try {
    body = await req.json();
  } catch (e) {
    return Response.json({ ok: false, error: 'طلب غير مقروء.' }, { status: 400 });
  }
  const code = String(body.code || '').trim().slice(0, 20);
  // the only codes that exist: RT-401 style unit codes
  if (!/^RT-[A-Za-z0-9-]{1,16}$/.test(code)) {
    return Response.json({ ok: false, error: 'كود الوحدة مطلوب.' }, { status: 400 });
  }
  const { error } = await anon().from('contact_consents').insert({
    profile_id: null,
    phone: e164Egypt(body.phone),
    scope: 'fees',
    policy_version: String(body.policy_version || 'v1').slice(0, 20),
    granted: true,
    source: 'unit',
    property_code: code,
  });
  if (error) {
    // the database's own words stay on the server: a constraint name or a
    // policy message is a map of the schema for whoever reads the answer.
    const msg = /rate/i.test(error.message)
      ? 'استنى شوية قبل ما تبعت تاني.'
      : 'مش قادرين نسجل الموافقة دلوقتي. جرب تاني بعد شوية.';
    return Response.json({ ok: false, error: msg }, { status: 502 });
  }
  return Response.json({ ok: true });
}
