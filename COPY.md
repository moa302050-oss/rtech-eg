---
name: R-TECH copy
version: 11
updated: 2026-12-22
status: shipped
source_of_truth: /demo (live) + rtech-copy-rules + rtech-taste
language: ar-EG
direction: rtl
voice:
  register: Egyptian عامية, spoken not formal
  length: two to five words per heading, one idea per sentence
  pairing: Arabic first, English label underneath, never one without the other
  tone: polite, direct, no adjectives doing the work of a fact
  never: hype, guarantees, competitor names, the seller's pain, process narration
prices:
  rule: always visible, never behind a login or a call
fees:
  owner: "0% — على المالك"
  resale_buyer: "1% — بعد ما الصفقة تخلص"
  tenant: "نص شهر — بعد التعاقد"
  collection: never up front
claims:
  review_process: never promised in marketing copy
  support_hours: never claimed
  "first platform": never
---

# R-TECH — the voice

The copy has been corrected as often as the design, so it gets the same treatment: rules, each one traceable to something Mohamed actually said, and a table of what he rejected. Everything here comes from the `rtech-copy-rules` and `rtech-taste` skills, from the live build in `/demo`, and from the corrections recorded in memory. Where this file and the build disagree, the build wins and this file is the bug.

## 1. The rules

1. **Egyptian عامية, short, classy.** Spoken Arabic, not فصحى, not "فلاحي". Two to five words per heading, one idea per sentence. *Source: his correction, 2 Dec 2026 — "فلاحي" wording rejected; short and classy, with «شياكة» and «فخامة».*
2. **Arabic with English beside it, always.** Arabic first, English label underneath (`.en`, uppercase, letter-spaced, `ltr`). The mix is deliberate — some Egyptian readers read English. Never remove either side. *Source: his design note, 2 Dec 2026.*
3. **Polite, never dismissive.** «بنوصلك بالمالك» — not «بتحطك مع المالك». He called the second one rude: «ايه قلة الأدب دي… يا ريت تنتقي ألفاظك». *Source: 11 Dec 2026, 17:16.*
4. **Zero commission is always "من المالك" and never stands alone.** The owner pays nothing; the buyer pays 1% after the deal closes; the tenant pays half a month after the contract. If a sentence says "بدون عمولة" without saying **من المالك**, a client reads it as *he* pays nothing — and then the fee screen tells him otherwise. He rejected exactly that on 12 Dec 2026: «ده مش منطق». *Source: 12 Dec 2026, 22:09; and the Easy Deal read on 13 Dec — always pair "zero commission" with "من المالك".*
5. **The price is always visible.** On the card, in the unit, in the share preview, in the WhatsApp message. No «اتصل لمعرفة السعر», no price behind a login, no price after an enquiry. A missing price is a bug, not a tactic. *Source: his "تمام", 12 Dec 2026, 22:40.*
6. **No claim the product cannot keep.** No «أول منصة» (he was warned it cannot be proven), no 24/7 support, no «مضمون», «معتمد», «أفضل», «رقم ١», «حصري», no countdown or scarcity. *Source: 11 Dec 2026 caution on "أول منصة"; `rtech-copy-rules` banned list. The 24/7 point comes from the brief for this file, not from a recorded correction — kept because nothing in the repo supports a support-hours claim.*
7. **Never promise the review or the verification.** The ownership review is internal (papers, a call). Marketing copy does not offer it as a feature, a guarantee, or a government check. *Source: his instruction, 7 Dec 2026.*
8. **Never exploit the seller's pain, and never name a competitor.** No "we save you from the brokers", no «فرصة لا تعوض» aimed at someone in trouble. No competitor's name in any R-TECH material, ever. *Source: 11 Dec 2026 — «ما بنستغلش وجع الناس ونعمل لهم الفخ ده», and the name must not appear.*
9. **Specific beats empty.** «فيلا مستقلة 450م² بالتجمع الأول» — not «فيلا مميزة». A number he did not give is banned, however plausible. *Source: `rtech-taste` §6; the sample units are labelled sample and stay labelled.*
10. **A button is a verb and what happens next.** «ابعت الطلب على واتساب», «كلّمنا على واتساب», «شوف الوحدات». Not «اعرف أكتر», not «اضغط هنا». *Source: `rtech-taste` §6.*
11. **Say it once, plainly.** No contrast frames («مش بس… كمان»), no virtue words («بصراحة»، «بنشتغل بضمير»), no process narration («هنا هتلاقي»، «زي ما شرحنا فوق»), no figure strip of three numbers over one-word labels, no dry sign-off in the footer. *Source: `rtech-taste` §6.*
12. **Anything not real is labelled in place, in Arabic.** The demo says it is a demo; a receipt says «ده استلام، مش نشر»; a limit is written where the limit is. The footer line ships exactly as: «الوحدات دي من إعلانات السوق، مش عروض من ريتيك.» *Source: `rtech-copy-rules`; his praise for honest labels.*
13. **Contact is WhatsApp, with the unit code.** `wa.me/201092694195`, prefilled «أستفسر عن الوحدة RT-101». Forms do not "submit" — they open WhatsApp, and the button says so. The owner's number is never written. *Source: `rtech-copy-rules`; the shipped consent gate.*

