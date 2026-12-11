---
name: rtech-design-system
description: The R-TECH visual system in full: direction, reference basis, exact tokens, Arabic typography rules, layout, surfaces, component specs, motion, accessibility and the banned list. Read before adding or editing any section, card, button, modal, form, badge or animation in v2/index.html.
---

> Canonical copy of this file is `DESIGN.md` at the repo root. Edit both in the same commit.

# R-TECH design system

One file that decides how R-TECH looks. Read it before you touch any section, card, button, modal, form, badge or animation, and change a value here first if the direction changes.

Canonical copy: `DESIGN.md` at the repo root. The Claude skill at `.claude/skills/rtech-design-system/SKILL.md` carries the same text, so edit both in the same commit.

Product context that shapes every choice: an Arabic-first Egyptian real-estate platform where owners list ready-to-move units, and buyers and tenants contact the team on WhatsApp. Photography is the content. The interface is the frame around it.

---

## 1. The direction, in one paragraph

Warm stone, ink, and one clay accent. The page sits on a limestone canvas, cards are paper, type is ink. Arabic display type runs large and light so it reads like carved signage rather than a headline; everything structural is a 1px hairline instead of a shadow. Corners are sharp on photography and on cards, and rounded only where a human thumb touches it. Nothing glows, nothing is glassy, nothing floats. The colour in a screen comes from the photograph of the unit, and the one clay accent appears where a decision is made: the active filter, the kicker above a section, the currency in a price.

That is the whole idea. If a change makes the page look like a generic SaaS dashboard with Arabic on top, it is wrong.

## 2. References this system was built from

