---
name: rtech-design-system
description: Build or edit any R-TECH page (the demo in /demo, or a future screen built on it) using only the design system in DESIGN.md. Use for any change that touches layout, colour, type, a card, a component, motion, or Arabic/English copy — before writing markup or CSS, and again before calling the work done.
---

# R-TECH design system — how to work on this site

`DESIGN.md` at the repo root is the system. This skill is how to apply it. If they ever disagree, the live build wins, then DESIGN.md, then this file.

## Before you write anything

1. **Read `DESIGN.md` in full.** Not the summary in this file — the tokens and the reasons are there.
2. **Open the screen you are about to change** (`/demo/<page>.html`) and read its markup and the CSS that styles it: `demo/v10.css`, then `demo/v11.css`, then `demo/demo.css`, then `demo/motion.css`. They cascade in that order; the last one wins.
3. **Say which existing component you are reusing.** A page is assembled from six objects: header, hero, listing card, unit page, modal, table. If your change needs a seventh, stop and ask — a new object is a design decision, not an implementation detail.

## The rules you cannot bend

- **Tokens only.** Every colour, radius, shadow, duration and easing comes from `DESIGN.md` or the `:root` block in `demo/v10.css` / `demo/v11.css` / `demo/motion.css`. A raw hex in a new rule is a bug. If the value you need is missing, add it to DESIGN.md first, in the same commit, and say so.
- **No new colour.** Not a tint, not a shade, not a gradient. Gold is money, cyan is interactive, green is verification, navy is structure, ivory and paper are the ground. Nothing else.
- **No new card, badge, ribbon or flag.** The listing card has exactly the parts listed in DESIGN.md §4, in that order. If a unit needs to say something new, it says it in the copy, not in a new chip.
- **Nothing invented.** No price, statistic, area, fee, review, team name, "featured" label or usage number that the data does not contain. Every card is market data and carries `MARKET DATA` and «بيانات السوق».
- **RTL first.** `lang="ar" dir="rtl"` on the document, and logical properties everywhere: `inset-inline-start`, `margin-block-start`, `padding-inline`, `border-inline-end`. Never `left` / `right` / `margin-left`. Icons that carry direction are mirrored; anything that must not flip (unit codes, prices, the Latin tagline, `MARKET DATA`) gets `dir="ltr"` or `direction:ltr`.
- **Keep both languages.** Arabic heading plus English micro-label is the pattern (`BROWSE` over «بتدور على إيه؟»). Never delete the English to tidy up, and never replace the Arabic with it.
- **The voice is Egyptian عامية, short and polite.** State the fee, the limit and the next step, then stop. No marketing adjectives, no competitor phrasing, no promises the build cannot keep.
- **Honesty labels stay in place.** A demo says it is a demo; a receipt says «ده استلام، مش نشر»; a limit is written where the limit is. Never move one into a footnote to make a screen look finished.
- **Motion touches `transform` and `opacity` only**, uses the two easings in DESIGN.md §6, and switches off under `prefers-reduced-motion: reduce` without hiding content.

## While you build

- Mobile is the base viewport: design at 390×844, then add the desktop rule at the existing breakpoints (1000px, 760px, 920px, 520px). Never a new breakpoint without a reason you can state.
- Reuse the existing class names before inventing one (`card`, `ucard`, `sechead`, `btn`, `chip`, `badge`, `empty`, `pill`). A parallel class that duplicates a component is how the system drifts.
- Copy an existing screen's structure rather than rewriting it: `demo/units.html` for a results page, `demo/unit.html` for a detail page, `demo/ops.html` for an internal table screen, `demo/add.html` for a wizard.
- If the live build contradicts itself (two rules doing the same job, a token that is not used, two values for one thing), write down what the build actually does and flag it. Do not silently pick a side, and do not "fix" the design as part of an unrelated task.

## Before you call it done

Run these checks on the page you changed, at **390px wide** first:

1. **No horizontal scroll**: `document.documentElement.scrollWidth === document.documentElement.clientWidth`. Then repeat at 1356px.
2. **One `h1`**, headings in order, every `<section>` labelled.
3. **No dead links**: every `href`/`src` resolves to a file in `demo/`.
4. **Every icon visible**: no empty `<svg>`, no icon that disappears at 1× pixel density.
5. **The page still works with motion off** (reduce-motion on): nothing invisible, nothing stuck mid-animation.
6. **The Arabic reads correctly**: no bidi scrambling in prices, codes or mixed lines.
7. **A screenshot you looked at**, not a description of one. Inspect the actual pixels at 390px and at 1356px before reporting.

If a check fails, fix it and re-check. Report what you inspected, and list anything you could not verify.

## When the work is a new screen

1. Name the six-object component it is built from, and the closest existing page.
2. Write the content first, in the voice above, with every limit labelled.
3. Assemble with existing components and tokens only.
4. Add the route to the header/tab bar only if the blueprint already has it there.
5. Run the checks above, then ask before adding anything the system does not already have.
