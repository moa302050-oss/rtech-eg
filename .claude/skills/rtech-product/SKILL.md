---
name: rtech-product
description: What R-TECH is as a product rather than a page: the four users, what each one can and cannot do today, what the platform deliberately does not do, and which parts of the build are sample data. Use at the start of any work that adds a capability, a screen, a record or a claim, and whenever the question is "is this part of the product or only the page".
---

# R-TECH product

The rest of the pack teaches how to build and ship the page. This file and its five siblings define the thing the page is a surface of. When a site skill and this layer disagree, the disagreement is listed below and gets reported, not silently settled.

## The product in one paragraph

R-TECH is a commercial property platform for Egypt. It lists resale and rental units straight from their owners, verifies every unit before it is published, and takes its money from the other side of the deal only, after the deal closes. The unit record, the review, the enquiry and the closed deal are the product. The page is one surface of it.

The owner said it himself on 12 December 2026: «R-TECH مش مجرد موقع إعلانات عقارية. إحنا بنبني منصة تجارية عقارية لها نموذج عمولات، وإدارة ملاك، وعملاء، وبيانات عقارات، وتجربة بحث وشراء واستئجار.» Treat that sentence as the scope test: if a change only improves a page and adds nothing to the platform, it is not the priority.

## The four users

| User | Who | Wants | Can do today | Cannot do today |
| --- | --- | --- | --- | --- |
| **Owner** (صاحب الوحدة) | A person who owns a unit and wants it sold or rented | Sell or rent it with no fee on him, without brokers calling him | Open WhatsApp from the page, send details and photos, get a code, be published by hand | Log in, upload documents in the app, see a status, edit a price, withdraw a unit, see enquiries |
| **Buyer** (مشتري إعادة البيع) | Looking to buy a ready unit | Find a real unit, know it is checked, talk to the owner's side without a broker | Browse sample units, filter by deal type and area, like and save on the device, share, open WhatsApp with the code | Search real inventory, keep saves across devices, book a viewing in-app, track an enquiry |
| **Tenant** (مستأجر) | Looking to rent | Same as the buyer, for rent | Same as the buyer | Same as the buyer |
| **Operator** (the R-TECH side) | Mohamed and whoever he adds | Review, approve, publish, answer, close, collect | All of it by hand in WhatsApp | A queue, a record, a dashboard, a history of who changed what |

One person can be more than one of these: an owner who is also looking for a unit. Do not build a flow that assumes a single role per human.

## What is real today, and what is not

Real, in the current build (`v5/index.html`, published):

- One static page with a sample inventory, unit codes, a fee block, a review claim and a WhatsApp handoff.
- Filters over the sample array: deal type and area.
- Like, save and share, stored on the visitor's device only (`localStorage` keys `rtech_like_v1`, `rtech_save_v1`).
- A WhatsApp message per surface with the unit code in it, `wa.me/201092694195`.
- Sample-data labels on the inventory and on the description-search demo.

Not built, and not to be written as if it exists:

- Accounts of any kind, login, sessions, roles.
- A database, a server, an API. The inventory is a JavaScript array inside the page.
- Owner document upload, owner status tracking, owner editing.
- An admin side: review queue, approve and publish, enquiry list, deal and fee records.
- Enquiry, viewing and deal records of any kind. Nothing a visitor does is stored anywhere but their own device.
- In-app chat, notifications, viewing scheduling, payments, AI matching.

The test before any new sentence or screen: does the build do it right now, in front of the visitor? If not, it carries a demo label or it does not ship (`rtech-copy-rules`).

## What the platform deliberately does not do yet

Each line is a decision, not an oversight. Reversing one is the owner's call.

- **No money inside the platform.** No checkout, wallet, escrow, deposit, booking fee, or paid contact. See `rtech-commercial-model`.
- **No broker inventory.** The unit is listed by its owner or by someone with a legal delegation. A broker submitting as an owner stops at the documents step.
- **No imported inventory.** No scraping or copying listings, prices or numbers from any other platform.
- **No exclusivity.** An owner may list elsewhere; R-TECH never says otherwise.
- **No ratings, no reviews of owners or units, no "trust score".**
- **No property management, maintenance, or contracts drafted by R-TECH.** The contract is between the owner and the other side.
- **No mortgage or finance broking** for the unit itself. Finishing is R-TECH's own paid service, not finance for the purchase (see below).
- **No AI decision about a person or a unit.** No ranking that hides units, no automatic rejection, no automatic pricing.

## Finishing (التشطيب)

R-TECH sells finishing as its own service, paid in instalments, with a written contract behind it. He confirmed that on 12 December 2026, which makes finishing the third thing the platform sells, next to resale and rent.

What follows from it, and what is still open:

- It is the platform's service, not a referral to a contractor it does not control. Who signs the contract with the owner (R-TECH itself, or a contractor with R-TECH as the counterparty) is not decided.
- It is paid in instalments. Whether those instalments are collected inside the product, or outside it the way the commission is today, is not decided. That matters because the page says in two places that no money moves inside it.
- Nothing of it exists in the build: `v5/index.html` has no finishing section. The `v2/` build had a finishing block that opened a WhatsApp message with the finishing fields, and `v5/` dropped it.
- A finishing job is a record of its own, not a field on a unit (`rtech-domain-model`), because it has a scope, a contract, a schedule and a payment history.

Rules that hold already: no instalment figure, no schedule and no "starting from" may be published until the contract terms exist. A finishing offer is a commercial promise, and the claims rule applies to it exactly as it applies to the commission.

## What the market already does, and what it means for our claims

