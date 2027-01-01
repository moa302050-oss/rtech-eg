#!/usr/bin/env node
// Put back what the security check requires, and nothing else.
//
//   node scripts/security-fix.mjs            # every published page
//   node scripts/security-fix.mjs a.html b.html
//   node scripts/security-fix.mjs --quiet    # one line per page it touched
//
// It only ever ADDS: the security block (CSP meta + referrer meta) and the
// clickjacking guard script tag. It never rewrites a policy that is already
// there, never moves a script, never touches copy, markup or design. Run it
// twice and the second run does nothing.
//
// What it cannot fix, it names: an inline <script> has to move to a file by
// hand (that is code, not a header), and a missing asset is a missing file.
// The check still fails on those, on purpose.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { PAGES, policyFor, guardPathFor } from './security-pages.mjs';

const argv = process.argv.slice(2);
const quiet = argv.includes('--quiet');
const named = argv.filter((a) => !a.startsWith('--'));

const root = resolve(dirname(new URL(import.meta.url).pathname), '..');
const targets = named.length ? named : PAGES;

const START = '<!-- security:start';
const END = '<!-- security:end -->';
// The marker the pages already carry, so re-adding a block to a page whose
// block was deleted reproduces it instead of inventing a new shape.
const BLOCK_NOTE = '<!-- security:start — generated, see docs/SECURITY-CHECKLIST.md -->';

function blockFor(page) {
  return [
    BLOCK_NOTE,
    `<meta http-equiv="Content-Security-Policy" content="${policyFor(page)}">`,
    '<meta name="referrer" content="strict-origin-when-cross-origin">',
    END,
  ].join('\n');
}

const touched = [];
const warnings = [];

for (const page of targets) {
  const path = join(root, page);
  if (!existsSync(path)) { warnings.push(`${page}: missing, nothing to fix`); continue; }

  const before = readFileSync(path, 'utf8');
  let html = before;
  const added = [];

  if (html.includes(START)) {
    // a block is there: fill in whatever it is missing, in place
    const startAt = html.indexOf(START);
    const endAt = html.indexOf(END, startAt);
    if (endAt === -1) {
      warnings.push(`${page}: security block has no end marker — left alone`);
    } else {
      const inner = html.slice(startAt, endAt);
      const patch = [];
      if (!/Content-Security-Policy/i.test(inner)) {
        patch.push(`<meta http-equiv="Content-Security-Policy" content="${policyFor(page)}">`);
        added.push('policy');
      }
      if (!/name="referrer"/i.test(inner)) {
        patch.push('<meta name="referrer" content="strict-origin-when-cross-origin">');
        added.push('referrer');
      }
      if (patch.length) {
        const lineStart = html.lastIndexOf('\n', startAt) + 1;
        html = html.slice(0, endAt) + patch.join('\n') + '\n' + html.slice(endAt);
      }
    }
  } else if (/<meta http-equiv="Content-Security-Policy"/i.test(html)) {
    // a policy is already there without the markers (someone wrote it by hand):
    // adopt it instead of adding a second one, which the browser would enforce
    // as an intersection with this one.
    const csp = /<meta http-equiv="Content-Security-Policy"[^>]*>/i.exec(html);
    const rest = html.slice(csp.index + csp[0].length);
    // the referrer meta, when the page has one, usually sits right after the
    // policy: it belongs inside the block, not after its end marker
    const refAfter = /^\s*(<meta name="referrer"[^>]*>)/i.exec(rest);
    const parts = [BLOCK_NOTE, csp[0]];
    let consume = csp[0].length;
    if (refAfter) {
      parts.push(refAfter[1]);
      consume += refAfter[0].length;
    } else if (!/<meta name="referrer"/i.test(html)) {
      parts.push('<meta name="referrer" content="strict-origin-when-cross-origin">');
      added.push('referrer');
    }
    parts.push(END);
    html = html.slice(0, csp.index) + parts.join('\n') + html.slice(csp.index + consume);
    added.push('block markers');
  } else {
    const block = blockFor(page);
    const anchor = /<meta charset="?utf-8"?\s*\/?>/i.exec(html) || /<head[^>]*>/i.exec(html);
    if (anchor) {
      html = html.slice(0, anchor.index + anchor[0].length) + '\n' + block + html.slice(anchor.index + anchor[0].length);
    } else {
      const dt = /<!doctype html>/i.exec(html);
      if (!dt) { warnings.push(`${page}: no <head> to put the block in — left alone`); continue; }
      html = html.slice(0, dt.index + dt[0].length) + '\n' + block + html.slice(dt.index + dt[0].length);
    }
    added.push('block');
  }

  if (!/security\.js/.test(html)) {
    const endAt = html.indexOf(END);
    const tag = `<script defer src="${guardPathFor(page)}"></script>`;
    if (endAt !== -1) {
      // the guard goes on its own line, the shape most pages already use
      const tail = html.slice(endAt + END.length).replace(/^\n/, '');
      html = html.slice(0, endAt + END.length) + '\n' + tag + '\n' + tail;
      added.push('guard');
    } else {
      warnings.push(`${page}: no security block to hang the guard on — left alone`);
    }
  }

  if (html !== before) {
    writeFileSync(path, html);
    touched.push(`${page} (+${added.join(', ')})`);
  }

  // things only a person can fix
  const inline = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, attrs, body]) => !/\bsrc=/i.test(attrs) && body.trim().length > 0);
  if (inline.length) warnings.push(`${page}: ${inline.length} inline script(s) — move to a file by hand`);
}

if (!quiet) {
  if (touched.length) {
    console.log(`security-fix: ${touched.length} page(s) changed`);
    for (const t of touched) console.log('  + ' + t);
  } else {
    console.log('security-fix: nothing to add');
  }
  if (warnings.length) {
    console.log(`security-fix: ${warnings.length} thing(s) only a person can fix`);
    for (const w of warnings) console.log('  ! ' + w);
  }
} else if (touched.length) {
  console.log('security-fix: ' + touched.length + ' page(s) changed: ' + touched.join(', '));
}

// Exit codes, so the pre-push hook can tell the three cases apart:
//   0  nothing was missing
//   3  something was added and committed is now stale (fix, then push again)
//   2  something only a person can fix (an inline script to move, a missing file)
process.exit(warnings.length ? 2 : touched.length ? 3 : 0);
