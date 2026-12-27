---
name: rtech-free-stack
description: Which free service R-TECH uses for each layer of the platform — static hosting, the Next.js app, Postgres, auth, unit photos, the OTP and owner emails, the assistant's model, error and uptime monitoring, and scheduled jobs — with the real limit quoted from the provider's own page, the URL it was read on, the date, and the exact number that would make us pay. Use when choosing or adding a service, when a free limit is close, or when someone asks "what do we use for X" and "what does it cost".
---

# The free stack

## The rule at the top

**Free tier first. If a limit would be crossed, that is his decision — written down here before it happens, not after.**

So: no upgrade, no paid plan, no card on a plan that charges, no "just in case" tier, until he says yes in words. When a number in this file gets close, write the real figure and the date in [the watch list](#the-watch-list), tell him in one line what crossing it costs, and wait. An agent that upgrades a plan to make its own job easier has spent his money to avoid a conversation.

The other half of the rule: **a free tier is not free if it costs him the thing he cares about.** The data is the asset (`rtech-data-rules`), so a free tier that trains on our content, or one that deletes the database for being idle, is not a bargain — it is a decision he has to see. Both cases are flagged below.

## Already decided — do not reopen

| Decision | Where it came from |
| --- | --- |
| Hosting is **Cloudflare Pages**, free plan, because commercial use is allowed there (Vercel's Hobby plan bans it) | his decision, 23 Dec 2026 |
| Database is **Supabase**, free plan, with the pause-after-idle behaviour known and accepted | `renttech-tech-stack` |
| **No payment inside the app.** Commission is collected by him at closing | `rtech-data-rules` |
| **No spend without his approval** — including a $5 plan | `instinct-autonomy` |
| The stack is Next.js on the front, Supabase for Postgres / Auth / RLS / Storage | `renttech-tech-stack`, `TOOLS.md` |

This skill does not argue with any of those. It fills in the services those decisions left open, and it says plainly where a free tier is a trap.

**One thing the hosting decision did not settle, and Cloudflare's own docs now answer:** the demo site publishes to GitHub Pages today (`rtech-deploy`), and the static site belongs on Cloudflare Pages. But Cloudflare's Next.js guide now says "Cloudflare recommends **vinext** as the default way to run Next.js applications on Cloudflare Workers", and the Pages overview says "For new static sites and full-stack applications, start with Cloudflare Workers". So the app is a Workers deploy, not a Pages one — same company, same free-tier logic, same decision of his. Pages Functions, when used, are billed as Workers anyway.

## The stack, one line per layer

Checked **27 December 2026**, every limit read on the provider's own page that day. The list (`ripienaar/free-for-dev`) was used only to know what to go and check; where it and the service disagree, the service wins and the disagreement is named.

| Layer | Service | Free limit that matters | What makes us pay |
| --- | --- | --- | --- |
| Static site | Cloudflare Pages | unlimited requests and bandwidth, 500 builds/month, 20,000 files/site, 25 MiB per file | a 6th build a day on average, a file over 25 MiB, or 100k+ files |
| Next.js app | Cloudflare Workers | 100,000 requests/day, **10 ms CPU per request** | 100k requests in a day, or one render that needs more than 10 ms of CPU |
| Database | Supabase | 500 MB database, 2 active projects, paused after 1 week idle | 500 MB of data, or a database that must never pause |
| Auth + OTP | Supabase Auth | 50,000 monthly active users; **2 emails/hour** on the built-in sender | 50k users, or removing Supabase's name from the emails |
| Unit photos | Cloudflare R2 | 10 GB stored, 1M uploads/month, 10M reads/month, egress free | 10 GB of photos, or 1M uploads in a month |
| Email (OTP + owner notices) | Resend | 100 emails/day, 3 domains | 101 emails in a day |
| Assistant model | Gemini API (3.8 Flash) | free input and output tokens; rate limits per project | crossing the daily request cap, or owner data in a free-tier call |
| Errors | Sentry (Developer) | 5,000 errors/month, 1 user | 5,001 errors, or a second person needing the dashboard |
| Uptime | UptimeRobot (Free) | 50 monitors, 5-minute checks | 60-second checks |
| Scheduled jobs | Cloudflare Cron Triggers | 5 cron triggers per account | a 6th trigger, or a job that does real compute |

## Layer by layer

### 1. The static site — Cloudflare Pages

- **"All plans come with unlimited sites, seats, requests, and bandwidth."** — `https://www.cloudflare.com/developer-platform/products/pages/`
- **Free: 500 builds per month, 1 build at a time**, builds time out after 20 minutes; **100 custom domains** per project; **20,000 files** per site; **25 MiB** maximum for a single file; deployments are kept 30 days, the 100 most recent always kept. — `https://developers.cloudflare.com/pages/platform/limits/`
- **"Start building for free — no credit card required."** — same product page. No card for Pages.
- **What makes us pay:** Pro for 5,000 builds/month and 100,000 files, or Business for 20,000 builds. We will not get near 500 builds a month with one repo.
- **The trap here is the 25 MiB file and the 20,000 files.** The demo folders already carry `.mp4` files; a hero video over 25 MiB cannot be a Pages asset. It goes to R2 and gets served from there — that is exactly what the docs suggest: "To serve larger files, consider uploading them to R2".

### 2. The Next.js app — Cloudflare Workers

- **Free: 100,000 requests per day, 10 ms CPU per invocation, 128 MB memory, 50 subrequests per request, 5 cron triggers per account, 100 Workers.** — `https://developers.cloudflare.com/workers/platform/limits/`
- **Paid: "a minimum charge of $5 USD per month for an account"**, which includes **10 million requests** and **30 million CPU milliseconds** a month, then $0.30 per million requests and $0.02 per million CPU ms. **"Requests to static assets are free and unlimited."** — `https://developers.cloudflare.com/workers/platform/pricing/`
- **The 10 ms is the real ceiling, and Cloudflare says so itself:** "Heavier workloads that handle authentication, server-side rendering, or parse large payloads typically use 10-20 ms." A Next.js page rendered per request *is* server-side rendering plus auth. On the free plan that is the limit we hit first, not requests.
- **What makes us pay:** in practice, the app going live with server rendering — $5/month. Requests only matter at 100k/day, which is far away.
- **Read it before building:** `https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/` — vinext is the recommended path and it is **in beta**, so the first Next.js deploy needs `npx vinext check` and a look at its compatibility page before we promise a date.
- **CPU is compute, not waiting.** A request that sits waiting on Supabase or Resend does not spend CPU. That is why the assistant and the API can live on 10 ms as long as the work is I/O and not image processing.

### 3. The database — Supabase

- **Free plan: 500 MB database per project, 50,000 monthly active users, 5 GB egress, 1 GB file storage, shared CPU with 500 MB RAM.** — `https://supabase.com/pricing`
- **"Free projects are paused after 1 week of inactivity. Limit of 2 active projects."** — same page. He accepted this on 23 Dec 2026 (`renttech-tech-stack`).
- **Not included on free:** automatic backups, point-in-time recovery, branching, image transformations, leaked-password protection, removing Supabase's branding from auth emails. — same page.
- **What makes us pay:** 500 MB of database. Units, owners, requests and photos-as-URLs are text; 500 MB holds a lot of units. The realistic first crossing is not size, it is **no backups** — the moment real owner data is in there, "we have no backup" is a business risk, and Pro ($25/month) is the answer. That is his call, not an agent's.
- **The pause has a second cost nobody prices:** the first request after a pause wakes the project and takes seconds. A visitor who lands on a cold database sees a slow site, which `rtech-performance` does not allow. The honest fix is a scheduled ping (`§10`), not an upgrade.

### 4. Auth and the OTP — Supabase Auth

- **50,000 MAUs included on free**, plus social OAuth, anonymous sign-ins, basic MFA and **custom SMTP included**. — `https://supabase.com/pricing`
- **The one number that decides the email setup:** "Emails sent by Supabase Auth … **2 emails per hour with the built-in email provider, on every plan.** Configurable with custom SMTP or the Send Email hook." — `https://supabase.com/docs/guides/auth/rate-limits`
- **So the built-in sender cannot carry the owner OTP.** Two emails an hour is two owners an hour. Custom SMTP is free on the free plan, and Resend (§6) is the SMTP we point at it. This is not an upgrade — it is the free configuration that makes OTP work at all.
- **Per-user throttle stays at 60 seconds** per user for OTP and magic links, and 30 requests per 5 minutes per IP. — same page.
- **What makes us pay:** 50,000 users, or removing "Supabase" from the emails (Pro). Neither is close.

### 5. Unit photos — Cloudflare R2

- **Free tier, every month: 10 GB-month of storage, 1 million Class A operations (uploads, lists), 10 million Class B operations (reads), egress free.** — `https://developers.cloudflare.com/r2/pricing/`
- **Standard storage after the free tier: $0.0185/GB-month** for subscriptions starting on or after 1 January 2027; existing subscriptions keep $0.015 until 15 March 2027. — same page.
- **This one needs a card.** "You need a Cloudflare account with an R2 subscription … Complete the checkout flow to add an R2 subscription to your account." — `https://developers.cloudflare.com/r2/get-started/`. It is free inside the monthly allowance, but it is a billing checkout, not a free-tier toggle. **Say that to him plainly before he clicks it.**
- **Why R2 and not Supabase Storage:** Supabase gives 1 GB of file storage and meters egress at 5 GB; R2 gives 10 GB and does not charge for egress at all. 157 units at ten photos each is already around half a gigabyte, and a launch with real owners passes 1 GB quickly. Photos go to R2; Supabase Storage keeps only what must sit next to the row (owner ID papers, and those are private, not public).
- **What makes us pay:** 10 GB of photos, or a million uploads in a month. 10 GB is roughly 3,000 units at ten photos — that is a good problem, and it is his to decide.

### 6. Transactional email — Resend

- **Free plan: 100 emails per day, 3 custom domains, 3 inboxes, 30-day data retention, 1 webhook endpoint, SMTP relay included.** Resend calls it a "free-forever plan". — `https://resend.com/pricing`
- **What makes us pay:** 101 emails in one day. One owner signup is one OTP; 100 a day is 100 signups or notifications a day. The daily cap, not a monthly one, is what we watch.
- **The limit that will actually hurt first is not the quota, it is the domain.** Sending needs a domain we own, with DKIM, SPF and DMARC set. `rtech-eg` has no domain yet — so OTP email cannot be live until he buys one. That is on his list below, and it blocks more than email.

### 7. The assistant's model — Gemini API

- **Gemini 3.8 Flash on the free tier: input "Free of charge", output "Free of charge".** — `https://ai.google.dev/gemini-api/docs/pricing`
- **Two things the free tier does not give, both quoted from that same page:** Google Search and Maps grounding are "Not available" on free (paid only), and **"Used to improve our products: Yes"** on the free tier against "No" on paid.
- **Read the second one carefully.** The assistant reads unit rows and owner messages. On the free tier Google says it may use that content to improve its products. For a platform whose whole asset is owner data (`rtech-data-rules`), that is a decision, not a footnote — and it is his, in writing, before the assistant touches a real owner's message.
- **Rate limits are per project, and the docs page publishes numbers for only some models** (for example Gemini Decision 2 free: 200 requests/minute, 50,000 tokens/minute, 10,000 requests/day). For Flash models the live numbers are in AI Studio, per project: `https://ai.google.dev/gemini-api/docs/rate-limits`. That page also says "Specified rate limits are not guaranteed and actual capacity may vary" — so no plan should assume a rate.
- **What makes us pay:** the daily request cap, or the day the assistant goes near real owner data. The second one is the honest trigger.

### 8. Errors — Sentry, Developer plan

- **Free: 5,000 errors/month, 50 session replays, 5 GB logs, 1 GB attachments, 1 uptime monitor, 1 cron monitor, 1 user.** **"The free Developer plan does not allow additional volume beyond the included amount."** — `https://sentry.io/pricing/`
- **What makes us pay:** 5,001 errors, or a second person needing the dashboard. Both are launch problems, not build problems. Note the free plan includes **one uptime monitor and one cron monitor** — enough for the site and the nightly job, if we would rather keep everything in one place than add UptimeRobot.
- **The trap:** no overage at all. Past 5,000 errors, monitoring simply stops for the rest of the month — a silent blind spot exactly when something is wrong.

### 9. Uptime — UptimeRobot, Free

- **Free: 50 monitors, 5-minute checks, "Good for personal and commercial projects. No credit card required!"** — `https://uptimerobot.com/pricing/`
- **What makes us pay:** 60-second checks (Solo, $144/year). Five-minute checks are fine for a marketing site and an API health endpoint; nobody needs 60 seconds before launch.
- **Why both Sentry and UptimeRobot:** Sentry tells us what broke inside the app, UptimeRobot tells us the site is down from outside — and it is the thing that wakes us when the Supabase project has paused (§3).

### 10. Scheduled jobs — Cloudflare Cron Triggers

- **Workers Free includes 5 cron triggers per account** — `https://developers.cloudflare.com/workers/platform/limits/`
- **Cron runs on UTC** and changes "may take several minutes (up to 15 minutes) to propagate" — `https://developers.cloudflare.com/workers/configuration/cron-triggers/`
- **10 ms of CPU per cron invocation on Free**, and the same rule as requests: waiting on the network is not CPU. A job that pings Supabase to keep the project awake, or sends the daily owner-notification batch through Resend, fits comfortably. A job that resizes photos does not.
- **What makes us pay:** a 6th trigger, or a job doing real compute. The five we would want: keep-awake ping, daily notification batch, stale-unit sweep, backup export, weekly report.

## Where the list and the service disagree

`ripienaar/free-for-dev` is a good index and a bad source of limits. Three concrete cases from today:

- **Workers.** The list says "Deploy serverless code for free on Cloudflare's global network-100k daily requests." True, and it leaves out the **10 ms CPU cap and the 5 cron triggers** — which are the two limits that actually decide whether a Next.js app fits. The docs win.
- **Pages.** The list says "Five hundred monthly builds, 100 custom domains … unlimited accessible seats, unlimited preview deployments". True, and silent on **20,000 files per site and 25 MiB per file**, which is what a video-heavy demo folder hits. The docs win.
- **R2.** The list says "10 GB per month, 1 million Class A operations per month, 10 million Class B operations per month". That matches the pricing page exactly — but neither says the thing that matters at signup: **R2 is a subscription checkout**, not a free toggle.

The rule that follows: **the list decides what to go and look at. The provider's own page decides the number. The date it was read goes next to the number**, because every one of these can change under us.

## The watch list

Nothing is close today — the site is a static demo and there is no live database traffic. When a number gets near its ceiling, add a line here before it crosses, with the date, the figure, and the cost of crossing.

| Date | Layer | Limit | Where we are | Cost of crossing |
| --- | --- | --- | --- | --- |
| 27 Dec 2026 | all | — | nothing measured yet; no live app, no real owner data | — |

## What he has to do himself

Nothing here is done by an agent. Each line names what it unblocks, so the order is obvious.

| # | He does | It unblocks |
| --- | --- | --- |
| 1 | **Buy the domain** (`r-tech` something) and put it on Cloudflare | everything below: Pages custom domain, Resend sending domain, OTP emails, the "official number" page, and the `@r-tech` mailboxes |
| 2 | **Create the Cloudflare account** and connect the repo to Pages (or hand over an API token with Pages + Workers + R2 scope) | the static site leaving GitHub Pages, the Next.js app, R2, cron |
| 3 | **Add the R2 subscription** through the checkout — this one puts billing details on the account | unit photos, hero video, any file over 25 MiB |
| 4 | **Create the Supabase project** (the real one, not `rtech-schema-test`) and hand over the project URL and the service key through the vault | the database, auth, RLS, owner OTP |
| 5 | **Create the Resend account** and verify the domain (DKIM, SPF, DMARC) | OTP emails and owner notifications — until then Supabase's built-in sender allows 2 emails an hour |
| 6 | **Get the Gemini API key** into the vault (the earlier attempt saved only a prefix) | the assistant, and the cost comparison before it goes near real data |
| 7 | **Create the Sentry and UptimeRobot accounts** and hand over the DSN and the alert address | error and uptime alerts that reach a human |
| 8 | **Say yes to the first paid plan, when a limit in this file is crossed** | Workers $5/month for server rendering; Supabase Pro $25/month for backups. Until he says yes, the answer is no |

Keys come through the vault, never in a message and never in the repo (`rtech-security`).

## Checking this again

Every row above carries the URL it was read on. To re-check, open those URLs, read the free-tier numbers, and update the row with today's date. If a number moved, the row changes and the watch list gets a line — that is the whole maintenance cost of this skill.

Last full check: **27 December 2026**.
