---
name: rtech-copy-rules
description: R-TECH wording rules: Egyptian Arabic voice, banned phrases, claims the product cannot support yet, ownership-review and fee wording that must match the shipped page. Use whenever writing, editing or reviewing any text on the site.
---

# R-TECH copy rules

## Voice

Egyptian Arabic (masri), spoken not formal. Short. Classy. Two to five words per heading. No superlatives, no "فلاحي" wording, no marketing padding.

Every label carries English beside the Arabic — the owner wants the mix on purpose, because some Egyptian users read English. Format: Arabic first, English underneath in `.en` (`direction:ltr`, uppercase, letter-spaced). Never remove the English line, never remove the Arabic.

## The one hard rule

No claim may appear that the product cannot do today. Today the site is a static preview: no backend, no accounts, no real listings, no AI matching, no payment, no search that reaches a database.

So every capability sentence is either true on the page as it stands, or visibly marked with the wording already shipped:

- «دي واجهة تجريبية» — on the description-search block.
- «بيانات تجريبية» / «بيانات تجريبية لحد ما المالك يوثّق الوحدة» — on any unit or price.
- «نسخة تجريبية» — in the description-search badge «بحث بالوصف (نسخة تجريبية)».
- «مفيش حساب ولا سيرفر لسه» — on the likes/saves note.

When you add a feature-shaped block, add its own label in the same voice. Do not remove an existing label because it "looks like a caveat".

## Banned phrases

- Any promise of AI matching. «ذكاء اصطناعي» may appear only inside the sentence that says there is no AI engine running: «مفيش محرك ذكاء اصطناعي شغال وراها».
- «ضمان» / «مضمون» in any form — guarantee.
- «أول منصة» / «الأولى في مصر» unless the exact sentence is tied to zero commission on the owner and nothing else. If in doubt, drop it.
- «موثّق» as a badge on a unit. Units are «قيد المراجعة» until the review is complete.
- «معتمد», «أفضل», «رقم ١», «حصري», «فرصة لا تعوض», countdown or scarcity language.
- «اتصل لمعرفة السعر»، «السعر عند الطلب»، or any wording that withholds a price until a call, a login or an enquiry.
- Any claim of government or legal verification, escrow, insurance, or "safe payment".

## Ownership review — describe it the way the page does

Approved sentences, use these or a shorter form of them, nothing stronger:

- «كل وحدة بتتراجع ملكيتها قبل ما تتنشر»
- «كل وحدة بتتراجع قبل النشر»
- «الوحدة ما تتنشرش قبل مراجعة البيانات والتحقق من صفة مقدم الطلب وملكيته أو تفويضه القانوني»

The review is internal (documents, ownership, a call with the client). Never describe it as a government check, a licence, or a guarantee of title.

## Fees — exact wording

- «0%» — «عمولة المالك» — «لا عمولة ولا رسوم نشر على المالك.»
- «1%» — «مشتري إعادة البيع» — «من قيمة البيع، مرة واحدة بعد إتمام الصفقة بنجاح.»
- «½ شهر» — «على المستأجر» — «عمولة تعادل نصف شهر إيجار، تُحصّل مرة واحدة بعد إتمام التعاقد.»
- The closing line stays: «كل الرسوم بتتحصّل بعد إتمام التعاقد بس، ومفيش أي دفع قبله.»

Never write a fee as payable up front, at viewing, at booking, or "for contact details". The fee figures must match the terms page (`v2/terms.html`, the only one in the repo) word for word in meaning.

## The price is always visible (his decision, 12 December 2026)

Every unit shows its price: the total for a sale, the monthly figure for a rent. On the card, in the unit view, in the share preview, in the WhatsApp message if the code is quoted.

- No "call for price", no "price on request", no price behind a login, no price that appears only after an enquiry.
- A missing price is a bug, not a tactic. If the owner has not given one, the unit is not published.
- The same rule for rent, including commercial and hotel units.
- Never a "starting from", never a range invented from the sample set (`rtech-data-rules`).

This is the opposite of the market's default, where a price is the reward for registering. It is one of the few things a visitor can check in the first second, so it has to be true on every unit.

## Contact

WhatsApp is the only contact path: `wa.me/201092694195`, with the unit code in the prefilled message (`أستفسر عن الوحدة RT-101`). Forms never "submit" — they open WhatsApp with a ready message. Write form buttons that say so: «ابعت الطلب على واتساب».

## Sample data label

The footer sentence is mandatory and stays exactly: «الوحدات المعروضة في هذا النموذج بيانات تجريبية وليست عروضاً حقيقية.»

Never let a sample price read as an offer, never derive a "market average" claim from the sample units, and never publish a real owner's price without their written confirmation.
