// The pages GitHub Pages serves, and the policy each one carries.
//
// One list, imported by both the check and the fixer, so the two can never
// disagree about which pages matter. A new published page is a decision: adding
// it here is that decision.
//
// live/ is a Next app and sends real headers from live/next.config.mjs; only its
// static screens under live/public are listed here.

export const PAGES = [
  // the public site GitHub Pages serves from the root
  'index.html', 'about.html', 'activity.html', 'add.html', 'admin.html', 'areas.html',
  'assistant.html', 'commission.html', 'contact.html', 'dash.html', 'feed.html',
  'filters.html', 'finishing.html', 'leads.html', 'listings.html', 'login.html',
  'map.html', 'profile.html', 'owner.html', 'queue.html', 'requests.html',
  'saved.html', 'team.html', 'unit.html', 'notifications.html',
  // the team screens
  'v25/index.html', 'v25/app.html',
  'v26/add.html', 'v26/today.html', 'v26/login.html', 'v26/clients.html',
  'v26/review.html', 'v26/viewings.html', 'v26/screen.html',
  'v27/clients.html', 'v27/review.html', 'v27/viewings.html',
  // live/ screens served by Next itself
  'live/public/index.html', 'live/public/units.html',
];

// The policy the site's own pages carry. server.arcgisonline.com is the map's
// tiles; the supabase project is where the console reads and writes.
const ROOT = "default-src 'self'; base-uri 'self'; object-src 'none'; frame-src 'none'; "
  + "script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; "
  + "img-src 'self' data: blob: https://zatusueldzfqyhtvhazp.supabase.co https://server.arcgisonline.com; "
  + "connect-src 'self' https://zatusueldzfqyhtvhazp.supabase.co wss://zatusueldzfqyhtvhazp.supabase.co https://server.arcgisonline.com; "
  + "form-action 'self' https://wa.me; manifest-src 'self'";

// The team screens sign in through supabase-js from jsDelivr, so they need that
// one extra script origin and nothing else.
const CONSOLE = "default-src 'self'; base-uri 'self'; object-src 'none'; frame-src 'none'; "
  + "script-src 'self' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; font-src 'self' data:; "
  + "img-src 'self' data: blob: https://zatusueldzfqyhtvhazp.supabase.co https://server.arcgisonline.com; "
  + "connect-src 'self' https://zatusueldzfqyhtvhazp.supabase.co wss://zatusueldzfqyhtvhazp.supabase.co; "
  + "form-action 'self'";

// live/public pages load the Google fonts and talk to their own /api routes.
const LIVE = "default-src 'self'; base-uri 'self'; object-src 'none'; frame-src 'none'; "
  + "script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
  + "font-src 'self' https://fonts.gstatic.com data:; "
  + "img-src 'self' data: blob: https://zatusueldzfqyhtvhazp.supabase.co; "
  + "connect-src 'self' https://zatusueldzfqyhtvhazp.supabase.co wss://zatusueldzfqyhtvhazp.supabase.co; "
  + "form-action 'self' https://wa.me";

export function policyFor(page) {
  if (page.startsWith('live/')) return LIVE;
  if (page.startsWith('v2')) return CONSOLE;
  return ROOT;
}

// Where the clickjacking guard sits, relative to the page that includes it.
export function guardPathFor(page) {
  const depth = page.split('/').length - 1;
  return depth === 0 ? 'security.js' : '../'.repeat(depth) + 'security.js';
}
