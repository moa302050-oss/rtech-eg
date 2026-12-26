---
name: rtech-platform-gap
description: What R-TECH needs to become a platform that the current build does not have: accounts and roles, the database, storage for photos and documents, the admin side, enquiry and fee records, and what each one takes on his own stack (Lovable, Supabase, GitHub, Vercel). Use when planning work beyond the page, when someone asks for a feature that needs a backend, or when deciding what to build next.
---

# R-TECH platform gap

The page is a surface with no product behind it. This file describes the gap, in dependency order, so the next build starts from a plan instead of from zero. It describes; it does not build, and it does not pick the tools beyond the stack the owner already chose.

## The gap, in one table

| Capability | Why the product needs it | What exists today | What it takes |
| --- | --- | --- | --- |
| Accounts and roles | an owner needs a status, an operator needs a queue, a visitor may need saves | nothing | Supabase Auth, phone-based for owners, email or phone for the team |
| Unit records | the array in the page cannot hold states, history, documents or enquiries | a JavaScript array in `index.html` | a `units` table plus its related tables, with row-level security |
| Document storage | ownership papers decide whether a unit publishes | documents on WhatsApp | a private storage bucket, signed URLs, no public access |
| Photo storage | one photo per card, embedded as a data URI, is why the page is megabytes | data URIs in the page | a public bucket for unit photos, sized and compressed on upload |
| Owner submission and status | the owner has no way to see or change anything | a WhatsApp thread and the operator's memory | a submit form, a status view, editing rules per state |
| Admin side | review, approve, publish, suspend, close are all manual today | his phone | a queue, an approve action, a state history, an enquiry list |
| Enquiry records | every enquiry currently disappears into a chat | nothing | a record per enquiry, keyed to the unit code |
| Deal and fee records | the business cannot say what it earned | nothing | a deal record per close, with the fee and its collection (`rtech-commercial-model`) |
| Finishing jobs | R-TECH sells finishing in instalments under a written contract, and nothing records a job, a schedule or a payment | nothing | a finishing-job table plus one row per instalment, and the signed contract in the private bucket (`rtech-domain-model`) |
| Real search | the filters work on a sample array | client-side filter | a read API or a server query, with paging |
| Notifications | nobody is told anything automatically | the team reads WhatsApp | WhatsApp templates through the API, or manual until then |
| A way to check our number (proposed, not approved) | a buyer has no way to confirm that a number calling them is R-TECH's, and imitators appear as soon as the name is known | nothing | a public page that checks a phone number against the team's numbers; Nawy does exactly this (`rtech-competitive-reference`). It needs only a list of the team's numbers, so it is the cheapest of the proposals |

## Order of work

Each step is shippable on its own, and each one is worth shipping before the next.

0. **The number check page (proposed).** No database beyond a list of the team's phone numbers, and it answers the impersonation problem the moment the name is known. Cheap enough to ship first once he says yes.
1. **Schema and seed.** Units, areas, sectors, owners, documents, enquiries, deals, state history. Seed it with the sample units so the page keeps working against real queries.
2. **Read path.** The public page reads units from the database instead of the array. Same look, same sample labels, same WhatsApp handoff.
3. **Owner submission.** Phone verification, the unit form, photo upload, the document upload. No login required to submit.
4. **Review queue and approval.** The admin side: see what is waiting, check the documents, approve or reject with a reason, publish with a code. This is the step that removes the manual bottleneck.
5. **Enquiry records.** A record per enquiry, with the unit code, the person, the outcome. WhatsApp stays the channel; the record is written by the operator or by a webhook.
6. **Deals and fees.** The close record and the collection state.
7. **Finishing jobs.** A job record, its contract, its instalment schedule and the payments against it. This one needs the commercial answers first (`rtech-commercial-model`), so it can wait without blocking the rest.
8. **Owner status view.** What the owner sees: under review, published, sold or rented.
9. **Visitor accounts, if he wants them.** Saves across devices, enquiry history, alerts.

Do not start at step 8 because it is the visible one. Steps 1 to 5 are what make the platform a platform.

## On his stack

- **Lovable** builds the interface and the screens. It is not a place to keep the source of truth.
- **Supabase** is the database, the auth and the file storage: Postgres tables, row-level security on every table, two buckets (public photos, private documents), phone auth for owners.
- **GitHub** holds the source. The public preview can stay as it is while the product is built.
- **Vercel** is where the built app is deployed. The current preview is static on GitHub Pages; the product will not be, and the public address will change. That move is the owner's decision, not a side effect.

Hard rules for all of it (`rtech-security`):

- No service-role key in the browser. Ever. The page talks to the server; the server holds the key.
- Row-level security on every table, with the default deny. An owner reads only their own units and documents; the public reads only published units.
- Documents live in a private bucket, reachable only through short-lived signed URLs. No document is ever in the repo or in a public URL.
- The public payload of a unit never contains an owner's name, number, or document reference.
- No analytics, pixel or session recorder without the owner's explicit approval, and the privacy page changes in the same commit.

## What this file does not decide

- Who builds it: Lovable, Claude Code, a developer, or a mix. His workflow so far is Lovable for the build and Claude for review, and nothing recorded confirms that for this phase.
- The Supabase plan and the monthly cost. He has said running costs are still open.
- Whether the admin side is a page inside the same app or a separate app on its own address.
- Whether the public preview moves to Vercel at the same time, or stays on GitHub Pages until the product is ready.
- Whether owners get logins or only a phone check per submission (`rtech-owner-journey`).
- Whether visitors get accounts at all (`rtech-search-journey`).
- How long data is kept, what is backed up, and who besides him has admin access.
- The phone-verification route and its cost: WhatsApp template messages, SMS, or a call from the team until either is paid for.

## What must not happen while the gap is being closed

- The live preview must not go down. It is the only thing he can show anyone today.
- Sample labels stay on any unit that is not a real, reviewed listing. A database behind sample rows does not make them real.
- The fee wording, the review wording and the WhatsApp handoff stay exactly as they are until he changes them.
- No new public claim appears because the platform now has a backend. What the visitor sees is decided by `rtech-copy-rules`, not by what the database can do.

## Before you change this file

Read `rtech-security` (what may never be public), `rtech-domain-model` (what the schema holds), `rtech-commercial-model` (the deal and fee records), `rtech-owner-journey` and `rtech-search-journey` (what the two sides need), `rtech-legal-pages` (what the privacy page must say once data is stored), and `rtech-deploy` (the preview that must stay up).
