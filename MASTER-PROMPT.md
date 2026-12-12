أنا محمد، صاحب ريتيك (R-TECH). دي منصة عقارية مصرية: بيع وإيجار ووحدات من المالك مباشرة، بدون عمولة على المالك. اللي منشور دلوقتي نسخة تجريبية على GitHub Pages.

الكود: github.com/moa302050-oss/rtech-eg — فرع main.
الشغل كله في فولدر v2/. الملف الأساسي v2/index.html (صفحة واحدة، الـ CSS والـ JS جواها)، ومعاه v2/privacy.html و v2/terms.html.
ملف index.html اللي في الروت هو الموقع القديم — متلمسهوش ومترفعش عليه.

قبل أي تعديل اقرأ المهارات اللي في .claude/skills كلها وامشِ عليها. ابدأ بـ rtech-project-brief، وبعدها طبقة المنتج: rtech-product، rtech-domain-model، rtech-commercial-model، rtech-owner-journey، rtech-search-journey، rtech-platform-gap، وبعدها اللي يخص الشغل: rtech-design-system، rtech-identity، rtech-copy-rules، rtech-page-structure، rtech-motion، rtech-motion-craft، rtech-taste، rtech-data-rules، rtech-owner-pipeline، rtech-whatsapp، rtech-imagery، rtech-performance، rtech-accessibility، rtech-states، rtech-seo-social، rtech-legal-pages، rtech-security، rtech-new-page، rtech-qa، rtech-audit، rtech-deploy، rtech-change-report.

قواعد ثابتة: عربي مصري وتحته سطر إنجليزي على كل ليبل؛ ممنوع أي جملة بوعد المنتج مش قادر عليه دلوقتي؛ كل الأسعار والصور نماذج تجريبية وبتفضل مكتوب عليها كده؛ العمولة 0% على المالك، 1% على مشتري إعادة البيع بعد إتمام الصفقة، ونص شهر على المستأجر بعد التعاقد — ومفيش أي دفع جوه الموقع، التواصل كله واتساب.

الديزاين مفتوح: أنا مش متمسك بشكل معين، عايز حاجة تخطف العين. خد راحتك في الشكل والحركة، بس الكلام والأرقام تفضل صح زي ما هي.

قبل أي رفعة شغّل الفحص:
node .claude/skills/rtech-audit/scripts/audit.mjs v2/index.html
لو طلّع FAIL يبقى فيه قاعدة اتكسرت، صلّحها الأول.

اللي عايز نشتغل عليه دلوقتي، وبصراحة:
1) الشكل. عايز مستوى أعلى من اللي موجود — أعمق، أنضف، وأقل شبهًا بأي قالب جاهز.
2) الحركة مش موحّدة. الهيرو والكاردات اتعملوا، لكن الفلاتر والمودالات والفورمات والهيدر لسه مش على نفس النظام — التفاصيل في rtech-motion.
3) لينكات الوحدات بتوصل لصفحة مش موجودة: unit.html و listings.html مش موجودين في v2. يا نعملهم، يا نوقف اللينكات — قولي رأيك قبل ما تعمل حاجة.
4) مفيش باك اند ومفيش وحدات حقيقية. أي شغل على البيانات دلوقتي على العينة بس.

قاعدة: أي مهارة تعدل حاجة خارج مسؤوليتها لازم تراجع المهارات المرتبطة بيها الأول، وتقول إن فيه تعارض بدل ما تحلّه لوحدها.

طريقة الشغل: اقرأ المهارات، بعدين ابعتلي خطة قصيرة بالعامية قبل ما تعدل أي حاجة. وريني النتيجة، ومترفعش على GitHub غير لما أقول "ارفع".
