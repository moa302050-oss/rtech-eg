---
name: design-md-library
description: Reference library of 134 DESIGN.md analyses of well-known product sites. Use only when a page needs a pattern R-TECH's own DESIGN.md does not cover — density, type scale, card anatomy, spacing rhythm or motion feel — and fetch the one file you need instead of copying a brand's look.
---

# The DESIGN.md reference library

A public, MIT-licensed collection at **github.com/VoltAgent/awesome-design-md**: one `DESIGN.md` per site, 134 of them at the time of writing, each describing how that product looks and why.

It is a **reference**, not a design system for this project. Use it the way an architect uses a book of precedents: to solve a specific problem, not to move in.

## Rule 1 — R-TECH's own DESIGN.md always wins

`DESIGN.md` at the repo root is the system: its tokens, components, motion and RTL rules are what ships. This library never overrides it, never adds a token, and never becomes a second source. If a reference file and `DESIGN.md` disagree, `DESIGN.md` is right and this library is not consulted.

## Rule 2 — pattern only, never identity

You may take:
- **Spacing rhythm** — how tight or airy a section is, how a list breathes.
- **Type scale relationships** — the ratio between a heading and its body, how a label sits above a title.
- **Card anatomy** — what a card contains and in what order.
- **Density** — how much a screen holds at 390px before it feels crowded.
- **Motion feel** — the character of a transition (quick and flat vs slow and soft), expressed in our own two easings.

You may never take:
- **A colour.** Not a hex, not a tint, not a gradient. Ours come from `DESIGN.md`.
- **A brand's identity.** No logo, no wordmark, no typeface substitution, no brand name in our copy.
- **A 1:1 page.** Recreating a specific screen of a specific company is copying, not reference.
- **Their component library or code.** We read the analysis, we do not import it.

If a request would mean adopting another brand's look — "make the home page like Stripe's", "use Airbnb's colours" — say plainly that this is identity, not pattern, and stop. Offer the pattern version instead: what specifically about that page works (density, the way the hero holds one idea, the card order) and apply it inside our tokens.

## How to use it

1. **Name the gap first.** A page needs something `DESIGN.md` does not answer: "our results grid feels crowded at 390", "our pricing block has no hierarchy".
2. **Pick one file** that solves that gap, from `design-md/<slug>/DESIGN.md`. Fetch it raw:
   ```
   https://raw.githubusercontent.com/VoltAgent/awesome-design-md/main/design-md/<slug>/DESIGN.md
   ```
   Slugs are the site names: `linear`, `stripe`, `airbnb`, `apple`, `notion`, `vercel`, and so on.
3. **Read only for the gap.** Do not adopt the file's whole system. Take the two or three paragraphs that answer the question.
4. **Translate into our tokens.** Their 8px rhythm becomes a value from our spacing ladder; their heading ratio informs an existing `clamp()`; their card order is applied with our card anatomy. Nothing new is introduced.
5. **Say what you took and from where** in the commit message or the report: which file, which pattern, why.

## Do not vendor the library

Do not copy the 134 files into this repo, and do not add them to `.claude/skills`. One skill, fetch on demand. The repo is MIT and free; the paid site (getdesign.md) is not needed for anything here, and nothing in this workflow requires a paid service.

## The check

Before shipping, ask: could someone look at the page and name the company it was copied from? If yes, it is identity, not pattern — go back and keep only the structural idea.
