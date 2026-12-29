# Source

- Upstream: https://github.com/pbakaus/impeccable (Apache-2.0)
- Version: 4.13.22 (SKILL.md frontmatter)
- Path: `.claude/skills/impeccable/` — the Claude Code build of the skill, copied whole (SKILL.md, reference/, scripts/)
- Vendored from commit: 98b3a9d307d5e2477bac5fba66b557c8728bf3ad (2026-12-29)
- Size: 62 files, 2.2 MB
- License text in `LICENSE`, attribution in `NOTICE.md`, both in this folder

Not modified. Update by re-copying upstream's `.claude/skills/impeccable/` and updating this table.

**Runtime.** The skill runs on its own engine binary, which upstream does not commit: `scripts/impeccable` (or `scripts/impeccable.cmd` on Windows) downloads the matching binary on first use and checks it against `scripts/engine-checksums.txt`. That needs network once and lands in `~/.impeccable/bin`. No API keys, no accounts, no paid services.

**Heads-up:** upstream also ships a hook installer (`npx impeccable hooks …`, see `reference/hooks.md`). Nothing is installed into `.claude/settings.json` unless someone runs it, and this repo has not.

**Precedence.** `DESIGN.md` owns the tokens and the look of R-TECH. This skill is a design vocabulary (polish, critique, audit, typeset, animate); where it disagrees with `DESIGN.md` or `COPY.md`, R-TECH's own rules win.
