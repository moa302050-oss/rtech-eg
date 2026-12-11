---
name: rtech-new-page
description: How to add a page inside v2/ — the missing listings.html and unit.html first — without forking the design or breaking the single-file rules. Use before creating any new HTML file in the project.
---

# R-TECH new page

## The two pages that are missing

`v2/listings.html` and `v2/unit.html` are linked from the live page and do not exist. Building them is the highest-value structural work in the project, and it is the owner's call which way to go — ask before starting. The options are in `rtech-page-structure`.

If he says build them:

- **`listings.html`** — every unit, filtered by deal type, area, sector and budget. Same rail cards as the home page, same `.sunit` markup, plus a filter bar and a result count. It reads the same `AREAS`, `SECTORS`, `UNITS` arrays, so keep them identical to the home page or move them to one shared `data.js` and include it from both pages.
- **`unit.html`** — one unit by `?id=RT-101`. Photo, code, deal type, area, sector, size, rooms, price, review state, the sample note, and a WhatsApp button carrying the code. It is the page the property modal's «صفحة الوحدة» should open.

## How to build any new page

1. Copy the `<head>` block from `index.html`: charset, viewport, title, description, the two preconnects and the Google Fonts link, the OG block, theme-color, favicon.
2. Copy the `:root` token block and the base rules (`*`, `body`, `.wrap`, `.btn`, `.ic`, `.en`, `.sr`, `.sec-head`) from the single `<style>`. Do not invent a second palette and do not link an external stylesheet.
3. Copy the header and footer markup verbatim. Same nav, same brand lockup, same footer columns, same sample-data sentence.
4. On a subpage, the nav anchors point back: `index.html#units`, `index.html#areas`, `index.html#owners`, `index.html#finishing`, `index.html#fees`. Never leave an anchor that only works on the home page.
5. One `<h1>` per page, and its own `aria-labelledby` sections.
6. The page carries the sample-data sentence if it shows any unit.
7. No build step, no bundler, no framework. It is a file in `/v2/` that GitHub Pages serves as-is.

## What must not change

- Coherence with the rest of the site. Whatever the current look is, a new page follows it: same tokens, same fonts, same motion language. If the direction changes, every page changes together — a page that looks slightly different from its siblings is worse than no page.
- The fee figures and the wording around them (`rtech-data-rules`).
- The WhatsApp-only conversion path (`rtech-whatsapp`).

## After adding a page

Update `rtech-page-structure` and `rtech-deploy` in the same commit: the file list changes, and the deploy check should cover the new URL too. Then run the audit and the QA checklist on both pages.

## Naming

Lowercase, one word or hyphenated: `listings.html`, `unit.html`, `privacy.html`, `terms.html`. No dates, no `v3`, no `new-`. A version lives in its directory, not in the filename.
