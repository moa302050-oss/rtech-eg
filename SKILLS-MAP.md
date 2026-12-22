# خريطة الـ50 مهارة

الكارت اللي بعته (aiagently، "50 Claude Skills Every Real Estate Business Needs") مكتوب لمكتب عقاري أمريكي فيه عشرين وكيل. إحنا مش كده: إحنا باني واحد بيبني منصة، فمعظم الخمسين مش شغلنا. الملف ده بيوضّح كل واحدة راحت فين.

المهارات عندنا كانت **36** قبل الملف ده. بقوا **39** بعد ما ضفنا تلاتة بس، وكل واحدة منهم بتغيّر اللي الوكيل بيطلعه فعلًا.

## الجداد (٣)

| المهارة | بتغيّر إيه |
| --- | --- |
| `rtech-listing-copy` | بتكتب وصف الوحدة من حقولها بس، بأربع أجزاء ثابتة، وبترفض أي رقم أو صفة المالك مدّهاش |
| `rtech-whatsapp-reply` | بترد على استفسار واتساب عن كود وحدة: السعر كامل، الرسوم مقرونة بـ«من المالك»، خطوة واحدة، وممنوع رقم المالك أو أي ضغط |
| `rtech-deal-checklist` | من النشر لحد إغلاق الصفقة: ٨ خطوات، مين بيعملها، حالة الوحدة في كل خطوة، وطلب الترشيح بعد الإغلاق |

وفيه حاجة واحدة دخلت **جوه مهارة موجودة** مش مهارة جديدة: بوابة الصور قبل النشر (٦ بنود) بقت قسم في `rtech-imagery`.

## الخمسين، واحدة واحدة

