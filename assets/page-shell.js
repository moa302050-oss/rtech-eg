function imgSrc(k){ return (window.RTECH_IMG && window.RTECH_IMG[k]) || k; }
/* R-TECH — shared UI */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fmt = n => n.toLocaleString('en-US');
  const sectorOf = k => SECTORS.find(s => s.k === k) || { ar: '', en: '' };
  const areaOf = k => AREAS.find(a => a.k === k) || { ar: '', en: '' };

  /* toast */
  let toastT = 0;
  window.rtechToast = function (msg) {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
  };

  /* header */
  const head = $('#siteHead');
  if (head) {
    const over = head.classList.contains('head--over');
    const onScroll = () => head.classList.toggle('stuck', window.scrollY > (over ? 40 : 6));
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const burger = $('#burger'), mnav = $('#mnav');
    if (burger && mnav) burger.addEventListener('click', () => {
      const open = mnav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* image settle */
  const settle = img => { if (img.complete) img.classList.add('is-loaded'); else img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true }); };
  $$('img').forEach(settle);

  /* reveal */
  const items = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    items.forEach(el => io.observe(el));
  } else items.forEach(el => el.classList.add('in'));

  /* hero parallax */
  const holder = $('.hero-holder'), heroSec = $('.hero');
  if (holder && heroSec && !reduce.matches) {
    let tick = false;
    const run = () => {
      tick = false;
      const y = window.scrollY;
      if (y > heroSec.offsetHeight + 80) return;
      holder.style.transform = 'translate3d(0,' + (y * 0.13).toFixed(2) + 'px,0)';
    };
    window.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
  }

  /* favourites */
  const FKEY = 'rtech_favs_v1';
  let favs = {};
  try { favs = JSON.parse(localStorage.getItem(FKEY) || '{}'); } catch (e) { favs = {}; }
  const saveFavs = () => { try { localStorage.setItem(FKEY, JSON.stringify(favs)); } catch (e) {} };
  const heartSVG = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.6-7-9.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 7 3.4C19 15.4 12 20 12 20z"/></svg>';
  document.addEventListener('click', e => {
    const b = e.target.closest('.ufav'); if (!b) return;
    e.preventDefault();
    const id = b.dataset.id, on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) { favs[id] = 1; window.rtechToast('تم الحفظ في المفضلة'); } else delete favs[id];
    saveFavs();
  });

  /* ---------- cards (Hot Deals structure) ---------- */
  const svgI = p => '<svg viewBox="0 0 24 24">' + p + '</svg>';
  const ICO = {
    pin: svgI('<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/>'),
    size: svgI('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    rooms: svgI('<path d="M3 18v-5h18v5M3 13V8h7v5M14 13V9h7v4"/>'),
    baths: svgI('<path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3zM7 12V6a2 2 0 0 1 4 0"/>'),
    check: svgI('<path d="M4 12.5l5 5L20 6.5"/>'),
    save: svgI('<path d="M6 4h12v17l-6-4.2L6 21z"/>'),
    share: svgI('<path d="M12 15V4M8.5 7.5L12 4l3.5 3.5"/><path d="M5 13v6h14v-6"/>'),
    wa: svgI('<path d="M20 12a8 8 0 0 1-11.7 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/><path d="M8.8 9.2c.3 2.3 2.2 4.2 4.5 4.5"/>')
  };
  function specHTML(u, s) {
    const out = ['<span class="schip">' + s.ar + '</span>'];
    if (u.size) out.push('<span>' + ICO.size + u.size + ' م²</span>');
    if (u.rooms) out.push('<span>' + ICO.rooms + u.rooms + ' غرف</span>');
    if (u.baths) out.push('<span>' + ICO.baths + u.baths + ' حمام</span>');
    return out.join('');
  }
  const waMsg = (id, book) => 'https://wa.me/' + window.RTECH_WHATSAPP + '?text=' +
    encodeURIComponent(book ? ('عايز أحجز معاينة للوحدة ' + id) : ('مرحبًا R-TECH، مهتم بالوحدة كود ' + id + '.'));
  function railHTML(u, cls) {
    const c = cls || 'uact';
    return '<div class="urail">' +
      '<button class="' + c + ' ulike" data-id="' + u.id + '" aria-pressed="false" aria-label="إعجاب">' + heartSVG + '</button>' +
      '<button class="' + c + ' ufav" data-id="' + u.id + '" aria-pressed="' + (favs[u.id] ? 'true' : 'false') + '" aria-label="حفظ">' + ICO.save + '</button>' +
      '<button class="' + c + ' ushare" data-id="' + u.id + '" aria-label="مشاركة">' + ICO.share + '</button>' +
      '<button class="' + c + ' uact--wa" data-id="' + u.id + '" aria-label="واتساب">' + ICO.wa + '</button>' +
      '</div>';
  }
  function card(u, i) {
    const a = areaOf(u.area), s = sectorOf(u.sector);
    const price = fmt(u.price) + ' ج.م';
    const per = u.deal === 'rent' ? 'شهريًا' : 'سعر البيع';
    return '<article class="ucard reveal" style="--i:' + (i % 6) + '" data-id="' + u.id + '">' +
      '<div class="umedia"><a class="umlink" href="unit.html?id=' + u.id + '"><img src="' + imgSrc(u.img) + '" alt="' + u.title + '"></a>' +
      '<div class="utop"><span class="ucomm">0% عمولة</span></div>' +
      railHTML(u) + '</div>' +
      '<div class="ubody"><h3 class="utitle"><a href="unit.html?id=' + u.id + '">' + u.title + '</a></h3>' +
      '<div class="uloc">' + ICO.pin + a.ar + ' <span class="en">' + a.en + '</span></div>' +
      '<div class="umeta">' + specHTML(u, s) + '</div>' +
      '<div class="uprice">' + price + '<small>' + per + '</small></div></div>' +
      '<button class="ucta" data-id="' + u.id + '">احجز معاينة مباشرة</button>' +
      '</article>';
  }
  window.rtechCard = card;

  /* card actions */
  document.addEventListener('click', e => {
    const like = e.target.closest('.ulike');
    if (like) {
      e.preventDefault();
      const on = like.getAttribute('aria-pressed') !== 'true';
      like.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) window.rtechToast('تم تسجيل إعجابك');
      return;
    }
    const share = e.target.closest('.ushare');
    if (share) {
      e.preventDefault();
      const id = share.dataset.id;
      const url = location.href.replace(/[^/]*$/, '') + 'unit.html?id=' + id;
      if (navigator.share) navigator.share({ title: 'R-TECH — ' + id, url: url }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => window.rtechToast('تم نسخ رابط الوحدة')).catch(() => window.rtechToast('كود الوحدة ' + id));
      else window.rtechToast('كود الوحدة ' + id);
      return;
    }
    const wa = e.target.closest('.uact--wa');
    if (wa) {
      e.preventDefault();
      if (window.RTECH_WHATSAPP) window.open(waMsg(wa.dataset.id, false), '_blank', 'noopener');
      else window.rtechToast('كود الوحدة ' + wa.dataset.id + ' — فريق R-TECH هيتواصل معاك');
      return;
    }
    const cta = e.target.closest('.ucta');
    if (cta) {
      e.preventDefault();
      if (window.RTECH_WHATSAPP) window.open(waMsg(cta.dataset.id, true), '_blank', 'noopener');
      else window.rtechToast('طلب معاينة للوحدة ' + cta.dataset.id + ' — فريق R-TECH هيأكد الميعاد');
      return;
    }
  });

  function paint(el, list) {
    if (!el) return;
    el.innerHTML = list.map(card).join('');
    $$('img', el).forEach(settle);
    requestAnimationFrame(() => { $$('.reveal', el).forEach(x => x.classList.add('in')); });
  }

  const page = document.body.dataset.page;

  /* ---------- home ---------- */
  if (page === 'home') {
    paint($('#featured'), UNITS.filter(u => u.featured).slice(0, 4));
    paint($('#latest'), UNITS.filter(u => !u.featured).slice(0, 3));
  }

  /* ---------- listings ---------- */
  if (page === 'listings') {
    const grid = $('#results'), countEl = $('#resCount'), emptyEl = $('#empty');
    const qp = new URLSearchParams(location.search);
    const st = { deal: qp.get('deal') || 'sale', sector: qp.get('sector') || '', area: qp.get('area') || '', budget: qp.get('budget') || '', sort: 'new' };
    if (st.sector === 'land' && st.deal === 'rent') st.sector = '';
    const dealBtns = $$('.seg button'), sectorBox = $('#sectorChips'), areaSel = $('#areaSel'), budgetSel = $('#budgetSel'), sortSel = $('#sortSel');

    function sectorChips() {
      sectorBox.innerHTML = SECTORS.filter(s => !(s.saleOnly && st.deal === 'rent')).map(s =>
        '<button class="fchip' + (st.sector === s.k ? ' on' : '') + '" data-sector="' + s.k + '">' + s.ar +
        '<span class="en">' + s.en + '</span></button>').join('');
    }
    function budgetOpts() {
      const list = BUDGETS[st.deal] || [];
      budgetSel.innerHTML = '<option value="">كل الميزانيات</option>' + list.map(b => '<option value="' + b.k + '"' + (st.budget === b.k ? ' selected' : '') + '>' + b.ar + '</option>').join('');
      if (!list.some(b => b.k === st.budget)) { st.budget = ''; budgetSel.value = ''; }
    }
    function areaOpts() {
      areaSel.innerHTML = '<option value="">كل المناطق</option>' + AREAS.map(a => '<option value="' + a.k + '"' + (st.area === a.k ? ' selected' : '') + '>' + a.ar + ' — ' + a.en + '</option>').join('');
    }
    function run() {
      let list = UNITS.filter(u => u.deal === st.deal);
      if (st.sector) list = list.filter(u => u.sector === st.sector);
      if (st.area) list = list.filter(u => u.area === st.area);
      if (st.budget) {
        const b = (BUDGETS[st.deal] || []).find(x => x.k === st.budget);
        if (b) list = list.filter(u => u.price >= b.min && u.price < b.max);
      }
      if (st.sort === 'low') list.sort((a, b) => a.price - b.price);
      if (st.sort === 'high') list.sort((a, b) => b.price - a.price);
      grid.classList.add('fading');
      setTimeout(() => {
        paint(grid, list);
        grid.classList.remove('fading');
      }, reduce.matches ? 0 : 120);
      countEl.innerHTML = '<b>' + list.length + '</b> وحدة متاحة';
      emptyEl.classList.toggle('show', list.length === 0);
      dealBtns.forEach(b => b.classList.toggle('on', b.dataset.deal === st.deal));
      $$('.fchip', sectorBox).forEach(c => c.classList.toggle('on', c.dataset.sector === st.sector));
      const q = new URLSearchParams({ deal: st.deal });
      if (st.sector) q.set('sector', st.sector);
      if (st.area) q.set('area', st.area);
      if (st.budget) q.set('budget', st.budget);
      history.replaceState(null, '', 'listings.html?' + q.toString());
    }
    dealBtns.forEach(b => b.addEventListener('click', () => {
      st.deal = b.dataset.deal;
      if (st.deal === 'rent' && st.sector === 'land') st.sector = '';
      budgetOpts(); sectorChips(); run();
    }));
    sectorBox.addEventListener('click', e => {
      const c = e.target.closest('.fchip'); if (!c) return;
      st.sector = st.sector === c.dataset.sector ? '' : c.dataset.sector;
      run();
    });
    areaSel.addEventListener('change', () => { st.area = areaSel.value; run(); });
    budgetSel.addEventListener('change', () => { st.budget = budgetSel.value; run(); });
    if (sortSel) sortSel.addEventListener('change', () => { st.sort = sortSel.value; run(); });
    const reset = $('#resetFilters');
    if (reset) reset.addEventListener('click', () => { st.sector = ''; st.area = ''; st.budget = ''; areaSel.value = ''; budgetOpts(); sectorChips(); run(); });
    areaOpts(); budgetOpts(); sectorChips(); run();
  }

  /* ---------- unit detail ---------- */
  if (page === 'unit') {
    const id = new URLSearchParams(location.search).get('id') || 'RT-101';
    const u = UNITS.find(x => x.id === id) || UNITS[0];
    const a = areaOf(u.area), s = sectorOf(u.sector);
    document.title = u.title + ' | R-TECH';
    $('#dTitle').textContent = u.title;
    $('#dSub').textContent = u.sub;
    $('#dLoc').innerHTML = '<svg viewBox="0 0 24 24" style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:1.8"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg>' + a.ar + ' · ' + a.en;
    $('#dImg').src = imgSrc(u.img); $('#dImg').alt = u.title;
    $('#dBadge').textContent = u.sector === 'land' ? 'أراضي' : (u.deal === 'rent' ? 'للإيجار' : 'للبيع');
    $('#dPrice').innerHTML = fmt(u.price) + ' <span style="font-size:15px">ج.م</span><small>' + (u.deal === 'rent' ? 'إيجار شهري · بيانات تجريبية' : 'سعر البيع · بيانات تجريبية') + '</small>';
    $('#dCode').textContent = u.id;
    $('#dDesc').textContent = u.desc;
    $('#dSpecs').innerHTML = [
      u.size ? '<div class="dspec"><b>' + u.size + ' م²</b><span>المساحة</span></div>' : '',
      u.rooms ? '<div class="dspec"><b>' + u.rooms + '</b><span>غرف</span></div>' : '',
      u.baths ? '<div class="dspec"><b>' + u.baths + '</b><span>حمام</span></div>' : '',
      '<div class="dspec"><b>' + s.ar + '</b><span>' + s.en + '</span></div>'
    ].join('');
    $('#dFeat').innerHTML = u.features.map(f => '<span><svg viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5"/></svg>' + f + '</span>').join('');
    paint($('#similar'), UNITS.filter(x => x.id !== u.id && (x.area === u.area || x.sector === u.sector)).slice(0, 3));
    const wa = $('#waBtn'), book = $('#bookBtn');
    const msg = encodeURIComponent('مرحبًا R-TECH، مهتم بالوحدة كود ' + u.id + ' — ' + u.title + ' في ' + a.ar + '.');
    if (wa) wa.addEventListener('click', () => {
      if (window.RTECH_WHATSAPP) window.open('https://wa.me/' + window.RTECH_WHATSAPP + '?text=' + msg, '_blank', 'noopener');
      else window.rtechToast('كود الوحدة ' + u.id + ' — فريق R-TECH هيتواصل معاك');
    });
    if (book) book.addEventListener('click', () => {
      if (window.RTECH_WHATSAPP) window.open('https://wa.me/' + window.RTECH_WHATSAPP + '?text=' + encodeURIComponent('عايز أحجز معاينة للوحدة ' + u.id), '_blank', 'noopener');
      else window.rtechToast('طلب معاينة للوحدة ' + u.id + ' — فريق R-TECH هيأكد الميعاد');
    });
  }

  /* ---------- add property ---------- */
  if (page === 'add') {
    const form = $('#addForm'), ok = $('#formOk');
    const dealSel = $('#aDeal'), secSel = $('#aSector');
    function sectors() {
      const deal = dealSel.value;
      secSel.innerHTML = SECTORS.filter(s => !(s.saleOnly && deal === 'rent'))
        .map(s => '<option value="' + s.k + '">' + s.ar + ' — ' + s.en + '</option>').join('');
    }
    dealSel.addEventListener('change', sectors); sectors();
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      ok.classList.add('show');
      ok.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'center' });
      form.querySelector('button[type=submit]').disabled = true;
    });
  }

  /* ---------- contact ---------- */
  if (page === 'contact') {
    const f = $('#contactForm'), ok = $('#contactOk');
    if (f) f.addEventListener('submit', e => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      ok.classList.add('show');
      f.querySelector('button[type=submit]').disabled = true;
    });
  }

  /* ---------- map pins ---------- */
  $$('.mpin').forEach(p => {
    const go = () => { location.href = 'listings.html?deal=sale&area=' + p.dataset.area; };
    p.addEventListener('click', go);
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  $$('[data-area-link]').forEach(a => a.addEventListener('click', () => { location.href = 'listings.html?deal=sale&area=' + a.dataset.areaLink; }));

  /* search bar */
  $$('form[data-search]').forEach(form => {
    const dealBtns = $$('.sb-gate button', form), budget = $('select[name=budget]', form);
    const fillBudget = () => {
      const list = BUDGETS[form.dataset.deal] || [];
      budget.innerHTML = '<option value="">كل الميزانيات</option>' + list.map(b => '<option value="' + b.k + '">' + b.ar + '</option>').join('');
    };
    dealBtns.forEach(b => b.addEventListener('click', () => {
      form.dataset.deal = b.dataset.deal;
      dealBtns.forEach(x => x.classList.toggle('on', x === b));
      fillBudget();
    }));
    fillBudget();
    form.addEventListener('submit', e => {
      e.preventDefault();
      const q = new URLSearchParams({ deal: form.dataset.deal || 'sale' });
      const area = $('select[name=area]', form).value, sector = $('select[name=sector]', form).value, b = budget.value;
      if (area) q.set('area', area);
      if (sector) q.set('sector', sector);
      if (b) q.set('budget', b);
      location.href = 'listings.html?' + q.toString();
    });
  });

  /* ---------- discovery feed (reels) ---------- */
  if (page === 'feed') {
    const wrap = $('#feed');
    const VIDS = { 'RT-104': 'v1.mp4', 'RT-109': 'v2.mp4' };
    const list = UNITS.slice().sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    wrap.innerHTML = list.map((u, i) => {
      const a = areaOf(u.area), s = sectorOf(u.sector);
      const price = fmt(u.price) + ' ج.م';
      const per = u.deal === 'rent' ? 'شهريًا' : 'سعر البيع';
      const vid = VIDS[u.id];
      const specs = ['<span>' + s.ar + '</span>'];
      if (u.size) specs.push('<span>' + ICO.size + u.size + ' م²</span>');
      if (u.rooms) specs.push('<span>' + ICO.rooms + u.rooms + ' غرف</span>');
      if (u.baths) specs.push('<span>' + ICO.baths + u.baths + ' حمام</span>');
      return '<section class="fcard" data-id="' + u.id + '">' +
        '<div class="fmedia">' + (vid
          ? '<video class="fvid" muted playsinline loop preload="none" poster="' + imgSrc(u.img) + '" data-src="' + vid + '"></video>'
          : '<img src="' + imgSrc(u.img) + '" alt="' + u.title + '">') + '</div>' +
        '<div class="fscrim"></div>' +
        '<div class="ftop"><span class="ucomm">0% عمولة</span>' +
          (vid ? '<span class="fkind">فيديو تجريبي</span>' : '<span class="fkind">صورة</span>') + '</div>' +
        '<div class="frail">' +
          '<button class="fact ulike" data-id="' + u.id + '" aria-pressed="false" aria-label="إعجاب">' + heartSVG + '</button>' +
          '<button class="fact ufav" data-id="' + u.id + '" aria-pressed="' + (favs[u.id] ? 'true' : 'false') + '" aria-label="حفظ">' + ICO.save + '</button>' +
          '<button class="fact ushare" data-id="' + u.id + '" aria-label="مشاركة">' + ICO.share + '</button>' +
          '<button class="fact uact--wa" data-id="' + u.id + '" aria-label="واتساب">' + ICO.wa + '</button>' +
        '</div>' +
        '<div class="fpanel">' +
          '<div class="fcount">' + (i + 1) + ' / ' + list.length + '</div>' +
          '<h2 class="ftitle">' + u.title + '</h2>' +
          '<div class="floc">' + ICO.pin + a.ar + ' · ' + s.ar + '</div>' +
          '<div class="fspecs">' + specs.join('') + '</div>' +
          '<div class="frow"><div class="fprice">' + price + '<small>' + per + ' · بيانات تجريبية</small></div>' +
          '<a class="fmore" href="unit.html?id=' + u.id + '">التفاصيل</a></div>' +
          '<button class="fcta ucta" data-id="' + u.id + '">احجز معاينة مباشرة</button>' +
        '</div></section>';
    }).join('');
    const cards = $$('.fcard', wrap);
    const activate = c => {
      cards.forEach(x => {
        x.classList.toggle('on', x === c);
        const v = $('.fvid', x);
        if (v && x !== c) v.pause();
      });
      const v = $('.fvid', c);
      if (v) { if (!v.getAttribute('src')) v.setAttribute('src', v.dataset.src); v.play().catch(() => {}); }
    };
    if ('IntersectionObserver' in window) {
      const io2 = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting && e.intersectionRatio > 0.55) activate(e.target);
      }), { threshold: [0.55] });
      cards.forEach(c => io2.observe(c));
    } else if (cards[0]) activate(cards[0]);
  }
})();
