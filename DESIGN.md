---
name: R-TECH
version: 11
updated: 2026-12-21
status: shipped
source_of_truth: /demo (live at https://moa302050-oss.github.io/rtech-eg/demo/)
language: ar-EG
direction: rtl
viewports:
  base: 390x844
  desktop: 1356x847
colors:
  ground:
    ivory: "#F1F4F9"
    paper: "#FFFFFF"
    cream: "#E8EEF6"
    cream2: "#DCE4EE"
  chrome:
    navy: "#0A1526"
    navy2: "#12233D"
    navy3: "#0E1B30"
    navy4: "#16294A"
    hairline_on_navy: "rgba(255,255,255,.08)"
    hairline_on_navy_strong: "rgba(255,255,255,.12)"
  text:
    ink: "#0A1526"
    ink2: "#26364E"
    mut: "#5A6A80"
    mut2: "#8494A8"
  lines:
    line: "#E2E8F1"
    line2: "#EDF1F7"
  accent:
    gold: "#E0B44A"
    gold_d: "#B98F2E"
    gold_l: "#F0CE7E"
    gold_soft: "rgba(224,180,74,.16)"
    cyan: "#35C6E8"
    cyan_d: "#1C9FBC"
    cyan_soft: "rgba(53,198,232,.13)"
  state:
    ok: "#1F9D6B"
    ok_soft: "rgba(31,157,107,.12)"
    warn: "#B26B1E"
    err: "#A83A3A"
typography:
  display:
    family: Alexandria
    weights: [300, 400, 500, 600, 700]
    use: headings, prices, numbers, brand
  body:
    family: IBM Plex Sans Arabic
    weights: [300, 400, 500, 600]
    use: everything else
  loading: Google Fonts, display=swap, preconnect to fonts.gstatic.com
  scale:
    h1: "clamp(27px, 4vw, 44px) / 600"
    h2: "clamp(21px, 2.7vw, 30px) / 600"
    h3: "16px / 600"
    card_title: "13.5px / 500, body font"
    body: "15px / 1.8"
    sub: "14px / 1.85 / 300"
    price_card: "16px / 600, display font"
    micro_label_en: "9.5px / letter-spacing .2em / uppercase / ltr"
    code: "9.5px / letter-spacing .14em / ltr"
    market_chip: "8.5px / letter-spacing .16em"
spacing:
  wrap: 1240px
  gutter: "clamp(16px, 3.2vw, 30px)"
  header_height: 64px
  card_body: "11px 12px 12px"
  gaps: [2, 4, 6, 8, 10, 12, 14, 16, 18, 22, 26, 30]
radius:
  r: 16px
  r_sm: 12px
  card: 16px
  search_card: 18px
  gallery: 16px
  brand_mark: 9px
  pill: 999px
elevation:
  card_hover: "0 20px 40px -28px rgba(10,21,38,.4)"
  search_card: "0 24px 50px -34px rgba(10,21,38,.45)"
  active_tab: "0 6px 14px -8px rgba(185,143,46,.9)"
  rule: no shadow except these three; everything else is a 1px border
borders:
  default: "1px solid #E2E8F1"
  card_hover: "1px solid rgba(224,180,74,.65)"
  on_navy: "1px solid rgba(255,255,255,.08)"
motion:
  tokens:
    fast: 150ms
    base: 280ms
    slow: 560ms
    ease_out: "cubic-bezier(.22,.61,.36,1)"
    ease_in_out: "cubic-bezier(.65,.05,.36,1)"
  hero_image: "1400ms, scale 1.12 -> 1.02"
  hero_text: "640ms rise, delays 90 / 170 / 270 / 350ms"
  hero_search_card: "620ms rise, delay 430ms"
  scroll_reveal: "520ms, stagger 55ms, cap 6 per group"
  filter_flip: "380ms ease_in_out"
  card_enter: "340ms"
  gallery_crossfade: "320ms"
  page_transition: "200ms out / 300ms in"
  counter: "520ms"
  press: "140ms, scale .97"
  reduce_motion: "all durations 0.001ms, reveals forced visible"
breakpoints:
  desktop: 1000px
  wizard_compact: 760px
  wizard_sticky: 920px
  small: 520px
components:
  header: sticky, 64px, navy
  hero: full-bleed photo + scrim + search card overlap
  listing_card: photo 4:3, badge, market chip, favourite, price, title, spec row, code, market label
  filter_chip: pill, removable
  results_header: breadcrumb, h1, count, view toggle, filter, sort
  unit_page: breadcrumb, gallery, title, actions, buybox, about, why, faq, similar, rail
  consent_gate: modal, fee lines, checkbox, locked whatsapp button
  owner_wizard: 8 steps, draft saved on device
  ops_page: navy strip, role chips, publish checklist, queue table, restricted deals
---

# R-TECH — design system

This file describes the build that ships today: the eleven-screen demo in `/demo`, which is the v11 blueprint reproduction with the motion layer on top. It is written from the code, not from a wish list. Every value below was read out of `demo/v10.css`, `demo/v11.css`, `demo/demo.css` and `demo/motion.css`. When this file and the build disagree, the build is right and this file is the bug.

The product: an Arabic-first Egyptian real-estate platform. Owners list ready-to-move units, buyers and tenants find them, and contact happens on WhatsApp through R-TECH — never with the owner directly. Photography is the content. The interface is a light, cool room that lets the photograph and the price do the talking.

## 1. Why the palette is what it is

Two families, and they do different jobs.

**Navy `#0A1526` is structure.** It is the header, the footer, the operations strip, headings, prices, and the icon on every control. It is a blue-black, not a neutral black: it sits next to photography without going grey, and it reads as institutional rather than luxurious.

**Ivory `#F1F4F9` is the page, paper `#FFFFFF` is the card.** The ground is cool and very slightly blue so that white cards lift off it with no shadow at all. A card is a white rectangle with a 1px `#E2E8F1` hairline, and that hairline is the whole separation. This is why the elevation section is three lines long: the system separates by line and tone, not by shadow.

**Gold `#E0B44A` is money and commitment.** It appears on the primary button, the active search tab, the price action, the badge on a unit that is actually available, and the fee figures. It never appears as decoration. `#B98F2E` is the readable version of it on white, used for text; `#F0CE7E` is only ever a gradient stop inside the brand mark.

**Cyan `#35C6E8` is anything you can touch that is not money.** Links, the active nav underline, focus rings, the compare affordance, the assistant. It is the system's "this is interactive" signal, and it is deliberately not the same colour as the thing that spends money.

**Green `#1F9D6B` is verification only** — the «مالك موثّق» badge and the completed step in the wizard. Amber `#B26B1E` and red `#A83A3A` are states, not decoration.

There is no fifth accent, no gradient background, and no coloured section. If a new colour is needed, the answer is a different tone from the lists above.

## 2. Type

Arabic display and Arabic body, both from Google Fonts: **Alexandria** for display (300–700) and **IBM Plex Sans Arabic** for text (300–600). Alexandria carries the geometric, slightly condensed feel that makes an Arabic headline read as a headline; IBM Plex Sans Arabic is the reading face, and its Latin is good enough that English words inside Arabic sentences do not look pasted in.

The scale is a real gap, not a ramp: `clamp(27px,4vw,44px)` for an h1 against `15px` body. That gap is the hierarchy. Nothing sits between `16px` and `21px`, and nothing is bolded to fake a level.

Latin is never stripped. A section heading is an Arabic line with an English micro-label above it (`.en`, 9.5px, letter-spacing .2em, uppercase, `dir="ltr"`): `BROWSE` over «بتدور على إيه؟», `SIMILAR` over «وحدات قريبة», `OWNER` / `RESALE BUYER` / `TENANT` over the three fee figures. The English is part of the brand's voice, not a translation to be removed later.

Numbers, prices, unit codes and the tagline are `dir="ltr"` inside the RTL page, always. `RT-204`, `7,700,000 ج.م`, `78 م²` and `Find. Connect. Own.` each sit in their own direction context. Without that, bidi reorders the punctuation and the price reads wrong.

## 3. Space, radius, elevation

The wrap is 1240px with a `clamp(16px,3.2vw,30px)` gutter, and the header is 64px. Gaps come from a plain ladder — 2, 4, 6, 8, 10, 12, 14, 16, 18, 22, 26, 30 — used by eye, not a strict 4/8 token grid. A card's body padding is `11px 12px 12px` with 6px between rows; that tightness is what lets a 390px screen show two and a half cards.

Radius is 16px for cards and panels (`--r`), 12px for small inner surfaces (`--r-sm`), 18px for the search card, and 999px for anything pill-shaped: badges, chips, tabs, the fee pills. The brand mark is the one 9px square.

Elevation is three shadows in the whole system: the search card floating over the hero, a card on hover, and the active search tab. Everything else — the modal, the ops strip, the compare tray — separates by border and tone. If a new surface needs a shadow to be understood, it needs a border instead.

## 4. The listing card, in order

This is the most repeated object in the product, and its order is fixed:

1. **Photo**, 4:3, `object-fit: cover`, 16px radius on the card and the photo clipped by it.
2. **Deal badge**, top-inline-start: «بيع» on gold, «إيجار» as an outline. It says what the unit is offered for, never a claim about quality, and it is the only badge the card carries.
3. **Market-data chip**, bottom-inline-start: `MARKET DATA`, 8.5px, letter-spacing .16em, on a dark translucent ground. It says the numbers on this card come from market data, and it is the honest label the whole build hangs on.
4. **Favourite heart**, top-inline-end, 34px circle, fills red when pressed.
5. **Price** in display font at 16px, with `ج.م/م²` beside it in 11px muted.
6. **Title** as an h3 in the body font at 13.5px/500 — type + area + area name, nothing clever.
7. **Spec row**: rooms, size, baths, each with a 13px outline icon.
8. **Footer**: unit code on one side (9.5px, letter-spacing .14em, `ltr`) and the «بيانات السوق» label with its dot on the other.

The list view (`.row`) is the same anatomy rearranged into a horizontal band, and keeps the same order of information. Never add a badge, a ribbon, a countdown or a "featured" flag to this card. The card has exactly these parts.

## 5. The screens

**Home.** A full-bleed photograph under a navy scrim that fades to ivory at the bottom, the brand kicker (`R-TECH · REAL ESTATE · SMARTER`), one h1, one lead line, and the Latin tagline block. The white search card overlaps the bottom of the photo and holds the segmented tabs (بيع / إيجار / مشاريع), the four selects, and the gold «ابحث» button. Below it: the fee strip (0% / 1% / نص شهر), the category tiles, then the browse sections. The hero is the only place a full-bleed photograph is allowed.

**Results.** Breadcrumb, then a header row: h1 «وحدات للبيع» with the live count beside it, the قائمة/خريطة view toggle, a «فلتر» button on mobile, and a sort select. Below that, the removable filter chips — one pill per active filter plus «امسح الكل» — and then the cards. Empty state is a real one: an icon, a sentence, and a button back into the search.

**Unit page, top to bottom.** Breadcrumb → gallery (main image with a counter and two arrows; thumbnails on desktop) → h1 → sub line (place · sector · code · last update) → four round actions (حفظ، مقارنة، مشاركة، بلاغ) → the buy box with the price, «كلّمنا على واتساب», and the fee line under it («قبل ما نفتح واتساب بنوريك الرسوم وتوافق عليها. مفيش دفع على الموقع.») → «عن الوحدة» specs → «لماذا R-TECH» → the unit's FAQ → «وحدات قريبة». The right rail (desktop) carries «المعلن والبيانات» and «التفاصيل». The owner's phone number never appears anywhere on this page; the advertiser card says R-TECH is the contact.

**The consent gate.** A modal, not a redirect: the unit name, the fee lines for this deal — always «على المالك 0%», plus «على المشتري 1% بعد ما الصفقة تخلص» for a sale or «على المستأجر نص شهر بعد التعاقد» for a rent — one checkbox, and a WhatsApp button that stays visibly locked until the box is ticked. Under it: «رجوع للتصفح» and one line saying the consent is stored with its time and policy version. A receipt is not an approval, and this screen is where that distinction is made physical.

**Owner submission.** Eight steps in a fixed order: نوع العملية، نوع العقار، الموقع، السعر، المواصفات، الصور، بيانات اختيارية، مراجعة ونشر. The step list is a sticky rail on desktop; below 760px it collapses to one bar with the current step and «3 من 8». The draft saves on the device, and the receipt at the end shows the request number with «ده استلام، مش نشر» and the four states it will pass through.

**Operations.** A navy strip with the page title and three live counters, a back link to the owner dashboard, a demo-data notice, the five role chips (مشرف النظام، موظف استقبال، موظف تواصل، مراجع جودة، مدير محتوى) which really change what is enabled, the six-item publish checklist, the queue table with state pills and its three actions (اعتماد النشر، طلب استكمال، رفض بسبب), and the restricted-deals card that is locked to service-role.

**Owner dashboard.** Tabs, the owner's own units with their states, the consent log, and honest empty states for anything with no data yet.

## 6. Motion

Motion is a vocabulary, not decoration, and it is the same five moves everywhere:

- **Entrance.** The hero photograph scales from 1.12 to 1.02 over 1400ms; the kicker, h1, lead and tagline rise 14px with 640ms each, staggered 90/170/270/350ms; the search card follows at 430ms.
- **Reveal.** Cards and panels rise 18px and fade over 520ms as they enter, staggered 55ms and capped at six per group, so a long page does not cascade for a second.
- **Re-layout.** When a filter or a sort changes the results, the cards glide to their new positions (FLIP, 380ms, ease-in-out) instead of jumping. New cards fade in at 340ms.
- **Gallery.** Switching image is a 320ms crossfade with a 1.035 scale settle. A horizontal swipe moves the image with the finger (damped to 35%, capped at 70px) and changes the slide past 48px.
- **Navigation.** A cross-document view transition: the old page leaves in 200ms, the new one arrives in 300ms, and a card's photograph can grow into the unit's hero because both carry the same `view-transition-name`.

The two easing curves are the only ones: `cubic-bezier(.22,.61,.36,1)` for anything arriving, `cubic-bezier(.65,.05,.36,1)` for anything moving between two states. Durations are 150ms (press), 280ms (state), 560ms (entrance).

**Reduce motion is a hard rule, not a nicety.** Under `prefers-reduced-motion: reduce` every duration collapses to 0.001ms, reveals are forced visible, the parallax and the swipe are not attached at all, and no content depends on an animation having run. This was verified at 4× CPU throttling: p95 frame time 16.8ms on the results page and the unit page, one frame over 20ms.

## 7. What is ours, and no template has it

**Arabic-first RTL.** The document is `lang="ar" dir="rtl"`, and every layout rule uses logical properties — `inset-inline-start`, `margin-block-start`, `padding-inline` — never left/right. An icon that means "forward" points left, and the chevrons in the breadcrumb are mirrored with the direction. Anything that must not flip (codes, prices, the Latin tagline, the `MARKET DATA` chip) is pinned with `dir="ltr"`. A rule written with a physical `left` is a bug even when it looks right in one language.

**The Arabic/Latin pairing.** English micro-labels sit above Arabic headings; the brand is «ريتك» with `R-TECH` beneath it; the tagline is English on purpose. Never translate the English away and never drop the Arabic in favour of it.

**The copy voice.** `COPY.md` is canonical for every word; this is the summary. Short Egyptian عامية, polite, second person, no marketing adjectives. It states the fee, the limit and the next step and then stops: «صفر عمولة على المالك», «ده استلام، مش نشر», «الزر بيفتح لما تعلّم على المربع فوق», «مفيش وحدات في المقارنة». It never promises what the system cannot do, and it never uses a competitor's phrasing (Emlikk's «بدون سمسار» is banned outright).

