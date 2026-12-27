---
name: rtech-reverse-engineering
description: How to take any competitor link and come back with the same study R-TECH already produced for Easy Deal and Rentelly, covering the model, the published fees, the vendor journey, the claims that do not hold, and what to copy or avoid. Use whenever he sends a competitor site, app, Facebook page or "look at this platform" link, and before proposing a mechanic the market may already have.
---

# R-TECH reverse engineering

He sends links. At 4am, between other work, usually with one line and no question. The useful answer is never a design review. It is: does this compete with us, where does their money actually come from, and what do we take from it.

Two studies set the standard this file encodes:

| Study | Site | Delivered | Verdict |
| --- | --- | --- | --- |
| Easy Deal | easydealmasr.com | 13 December 2026 | A broker lead-exchange. Competes with the thing R-TECH replaces, not with R-TECH. |
| Rentelly | rentelly.com | 14 December 2026 | Short-let holiday rentals. Not a competitor for monthly rent; a good UI and onboarding model, a clear case of what not to do on contact and claims. |

Both were read in a live browser, both ended in the same two lists, and both ended with a verdict he could act on. That is the shape this skill reproduces.

A study that concludes **this is not a competitor** is a finished, useful result. Rentelly was exactly that, and it still produced seven things worth copying and eight worth avoiding. Never stretch a study into a "yes it competes" to justify the work, and never cut it short because it looks like a different market. The reason to read a non-competitor is that their onboarding, their filters and their mistakes are the cheapest lessons available.

The findings from a finished study do not live here. They go into `rtech-competitive-reference`. This file is the method; that file is what the market has already taught us. Read it first, so a new study adds something instead of repeating Nawy for the third time.

## 1. Discipline that does not move

These hold on every study, whatever the site asks for and however useful the next screen looks.

- **No account.** No signup, no trial, no "continue with Google", no temporary email. An account is his identity on someone else's system, and it is not the study's job.
- **No submitting their forms.** No lead form, no vendor or host registration, no contact form, no OTP request, no "request a callback". You may open a form, count its fields, photograph it, and stop. Pressing the button that sends it makes R-TECH a lead in their CRM.
- **No calling, no messaging.** No phone call, no WhatsApp, no chat widget message, no reply to their bot. Their numbers are data in the study, not a channel.
- **Never a flow that could touch his own accounts.** His Facebook, GitHub, Gmail, WhatsApp Web, bank, or phone number. If a page asks him to log in with something of his to go further, that is where the study ends, and the study says so. This is the rule that gets broken by accident: a "sign in to see the price" wall looks like a reading step and is not.
- **No bulk collection.** No crawling the listing set, no scraping to a file, no exporting their inventory. Ten pages read properly beat a thousand rows nobody read.
- **Their words and images stay out of the repo.** The repo is public. Quote in the study, never in the site (`rtech-copy-rules`), and never commit their screenshots.
- **One site, one sitting.** The value is in finishing, not in coverage. A study delivered while he is awake beats a perfect one he has stopped waiting for.

Where a study stopped, it says so in the study: «وقفت عند خطوة الـOTP», and why.

## 2. Read it as a product, never as a design

Two widths, every time: **1440 and 390**. They are not the same read. 390 shows the sticky action bar, what the header hides, whether a badge disappears on mobile, and whether the Arabic survives the narrow column. 1440 shows the stats strip, the footer, the template fingerprints and the console.

Every page that matters, and what each one is for:

| Page | What it is for |
| --- | --- |
| Home | Their one-line claim, the stats, the paths they push, and who the site is talking to. |
| Listings / search results | Whether the inventory is real, how many results their own counter says, and what the filters can and cannot do. |
| One listing detail | Price visible or gated, reference number, spec fields, who the contact goes to, and what is empty. |
| Signup / register | The account types they allow. This single page answers "who is allowed to list". |
| Vendor / owner / host page | Their pitch to the supply side, the fields, the documents, and where the visible flow ends. |
| Terms and conditions | The fee clause, the commission side, the disclaimers, and the operator's legal name. |
| FAQ | The plainest statement of the model they are willing to publish. |
| How it works | Their own description of the journey, which is the claim to check against the live site. |
| About | Founded date, team, "first / leading" claims, and who actually runs it. |
| Contact | Real numbers, office hours, whether support is staffed, and whether the numbers agree with each other. |
| Pricing, if it exists | The only honest source for fees. If it 404s, that is a finding. |
| robots.txt, sitemap.xml | What they expose, which areas they actually built landing pages for, and when the sitemap was last generated. |
| A 404 | Whether it is a designed page or a raw English error inside an Arabic site. |