## 2. Rejected → write this instead

| He rejected | Write instead | Why |
| --- | --- | --- |
| «بتحطك مع المالك» | «بنوصلك بالمالك» | Called it rude: «ايه قلة الأدب دي» (11 Dec) |
| «بدون عمولة» standing alone | «بدون عمولة على المالك» | Reads as the client paying nothing, then the fee screen says otherwise (12 Dec) |
| «جاهز للاستلام من صاحبها بدون عمولة» + a fee to the client | «زيرو عمولة من المالك» + the fee stated separately | «ده مش منطق» (12 Dec) |
| «فيلا مميزة» / «عقار فاخر» | «فيلا مستقلة 450م² بالتجمع الأول» | Specific over empty |
| «اتصل لمعرفة السعر» / «السعر عند الطلب» | The price, on the card | His rule, 12 Dec |
| «أول منصة في مصر» | Drop it, or state the zero-commission fact alone | Cannot be proven |
| «متاح ٢٤/٧» / «دعم على مدار الساعة» | The real hours, or nothing | Cannot be kept |
| «بنراجع ملكية كل وحدة قبل النشر» as a promise in marketing | The review described as a process, never as a guarantee | He asked for it to stay out of marketing (7 Dec) |
| «مضمون» / «معتمد» / «رقم ١» / «حصري» | The fact itself | Banned list |
| «وحدات جاهزة. أسعار واضحة.» (two-fragment heading) | One clear heading, once | Template tell |
| «مش بس منصة… كمان بقالنا…» | State the fact alone | Contrast frame |
| «عشان ننقذك من السماسرة» | Nothing about them at all | Never exploit pain, never name a competitor |
| «هنا هتلاقي كل اللي بتدور عليه» | The units themselves | Process narration |

## 3. The fee wording, exactly as it ships

| Case | The line on the page |
| --- | --- |
| Owner | «على المالك **0%**» |
| Resale buyer | «على المشتري **1%** بعد ما الصفقة تخلص» |
| Tenant | «على المستأجر **نص شهر** بعد التعاقد» |
| Collection | «مفيش دفع على الموقع» — everything is collected after the deal, never before |

The same three figures read identically in the hero strip, the consent gate, the policies page and the footer. One fact, one wording.

## 4. Where the copy lives

- **Headlines**: a thing, not a mood — «الوحدات»، «الرسوم»، «المناطق»، «إزاي بتتنشر». The English kicker above it (`BROWSE`, `SIMILAR`, `OWNER`) is part of the lockup, not a decoration.
- **Cards**: type + area + price, and the honest label. No slogan, no badge beyond the deal type (بيع / إيجار).
- **Buttons**: the verb and the consequence. «كلّمنا على واتساب» tells him the app opens; «تفاصيل» tells him where he goes.
- **Forms**: ask only what the reviewer needs, and say why in one short line. The submit says «ابعت الطلب على واتساب», and the receipt says «ده استلام، مش نشر».
- **WhatsApp messages**: the unit code, the fee acknowledgement, and nothing that reads like a sales pitch. The prefilled text is part of the product's copy and gets the same rules.
- **Error and empty states**: say what happened and the next step — «مفيش وحدات في المقارنة» + «افتح أي وحدة واضغط علامة المقارنة».

## 5. The one-line check

Before a page ships, read every line aloud as if you were the client paying 1%:

> **Is the price there, is the fee paired with "من المالك", and is every claim something we can do today?**

If any answer is no, the page is not done.

## Appendix — where the skill and the build disagree

Two places where the older skill text and the shipped build disagree. The build wins; this file records what the build does.

1. **Fee wording.** `rtech-copy-rules` carries فصحى phrasing — «تُحصّل مرة واحدة بعد إتمام التعاقد بنجاح». The page does not use it: it says «بعد ما الصفقة تخلص» and «بعد التعاقد». He has flagged فصحى words of that shape before, so the build's wording is the one in §3.
2. **The sample-data line.** The skill quotes «الوحدات المعروضة في هذا النموذج بيانات تجريبية وليست عروضاً حقيقية.» The footer actually ships «الوحدات دي من إعلانات السوق، مش عروض من ريتيك.» — shorter, عامية, and it says the same thing. The build's line is the one to keep.
