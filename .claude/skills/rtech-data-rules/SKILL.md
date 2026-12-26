---
name: rtech-data-rules
description: R-TECH money and data rules: the fee model, no in-app payments, sample-data labelling, and the shape of the units/areas/sectors data. Use whenever touching prices, fees, unit data, forms or anything that looks like a transaction.
---

# R-TECH data rules

## Fee model — the whole business model in three lines

| Who | Amount | When |
| --- | --- | --- |
| Owner (بيع أو إيجار) | **0%** — no commission, no listing fee | never |
| Resale buyer | **1%** of the sale price | once, after the deal closes |
| Tenant | **half a month's rent** | once, after the contract is signed |

Nothing is collected before the deal closes. No deposit, no booking fee, no fee to see a number, no paid "featured" listing.

The same three figures and the same "after closing" condition appear in `v2/terms.html`, which is the only terms page in the repo; the v5 page links no terms page yet, and that is an open item, not permission to leave the figures unsynced. If you change one, change the other in the same commit, or you have published two contradicting contracts.

## No money moves inside the app

There is no checkout, no card field, no wallet, no escrow, no payment link, no "reserve" button. Do not add one, and do not write copy that implies one exists.

Every conversion path is a WhatsApp message to `+20 109 269 4195` with the unit code in the text: the owner form, the property modal, the finishing form and the contact block all build a `wa.me` link with a prefilled message. Keep that shape: the site collects intent, the deal happens off-site.

## Sample data — always visibly labelled

The current build holds **16 sample units, codes RT-101 to RT-125 with gaps**, across 9 areas and 7 sectors (land is sale-only). Earlier builds held a different, larger sample set. Every price, size, photo and count on the page comes from that sample set.

Rules:

1. The footer sentence stays exactly: «الوحدات المعروضة في هذا النموذج بيانات تجريبية وليست عروضاً حقيقية.»
2. The property modal keeps: «قيد المراجعة · بيانات تجريبية لحد ما المالك يوثّق الوحدة».
3. Any new sample block (a new rail, a new card, a chart, a price table) gets its own visible sample label in the same voice. A number without a label is a false offer.
4. Never derive a market claim from the sample: no averages, no "prices start from", no trends, no "this unit is worth X".
5. Likes and saves are device-only (`localStorage` keys `rtech_like_v1`, `rtech_save_v1`) and the page says so. The single swap point for a real backend is marked inside `RTStore` — wire it there, not in the cards.

## Where real data may come from

Only from the owner, through the site's own flow: owner submits → phone verified → documents and ownership reviewed → listing approved → published with the unit code. No scraping, no importing listings, prices or phone numbers from Right Choice, Aqarmap, Dubizzle, Nawy or any other platform, and no bulk WhatsApp outreach to numbers taken from them.

Adding an area or a sector is the owner's decision, not yours. Ask.

## When you touch the data arrays

`AREAS` is 9 entries of `[slug, arabic, english]`; `SECTORS` is 7; `UNITS` entries are `{code, area, sector, deal, size, beds?, img, price}` where `price` is the total in EGP for `sale` and the monthly rent for `rent`, and `img` is a file key that resolves to `img/<key>.webp`. Counters, filters, the map card and the rail all read from these arrays — keep the shapes identical and the page stays consistent.
