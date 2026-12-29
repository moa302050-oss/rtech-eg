# R-TECH — agent instructions

Arabic-first Egyptian real-estate platform. The build that ships is **`v13/`** — nine pages, mobile-first, the owner's own design. `v14/` is the same build with a motion layer, not yet approved. `/demo` and `v11` are history. This file is the entry point for any coding agent working in this repo; it points at the real documents instead of restating them.

## Read in this order

1. `MASTER-PROMPT.md` — how the work is run, the order of the skills, the delivery rules.
2. `DESIGN.md` — the design system as it actually ships: tokens, components, motion, RTL rules, and the seven hard rules. Canonical.
3. `COPY.md` — the voice as it actually ships: the numbered rules, the rejected-phrasing table, the exact fee and price wording, and the one-line check. Canonical for every word on the site.
4. The skills in `.claude/skills/` (see below). Start with `rtech-project-brief`, then the product layer, then whatever the task needs.

## Skills

All skills live in **`.claude/skills/<name>/SKILL.md`** — one copy, no duplicates. The same set is exposed to DeepSeek Harness, Google Antigravity and Codex CLI through `.agents/skills/`, which holds one symlink per skill back into `.claude/skills/`. The sync is **not** automatic in a fresh clone: `core.hooksPath` is unset here, so run `npm run sync-skills` after adding or removing a skill and stage the result. Never edit a skill through the `.agents` side; never create a second copy of a skill.

`rtech-*` skills are authoritative for this repo. An installed third-party skill (for example `find-skills`) may search for and install other skills, but it must not modify, rename or remove an `rtech-*` skill, and it must not replace one without asking.

`ui-ux-pro-max` (vendored, MIT) is a reference for UX rules, accessibility, RTL and anti-patterns only. Its design-system generator is **not** the reference for colour, type or layout — `DESIGN.md` stays the authority on how the site looks. What we actually use from it is cut down to this repo in `UI-RULES.md`.

`hallmark` (vendored, MIT) is the design floor for **new** pages only. It is never applied to an existing approved page unless the owner names it explicitly. Where its floor disagrees with `DESIGN.md` or `COPY.md`, R-TECH's own rules win: his design is his. The known conflict is its rule against eyebrow labels and tracked capitals, which R-TECH's bilingual labels break on purpose and keep.

Three skills touch how a page looks, and they are not interchangeable: `rtech-design-system` owns the tokens and the hard rules; `rtech-taste` owns the bar and the composition; `rtech-motion-craft` owns whether and how something moves. Values always come from `DESIGN.md`.

`rtech-ai-coding-rules` is the working floor for every code change: 22 rules on AI-written code, permissions, queries and git, each one an action — read it before you write, review, commit or push.

`security-audit` (vendored from `cloudflare/security-audit-skill`, MIT) is the security reviewer: run it before any deploy. It needs Node 18+ and git; a full audit costs money and needs the owner's approval first.

`design-taste-frontend` (vendored from `Leonxlnx/taste-skill`, MIT) is the taste bar for new frontend work: art direction, reference images and a local responsive browser check. It needs Node 22+ and Chrome or Edge on the machine. Its `SKILL.md` also carries a Claude Code `Stop` hook that runs its gate after a turn, but only where a build has written `.taste-skill/build.json`.

`impeccable` (vendored from `pbakaus/impeccable`, Apache-2.0) is the design vocabulary for polish, critique, audit, typeset and motion. It runs on its own engine binary, downloaded once on first use; nothing is added to `.claude/settings.json` unless someone asks for its hooks.

`floorplan` (vendored from `haydenschmitty/floorplan`, MIT) draws an interactive map of this repo into `floorplan/` when someone asks for one. Node only, no install step, and it writes nothing until it is run.

Source designs live in **`design/`** as PNG exports from Figma, one subfolder per screen (`design/home/`, `design/units/`, ...); Claude reads the screens from there, and the export steps and naming are in `design/README.md`.

## Before you call work done

- Check the page at 390px first, then 1356px: no horizontal scroll, no dead links, every icon visible, and every label still carries its English line.
- The Arabic must read correctly (no bidi scrambling in prices, codes or mixed lines), and the copy stays short Egyptian عامية.
- Anything that is not real is labelled in place, in Arabic. No invented price, statistic or badge.
- Screenshot what you changed and look at the actual pixels.

## Local build

```sh
cd /tmp/rtech && python3 -m http.server 8099   # then open http://127.0.0.1:8099/v13/
```

Live: https://moa302050-oss.github.io/rtech-eg/v13/ (GitHub Pages serves the repo root, so `/v13/` is the site). The owner's approved poster source lives in `/poster/`.
