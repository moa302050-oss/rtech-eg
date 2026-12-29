import { listUnits } from '../../lib/properties';
import { envState } from '../../lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  const env = envState();
  let units = [];
  let error = null;
  try {
    units = await listUnits();
  } catch (e) {
    error = e && e.message ? e.message : String(e);
  }
  // public endpoint: it answers whether the deployment is wired, not what the
  // database said when it was not. An error message here is a schema map.
  return Response.json({ env, ok: !error, count: units.length });
}
