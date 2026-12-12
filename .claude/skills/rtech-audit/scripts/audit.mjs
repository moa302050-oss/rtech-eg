#!/usr/bin/env node
/**
 * R-TECH audit — checks a page against the rules in .claude/skills.
 * Usage: node .claude/skills/rtech-audit/scripts/audit.mjs [path]
 * Exit: 0 = no failures, 1 = at least one FAIL.
 * Zero dependencies. Node 18+.
 */
import fs from 'node:fs';
import path from 'node:path';

const target = process.argv[2] || 'v2/index.html';
const SIZE_BUDGET = 1_250_000;

if (!fs.existsSync(target)) {
  console.error(`audit: file not found: ${target}`);
  process.exit(2);
}

const raw = fs.readFileSync(target, 'utf8');
const bytes = Buffer.byteLength(raw, 'utf8');

const styleBlocks = [...raw.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]);
const css = styleBlocks.join('\n');

// Markup and text with HTML comments removed — rules apply to what ships.
const noComments = raw.replace(/<!--[\s\S]*?-->/g, '');
const textOnly = noComments
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ');

const results = [];
const pass = (id, detail = '') => results.push({ level: 'PASS', id, detail });
const fail = (id, detail = '') => results.push({ level: 'FAIL', id, detail });
const open = (id, detail = '') => results.push({ level: 'OPEN', id, detail });
const note = (id, detail = '') => results.push({ level: 'NOTE', id, detail });

/* 1 — core palette still present */
const PALETTE = {
  '--bg': '#08090B', '--bg2': '#0B0C0F', '--card': '#0E0F12', '--card2': '#121316',
  '--gold': '#E7C9A5', '--gold-l': '#F4E4D2', '--gold-d': '#9C9088',
  '--tx': '#FAF8F4', '--mut': '#918E88',
};
const cssUp = css.toUpperCase();
const missingTokens = Object.entries(PALETTE).filter(([k, v]) => !cssUp.includes(v)).map(([k, v]) => `${k}=${v}`);
if (missingTokens.length === 0) pass('palette', 'current tokens present');
else note('palette', `changed since this check was written: ${missingTokens.join(', ')} — update rtech-design-system if that was deliberate`);

