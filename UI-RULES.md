# UI-RULES — what we take from `ui-ux-pro-max`

A filter over the vendored skill, cut down to what R-TECH actually touches. Rule ids in brackets are the skill's own ids (`references/quick-reference.md`, `data/ux-guidelines.csv`). This file is **not** a design system: `DESIGN.md` still owns colour, type and layout. Nothing here overrides it.

## 1. RTL and Arabic

The skill has no dedicated RTL rule set — its Arabic coverage is font metadata plus the general accessibility rules. RTL authority stays with `DESIGN.md`.

- Arabic + Latin in one face: Alexandria (ours), Almarai, Cairo. Never pair an Arabic face with a Latin-only face at the same weight.
- Prices, areas and codes are tabular and LTR-isolated inside RTL text — `dir="ltr"` on the token, `[number-tabular]`.
- Let URLs, ids and user text reflow (`overflow-wrap: anywhere`), never `word-break: break-all` on prose — `[long-token-wrapping]`.
- Don't force line breaks with blanket `&nbsp;` — `[heading-line-balance]`.
- Mirror direction with logical properties (`inset-inline`, `margin-inline`). The chevron and the "see all" arrow flip with direction; the mic, play and WhatsApp marks don't.
- Contrast is measured, not assumed: `--mut2 #7689A0` on a panel `#0B1A2B` is 4.89:1 (AA pass), `--mut #A6B7CB` on `#061220` is 9.2:1.

## 2. Mobile and touch

- 44×44 minimum target (48 for Material), 8px between targets — `[touch-target-size]`, `[touch-spacing]`. When the visual has to stay small, extend the hit area with padding, not the drawing.
- Inputs at 16px minimum or iOS zooms the page on focus — `[readable-font-size]`.
- Press feedback within 100ms — `[tap-feedback-speed]`, `[press-feedback]`.
- Async: disable the control and show progress — `[loading-buttons]`; past 1s use a skeleton, not a spinner — `[progressive-loading]`.
- Fixed bottom bar: reserve content padding plus `env(safe-area-inset-bottom)` — `[fixed-element-offset]`. Bottom nav ≤5 items — `[bottom-nav-limit]`.

## 3. Forms — publish a unit, request, search

- Visible label per field, not placeholder-only — `[input-labels]`; input height ≥44 — `[touch-friendly-input]`.
- Errors sit under the field, wired with `aria-describedby` and `aria-live` — `[error-placement]`, `[aria-live-errors]`.
- Submit shows loading, then success or error — `[submit-feedback]`; a failed submit keeps every entered value — `[keep-input-on-error]`.
- Semantic input types so the right mobile keyboard opens — `[input-type-keyboard]`.
- Multi-step flows show progress and allow going back — `[multi-step-progress]`; long forms autosave — `[form-autosave]`.

## 4. Maps and charts

- Our map is an SVG stand-in with no tiles, so tile attribution doesn't apply yet; the day we use real tiles, `[map-attribution]` applies.
- The map needs a text alternative and keyboard pan/zoom — `[map-text-alternative]`, `[map-keyboard-no-drag]`; pins must be focusable and openable without a pointer.
- Never colour alone: pins carry a label or shape — `[map-not-color-alone]`.
- Charts: type matched to data `[chart-type]`, visible legend `[legend-visible]`, no red/green-only encoding `[color-guidance]`, real empty and loading states `[empty-data-state]`, `[loading-chart]`, and no motion under reduced-motion `[animation-optional]`. The dashboard has no charts today.

## 5. What makes a page read as AI

- The skill's own generator is the risk: a palette and font picked from a library reads templated — `[style-match]`. We don't use `--design-system`.
- No emoji as icons `[no-emoji-icons]`; one icon set, one stroke width `[icon-style-consistent]`.
- One primary CTA per screen, the rest subordinate — `[primary-action]`.
- Never hover-only interaction — `[hover-vs-tap]`.
- One elevation scale, no random shadows — `[elevation-consistent]`.
- Hierarchy through size, space and contrast, not colour alone — `[visual-hierarchy]`.
