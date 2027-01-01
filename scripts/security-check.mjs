#!/usr/bin/env node
// Fails the build when a published page loses its security block, gets an
// inline script back (which a <meta> CSP cannot allow without weakening the
// whole policy), or points at a file that is not there.
//
// Run by hand:   node scripts/security-check.mjs
// Run in CI:     .github/workflows/security.yml
//
// The list is explicit, not a glob: a new published page is a decision, and
// adding it here is that decision. live/ is checked by its own headers
// (live/next.config.mjs), so only its static screens are listed.

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const PAGES = [
  // the public site GitHub Pages serves from the root
  'index.html', 'about.html', 'activity.html', 'add.html', 'admin.html', 'areas.html',
  'assistant.html', 'commission.html', 'contact.html', 'dash.html', 'feed.html',
  'filters.html', 'finishing.html', 'leads.html', 'listings.html', 'login.html',
  'map.html', 'notifications.html', 'owner.html', 'profile.html', 'queue.html',
  'requests.html', 'saved.html', 'team.html', 'unit.html',
  // the team screens
  'v25/index.html', 'v25/app.html',
  'v26/add.html', 'v26/today.html',
  'v27/clients.html', 'v27/review.html', 'v27/viewings.html',
  // live/ screens served by Next itself; the app's headers are in next.config.mjs
  'live/public/index.html', 'live/public/units.html',
];

const root = resolve(dirname(new URL(import.meta.url).pathname), '..');
const problems = [];

for (const page of PAGES) {
  const path = join(root, page);
  if (!existsSync(path)) { problems.push(`${page}: missing`); continue; }
  const html = readFileSync(path, 'utf8');

  if (!/<!-- security:start/.test(html)) problems.push(`${page}: no security block`);
  const csp = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/i);
  if (!csp) problems.push(`${page}: no Content-Security-Policy meta`);
  else {
    const policy = csp[1];
    for (const must of ["default-src 'self'", "base-uri 'self'", "object-src 'none'"]) {
      if (!policy.includes(must)) problems.push(`${page}: CSP is missing ${must}`);
    }
    if (/unsafe-eval/.test(policy)) problems.push(`${page}: CSP allows unsafe-eval`);
  }
  if (!/<meta name="referrer" content="strict-origin-when-cross-origin">/i.test(html)) {
    problems.push(`${page}: no referrer meta`);
  }
  if (!/security\.js/.test(html)) problems.push(`${page}: clickjacking guard not included`);

  // inline scripts cannot be allowed by a meta CSP without 'unsafe-inline'
  const inline = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, attrs, body]) => !/\bsrc=/i.test(attrs) && body.trim().length > 0);
  if (inline.length) problems.push(`${page}: ${inline.length} inline script(s) — move them to a file`);

  // every same-origin script/stylesheet must exist, or the page is dead on arrival
  for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)) {
    const src = m[1].split('?')[0];
    if (/^(https?:)?\/\//.test(src)) continue;
    const target = resolve(dirname(path), src);
    // data.js is a Next route (live/app/data.js/route.js), not a file next to
    // the page, so it is served and not stored.
    const asRoute = join(root, 'live/app', src.replace(/^\/+/, ''), 'route.js');
    if (!existsSync(target) && !existsSync(asRoute)) problems.push(`${page}: script not found: ${src}`);
  }
  for (const m of html.matchAll(/<link\b[^>]*\bhref="([^"]+)"/gi)) {
    const href = m[1];
    if (/^(https?:)?\/\//.test(href) || href.startsWith('data:')) continue;
    const target = resolve(dirname(path), href.split('?')[0]);
    if (!existsSync(target)) problems.push(`${page}: stylesheet not found: ${href}`);
  }
}

for (const required of ['security.js', '.gitleaks.toml', 'live/.env.example', '.github/dependabot.yml']) {
  if (!existsSync(join(root, required))) problems.push(`${required}: missing`);
}

if (problems.length) {
  console.error('security-check: ' + problems.length + ' problem(s)');
  for (const p of problems) console.error('  - ' + p);
  process.exit(1);
}
console.log('security-check: ' + PAGES.length + ' pages clean');
