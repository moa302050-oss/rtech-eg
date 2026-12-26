# Running this repo on DeepSeek Harness (dsh)

> Index of every harness and which file each one reads: [HARNESSES.md](HARNESSES.md).

DeepSeek Harness is DeepSeek's open-source agent harness (`dsh`), built on Cordis with an everything-is-a-plugin architecture. Public preview, MIT licensed. This repo is set up so the **same** skills serve both Claude Code and dsh — there is no second copy to drift.

Verified against the upstream docs on **2026-12-21**. dsh is in developer preview and states there will be compatibility-breaking changes; re-check the two package READMEs below before relying on the paths.

## 1. Install and run

Node.js required.

```sh
npx @deepseek-ai/dsh web          # Web UI on http://127.0.0.1:3080
npx @deepseek-ai/dsh web --no-open
npx @deepseek-ai/dsh headless "list the skills you can see in this project"
```

From a checkout instead of npm:

```sh
git clone https://github.com/deepseek-ai/deepseek-harness.git
cd deepseek-harness && pnpm install && pnpm run build && pnpm dsh web
```

Profiles live under `$DSH_HOME/profiles` (default `~/.dsh`). `dsh --dump-config` prints the composed profile tree.

## 2. Where dsh reads skills from

The filesystem skill provider scans these roots, in this priority order:

| Rank | Root |
| --- | --- |
| 100 | `<project>/.dsh/skills` |
| 200 | `<project>/.agents/skills` |
| 300 | `customSkillDirs` (from the provider's config) |
| 400 | `~/.dsh/skills` |
| 500 | `~/.agents/skills` |
| 600 | bundled skills directory |

The project root is the nearest ancestor containing `.git`.

**`.claude/skills` is not one of those roots.** That is the one thing that had to be bridged in this repo.

A skill is either a directory bundle `<name>/SKILL.md` or a flat `<name>.md` file **at the top level** of a scanned root. Nested `**/SKILL.md` files are deliberately not discovered. Frontmatter needs `name` and `description`; dsh also understands `whenToUse`, `metadata`, `disable-model-invocation` and `user-invocable`.

## 3. What we added, and why

| Path | What it is |
| --- | --- |
| `.agents/skills/<name>` | One symlink per skill, pointing at `../../.claude/skills/<name>`. This is what makes dsh see the same skills Claude Code sees (35 today). It is generated, never hand-edited. |
| `AGENTS.md` (repo root) | The instruction entry point dsh reads on the first request. It points at `MASTER-PROMPT.md` and `DESIGN.md` rather than restating them. |

Both harnesses read the **same** `SKILL.md` files. Editing a skill in `.claude/skills/` changes it for both.

**The sync is automatic:** `.githooks/pre-commit` runs `scripts/sync-skills.mjs` and stages the result on every commit, so adding or removing a skill can no longer leave `.agents/skills` behind. Install the hook once per clone with `npm run prepare` (it runs `git config core.hooksPath .githooks`); if hooks are disabled in your environment, `npm run sync-skills` does the same job by hand.

Adding a skill later needs nothing from you: write `.claude/skills/<name>/SKILL.md` and commit. The hook links it, repairs broken links, and removes links whose skill is gone. It never touches a real directory it did not create.

## 4. Instruction files

dsh loads a workspace instruction chain per request: `AGENTS.md` and `CLAUDE.md` are both candidates by default, plus `AGENTS.local.md` / `CLAUDE.local.md` overlays, from the project root down to the working directory. A `CLAUDE.md` that duplicates its `AGENTS.md` is rendered once. The budget is **65,536 bytes per chain** (user-global and project counted separately), so keep `AGENTS.md` a pointer, not an essay — which is why it is short.

## 5. What works

- All 35 skills: the 31 `rtech-*` ones, `find-skills`, `agent-reach`, `ponytail`, `skill-inspector`. They appear in the session skill catalog and load on demand.
- Project skills outrank user-level skills, so `rtech-*` wins over anything installed globally with the same name.
- `AGENTS.md` guidance, including the read order and the "before you call work done" checks.
- The repo's own commands (`python3 -m http.server`, the audit script under `.claude/skills/rtech-audit/scripts/`) — they are plain shell/node, not harness features.

## 6. What will NOT work (be honest with yourself here)

- **`.claude/settings.json`** — its `extraKnownMarketplaces` and `enabledPlugins` are Claude Code features. dsh ignores them; plugin management there is `dsh plugin --profile <name> add …` against pnpm.
- **Claude-specific frontmatter keys** (`allowed-tools`, `license`, and anything else outside the five documented keys) are not part of dsh's documented skill schema. dsh's own docs describe only `name`, `description`, `whenToUse`, `metadata`, `disable-model-invocation`, `user-invocable`; do not rely on the others having an effect.
- **Hooks and slash commands**: this repo defines none (`.claude/` has `settings.json` and `skills/` only), so nothing is lost today. I found no official dsh documentation for Claude Code-style hooks or custom slash commands — treat them as unsupported rather than assume they carry over.
- **`find-skills` installs land in Claude paths.** It drives `npx skills add`, which targets `.claude/skills` / `~/.claude/skills`. A skill installed that way will be visible to Claude Code and **invisible to dsh** until you add the symlink from `.agents/skills/`. Run the loop in §3 after any install.
- **Symlink caveat**: `.agents/skills` holds symlinks, not real directories. dsh's provider documents symlinked directories and a symlink-following watch option, but if a future build stops following them the fix is one of: replace each link with a real directory (a copy — this is the drift we are avoiding), or set the provider's `customSkillDirs: [".claude/skills"]` in the profile. Check §7 before assuming discovery worked.

## 7. Confirm dsh actually picked the skills up

1. Filesystem check (works anywhere):
   ```sh
   ls .agents/skills | wc -l          # expect 35
   test -f .agents/skills/rtech-design-system/SKILL.md && echo ok
   ```
2. Harness check: start a session and ask it to list its skills, or
   ```sh
   npx @deepseek-ai/dsh headless "list the skills available in this project, then read DESIGN.md and tell me the primary button colour"
   ```
   A working setup names the `rtech-*` skills and answers `#E0B44A` (gold) from `DESIGN.md`.
3. If the list is empty: confirm you launched dsh from inside the repo (project root is the nearest `.git` ancestor), then check the provider's `customSkillDirs` fallback in §6.

## 8. Sources (official)

- Skills provider, roots and skill format: https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/skill/skill-filesystem/README.md
- Skill subsystem overview: https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/skills.md
- Instruction files (`AGENTS.md` / `CLAUDE.md`, budget): https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/context/agent-instructions/README.md
- CLI help (`dsh`, profiles, `headless`): https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/cli-help.md
- Repository and run instructions: https://github.com/deepseek-ai/deepseek-harness
- Docs site: https://deepseek-harness.github.io/deepseek-harness/