Then operate the parts a screenshot cannot show: open the filters and apply one, open the area/city selector, open the contact or booking modal, walk a checkout until it asks for details and stop there, open the app-store badge to see if it links anywhere.

Say which pages did not open, in a line of their own, the way `rtech-competitive-reference` does. A page that blocked a bot is a fact about the study, not a gap to hide.

## 3. The model, before anything else

Four questions, in this order, answered before a single line about design:

1. **Who is allowed to list?** Read the register page and count the account types. Easy Deal offers three (عميل, وسيط, مطور) and no owner type at all, which decides everything after it.
2. **What does listing cost?** Exactly as published, with the currency and the period, and the page it came from.
3. **Where does the money actually come from?** Subscription with an ad quota, per-deal commission, lead sales, featured placement, a service, or a valuation play. Rentelly publishes a 2% host commission in the terms and nothing from the guest; Easy Deal publishes 30 free ads a month and a broker subscription behind the login. Two completely different businesses behind two similar-looking Arabic property sites.
4. **Who sits between whom?** Owner to tenant, broker to client, platform to both. Draw the line with names on it before writing anything else.

Then the question the whole study exists to answer:

> **Whose side is the platform on?**

R-TECH is on the owner's side and takes nothing from him: 0% commission, no listing fee, review before publishing, contact through R-TECH. A site that earns from brokers, or from selling the client's number, or from a listing subscription, is on the other side of that line, whatever its homepage says.

| Their shape | Whose side | What it means for R-TECH |
| --- | --- | --- |
| Owner-to-buyer marketplace | The owner, sometimes with a paid upgrade | The real comparison. Read their filters, unit page, verification and fees closely. |
| Broker lead exchange | The broker who buys the leads | Not a competitor, a different product. Their marketing is the trap: «زيرو عمولة» addressed to brokers sounds like ours and means the opposite. |
| Agency or portal subscription | The agent who pays to list | Not a competitor. Their fee disclosure is still worth reading. |
| Short-let / holiday marketplace | The host, on a per-booking cut | Adjacent, not competing. Their onboarding and mobile patterns are worth taking. |

Write the verdict in the first three lines of the study, before the evidence. He decides whether to keep reading on that line.

## 4. Only what was seen, on the page it was seen on

- **Every line carries its page.** A path, a section number, a store listing, an RDAP record. A sentence with no page is an opinion.
- **Published fees are quoted exactly.** Currency, percentage, which side pays, and any qualifier in their own words: «حاليًا، يدفع المضيفون عمولة بنسبة 2% على جميع الحجوزات التي تتم عبر المنصة» is a quote from a terms clause, with the clause number beside it.
- **Not published is written as not published.** Never infer a price from the shape of the funnel, a demo string in a bundle, a screenshot, or the app-store listing. If a number came from an internal app string, say it is an internal string and do not print it as a price. Easy Deal's plans sit behind the login: the honest line is "paid plans exist, no public price, so no price is quoted".
- **Their claim is not a fact.** Their counter, their terms and their store listing are evidence; their marketing sentence is a claim to test in section 6.
- **Date the study and list the URLs** at the end, so a later reader knows what has moved.
- **Domain and store facts are checkable.** Registration date and registrar from RDAP, app id, developer name, rating count, last release date from the store page. Rentelly's domain was registered in 2022 while the site reads as new; Easy Deal's site says founded 2025 on a domain from October 2024. Those two facts together are the study's most useful paragraph.

## 5. The vendor or owner journey, as far as it goes without an account

Walk their supply side and record it as a sequence, not a summary:

- The entry page and what it promises.
- The fields, counted. Which are required, which ask for a document, which ask for a national ID.
- What the button says («تقديم الطلب», «سجل دلوقتي مجاناً») and what the page promises after it: «أدخل بياناتك وسيتواصل معك فريقنا».
- Where it stops, and why: the OTP step, the ID upload, the login wall, the payment.
- What is behind the wall that a visitor cannot see: no dashboard, no price table, no preview of the listing form.

Then put it beside ours:

