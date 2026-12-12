---
name: rtech-design-system
description: The R-TECH visual system as it ships (v4): the near-black stage, the sand accent, the CSS 3D camera and layer stack, exact tokens, Arabic typography laws, layout, component specs, motion, accessibility and the banned list. Read before adding or editing any section, card, button, modal, form, badge, layer or animation in v2/index.html.
---

> Canonical copy of this file is `DESIGN.md` at the repo root. Edit both in the same commit.

# R-TECH design system

One file that decides how R-TECH looks. Read it before you touch any section, card, button, modal, form, badge, layer or animation, and change a value here first when the direction changes.

Canonical copy: `DESIGN.md` at the repo root. The Claude skill at `.claude/skills/rtech-design-system/SKILL.md` carries the same text, so edit both in the same commit.

This describes the v4 build that ships today (the design-system layer marked `/* R-TECH — design system layer (v4) */`), not an aspiration. Product context that shapes every choice: an Arabic-first Egyptian real-estate platform where owners list ready-to-move units and buyers and tenants contact the team on WhatsApp. Photography is the content. The interface is a dark room the photograph sits in.

---

## 1. The direction, in one paragraph

A near-black stage, warm white type, one sand accent, and depth instead of decoration. The ground is `#08090B`, never a blue-black and never a pure black; type is warm white; the only colour is a single sand tone used like a hairline of light. Corners are 2px, borders are 1px hairlines at 13% and 7% white, and there are no shadows anywhere: `--shadow` is literally `none`. The page is built as a real 3D scene. A sticky stage holds a perspective camera, five layers sit at different Z depths, and scrolling pushes the camera through them while the pointer tilts it a few degrees. That depth is the brand. If a change makes the page look like a flat dark dashboard with Arabic on it, it is wrong.

## 2. References this system was built from

