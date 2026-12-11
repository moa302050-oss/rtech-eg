---
name: rtech-owner-pipeline
description: The R-TECH owner path from submission to a published unit, including the verification checklist, unit codes and listing states. Use for any work on the owner form, review flow, unit codes or publishing rules.
---

# R-TECH owner pipeline

## The path

1. **Submission.** The owner fills the form (name, phone, deal type, area, property type, price, details) or messages WhatsApp. The form does not post anywhere — it opens WhatsApp with the details written out.
2. **Phone check.** The number is verified before anything else. No number, no review.
3. **Documents.** Proof of ownership, or a legal delegation if he is not the owner. Without one of these the unit does not proceed.
4. **Internal review.** R-TECH checks the papers, checks the data against the unit, and calls the client. This is internal work — it is never published as a service level, a duration or a guarantee.
5. **Approval.** The owner of R-TECH approves the listing manually. No unit goes live automatically.
6. **Publish.** The unit gets its code and appears with that code.

## Unit codes

Format `RT-101`, `RT-102`, and so on — sequential, never reused, never reassigned. The code is the unit's public identity: it is what the visitor quotes on WhatsApp, what the card shows, and what any conversation about the unit refers to. Never publish a unit without one, and never change a code once it is in someone's WhatsApp thread.

## Listing states

Every unit is in exactly one state, and the page must never imply another:

- **قيد المراجعة** — submitted, not verified. This is the state of every sample unit today.
- **منشورة** — approved and live, with the review complete.
- **موقوفة** — pulled, for misleading data, a disputed ownership, or a request from the owner.

Never render a badge that says verified, certified, guaranteed or approved on a unit that has not completed step 4. The words that may be used are in `rtech-copy-rules`.

## What is public and what is not

- Public: the unit code, area, sector, deal type, size, rooms, price, photos, and the review state.
- Private: the owner's name, phone number, documents, and any note from the review. The owner's number is never printed in the page, never in the HTML, never in a data attribute. Contact happens through R-TECH's WhatsApp.

## What the owner is told

Tell him the truth about the process: the listing is free, the review happens before publishing, and the commission is zero on his side. Do not promise a review duration, a number of views, or a sale.

## When a unit is rejected

Say why, in one plain sentence, and keep the door open: incomplete documents, ownership not proven, data that does not match the photos, or a price presented as something it is not. Never reject silently, and never publish "pending" as if it were live.

## Edge cases

- **Land** is sale only. There is no land rental in the model.
- **A unit already listed elsewhere** is fine — R-TECH does not require exclusivity, and never says it does.
- **A broker submitting a unit** is not accepted as an owner. The pipeline is owner-only; if the person cannot prove ownership or a legal delegation, the unit stops at step 3.
