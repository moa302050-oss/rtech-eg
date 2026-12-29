import { anon } from '../../../lib/supabase';
import { e164Egypt } from '../../../lib/intake';

export const dynamic = 'force-dynamic';

// The unit page asks for a consent tick before the WhatsApp hand-off.
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch (e) {
    return Response.json({ ok: false, error: 'bad json' }, { status: 400 });
  }
  const code = String(body.code || '').trim().slice(0, 20);
  // the only codes that exist: RT-401 style unit codes
  if (!/^RT-[A-Za-z0-9-]{1,16}$/.test(code)) {
    return Response.json({ ok: false, error: 'code required' }, { status: 400 });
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
  if (error) return Response.json({ ok: false, error: error.message }, { status: 502 });
  return Response.json({ ok: true });
}
