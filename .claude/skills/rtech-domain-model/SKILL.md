---
name: rtech-domain-model
description: What a unit is in R-TECH: its fields, its states from submitted to sold or rented, its code, who may change each state, and the areas and property types it covers. Use before adding a field, a status, a badge, a filter or any record that describes a unit, an owner or a deal.
---

# R-TECH domain model

A unit is the one record everything else hangs off: the review, the code, the enquiry, the deal, the fee. Today that record does not exist anywhere except as an object in a JavaScript array inside the page. This file says what it must hold when it does exist.

## The unit, in one line

A unit is one property that one owner is offering for sale or for rent, in one area and one sector, at one asking price, published under one code that is never reused.

## Fields

**Shipped today**: the shape in `UNITS` (`rtech-data-rules`):

| Field | Meaning | Notes |
| --- | --- | --- |
| `code` | `RT-101` style public identity | never reused, never reassigned |
| `deal` | `sale` or `rent` | land is `sale` only |
| `area` | one of the nine area slugs | order matters, see below |
| `sector` | one of the seven sectors | |
| `size` | square metres | number only, no unit in the field |
| `beds` | bedrooms | optional; absent for land and most commercial |
| `price` | EGP | total for `sale`, monthly for `rent` |
| `img` | key into the page's data-URI map | one image per card today |

**Needed by the product, not built**: add these to the record, not to the card, until the card is designed for them:

| Field | Why | Who sets it |
| --- | --- | --- |
| internal id | the code is public and must stay stable, but records need a key that never appears in a URL | system |
| owner reference | the owner's identity and contact, kept private | system, at submission |
| owner type | owner, or representative with a legal delegation | operator, at review |
| address / compound | the buyer needs to know where, without publishing an owner's exact door | owner, checked by operator |
| floor, finishing, view | what people actually ask about | owner |
| ready to move | yes/no today; every listed unit is offered as ready | owner, checked by operator |
| photo set, ordered | a card shows one; a unit page needs the set | owner, checked by operator |
| document set | ownership proof or delegation | owner, private, never public |
| `submitted_at`, `reviewed_at`, `published_at`, `closed_at` | the journey has dates or it has no history | system |
| close type and close price | sold or rented, and at what price | operator, after the deal |
| enquiry count | the only honest measure of interest | system |
| suspension reason | a unit is stopped for a reason someone will ask about later | operator |
| internal notes | what the review found | operator, private |

Rules for the record:

- Public fields: code, area, sector, deal, size, beds, price, photos, state. Everything else is private.
- The owner's name, number and documents are never public, never in the page, never in an attribute or a comment (`rtech-security`).
- One unit, one owner. Two owners of one unit is a dispute, not a record.
- Price is a number and a currency, never a string with "جنيه" baked in.

## States

The site skill `rtech-owner-pipeline` names three states, because the page only prints three. The record needs these, and the page maps onto them:

| State | Arabic on the page | Who moves it here | What the visitor sees |
| --- | --- | --- | --- |
| draft | nothing shown | owner | nothing |
| submitted | قيد المراجعة | owner or operator | nothing, unless the unit is already public |
| phone verified | قيد المراجعة | system | nothing |
| documents in review | قيد المراجعة | operator | nothing |
| approved | قيد المراجعة | operator (Mohamed) | nothing |
| published | منشورة | operator | the unit, with its code |
| under offer | تحت العرض | operator | the unit stays reachable by code, marked under offer, and drops out of results and counts |
| paused | موقوفة | operator, or the owner asking | nothing; the unit leaves the listing |
| rejected | nothing shown | operator, with a reason | nothing; the owner is told why |
| withdrawn | nothing shown | owner | nothing |
| sold | تم البيع | operator | the unit stays reachable by code, marked sold, and is not in results |
| rented | تم الإيجار | operator | same as sold |

Rules:

