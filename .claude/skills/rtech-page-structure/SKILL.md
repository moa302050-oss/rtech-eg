---
name: rtech-page-structure
description: The shipped section order, anchors, modals and links of the current R-TECH page in v5, and what the older v2 build did differently. Use before adding, removing, reordering or linking any section or nav item.
---

# R-TECH page structure

One page, one file: `v5/index.html` holds all markup, one `<style>` block and all the JavaScript. Its images are real files in `v5/img/`. `v2/` and `v4/` are earlier builds: `v2/` is the only place with `privacy.html` and `terms.html`, and it still carries the two dead links described below.

## Section order as shipped in v5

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

Every nav item must be an in-page hash anchor. Nothing in the header or footer navigation may lead to another file or a missing page. If a section is not ready, remove its nav item and comment the section out. `v5/` currently has no broken link of any kind: the audit reports zero `OPEN`.

## What v2 did differently, and why it matters

The `v2/` build had thirteen sections, a description-search demo, a sectors grid, a finishing block, a stats row and a property modal, and it linked `/v2/unit.html` and `/v2/listings.html`, which were never built. `v5/` dropped all of that and kept seven sections. Two consequences for anyone editing the pack:

- Do not copy a v2 section into `v5/` because an old skill lists it. `rtech-copy-rules` still governs the wording of every block that survives; the block list lives here.
- If a unit page is wanted, it is a new page in `v5/` (`rtech-new-page`), not a repaired link in `v2/`.

## Conventions

Each section is `<section class="sec" aria-labelledby="…">` with an `h2` carrying that id; `.alt` marks the alternate background band. Copy the nearest existing section instead of inventing markup.

Images are files under `v5/img/`, referenced as `img/<key>.webp` from the `img` key in `UNITS`. A missing file is a visible hole, not a silent removal: check the network tab after adding one.
