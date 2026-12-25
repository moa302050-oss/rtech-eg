---
name: rtech-page-structure
description: The page map, section order, anchors and links of the current R-TECH build in v13 — nine pages sharing app.css and app.js — and what the older v5 and v2 builds did differently. Use before adding, removing, reordering or linking any page, section or nav item.
---

# R-TECH page structure

**Current build: `v13/`, nine pages.** Each page carries its own markup in the `<body>`, and they all share one `app.css`, one `app.js` (routed on `body[data-page]`), `icons.js` and `img/`. There is no `<style>` block inside any page and no inline JavaScript; that was the v5 rule and it no longer applies.

| Page | `data-page` | What it is |
| --- | --- | --- |
| `index.html` | `home` | his hero pixels, eight sector tiles, three gates (بيع/إيجار/استثمار), the search field, the featured grid, the tab bar |
| `map.html` | `map` | Leaflet map with nine area pins, a count pill, a sheet with the top three units |
| `unit.html?code=RT-xxx` | `unit` | gallery, price, specs, «للتواصل» to WhatsApp, similar units |
| `filters.html` | `filters` | type grid, chips, apply button in flow, results |
| `saved.html` | `saved` | saved units and saved searches |
| `assistant.html` | `assistant` | the guided assistant |
| `add.html` | `add` | owner submission: photos → details → location → review |
| `dashboard.html` | `dashboard` | stats, bilingual tabs, my properties |
| `profile.html` | `profile` | account and settings |

Every internal link is a real file in the same folder: `map.html`, `unit.html?code=…`, `add.html`. A link to a file that is not in the same commit is a 404 on the live site. The bottom tab bar is built once in `app.js` (`shell()`) and injected into every page, so it is edited in one place.

`v5/` was a single-file page with hash anchors only; `v2/` is the only build with `privacy.html` and `terms.html`, and it still carries the dead links described below. Both are history. The v5 section order is kept below for reference only.

## Section order as shipped in v5 (historical)

| # | Element | Purpose |
| --- | --- | --- |
| 1 | `header` | brand lockup (ريتيك / R-TECH), four nav items, «أضف وحدتك» (`data-owner`) |
| 2 | `section.hero` | the opening moment, the h1 «جاهزة للاستلام من صاحبها مباشرة», the fee promise, the WhatsApp call to action |
| 3 | `section#fees` | the owner's zero separated from who actually pays: 0% / 1% / ½ شهر, then «كل الرسوم بتتحصّل بعد إتمام التعاقد بس» |
| 4 | `section#units` | filters (بيع / إيجار segmented control, area select), the unit cards with code, price and like/save/share, the sample-data note |
| 5 | `section#areas` | the nine areas |
| 6 | `section#how` | the four publishing steps, from the WhatsApp message to the code |
| 7 | `section#truth` | what the visitor is looking at: preview, review before publishing, no payment inside the page, no AI engine |
| 8 | `section#contact` | WhatsApp, the number, and the fee line repeated in one sentence |
| 9 | `footer` | brand, the same four nav items, the number, «أضف وحدتك», the sample-data sentence, «نسخة تجريبية» |

Then `#ownerModal` (the owner form: name, phone, deal, area, type, price, details, one button that opens WhatsApp) and `#toast`. There is no unit page and no property modal: the card is the whole unit view, and the enquiry is the WhatsApp message with the code.

## Anchors and modals

In-page anchors: `#main`, `#units`, `#fees`, `#areas`, `#how`, `#contact`.

Modals are not anchors: `[data-owner]` opens `#ownerModal`, `[data-close]` and Escape close it, a backdrop click closes it, and the page scroll is locked while it is open.

## The nav rule

(Historical rule, v5 only.) Every nav item was an in-page hash anchor. In v13 the opposite is true: every nav item is a real file in the same folder, and a link to a file that is not in the same commit is a 404.

## What v2 did differently, and why it matters

The `v2/` build had thirteen sections, a description-search demo, a sectors grid, a finishing block, a stats row and a property modal, and it linked `/v2/unit.html` and `/v2/listings.html`, which were never built. `v5/` dropped all of that and kept seven sections. Two consequences for anyone editing the pack:

- Do not copy a v2 or v5 section into `v13/` because an old skill lists it. `rtech-copy-rules` still governs the wording; the block list for the current build is the table above.
- The unit page exists in v13 (`unit.html?code=RT-xxx`). See `rtech-new-page` for the rules a tenth page must follow.

## Conventions

Each section is `<section class="sec" aria-labelledby="…">` with an `h2` carrying that id; `.alt` marks the alternate background band. Copy the nearest existing section instead of inventing markup.

Images are files under `v13/img/` (and `v13/img/u/` for card photos), referenced relatively. A missing file is a visible hole, not a silent removal: check the network tab after adding one.