| # | الاسم في الكارت | الحكم | فين راح / ليه لأ |
| --- | --- | --- | --- |
| 1 | Lead Follow-Up | مغطى | `rtech-whatsapp-reply` + خطوة ١–٢ في `rtech-deal-checklist` |
| 2 | Property Viewing Follow-Up | مغطى | خطوة ٣ في `rtech-deal-checklist` |
| 3 | Sphere Activation | مش لمحمد | تفعيل دواير المعارف شغل وكيل بيلف على معارفه، مش منصة |
| 4 | Listing Presentation Builder | مغطى | `rtech-listing-copy` + صفحة الوحدة في `DESIGN.md` |
| 5 | Property Marketing Plan | مش لمحمد | خطة تسويق لكل وحدة لمكتب كبير؛ عنده وحدة واحدة تتنشر |
| 6 | Real Estate CRM Setup | مغطى | مش مهارة — قرار في `TOOLS.md` (Chatwoot) |
| 7 | Realtor Website Builder | مغطى | الموقع نفسه + `rtech-new-page` |
| 8 | WhatsApp Real Estate | مغطى | `rtech-whatsapp` (الرابط) + `rtech-whatsapp-reply` (الرد) |
| 9 | Open House Planner | مش لمحمد | الـopen house سوق أمريكي؛ المعاينة عندنا فردية بموعد |
| 10 | Client Onboarding | مغطى | خطوات ٢–٣ في `rtech-deal-checklist` |
| 11 | Prospecting Research | مش لمحمد | تنقيب عن عملاء شغل وكيل؛ هو بيجيب الملاك بالمنصة |
| 12 | DealMachine | مش لمحمد | أداة أمريكية مدفوعة لكشف الملاك |
| 13 | Cold Call Coach | مش لمحمد | مفيش كولد كولنج؛ القناة واتساب |
| 14 | Lead Magnet Builder | مش لمحمد | محتاج حملات مدفوعة وجمهور قبل ما يبقى عنده مخزون |
| 15 | Community Group Builder | مش لمحمد | جروبات فيسبوك تسويق، وده بيوصل لكسبام — ممنوع |
| 16 | Real Estate SEO | مغطى | `rtech-seo-social` |
| 17 | Neighborhood Guide Opportunity | مش لمحمد | محتوى SEO طويل المدى قبل المنتج نفسه |
| 18 | Agent Reputation Benchmark | مش لمحمد | تقييم سمعة وكيل على بورصات أمريكية |
| 19 | Zillow Real Estate | مش لمحمد | منصة أمريكية، مش سوقنا |
| 20 | Market Report Generator | مرفوض | تقرير سوق محتاج داتا صفقات حقيقية؛ اللي عندنا ١٥٧ وحدة sample — وده ممنوع في `rtech-data-rules` |
| 21 | Realtor Market Research | مرفوض | نفس السبب |
| 22 | Property Comparables Matrix | مغطى | صفحة المقارنة في الديمو + `rtech-data-rules` |
| 23 | CMA Generator | مرفوض | تقييم سعر يحتاج صفقات مقفولة؛ أي رقم نطلعه هيبقى مخترع |
| 24 | Scope of Work Generator | مش لمحمد | خدمة التشطيب بالتقسيط فكرة موجودة، بس مفيش مقاولين ولا أسعار |
| 25 | Price Reduction Decision | مرفوض | قرار السعر للمالك، إحنا منقررش مكانه |
| 26 | Property Listing From Documents | مغطى جزئيًا | `rtech-owner-pipeline`: البيانات بتتأكد من مستندات المالك في المراجعة |
| 27 | Listing Description | مغطى | `rtech-listing-copy` (جديد) |
| 28 | Real Estate Marketing | مش لمحمد | تسويق عام لمكتب، مش منتج |
| 29 | Real Estate Content Production | مش لمحمد | إنتاج محتوى سوشيال مستمر |
| 30 | Fair Housing Overlay | مرفوض | قانون أمريكي (Fair Housing)؛ قواعدنا في `COPY.md` مصرية |
| 31 | Listing Photo Grader | مغطى | بوابة الصور الجديدة في `rtech-imagery` |
| 32 | Real Estate Editor | مرفوض | تحرير صور عقارية بيخالف قاعدة «صور حقيقية للوحدة» |
| 33 | CutAgent Real Estate Reel | مش لمحمد | ريلز سوشيال، مش صفحة منتج |
| 34 | Listing to Reel | مش لمحمد | نفس السبب؛ ولو احتاج فيديو، Cap أو `muapi` بيغطيوه |
| 35 | Real Estate Slideshow Maker | مش لمحمد | عرض شرائح لمكتب بيعرض على عميل |
| 36 | Property Matching Engine | مغطى | جدول `search_requests` + فلوهات n8n في `backend/n8n` |
| 37 | Real Estate Compare | مغطى | `compare.html` + `rtech-product` |
| 38 | Redfin Real Estate | مش لمحمد | منصة أمريكية |
| 39 | Deal Negotiation Strategist | مرفوض | التفاوض بيتعمل من الفريق والمالك؛ مفيش أرقام نديها لوكيل |
| 40 | Transaction Timeline Manager | مغطى | `rtech-deal-checklist` (جديد) |
| 41 | Transaction Checklist | مغطى | نفس المهارة |
| 42 | Compliance Audit | مغطى | `rtech-audit` + `rtech-legal-pages` |
| 43 | Relocation Welcome Package | مش لمحمد | سوق نقل سكني، مش سوقنا |
| 44 | Closing Experience Designer | مرفوض | تجربة إغلاق أمريكية (escrow)؛ إحنا منلمسش الفلوس خالص |
| 45 | Post-Sale Referral Engine | مغطى | قسم «بعد ما تقفل» في `rtech-deal-checklist` — رسالة واحدة، مفيش نظام نقاط |
| 46 | Property Screener | مغطى | `rtech-data-rules` + بوابة الصور |
| 47 | Investment Property Underwriter | مرفوض | حاسبة عائد تحتاج إيجارات حقيقية ومصروفات صيانة — مفيش داتا |
| 48 | Fix and Flip Analyzer | مرفوض | نفس السبب + مفيش مقاولين ولا تكاليف تنفيذ |
| 49 | Commercial Real Estate Analyst | مرفوض | تحليل تجاري محتاج داتا صفقات وإيجارات تجارية مش موجودة |
| 50 | Property Report PDF Generator | مش لمحمد | عنده صفحة وحدة قابلة للمشاركة؛ تقرير PDF للعميل شغل وكيل |

## الخلاصة بالأرقام

- **مغطى بالفعل أو بمهارة جديدة: ٢٠**
- **مش لمحمد (سوق تاني أو شغل وكيل مش باني منصة): ١٧**
- **مرفوض لأننا مش هنقدر نعمله بصدق (داتا مش موجودة، قانون تاني، فلوس): ١٣**

## قاعدة الإضافة

أي مهارة جديدة لازم تغيّر اللي الوكيل بيطلعه. لو كانت هتبقى تلات سطور جوه مهارة موجودة، بتتحط هناك — عشان كده الصور دخلت `rtech-imagery` والترشيح دخل `rtech-deal-checklist`، ومحدش فيهم بقى مهارة لوحده.
