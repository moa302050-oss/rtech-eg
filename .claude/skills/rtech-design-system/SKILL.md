---
name: rtech-design-system
description: The R-TECH look as it ships today — palette, type scale, glass surfaces, motion tokens and layout conventions — plus the principles behind them. Use before touching any section, card, button, modal or animation; treat the values as the current state, not as a prohibition.
---

# R-TECH design system

This file records what the site looks like today and why it works. The owner decides the visual direction; when he changes it, update this file in the same commit so it keeps describing reality.

## What the current look is

Charcoal and cream. A dark, matte, warm page — not black, not blue — with a cream-gold accent used sparingly for numbers, kickers, prices and hairline borders. Photography carries the colour; the interface stays quiet around it. Type is a Kufi display face for headings and a clean Arabic sans for everything else. Surfaces over photos are frosted glass with a soft top highlight.

The principles behind it:

1. **The photo is the hero, the UI is the frame.** Never let a panel, border or badge compete with a unit photo.
2. **One accent, used as a number.** Gold marks the fee, the price, the code. If everything is gold, nothing is.
3. **Warm dark, never cold.** Charcoal with a warm tint reads premium; navy and blue read corporate and cheap.
4. **Motion is slow and few.** One idea per screen, 600ms-ish, settling rather than bouncing.
5. **Text over photo needs a scrim, not a glow.** Legibility comes from a gradient, not from an outline.

## Palette — current values

| Token | Value | Where |
| --- | --- | --- |
| `--bg` | `#040C14` | page charcoal |
| `--bg2` | `#0A121B` | alternate band |
| `--card` | `#121B26` | card base |
| `--card2` | `#18222D` | raised card |
| `--gold` | `#E5CCB9` | accents, borders, kickers |
| `--gold-l` | `#F0DFD2` | bright gold, links, prices |
| `--gold-d` | `#A1938D` | gradient end |
| `--gold-soft` | `rgba(229,204,185,.12)` | gold wash |
| `--tx` | `#F2EDE3` | body text |
| `--mut` | `#98A8B6` | secondary text |
| `--line` | `rgba(229,204,185,.22)` | gold hairline |
| `--line2` | `rgba(255,255,255,.09)` | neutral hairline |

Headline white `#FFFDF7`. Radii 12px buttons, 13–16px panels, 18px modal. Container `.wrap` is `max-width:1200px; padding-inline:22px`.

Two places still carry a blue tint that the palette does not explain: `.contact` uses `#14304B` and `.rail-promo` uses `#16344F` in their radial gradients. They are leftovers, not a decision — worth replacing with charcoal on the next pass through those sections.

## Type — current values

Display `Reem Kufi` (400–700) via `--disp` for headings, brand, prices. Body `IBM Plex Sans Arabic` (300–700) via `--body` for everything else. Both loaded from Google Fonts with `display=swap`.

- h1 `clamp(33px,5.6vw,70px)` / `1.08`, weight 600, `letter-spacing:-.01em`; mobile `clamp(34px,9.2vw,44px)`.
- h1 second line `.em`: `clamp(20px,2.9vw,34px)` / `1.35`, weight 500, `--gold-l`.
- h2 `clamp(22px,3.4vw,34px)` / `1.3`, weight 600, `#FFFDF7`.
- Kicker `.kick`: 10px, `letter-spacing:.3em`, uppercase, `--gold`.
- Sub `.sub`: 14.5px, `--mut`, `max-width:58ch`.
- Body 13–15px. Micro-labels 9.5–11px, tracking `.12–.16em`.
- Price: display face, `clamp(19px,1.9vw,24px)`, `tabular-nums`.

Two families is enough for this page. A third needs a reason the current two cannot serve.

## Glass surface — current recipe

```css
background: linear-gradient(180deg, rgba(44,54,66,.62), rgba(14,21,29,.7));
border: 1px solid rgba(247,242,236,.26);
box-shadow: 0 10px 26px rgba(4,10,16,.35), inset 0 1px 0 rgba(255,255,255,.16);
-webkit-backdrop-filter: blur(14px) saturate(120%);
backdrop-filter: blur(14px) saturate(120%);
border-radius: 13px;
```

Blur today: 6px small chips, 8–11px panels, 14–16px hero glass. Keep it under 16px and ship the `-webkit-` prefix. `backdrop-filter` is the most expensive thing on the page (`rtech-performance`).

## Motion tokens

```
--m-fast:280ms; --m-base:620ms; --m-slow:1100ms; --m-xslow:1600ms;
--e-settle:cubic-bezier(.22,.61,.36,1);
--e-heavy:cubic-bezier(.16,.84,.24,1);
--e-soft:cubic-bezier(.33,.02,.28,1);
```

Usage and the open unification work: `rtech-motion`.

## Layout conventions

`.sec-head` is `display:grid; grid-template-columns:auto 1fr`: the gold pennant `.ob` sits in column 1, and the kicker, `h2`, `.sub` and `.more` all carry `grid-column:2`. Every section heading sits in that one text column — it is what makes the page read as a single vertical line of thought. Keep it for any new section.

Sections alternate `.sec` and `.sec.alt` for the background band. Cards are photo-first with the code top-inline and the price bottom-inline.

## Icons and RTL

Inline SVG only: `viewBox="0 0 24 24"`, `fill:none`, `stroke:currentColor`, `stroke-width:1.6`, round caps, 18–20px. Define once as `<symbol>`, reference with `<use href="#id">`. Emoji as an icon is avoided because it renders differently on every device and cannot be styled.

`<html lang="ar" dir="rtl">`. Use logical properties (`inset-inline-start`, `margin-inline`, `padding-inline`, `text-align:start`). English labels get `.en`: `direction:ltr`, uppercase, `letter-spacing:.16em`, 11px, and sit under or beside the Arabic. Never replace the Arabic with English, and never drop the English line — that mix is the owner's decision.

## If the direction changes

He is free to change the look. When he does: keep the structure and the motion language unless he says otherwise, update this file with the new values, and check the result on a 390px screen before showing him.
