---
name: rtech-motion
description: How R-TECH motion works and the rules for extending it to filters, modals, forms and the header. Use before adding or changing any animation, transition, reveal, stagger or scroll effect.
---

# R-TECH motion

Tokens live in `rtech-design-system` (`--m-*`, `--e-*`). This skill is how they are used.

## What ships today

- **Hero timeline.** The reel's four shots cross-fade on a 6400ms cycle driven by the tab bars; the h1 lines wipe up at 1520ms and 1700ms with `riseIn` 620ms `--e-settle`; the gate settles and breathes; the sky fades in.
- **Scroll reveal.** `.rv` and `.r2` start at `opacity:0` and `translate3d(0,18–20px,0)`, then `in` clears both. Driven by one `IntersectionObserver` with `rootMargin:"0px 0px -6% 0px"`, `threshold:.15`, and `unobserve` after the first hit.
- **Stagger.** Set `--d` at 70ms steps, four steps maximum (0 / 70 / 140 / 210ms). Modal fields use 38ms. Cards use `(index % 4) * 70ms`.
- **Counters.** 900ms, `1 - (1-p)^3`.
- **Modal.** `mpop .34s`: `translate3d(0,16px,0) scale(.985)` to none.
- **Hover.** Unit images `scale(1.015)` to `1.06` over `1.1s`; buttons lift 1px over `.16s`.
- **Header.** Adds `.sc` above `scrollY > 24`.
- **Scroll work.** One `requestAnimationFrame` per frame behind a `tick` flag, `{passive:true}` listeners.

## The rule for new motion

A new interaction may only use:

- `--m-fast` (280ms) for state changes: hover, press, focus, toggle.
- `--m-base` (620ms) for entrances of a block or a line.
- `--m-slow` (1100ms) only for image-scale and ambient drifts.
- `--e-settle` for everything, unless it is a full-bleed image move, which may use `--e-heavy`.
- The same 18–20px rise and the same 70ms stagger. No new distance, no new stagger interval.

Do not add new `@keyframes`. The file already defines sixteen (`rise`, `sweep`, `mpop`, `gdraw`, `grun`, `wipe`, `breathe`, `gsrise`, `gateSettle`, `gateBreathe`, `ringDraw`, `skyIn`, `figIn`, `riseIn`, `glowBloom`, `glowBreathe`); compose with those.

Animate `transform` and `opacity` only. Never animate `width`, `height`, `top`, `left`, `filter` or `box-shadow` on a scrolling element.

## The open work — unify these four

This is the honest state of the build and the first thing to fix:

1. **Filters.** The sale/rent segmented control, the area and sector selects, and the map's deal filter have no transition beyond the browser default. Give them the `--m-fast` state change and a `--m-base` reveal on the result block.
2. **Modals.** `#ownerModal` and `#propModal` open with `mpop`, but the property modal's inner blocks (`.pmeta`, `.pprice`, `.pstat`) do not stagger like the form fields do. Bring them onto the same 38ms stagger.
3. **Forms.** Field focus is a border-colour change only. Add the `--m-fast` transition to the same 18px rise family for the error and success blocks (`.merr`, `.mok`) so they appear rather than pop.
4. **Header.** `.sc` condense has no transition on the bar itself; the sticky bar changes instantly. Give it `--m-fast` on background, height and border.

## Dead code to settle first

The old `.hero` CSS block and its parallax JS (`.hero`, `.hb-ph`, `.hb-hi`, `.heroart img`) still exist and query elements that no longer exist — the hero is `.reel` now. Decide once: delete the dead block, or port the parallax to `.reel-media`. Do not build new motion on top of both.

## Reduced motion — non-negotiable

Motion only runs when `<html>` has `.js`, added by the inline script when `prefers-reduced-motion` is not `reduce`. Every new animation also needs an explicit `animation:none!important;transform:none!important` line inside the existing `@media(prefers-reduced-motion: reduce)` block, because the reveal classes set `opacity:0` in CSS and would otherwise leave content invisible.
