---
name: rtech-design-system
description: R-TECH visual system: exact palette, type scale, fonts, glass surface, motion tokens and banned styles. Use before adding or editing any section, card, button, modal, form or animation in v2/index.html.
---

# R-TECH design system

Source of truth: the single `<style>` block in `v2/index.html`. Change a value in `:root`, never hardcode a new colour in a rule.

## Palette (exact hex, do not substitute)

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#040C14` | page charcoal |
| `--bg2` | `#0A121B` | alternate band background |
| `--card` | `#121B26` | card base |
| `--card2` | `#18222D` | card top / raised |
| `--gold` | `#E5CCB9` | accents, borders, kickers |
| `--gold-l` | `#F0DFD2` | bright gold, links, prices |
| `--gold-d` | `#A1938D` | gold shadow end |
| `--gold-soft` | `rgba(229,204,185,.12)` | gold wash fills |
| `--tx` | `#F2EDE3` | body text (cream) |
| `--mut` | `#98A8B6` | secondary text |
| `--line` | `rgba(229,204,185,.22)` | gold hairline |
| `--line2` | `rgba(255,255,255,.09)` | neutral hairline |

Headline white is `#FFFDF7`. Radii: `12px` buttons, `13–16px` panels, `18px` modal. Container `.wrap` is `max-width:1200px; padding-inline:22px`.

## Type

Two fonts only, already loaded from Google Fonts in `<head>`:

- Display `Reem Kufi` (400/500/600/700) via `--disp`. All headings, brand, prices.
- Body `IBM Plex Sans Arabic` (300–700) via `--body`. Everything else.

Scale as shipped:

- h1 `clamp(33px,5.6vw,70px)` / line-height `1.08`, weight 600, `letter-spacing:-.01em`; mobile `clamp(34px,9.2vw,44px)`.
- h1 second line `.em`: `clamp(20px,2.9vw,34px)` / `1.35`, weight 500, colour `--gold-l`.
- h2 `clamp(22px,3.4vw,34px)` / `1.3`, weight 600, `#FFFDF7`.
- Kicker `.kick`: `10px`, `letter-spacing:.3em`, uppercase, `--gold`.
- Sub `.sub`: `14.5px`, `--mut`, `max-width:58ch`.
- Body 13–15px. Micro-labels 9.5–11px with `.12–.16em` tracking.
- Price: display font, `clamp(19px,1.9vw,24px)`, `font-variant-numeric:tabular-nums`.

## Glass surface recipe

Use this exact recipe for any floating panel, chip or control over an image. It is what `.gs`, `.reel-steps ul`, `.sunit-code` and `.act` use:

```css
background: linear-gradient(180deg, rgba(44,54,66,.62), rgba(14,21,29,.7));
border: 1px solid rgba(247,242,236,.26);
box-shadow: 0 10px 26px rgba(4,10,16,.35), inset 0 1px 0 rgba(255,255,255,.16);
-webkit-backdrop-filter: blur(14px) saturate(120%);
backdrop-filter: blur(14px) saturate(120%);
border-radius: 13px; /* 14–16px for larger panels */
```

Blur budget: 6px small chips, 8–11px panels, 14–16px hero glass. Never above 16px. Always ship the `-webkit-` prefix alongside.

## Motion tokens

```
--m-fast:280ms; --m-base:620ms; --m-slow:1100ms; --m-xslow:1600ms;
--e-settle:cubic-bezier(.22,.61,.36,1);   /* default, use for 90% of motion */
--e-heavy:cubic-bezier(.16,.84,.24,1);    /* big image/hero moves */
--e-soft:cubic-bezier(.33,.02,.28,1);     /* long ambient drifts */
```

Patterns in use:

- Scroll reveal: `.rv` / `.r2` start `opacity:0; transform:translate3d(0,18–20px,0)`, end `opacity:1;transform:none`, transition `.7–.8s var(--ease) var(--d)`. Stagger by setting `--d` at 70ms steps, maximum four steps.
- Counters: 900ms, `1-Math.pow(1-p,3)` easing.
- Modal open: `mpop .34s` — `translate3d(0,16px,0) scale(.985)` → none. Inner fields stagger at 38ms.
- Image hover: `scale(1.015)` → `1.06` over `1.1s var(--ease)`.
- Header condense: class `.sc` on `.top` when `scrollY > 24`.

Reduced motion is a hard requirement. The page only animates when `<html>` carries `.js`, which is added only when `prefers-reduced-motion` is not `reduce`. Every new animation needs a matching `animation:none!important;transform:none!important` rule inside the existing `@media(prefers-reduced-motion: reduce)` block.

## Section headings sit in one column

`.sec-head` is `display:grid; grid-template-columns:auto 1fr`. The gold ornament `.ob` (13×38px, `clip-path` pennant) occupies column 1; the kicker, `h2`, `.sub` and `.more` all carry `grid-column:2`. Reuse `.sec-head` as-is for every new section. Never let a heading, sub or link span both columns, and never put text above or beside the ornament.

## Banned

- Navy or blue palettes, navy + gold, any `#0B1B33`-style dark blue. The identity is charcoal + cream/gold.
- Glowing frames, neon borders, animated gradients behind cards. They read as AI-made.
- Emoji as icons, icon fonts, stock clip-art, or vector "illustration" people.
- More than two font families. Pure `#000` or `#FFF` surfaces. Borders brighter than `rgba(247,242,236,.26)`.
- Text shadows above `0.5` opacity except over the hero photograph, where the shipped values are `0 1px 2px rgba(6,4,4,.55), 0 10px 34px rgba(6,4,4,.5)`.

## Icons and RTL

Icons are inline SVG only: `viewBox="0 0 24 24"`, `fill:none`, `stroke:currentColor`, `stroke-width:1.6`, round caps, size 18–20px. Define once as `<symbol>` and reference with `<use href="#id">` (see `#i-plus`, `#i-arrow`, `#i-chat`, `#i-search`).

`<html lang="ar" dir="rtl">`. Use logical properties: `inset-inline-start`, `margin-inline`, `padding-inline`, `text-align:start`. English labels get class `.en` — `direction:ltr`, uppercase, `letter-spacing:.16em`, `11px` — and sit under or beside the Arabic. Never replace the Arabic with English, and never drop the English line.
