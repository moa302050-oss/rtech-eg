# Source

- Upstream: https://github.com/Leonxlnx/taste-skill (MIT)
- Version: Taste Skill 2.6
- Path: `skills/taste-skill/` — copied whole (SKILL.md, assets/, library/, references/, scripts/, subskills/, tools/)
- Vendored from commit: 033b4aa63209158a6a8dd90c8a20bc2e782efbca (2026-12-25)
- Folder name: `design-taste-frontend` — the install name in the SKILL.md frontmatter, which the skill's own hook paths expect
- Size: about 3,500 files, 113 MB, mostly the photo/layout/object asset libraries the skill draws from
- Runtime: Node 22+ and a local Chrome or Edge (the skill drives it over CDP for the visual check). No API keys, no accounts, no paid services
- License text in `LICENSE` in this folder

Not modified. Update by re-copying the upstream folder and updating this table.

**Heads-up for whoever maintains this repo:** `SKILL.md` frontmatter carries a Claude Code `Stop` hook that runs `scripts/gate.mjs` after a turn (600 s timeout). It only acts where a build has written `.taste-skill/build.json`; otherwise it exits 0. Kept as upstream ships it.

**Precedence.** `DESIGN.md`, `COPY.md` and the `rtech-*` skills stay the authority for how this site looks, reads and moves. This skill is the taste bar and the art direction for new work; where it disagrees with the R-TECH rules, the R-TECH rules win.
