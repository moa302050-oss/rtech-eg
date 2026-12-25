/* R-TECH v12 — the nine screens, rendered from the same unit dataset the rest of the site uses. */
(function () {
  var I = window.RT_ICONS;
  var U = (window.RT_UNITS || []).slice();
  var IMG = '../demo/';
  var WA = 'https://wa.me/201092694195';
  var AREA = { capital:'العاصمة الإدارية', mostakbal:'مستقبل سيتي', newcairo:'القاهرة الجديدة', zayed:'الشيخ زايد',
    october:'6 أكتوبر', coast:'الساحل الشمالي', sokhna:'العين السخنة', obour:'العبور', shorouk:'الشروق' };
  var AREA_EN = { capital:'New Capital', mostakbal:'Mostakbal City', newcairo:'New Cairo', zayed:'Sheikh Zayed',
    october:'6th of October', coast:'North Coast', sokhna:'Ain Sokhna', obour:'El Obour', shorouk:'El Shorouk' };
  var L = window.RT_LANG || { en:function(){return false}, t:function(a,e){return a} };
  var TYPE_EN = { 'شقة':'Apartment', 'محل':'Shop', 'فيلا':'Villa', 'مكتب':'Office', 'عيادة':'Clinic',
    'أرض':'Land', 'شاليه':'Chalet', 'دوبلكس':'Duplex', 'استوديو':'Studio', 'مخزن':'Warehouse', 'عمارة':'Building' };

  function n(v) { return v == null ? '—' : Number(v).toLocaleString('en-US'); }
  function areaAr(k) { return L.en() ? (AREA_EN[k] || AREA[k] || '') : (AREA[k] || ''); }
  function areaArOnly(k) { return AREA[k] || ''; }
  function typeName(u) { return L.en() ? (typeEn(u) || u.typeAr || '') : (u.typeAr || ''); }
  function m2() { return L.en() ? ' m²' : ' م²'; }
  function areaEn(k) { return AREA_EN[k] || ''; }
  function typeEn(u) { return TYPE_EN[u.typeAr] || u.typeAr || ''; }
  /* v13 photo overrides: a few demo units get a better first frame in v13 only,
     the shared demo/img/u files are left untouched for v12 */
  var PHOTO_FIX = { 'RT-237': 'img/u/RT-237-1.webp', 'RT-203': 'img/u/RT-203-1.webp' };
  function img(u, i) { var a = u.imgs || [];
    if (!i && u && PHOTO_FIX[u.code]) return PHOTO_FIX[u.code];
    return a[i || 0] ? IMG + a[i || 0] : ''; }
  function pm2(u) { return u.size && u.price ? Math.round(u.price / u.size) : null; }
  function per(u) { return u.period === 'monthly' || u.period === 'month' ? '/mo' : ''; }
  function url(u) { return 'unit.html?code=' + encodeURIComponent(u.code); }
  function wa(u) {
    var msg = L.en()
      ? ('I am asking about unit ' + u.code + ' — ' + (u.typeAr || '') + ' ' + u.size + ' m² in ' + areaArOnly(u.area) + '.')
      : ('أستفسر عن الوحدة ' + u.code + ' — ' + (u.typeAr || '') + ' ' + u.size + ' م² في ' + areaArOnly(u.area) + '.');
    return WA + '?text=' + encodeURIComponent(msg);
  }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function fillIcons(root) {
    $$('[data-icon]', root || document).forEach(function (el) {
      var k = el.getAttribute('data-icon');
      if (I[k]) el.innerHTML = (typeof I[k] === 'function' ? I[k](Number(el.getAttribute('data-size')) || 20) : I[k]);
    });
  }
  function vbadge() { return '<span class="vbadge">' + I.shield + 'Verified Owner</span>'; }

  function num(t) { return '<span class="num" dir="ltr">' + t + '</span>'; }
  function priceTxt(u) {
    var m = (u.period === 'monthly' || u.period === 'month');
    return num(n(u.price) + ' EGP' + (m ? ' / Month' : ''));
  }

  function pcard(u, i) {
    var hot = (document.body.getAttribute('data-page') === 'home' && i === 0);
    return '<a class="pcard' + (hot ? ' has-hot' : '') + '" href="' + url(u) + '">'
      + '<div class="ph">' + (img(u) ? '<img src="' + img(u) + '" width="1000" height="750" loading="lazy" alt="' + (u.typeAr || '') + ' ' + u.size + ' م² في ' + areaAr(u.area) + '">' : '')
      + '<span class="deal">' + (u.deal === 'rent' ? 'للإيجار' : 'للبيع') + '<i>' + (u.deal === 'rent' ? 'For Rent' : 'For Sale') + '</i></span>'
      + '<button class="fav" type="button" aria-pressed="false" aria-label="حفظ الوحدة ' + u.code + '" data-fav="' + u.code + '">' + I.heart + '</button>'
      + (hot ? '<span class="hot-tag">Hot deal</span>' : '')
      + '</div>'
      + '<div class="pbody">'
      + '<h3 class="ptitle">' + typeName(u) + (L.en() ? ' in ' : ' في ') + areaAr(u.area) + '</h3>'
      + '<div class="pmeta">'
      + '<span>' + I.area + num(u.size + ' m²') + '</span>'
      + (u.beds ? '<span>' + I.bed + num(u.beds + ' BR') + '</span>' : '')
      + '<span>' + I.pin + '<span class="en">' + areaEn(u.area) + '</span></span>'
      + '</div>'
      + '<div class="prule"></div>'
      + '<div class="price">' + priceTxt(u) + '</div>'
      + '</div></a>';
  }

  function shell() {
    $$('[data-logo]').forEach(function (el) {
      el.innerHTML = '<img class="mk" src="img/logo-mark.png" alt="" width="46" height="41">'
        + '<span class="rule"></span>'
        + '<span class="word">R-TECH<small>REAL ESTATE · SMARTER</small></span>';
    });
    var tb = $('.tabbar-in');
    if (tb) {
      var page = document.body.getAttribute('data-page');
      var tab = function (href, icon, en, ar, key, dot) {
        return '<a class="tab" href="' + href + '"' + (page === key ? ' aria-current="page"' : '') + '>'
          + I[icon] + (dot ? '<i class="dot"></i>' : '')
          + '<b class="en">' + en + '</b><span>' + ar + '</span></a>';
      };
      tb.innerHTML = tab('index.html', 'home', 'Home', 'الرئيسية', 'home')
        + tab('saved.html', 'heart', 'Saved', 'محفوظات', 'saved')
        + '<a class="mic" href="assistant.html" aria-label="بحث صوتي"><span class="mcirc">' + I.mic + '</span><b>بحث صوتي</b></a>'
        + tab('dashboard.html', 'bell', 'Notifications', 'التنبيهات', 'dashboard', true)
        + tab('profile.html', 'user', 'My Account', 'حسابي', 'profile');
    }
    fillIcons();
  }

  /* ---------------- home ---------------- */
  function home() {
    var tiles = $('#tiles');
    if (tiles) {
      tiles.innerHTML = I.sectors.map(function (s) {
        return '<a class="st" href="map.html?sector=' + s.key + '">' + s.icon
          + '<b>' + s.ar + '</b><span class="en">' + s.en + '</span></a>';
      }).join('');
    }
    var form = $('#searchForm');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var q = new URLSearchParams();
        var kw = $('#kw').value.trim();
        if (kw) q.set('q', kw);
        location.href = 'map.html' + (q.toString() ? '?' + q.toString() : '');
      });
    }
    var f = $('#featured');
    var gates = $$('.gates .gate');
    function dealOf(g) { var m = (g.getAttribute('href') || '').match(/deal=([a-z]+)/); return m ? m[1] : 'rent'; }
    function activeDeal() {
      for (var i = 0; i < gates.length; i++) if (gates[i].classList.contains('on')) return dealOf(gates[i]);
      return 'rent';
    }
    function byPrice(a, b) { return b.price - a.price; }
    function featured(deal) {
      if (!f) return;
      var list = U.filter(function (u) {
        if (!u.imgs || !u.imgs.length) return false;
        if (deal === 'rent') return u.deal === 'rent';
        if (deal === 'sale') return u.deal !== 'rent';
        return u.deal !== 'rent' && (u.sector === 'commercial' || u.sector === 'admin');
      }).sort(byPrice);
      var picks = [], usedArea = {}, usedCode = {};
      for (var i = 0; i < list.length && picks.length < 6; i++) {
        var u = list[i];
        if (usedCode[u.code] || usedArea[u.area]) continue;
        picks.push(u); usedCode[u.code] = 1; usedArea[u.area] = 1;
      }
      for (var j = 0; j < list.length && picks.length < 6; j++) {
        if (!usedCode[list[j].code]) { picks.push(list[j]); usedCode[list[j].code] = 1; }
      }
      f.innerHTML = picks.map(pcard).join('');
    }
    gates.forEach(function (g) {
      g.addEventListener('click', function (e) {
        e.preventDefault();
        gates.forEach(function (o) { o.classList.remove('on'); o.removeAttribute('aria-current'); });
        g.classList.add('on'); g.setAttribute('aria-current', 'page');
        featured(dealOf(g));
      });
    });
    featured(activeDeal());
  }

  /* ---------------- map ---------------- */
  function mapScreen() {
    var q = new URLSearchParams(location.search);
    var deal = q.get('deal') || 'sale';
    var sector = q.get('sector') || '';
    var area = q.get('area') || 'all';
    var out = U.filter(function (u) {
      if (deal === 'sale' && u.deal !== 'sale') return false;
      if (deal === 'rent' && u.deal !== 'rent') return false;
      if (deal === 'invest' && (u.deal === 'rent' || (u.sector !== 'commercial' && u.sector !== 'admin'))) return false;
      if (sector && u.sector !== sector) return false;
      if (area !== 'all' && u.area !== area) return false;
      return true;
    });
    var tabs = $$('#mapTabs button');
    tabs.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-deal') === deal));
      b.addEventListener('click', function () {
        var d = b.getAttribute('data-deal');
        var nq = new URLSearchParams(location.search);
        if (d === 'land') { nq.set('sector', 'land'); nq.set('deal', 'sale'); } else { nq.delete('sector'); nq.set('deal', d); }
        location.search = nq.toString();
      });
    });
    $('#mapCount').textContent = out.length + L.t(' وحدة · Properties', ' properties');
    $('#mapArea').textContent = area === 'all' ? 'كل المناطق' : areaAr(area);

    drawMap();

    var top = out.slice(0, 3);
    $('#mapSheet').innerHTML = top.map(pcard).join('');
    $('#shotCount').textContent = '1/' + (top[0] ? (top[0].imgs || []).length : 0);
  }


  /* ---------------- map: real OpenStreetMap tiles, no key ---------------- */
  /* chip = the label's right edge and its vertical centre, in map-container pixels (375px wide map) */
  var AREAS = [
    { ar: 'العاصمة الإدارية', en: 'New Capital',    ll: [30.005, 31.735], chip: [196, 210] },
    { ar: 'مستقبل سيتي',      en: 'Mostakbal City', ll: [30.085, 31.635], chip: [196, 140] },
    { ar: 'القاهرة الجديدة',  en: 'New Cairo',      ll: [30.030, 31.470], chip: [196, 184] },
    { ar: 'الشيخ زايد',       en: 'Sheikh Zayed',   ll: [30.010, 30.975], chip: [130, 150] },
    { ar: '6 أكتوبر',         en: '6th of October', ll: [29.928, 30.918], chip: [130, 195] },
    { ar: 'الساحل',           en: 'North Coast',    ll: [30.950, 28.750], chip: [90, 62] },
    { ar: 'العين السخنة',     en: 'Ain Sokhna',     ll: [29.600, 32.330], chip: [320, 240] },
    { ar: 'العبور',           en: 'El Obour',       ll: [30.220, 31.470], chip: [196, 118] },
    { ar: 'الشروق',           en: 'El Shorouk',     ll: [30.145, 31.620], chip: [196, 162] }
  ];
  var rtMap = null;
  function drawMap() {
    var el = document.getElementById('rtMap');
    if (!el || !window.L || rtMap) return;
    rtMap = L.map(el, { zoomControl: false, scrollWheelZoom: false, attributionControl: false, worldCopyJump: false });
    L.control.attribution({ prefix: false }).addTo(rtMap);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 16
    }).addTo(rtMap);
    rtMap.fitBounds(L.latLngBounds(AREAS.map(function (a) { return a.ll; })), { padding: [44, 52] });
    var hub = AREAS[2].ll;
    AREAS.forEach(function (a) {
      if (a.ll === hub) return;
      L.polyline([hub, a.ll], { color: '#E6B94F', weight: 1, opacity: .38, dashArray: '3 5' }).addTo(rtMap);
    });
    /* labels are placed in fixed slots around the cluster and joined to their pin by a hairline;
       markers wait for the container to have its final size so the pixel offsets are true */
    rtMap.invalidateSize();
    AREAS.forEach(function (a, i) {
      var icon = L.divIcon({
        className: 'rtpin',
        html: '<span class="rtpin-dot' + (i === 0 ? ' sel' : '') + '"></span>'
          + '<span class="rtpin-lead"></span>'
          + '<span class="rtpin-l"><b>' + a.ar + '</b><i>' + a.en + '</i></span>',
        iconSize: null, iconAnchor: [5, 5]
      });
      var mk = L.marker(a.ll, { icon: icon, keyboard: false, title: a.ar + ' — ' + a.en }).addTo(rtMap);
      mk.__area = a;
    });
    function layoutLabels() {
      AREAS.forEach(function (a) {
        var p = rtMap.latLngToContainerPoint(L.latLng(a.ll[0], a.ll[1]));
        var dx = a.chip[0] - p.x, dy = a.chip[1] - p.y;
        var len = Math.max(6, Math.round(Math.sqrt(dx * dx + dy * dy)));
        var ang = Math.atan2(dy, dx) * 180 / Math.PI;
        var root = null;
        rtMap.eachLayer(function (l) { if (l.__area === a && l.getElement) root = l.getElement(); });
        if (!root) return;
        var lab = root.querySelector('.rtpin-l'), lead = root.querySelector('.rtpin-lead');
        if (lab) { lab.style.left = dx + 'px'; lab.style.top = (dy - 10) + 'px'; }
        if (lead) { lead.style.width = len + 'px'; lead.style.transform = 'rotate(' + ang.toFixed(1) + 'deg)'; }
      });
    }
    rtMap.whenReady(function () {
      layoutLabels();
      setTimeout(layoutLabels, 250);
    });
    rtMap.on('zoomend moveend resize', layoutLabels);
  }

  /* ---------------- unit ---------------- */
  function unitScreen() {
    var code = new URLSearchParams(location.search).get('code') || '';
    var u = U.filter(function (x) { return x.code === code; })[0] || U[0];
    if (!u) return;
    var imgs = u.imgs || [];
    document.title = u.code + ' · ' + (u.typeAr || '') + ' · ريتيك';
    var fee = L.en()
      ? (u.deal === 'rent' ? '<b>Half a month</b> from the tenant, after signing' : '<b>1%</b> from the buyer, after the deal closes')
      : (u.deal === 'rent' ? 'على المستأجر <b>نص شهر</b> بعد التعاقد' : 'على المشتري <b>1%</b> بعد ما الصفقة تخلص');
    $('#unitRoot').innerHTML =
      '<div class="ugrid2">'
      + '<div class="gal">'
      + '<img id="galImg" src="' + img(u, 0) + '" width="1000" height="750" alt="' + typeName(u) + ' ' + u.size + m2() + (L.en() ? ' in ' : ' في ') + areaAr(u.area) + '">'
      + '<div class="badges">' + vbadge() + '</div>'
      + '<div class="count" id="galCount">1/' + imgs.length + '</div>'
      + (imgs.length > 1 ? '<button class="nav prev" type="button" aria-label="السابق" data-gal="-1">' + I.chevL + '</button>'
        + '<button class="nav next" type="button" aria-label="التالي" data-gal="1">' + I.chev + '</button>' : '')
      + '</div>'
      + '<div class="stickycol"><div class="pad">'
      + '<div class="price" style="font-size:23px;margin-block-start:6px">' + priceTxt(u) + '</div>'
      + '<h1 class="utitle">' + typeName(u) + ' ' + (u.deal === 'rent' ? L.t('للإيجار','for rent') : L.t('للبيع','for sale')) + ' — ' + areaAr(u.area) + '</h1>'
      + '<div class="usub en">' + typeEn(u) + ' for ' + (u.deal === 'rent' ? 'rent' : 'sale') + ' — ' + areaEn(u.area) + '</div>'
      + '<div class="specrow' + (u.sector === 'residential' ? '' : ' one') + '">'
      + (u.sector === 'residential' ? '<div class="spec"><b>' + (u.beds || '—') + '</b><span>غرف · Beds</span></div>'
        + '<div class="spec"><b>' + (u.baths || '—') + '</b><span>حمام · Baths</span></div>' : '')
      + '<div class="spec"><b dir="ltr">' + u.size + ' m²</b><span>المساحة · Area</span></div>'
      + '</div>'
      + '<div class="panel" style="margin-block-start:12px">'
      + '<div class="owner"><div class="avatar">' + I.shield + '</div>'
      + '<div><b>مالك موثّق</b><span>التواصل من خلال فريق R-TECH · Verified Owner</span></div>'
      + '<span class="chev" style="margin-inline-start:auto;color:var(--mut2)">' + I.chev + '</span></div>'
      + '</div>'
      + '<a class="btn-gold btn-block" style="margin-block-start:12px" href="' + wa(u) + '" target="_blank" rel="noopener">' + I.wa + ' للتواصل</a>'
      + '<div class="feesline">' + L.t('الرسوم: ', 'Fees: ') + fee + L.t(' · مفيش دفع على الموقع', ' · no payment on the site') + '</div>'
      + '</div></div>'
      + '</div>'
      + '<div class="pad">'
      + '<div class="sec-h" style="margin-block-start:18px"><div><span class="en">ABOUT</span><h2>عن الوحدة</h2></div></div>'
      + '<div class="panel about2"><p class="mut" style="margin:0;font-size:12px">' + (u.desc || (L.en()
        ? (typeName(u) + ', ' + u.size + ' m² in ' + (u.compound || areaAr(u.area)) + ', ' + (u.furnished ? 'furnished' : 'unfurnished') + '.')
        : ((u.typeAr || '') + ' بمساحة ' + u.size + ' م² في ' + (u.compound || areaAr(u.area)) + '، ' + (u.furnished ? 'مفروشة' : 'غير مفروشة') + '.'))) + '</p>'
      + '<div class="mapstrip"><div id="unitMap"></div><a href="map.html?area=' + u.area + '">' + I.pin + ' View on Map</a></div></div>'
      + '<div class="sec-h" style="margin-block-start:20px"><div><span class="en">SIMILAR</span><h2>وحدات قريبة</h2></div><a href="map.html?area=' + u.area + '">الكل</a></div>'
      + '<div class="prow" id="simRow"></div>'
      + '<p class="legal">الوحدات دي من إعلانات السوق، مش عروض من ريتيك.</p>'
      + '</div>';

    $('#unitMap').innerHTML = '<svg viewBox="0 0 300 150" aria-hidden="true"><rect width="300" height="150" fill="#0B1A2B"/>'
      + '<g fill="#102338"><rect x="18" y="18" width="66" height="40" rx="4"/><rect x="112" y="14" width="52" height="30" rx="4"/>'
      + '<rect x="196" y="20" width="80" height="44" rx="4"/><rect x="30" y="92" width="58" height="40" rx="4"/>'
      + '<rect x="120" y="96" width="74" height="34" rx="4"/><rect x="222" y="88" width="52" height="44" rx="4"/></g>'
      + '<g stroke="#1B3A57" stroke-width="9" fill="none"><path d="M-10 74h320M96 -10v170M186 -10v170"/></g>'
      + '<g stroke="#26527A" stroke-width="2" fill="none" stroke-dasharray="6 6"><path d="M-10 74h320"/></g>'
      + '<circle cx="150" cy="74" r="11" fill="rgba(216,169,74,.22)"/>'
      + '<circle cx="150" cy="74" r="6" fill="#D8A94A" stroke="#07101D" stroke-width="2"/></svg>';

    var idx = 0;
    $$('[data-gal]').forEach(function (b) {
      b.addEventListener('click', function () {
        idx = (idx + Number(b.getAttribute('data-gal')) + imgs.length) % imgs.length;
        $('#galImg').src = img(u, idx);
        $('#galCount').textContent = (idx + 1) + '/' + imgs.length;
      });
    });

    var sim = U.filter(function (x) { return x.code !== u.code && x.area === u.area; }).slice(0, 4);
    if (sim.length < 2) sim = sim.concat(U.filter(function (x) { return x.code !== u.code && x.area !== u.area; }).slice(0, 3));
    $('#simRow').innerHTML = sim.map(pcard).join('');
  }

  /* ---------------- filters ---------------- */
  function filtersScreen() {
    var chosen = {};
    $('#typeGrid').innerHTML = I.sectors.map(function (s) {
      return '<button class="ftile" type="button" data-sector="' + s.key + '" aria-pressed="false">' + s.icon + '<b>' + s.ar + '</b><span class="en">' + s.en + '</span></button>';
    }).join('');
    $$('#typeGrid .ftile').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-sector');
        var on = b.getAttribute('aria-pressed') === 'true';
        b.setAttribute('aria-pressed', String(!on));
        if (on) delete chosen[k]; else chosen[k] = 1;
      });
    });
    var deal = 'sale';
    $$('#fDeal button').forEach(function (b) {
      b.addEventListener('click', function () {
        deal = b.getAttribute('data-deal');
        $$('#fDeal button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
    var areaSel = $('#fLoc');
    var areas = [];
    U.forEach(function (u) { if (u.area && areas.indexOf(u.area) < 0) areas.push(u.area); });
    areaSel.innerHTML = '<option value="all">كل المناطق</option>' + areas.map(function (k) {
      return '<option value="' + k + '">' + areaAr(k) + '</option>';
    }).join('');

    $('#applyFilters').addEventListener('click', function () {
      var q = new URLSearchParams();
      q.set('deal', deal);
      if (areaSel.value !== 'all') q.set('area', areaSel.value);
      var secs = Object.keys(chosen);
      if (secs.length === 1) q.set('sector', secs[0]);
      var min = $('#pMin').value, max = $('#pMax').value;
      if (min) q.set('min', min);
      if (max) q.set('max', max);
      var beds = $('#fBeds button[aria-pressed="true"]');
      if (beds && beds.getAttribute('data-beds') !== 'any') q.set('beds', beds.getAttribute('data-beds'));
      location.href = 'map.html?' + q.toString();
    });
    $$('#fBeds button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#fBeds button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
  }

  /* ---------------- assistant ---------------- */
  function assistantScreen() {
    var m = U.filter(function (u) { return u.area === 'newcairo' && (u.beds || 0) >= 3 && u.deal === 'sale' && u.price <= 7000000; })
      .sort(function (a, b) { return a.price - b.price; });
    if (!m.length) m = U.filter(function (u) { return u.area === 'newcairo' && u.deal === 'sale'; })
      .sort(function (a, b) { return a.price - b.price; });
    var two = m.slice(0, 2);
    $('#thread').innerHTML =
      '<div class="bub bot">مساء الخير. أنا مساعد ريتيك. أقدر أدور لك على وحدة، أقولك الأسعار في منطقة، أو أوصلك بفريق R-TECH.</div>'
      + '<div class="bub me">عايز شقة 3 غرف في القاهرة الجديدة لحد 7 مليون</div>'
      + '<div class="bub bot">' + L.t('لقيت ', 'Found ') + '<b>' + (m.length || '—') + '</b>' + L.t(' وحدة في القاهرة الجديدة. أرخصهم ', ' units in New Cairo. Cheapest ') + (m[0] ? priceTxt(m[0]) : '—') + '.'
      + '<div style="display:grid;gap:7px;margin-block-start:9px">'
      + two.map(function (u) {
          return '<a class="mini" href="' + url(u) + '"><img src="' + img(u) + '" width="56" height="44" loading="lazy" alt="">'
            + '<div><b>' + priceTxt(u) + '</b><span>' + typeName(u) + ' ' + u.size + m2() + ' · ' + (u.compound || areaAr(u.area)) + '</span></div></a>';
        }).join('')
      + '</div></div>'
      + '<div class="bub bot">تحب أفلتر أكتر؟ السعر، المساحة، أو الاستلام؟</div>';

    var form = $('#chatForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = $('#chatText').value.trim();
      if (!v) return;
      $('#thread').insertAdjacentHTML('beforeend', '<div class="bub me">' + v.replace(/[<>&]/g, '') + '</div>');
      $('#chatText').value = '';
      $('#thread').insertAdjacentHTML('beforeend',
        '<div class="bub bot">ده عرض للشكل في الديمو. المساعد الحقيقي لسه مش متوصل — بنجهزه على نفس البيانات.</div>');
      window.scrollTo(0, document.body.scrollHeight);
    });
    $$('#chatSugg button').forEach(function (b) {
      b.addEventListener('click', function () { $('#chatText').value = b.textContent; form.dispatchEvent(new Event('submit')); });
    });
  }

  /* ---------------- add property ---------------- */
  function addScreen() {
    var deal = 'sale';
    $$('#aDeal button').forEach(function (b) {
      b.addEventListener('click', function () {
        deal = b.getAttribute('data-deal');
        $$('#aDeal button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
    $('#aType').innerHTML = '<option value="">' + L.t('اختار النوع', 'Choose a type') + '</option>' + I.sectors.map(function (s) {
      return '<option value="' + s.key + '">' + (L.en() ? s.en : s.ar + ' · ' + s.en) + '</option>';
    }).join('');
    var step = 1, stepMax = $$('#aSteps .s').length;
    function paintSteps() {
      $$('#aSteps .s').forEach(function (el, i) { el.setAttribute('data-on', i < step ? '1' : '0'); });
      $('#aNext').textContent = step === stepMax ? L.t('إرسال الطلب', 'Send request') : 'Next';
    }
    paintSteps();
    $('#aNext').addEventListener('click', function () {
      if (step < stepMax) { step++; paintSteps(); }
      $('#aNote').textContent = step === stepMax
        ? L.t('ده استلام، مش نشر. بنراجع البيانات وبنتكلم معاك على واتساب.', 'This is a submission, not a listing. We review the details and message you on WhatsApp.')
        : L.t('ده استلام، مش نشر. بنراجع البيانات وبنتكلم معاك على واتساب في الآخر.', 'This is a submission, not a listing. We review the details and message you on WhatsApp.');
    });
    $('#uploadBtn').addEventListener('click', function () { $('#aFile').click(); });
    $('#aFile').addEventListener('change', function () {
      var c = $('#aFile').files.length;
      $('#uploadHint').textContent = c ? (c + L.t(' صورة جاهزة للرفع', ' photos ready to upload')) : L.t('اسحب الصور أو اختار من الجهاز', 'Drag photos here or choose from your device');
    });
  }

  /* ---------------- dashboard ---------------- */
  function dashboardScreen() {
    var mine = U.slice(0, 3);
    var states = L.en() ? [['on', 'Published'], ['rev', 'In review'], ['', 'Draft']] : [['on', 'منشور'], ['rev', 'قيد المراجعة'], ['', 'مسودة']];
    $('#myList').innerHTML = mine.map(function (u, i) {
      var st = states[i % states.length];
      return '<a class="lrow" href="' + url(u) + '">' + (img(u) ? '<img src="' + img(u) + '" width="58" height="46" loading="lazy" alt="">' : '')
        + '<div><h4>' + typeName(u) + ' ' + u.size + m2() + ' · ' + areaAr(u.area) + '</h4>'
        + '<p>' + priceTxt(u) + ' · ' + (u.imgs || []).length + L.t(' صور', ' photos') + '</p></div>'
        + '<span class="pill ' + st[0] + '" style="margin-inline-start:auto">' + st[1] + '</span></a>';
    }).join('');
  }

  /* ---------------- saved ---------------- */
  function savedScreen() {
    var grid = $('#savedGrid');
    var picks = U.filter(function (u) { return u.deal === 'sale' && u.imgs && u.imgs.length; }).slice(2, 6);
    grid.innerHTML = picks.map(pcard).join('');
    $$('#savedTabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#savedTabs button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        var searches = b.getAttribute('data-tab') === 'searches';
        grid.hidden = searches;
        $('#savedEmpty').hidden = !searches;
      });
    });
  }

  /* ---------------- profile ---------------- */
  function profileScreen() {
    var sw = $('#notifSwitch');
    if (sw) sw.addEventListener('click', function () {
      sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true'));
    });
  }

  /* ---------------- boot ---------------- */
  document.addEventListener('click', function (e) {
    var f = e.target.closest ? e.target.closest('[data-fav]') : null;
    if (!f) return;
    e.preventDefault();
    f.setAttribute('aria-pressed', String(f.getAttribute('aria-pressed') !== 'true'));
  });

  function parallax() {
    var im = document.querySelector('.hero');
    if (!im || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, 420);
        im.style.backgroundPositionY = (44 - y * 0.03).toFixed(1) + '%';
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------------- v14 motion layer ----------------
     Every class below is added from here, never from the HTML, so with JS off
     the page renders exactly as v13 does and nothing is left hidden. */
  function countUp(el) {
    var raw = (el.textContent || '').trim();
    var m = raw.match(/^([0-9]+(?:\.[0-9]+)?)([A-Za-z]*)$/);
    if (!m) return;
    var end = parseFloat(m[1]), suf = m[2] || '', dec = (m[1].split('.')[1] || '').length, t0 = 0, dur = 700;
    el.textContent = (0).toFixed(dec) + suf;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      if (p < 1) { el.textContent = (end * e).toFixed(dec) + suf; requestAnimationFrame(step); }
      else { el.textContent = raw; }
    }
    requestAnimationFrame(step);
  }

  function motion() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        $$('.pcard', e.target).forEach(function (c) { c.classList.add('in'); });
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 }) : null;
    var groups = [];
    $$('.pcard').forEach(function (c) { if (groups.indexOf(c.parentNode) < 0) groups.push(c.parentNode); });
    groups.forEach(function (g) {
      var cards = $$('.pcard', g);
      cards.forEach(function (c, i) {
        c.style.setProperty('--d', (Math.min(i, 6) * 50) + 'ms');
        c.classList.add('rv');
      });
      /* commit the hidden state before anything can reveal it, or the transition is skipped */
      void g.offsetHeight;
      if (io) io.observe(g); else cards.forEach(function (c) { c.classList.add('in'); });
    });
    /* safety net: whatever is on screen at load is shown even if the observer never reports */
    function inView(g) {
      var r = g.getBoundingClientRect();
      return r.top < (window.innerHeight || 0) && r.bottom > 0;
    }
    function flush() {
      groups.forEach(function (g) { if (inView(g)) $$('.pcard', g).forEach(function (c) { c.classList.add('in'); }); });
    }
    setTimeout(flush, 700);
    window.addEventListener('scroll', function () { flush(); }, { passive: true, once: true });
    $$('.stats3 .st b').forEach(countUp);
    var h = document.querySelector('.sec13-h h2');
    if (h) h.classList.add('shine');
  }


  shell();
  if (window.RT_LANG && window.RT_LANG.apply) window.RT_LANG.apply();
  var page = document.body.getAttribute('data-page');
  ({ home: home, map: mapScreen, unit: unitScreen, filters: filtersScreen, assistant: assistantScreen,
     add: addScreen, dashboard: dashboardScreen, saved: savedScreen, profile: profileScreen }[page] || function () {})();
  if (window.RT_LANG && window.RT_LANG.apply) window.RT_LANG.apply();
  parallax();
  motion();
})();