| Step | What they ask | What we ask (`rtech-owner-journey`) | What changes |
| --- | --- | --- | --- |
| Intake | One screen, name/email/phone, فرد or شركة, national ID front and back | WhatsApp message, then a call, papers collected during review | Whether the ID upload belongs at intake |

This table is where most of the "what to copy" items come from, and it is the only place where our flow is allowed to be judged against theirs.

## 6. Check their claims against their own site

Every promise on their site gets tested against their own pages, not against our opinion of them.

| Check | How |
| --- | --- |
| A stat against their own counter | «+5,000 عقار مميز» against the 940 their results page prints. |
| A "verified" promise against the listings | «كل عقار يتم مراجعة والتحقق منه» against a 13 EGP-a-night listing, an address-only title, hotel rooms filed as apartments. |
| An app badge against the link | «+50K تحميل نشط» and a 4.8 rating above store badges that are images with no href, and a store listing that turns out to be a white-label classifieds app from another vendor. |
| «أول / الأولى / الرائدة» | Nothing supports it, and he has been cautioned on this wording already (`rtech-copy-rules`). |
| Support hours against the support promise | «دعم 24/7» against Sunday–Thursday 9:00–18:00 on the contact page. |
| «مجاني» against the fee clause | Free to register is not free to sell; find the clause that charges. |
| Two numbers on one page | Two different phone numbers on one contact page is a template leftover, and it belongs in section 7. |
| A rule about a third party | A visa-on-arrival claim stated as fact with no source is a claim we could never make. |

Output of this section is one list, in his language: **the claims R-TECH could not make honestly**. That list is the most valuable half of the study, because it is the shortest path to what we can say that they cannot.

## 7. Built and maintained, or a template with sample data?

Three allowed answers, and the evidence for the one you pick:

1. **Built and maintained.**
2. **A bought template with a real product on top.** Easy Deal's answer: Metronic theme strings and demo route names in the bundle, and underneath them live listings with sequential references, working filters, broker profiles, an OTP wizard, subscription counters and a developer data-entry flow.
3. **A template with sample data.** Nothing moves, nothing is sequential, no one is named, the blog is dated 20 January.

| Evidence of build | Evidence of template |
| --- | --- |
| Counters that move between refreshes | Theme name and demo route strings in the bundle |
| Sequential reference numbers, publish dates | Placeholder phone numbers (+1 555…) |
| Real photos, a named person, a company logo | Machine-translated Arabic, an untranslated «Faiyum, Egypt» inside an Arabic filter |
| Live payment rails, an OTP flow | «#» footer links, an empty spec block, «الموقع غير متاح» |
| Weekly app releases on a real developer account | An English 404 inside an Arabic site |
| Sitemap generated today, RDAP dates that fit the story | Pixels and a chat widget on a site with no working login |

Do not stop at "template" and do not stop at "real". The useful call is which part is which, because the part they bought is the part they will not fix, and the part they built is the part worth studying.

## 8. The two lists, tied to our own model

End with both, always, and never a list item without a reason.

- **What R-TECH should copy.** The mechanic, who does it, and why it matters given zero commission from the owner and review before publishing. A mechanic we already have is not a copy item unless there is a specific thing to change about it.
- **What R-TECH should avoid.** The mechanic, where it was seen, and what it would cost us. Their positioning traps belong here: the same phrase pointing at the opposite audience is more dangerous than an obviously bad idea.

The reasoning has to name our own two facts at least once each (the owner pays nothing, and nothing publishes before a human reviews it), because those are the only two things that make an item a "copy" or an "avoid" rather than a taste note.

## 9. Screenshots at 390

Four, at 390: the home page, one listing, the vendor or owner form, and the page that carries the argument of the study. 1440 only if a desktop-only detail matters.

- Attach them to the delivery, one file per screen. Never one combined image.
- They stay out of the repo. The repo is public and their pages are their property.
- A screenshot is evidence for a line in the study, not decoration. If no line needs it, do not take it.

## 10. Screenshot to code

A different mode, for when the input is an image and the output is a rebuilt page rather than a study: his own mockup, a designer's frame, another site's screen he wants the structure of. It is the only mode in this file that ends in code, and it still follows the discipline above.

Read the image before writing a line of markup:

