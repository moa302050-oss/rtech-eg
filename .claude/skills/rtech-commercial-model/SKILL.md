---
name: rtech-commercial-model
description: Who pays R-TECH what, when, and how the money is collected and recorded outside the platform: the fee model at product level, the rule that keeps the owner's zero from reading as a commission, and the deal record each fee needs. Use before writing any fee, price, invoice, deal or collection logic, and before touching the fee block on the page.
---

# R-TECH commercial model

The fee model is the brand. It has also already produced one contradiction the owner caught himself: a headline that said the unit is direct from its owner with no commission, sitting above a fee block he read as a commission on the owner. This file exists so that cannot happen again, and so the fees have a record behind them instead of a sentence.

## Who pays what, and when

| Side | Amount | Basis | When | Paid to |
| --- | --- | --- | --- | --- |
| **Owner** (sale or rent) | **0%** | nothing | never | nobody |
| **Resale buyer** | **1%** | of the agreed sale price | once, after the sale closes | R-TECH |
| **Tenant** | **half a month's rent** | half of one month's rent at the agreed figure | once, after the contract is signed | R-TECH |

Nothing is collected before the deal closes. No deposit, no booking fee, no viewing fee, no fee to see a number, no paid featuring, no subscription.

Arithmetic, so nobody has to guess: a 2,000,000 EGP sale puts a 20,000 EGP fee on the buyer; a 10,000 EGP monthly rent puts a 5,000 EGP fee on the tenant. These are arithmetic examples, not prices, and never appear as examples in page copy.

## The rule that keeps the owner's zero honest

The owner pays nothing, and the 1% and the half month are paid by other people. Those two facts must never be arranged so they read as one commission table.

- The owner's side and the paying side are separated visually and in the reading order: the zero is stated with its own sentence and its own label («على المالك»), and the other two carry their own labels («مشتري إعادة البيع», «على المستأجر»).
- Never a single table, list or sentence that mixes the three as if they were tiers of the same fee.
- Never the word «عمولة» alone on a line where the owner is the subject. The owner's line is «لا عمولة ولا رسوم نشر على المالك، ولا على المعاينة».
- The closing line stays: «كل الرسوم بتتحصّل بعد إتمام التعاقد بس، ومفيش أي دفع قبله.»
- A headline may not promise "no commission" in a way that the fee block then appears to contradict. If the headline says the unit is direct from its owner with no commission, the block underneath must say plainly who pays, in the first line, before any number.

The exact wording is owned by `rtech-copy-rules`; the terms page must match it in the same commit (`rtech-legal-pages`). If the figures change, they change in three places at once: the site, the terms page, and this file.

## Where the money is collected

Outside the platform, by the R-TECH team, after the deal closes. The owner decided on 25 November 2026 that no gateway and no money before the deal exists (`renttech-no-upfront-payments`), and nothing since has reversed it.

So the platform's job is not to take the money. It is to know that a fee is due, from whom, for which unit, and whether it was collected.

Not decided, and not to be invented:

- The collection method (cash, bank transfer, payment link, invoice).
- Who issues a receipt, in whose name, and in what form.
- Whether VAT is added on top of the fee or taken out of it. This is an accountant question the owner has not closed.
- Whether the company or the individual is the collecting entity. Same open track.

## The deal record

Every closed deal needs one record. Without it there is no way to know what was earned, what was collected, or which unit produced it.

| Field | Notes |
| --- | --- |
| unit code | the code the buyer or tenant quoted |
| side | buyer or tenant |
| agreed price | sale price, or monthly rent at signing |
| closed on | the date the deal closed, not the date it was recorded |
| fee basis | the figure the percentage or half-month is applied to |
| fee amount | computed once, stored, never recomputed later |
| collected | yes or no, with the date and the method |
| receipt reference | whatever the accountant ends up requiring |
| collected by | which person on the team |
| notes | a deal that fell through, a discount he approved, a dispute |

Rules:

- The fee is computed from the closed price, not the asking price. If they differ, the closed price is the one on the record.
- One deal, one fee. A unit that falls through and closes again is a new deal, and the fee is due again only if the first was not collected. Open question: whether a collected fee is refunded when a deal unwinds after collection.
- The fee belongs to the side that owes it. Never netted off the owner's money, because the owner has no money in this model.

## Finishing (التشطيب): the third line, and the one with instalments

Confirmed by the owner on 12 December 2026: R-TECH offers its own finishing service, paid in instalments, with a written contract. It is a price for work, not a commission, and it is the one place where money may legitimately reach R-TECH before a sale or a rent closes.

| Question | State |
| --- | --- |
| Who signs the contract with the owner | open: R-TECH itself, or a contractor with R-TECH as the counterparty |
| What the owner pays | the price of the job, in instalments; the price and the schedule are set per job |
| Where the instalments are paid | open: through the platform, or direct to R-TECH or the contractor |
| R-TECH's margin | open: a markup on the job, a fee on the contract, or nothing and the service exists to win listings |
| A missed instalment | open: nothing is defined, and it cannot be written into a contract until it is |
| Who tracks the schedule | open: the platform, or the contract and a person |

Rules:

- The listing fee is untouched by finishing. An owner who finishes a unit still pays 0% on the listing, and the buyer or tenant still pays their side.
- Finishing money is never presented in the same block as the three fee figures. It is a service price with a schedule, and mixing it into the fee table repeats the mistake of reading the buyer's 1% as the owner's commission.
- "No money moves inside the platform" stays true only while the instalments are collected outside it. If they are ever collected in-product, the page copy, the terms page, the privacy page and this file change together in one commit.
- No instalment figure, schedule, duration or "starting from" is published until the contract terms exist. The price of a job is the owner's business until he agrees to publish a range.

## What the site may and may not say about money

- May: the three figures, who pays each, and that everything is collected after the deal closes.
- May not: a total, an example price, an instalment plan, a discount, a "starting from", a guarantee of the fee never changing, or any wording that suggests a payment can be made on the site.

## Open questions

- Collection method, receipt and VAT (above). Needs the accountant, not a skill.
- Minimum fee: none recorded. A very small rent produces a very small fee, and nothing says what happens then.
- A deal that closes privately after the two sides met through R-TECH: the model says the fee is due, and nothing enforces it. The options are a signed acknowledgement at the viewing, a clause in the terms page, or accepting the loss. Not decided.
- Whether commercial, hotel and industrial deals carry the same 1% and half month. Nothing recorded separates them; the site applies one rule to all.
- Whether finishing carries any fee at all, and on which side.
- Who on the team is allowed to mark a fee as collected. Undecided, and it should not be everyone.

## Before you change this file

Read `rtech-data-rules` (the shipped fee rules and the sample-data rule), `rtech-copy-rules` (the exact fee sentences), `rtech-legal-pages` (the terms page that must match), `rtech-domain-model` (the unit a deal points at), and `rtech-owner-journey` (where the owner's zero is explained to him).
