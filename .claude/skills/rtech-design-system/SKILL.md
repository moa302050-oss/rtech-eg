---
name: rtech-design-system
description: The R-TECH design tokens and hard rules as they ship today (v11 demo in /demo) — palette, type scale, spacing, radius, the six components, motion timings, RTL and Arabic/Latin pairing, the copy voice and the seven hard rules. Read DESIGN.md at the repo root before adding or editing any page, section, card, button, modal, form, badge, chip, table or animation, and again before calling the work done.
---

# R-TECH design system (tokens and hard rules)

**`DESIGN.md` at the repo root is canonical.** This file does not repeat it — it tells you when to read it and what you may not do without it. If the two ever disagree, the live build wins, then `DESIGN.md`, then this file.

Read `DESIGN.md` in full before you write markup or CSS, and open the screen you are about to change plus the four stylesheets that style it, in cascade order: `demo/v10.css`, `demo/v11.css`, `demo/demo.css`, `demo/motion.css`.

## What this skill owns, and what it does not

Three skills touch the look of a page. They are not interchangeable, and none of them may be used as a second source for another's job:

| Skill | Owns | Does not own |
| --- | --- | --- |
| **rtech-design-system** (this one) | The tokens: exact colours, type scale, spacing ladder, radius, the three shadows, the six component anatomies, the motion timings and easing curves, RTL rules, the Arabic/Latin pairing, the copy voice, the seven hard rules | Whether a page is any good, and how a new effect should be judged |
| **rtech-taste** | The judgement: the bar a section is held to, why a page reads as a template, how composition is chosen, the copy shapes that give a model-written page away | Tokens and values. Never invent a colour or a component here — take it from `DESIGN.md` |
| **rtech-motion-craft** (with **rtech-motion**) | Whether something should move, how long, what it may animate, how several things move together, how to review motion | The duration and easing values themselves — those are the motion tokens in `DESIGN.md` §6 |

If a task needs a value that is not in `DESIGN.md`, stop: add it to `DESIGN.md` in the same commit and say so. Do not introduce it in a stylesheet.

## The hard rules (short form — the full list is `DESIGN.md` §8)

1. No new colour. Gold is money, cyan is interactive, green is verification, navy is structure, ivory and paper are the ground.
2. No new card, badge, ribbon or flag. The listing card has exactly the parts in `DESIGN.md` §4, in that order.
3. Nothing invented: no price, statistic, area, fee, review or "featured" label the data does not contain.
4. The owner's phone number is never rendered; contact is R-TECH WhatsApp with the unit code.
5. No payment UI. Fees are stated, never collected.
6. Motion touches `transform` and `opacity` only, uses the two easings in `DESIGN.md` §6, and switches off under `prefers-reduced-motion: reduce` without hiding content.
7. Anything not real is labelled in place, in Arabic.

## RTL first

`lang="ar" dir="rtl"`, logical properties only (`inset-inline-start`, `margin-block-start`, `padding-inline`) — never `left` / `right`. Direction-carrying icons are mirrored; unit codes, prices, the Latin tagline and `MARKET DATA` are pinned `dir="ltr"`. A physical `left` in a new rule is a bug even when it looks right.

## Fluid typography

The shipped scale in `DESIGN.md` §2 is fixed px, and that is correct for the app shell: it is 480px wide, the phone is the target, and a value that changes with the window there is a value nobody can review. Do not "improve" those numbers into `clamp()` in passing.

When a page is built outside the 480px shell (a desktop marketing page, a share page, anything that has to hold at 1356), one size per role may be fluid, and it is written like this:

```css
/* h2_section: 16.5px in DESIGN.md. One step up at 1356 for a page wider than the app. */
font-size: clamp(16.5px, 14.1px + 0.62vw, 22.5px);
```

The two ends are the rule: **the minimum is the `DESIGN.md` value at 390 and the maximum is that value (or the next one on the ladder) at 1356.** Compute the middle term, do not guess it: for a 390 to 1356 range, `slope = (max - min) / 9.66` and `intercept = min - 0.39 * slope`, which is where the `vw` and the `px` above come from.

Why no fixed breakpoint sizes instead:

- A px value behind `@media` is a jump the eye sees the moment the window crosses it, and every role needs its own query, so the scale drifts between roles.
- A `clamp()` is one declaration per role and it cannot drift, because the two ends are tokens.

Two limits that keep it honest: no more than two fluid roles on one page, and never on `card_title` or the micro labels. Below 12px the sub-pixel rounding hurts Arabic hinting, and those two roles only ever live inside the 480px app. Line-height stays unitless (`1.7` on body) and letter-spacing stays fixed: neither is fluid, and a `clamp()` on either is a bug.

## Tokens are the single source

Every colour, space, radius, shadow, border and type size a page uses comes from the `:root` block in `app.css` (or the `<style>` block in a single-file build). A literal in a page file is a second palette, and the repo has already paid for one: two conflicting palettes between `v5` and `v11` is why `DESIGN.md` opens with a warning.

- No hex in a page file. `#D8A94A` in a page is `var(--gold)`.
- No hand-typed spacing. `padding: 13px` is a value that is not on the ladder; take the nearest step (`12px` or `16px`) or add the step to `DESIGN.md` first.
- No `rgba()` typed by hand where a token exists (`--line`, `--line2`), and no shadow written out when `--resting` / `--raised` / `--gold` covers it.
- No `!important` to beat a token. If a rule needs it, the cascade is wrong, not the token.
- A value you need and no token holds is a `DESIGN.md` change in the same commit, named in the change report. This is the rule above, restated for spacing and shadow, because those are the two that get hand-typed.

The check is four greps over the page files: `#` hex, `rgba(`, `px` values that are not on the ladder, and `!important`. Any hit is a defect, not a style preference.

## Before you call it done

At **390px wide** first, then 1356px:

1. `document.documentElement.scrollWidth === document.documentElement.clientWidth`.
2. One `h1`, headings in order, every section labelled.
3. No dead `href`/`src` inside `demo/`.
4. Every icon actually visible at 1× pixel density.
5. With reduce-motion on: nothing invisible, nothing stuck mid-animation.
6. No bidi scrambling in prices, codes or mixed Arabic/Latin lines.
7. A screenshot you looked at — actual pixels, both widths — not a description of one.

## If the build contradicts itself

Record what the build actually does (see the appendix of `DESIGN.md`), flag it, and do not silently pick a side. Do not "fix" the design as part of an unrelated task.