- **The width first.** 390 or 1440. If it is neither, ask, because a measurement without a scale is a guess. The scale factor is `390 / image width`, and every measurement is taken in image pixels then multiplied.
- **Measure in this order**: the content column and the gutters, the vertical rhythm (the gap that repeats), the type scale (cap height divided by 0.7 approximates the font size), the radii, the border weights, and the one accent colour. Write the numbers down as a list before touching the repo.
- **Then map, do not copy.** Each measured value goes to the nearest `DESIGN.md` token. A value with no token is flagged, not invented, and the flag goes in the report (`rtech-design-system`).
- **Then build** with `rtech-new-page`: tokens, the shared stylesheet, no inline style, no new component shape.

What is never done: pasting the image into the page, using it as a `background-image`, slicing it into pieces, or tracing it. A screenshot of another site's page is their property and does not enter the repo (section 9). A screenshot of his own mockup is his, and it still stays out of the repo, because the repo is public and a mockup can carry a phone number or a client's name.

Two limits: a photo of a screen taken at an angle is not measurable, so ask for a straight export instead of correcting the perspective and guessing; and say what could not be read, which is usually a font that is not identifiable, a colour under a gradient, and any state the screenshot does not show.

## The fixed skeleton

Every study comes back in this order, with these headings. Two studies in the same shape are comparable; two studies in different shapes are two essays.

```
[Site] ([domain]). Read in a live browser, desktop 1440 and iPhone 390.
Pages: [list]. Nothing submitted, no account created, no number called.
Date: [date].

VERDICT (three lines, before anything else)
Competes / adjacent / not a competitor, and the one fact that decides it.

ONE LINE
What it is, in one sentence, with who sits between whom.

WHO IT IS FOR
Demand side, supply side. Their own words for each.

THE MODEL
Who can list: [account types seen on the register page].
Cost to list: [exact published figure + page], or NOT PUBLISHED.
Where the money comes from: [subscription / commission / leads / services], with the page.
Who sits between whom: [the line, with names on it].
Domain and store facts: [RDAP dates, operator name, app id and developer].

THE VENDOR / OWNER JOURNEY
The sequence, the fields, the documents, the button, the promise after it.
Where it stops, and why.
Their flow beside ours.

WHAT A VISITOR SEES
Search, filters, prices visible or gated, the listing page, the contact path, what is empty,
what is behind a login.

CLAIMS I WOULD NOT MAKE HONESTLY
One line per claim: the quote, the page, what contradicts it on their own site.

BUILT OR TEMPLATE
The call, then the evidence for each side.

WHAT R-TECH SHOULD COPY
Numbered. Mechanic, who does it, why it matters to us.

WHAT R-TECH SHOULD AVOID
Numbered. Mechanic, where it was seen, what it costs us.

WORTH KNOWING
One or two facts that do not fit the headings and change how he should read the rest.

SOURCES
Every URL opened, and the RDAP / store records used.
```

## Worked example of the two hardest fields

**"Where the money comes from", Easy Deal, done right:** the FAQ says listing is free, the broker page says 30 free ads a month and «زيرو عمولة», and no public price exists. Then the app's own interface strings describe a Packages screen and an ad counter that resets 30 days from the subscription date. The honest sentence is: free to list, a broker subscription with an ad quota behind the login, and **no price quoted**, because none was published.

**"Whose side", Rentelly, done right:** hosts pay 2% per booking, guests pay nothing visible at checkout, the platform holds the money and pays the host three days after check-in, and the listing prints the host's own mobile number with a warning that direct deals are not covered. So: on the host's side, but the demand side is the product, and their own warning shows how fast a marketplace loses the deal it just created.

## Before you send

- The verdict is in the first three lines, and it is one of the three allowed answers.
- Every fee is either exact with its page, or written as not published.
- No account was created, no form submitted, no number called, and the study says so.
- Where the study stopped is stated, with the reason.
- Both lists exist, and every item names its reason against our model.
- The claims list is in his language, quoted from their pages.
- Four screenshots at 390, attached, one per screen.
- The date and the URL list are at the end.

## Before you change this file

Read `rtech-competitive-reference` (what the category has already taught us, so a new study does not repeat it), `rtech-commercial-model` (our fees, which every "copy" item is judged against), `rtech-copy-rules` (what we may claim), `rtech-owner-journey` (our vendor flow, the comparison in section 5), and `rtech-product` (what we have actually built, so "copy" does not mean "copy what we already have").

When a study produces a mechanic we adopt or refuse, write it into `rtech-competitive-reference` with the date and the page, and leave this file as the method.
