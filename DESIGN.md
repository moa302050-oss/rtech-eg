---
name: R-TECH
version: 13
updated: 2026-12-25
status: approved by the owner — this is the design he signed off, not a proposal
source_of_truth: /v13 (live at https://moa302050-oss.github.io/rtech-eg/v13/)
language: ar-EG
direction: rtl
viewports:
  base: 390x844
  desktop: 1356x847
colors:
  ground:
    navy: "#07101D"
    navy2: "#0B1828"
    app_bg: "#061220"
    panel: "#0B2136"
  surface:
    card: "#0F2033"
    card2: "#132840"
  text:
    ink: "#F6F1E7"
    ink_bright: "#F2F7FC"
    mut: "#A6B7CB"
    mut2: "#7689A0"
  accent:
    gold: "#D8A94A"
    gold_light: "#F0CE8B"
    gold_bright: "#E6B94F"
    gold_pale: "#F7DD9C"
    gold_deep: "#C08E2C"
    cyan: "#3FB0DC"
  lines:
    line: "rgba(246,241,231,.12)"
    line2: "rgba(246,241,231,.07)"
  state:
    ok: "#57C99A"
    warn: "#E5B45F"
  hero_gradient: "#011432 → #00142C → #013161"
typography:
  display:
    family: Alexandria
    weights: [300, 400, 500, 600, 700]
    use: Arabic headings, prices, numbers, brand
  body:
    family: IBM Plex Sans Arabic
    weights: [300, 400, 500, 600]
    use: everything else
  latin_numerals:
    family: Poppins
    weights: [500, 600, 700]
    use: the wordmark, the 0% figure, the Latin hero line and the English sub-labels
  loading: Google Fonts, display=swap, preconnect to fonts.gstatic.com
  scale:
    hero_latin: "29px / 600 Poppins"
    hero_zero: "52px / 700 Poppins"
    brand_word: "21px / 700 Poppins, letter-spacing .02em"
    h2_section: "16.5px / 700, white, with a gold rule under it"
    h2_plain: "16px / 600"
    card_title: "10.5px / 600, line-height 1.35"
    card_price: "15px / 600, gold2, dir=ltr"
    body: "14px / 1.7"
    micro_label_en: "6.4–9.5px / letter-spacing .2em / uppercase / ltr"
    tab_label: "10px Arabic with 6px English under it"
spacing:
  app_width: 480px
  gutter: 16px
  card_body: "8px 9px 9px"
  radius:
    r: 16px
    r2: 20px
    pill: 999px
elevation:
  rule: one glow per screen, never two
  resting: "0 1px 0 rgba(255,255,255,.05) inset, 0 8px 22px rgba(2,7,15,.32)"
  raised: "0 1px 0 rgba(255,255,255,.06) inset, 0 14px 34px rgba(2,7,15,.42)"
  gold: "0 10px 30px rgba(216,169,74,.28)"
  pressed: "0 1px 0 rgba(255,255,255,.08) inset, 0 2px 8px rgba(2,7,15,.3)"
borders:
  default: "1px solid rgba(246,241,231,.12)"
  quiet: "1px solid rgba(246,241,231,.07)"
  active: "1px solid rgba(216,169,74,.5)"
breakpoints:
  small: 399px
  compact: 700px
  desktop: 900px
motion:
  v13_as_shipped: none — the approved build has no keyframes, no reveals, no parallax except the hero background-position drift
  v14_candidate:
    card_reveal: "460ms, rise 14px, stagger 50ms, cap 6 per group, cubic-bezier(.22,1,.36,1)"
    count_up: "700ms, ease-out cubic, ends on the exact value"
    headline_shine: "one pass, 1150ms, delay 300ms, gold-tinted, no loop"
    press: "180ms colour, border and a 1.5% scale"
  reduce_motion: "everything off, content visible, renders pixel-identical to v13"
pages:
  - index.html      # home: his hero pixels, sectors, three gates, search, featured cards
  - map.html        # Leaflet map, nine areas, pin list, sheet
  - unit.html       # one unit: gallery, price, specs, WhatsApp, similar units
  - filters.html    # type grid, chips, results
  - saved.html      # saved units and saved searches
  - assistant.html  # the guided assistant
  - add.html        # owner submission: photos, details, location, review
  - dashboard.html  # owner dashboard: stats, tabs, my properties
  - profile.html    # account, settings, contact
---

# R-TECH — design system

This file describes **v13**, the build the owner approved. Where a value here and the CSS disagree, the CSS wins and this file gets corrected in the same commit. Where a rule here and a request from the owner disagree, the owner wins.

Three documents own different things and must not be confused:

- **`DESIGN.md` (this file)** — the tokens, the components, the page map.
- **`COPY.md`** — every word on the site.
- **`v13/CREDITS.md`** — where each image came from and under what licence.

`DESIGN-v4.md` is history. It describes the v4 build and is kept for the record only.

## 1. Why the palette is what it is

The ground is night navy, the surface is one step lighter, and gold is the only accent that is allowed to carry meaning: the fee, the price, the primary action, the live marker. Photography supplies every other colour in the frame.

There are two gold registers and they are not interchangeable. `--gold` `#D8A94A` is the working accent — rules, borders, chips, the underline. `--gold2` `#F0CE8B` is for text that must stay readable on navy — prices, the Arabic sub-line under the Latin hero. Using `gold2` for a rule makes the screen look washed; using `gold` for a price makes it look muddy.

Cyan `#3FB0DC` appears exactly once in the identity: the `&` in the wordmark. It is not a second accent and must never be used for a control.

The home hero is the owner's own composite, shipped as pixels (`v13/img/hero-his.png`, 756×412). The header gradient above it is sampled from the crop's own top row (`#011432 → #00142C → #013161`) so there is no seam. Nothing is drawn on top of it, nothing is redrawn from it, and no stock photograph replaces it.

### Colour

Approved by the owner on 1 Jan 2027. These six values are the reference, and the site carries them as they are.

| Role | Value | Job |
| --- | --- | --- |
| BASE | `#061220` | page background |
| SURFACE | `#0F2033` | cards and panels |
| CARD | `#FFFFFF` | listing cards |
| INK | `#F2F7FC` | text on dark |
| MUTED | `#93A8BF` | labels and second lines |
| GOLD | `#F0CE8B → #D8A94A` | price, primary CTA and logo only |

On white cards the price uses the darker end, `#D8A94A`, for contrast.

The rule: navy holds the space, white does the reading, gold does the money, one accent used small.

## 2. Type

Alexandria for Arabic display, IBM Plex Sans Arabic for body, Poppins for Latin numerals and the wordmark. Three families is the ceiling and Poppins is only ever used for short Latin strings.

Arabic is never tracked negative. Latin numerals, codes and prices are pinned `dir="ltr"` and are set in Alexandria or Poppins, never in the body face.

Bilingual rule, applied everywhere: Arabic first, English under it, at every width. The English line is smaller, `--mut2`, uppercase where it is a label. A label with no English under it is a bug; a label with the English above the Arabic is a bug.

## 3. Space, radius, elevation

The app column is 480px wide and centred, with a 16px gutter; everything below 480px is full width. Radius is `--r` 16px for controls and `--r2` 20px for cards and panels; pills are 999px.

Elevation is one language: a hairline of inner light on top, a soft drop under it. One gold glow per screen, on the primary action only. Two glows on one screen is the single most reliable way to make this design look cheap.

## 4. The listing card, in order

`v13` overrides the card to a white surface on the navy ground. Top to bottom: the photo (16:10, cover, rounded top corners), the deal badge on the right (`للبيع` / `للإيجار` with the English under it), the favourite heart on the left, the optional `Hot deal` tag, then a centred body: the title (`<h3>`, 10.5px), the spec row (area, bedrooms, area name), and the price in `gold2` on a hairline. Nothing else goes on the card.

## 5. The screens

Nine pages, listed in the front matter. The order inside each one is fixed:

- **Home.** Header → his hero → eight sector tiles in one row (Arabic with English under) → three gates (بيع / إيجار / استثمار) → the search field → the featured grid (two columns) → the tab bar. Nothing is added above the hero.
- **Map.** Leaflet with dark tiles and the attribution kept, nine pins in the owner's order, Arabic label over English, a hairline leader line to each pin, gold dashed lines from New Cairo, a count pill, a sheet with the top three units.
- **Unit.** Gallery with counter and arrows → title and place line → price → specs (area only for non-residential) → «للتواصل» → similar units. The owner's number is never rendered.
- **Filters.** Type grid → chips → the apply button, in flow above the results, never floating over a field.
- **Saved, Assistant, Profile.** List-first screens; every empty state is written out in Arabic, never a blank panel.
- **Add.** Photos → Details → Location → Review. That order is fixed.
- **Dashboard.** Greeting → three stats → tabs (bilingual) → my properties.

## 6. Motion

**As shipped in v13 there is none.** No keyframes, no reveals, no parallax loop; the only motion is the hero background-position drift, and that is disabled under reduce-motion.

`v14/` is the same build with a motion layer added, kept separate so the approved build is never at risk. If v14 is approved, this section gets replaced by its numbers. Until then, v13 is the design.

The rules any motion must pass, whatever build it lands in:

- One idea per screen. A reveal and a count-up on the same screen compete; pick one.
- `transform` and `opacity` only. Never `width`, `height`, `top`, `left`, `filter` or `box-shadow`.
- Nothing loops, nothing pulses, nothing glows.
- No library. No more than a few KB.
- Under `prefers-reduced-motion: reduce` every effect is off and the page renders pixel-identical to the static build.
- With JS off nothing is hidden. Every class that hides content is added by JS, never in the HTML.

## 7. What is ours, and no template has it

**Arabic-first RTL.** `lang="ar" dir="rtl"`, logical properties everywhere (`inset-inline`, `margin-block`, `padding-inline`), never physical `left`/`right`. Anything that must not flip — codes, prices, the Latin wordmark — is pinned `dir="ltr"` or `<bdi>`. A rule written with a physical side is a bug even when it looks right.

**The fee is the product.** 0% on the owner, 1% on the resale buyer after closing, half a month on the tenant after the contract. It is stated on the hero, in the meta description, on the poster and in the WhatsApp message, always in the same words. No payment is ever collected on the site.

**The contact path.** Every unit routes to R-TECH WhatsApp (+20 109 269 4195) with the unit code prefilled. The owner's number never appears.

**The honesty rule.** Every number on a card is market data and labelled as such; every demo screen says it is a demo; every limit is written where the limit is.

## 8. Hard rules

1. No new colour. Every colour comes from section 1.
2. No new component shape. A new screen is a variant of an existing one.
3. No invented badge, price, statistic, team name, credit or claim.
4. The owner's phone number is never rendered. Contact is R-TECH WhatsApp with the unit code.
5. No payment UI. Fees are stated, never collected.
6. Motion touches `transform` and `opacity` only, and switches off under reduce-motion.
7. Anything not real is labelled in place, in Arabic.
8. The owner's own design is reproduced, not reinterpreted. Where his composite and a rule here disagree, his composite wins and this file is corrected.

## Appendix — known gaps in v13, recorded not resolved

- No `<h1>` on the home page: the headline is pixels inside `hero-his.png`, so it is not selectable, not translatable and not readable by a screen reader beyond the alt text. Only one of the nine pages has an `h1`.
- The home hero is a 756×412 PNG at 575,652 bytes and is displayed full width, so it upscales on desktop. The same pixels as WebP are 81,692 bytes and as AVIF 42,534.
- `v13/img/logo-mark.png` is 396×354 (143,849 bytes) and is displayed at 46×41.
- No Open Graph tags on any page, so a shared link has no preview card.
- The nine pages load three families and eleven weights from Google Fonts; the Arabic and Latin subsets come to about 590 KB if every weight is used.
