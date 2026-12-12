---
name: rtech-project-brief
description: What R-TECH is, who owns it, what is real versus sample today, and the order work should be done in. Use at the start of any session or whenever a request needs context about the business.
---

# R-TECH project brief

## The business

R-TECH (ريتيك) is an Egyptian property platform owned by Mohamed Ahmed. It connects a buyer or tenant straight to the unit owner, with no broker in between. Three things are sold:

- **Resale (بيع)** — units sold by owners, ready to move.
- **Rent (إيجار)** — residential, commercial, administrative, medical, hotel, coastal, industrial, land.
- **Finishing (تشطيبات)** — R-TECH's own finishing service, paid in instalments under a written contract. He confirmed on 12 December 2026 that it is the platform's service, not a partner's; the mechanics are open (`rtech-commercial-model`).

The owner pays nothing: 0% commission, no listing fee. The money comes from the other side only, and only after the deal closes — 1% from a resale buyer, half a month's rent from a tenant. That single fact is the whole brand. Every claim on the site is judged against it.

Nine areas today: العاصمة الإدارية، مستقبل سيتي، القاهرة الجديدة، الشيخ زايد، 6 أكتوبر، الساحل الشمالي، العين السخنة، العبور، الشروق.

## What exists today

- A single-file Arabic site at `v5/index.html`, published on GitHub Pages at `https://moa302050-oss.github.io/rtech-eg/v5/`. It is a **preview**, not a launched product. `v2/` and `v4/` are earlier published builds and stay as they are.
- No backend, no accounts, no database, no real listings, no AI engine. Likes and saves live in the browser's localStorage.
- 16 sample units in the current build (RT-101 to RT-125, with gaps) with sample prices and sample photos, labelled as sample in the footer. Earlier builds held a different, larger sample set.
- Every real conversation starts and ends on WhatsApp: `+20 109 269 4195`.

## The owner

Mohamed is not a developer. He judges work visually, in Egyptian Arabic, and he has rejected clean-but-plain design before. He wants to be shown the result, not walked through the steps. He owns the final visual decision — build to his taste, then let him correct it.

He has been burned by promises before. Never tell him something works before you have seen it work. If it is unverified, say it is unverified.

## Order of work

1. Nothing may break the live `/v5/` page while he is using it as his demo.
2. Claims must match what the product can actually do (see `rtech-copy-rules`).
3. Then the honest open items: there is no unit page (a card is the whole unit view), no backend, and the older `v2/` build still carries links to `unit.html` and `listings.html`, which do not exist.
4. Only after that, new features.

## What not to do

Do not invent a slogan, a competitor comparison, a statistic or a market claim. Do not rename the product. Do not promise a launch date, a review time, or a number of units. Do not turn R-TECH into a generic real-estate template — it has a specific identity and a specific promise, and both are the owner's.
