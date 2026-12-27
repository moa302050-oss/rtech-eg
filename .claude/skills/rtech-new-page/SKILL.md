---
name: rtech-new-page
description: How to add a page inside v13/ without forking the design — the nine pages share app.css, app.js and icons.js — and how the page joins the shell, the tab bar and the routes. Use before creating any new HTML file in the project.
---

# R-TECH new page

## The pages that exist now

`v13/` has nine pages: `index`, `map`, `unit`, `filters`, `saved`, `assistant`, `add`, `dashboard`, `profile`. The unit page and the listings view that v5 never had now exist (`unit.html?code=RT-xxx`, `map.html`). The rules for adding a tenth:

- Copy the `<head>` block from `v13/index.html` exactly: charset, viewport with `viewport-fit=cover`, title, description, theme-color, favicon, the two preconnects, the Google Fonts link, and `<link rel="stylesheet" href="app.css">`.
- Set `body data-page="<route>"` and add that key to the route map at the bottom of `app.js` (`{ home: home, map: mapScreen, … }[page]`).
- Put every rule in `v13/app.css` and every behaviour in `v13/app.js`. Never add a `<style>` block or an inline script to a page; that was the v5 rule and it is the reason v13 was split.
- Images go in `v13/img/` as WebP, referenced relatively.
- Nothing is added above the hero on the home screen, and no page gets a new colour, font or component shape.

`v5/` was one page with no unit page; `v2/` still links `unit.html` and `listings.html`, neither of which was ever built. Both are history and are not the place to fix anything.

Both pages that v5 was missing now exist in v13, so this is history: the unit page is `v13/unit.html?code=RT-xxx` and the listings view is `v13/map.html` with `filters.html` for the filter set. Do not rebuild them in v5.

## How to build any new page

1. Copy the `<head>` block from `v13/index.html`: charset, viewport, title, description, the two preconnects and the Google Fonts link, theme-color, favicon.
2. Copy the `:root` token block and the base rules (`*`, `body`, `.wrap`, `.btn`, `.ic`, `.en`, `.sr`, `.sec-head`) from the single `<style>`. Do not invent a second palette and do not link an external stylesheet.
3. Copy the header and footer markup verbatim. Same nav, same brand lockup, same footer lines, same sample-data sentence.
4. On a subpage, the nav anchors point back: `index.html#units`, `index.html#areas`, `index.html#fees`, `index.html#how`. Never leave an anchor that only works on the home page.
5. One `<h1>` per page, and its own `aria-labelledby` sections.
6. The page carries the sample-data sentence if it shows any unit.
7. Images go in `v13/img/` as WebP, like the existing ones, and are referenced relatively. No build step, no bundler, no framework: it is a file in `/v13/` that GitHub Pages serves as-is.

## What must not change

- Coherence with the rest of the site. Whatever the current look is, a new page follows it: same tokens, same fonts, same motion language. If the direction changes, every page changes together; a page that looks slightly different from its siblings is worse than no page.
- The fee figures and the wording around them (`rtech-data-rules`).
- The WhatsApp-only conversion path (`rtech-whatsapp`).

## After adding a page

Update `rtech-page-structure` and `rtech-deploy` in the same commit: the file list changes, and the deploy check should cover the new URL too. Then run the audit and the QA checklist on both pages.

## If the design arrives as a Figma file

A Figma file is read, not eyeballed. Open the frame at 390 and at 1440, take the fill and text styles (family, size, line-height, letter-spacing), the auto-layout gaps and the corner radii, and map each value to the `DESIGN.md` token that already holds it. Where a Figma value has no token, stop and add it to `DESIGN.md` in the same commit (`rtech-design-system`), then use it. Never rebuild from the exported PNG: the PNG has no line-height, no gap and no token names, and that is where "close enough" pages come from.

## Naming

Lowercase, one word or hyphenated: `unit.html`, `listings.html`. No dates, no `v6`, no `new-`. A version lives in its directory, not in the filename.
