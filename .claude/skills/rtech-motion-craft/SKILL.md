---
name: rtech-motion-craft
description: The judgement layer over rtech-motion — whether a thing should move at all, how long it takes, what it is allowed to animate, how several things move together, and how to review motion before calling it done. Use when adding or reviewing any transition, hover, press, reveal, stagger, modal, toast or scroll effect, and whenever something feels slow, mechanical or jumpy.
---

# R-TECH motion craft

`rtech-motion` holds the timeline that ships today. `rtech-design-system` holds the tokens, the layer stack and the reduced-motion kill switch. Neither one says whether a thing should move, or how to tell that the motion is wrong. That is this file.

Where this file and `DESIGN.md` disagree, `DESIGN.md` wins and this file gets corrected. No number here is new: every duration, curve, distance and stagger step is a token that already exists.

The judgement is adapted from Emil Kowalski's `emil-design-eng` and `choreograph` skills (github.com/emilkowalski/skills, MIT, © 2026 Emil Kowalski), read in full and rewritten for this page. What was kept, changed and dropped is section 12.

## 1. Decide whether it moves at all

Ask how often the same person meets this animation before writing a line of it.

| Surface | How often it is seen | Decision |
| --- | --- | --- |
| Nav links, the search submit, the sale/rent control, the area and sector selects, the map's deal filter | every visit, many taps | state change only, 280ms; no entrance animation, ever |
| Unit card hover, image scale, link underline | dozens of times in one scroll | 280ms, colour, border and a 1px lift only |
| Modal open and close, toast | a few times a visit | the house entrance, `--m-base` |
| Section reveal, hero timeline | once a visit | `--m-base` to `--m-slow`, as shipped |
| The 3D camera and the units wall | continuous | scroll-driven inside one `requestAnimationFrame`, clamped |

Two rules follow, and both are about the surface, not the taste:

- **Nothing keyboard-initiated animates.** Escape closes a modal, and the next key must be accepted at once. The panel may still animate out; focus and the next keypress do not wait for it.
- **A control the user taps repeatedly never gets an entrance.** The sale/rent control and the selects move their own state. They do not slide their results in on every tap.

## 2. Name the reason

One sentence, written into the commit message, before the code:

- **feedback** — the press, the hover, the focus ring; the interface showing it heard.
- **state** — the segment moved, the field is wrong, the toast is gone.
- **spatial continuity** — the modal came from the button that opened it and leaves the same way.
- **explanation** — the hero timeline showing what the page is.

"It looks better" is not on the list for anything in the first two rows of the table above. It is allowed for the hero, which is seen once and is the brand.

The four open items in `rtech-motion` (filters, modal inner blocks, form errors, the header condense) each need their reason written down. A transition added without one is the thing this file exists to stop.

## 3. Duration

| What | Token | Curve |
| --- | --- | --- |
| hover, press, focus, toggle | `--m-fast` 280ms | `--e-settle` |
| a block or a line entering | `--m-base` 620ms | `--e-settle` |
| image scale, ambient drift | `--m-slow` 1100ms | `--e-heavy` |
| nothing | above `--m-xslow` 1600ms | — |

The sources say a UI animation stays under 300ms. That is true of an interface someone operates, where speed is the whole point. R-TECH is a page someone reads once, where the entrance is part of the design. So the 300ms ceiling applies to the **interaction** layer only, which already complies at 280ms, and the 620ms and 1100ms entrances stay as they are.

**An exit is faster than its entrance.** Two thirds of the entrance duration is a good default. Nothing enters and leaves at the same speed: leaving is a decision already made, and waiting for it feels like lag.

## 4. Press and hover

- **Every pressable gets a press state.** `transform:scale(.97)` on `:active` over `--m-fast`, transform only. It is the cheapest thing on the page that makes the site feel like it heard the tap.
- **Never animate from `scale(0)`.** Nothing in a room appears out of nothing. Start at `scale(.95)` with `opacity:0`.
- **Hover stays as shipped.** The 1px lift on `.btn` and the image scale inside a card are the vocabulary. A unit card still changes its border and nothing else (`DESIGN.md` §8).
- **Guard every hover behind a pointer check.** `@media (hover:hover) and (pointer:fine)`. On a phone a tap fires `:hover`, so the lift and the image scale fire under the finger and stay there until the next tap. The shipped build has twelve hover rules that move a transform with no guard; fix each one in the pass that already touches that rule.

## 5. Origin

A panel that belongs to a trigger grows from the trigger, not from its own centre: `transform-origin` on the panel, aimed at the control that opened it. That is the selects, the map's deal filter and the toast.

A modal is the exception and stays centred, because it belongs to the whole screen rather than to one button. `mpop` already does this; keep it.

## 6. Interruption

Anything that can be triggered twice in a row — the toast, a filter, a modal reopened quickly — uses a **transition**, not a keyframe. A transition retargets from wherever it currently is; a keyframe restarts from zero and the element jumps.