/* 2 — no navy / blue-dominant dark colours */
const hexes = [...css.matchAll(/#([0-9A-Fa-f]{6})\b/g)].map(m => m[1].toUpperCase());
const KNOWN_NAVY = []; // v4 palette is neutral near-black; any blue-dominant dark is now a real finding
const navies = [...new Set(hexes)].filter(h => {
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return b > r + 45 && b > g + 25 && b < 150 && r < 90;
});
const newNavies = navies.filter(h => !KNOWN_NAVY.includes(h));
const knownNavies = navies.filter(h => KNOWN_NAVY.includes(h));
if (navies.length === 0) pass('blue-tints', 'no blue-dominant dark colour');
else note('blue-tints', `blue-tinted dark colours in use: ${navies.map(h => '#' + h).join(', ')} — design is the owner's call; flag it, do not block`);

/* 3 — no emoji */
const emoji = [...new Set(noComments.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/gu) || [])];
if (emoji.length === 0) pass('emoji', 'no emoji in markup');
else note('emoji', `emoji found: ${emoji.join(' ')} — renders differently per device; prefer inline SVG`);

/* 4 — banned phrases */
const BANNED = ['ضمان', 'مضمون', 'أول منصة', 'الأولى في مصر', 'حصري', 'موثّق'];
const hits = BANNED.filter(p => textOnly.includes(p));
if (hits.length === 0) pass('banned-phrases', 'none of the banned phrases appear');
else fail('banned-phrases', `found: ${hits.join(' · ')}`);

/* 5 — fee model */
const feeChecks = [
  ['0%', /0%/],
  ['1%', /(^|[^\d])1%/],
  ['half month', /(نصف شهر|&frac12;|½)/],
  ['after the contract', /بعد إتمام التعاقد/],
];
const feeMissing = feeChecks.filter(([, re]) => !re.test(noComments)).map(([n]) => n);
if (feeMissing.length === 0) pass('fees', '0% owner / 1% resale / half month tenant, after closing');
else fail('fees', `missing: ${feeMissing.join(', ')}`);

/* 6 — sample-data sentence */
const SAMPLE = 'الوحدات المعروضة في هذا النموذج بيانات تجريبية وليست عروضاً حقيقية';
if (textOnly.includes(SAMPLE)) pass('sample-label', 'footer sample-data sentence present');
else fail('sample-label', 'footer sample-data sentence missing or reworded');

/* 7 — description-search demo label */
if (textOnly.includes('واجهة تجريبية')) pass('demo-label', 'demo label present on the description search');
else fail('demo-label', '«دي واجهة تجريبية» missing from the description search block');

/* 8 — in-page anchors resolve */
const ids = new Set([...noComments.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
const anchorRefs = [...noComments.matchAll(/href="#([^"]+)"/g)].map(m => m[1]);
const badAnchors = [...new Set(anchorRefs.filter(a => a && !ids.has(a)))];
if (!ids.has('main')) badAnchors.push('main');
if (badAnchors.length === 0) pass('anchors', `${anchorRefs.length} in-page links resolve`);
else fail('anchors', `broken: ${badAnchors.map(a => '#' + a).join(', ')}`);

/* 9 — local .html links exist */
const KNOWN_GAPS = ['unit.html', 'listings.html', 'contact.html']; // pages not built yet; contact.html is the dead waLink fallback
const dir = path.dirname(target);
const scriptText = [...noComments.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).join('\n');
const htmlRefs = [...noComments.matchAll(/href="([^"#:?]+\.html)(?:[?#][^"]*)?"/g)].map(m => m[1]);
const jsRefs = [...scriptText.matchAll(/["']([A-Za-z0-9_.-]+\.html)(?:[?#][^"']*)?["']/g)].map(m => m[1]);
const localLinks = [...new Set([...htmlRefs, ...jsRefs])];
const missingLinks = localLinks.filter(l => !fs.existsSync(path.join(dir, l)));
const unexpected = missingLinks.filter(l => !KNOWN_GAPS.includes(l));
const knownMissing = missingLinks.filter(l => KNOWN_GAPS.includes(l));
if (unexpected.length) fail('local-links', `missing target: ${unexpected.join(', ')}`);
if (knownMissing.length) open('local-links', `not built yet: ${knownMissing.join(', ')}`);
if (!missingLinks.length) pass('local-links', `${localLinks.length} local links resolve`);

/* 10 — nav stays on the page */
const navBlocks = [...noComments.matchAll(/<nav[^>]*>([\s\S]*?)<\/nav>/gi)].map(m => m[1]);
const navLinks = navBlocks.flatMap(b => [...b.matchAll(/<a[^>]*href="([^"]*)"/g)].map(m => m[1]));
const navOff = navLinks.filter(h => !h.startsWith('#'));
if (navLinks.length === 0) fail('nav', 'no nav links found');
else if (navOff.length === 0) pass('nav', `${navLinks.length} nav items, all in-page anchors`);
else fail('nav', `nav leaves the page: ${navOff.join(', ')}`);

/* 11 — head essentials */
const head = raw.slice(0, raw.indexOf('</head>'));
const headChecks = [
  ['lang/dir', /<html[^>]*lang="ar"[^>]*dir="rtl"|<html[^>]*dir="rtl"[^>]*lang="ar"/],
  ['title', /<title>[^<]+<\/title>/],
  ['description', /<meta\s+name="description"\s+content="[^"]+"/],
  ['og:title', /property="og:title"/],
  ['og:image', /property="og:image"/],
  ['theme-color', /name="theme-color"/],
];
const headMissing = headChecks.filter(([, re]) => !re.test(head)).map(([n]) => n);
if (headMissing.length === 0) pass('head', 'lang/dir, title, description, og, theme-color');
else fail('head', `missing: ${headMissing.join(', ')}`);

/* 12 — one file, no libraries */
if (styleBlocks.length === 1) pass('single-style', 'one style block');
else fail('single-style', `${styleBlocks.length} style blocks`);
if (/<script[^>]+\ssrc=/.test(raw)) fail('no-external-js', 'external <script src> found');
else pass('no-external-js', 'inline scripts only');

/* 13 — WhatsApp */
if (/wa\.me\/201092694195|WA_NUMBER\s*=\s*"201092694195"/.test(noComments)) pass('whatsapp', 'number present');
else fail('whatsapp', 'WhatsApp number missing');

/* 14 — size */
if (bytes <= SIZE_BUDGET) pass('size', `${bytes.toLocaleString('en-US')} bytes`);
else fail('size', `${bytes.toLocaleString('en-US')} bytes, budget ${SIZE_BUDGET.toLocaleString('en-US')}`);

/* 15 — motion craft: name the properties, never enter from nothing */
const allTransitions = [...css.matchAll(/transition\s*:\s*all\b/gi)];
if (allTransitions.length === 0) pass('transition-all', 'no rule transitions every property');
else fail('transition-all', `${allTransitions.length} rule(s) use transition:all — name the properties (rtech-motion-craft)`);

const zeroScale = [...css.matchAll(/scale\(\s*0\s*\)/g)];
if (zeroScale.length === 0) pass('scale-zero', 'nothing enters from scale(0)');
else fail('scale-zero', `${zeroScale.length} rule(s) animate from scale(0) — start at .95 with opacity:0 (rtech-motion-craft)`);

/* 16 — hover rules that move a transform need a pointer guard */
const ruleChunks = css.split('}').map(c => c.trim()).filter(Boolean);
const hoverTransform = ruleChunks.filter(c => {
  const i = c.indexOf('{');
  if (i < 0) return false;
  return c.slice(0, i).includes(':hover') && /transform\s*:/.test(c.slice(i + 1));
});
const guarded = /@media\s*\(\s*hover\s*:\s*hover\s*\)/.test(css);
if (hoverTransform.length === 0) pass('hover-guard', 'no hover rule moves a transform');
else if (guarded) note('hover-guard', `${hoverTransform.length} hover rules move a transform; a pointer guard exists — confirm each one is inside it`);
else note('hover-guard', `${hoverTransform.length} hover rules move a transform with no @media (hover:hover) guard — a tap fires them on a phone (rtech-motion-craft)`);

/* report */
const order = { FAIL: 0, OPEN: 1, NOTE: 2, PASS: 3 };
results.sort((a, b) => order[a.level] - order[b.level]);
const counts = results.reduce((acc, r) => (acc[r.level] = (acc[r.level] || 0) + 1, acc), {});
const mark = { PASS: 'PASS', FAIL: 'FAIL', OPEN: 'OPEN', NOTE: 'NOTE' };

console.log(`\nR-TECH audit · ${target} · ${bytes.toLocaleString('en-US')} bytes\n`);
for (const r of results) {
  if (r.level === 'PASS') continue;
  console.log(`${mark[r.level]}  ${r.id}${r.detail ? ' — ' + r.detail : ''}`);
}
console.log(`\n${counts.PASS || 0} passed · ${counts.FAIL || 0} failed · ${counts.OPEN || 0} open · ${counts.NOTE || 0} notes\n`);

process.exit(counts.FAIL ? 1 : 0);