`rtech-competitive-reference` holds the study, page by page. Three findings change how we talk, not what we are:

- **"Free listing, pay on close" is not unique.** Nawy says the same to sellers on its own how-it-works page: listing free, a transaction fee only when its agent finds the buyer and closes. Our difference is **who pays** (never the owner), not that nothing is paid up front.
- **The words are taken.** Right Choice in Egypt already runs "بدون وسيط، بدون عمولة، من المالك مباشرة" on its home page and offers direct contact with the owner. The phrase alone will not distinguish R-TECH; the review before publishing and the team-mediated contact are what do.
- **The market's default is to sell the lead.** Aqarmap hides the price and the advertiser's number behind registration and shares the visitor's details with the advertiser; Property Finder sends the enquiry by email to the broker and states it does not verify the details. R-TECH's answer (price visible, one number, code first, no lead sold) is a real difference and should stay visible.

## Decisions and proposals from the market study

One decision, and three proposals that are not his yet. The distinction matters: a proposal written here is a spec worth building, not permission to build it, and a future agent must not read this file as if he had said yes.

**His decision, 12 December 2026:**

1. **The price is always visible.** Every unit shows its price, sale or rent, before any contact and without a login. No "call for price", no price behind an account, no price held until someone enquires. Hiding it is the mechanic we are defined against. He answered this one directly, with a plain yes.

**Proposed, not approved. No date of his, no claim that he agreed:**

2. **A number check page.** A public page where anyone can type a phone number and see whether it belongs to the R-TECH team. It exists because the moment "no brokers" is known, people will call buyers claiming to be us.
3. **Real unit states that remove a listing.** A unit under offer, sold or rented stops appearing in results and counts, keeps its code, and says what it is if someone opens the old link.
4. **A you-do / we-do block for the owner.** Three lines telling him his part and ours, so the free listing is understood as a division of work and not as "nothing happens".

A note for whoever reads this next: on 12 December 2026 these three were briefly recorded as approved by implication, and that was wrong. His "تمام" answered the price question only. If one of them ships, the record of his agreement has to exist somewhere else first.

The other findings in `rtech-competitive-reference` stay recommendations too.

## Sample data versus real data

- The only inventory is the `UNITS` array in the page. The v5 build holds 16 sample codes (RT-101 to RT-125, with gaps). Earlier builds held a different, larger set. A sample count is never a fact about the business and never appears as a market claim.
- Every price, size, photo and code on the page is sample. The footer sentence and the review line stay exactly as shipped.
- No real owner's name, number or document is on the page, in the repo, or in any payload the page can read. The first real unit will be the first one that passed review, and it needs a record outside the page before it can appear (`rtech-platform-gap`).

## Who decides what

- **Mohamed decides:** the scope (areas, sectors), the fees, the visual direction, whether a capability ships, and every price shown publicly.
- **This layer decides:** what the product is, what a unit record holds, who may change it, and what the journey is at product level.
- **The site skills decide:** how the page says it (`rtech-copy-rules`), how it looks (`rtech-design-system`, `rtech-taste`), and how it is published (`rtech-qa`, `rtech-deploy`).

The owner's rule, given 12 December 2026: «ممنوع على أي مهارة تعديل شيء خارج مسؤوليتها بدون مراجعة المهارات المرتبطة به.» Every file in this layer ends with the neighbours to read before changing it.

## Where this layer and the site skills disagree

These are live. Report them; do not settle them alone.

1. `rtech-project-brief` lists finishing (تشطيبات) as one of the three things sold, and on 12 December 2026 he confirmed it is the platform's own service, paid in instalments. The v5 page has no finishing section, so the page is behind the decision. That is a build gap, not a disagreement.
2. The pack named `v2/index.html` as the working page until 12 December 2026; the newest build is `v5/index.html` and every skill now points there. `v2/` and `v4/` stay published and untouched. If a file still says v2 is where work lands, it is a leftover, not a rule.
3. `rtech-data-rules` states 78 sample units, RT-101 to RT-178. v5 holds 16. Both are sample counts, and neither may be published as a number of units.
4. `rtech-owner-pipeline` lists three listing states. The product needs more than three to describe what actually happens to a unit (`rtech-domain-model`). The site skill governs what the page may print; this layer governs what the record holds.

## Open questions

Each one is a decision for the owner. Do not answer it in code or in copy.

- **One platform or two?** Every build so far is one page with a sale gate and a rent gate, and his words are singular ("منصة"). He has never said it in one sentence. Assumed one until he says otherwise.
- **Does a visitor ever need an account?** Saves across devices and enquiry history both need one. Nothing recorded says he wants it.
- **Does the owner get a login, or only a phone check per submission?** The Dec 7 flow says OTP plus manual approval, which needs no account.
- **Does the operator side stay WhatsApp plus one admin page at launch, or does it become a real back office?**
- **Is the public site the platform's front door, or a demo while the real product is built elsewhere?** Today it is a static preview on GitHub Pages.
- **Finishing:** who signs the contract with the owner, whether the instalments are collected inside the product or outside it, what a missed instalment does, whether the platform tracks the schedule or only holds the contract, whether finishing carries a fee for R-TECH and on which side, and whether a job can exist on a unit that is not listed.

## Before you change this file

Read `rtech-project-brief` (business), `rtech-data-rules` (fees and sample rules), `rtech-owner-pipeline` (the site's owner flow), and the five product siblings: `rtech-domain-model`, `rtech-commercial-model`, `rtech-owner-journey`, `rtech-search-journey`, `rtech-platform-gap`.