`rtech-motion` already forbids new `@keyframes` and says to compose with the sixteen that exist. That rule and this one agree: the composition is a transition on a class change.

A node the script creates at runtime (`.toast`) has no previous state to transition from. Write the start state, force one reflow, then set the end state. `@starting-style` does the same thing where the target browser has it; the two-frame pattern works everywhere and is what to use when unsure.

## 7. clip-path

Three uses, all cheap and all on the compositor:

- **The segmented control.** Duplicate the segment list, style the copy as the checked state, clip the copy so only the checked segment shows, and animate the clip on change. One continuous colour move, which no per-property transition can produce.
- **A wipe.** `clip-path:inset(0 100% 0 0)` to `inset(0)` for a rule drawing in, or an image revealing from an edge.
- **Hold to confirm.** On a destructive action: `inset(0 100% 0 0)` to `inset(0)` over 2s linear while held, snapping back over 200ms `--e-settle` on release. Slow while the user decides, fast when the system answers.

**Never on Arabic text.** Clip the block, never the glyphs. No split-text, no per-letter reveal, no masking that cuts a join (`DESIGN.md` §6.9). The clip goes on a wrapper around the line, and the line moves as one thing.

## 8. Several things moving together

- **One entrance per container.** If the panel enters, its content is already there. A parent that slides in while its children stagger is two entrances, and the person waits through both.
- **A stagger is not a queue.** The shipped step is `(index % 4) * 70ms`, which is uniform, and a uniform stagger reads as a metronome. Vary it by importance: the lead at 0, the supporting line at 70ms, decoration fading in place with no movement. Keep the group's total under about 300ms for anything the user did not ask to see, and four items at most, which `DESIGN.md` §9 already caps.
- **An exit does not reverse-stagger.** Everything leaves together and shorter, because the decision is already made.
- **A stagger never holds a tap.** Everything visible is clickable the moment it is visible.

## 9. Reduced motion

`DESIGN.md` wins: the global kill switch stays, and with motion off the page rests at its readable end state.

The sources say reduced motion means fewer and gentler animations rather than none, keeping opacity and colour. That is a change to the owner's system and not ours to make. What is ours: every new animated block gets its own end-state reset inside the existing `@media (prefers-reduced-motion: reduce)` block, because the reveal classes start at `opacity:0` and would otherwise leave the content invisible.

## 10. Springs and gestures

No libraries. Inline script only, per `rtech-performance`. There is no Motion, no spring config, no layout animation, and none gets added for an animation's sake.

If a drag or a swipe ever ships, the physics are hand-rolled in the existing `requestAnimationFrame` tick: velocity as distance over elapsed time, a flick past about 0.11 dismissing regardless of distance, and damping past the boundary instead of a hard stop.

## 11. Reviewing motion

Give findings as one table, one row per issue, so a fix reads across:

| Before | After | Why |
| --- | --- | --- |
| `transition:filter .16s` on `.btn` | `transition:transform .16s` | `filter` repaints the whole button on every frame |
| `:hover` lift with no guard | the same rule inside `@media (hover:hover) and (pointer:fine)` | a tap on a phone leaves the card lifted |
| `(index % 4) * 70ms` on every card | lead 0, support 70ms, decoration fade only | a uniform delay reads as a metronome |

Then look at it, in this order:

1. **Slow it down.** 2x to 5x in the devtools animation panel. Watch the curve, the origin and whether two properties are in step.
2. **Step a frame at a time.** Timing problems between coordinated properties are invisible at full speed.
3. **Look at it the next day.** The imperfections that survive a night are the ones worth fixing.
4. **Imagine the fiftieth use.** If the motion would annoy you by then, cut it.
5. **Check reduced motion and a real phone**, not a resized desktop window.

Three defects in the live build that these rules catch, each to confirm against the cascade before it is changed:

- `.btn` transitions `filter`, and `.btn:hover` sets `filter:brightness(1.06)`. `DESIGN.md` §5 rule 1 forbids animating `filter`.
- `.stile:hover` carries `box-shadow:0 16px 34px -24px`. `DESIGN.md` says there are no shadows anywhere; `--shadow` is `none`.
- Twelve hover rules move a transform with no pointer guard, as in section 4.

## 12. What was not taken, and why

- **Motion, springs, `layout` animations, `AnimatePresence`, `popLayout`.** The page has no libraries and no build step, and the performance budget forbids adding one. The judgement behind them (interruptibility, exits that read state, one entrance per container) is kept in sections 6 and 8.
- **The 300ms UI ceiling and the 500ms modal allowance.** Written for an app someone operates daily. This is an editorial page seen once.
- **Sonner's 400ms `ease` toast timing.** There is no toast library, and the page's curve family is already `--e-settle`.
- **"A linked card lifts 2px on hover."** `DESIGN.md` §8 says a card changes its border and nothing else. That wins.
- **"Reduced motion means fewer, not zero."** Conflicts with the kill switch. Section 9.
- **Framework patterns** (React, Vue, Expo, SwiftUI). Nothing here has a framework.
