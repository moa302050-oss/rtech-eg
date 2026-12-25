---
name: rtech-legal-pages
description: Rules for the R-TECH privacy and terms pages (v2/privacy.html and v2/terms.html): what they must state, how they stay in sync with the site, and their draft status. Use before editing either page or changing anything they promise.
---

# R-TECH legal pages

Two pages, both live: `v2/privacy.html` and `v2/terms.html`. They are short, in Egyptian Arabic, and they must stay true to what the site actually does. They are the only legal pages in the repo, and the current build (`v13/`, nine pages) links neither: a visitor on `/v13/` cannot reach the terms or the privacy page. That is an open item, and it gets worse the moment the platform stores a phone number.

## The launch gate

**Before any public lead capture, `v13/` must link both pages.** No form, no WhatsApp handoff that collects a name and a number, and no ad campaign pointing at the site until the terms and the privacy page are one tap away from the page that collects the data. The privacy page must also describe what is now collected, which today is only a phone number and a unit description arriving on WhatsApp, and nothing stored by the site.

## terms.html must state

- **طبيعة المنصة** — R-TECH lists units and connects the interested party to the owner directly. R-TECH is not a party to the sale or the rent; the contract is between the owner and the other side.
- **الرسوم** — 0% on the owner; 1% of the sale price on a resale buyer; half a month's rent on a tenant; all collected only after the contract is completed, with nothing paid before it.
- **التشطيب** — that R-TECH offers a finishing service of its own, paid in instalments under a written contract: who the contract is with, what a missed instalment does, and where the money is paid. None of that is written yet because none of it is decided (`rtech-commercial-model`).
- **مراجعة الوحدات والملكية** — every unit is reviewed before publishing; the units in the current version are sample data and not real offers, and that is written in the footer.
- **المحتوى والإعلانات** — the advertiser is responsible for the accuracy of the data and photos; R-TECH can stop or remove a listing with misleading data or unproven ownership.
- **الاستخدام المسموح** — no collecting unit data or contact numbers for republishing.
- **المسؤولية** — data is reviewed in good faith, the final decision is the visitor's, and inspecting the unit and its documents is advised.
- **التعديلات** — the terms are updated when the service model or fees change, with the update date at the top.
- **وسيلة التواصل** — WhatsApp `+20 109 269 4195`.

## privacy.html must state

What is collected (name and mobile from any form, unit data and photos, ownership documents used in review), why (review, connecting the two sides over WhatsApp, following up a finishing request), who sees it (the R-TECH team only; the owner's number is never shown publicly; the unit code is what appears), how long it is kept, how to ask for deletion (WhatsApp, with a reasonable period and any legally required record kept), and the contact.

## Sync rules

- Every fee figure and the "after the contract" condition must match the site and `rtech-data-rules` in the same commit. Two contradicting contracts is the worst possible outcome.
- Every promise added to the site gets checked against these two pages; if it is not there and it matters, it goes there.
- Both pages carry «آخر تحديث: ديسمبر ٢٠٢٦». Change the date whenever the text changes.

## Draft status

Both pages are drafts pending a lawyer's review. Do not remove that status, and do not present them as legally reviewed. Do not add a clause that creates an obligation the owner has not agreed to — no service level, no review duration, no refund policy, no insurance.

## What not to do

Do not copy another platform's terms. Do not write in formal MSA that contradicts the site's voice — the register is the same Egyptian Arabic, only calmer. Do not add a cookie banner while there are no cookies beyond `localStorage` for likes and saves; if tracking is ever added, the banner and the privacy page change together.
