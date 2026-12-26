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
  return Response.json({
    env,
    count: units.length,
    sample: units.slice(0, 3).map((u) => ({ code: u.code, price: u.price, area: u.area, deal: u.deal, imgs: u.imgs[0] })),
    error,
  });
}