Picked from the Refero design-system library (https://styles.refero.design/), each for one reason, adapted and never copied. Do not import a reference's identity, fonts or exact hex values. The 3D stage is not from any of them; it is this build's own move.

| Reference | What it contributes |
| --- | --- |
| Aspelin Reitan, architectural gallery (https://styles.refero.design/style/3a331157-f5a5-4640-ada8-8a3ad262ee6a) | The restraint: full-bleed architecture photography, outlined actions, zero radius on images, deep neutral dark bands, 100px section rhythm. |
| 11x.ai, cinematic editorial desert (https://styles.refero.design/style/850ee61c-4ecd-4558-9c0c-fab99721b34c) | Monumental display type over full-bleed terrain photography, and the magazine alternation between a dark narrative band and quiet content sections. |
| Mesh, bronze ink on midnight paper (https://styles.refero.design/style/1a03b8d7-9204-4c16-ad3c-16306f99fba9) | How a dark editorial page is built: warm near-black rather than blue-black, accent as 1px rules and dots instead of fills, wide-tracked Latin micro labels as section markers. |
| Apollo, sun-baked limestone (https://styles.refero.design/style/3963a727-8dec-4308-80c0-3ae198d15b87) | Deliberately flat surfaces: borders and tonal steps instead of shadows, display type at a medium weight rather than bold, one accent rationed to actions. |
| Garden Eight, monumental cream editorial (https://styles.refero.design/style/e4593570-e43f-4eda-8618-0bb704d5ebb7) | Scale discipline: the display size is much larger than the body, the gap between reading size and monument size is the whole effect, and negative space is a material. |
| Huddle, muted inventory on paper (https://styles.refero.design/style/2cfd1a08-e5b1-4bd8-9270-29aa08f80aa0) | The listing language: quiet category markers, hairline dividers between cards, a directory that does not shout, all-caps micro labels above section titles. |
| Planpoint, property blueprint (https://styles.refero.design/style/fc96be71-d71b-4fc1-a041-f13b3eae7dd5) | The functional layer for search, filters, forms and numbers: flat surfaces, one action colour, big tabular figures, and a segmented control that reads instantly. |

## 3. Tokens

These are the shipped values, copied from the v4 layer. Every colour, size and duration in the page comes from a token here. A hardcoded hex in a rule is a bug.

```css
:root{
  /* ground and surfaces */
  --bg:#08090B;      /* page ground, the room */
  --bg2:#0B0C0F;     /* alternate band, card fill, search panel, modal */
  --card:#0E0F12;    /* raised card */
  --card2:#121316;   /* second raise */

  /* type */
  --tx:#FAF8F4;      /* body and UI text, 18.8:1 on --bg */
  --mut:#918E88;     /* secondary text, 6.1:1 */
  --mut2:#6C6964;    /* uppercase Latin micro labels only, 3.6:1 */

  /* the one accent: sand. The variable is named --gold in the build. */
  --gold:#E7C9A5;    /* accent, 12.6:1 on --bg */
  --gold-l:#F4E4D2;  /* accent hover / secondary accent, 16:1 */
  --gold-d:#9C9088;  /* accent shadow step */
  --gold-soft:rgba(231,201,165,.10);

  /* hairlines */
  --line:rgba(250,248,244,.13);
  --line2:rgba(250,248,244,.07);

  /* type families */
  --disp:'Alexandria','IBM Plex Sans Arabic',system-ui,sans-serif;
  --body:'IBM Plex Sans Arabic',system-ui,sans-serif;

  /* geometry */
  --r:2px;
  --pad:24px;
  --sp:clamp(64px,8vw,120px);   /* section rhythm */
  --shadow:none;

  /* motion */
  --m-fast:280ms; --m-base:620ms; --m-slow:1100ms; --m-xslow:1600ms;
  --e-settle:cubic-bezier(.22,.61,.36,1);
  --e-heavy:cubic-bezier(.16,.84,.24,1);
  --e-soft:cubic-bezier(.33,.02,.28,1);
}
```

Headline white is `#FFFDF8`, a touch brighter than `--tx` and reserved for display lines. `--gold` keeps its old variable name so no rule breaks; do not rename it without converting every use in one pass.

## 4. Colour rules

| Role | Token | Rule |
| --- | --- | --- |
| Ground | `--bg` | The page. Never pure `#000`, never a blue-black, never a light page. |
| Band | `--bg2` | Alternate sections, cards, the search panel, the modal. Separated by `--line2`, not by a shadow. |
| Body text | `--tx` | Everything readable. 18.8:1. |
| Headlines | `#FFFDF8` | Display lines only. |
| Secondary | `--mut` | Descriptions, specs, meta. 6.1:1, so it is still readable body copy. |
| Micro labels | `--mut2` | Uppercase Latin labels at 8.5 to 10px with wide tracking only. Never Arabic, never running text. |
| Accent | `--gold` | Budget under 5% of a screen. Allowed as: a 5px dot, a 1px rule, the selection background, the focus ring, one number in a fee panel, a hover step to `--gold-l`. Never a large fill, never a gradient, never body text. |
| Inverted control | `--tx` fill with `#08090B` text | The active segment, the primary button. |

- No second accent, no semantic colour palette for now: status is carried by words and hairlines. If a status colour is ever needed, it comes in through a token and a documented ratio, not a one-off hex.
- Gradients are allowed in exactly two places: a photographic scrim, and the hero stage atmosphere. Nowhere else.
- Hairlines only. `--line` for structure that must be seen, `--line2` for quiet separation. A border brighter than `rgba(250,248,244,.26)` is wrong.

### Legacy to clean, not to copy

Earlier style blocks in the same file still carry the previous palette: `#040C14`, `#0A121B`, `#121B26`, `#18222D`, `#E5CCB9`, `#F2EDE3`, `#98A8B6`, plus four blue-navy gradients left over from it: `.hero` (`#14304B → #0A1826 → #040C14`), `.contact` (`#14304B → #040C14`, overridden by the v4 layer), `.rail-promo` (`#16344F → #040C14`, still carrying the old gold border `rgba(229,204,185,.3)`), and the `.stage` atmosphere (`#0d1c29 → #071019 → #040C14`). `.rail-promo` and `.stage` are not overridden, so the units-rail promo card and the hero atmosphere still render blue-black inside a neutral page. Any work on a rule that still holds a legacy value converts it to the v4 tokens in the same commit; a neutral atmosphere is built from `--bg` and `--bg2`.

## 5. Depth and the 3D stage

This is the signature of the build. Keep the numbers consistent; they are a contract, not a suggestion.

**The scene.** `.scene` is a tall section (`132svh`, `165svh` on phones). Inside it, `.stage` is `position:sticky` under the header with `perspective:1000px; perspective-origin:50% 50%`, and `.world` is `transform-style:preserve-3d`.

**The layer stack.** Each layer is absolutely positioned and moved on Z only:

| Layer | Transform | Content |
| --- | --- | --- |
| background plate | `translateZ(-980px) scale(2.12)` | the photograph, `filter:saturate(.62) brightness(.68) contrast(1.05)` |
| mid | `translateZ(-260px)` | atmosphere, scrim |
| sky | `translateZ(-190px)` | second photographic plane |
| text block | `translateZ(70px)` | eyebrow, h1, lead, actions |
| foreground | `translateZ(520px) scale(1.4)` | vignette plate that frames the type |

**The camera.** Scroll progress `p` (0 to 1 across the scene) and pointer offsets `tx`, `ty` drive one transform on `.world`:

```js
world.style.transform =
  'translate3d(0,0,' + (p*300) + 'px)' +
  ' rotateX(' + (-ty*4.5) + 'deg)' +
  ' rotateY(' + (tx*7) + 'deg)';
```

**The portal.** A fixed disc scales up as `p` passes its threshold and opens into the next section. It is the only circle in the system.

**The units wall.** `.units-story` sets `perspective:1400px`, and each card takes its distance `d` from the rail centre: `rotateY(-d*15deg) translateZ(-|d|*80px)`, recomputed on rail scroll inside `requestAnimationFrame`.

**The map plane.** `rotateX(15deg) scale(.965)` at rest, `.flat` releases it to `rotateX(0) scale(1)` when it enters.

**Panels arriving in depth.** `.fee` starts at `translate3d(0,18px,-160px) rotateX(9deg)` and settles to `none` over 1s, with a 90ms stagger per panel.

Rules for anything you add:

1. Animate `transform` and `opacity` only. Never animate layout, `top`, `height` or `filter`.
2. `will-change` goes on the layers that actually move, nowhere else.
3. Maximum five layers in a scene. More than five and the phone drops frames.
4. No `backdrop-filter` inside the 3D stage. Blur and preserve-3d fight, and the result is muddy.
5. No 3D on forms, tables, the modal or the footer. Depth is for photography and panels, not for things a person types into.
6. Everything must be readable with the camera stopped. The scene is an enhancement over a static layout, not a substitute for one.
7. Under `prefers-reduced-motion: reduce` the global rule kills transitions and animations, and the scene must land at its readable end state: layers visible, text at rest, no scroll-driven camera.

## 6. Type

Two families, both Arabic-first, loaded once in `<head>`:

```html
<link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@200;300;400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@200;300;400;500;600&display=swap" rel="stylesheet">
```

- **Alexandria** is the display face: hero, section headings, card titles, prices, fee numbers, the brand. Weight 500 for section headings and card titles, 600 for the hero, 300 to 400 for numbers where scale does the work.
- **IBM Plex Sans Arabic** is the text face: body, labels, meta, forms, buttons, tables. Its Latin matches the Arabic by design, so a bilingual label needs no third font.

### Scale as shipped

| Role | Size | Family / weight | Line-height | Tracking |
| --- | --- | --- | --- | --- |
| hero h1 | `clamp(29px,8.2vw,48px)` phone, `clamp(34px,3.4vw,52px)` desktop | Alexandria 600 | 1.14 | `-.005em` |
| hero sub-line | `clamp(17px,4.6vw,26px)` / `clamp(19px,1.7vw,25px)` | Alexandria 300 | 1.50 | 0 |
| h2 | `clamp(25px,4.4vw,42px)` | Alexandria 500 | 1.24 | `-.01em` |
| card h3 | 15.5px | Alexandria 500 | 1.45 | 0 |
| fee number | `clamp(38px,5vw,58px)` | Alexandria 300 | 1.00 | `-.03em`, tabular |
| stat number | `clamp(26px,3.4vw,38px)` | Alexandria 400 | 1.10 | `-.02em`, tabular |
| price | 21px card, 19px rail | Alexandria 400 | 1.20 | `-.01em`, tabular |
| body | 15.5px | Plex Arabic 400 | 1.85 | 0 |
| lead / section sub | 14 to 14.5px | Plex Arabic 300 | 1.80 to 1.90 | 0 |
| kicker | 9.5px | Plex Arabic 500 | 1.40 | `.26em`, uppercase, `dir="ltr"` |
| `.en` label | 9.5px | Plex Arabic 500 | 1.40 | `.22em`, uppercase, `dir="ltr"` |
| micro label | 8.5 to 10px | Plex Arabic 500 | 1.40 | `.18em` to `.24em`, uppercase, Latin only |

### Arabic typography laws, non-negotiable

1. **Never letter-space Arabic.** Arabic is a joined script; tracking breaks the joins. Tracking belongs to the Latin `.en` line and to uppercase Latin micro labels.
2. **Line-height 1.8 or more for Arabic body.** Display lines never under 1.14. Anything tighter clips diacritics.
3. **No italic and no synthetic oblique.** A slanted Arabic is a defect.
4. **No uppercase and no `text-transform`** on a string containing Arabic.
5. **Arabic floor is 12px**, and 12px is for secondary micro labels only. Body is 15.5px. Below 12px, Latin only. The build currently has a few 10 to 10.5px Arabic labels (the hero fee chips and the step bar); they are below this floor and should come up to 12px when those rules are touched.
6. **Mixed lines:** Arabic first, Latin in its own element (`<span class="en" dir="ltr">`), under or after the Arabic. Never replace the Arabic label with English, never drop the English line.
7. **Punctuation in Arabic sentences is Arabic:** `،` `؛` `؟`. Latin punctuation stays inside Latin fragments.
8. **Digits are Latin** (`18,500`) with `font-variant-numeric:tabular-nums` in prices, stats, fee numbers, tables and codes. Currency after the number: `18,500 ج.م`. Rent adds ` / شهر`. Never abbreviate to `4.2 مليون`; write `4,200,000`.
9. **No per-glyph animation on Arabic.** Split-text effects destroy the joins. Animate the line or the block.
10. **Do not justify Arabic.** Right-aligned, ragged left.

## 7. Layout and spacing

- Container `.wrap`: `max-width:1240px`, `padding-inline:clamp(18px,4vw,40px)`.
- Section rhythm: `padding-block:var(--sp)` (`clamp(64px,8vw,120px)`). Alternate bands use `.sec.alt` with `--bg2` and 1px `--line2` top and bottom borders.
- Section head: a full-width kicker row with a hairline rule running to the edge (`kick::after`), then the h2 and the sub. Desktop splits into two columns, `minmax(0,1fr) minmax(0,.9fr)`, aligned to the end, `clamp(24px,4vw,64px)` gap. The kicker always spans both columns.
- Grids: cards and fee panels are separated by 1px hairlines, never by gaps of shadow. `.fees-grid` uses `gap:1px` over a `--line2` background, which draws the grid with the background itself.
- Phones: the units section becomes a horizontal snap rail (`scroll-snap-type:x mandatory`, cards at `74vw`, `aspect-ratio:3/4`), and the search panel stacks into a single column with the segmented control on top.
- RTL is the default: `<html lang="ar" dir="rtl">`, logical properties only (`padding-inline`, `inset-inline`, `border-inline-start`, `text-align:start`). No `left`/`right` in new CSS.

## 8. Components

**Header.** 74px on desktop, 58px on phones, `background:rgba(8,9,11,.82)` with `backdrop-filter:saturate(140%) blur(14px)` and a 1px `--line2` bottom border. This is the only glass surface in the system. Scrolled state `.sc`: `rgba(8,9,11,.94)`, border moves to `--line`. Brand mark 38px (30px on phones) at `--r`. Nav links 13.5px `--mut`, hover to `--tx` with a 1px underline that scales from the inline-start. One outline action at the end; hidden under 760px.

**Hero scene.** The 3D stage in section 5. Type block sits at `+70px` on Z, bottom 15% on phones and bottom 0 on desktop with `width:min(700px,52vw)`. Eyebrow is 9.5px uppercase with a 5px `--gold` dot before it. One h1, one sub-line, one lead, two actions maximum.

**Fee ledger (hero).** A row of hairline-topped chips, not cards: no background, no border except a 1px top rule, dividers between chips at `rgba(250,248,244,.09)`. Each chip: a tabular number in Alexandria at `clamp(19px,5vw,24px)`, and a 10px label under it.

**Step bar (hero).** Hairline-topped list, dividers between items, each item a 12.5px Alexandria label and a 10.5px caption, with a 1px-stroke SVG. No panel, no glass.

**Search panel.** `--bg2`, 1px `--line`, `--r`. Three parts on desktop: a segmented Sale/Rent control (`grid-template-columns:auto 1fr auto`), the fields, then the submit button filling the panel height. Segments are 50px tall, the checked one is `--tx` fill with `#08090B` text, dividers at `--line`. Fields have an 8.5px uppercase label above a 13px value, `padding:14px 18px`, dividers between fields. On phones the panel becomes one column: segments on top, fields in a 2-up grid, the button full width at 52px.

**Stats row.** Numbers in Alexandria 400 at `clamp(26px,3.4vw,38px)`, tabular, a 9.5px uppercase label under each, dividers at `--line2`, a bottom hairline closing the row.

**Unit card.** `--bg2` fill, 1px `--line2`, `--r`, no shadow, hover moves the border to `rgba(250,248,244,.26)` and nothing else. Body padding 16px. Order: a 9px kicker with a `--gold` dot, the title in Alexandria 15.5px, a specs line at 11.5px `--mut`, then a price row above a `--line2` hairline with the price in Alexandria 21px tabular and the unit code as a 8.5px tracked label. The contact action is a 38px `--r` button at 12.5px. Nothing lifts, nothing glows.

**Fees panel.** The three numbers (0% / 1% / half month) are the loudest type on the page after the hero: Alexandria 300 at `clamp(38px,5vw,58px)`, `-.03em`, tabular. Each panel is a hairline cell in a 1px-gap grid, with a 13px explanation separated by a `--line2` rule.

**Steps.** Ordered rows, each opened by a 1px `--line2` top rule: a 11px tracked index, a 17px Alexandria title, a 13.5px description.

**Band.** `--bg2` with hairline top and bottom, items divided by `--line2`, each with a 1px-stroke SVG, a 13.5px Alexandria label and an 8.5px tracked caption.

**Map panel.** `.mapbox` at `--bg2`, `--r`, `rotateX(15deg) scale(.965)` until it enters, then flat. Segmented buttons inside at 1px radius, 12px.

**Modal.** `--bg2`, `--r`, 1px `--line`, no shadow, no inner glow (`::before` is hidden). Scrim `rgba(4,9,15,.74)`. Open state is `display:flex` plus an opacity and 12px rise over `--m-base`. Prices inside use Alexandria tabular.

**Footer and contact.** `--bg` with a `--line2` top border, 12px text, `--mut2` secondary. The contact block is a hairline-topped band, no card, no background image.

## 9. Motion

Tokens as in section 3. The shipped vocabulary:

- Hover and press: 200 to 280ms `--e-settle`, colour and border only.
- Reveal on scroll: `opacity 0→1` with a small `translate3d` in Z (`-160px` for panels), 900ms to 1s, stagger 90ms, maximum four items.
- Scene camera: driven by scroll inside `requestAnimationFrame`, never by a timer, and clamped so a fast flick cannot overshoot.
- Cards on the wall: recomputed per scroll frame from their distance to the rail centre, with `will-change:transform`.
- Nothing loops. No ambient gradients, no floating shapes, no text parallax.
- `prefers-reduced-motion: reduce` is a hard requirement and the file already carries a global kill-switch (`*,*::before,*::after{animation:none;transition:none}`). Every new animated block also needs its own end-state reset so it is visible and readable with motion off.

## 10. Icons and imagery

- Icons are inline SVG: `viewBox="0 0 24 24"`, `fill:none`, `stroke:currentColor`, `stroke-width:1.6`, 14 to 18px in UI, 1px strokes on decorative marks. Define once as `<symbol>`, reference with `<use href="#id">`.
- No emoji, no icon fonts, no clip-art, no vector "illustration" people.
- Photography carries the colour. The hero plate is deliberately desaturated and darkened (`saturate(.62) brightness(.68) contrast(.95 to 1.05)`) so the type sits on it without a heavy scrim.
- Unit photos are real and never labelled as something they are not. No stock people, no 3D renders presented as real units, no crop that hides a defect.

## 11. Accessibility

- Measured on the shipped palette: `--tx` on `--bg` 18.8:1, headline white 19.6:1, `--mut` 6.1:1, `--gold` 12.6:1, `--mut2` 3.6:1 (uppercase Latin micro labels only, never body).
- Focus is visible on every interactive element: 2px `--gold` outline, 3px offset. Never removed.
- Touch targets 44px minimum; the header action is 36px tall by design, so on phones it is hidden rather than shrunk further.
- `lang="ar"` on the page, `lang="en"` plus `dir="ltr"` on Latin fragments, so screen readers switch voice.
- The page must be usable with the camera stopped, with motion off, and with images slow to load.

## 12. What to avoid

- Blue-black, navy, or a blue-tinted dark gradient. The ground is neutral near-black.
- Light pages, white cards, beige canvases. This system is dark only.
- Shadows, glows, neon edges, floating cards, glass panels anywhere except the header.
- Rounded cards, pill chips, 12 to 20px radii. Geometry is 2px.
- A second accent colour, or the sand accent used as a large fill.
- Letter-spacing on Arabic, italic Arabic, uppercase Arabic, justified Arabic.
- Emoji, icon fonts, clip-art, stock photography of people shaking hands.
- A claim the product cannot support today: no "first", no "biggest", no AI matching, no guarantees.
- Placeholder Latin lorem in an Arabic product. Sample content is Arabic and labelled as sample.

## 13. Hard facts that outrank any visual choice

These are product rules, not style. A design change never overrides them.

1. Arabic first, English beside it, on every label.
2. 0% commission from the owner.
3. 1% from the resale buyer, after closing.
4. Half a month from the tenant, after the contract is signed.
5. No money moves inside the site. All contact goes through WhatsApp to the R-TECH team.
6. Sample data is labelled `نموذج تجريبي` wherever it appears.
7. No claim the product cannot support today.
8. No emoji.
9. `index.html` at the repo root is the old site and is never touched. Work lands in `v5/`.

## 14. Where things live

- `DESIGN.md` (root): this file, canonical.
- `.claude/skills/rtech-design-system/SKILL.md`: the same content, so a coding agent picks it up automatically.
- `.claude/skills/rtech-copy-rules/SKILL.md`: the Arabic voice, banned phrases, and the exact wording for commission and review.
- `.claude/skills/rtech-page-structure/SKILL.md`: section order, anchors, nav.
- `.claude/skills/rtech-motion/SKILL.md`: the motion timeline in detail. If it disagrees with section 5 or 9 here, this file wins and that one gets corrected.
- `.claude/skills/rtech-motion-craft/SKILL.md`: the judgement over the motion timeline — whether a thing should move, how long it takes, how a group moves together, and how to review it.
- `.claude/skills/rtech-taste/SKILL.md`: the art-direction bar — one system, every visual renders, composition taken from a stated reason, and the copy shapes that read as model-written.
- `.claude/skills/rtech-audit/scripts/audit.mjs`: the automated check. Its palette table mirrors section 3.
