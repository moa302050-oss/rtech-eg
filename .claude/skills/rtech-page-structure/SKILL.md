---
name: rtech-page-structure
description: The shipped section order, anchors, modals and known broken links of the R-TECH page. Use before adding, removing, reordering or linking any section or nav item in v2/index.html.
---

# R-TECH page structure

One page, one file: `v2/index.html` holds all markup, one `<style>` block and all the JavaScript. `v2/privacy.html` and `v2/terms.html` are the only other pages. Keep it that way unless the owner asks for a new page.

## Section order as shipped

| # | Element | Purpose |
| --- | --- | --- |
| 1 | `header.top` | sticky bar: brand, 5 nav items, «أضف وحدتك» button (`data-owner`) |
| 2 | `section.reel` | hero: rotating 4-shot image stack with tab bars, h1, lead, two CTAs, glass stats rail (0% / 1% / ½), 4-step strip |
| 3 | `.wrap.searchwrap` | search form: sale/rent segmented control, area, sector, submit |
| 4 | `#stats` | three counters filled from the data arrays (units / areas / sectors) |
| 5 | `section.units-story` → `#units` | horizontal story rail of 6 unit cards + promo card, saved chip |
| 6 | `#fees` | three fee cards, then the "nothing is paid up front" line |
| 7 | `section.how` | the four-step publishing journey |
| 8 | `#areas` | area list with counts + schematic SVG map with a docked unit card |
| 9 | `.band` | five feature chips + one tagline |
| 10 | `section.ai` | description search demo, with its «واجهة تجريبية» note |
| 11 | `#finishing` | finishing service: image + form that opens WhatsApp |
| 12 | `section.story` → `#sectors` | «مصر بنت الأول» + the sector grid |
| 13 | `#events` | exists **only as an HTML comment** — leave it commented until real data exists |
| 14 | `#owners` | contact block: WhatsApp + add-your-unit |
| 15 | `footer` | link columns, sample-data sentence, legal links |

Then two modals, after the footer: `#ownerModal` (owner submission) and `#propModal` (unit details). A `.toast` element is created on demand.

## Anchors and modals

In-page anchors: `#main`, `#units`, `#areas`, `#owners`, `#finishing`, `#fees`, `#sectors`.

Modals are not anchors: they are opened by delegated click handlers — `[data-owner]` opens `#ownerModal`, `[data-prop="RT-101"]` opens `#propModal`, `[data-close]` and Escape close, `.modal` backdrop click closes, and `document.documentElement.style.overflow` is locked while open.

## The nav rule

Every nav item must be an in-page hash anchor. Nothing in the header or footer navigation may lead to another file or a missing page. If a section is not ready, remove its nav item and comment the section out — that is exactly what was done for `#events`, and it is the pattern to copy.

## Known broken links — fix by building the target

`/v2/unit.html` does not exist. Three places point at it: the property modal's «صفحة الوحدة» button, the share function (`shareUnit` copies the same URL), and the map card's image and «عرض التفاصيل» button.

`/v2/listings.html` does not exist either. The search form's `action` and the eight sector tiles point at it.

Do not "fix" this by pointing v2 at the repo root `unit.html` / `listings.html`: those are the old v1 design and would drop the user into a different-looking site. Build the two pages inside `/v2/` in the current system, or stop the links from going anywhere (open the property modal instead, and turn the search into a filter on the same page). Ask the owner which one he wants before doing either.

## Conventions

Each section is `<section class="sec" aria-labelledby="…">` with an `h2` carrying that id; `.alt` marks the alternate background band. Headings use the `.sec-head` block (ornament + kicker + h2 + sub + optional `.more` link). Copy the nearest existing section instead of inventing markup.

`v2/index.html` is self-contained: images live in the `window.RTECH_IMG` data-URI map and are resolved by `imgSrc()`, lazy shots carry `data-src` keys that resolve through the same map (a missing key removes the node). No image file is fetched from `/v2/`. Keep new images in the same map so nothing 404s.