**The honesty rule.** Every number on a card is market data and labelled as such; every screen that is a demo says it is a demo; every limit is written where the limit is, not in a footnote.

## 8. Hard rules

1. No new colour. Every colour comes from the palette above.
2. No new card or component shape. If a screen needs a new object, it is a variant of one of the six in section 5.
3. No invented badge, ribbon, price, statistic or claim. If the build cannot verify it, it is not on the page.
4. The owner's phone number is never rendered. Contact is R-TECH WhatsApp with the unit code.
5. No payment UI. Fees are stated, never collected.
6. Motion only touches `transform` and `opacity`, and it switches off under reduce-motion.
7. Anything not real is labelled in place, in Arabic.

## Appendix — inconsistencies found in the live build (recorded, not resolved)

- `demo/motion.css` defines `.mo-card` hover and press rules, but no script adds that class, so those rules never apply. Cards keep the v10 hover: 2px lift with the v11 gold border.
- `--r` is 16px, but the card was written at 14px in `v10.css` and re-declared at 16px in `v11.css`; other components still hardcode 14px or 18px rather than using the token.
- Two shadow languages coexist: warm borders from the v10 layer (`#D3C8B0`) and cool lines from v11 (`#E2E8F1`). v11 wins on cards; the warm value still exists in the stylesheet.
- The muted greys `--mut` and `--mut2` are used interchangeably for the same label (the «بيانات السوق» line uses `--mut2`, most secondary text uses `--mut`).
- Spacing has no formal scale in code; the ladder in section 3 is the observed set of values, not an enforced token list.