- Exactly one state at a time. Never two badges.
- A unit that is not `published` never appears in results, in a count, or in a filter.
- Under offer, sold and rented all leave the results. Only `published` is searchable, and the code keeps working for everyone holding it (his decision, 12 December 2026).
- A sold or rented unit keeps its page: the code is in someone's WhatsApp thread and must keep working.
- `موثّق` is not a state and not a badge (`rtech-copy-rules`). A published unit is published, not certified.
- Every state change is recorded with who did it and when. That history is the answer when an owner says "I told you to take it down".

## Unit codes

- Format `RT-101`, sequential, three digits then more if needed.
- Assigned once, at approval, before publishing (`rtech-owner-pipeline`). Never reused, never reassigned, never edited after it has been sent to anyone.
- The code is the public identity: it is in the WhatsApp message, on the card, in the enquiry, and in the fee record. It is not a database key and not a URL parameter that changes.
- Open question: whether a code is reserved at submission so the operator can talk about a unit before it is approved. The site says publish, so do not change it without the owner's word.

## Areas

Nine, in this order, and the order is his (`platform-areas`, Dec 7 2026):

| # | Arabic | English |
| --- | --- | --- |
| 1 | العاصمة الإدارية | New Capital |
| 2 | مستقبل سيتي | Mostakbal City |
| 3 | القاهرة الجديدة | New Cairo |
| 4 | الشيخ زايد | Sheikh Zayed |
| 5 | 6 أكتوبر | 6th of October |
| 6 | الساحل الشمالي | North Coast |
| 7 | العين السخنة | Ain Sokhna |
| 8 | العبور | Obour |
| 9 | الشروق | Shorouk |

Madinaty and Rehab are inside القاهرة الجديدة, not separate areas. Adding, removing or renaming an area is the owner's decision.

## Sectors

Seven, in both gates except land:

| Arabic | English | Sale | Rent |
| --- | --- | --- | --- |
| سكني | Residential | yes | yes |
| تجاري | Commercial | yes | yes |
| إداري | Administrative | yes | yes |
| طبي | Medical | yes | yes |
| فندقي | Hotel | yes | yes |
| صناعي ومخازن | Industrial & Warehouses | yes | yes |
| أراضي | Land | yes | no |

There is no land rental in the model. A sector name is shown in Arabic with its English line, like every other label.

## Finishing jobs

A finishing job is its own record, not a field on a unit. It exists because R-TECH sells finishing as a service paid in instalments under a written contract (his decision, 12 December 2026), and a job has a scope, a schedule and a payment history that a unit record cannot hold.

| Field | Notes |
| --- | --- |
| job id | internal, never shown |
| unit reference | optional: whether a job can exist for a unit that is not listed is an open question |
| owner reference | who is paying, private |
| scope | the finishing level and what is included |
| price | total in EGP, set per job |
| instalments | count, amount each, due dates |
| contract | reference to the signed document, stored privately |
| planned start, planned delivery, actual delivery | dates |
| state | quoted, contracted, in progress, delivered, closed, cancelled |
| payments | one row per instalment: due date, amount, paid on, method, receipt |

States and who moves them: quoted (operator), contracted (operator, after the signed contract), in progress (operator), delivered (operator, with the owner's acceptance), closed (operator), cancelled (operator, with a reason).

Rules:

- A finishing job is never public. No page shows a job, a schedule or a contract.
- The contract and the payment rows are private, like an owner's documents.
- A payment row is not a fee record. The three listing fees are in `rtech-commercial-model` and stay separate.
- A job on a unit that is also listed does not change the unit's state, and a unit that is sold or rented does not cancel a job.

## Deal types

- `sale`: resale of a unit the owner already owns. Ready to move unless the owner says otherwise.
- `rent`: residential, commercial, administrative, medical, hotel, industrial. Never land.
- Open question: whether R-TECH ever lists primary (developer) inventory. Everything recorded says resale and owner listings only, so do not add a developer flow.

## Before you change this file

Read `rtech-data-rules` (the shipped shapes and fee figures), `rtech-owner-pipeline` (the site's states and the review rules), `rtech-commercial-model` (what a closed deal records), and `rtech-platform-gap` (where this record would actually live).
