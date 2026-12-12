---
name: rtech-new-page
description: How to add a page inside v5/ without forking the design or breaking the single-file rules, and what to do about the unit page that does not exist yet. Use before creating any new HTML file in the project.
---

# R-TECH new page

## The pages that do not exist

`v5/` has one page and no unit page. The card in `#units` is the whole unit view, and the enquiry is a WhatsApp message with the code. `v2/` still links `unit.html` and `listings.html`, neither of which was ever built; that build is history and is not the place to fix them.

If the owner wants a page per unit, it is new work in `v5/`, and it is his call whether it exists at all. The options:

- **A unit page** (`v5/unit.html?id=RT-101`): photo, code, deal type, area, sector, size, rooms, price, review state, the sample note, and a WhatsApp button carrying the code. It is the page a card and a shared link would open.
- **A listings page** (`v5/listings.html`): every unit with the filter bar the home page already has. Only worth it when the inventory is real; today it would show the same sixteen sample units.

## How to build any new page

1. Copy the `<head>` block from `v5/index.html`: charset, viewport, title, description, the two preconnects and the Google Fonts link, the OG block, theme-color, favicon.
2. Copy the `:root` token block and the base rules (`*`, `body`, `.wrap`, `.btn`, `.ic`, `.en`, `.sr`, `.sec-head`) from the single `<style>`. Do not invent a second palette and do not link an external stylesheet.
3. Copy the header and footer markup verbatim. Same nav, same brand lockup, same footer lines, same sample-data sentence.
4. On a subpage, the nav anchors point back: `index.html#units`, `index.html#areas`, `index.html#fees`, `index.html#how`. Never leave an anchor that only works on the home page.
5. One `<h1>` per page, and its own `aria-labelledby` sections.
6. The page carries the sample-data sentence if it shows any unit.
7. Images go in `v5/img/` as WebP, like the existing ones, and are referenced relatively. No build step, no bundler, no framework: it is a file in `/v5/` that GitHub Pages serves as-is.

## What must not change

- Coherence with the rest of the site. Whatever the current look is, a new page follows it: same tokens, same fonts, same motion language. If the direction changes, every page changes together; a page that looks slightly different from its siblings is worse than no page.
- The fee figures and the wording around them (`rtech-data-rules`).
- The WhatsApp-only conversion path (`rtech-whatsapp`).

## After adding a page

Update `rtech-page-structure` and `rtech-deploy` in the same commit: the file list changes, and the deploy check should cover the new URL too. Then run the audit and the QA checklist on both pages.

## Naming

Lowercase, one word or hyphenated: `unit.html`, `listings.html`. No dates, no `v6`, no `new-`. A version lives in its directory, not in the filename.