Picked from the Refero design-system library (https://styles.refero.design/) for one reason each, and adapted, not copied. Do not import a reference's identity, its fonts or its exact hex values.

| Reference | What was taken |
| --- | --- |
| Aspelin Reitan, architectural gallery (https://styles.refero.design/style/3a331157-f5a5-4640-ada8-8a3ad262ee6a) | The core posture: warm parchment canvas, deep walnut dark bands, full-bleed architecture photography, outlined actions only, zero radius on images and cards, 100px section rhythm. |
| 11x.ai, cinematic editorial desert (https://styles.refero.design/style/850ee61c-4ecd-4558-9c0c-fab99721b34c) | Monumental display type over full-bleed terrain photography, magazine alternation between light spreads and one dark band, a single muted accent instead of a colourful UI. |
| Mesh, bronze ink on midnight paper (https://styles.refero.design/style/1a03b8d7-9204-4c16-ad3c-16306f99fba9) | The dark band: warm near-black rather than blue-black, accent used as 1px rules and outlined actions, never as a fill, and wide-tracked Latin micro labels as section markers. |
| Apollo, sun-baked limestone (https://styles.refero.design/style/3963a727-8dec-4308-80c0-3ae198d15b87) | Limestone page canvas with cream cards, deliberately flat surfaces (borders and tonal steps instead of shadows), display serif at a medium weight rather than bold, accent rationed to actions only. |
| Garden Eight, monumental cream editorial (https://styles.refero.design/style/e4593570-e43f-4eda-8618-0bb704d5ebb7) | Scale discipline: huge type at hairline weight, very large negative space, a two-colour palette treated as a rule rather than a starting point. |
| Huddle, pastel inventory on cream (https://styles.refero.design/style/2cfd1a08-e5b1-4bd8-9270-29aa08f80aa0) | The listing language: muted category tiles, pill filter chips against square cards, all-caps micro labels above section titles, a directory that does not shout. |
| Planpoint, property blueprint (https://styles.refero.design/style/fc96be71-d71b-4fc1-a041-f13b3eae7dd5) | The functional layer for search, filters, forms and numbers: flat surfaces, one action colour, big tabular figures, pill geometry kept only for chips and tags. |

## 3. Tokens

Paste this into the single `<style>` block. Every colour, size and duration in the page comes from a token here. A hardcoded hex in a rule is a bug.

```css
:root{
  /* surfaces: limestone canvas, paper cards */
  --stone-50:#FDFBF7;   /* paper: cards, inputs, modals */
  --stone-100:#F7F2E9;  /* alternate band, table stripes */
  --stone-200:#F1EADF;  /* page canvas */
  --stone-300:#E3D9C8;  /* card and input border */
  --stone-400:#D8CBB6;  /* section rule, divider */
  --stone-500:#C3B49B;  /* strong border, disabled edge */

  /* ink */
  --ink:#191411;        /* headings, primary text */
  --ink-2:#2B2320;      /* body text */
  --ink-3:#4A423C;      /* secondary body */
  --muted:#6F645A;      /* captions, meta, 5.1:1 on stone-200 */
  --muted-2:#8A7F73;    /* micro labels only, never running text */

  /* one accent: fired clay */
  --clay:#B4633A;       /* kicker, active filter, currency, link underline */
  --clay-deep:#8E4A28;  /* pressed state */
  --clay-wash:rgba(180,99,58,.10);

  /* dark band: warm near-black, never blue-black */
  --night:#12100E;
  --night-2:#1B1714;
  --night-ink:#F6EFE4;
  --night-muted:#B7AB9C;
  --night-line:rgba(246,239,228,.14);

  /* semantic, low saturation, status only */
  --ok:#55634A;    --ok-wash:rgba(85,99,74,.13);
  --wait:#9A6B22;  --wait-wash:rgba(154,107,34,.14);
  --stop:#9C3F2C;  --stop-wash:rgba(156,63,44,.12);

  /* type */
  --disp:'Alexandria','IBM Plex Sans Arabic',system-ui,sans-serif;
  --body:'IBM Plex Sans Arabic','Alexandria',system-ui,sans-serif;
  --mono:ui-monospace,'SF Mono',Menlo,monospace;

  /* spacing, 4px base */
  --s1:4px;  --s2:8px;  --s3:12px; --s4:16px; --s5:24px;
  --s6:32px; --s7:48px; --s8:64px; --s9:96px; --s10:128px;

  /* radius: sharp architecture, round only for touch */
  --r-0:0px;     /* images, cards, panels */
  --r-sm:6px;    /* buttons, inputs, selects */
  --r-md:10px;   /* modal only */
  --r-pill:999px;/* chips, tags, status badges */

  /* motion */
  --m-1:160ms; --m-2:240ms; --m-3:420ms; --m-4:720ms;
  --e-out:cubic-bezier(.16,1,.3,1);
  --e-inout:cubic-bezier(.4,0,.2,1);

  /* the only shadow in the system */
  --sh-modal:0 32px 80px -32px rgba(25,20,17,.42);
}
```

## 4. Colour rules

| Role | Token | Rule |
| --- | --- | --- |
| Page | `--stone-200` | The canvas. Never pure white as a page background. |
| Card | `--stone-50` | Paper on limestone, separated by a 1px `--stone-300` border. |
| Dark band | `--night` | At most one dark band per page, plus the footer. Never a dark hero followed by a dark section. |
| Accent | `--clay` | Budget: under 5% of any screen. Kickers, active filter fill, currency glyph, link underline, one hairline detail. |
| Status | `--ok`, `--wait`, `--stop` | Status only, always with a word next to the colour. Never decorative. |

- The accent is never body text, never a large fill, never a gradient.
- No second accent. If a screen feels like it needs another colour, the layout is wrong.
- Pure `#000` and pure `#FFF` are not surfaces. On the dark band, ink is `--night-ink`, not white.
- Gradients are allowed in exactly two places: the scrim over a photograph, and a photograph itself. Nowhere else.
- Contrast floors: body text 4.5:1, large display 3:1, hairlines are structure and not text. `--muted` on `--stone-200` is 5.1:1 and is the lightest text allowed for running copy.

## 5. Type

Two families, both Arabic-first, both loaded from Google Fonts with the Arabic and Latin subsets:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@200;300;400;500;600&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600&display=swap" rel="stylesheet">
```

- **Alexandria** is the display face: headings, the brand, prices, section numbers, gate labels. Use weight 300 at large sizes and 500 for card and component titles. The light weight at large size is the signature; bolding it kills the effect.
- **IBM Plex Sans Arabic** is the text face: body, labels, meta, forms, tables, buttons. Latin inside it matches the Arabic by design, so a bilingual line does not need a third font.

### Scale

| Token | Size | Weight | Line-height | Tracking |
| --- | --- | --- | --- | --- |
| `display-xl` hero | `clamp(40px,7.2vw,96px)` | 300 | 1.16 | 0 |
| `display` section statement | `clamp(32px,4.8vw,60px)` | 300 | 1.22 | 0 |
| `h2` | `clamp(26px,3.2vw,40px)` | 400 | 1.30 | 0 |
| `h3` card title | `clamp(20px,2.2vw,24px)` | 500 | 1.45 | 0 |
| `lead` | `clamp(17px,1.7vw,21px)` | 300 | 1.70 | 0 |
| `body` | 18px | 400 | 1.80 | 0 |
| `body-sm` | 16px | 400 | 1.75 | 0 |
| `label` | 14px | 500 | 1.60 | 0 |
| `micro-ar` | 12.5px | 500 | 1.60 | 0 |
| `micro-en` | 10.5px | 500 | 1.40 | `.16em`, uppercase, `dir="ltr"` |
| `price` | `clamp(24px,2.4vw,32px)` | 500, `--disp` | 1.20 | 0, `tabular-nums` |
| `code` unit code | 12px `--mono` | 500 | 1.40 | `.06em`, `dir="ltr"` |

### Arabic typography rules, non-negotiable

1. **Never letter-space Arabic.** Arabic is a joined script; tracking breaks the joins. `letter-spacing` is for the Latin `.en` line only.
2. **Line-height 1.7 or more for Arabic body.** Anything under 1.5 clips diacritics and reads crowded. Arabic display never goes under 1.16.
3. **No italic and no synthetic oblique.** Arabic has no italic; a browser-slanted Arabic is a defect.
4. **Never uppercase, never `text-transform`,** on a string that contains Arabic.
5. **Arabic minimum size 14px.** Below that, only Latin. Prices and codes never go below 12px.
6. **Mixed lines:** Arabic first, Latin in its own element, `<span class="en" dir="ltr">`, either under the Arabic or after it on the same line. Never replace the Arabic label with English and never drop the English line.
7. **Punctuation in Arabic sentences is Arabic:** `،` `؛` `؟`. Latin punctuation inside an English fragment stays Latin.
8. **Digits are Latin** (`18,500`) everywhere, with `font-variant-numeric:tabular-nums` in prices, tables and codes. Currency after the number with a thin space: `18,500 ج.م`. Rent adds ` / شهر`. Never abbreviate a price into `4.2 مليون`; write `4,200,000`.
9. **No per-letter animation on Arabic.** Split-text effects destroy the joins. Animate the line or the block, never the glyphs.
10. **Do not justify Arabic text.** Right-aligned ragged left, always.

## 6. Layout and spacing

- Container: `max-width:1240px`, `padding-inline:40px` desktop, `24px` mobile. Full-bleed sections break the container only for photography and the dark band.
- Grid: 12 columns, `24px` gutter desktop, `16px` mobile. Editorial asymmetry is allowed (7/5, 8/4). Do not centre everything; the page should read left-to-right in rhythm even in RTL.
- Section rhythm: `96px` block padding desktop, `64px` tablet, `48px` mobile, separated by a 1px `--stone-400` rule rather than a colour change. A section without a rule needs `--s9` of air instead.
- Listing grid: 3-up above 1100px with a minimum card width of 320px, 2-up from 720px, 1-up below. Cards align to a baseline grid so prices line up across a row.
- Filters and toolbars sit on a sticky band under the header with `--stone-100` fill and a bottom hairline; they never float as a rounded panel.
- RTL is the default: `<html lang="ar" dir="rtl">`. Use logical properties only (`margin-inline`, `padding-inline`, `inset-inline-start`, `text-align:start`). No `left`/`right` in new CSS.

## 7. Surfaces, borders, elevation

- Flat by design. Depth comes from a tonal step (`--stone-200` to `--stone-50`) plus a 1px border. Not from shadow.
- Borders are 1px and never brighter than `--stone-500` on light or `--night-line` on dark.
- The only shadow in the system is `--sh-modal`, on modals and the mobile drawer. Nothing else casts.
- **No glass, no backdrop blur, no frosted panels.** Text over photography sits on a solid scrim, because a blur over a unit photo hides the product the user came to see. One exception: the header may take `background:rgba(241,234,223,.94)` with `backdrop-filter:blur(10px)` in its scrolled state, so content passing under it stays legible.
- Images: `border-radius:0`, `object-fit:cover`, aspect ratio `4/3` for unit cards, `16/9` for hero and section anchors, `1/1` only for owner avatars (radius `--r-pill`).
- Scrim over a photo: `linear-gradient(0deg, rgba(18,16,14,.82) 0%, rgba(18,16,14,.28) 52%, rgba(18,16,14,0) 100%)`. Text on top is `--stone-50`. Never place text on a photo without the scrim.
- Every card border and image edge is crisp. Do not soften with a 12px to 20px radius; that is the generic SaaS look this system rejects.

## 8. Components

**Header.** 72px tall, transparent over a full-bleed hero, then `rgba(241,234,223,.94)` with a 1px `--stone-400` bottom hairline once the page scrolls 24px. Brand mark on the inline-start edge, Arabic nav labels at `label` size with the Latin micro line beneath, one primary action at the inline-end. No dropdown with a shadow; a panel with a hairline border instead.

**Hero.** Full-bleed photograph, 620px desktop / 480px mobile, text block anchored bottom inline-start with `--s8` inset. Order: kicker, `display-xl`, one line of `lead` at 19px, two actions maximum. The kicker is `--clay` on light photos and `--night-muted` on dark ones. Below 560px the two actions stack, primary first, each `width:100%`.

**Buttons.**
- Primary: `--ink` fill, `--stone-50` text, `--r-sm`, `padding:14px 26px`, `label` size weight 500. On a dark band or a photo, invert: `--stone-50` fill, `--ink` text.
- Secondary: transparent, 1px `--stone-500` border, `--ink` text. On dark, 1px `rgba(246,239,228,.45)`.
- Quiet: text with a 1px `--clay` underline offset 4px.
- Hover changes fill or border only, over `--m-1`. No lift, no scale, no shadow. Focus is `outline:2px solid var(--clay); outline-offset:3px`.

**Gate cards (بيع / إيجار).** Two side by side, 1px `--stone-300` border, `--stone-50` fill, `--r-0`, `min-height:180px`, `padding:32px`, Arabic label at 30px Alexandria 500 with the Latin line under it, and a `code`-style index number in the far corner. Hover darkens the border to `--ink` and moves the index number to `--clay`. Nothing else moves.

**Filter chips.** `--r-pill`, 1px `--stone-500`, `label` size, `padding:8px 18px`. Active: `--ink` fill with `--stone-50` text, no border colour change needed. Horizontal scroll on mobile with a 24px fade at the trailing edge. Multi-select chips show a count, not a second colour.

**Unit card.** Paper card, 1px `--stone-300`, `--r-0`. Image `4/3` with a `--stone-50` label chip at the top inline-start for `نموذج تجريبي` (sample data). Body: `h3` title, Latin `micro-en` line under it, price row, meta row (rooms, baths, `استلام فوري`), then a footer row with the unit code in `--mono` and the status badge plus the contact action. Price is `--disp` 500 with `tabular-nums`; the currency and `/ شهر` sit in `--body` 14px `--muted`. Hover: image scales to 1.03 over `--m-4`, border goes to `--ink`, no shadow, no lift. The footer row is the failure point on narrow cards: below a card width of 360px the contact action goes full width on its own line, with the code and status badge on the line above it. Nothing in the footer ever truncates; a long code wraps the row instead of clipping.

**Status badge.** `--r-pill`, `micro-ar` weight 500, `padding:5px 10px`, tinted wash plus its own text colour, always with a word: `موثّق` / `قيد المراجعة` / `بيانات ناقصة`. Never a bare dot as the only signal.

**Contact action.** The single most important control on a unit. Label `للتواصل`, primary button, WhatsApp glyph as inline SVG at 18px. It opens WhatsApp with the unit code and area pre-filled. Never a phone number, never a form, never a modal in front of it.

**Modal.** `--stone-50`, `--r-md`, `max-width:640px`, `--sh-modal`, scrim `rgba(18,16,14,.62)` with no blur. Open: `opacity 0→1` plus `translateY(12px)→0` over `--m-3` `--e-out`. Fields stagger 40ms, four items maximum. Close is a text button, not an icon-only target under 44px.

**Form fields.** Label above the input at `label` size with the Latin micro line under the label, input 48px tall, `--stone-50` fill, 1px `--stone-300`, `--r-sm`, `padding:0 14px`, `body-sm` text. Focus: border `--ink` plus `outline:2px solid var(--clay); outline-offset:2px`. Error: 1px `--stop` border and a 13px `--stop` message under the field with the field's own words. Never colour alone.

**Tables and admin.** Row height 56px, 1px `--stone-400` row rules, header in `micro-ar` `--muted`, numbers in `--disp` `tabular-nums` aligned to the inline-end, status as a badge. On the dark band, rules become `--night-line` and text `--night-ink`. Below 720px the table does not reflow into cards: it scrolls horizontally inside an `overflow-x:auto` wrapper with a visible trailing fade, and every code and number carries `white-space:nowrap`. A wrapped unit code is a defect, not a layout compromise.

**Footer.** One dark band: brand, three link columns at `body-sm`, the commission line in `micro-ar`, and the WhatsApp action. A 1px `--night-line` above the legal row.

## 9. Motion

Tokens: `--m-1` 160ms for hover and press, `--m-2` 240ms for chips and toggles, `--m-3` 420ms for panels and modals, `--m-4` 720ms for image and scroll entrances. Default easing `--e-out`; use `--e-inout` for anything that moves both ways.

- Scroll reveal: `opacity 0→1` with `translateY(14px)→0` over `--m-4`. One stagger level, 60ms steps, four items maximum, then stop staggering.
- Image hover: `scale(1.03)` over `--m-4`, clipped by `overflow:hidden` on the frame. Never scale a card, a button or text.
- Counters: 900ms, ease-out cubic, tabular figures so digits do not jump width.
- Header: state change only, no animated height.
- Nothing loops. No ambient gradients, no floating shapes, no parallax on text.
- `prefers-reduced-motion: reduce` is a hard requirement: every animation gets a `none !important` counterpart, and the page must be fully usable with zero motion. Gate JS-driven reveals on a `.js` class added only when reduced motion is not requested.

## 10. Icons and imagery

- Icons are inline SVG only: `viewBox="0 0 24 24"`, `fill:none`, `stroke:currentColor`, `stroke-width:1.6`, round caps, 18 to 20px. Define once as `<symbol>` and reference with `<use href="#id">`.
- No emoji anywhere, no icon fonts, no clip-art, no vector "illustration" people.
- Photography carries the brand. Unit photos are real, unretouched, and never labelled as something they are not. No stock people, no 3D renders presented as real units.
- A photo of a unit is never cropped to hide a defect and never stretched. `object-fit:cover` with a declared aspect ratio.

## 11. Accessibility

- Contrast: 4.5:1 for body, 3:1 for large display and for UI borders that carry meaning.
- Focus visible on every interactive element: 2px `--clay` outline, 3px offset, never removed.
- Touch targets 44px minimum, including the badge-adjacent contact action.
- `lang="ar"` on the page, `lang="en"` on Latin fragments so screen readers switch voice.
- Motion, blur and hover are enhancements. The page works without them.
- Every icon-only control has an accessible name in Arabic.

## 12. What to avoid

- Navy, blue, or navy-and-gold. Not the identity.
- Glowing frames, neon edges, animated gradient backgrounds, glassmorphism panels.
- Shadows on cards, lifts on hover, 12 to 20px radii on cards and images.
- More than one accent colour, or the accent used as a fill for large areas.
- Letter-spacing on Arabic, italic Arabic, uppercase Arabic, justified Arabic.
- Emoji, icon fonts, clip-art, generic stock photography of people shaking hands.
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
9. `index.html` at the repo root is the old site and is never touched. Work lands in `v2/`.

## 14. Where things live

- `DESIGN.md` (root): this file, canonical.
- `.claude/skills/rtech-design-system/SKILL.md`: same content, so a coding agent picks it up automatically.
- `.claude/skills/rtech-copy-rules/SKILL.md`: the Arabic voice, banned phrases, and the exact wording for commission and review.
- `.claude/skills/rtech-page-structure/SKILL.md`: section order, anchors, nav.
- `v2/index.html`: the only place styles are applied today. One `<style>` block, tokens in `:root`.
