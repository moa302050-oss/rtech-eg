/* R-TECH v13 — AR/EN. One dictionary, applied to the rendered DOM.
   Arabic is the source of truth: every element keeps its Arabic text and the
   English is swapped in on top, so switching back is lossless. */
(function () {
  var KEY = 'rtech.lang';
  var stored = null;
  var forced = null;
  try { forced = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  if (forced === 'ar' || forced === 'en') { try { localStorage.setItem(KEY, forced); } catch (e) {} stored = forced; }
  else { try { stored = localStorage.getItem(KEY); } catch (e) {} }
  /* Arabic first: the site opens in Arabic unless the visitor picked English before.
     The EN switch is in the top bar on every screen. */
  var lang = (stored === 'ar' || stored === 'en') ? stored : 'ar';

  /* Arabic text -> English. Keys are matched against a whole trimmed text node. */
  var D = {
    /* shell */
    'الرئيسية': 'Home',
    'محفوظات': 'Saved',
    'المحفوظات': 'Saved',
    'حسابي': 'My Account',
    'التنبيهات': 'Notifications',
    'تنبيهات': 'Alerts',
    'بحث صوتي': 'Voice search',
    'التنقل': 'Navigation',
    'أقسام': 'Sections',
    'رجوع': 'Back',
    'إغلاق': 'Close',
    'عرض الكل': 'See all',
    'الكل': 'All',
    'أضف عقارك': 'Add listing',
    'الوحدات': 'Units',
    'إيجار': 'Rent',
    'بيع': 'Buy',
    'استثمار': 'Invest',
    'فلاتر': 'Filters',
    'الفلاتر': 'Filters',
    'المساعد': 'Assistant',
    'بحث': 'Search',
    'لوحتي': 'My dashboard',
    'وحداتي': 'My units',
    'تحليلات': 'Analytics',
    'رسائل': 'Messages',
    'الإعدادات': 'Settings',
    'إعدادات': 'Settings',
    'المساعدة والدعم': 'Help & support',
    'عن ريتيك': 'About R-TECH',
    'قارن وحدتين': 'Compare two units',
    'أهلاً محمد': 'Hello Mohamed',
    'محمد أحمد': 'Mohamed Ahmed',
    'نظرة سريعة على وحداتك': 'A quick look at your units',
    'الأرقام دي عرض للشكل، مش إحصاء حقيقي.': 'These figures are placeholder, not real statistics.',
    'مفيش بحثات محفوظة. أي بحث بتعمله على الخريطة تقدر تحفظه هنا.': 'No saved searches yet. Any search you run on the map can be saved here.',
    'وحداتي · ريتيك': 'My units · R-TECH',

    /* home */
    'عقارات مختارة لك': 'Picked for you',
    'ابحث بالمنطقة أو المشروع': 'Search by area or project',
    'نوع التعامل': 'Deal type',
    'سكني': 'Residential',
    'تجاري': 'Commercial',
    'إداري': 'Administrative',
    'طبي': 'Medical',
    'فندقي': 'Hotel',
    'ساحلي': 'Coastal',
    'صناعي': 'Industrial',
    'أراضي': 'Land',
    'للإيجار': 'For Rent',
    'للبيع': 'For Sale',

    /* map */
    'كل المناطق': 'All areas',
    'ابحث في المنطقة': 'Search in the area',
    'خريطة مناطق ريتيك': 'R-TECH areas map',
    'السعر': 'Price',
    'الغرف': 'Beds',
    'العاصمة الإدارية': 'New Capital',
    'مستقبل سيتي': 'Mostakbal City',
    'القاهرة الجديدة': 'New Cairo',
    'الشيخ زايد': 'Sheikh Zayed',
    '6 أكتوبر': '6th of October',
    'الساحل الشمالي': 'North Coast',
    'الساحل': 'North Coast',
    'العين السخنة': 'Ain Sokhna',
    'العبور': 'El Obour',
    'الشروق': 'El Shorouk',

    /* filters */
    'المنطقة': 'Area',
    'النوع': 'Type',
    'نوع العقار': 'Property type',
    'السعر من': 'Min price',
    'السعر لحد': 'Max price',
    'أي سعر': 'Any price',
    'أي عدد': 'Any',
    '3 مليون': 'EGP 3M',
    '6 مليون': 'EGP 6M',
    '10 مليون': 'EGP 10M',
    '20 مليون': 'EGP 20M',
    'طبّق الفلاتر': 'Apply filters',

    /* unit */
    'عن الوحدة': 'About the unit',
    'وحدات قريبة': 'Nearby units',
    'التواصل من خلال فريق R-TECH': 'Contact through the R-TECH team',
    'مفيش تواصل مباشر مع المالك · No direct owner contact': 'No direct owner contact',
    'غرف · Beds': 'Beds',
    'حمام · Baths': 'Baths',
    'المساحة · Area': 'Area',
    'للتواصل': 'Contact',
    '· مفيش دفع على الموقع': '· no payment on the site',
    'الرسوم:': 'Fees:',
    'مفروشة': 'Furnished',
    'غير مفروشة': 'Unfurnished',
    'الوحدات دي من إعلانات السوق، مش عروض من ريتيك.': 'These units come from market listings, not R-TECH offers.',
    'أوافق إن ريتيك تتواصل معايا على واتساب بخصوص الوحدة دي.': 'I agree R-TECH contacts me on WhatsApp about this unit.',
    'أوافق إن ريتيك تتواصل معايا على واتساب لتأكيد المعاينة.': 'I agree R-TECH contacts me on WhatsApp to confirm the viewing.',
    'أوافق إن فريق ريتيك يراجع البيانات ويتواصل معايا على واتساب.': 'I agree R-TECH reviews the details and contacts me on WhatsApp.',
    'لازم توافق على التواصل على واتساب الأول.': 'Tick the consent box first.',
    'لازم توافق على التواصل على واتساب قبل الإرسال.': 'Tick the consent box before sending.',

    /* add */
    'نوع الإعلان': 'Listing type',
    'ارفع صور الوحدة': 'Upload unit photos',
    'اسحب الصور أو اختار من الجهاز': 'Drag photos here or choose from your device',
    'إرسال الطلب': 'Send request',
    'اختار النوع': 'Choose a type',
    'منشور': 'Published',
    'قيد المراجعة': 'In review',
    'مسودة': 'Draft',
    'ده استلام، مش نشر. بنراجع البيانات وبنكلمك على واتساب.': 'This is a submission, not a listing. We review the details and message you on WhatsApp.',
    'ده استلام، مش نشر. بنراجع البيانات وبنتكلم معاك على واتساب في الآخر.': 'This is a submission, not a listing. We review the details and message you on WhatsApp.',

    /* assistant */
    'اكتب سؤالك…': 'Type your question…',
    'ابعت': 'Send',
    'رسالتك': 'Your message',
    'مساعد ريتيك': 'R-TECH assistant',
    'إيه الأسعار في التجمع؟': 'What are prices in New Cairo?',
    'مساء الخير. أنا مساعد ريتيك. أقدر أدور لك على وحدة، أقولك الأسعار في منطقة، أو أوصلك بفريق R-TECH.': 'Good evening. I am the R-TECH assistant. I can find you a unit, quote prices in an area, or put you in touch with the R-TECH team.',
    'عايز شقة 3 غرف في القاهرة الجديدة لحد 7 مليون': 'I want a 3-bedroom apartment in New Cairo up to 7M',
    'تحب أفلتر أكتر؟ السعر، المساحة، أو الاستلام؟': 'Want to narrow it down? Price, size, or delivery date?',
    'ده عرض للشكل في الديمو. المساعد الحقيقي لسه مش متوصل — بنجهزه على نفس البيانات.': 'This is a demo of the look. The real assistant is not connected yet — we are building it on the same data.',

    /* titles */
    'ريتيك · وحدات استلام فوري للبيع والايجار': 'R-TECH · Move-in ready units for sale & rent',
    'الخريطة · ريتيك': 'Map · R-TECH',
    'الفلاتر · ريتيك': 'Filters · R-TECH',
    'المحفوظات · ريتيك': 'Saved · R-TECH',
    'حسابي · ريتيك': 'My Account · R-TECH',
    'أضف عقارك · ريتيك': 'Add listing · R-TECH',
    'لوحة المالك · ريتيك': 'Owner dashboard · R-TECH',
    'مساعد ريتيك · R-TECH AI': 'R-TECH assistant · R-TECH AI',
    'وحدة · ريتيك': 'Unit · R-TECH',
    'ريتيك — الرئيسية': 'R-TECH — Home',
    'ريتيك — Resale & Rent، وحدات استلام فوري للبيع والايجار، 0% عمولة من المالك، المشتري 1%، المستأجر نص شهر': 'R-TECH — Resale & Rent, move-in ready units for sale and rent, 0% owner commission, 1% buyer, half a month for tenants',
    'شعار ريتيك': 'R-TECH logo'
  };

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'content'];
  var applying = false;

  function setAttrs() {
    var h = document.documentElement;
    h.setAttribute('lang', lang);
    h.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    h.setAttribute('data-lang', lang);
  }

  function translateText(node) {
    var raw = node.nodeValue, key = raw.trim();
    if (!key) return;
    if (lang === 'en') {
      var en = D[key];
      if (en == null) return;
      if (node.__rtAr == null) node.__rtAr = raw;
      node.nodeValue = raw.replace(key, en);
    } else if (node.__rtAr != null) {
      node.nodeValue = node.__rtAr;
    }
  }

  function translateAttr(el, name) {
    var raw = el.getAttribute(name), key = (raw || '').trim();
    if (!key) return;
    var store = el.__rtAr || (el.__rtAr = {});
    if (lang === 'en') {
      var en = D[key];
      if (en == null) return;
      if (store[name] == null) store[name] = raw;
      el.setAttribute(name, raw.replace(key, en));
    } else if (store[name] != null) {
      el.setAttribute(name, store[name]);
    }
  }

  function apply(root) {
    if (applying) return;
    applying = true;
    try {
      var base = root && root.nodeType === 1 ? root : document.body;
      if (!base) return;
      var w = document.createTreeWalker(base, NodeFilter.SHOW_TEXT, null);
      var nodes = [], n;
      while ((n = w.nextNode())) nodes.push(n);
      nodes.forEach(function (t) {
        var p = t.parentNode;
        if (!p || !p.tagName) return;
        var tag = p.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return;
        translateText(t);
      });
      var els = base.querySelectorAll('*');
      for (var i = 0; i < els.length; i++) {
        for (var a = 0; a < ATTRS.length; a++) translateAttr(els[i], ATTRS[a]);
      }
    } finally {
      applying = false;
    }
  }

  function applyTitle() {
    var key = document.title.trim();
    if (lang === 'en' && D[key]) {
      if (document.__rtTitle == null) document.__rtTitle = document.title;
      document.title = D[key];
    } else if (lang === 'ar' && document.__rtTitle != null) {
      document.title = document.__rtTitle;
    }
  }

  function paint() {
    apply(document.body);
    applyTitle();
    var sw = document.querySelector('.langsw');
    if (sw) {
      sw.textContent = lang === 'ar' ? 'EN' : 'ع';
      sw.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
      sw.setAttribute('title', lang === 'ar' ? 'English' : 'العربية');
    }
  }

  function set(next) {
    lang = next === 'en' ? 'en' : 'ar';
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    setAttrs();
    paint();
  }

  function mountSwitch() {
    if (document.querySelector('.langsw')) return;
    var bar = document.querySelector('.topbar');
    if (!bar) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'langsw';
    b.addEventListener('click', function () { set(lang === 'ar' ? 'en' : 'ar'); });
    bar.appendChild(b);
  }

  setAttrs();

  function boot() {
    /* admin screens are Arabic-first for now: no switch, no English pass */
    if (document.body.hasAttribute('data-no-lang')) {
      /* admin screens are Arabic-only: no switch, no observer, and the Arabic pass
         undoes anything app.js painted in English before this ran. */
      lang = 'ar'; setAttrs(); apply(document.body); applyTitle(); return;
    }
    mountSwitch();
    paint();
    var mo = new MutationObserver(function () {
      if (applying || lang !== 'en') return;
      applying = true;
      try { apply(document.body); } finally { applying = false; }
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.RT_LANG = {
    get: function () { return lang; },
    en: function () { return lang === 'en'; },
    t: function (ar, english) { return lang === 'en' ? (english || D[ar] || ar) : ar; },
    set: set,
    apply: function () { paint(); }
  };
})();
