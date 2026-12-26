/* R-TECH v23 — the money layer on the owner's side.
   Four numbers that move (views, leads, viewings, expected commission), the
   year's shape under them, the conversion ring, and a commission ledger per
   unit — the piece that had no ledger behind it.

   Where the numbers come from: the app's own browser store. The views series is
   demo data generated once from the units themselves and kept under
   «rtech.money.v23», so the cards, the chart and the ring all read the same
   series and every percentage is divided out of it — none is typed by hand.
   The commission is counted from the real prices of the units in the ledger
   (1% of the sale price after close, half a month's rent from the tenant).
   Nothing here is labelled live. */
window.RT_MONEY = (function () {
  'use strict';
  var U = (window.RT_UNITS || []).slice();
  var KEY = 'rtech.money.v23';
  var I = window.RT_ICONS || {};
  var SHORT = ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس'];

  function h(s) { var x = 7, i; s = String(s); for (i = 0; i < s.length; i++) { x = (x * 31 + s.charCodeAt(i)) % 100003; } return x; }
  function num(v) { return Number(v || 0).toLocaleString('en-US'); }
  function egp(v) { return num(v) + ' ج.م'; }
  function esc(t) { return String(t == null ? '' : t).replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); }
  function node(html) { var d = document.createElement('div'); d.innerHTML = String(html).trim(); return d.firstElementChild; }
  function unitOf(code) { for (var i = 0; i < U.length; i++) { if (U[i].code === code) return U[i]; } return null; }
  function uName(u, code) { return u ? (u.compound || u.district || code) : code; }
  function uImg(u) { return u && u.imgs && u.imgs[0] ? '../demo/' + u.imgs[0] : ''; }

  /* ---------- the data, built once and kept ---------- */
  function build() {
    var now = new Date(), mi = now.getMonth(), year = now.getFullYear();
    var sumW = 0, w = {}, i;
    U.forEach(function (u) { var v = 30 + h(u.code + '|v') % 120; w[u.code] = v; sumW += v; });
    var trend = [], noise = [], views = [], leads = [], viewings = [];
    for (i = 0; i < 12; i++) { trend[i] = 0.70 + 0.028 * i; noise[i] = 0.94 + (h('m' + i + '|n') % 13) / 100; }
    /* the current month is the app's month: 12,480 views over the 157 units */
    var scale = sumW ? 12480 / (sumW * trend[11] * noise[11]) : 0;
    for (i = 0; i < 12; i++) views[i] = Math.round(sumW * trend[i] * noise[i] * scale);
    var lt = [];
    for (i = 0; i < 12; i++) lt[i] = (0.62 + 0.032 * i) * (0.93 + (h('m' + i + '|l') % 15) / 100);
    var vn = [];
    for (i = 0; i < 12; i++) vn[i] = 0.90 + (h('m' + i + '|w') % 21) / 100;
    for (i = 0; i < 12; i++) { leads[i] = Math.round(96 * lt[i] / lt[11]); viewings[i] = Math.round(leads[i] * 0.24 * vn[i]); }

    /* per unit, for the current month: the units with the most views are the ones
       that got the leads, and the viewings sit on the top of those */
    var rows = U.map(function (u) {
      return { code: u.code, name: uName(u, u.code), img: uImg(u),
        views: sumW ? Math.round(w[u.code] / sumW * views[11]) : 0, leads: 0, viewings: 0 };
    }).sort(function (a, b) { return b.views - a.views; });
    for (i = 0; i < rows.length; i++) {
      if (i < leads[11]) rows[i].leads = 1;
      if (i < viewings[11]) rows[i].viewings = 1;
    }

    /* the ledger: the deals that are actually in play, priced off the unit itself */
    var LED = [
      ['RT-201', 'عرض سعر', 'expected'],
      ['RT-202', 'تفاوض', 'late'],
      ['RT-203', 'حجز', 'expected'],
      ['RT-204', 'اتقفلت', 'collected'],
      ['RT-229', 'عرض سعر', 'expected'],
      ['RT-231', 'اتقفلت', 'collected'],
      ['RT-233', 'حجز', 'expected']
    ];
    var ledger = [], expected = 0, collected = 0;
    LED.forEach(function (x) {
      var u = unitOf(x[0]);
      if (!u) return;
      var sale = u.deal !== 'rent';
      var amount = Math.round(sale ? u.price * 0.01 : u.price * 0.5);
      expected += amount;
      if (x[2] === 'collected') collected += amount;
      ledger.push({
        code: u.code, name: uName(u, u.code), img: uImg(u), sale: sale,
        type: sale ? 'بيع' : 'إيجار', stage: x[1], status: x[2], amount: amount,
        basis: sale ? ('١٪ من ' + egp(u.price) + ' بعد الإغلاق') : ('نصف شهر من ' + egp(u.price) + ' في الشهر'),
        statusText: x[2] === 'collected' ? 'اتحصّلت' : x[2] === 'late' ? 'متأخرة' : 'متوقعة'
      });
    });

    return {
      at: Date.now(), year: year, mi: mi,
      series: { views: views, leads: leads, viewings: viewings },
      units: rows, ledger: ledger,
      totals: { expected: expected, collected: collected, left: expected - collected },
      unitCount: U.length
    };
  }
  /* the numbers and the ledger are the owner's alone. The seat in the store
     decides, and it is read when the screen is drawn rather than when this file
     loads: his entry page signs him in a moment after the script runs. */
  var DATA = null;
  function isOwner() {
    try {
      var s = JSON.parse(localStorage.getItem('rtech.admin.v16') || 'null');
      return !!(s && s.me && s.me.role === 'owner');
    } catch (e) { return false; }
  }
  function ensure() {
    if (DATA) return DATA;
    try { DATA = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { DATA = null; }
    if (!DATA || !DATA.series || !DATA.ledger || !DATA.units || DATA.mi !== new Date().getMonth()) {
      DATA = build();
      try { localStorage.setItem(KEY, JSON.stringify(DATA)); } catch (e) {}
    }
    return DATA;
  }

  /* ---------- the period ---------- */
  function period(kind) {
    var s = DATA.series, mi = DATA.mi, i, v = 0, l = 0, w = 0;
    if (kind === 'year') {
      for (i = 0; i < 12; i++) { v += s.views[i]; l += s.leads[i]; w += s.viewings[i]; }
      return { views: v, leads: l, viewings: w };
    }
    return { views: s.views[mi], leads: s.leads[mi], viewings: s.viewings[mi] };
  }
  function prevPeriod() {
    var s = DATA.series, i = DATA.mi - 1;
    if (i < 0) return null;
    return { views: s.views[i], leads: s.leads[i], viewings: s.viewings[i] };
  }
  function deltaOf(cur, was) {
    if (!was) return null;
    return Math.round((cur - was) * 1000 / was) / 10;
  }
  function ringOf() {
    var got = DATA.units.filter(function (r) { return r.leads > 0; }).length;
    return { got: got, total: DATA.unitCount, p: DATA.unitCount ? Math.round(got * 100 / DATA.unitCount) : 0 };
  }

  /* ---------- the cards ---------- */
  function deltaLine(kind, cur, was) {
    if (kind !== 'month') return '<span class="n23-cd">١٢ شهر · من يناير لديس</span>';
    if (was == null) return '<span class="n23-cd">' + num(cur) + ' في الشهر</span>';
    var d = deltaOf(cur, was);
    if (d == null) return '<span class="n23-cd">' + num(cur) + ' في الشهر</span>';
    if (Math.abs(d) < 0.05) return '<span class="n23-cd">زي الشهر اللي فات بالظبط</span>';
    var up = d > 0;
    return '<span class="n23-cd ' + (up ? 'up' : 'down') + '"><i>' + (up ? '▲' : '▼') + '</i>'
      + Math.abs(d).toFixed(1) + '% عن الشهر اللي فات</span>';
  }
  function cardsHTML(kind) {
    var p = period(kind), pv = kind === 'month' ? prevPeriod() : null, T = DATA.totals;
    var list = [
      { k: 'views', icon: I.eye, label: 'مشاهدات الوحدات', v: p.views, d: deltaLine(kind, p.views, pv && pv.views), link: 'أكتر 5 وحدات اتشافت' },
      { k: 'leads', icon: I.msg, label: 'ليدز جاهزة', v: p.leads, d: deltaLine(kind, p.leads, pv && pv.leads), link: 'أكتر 5 وحدات جابت ليدز' },
      { k: 'viewings', icon: I.cal, label: 'معاينات اتعملت', v: p.viewings, d: deltaLine(kind, p.viewings, pv && pv.viewings), link: 'الوحدات اللي اتعملها معاينة' }
    ];
    var html = list.map(function (c) {
      return '<button class="n23-card" type="button" data-n23card="' + c.k + '">'
        + '<span class="n23-ch"><span class="n23-ci">' + (c.icon || '') + '</span>'
        + '<span class="n23-cl">' + c.label + '</span></span>'
        + '<b class="n23-cv"><span data-n23num="' + c.v + '">' + num(c.v) + '</span></b>'
        + c.d
        + '<span class="n23-ck">' + c.link + '</span></button>';
    }).join('');
    /* the commission has no last month to divide by, so it shows the ledger it
       comes from instead of a percentage that would be made up */
    html += '<a class="n23-card" href="commission.html">'
      + '<span class="n23-ch"><span class="n23-ci">' + (I.sparkle || I.bolt || '') + '</span>'
      + '<span class="n23-cl">عمولة متوقعة</span></span>'
      + '<b class="n23-cv"><span data-n23num="' + T.expected + '">' + num(T.expected) + '</span><small>ج.م</small></b>'
      + '<span class="n23-cd">' + DATA.ledger.length + ' صفقات في الكشف · ' + num(T.collected) + ' اتحصّل</span>'
      + '<span class="n23-ck">كشف العمولة</span></a>';
    return html;
  }

  /* ---------- الأداء: bars are views, the line is leads ---------- */
  function chartHTML(gran) {
    var s = DATA.series, vals, lvals, labs, nowIdx;
    if (gran === 'week') {
      var sh = [0.27, 0.24, 0.26, 0.23];
      vals = sh.map(function (x) { return Math.round(s.views[DATA.mi] * x); });
      lvals = sh.map(function (x) { return Math.round(s.leads[DATA.mi] * x); });
      labs = ['1', '2', '3', '4'];
      nowIdx = 3;
    } else {
      vals = s.views.slice(); lvals = s.leads.slice(); labs = SHORT.slice(); nowIdx = DATA.mi;
    }
    var W = 340, H = 124, PL = 4, PR = 4, PT = 12, PB = 18;
    var iw = (W - PL - PR) / vals.length;
    var bw = Math.min(19, iw * 0.56);
    var maxV = Math.max.apply(null, vals) || 1, maxL = Math.max.apply(null, lvals) || 1;
    var y0 = H - PB, ih = H - PT - PB;
    var bars = '', line = '', dots = '', grid = '', y, i, cx;
    for (i = 1; i <= 3; i++) {
      y = y0 - ih * i / 3;
      grid += '<line class="grid" x1="' + PL + '" x2="' + (W - PR) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>';
    }
    var pts = [];
    for (i = 0; i < vals.length; i++) {
      cx = PL + iw * i + iw / 2;
      var bh = Math.max(2, ih * vals[i] / maxV);
      bars += '<rect class="bar' + (i === nowIdx ? ' now' : '') + '" x="' + (cx - bw / 2).toFixed(1)
        + '" y="' + (y0 - bh).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1)
        + '" rx="2.2"><title>' + labs[i] + ': ' + num(vals[i]) + '</title></rect>';
      y = y0 - ih * lvals[i] / maxL;
      pts.push(cx.toFixed(1) + ',' + y.toFixed(1));
      dots += '<circle class="dot" cx="' + cx.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="1.9"/>';
      var anchor = i === 0 ? 'start' : i === vals.length - 1 ? 'end' : 'middle';
      bars += '<text class="lab' + (i === nowIdx ? ' now' : '') + '" x="' + cx.toFixed(1) + '" y="' + (H - 5)
        + '" text-anchor="' + anchor + '">' + labs[i] + '</text>';
    }
    line = '<polyline class="line" points="' + pts.join(' ') + '"/>';
    return '<svg class="n23-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="مشاهدات الوحدات بالشهر وليدز في الفترة">'
      + '<defs><linearGradient id="n23g" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0" stop-color="#F0CE8B"/><stop offset="1" stop-color="#D8A94A"/></linearGradient></defs>'
      + grid + bars + line + dots + '</svg>';
  }

  /* ---------- التحويل ---------- */
  function ringHTML(kind) {
    var r = ringOf(), p = period(kind), C = 2 * Math.PI * 44;
    return '<div class="n23-ringwrap">'
      + '<div class="n23-ring"><svg viewBox="0 0 100 100" aria-hidden="true">'
      + '<circle class="tr" cx="50" cy="50" r="44"/>'
      + '<circle class="fg" cx="50" cy="50" r="44" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="'
      + (C * (1 - r.p / 100)).toFixed(1) + '"/></svg>'
      + '<b>' + r.p + '<small>%</small></b></div>'
      + '<div class="n23-ringtx"><p>' + r.got + ' وحدة من ' + r.total
      + ' جابت ليد واحد على الأقل — يعني ' + r.p + '% من الوحدات بتحوّل مشاهدات لليد.</p></div></div>'
      + '<div class="n23-steps">'
      + '<div><b>' + num(p.views) + '</b><span>مشاهدة</span></div><em>←</em>'
      + '<div><b>' + num(p.leads) + '</b><span>ليد</span></div><em>←</em>'
      + '<div><b>' + num(p.viewings) + '</b><span>معاينة</span></div>'
      + '</div>';
  }

  /* ---------- the strip ---------- */
  function stripHTML() {
    return '<section class="n23" id="n23" aria-label="أرقام المالك">'
      + '<div class="n23-h"><div class="n23-ht"><b>نظرة المالك · الأرقام اللي بتفرق</b>'
      + '<span>كل رقم هنا مربوط بوحدة على الموقع — اضغط عليه تشوف الوحدات اللي عملته</span></div>'
      + '<div class="n23-ctl"><div class="n23-seg" role="group" aria-label="الفترة">'
      + '<button type="button" data-n23p="month" aria-pressed="true">الشهر ده</button>'
      + '<button type="button" data-n23p="year" aria-pressed="false">سنة ' + DATA.year + '</button>'
      + '</div><span class="n23-demo">ديمو</span></div></div>'
      + '<div class="n23-cards" data-n23cards>' + cardsHTML('month') + '</div>'
      + '<div class="n23-perf"><div class="n23-perf-h"><b>الأداء</b>'
      + '<span class="n23-legend"><span><i class="v"></i>مشاهدات</span><span><i class="l"></i>ليدز</span></span>'
      + '<span class="n23-seg" role="group" aria-label="تفصيل الرسم">'
      + '<button type="button" data-n23g="month" aria-pressed="true">بالشهر</button>'
      + '<button type="button" data-n23g="week" aria-pressed="false">بالأسبوع</button>'
      + '</span></div><div data-n23chart>' + chartHTML('month') + '</div></div>'
      + '<div class="n23-conv"><div class="n23-conv-h"><b>التحويل</b></div>'
      + '<div data-n23ring>' + ringHTML('month') + '</div></div>'
      + '<p class="n23-note">أرقام ديمو من متجر المتصفح — الأرقام الحقيقية محتاجة جدول مشاهدات وليدز على Supabase. '
      + 'النسب محسوبة من نفس البيانات، مش مكتوبة بإيد. العمولة محسوبة من سعر كل وحدة في الكشف.</p>'
      + '</section>';
  }

  /* ---------- count-up ---------- */
  function countUp(root) {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    [].forEach.call(root.querySelectorAll('[data-n23num]'), function (el) {
      var target = Number(el.getAttribute('data-n23num')) || 0;
      if (reduce || !target || !window.requestAnimationFrame) { el.textContent = num(target); return; }
      var done = false, t0 = 0, dur = 620;
      function step(t) {
        if (done) return;
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = num(Math.round(target * e));
        if (k < 1) requestAnimationFrame(step);
        else { done = true; el.textContent = num(target); }
      }
      requestAnimationFrame(step);
      /* a frame can be late or never come (a hidden tab); the number still lands */
      setTimeout(function () { done = true; el.textContent = num(target); }, 900);
    });
  }

  /* ---------- the units behind a number ---------- */
  function openUnits(kind) {
    var titles = { views: 'أكتر 5 وحدات اتشافت', leads: 'أكتر 5 وحدات جابت ليدز', viewings: 'الوحدات اللي اتعملها معاينة' };
    var rows = DATA.units.slice().sort(function (a, b) { return b[kind] - a[kind]; });
    var withAny = rows.filter(function (r) { return r[kind] > 0; }).slice(0, 5);
    var list = (withAny.length ? withAny : rows.slice(0, 5)).map(function (r) {
      return '<a class="n23-urow" href="unit.html?code=' + encodeURIComponent(r.code) + '">'
        + (r.img ? '<img src="' + r.img + '" alt="" loading="lazy">' : '')
        + '<span class="n23-ut"><b>' + esc(r.name) + '</b><span dir="ltr">' + esc(r.code) + '</span></span>'
        + '<em>' + num(r[kind]) + '</em></a>';
    }).join('');
    var ov = node('<div class="n23-ov" id="n23ov"><div class="n23-sheet" role="dialog" aria-modal="true" aria-label="'
      + titles[kind] + '">'
      + '<div class="n23-sheet-h"><b>' + titles[kind] + '</b>'
      + '<button class="n23-x" type="button" aria-label="إغلاق">' + (I.x || '&#215;') + '</button></div>'
      + list
      + '<p class="n23-note">الوحدات دي من نفس السلسلة اللي الأرقام فوق محسوبة منها.</p>'
      + '</div></div>');
    document.body.appendChild(ov);
    document.body.style.overflow = 'hidden';
    function close() {
      ov.style.background = 'rgba(4,10,18,0)';
      setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 180);
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    ov.querySelector('.n23-x').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(function () { ov.classList.add('is-in'); });
  }

  function wire(el) {
    var kind = 'month';
    el.addEventListener('click', function (e) {
      var p = e.target.closest('[data-n23p]');
      if (p) {
        kind = p.getAttribute('data-n23p');
        [].forEach.call(el.querySelectorAll('[data-n23p]'), function (b) {
          b.setAttribute('aria-pressed', b === p ? 'true' : 'false');
        });
        el.querySelector('[data-n23cards]').innerHTML = cardsHTML(kind);
        el.querySelector('[data-n23ring]').innerHTML = ringHTML(kind);
        countUp(el);
        return;
      }
      var g = e.target.closest('[data-n23g]');
      if (g) {
        [].forEach.call(el.querySelectorAll('[data-n23g]'), function (b) {
          b.setAttribute('aria-pressed', b === g ? 'true' : 'false');
        });
        el.querySelector('[data-n23chart]').innerHTML = chartHTML(g.getAttribute('data-n23g'));
        return;
      }
      var c = e.target.closest('[data-n23card]');
      if (c) openUnits(c.getAttribute('data-n23card'));
    });
  }

  function mountStrip() {
    if (document.body.getAttribute('data-admin') !== 'dash') return;
    if (!isOwner()) return;              /* a member never sees the numbers */
    ensure();
    var body = document.querySelector('.adm-body');
    if (!body || body.querySelector('.n23')) return;
    var el = node(stripHTML());
    var today = body.querySelector('.v21-today');
    if (today) body.insertBefore(el, today);
    else body.insertBefore(el, body.firstChild);
    countUp(el);
    wire(el);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(mountStrip, 40); });
  } else {
    setTimeout(mountStrip, 40);
  }

  /* ---------- كشف العمولة ---------- */
  function screen() {
    if (!isOwner()) return '';           /* the statement is his alone */
    ensure();
    var L = DATA.ledger, T = DATA.totals;
    var p = T.expected ? Math.round(T.collected * 100 / T.expected) : 0;
    var rows = L.map(function (r) {
      return '<div class="n23-deal">'
        + (r.img ? '<img class="n23-dthumb" src="' + r.img + '" alt="" loading="lazy">' : '')
        + '<div class="n23-dmain"><h4>' + esc(r.name) + '</h4>'
        + '<p class="n23-dcode"><span dir="ltr">' + esc(r.code) + '</span> · ' + r.type + ' · ' + r.stage + '</p>'
        + '<p class="n23-dbasis">' + r.basis + '</p></div>'
        + '<div class="n23-damts"><b>' + num(r.amount) + '<small>ج.م</small></b>'
        + '<em class="' + r.status + '">' + r.statusText + '</em></div></div>';
    }).join('');
    return '<div class="n23-sums">'
      + '<div class="n23-sum gold"><b>' + num(T.expected) + '<small>ج.م</small></b><span>متوقعة</span></div>'
      + '<div class="n23-sum"><b>' + num(T.collected) + '<small>ج.م</small></b><span>اتحصّلت</span></div>'
      + '<div class="n23-sum"><b>' + num(T.left) + '<small>ج.م</small></b><span>متبقية</span></div>'
      + '</div>'
      + '<div class="n23-bar"><i style="width:' + p + '%"></i></div>'
      + '<div class="n23-bar-l"><span>' + p + '% اتحصّل من ' + L.length + ' صفقات</span>'
      + '<span>' + num(T.left) + ' ج.م لسه</span></div>'
      + '<div class="n23-rule"><b>النسبة اللي على كل صفقة</b>'
      + '<p>بيع: ١٪ من سعر البيع، بتتاخد بعد الإغلاق.</p>'
      + '<p>إيجار: نص شهر من المستأجر.</p></div>'
      + '<div class="panel adm-list" style="margin-block-start:12px">' + (rows || '<p class="adm-p">مفيش صفقات في الكشف.</p>') + '</div>'
      + '<p class="legal adm-legal">الكشف ده ديمو محفوظ في المتصفح، محسوب من سعر كل وحدة في القايمة. '
      + 'الحقيقي محتاج جدول deals على Supabase: الوحدة، نوع الصفقة، المبلغ، المرحلة، تاريخ التحصيل — وسجل مين حصّل وامتى.</p>';
  }

  return { owner: isOwner, screen: screen, period: period, get data() { return DATA; },
    get totals() { return DATA ? DATA.totals : null; } };
})();
