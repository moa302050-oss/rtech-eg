import { listUnits } from '../../lib/properties';

export const dynamic = 'force-dynamic';

// Drop-in replacement for the demo's data.js: same global, real rows.
export async function GET() {
  let units = [];
  let error = null;
  try {
    units = await listUnits();
  } catch (e) {
    error = e && e.message ? e.message : String(e);
  }
  const body =
    '/* R-TECH live · public_properties */\n' +
    'window.RT_UNITS=' + JSON.stringify(units) + ';\n' +
    'window.RT_LIVE=' + JSON.stringify({ source: 'supabase', count: units.length, error, at: new Date().toISOString() }) + ';\n';
  return new Response(body, {
    headers: {
      'content-type': 'application/javascript; charset=utf-8',
      'cache-control': 'no-store, must-revalidate',
    },
  });
}
