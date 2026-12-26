#!/usr/bin/env node
/**
 * Keep .agents/skills in sync with .claude/skills.
 *
 * One set of skills, two harnesses: Claude Code reads .claude/skills/<name>/SKILL.md,
 * DeepSeek Harness reads .agents/skills/<name>/SKILL.md. The .agents side is nothing
 * but one symlink per skill pointing back into .claude/skills, so there is never a
 * second copy to drift.
 *
 * Behaviour:
 *   - creates a missing link for every .claude/skills/<name> that has a SKILL.md
 *   - repairs a link that points somewhere else or whose target is gone
 *   - removes a link whose skill no longer exists
 *   - never deletes or replaces a real directory or file it did not create
 *   - prints what changed, and nothing when there is nothing to do
 *
 * Usage: node scripts/sync-skills.mjs [--quiet] [--dry-run]
 * Exit code: 0 on success (including "nothing to do"), 1 only on a real failure.
 */
import { readdirSync, statSync, lstatSync, readlinkSync, symlinkSync, unlinkSync, existsSync, mkdirSync } from "node:fs";
import { join, resolve, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "..");
const SRC = join(repo, ".claude", "skills");
const DST = join(repo, ".agents", "skills");

const args = new Set(process.argv.slice(2));
const quiet = args.has("--quiet");
const dry = args.has("--dry-run");
const say = (m) => { if (!quiet) console.log(m); };

function listDir(p) {
  try { return readdirSync(p); } catch { return []; }
}

function isDir(p) {
  try { return statSync(p).isDirectory(); } catch { return false; }
}

function lkind(p) {
  try {
    const st = lstatSync(p);
    if (st.isSymbolicLink()) return "link";
    if (st.isDirectory()) return "dir";
    return "file";
  } catch { return "missing"; }
}

/** Skills = every directory under .claude/skills that holds a SKILL.md. */
function wantedSkills() {
  const names = [];
  for (const name of listDir(SRC)) {
    if (name.startsWith(".")) continue;
    if (isDir(join(SRC, name)) && existsSync(join(SRC, name, "SKILL.md"))) names.push(name);
  }
  return names.sort();
}

function main() {
  if (!existsSync(SRC)) {
    console.error(`sync-skills: ${relative(repo, SRC)} not found — run this from the repo root.`);
    return 1;
  }
  if (!existsSync(DST) && !dry) mkdirSync(DST, { recursive: true });

  const want = wantedSkills();
  const wantSet = new Set(want);
  const created = [], repaired = [], removed = [], skipped = [];

  for (const name of want) {
    const link = join(DST, name);
    const target = join("..", "..", ".claude", "skills", name);
    const kind = lkind(link);

    if (kind === "missing") {
      if (!dry) symlinkSync(target, link, "dir");
      created.push(name);
      continue;
    }
    if (kind !== "link") {
      skipped.push(`${name} (real ${kind} in .agents/skills — left untouched)`);
      continue;
    }
    const current = readlinkSync(link);
    const resolved = resolve(DST, current);
    const expected = resolve(SRC, name);
    const okTarget = resolved === expected;
    const targetAlive = existsSync(join(resolved, "SKILL.md"));
    if (okTarget && targetAlive) continue;

    if (!dry) { unlinkSync(link); symlinkSync(target, link, "dir"); }
    repaired.push(`${name}${okTarget ? " (broken target)" : ` (was -> ${current})`}`);
  }

  for (const name of listDir(DST)) {
    if (wantSet.has(name)) continue;
    const link = join(DST, name);
    const kind = lkind(link);
    if (kind === "link") {
      if (!dry) unlinkSync(link);
      removed.push(name);
    } else if (kind !== "missing") {
      skipped.push(`${name} (real ${kind} in .agents/skills — not created by this script, left untouched)`);
    }
  }

  const changed = created.length + repaired.length + removed.length;
  if (!changed && !skipped.length) { say(`sync-skills: ${want.length} skills already in sync`); return 0; }

  if (created.length) say(`sync-skills: linked ${created.length} — ${created.join(", ")}`);
  if (repaired.length) say(`sync-skills: repaired ${repaired.length} — ${repaired.join(", ")}`);
  if (removed.length) say(`sync-skills: removed ${removed.length} — ${removed.join(", ")}`);
  for (const s of skipped) console.warn(`sync-skills: skipped ${s}`);
  say(`sync-skills: ${want.length} skills in .claude/skills, ${listDir(DST).length} entries in .agents/skills${dry ? " (dry run)" : ""}`);
  return 0;
}

try {
  process.exit(main());
} catch (err) {
  console.error(`sync-skills: failed — ${err && err.message ? err.message : err}`);
  process.exit(1);
}
