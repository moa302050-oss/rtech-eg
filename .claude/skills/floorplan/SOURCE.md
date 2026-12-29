# Source

- Upstream: https://github.com/haydenschmitty/floorplan (MIT)
- Version: 0.11.0
- Path: `skills/floorplan/` — copied whole (SKILL.md, agents/, assets/, references/, scripts/, workflow.json)
- Vendored from commit: 94f81b463b7617e06d873ac71323ce71644c8399 (2026-11-16)
- Size: 54 files, 2.9 MB
- License text in `LICENSE` in this folder

Not modified. Update by re-copying the upstream folder and updating this table.

**Runtime.** Node scripts only, no dependencies to install (the graph library is vendored under `assets/vendor/`). No API keys, no accounts, no paid services. Its optional "Fix with Claude / Fix with Codex" buttons call the CLI already installed on the machine.

**What it writes:** `floorplan/` at the repo root — `architecture.json`, `descriptions/`, `graph.json`, `index.html`. Nothing is generated until someone runs the skill.
