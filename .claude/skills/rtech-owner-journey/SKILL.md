---
name: rtech-owner-journey
description: The owner's path through R-TECH end to end: first message, phone check, documents, review, manual approval, publish, enquiries, and what happens when the unit is sold or rented, with who does each step and what the owner sees at each one. Use for anything that touches the owner's experience, the review queue, or a unit's status.
---

# R-TECH owner journey

`rtech-owner-pipeline` describes the site's owner form and the review rules. This file is the journey the product has to support: eleven steps, who does each, what the owner sees, and what is recorded. Today steps 1 to 8 happen by hand in WhatsApp and only the owner of R-TECH holds the state.

## The path

| # | Step | Who does it | What happens | What the owner sees today | What must be recorded |
| --- | --- | --- | --- | --- | --- |
| 0 | Contact | owner | He opens WhatsApp from the page, or calls the number | a thread | nothing |
| 1 | First message | owner | He sends the unit: photos, area, size, price, deal type | a reply | the thread, and later a draft record |
| 2 | Qualification | operator | Is he the owner or a legal representative? Is the area and sector in scope? Land sale only? | questions | owner type, in or out of scope |
| 3 | Phone check | operator, later system | The number is verified before anything else | a call or a code | verified number and the date |
| 4 | Documents | owner | Ownership proof, or a legal delegation | a request for papers | the document set, stored privately, never in the repo |
| 5 | Data completion | operator | Missing fields filled: address, floor, finishing, photo set | a few more questions | the full unit record |
| 6 | Internal review | operator | Papers checked, data checked against the photos, the client called | nothing, or "we are reviewing" | review notes, reviewer, date |
| 7 | Approval | Mohamed | He approves the listing himself. Nothing publishes automatically | nothing | approver and date |
| 8 | Publish | operator | The code is assigned and the unit appears | the code, and the unit on the page | code, published date |
| 9 | Enquiries | operator | Buyers and tenants arrive on WhatsApp with the code; viewings are arranged | forwarded enquiries, or none | enquiry and viewing records |
| 10 | Close | operator, with the owner | Sold or rented, at what price, on what date | "we closed it" | close type, close price, date |
| 11 | After | operator | The unit is marked sold or rented, the code keeps working, the fee is recorded on the other side | the unit marked, or nothing | state change, fee record |

## The you-do / we-do block (proposed, not approved)

Every owner surface should carry three lines saying who does what. It answers "so what do I get for nothing" before he asks it, and it is the one block the market study made obvious: OpenRent sells its whole service on that split.

This is a proposal. He has not seen it and has not agreed to it; the draft waits for his word before it goes near the page.

Draft, to be shown to him before it ships, in his voice:

- **إنت:** تبعت صور الوحدة وبياناتها، ترد على مكالمتنا، وتقابل المشتري الجاد.
- **إحنا:** بنراجع الورق والملكية، بننشر الوحدة بكود، وبنرد على كل استفسار وبنفلتره قبل ما يوصلك.
- **عليك:** صفر. مفيش عمولة ومفيش رسوم نشر. المشتري بيدفع ١٪ والمستأجر نص شهر، بعد إتمام التعاقد بس.

Rules: never more than three lines, never a fourth bullet, and the third line must stay the fee line word for word (`rtech-commercial-model`). If a step is not true today, the block waits until it is.

## Finishing is a second door

An owner can come to R-TECH for finishing without listing a unit: he sends the unit, the level he wants, his budget and the period, and the team quotes it. Whether R-TECH takes that work for a unit it does not list is not decided.

The job has its own record, contract and instalment schedule (`rtech-domain-model`), and none of it is built. Two things the owner must hear plainly when it does exist: the finishing price is a price for work, not a commission, and the listing stays free even if he finishes.

## What the owner is told, and what he is not

Told, in plain Egyptian Arabic:

- Listing is free, and he pays no commission on the sale or the rent. The 1% is on the buyer and the half month is on the tenant, both after the deal closes. Say it as three separate facts, never as one table (`rtech-commercial-model`).
- Every unit is reviewed before it is published, and the review is internal: papers, data, a call.
- He gets a code, and every enquiry arrives with that code in it.

Never told:

- A review duration, a number of views, a number of enquiries he should expect, or a promise that it will sell or rent.
- Anything about another owner, another unit, or the team's internal notes.
- That his documents are "safe" as a guarantee. Say where they are kept and who sees them, and nothing more.

## What the owner sees at each step

Today: only what is said in the WhatsApp thread. He has no status, no record, and no way to check.

The product needs one owner-facing answer per step, and only three of them are visible states: «قيد المراجعة», «منشورة», «تم البيع / تم الإيجار». Everything between submission and publish shows as «قيد المراجعة» with a short line about what is missing, if anything. Do not invent a progress bar with invented stage names.

## Rules

- Owner only. A broker submitting a unit is refused at step 2, politely, once.
- No unit publishes without a code and without step 7.
- No number, no review. No documents, no review.
- A rejected unit gets one plain sentence saying why, and the door stays open (`rtech-owner-pipeline`).
- A unit is never published as "pending". Pending is invisible until it is published.
- The owner can always ask for the unit to come down, and it comes down the same day. Record who asked and when.
- Documents are never committed, never attached to a public page, never in a URL that anyone could guess.

## Open questions

- **Owner login or phone check only?** The Dec 7 flow needs a verified phone and a manual approval, not an account. A login would give him status and editing, and it is a bigger build. His call.
- **Who marks a unit sold or rented?** The owner reports it on WhatsApp today. Whether he can do it himself, and whether the operator must confirm, is undecided.
- **Does a listing expire?** Nothing recorded sets a lifetime. A unit published a year ago with an old price is worse than no unit.
- **Re-verification on relisting.** A unit that comes back after a year needs its papers checked again; whether it keeps its code is undecided.
- **Does the owner see his enquiry count?** It is the most useful thing the platform can show him, and it is also the number that makes an owner ask why it is low.
- **How long are documents kept, and how are they deleted?** The privacy page promises deletion on request with a reasonable period; nothing defines it.
- **Finishing:** whether an owner who is not listing a unit can buy it, who collects the instalments, and what happens on a missed one.

## Before you change this file

Read `rtech-owner-pipeline` (the site's flow, codes and states), `rtech-whatsapp` (the message templates), `rtech-domain-model` (the record and its states), `rtech-commercial-model` (what the owner does and does not pay), `rtech-security` (documents and personal data), and `rtech-legal-pages` (what the privacy page promises about retention).
