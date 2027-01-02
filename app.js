/* R-TECH v12 — the nine screens, rendered from the same unit dataset the rest of the site uses. */
(function () {
  var I = window.RT_ICONS;
  var U = (window.RT_UNITS || []).slice();
  var IMG = 'demo/';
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
  function q() { return new URLSearchParams(location.search); }
  /* one matcher for the map, the results page and the filters, so they can never disagree */
  function match(u, p) {
    var deal = p.get('deal') || 'sale';
    if (deal === 'sale' && u.deal !== 'sale') return false;
    if (deal === 'rent' && u.deal !== 'rent') return false;
    if (deal === 'invest' && (u.deal === 'rent' || (u.sector !== 'commercial' && u.sector !== 'admin'))) return false;
    var sector = p.get('sector');
    if (sector && u.sector !== sector) return false;
    var area = p.get('area');
    if (area && area !== 'all' && u.area !== area) return false;
    var min = Number(p.get('min')) || 0, max = Number(p.get('max')) || 0;
    if (min && u.price < min) return false;
    if (max && u.price > max) return false;
    var beds = Number(p.get('beds')) || 0;
    if (beds && (u.beds || 0) < beds) return false;
    var kw = (p.get('q') || '').trim().toLowerCase();
    if (kw) {
      var hay = [u.code, u.typeAr, u.compound, u.district, areaArOnly(u.area), areaEn(u.area)].join(' ').toLowerCase();
      if (hay.indexOf(kw) < 0) return false;
    }
    return true;
  }
  function sortUnits(list, how) {
    var c = list.slice();
    if (how === 'cheap') c.sort(function (a, b) { return a.price - b.price; });
    else if (how === 'dear') c.sort(function (a, b) { return b.price - a.price; });
    else if (how === 'big') c.sort(function (a, b) { return b.size - a.size; });
    else c.sort(function (a, b) { return (b.imgs || []).length - (a.imgs || []).length || a.price - b.price; });
    return c;
  }
  function qsLabel(p) {
    var bits = [];
    var deal = p.get('deal');
    bits.push(deal === 'rent' ? 'إيجار' : deal === 'invest' ? 'استثمار' : 'بيع');
    if (p.get('area') && p.get('area') !== 'all') bits.push(areaArOnly(p.get('area')));
    if (p.get('sector')) {
      var sec = I.sectors.filter(function (x) { return x.key === p.get('sector'); })[0];
      if (sec) bits.push(sec.ar);
    }
    if (p.get('max')) bits.push('لحد ' + (Number(p.get('max')) / 1000000) + ' مليون');
    if (p.get('beds')) bits.push(p.get('beds') + '+ غرف');
    if (p.get('q')) bits.push('«' + p.get('q') + '»');
    return bits.join(' · ');
  }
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
      + (hot ? '<span class="hot-tag" dir="ltr">Hot deal 🔥</span>' : '')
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
      /* one label, in Arabic: the English caption under each tab read as a second language
         on the same bar and the team bar next door is Arabic only */
      /* his drawing carries both lines: the Arabic label with the English caption under it */
      var tab = function (href, icon, ar, en, key, dot) {
        var cur = page === key && !(document.body.hasAttribute('data-admin') && key === 'profile');
        return '<a class="tab" href="' + href + '"' + (cur ? ' aria-current="page"' : '') + '>'
          + I[icon] + (dot ? '<i class="dot"></i>' : '')
          + '<span class="lbl">' + ar + '</span><span class="en">' + en + '</span></a>';
      };
      var unseen = (window.RT_STORE && window.RT_STORE.unseen && window.RT_STORE.unseen()) > 0;
      tb.innerHTML = tab('index.html', 'home', 'الرئيسية', 'Home', 'home')
        + tab('saved.html', 'heart', 'مفضلاتي', 'Saved', 'saved')
        + '<a class="mic" href="assistant.html" aria-label="بحث صوتي"><span class="mcirc">' + I.mic + '</span><b>بحث صوتي</b></a>'
        + tab('notifications.html', 'bell', 'التنبيهات', 'Notifications', 'notifications', unseen)
        + tab('profile.html', 'user', 'حسابي', 'My Account', 'profile');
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
        location.href = searchHref($('#kw').value.trim());
      });
    }
    bindVoice($('#kwMic'), $('#kw'), function (t) { location.href = searchHref(t); }, $('#kwNote'));
    var f = $('#featured');
    var gates = $$('.gates .gate');
    function dealOf(g) { var m = (g.getAttribute('href') || '').match(/deal=([a-z]+)/); return m ? m[1] : 'rent'; }
    function activeDeal() {
      for (var i = 0; i < gates.length; i++) if (gates[i].classList.contains('on')) return dealOf(gates[i]);
      return 'rent';
    }
    /* the row is a tour of the city, not a list of one building: one unit per
       area, the newest published one there, so the newest areas come first */
    function publishedAt(u) { return u.publishedAt ? (Date.parse(u.publishedAt) || 0) : 0; }
    function newestFirst(a, b) { return publishedAt(b) - publishedAt(a); }
    function onePerArea(list, limit) {
      var out = [], used = {};
      for (var i = 0; i < list.length && out.length < limit; i++) {
        var u = list[i];
        if (used[u.area]) continue;
        out.push(u); used[u.area] = 1;
      }
      return out;
    }
    function featured(deal) {
      if (!f) return;
      var list = U.filter(function (u) {
        if (deal === 'rent') return u.deal === 'rent';
        if (deal === 'sale') return u.deal !== 'rent';
        return u.deal !== 'rent' && (u.sector === 'commercial' || u.sector === 'admin');
      }).sort(newestFirst);
      var picks = onePerArea(list, 6);
      /* a gate with nothing behind it yet still gets the newest published
         units: real rows from the database, never a stand-in */
      if (!picks.length) {
        picks = onePerArea(U.filter(function (x) { return !!x.code; }).sort(newestFirst), 6);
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
    var area = q.get('area') || 'all';
    var out = U.filter(function (u) { return match(u, q); });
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

    /* the search box on the map: typing or speaking lands on the same filters */
    var si = $('#mapSearch');
    function goSearch(kw) {
      var o = parseAsk(kw), nq = new URLSearchParams(location.search);
      ['area', 'beds', 'max', 'q'].forEach(function (k) { nq.delete(k); });
      if (o.ok) {
        if (o.area) nq.set('area', o.area);
        if (o.dealSet) nq.set('deal', o.deal);
        if (o.beds) nq.set('beds', o.beds);
        if (o.max) nq.set('max', o.max);
      } else if (kw) nq.set('q', kw);
      location.search = nq.toString();
    }
    if (si) {
      si.value = q.get('q') || '';
      si.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); goSearch(si.value.trim()); } });
    }
    bindVoice($('#mapMic'), si, goSearch, $('#mapNote'));

    var counts = {};
    AREAS.forEach(function (a) { counts[a.ar] = 0; });
    out.forEach(function (u) {
      // the key, not the Arabic label: the map calls the coast 'الساحل' and the
      // area list calls it 'الساحل الشمالي', and a coast unit counted 0
      var a = AREAS.filter(function (x) { return x.areaKey === u.area; })[0];
      if (a) counts[a.ar]++;
    });
    drawMap(counts, area);

    var list = out.slice(0, 6);
    var more = out.length - list.length;
    $('#mapSheet').innerHTML = list.length
      ? list.map(pcard).join('')
        + (more > 0 ? '<a class="more" href="listings.html?' + q.toString() + '">شوف الـ' + out.length + ' وحدة كلهم ' + I.chevL + '</a>' : '')
      : '<div class="empty" style="margin:6px 0"><b>مفيش وحدات بالفلتر ده</b><p>جرّب منطقة تانية أو وسّع السعر.</p><a class="btn-line" href="filters.html">غيّر الفلاتر</a></div>';
    /* it counts photos: one photo is not a gallery, and a unit with none must
       not print "1/0" */
    var shots = list.length ? (list[0].imgs || []).length : 0;
    var sc = $('#shotCount');
    if (sc) { sc.textContent = shots > 1 ? '1/' + shots : ''; sc.hidden = shots < 2; }
  }


  /* ---------------- map: real OpenStreetMap tiles, no key ---------------- */
  /* chip = the label's right edge and its vertical centre, in map-container pixels (375px wide map) */
  var AREAS = [
    { ar: 'العاصمة الإدارية', areaKey: 'capital', en: 'New Capital',    ll: [30.005, 31.735], chip: [196, 210] },
    { ar: 'مستقبل سيتي', areaKey: 'mostakbal',      en: 'Mostakbal City', ll: [30.085, 31.635], chip: [196, 140] },
    { ar: 'القاهرة الجديدة', areaKey: 'newcairo',  en: 'New Cairo',      ll: [30.030, 31.470], chip: [196, 184] },
    { ar: 'الشيخ زايد', areaKey: 'zayed',       en: 'Sheikh Zayed',   ll: [30.010, 30.975], chip: [130, 150] },
    { ar: '6 أكتوبر', areaKey: 'october',         en: '6th of October', ll: [29.928, 30.918], chip: [130, 195] },
    { ar: 'الساحل', areaKey: 'coast',           en: 'North Coast',    ll: [30.950, 28.750], chip: [90, 62] },
    { ar: 'العين السخنة', areaKey: 'sokhna',     en: 'Ain Sokhna',     ll: [29.600, 32.330], chip: [320, 240] },
    { ar: 'العبور', areaKey: 'obour',           en: 'El Obour',       ll: [30.220, 31.470], chip: [196, 118] },
    { ar: 'الشروق', areaKey: 'shorouk',           en: 'El Shorouk',     ll: [30.145, 31.620], chip: [196, 162] }
  ];
  var rtMap = null;
  function drawMap(counts, currentArea) {
    counts = counts || {};
    var el = document.getElementById('rtMap');
    if (!el || !window.L || rtMap) return;
    rtMap = window.L.map(el, { zoomControl: false, scrollWheelZoom: false, attributionControl: false, worldCopyJump: false });
    window.L.control.attribution({ prefix: false }).addTo(rtMap);
    window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 16
    }).addTo(rtMap);
    rtMap.fitBounds(window.L.latLngBounds(AREAS.map(function (a) { return a.ll; })), { padding: [44, 52] });
    var hub = AREAS[2].ll;
    AREAS.forEach(function (a) {
      if (a.ll === hub) return;
      window.L.polyline([hub, a.ll], { color: '#E6B94F', weight: 1, opacity: .38, dashArray: '3 5' }).addTo(rtMap);
    });
    /* labels are placed in fixed slots around the cluster and joined to their pin by a hairline;
       markers wait for the container to have its final size so the pixel offsets are true */
    rtMap.invalidateSize();
    AREAS.forEach(function (a, i) {
      var c = counts[a.ar] || 0;
      var icon = window.L.divIcon({
        className: 'rtpin' + (c ? '' : ' is-off'),
        html: '<span class="rtpin-dot' + (currentArea && currentArea === a.areaKey ? ' sel' : '') + '"></span>'
          + '<span class="rtpin-lead"></span>'
          + '<span class="rtpin-l"><b>' + a.ar + '</b><i>' + a.en + '</i><u>' + c + '</u></span>',
        iconSize: null, iconAnchor: [5, 5]
      });
      var mk = window.L.marker(a.ll, { icon: icon, keyboard: false, title: a.ar + ' — ' + a.en + ' · ' + c }).addTo(rtMap);
      mk.__area = a;
      mk.on('click', function () {
        var nq = new URLSearchParams(location.search);
        nq.set('area', a.areaKey);
        location.search = nq.toString();
      });
    });
    function layoutLabels() {
      AREAS.forEach(function (a) {
        var p = rtMap.latLngToContainerPoint(window.L.latLng(a.ll[0], a.ll[1]));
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
    var u = code ? U.filter(function (x) { return x.code === code; })[0] : U[0];
    if (!u) {
      /* a unit that is not published (or was unpublished since the link was
         shared) is not in the list: say so instead of showing another unit */
      document.title = L.t('الوحدة مش متاحة', 'Unit not available') + ' · ريتيك';
      $('#unitRoot').innerHTML = '<div class="pad"><div class="empty">'
        + '<span data-icon="info" data-size="26"></span>'
        + '<b>' + L.t('الوحدة دي مش متاحة', 'This unit is not available') + '</b>'
        + '<p>' + L.t('يمكن تكون اتنشرت خلاص أو لسه مستنية موافقة فريق ريتيك.', 'It may be taken, or still waiting for the R-TECH team to approve it.') + '</p>'
        + '<a class="btn-line" href="map.html">' + L.t('شوف الوحدات المتاحة', 'See the available units') + '</a>'
        + '</div></div>';
      fillIcons($('#unitRoot'));
      return;
    }
    var oi = -1;
    for (var oi2 = 0; oi2 < U.length; oi2++) { if (U[oi2].code === u.code) { oi = oi2; break; } }
    var prevU = oi > 0 ? U[oi - 1] : null;
    var nextU = oi >= 0 && oi < U.length - 1 ? U[oi + 1] : null;
    var imgs = u.imgs || [];
    document.title = u.code + ' · ' + (u.typeAr || '') + ' · ريتيك';
    var fee = L.en()
      ? (u.deal === 'rent' ? '<b>Half a month</b> from the tenant, after signing' : '<b>1%</b> from the buyer, after the deal closes')
      : (u.deal === 'rent' ? 'على المستأجر <b>نص شهر</b> بعد التعاقد' : 'على المشتري <b>1%</b> بعد ما الصفقة تخلص');
    $('#unitRoot').innerHTML =
      '<div class="ugrid2">'
      + '<div class="gal">'
      + (img(u, 0) ? '<img id="galImg" src="' + img(u, 0) + '" width="1000" height="750" alt="' + typeName(u) + ' ' + u.size + m2() + (L.en() ? ' in ' : ' في ') + areaAr(u.area) + '">' : '')
      + '<div class="badges"></div>'
      + (imgs.length ? '<div class="count" id="galCount">1/' + imgs.length + '</div>' : '')
      + (imgs.length > 1 ? '<button class="nav prev" type="button" aria-label="السابق" data-gal="-1">' + I.chev + '</button>'
        + '<button class="nav next" type="button" aria-label="التالي" data-gal="1">' + I.chevL + '</button>' : '')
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
      + '<div><b>' + L.t('التواصل من خلال فريق R-TECH', 'Contact through the R-TECH team') + '</b><span>' + L.t('مفيش تواصل مباشر مع المالك · No direct owner contact', 'No direct owner contact') + '</span></div>'
      + '<span class="chev" style="margin-inline-start:auto;color:var(--mut2)">' + I.chev + '</span></div>'
      + '</div>'
      + '<label class="consent"><input type="checkbox" id="uConsent"><span>' + L.t('أوافق إن ريتيك تتواصل معايا على واتساب بخصوص الوحدة دي.', 'I agree R-TECH contacts me on WhatsApp about this unit.') + '</span></label>'
      + '<p class="legal" id="uConsentNote" role="status" aria-live="polite"></p>'
      + '<div class="ucta">'
      + '<button class="btn-gold btn-block" type="button" id="uWa">' + I.wa + ' للتواصل</button>'
      + '<button class="btn-line" type="button" id="reqOpen">' + I.cal + ' اطلب معاينة</button>'
      + '<button class="fav-big" type="button" id="favBig" data-fav="' + u.code + '" aria-pressed="' + (window.RT_STORE && window.RT_STORE.isSaved(u.code) ? 'true' : 'false') + '" aria-label="حفظ الوحدة">' + I.heart + '</button>'
      + '</div>'
      + '<div class="rsheet" id="rsheet" hidden><div class="rsheet-in">'
      + '<b>اطلب معاينة · ' + u.code + '</b>'
      + '<p class="mut">اختار اليوم، وفريق ريتيك يأكدلك الميعاد على واتساب.</p>'
      + '<div class="chips" id="rDays">'
      + '<button class="chip" type="button" data-day="بكرة" aria-pressed="true">بكرة</button>'
      + '<button class="chip" type="button" data-day="بعد بكرة" aria-pressed="false">بعد بكرة</button>'
      + '<button class="chip" type="button" data-day="الأسبوع ده" aria-pressed="false">الأسبوع ده</button>'
      + '</div>'
      + '<div class="field" style="margin-block-start:10px"><label for="rName">اسمك</label>'
      + '<input id="rName" autocomplete="name" dir="rtl" placeholder="الاسم"></div>'
      + '<div class="field" style="margin-block-start:8px"><label for="rPhone">موبايلك · واتساب</label>'
      + '<input id="rPhone" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="01xxxxxxxxx"></div>'
      + '<div class="field" style="margin-block-start:8px"><label for="rNote">ملاحظة (اختياري)</label>'
      + '<input id="rNote" placeholder="مثال: بعد العصر" dir="rtl"></div>'
      + '<label class="consent"><input type="checkbox" id="rConsent"><span>' + L.t('أوافق إن ريتيك تتواصل معايا على واتساب لتأكيد المعاينة.', 'I agree R-TECH contacts me on WhatsApp to confirm the viewing.') + '</span></label>'
      + '<p class="legal" id="rConsentNote" role="status" aria-live="polite"></p>'
      + '<button class="btn-gold btn-block" type="button" id="rSend" style="margin-block-start:10px">ابعت الطلب</button>'
      + '<button class="btn-line btn-block" type="button" id="rCancel" style="margin-block-start:8px">إلغاء</button>'
      + '</div></div>'
      + '<div class="facts">'
      + '<div><span>الكود · Code</span><b dir="ltr">' + u.code + '</b></div>'
      + '<div><span>الحالة · Status</span><b>' + L.t('معروضة', 'Listed') + '</b></div>'
      + '<div><span>الاستلام · Delivery</span><b>' + L.t('فوري', 'Immediate') + '</b></div>'
      + '<div><span>المنطقة · Area</span><b>' + areaAr(u.area) + '</b></div>'
      + (u.compound ? '<div><span>الكمبوند · Compound</span><b>' + u.compound + '</b></div>' : '')
      + (u.district ? '<div><span>الحي · District</span><b dir="ltr">' + u.district + '</b></div>' : '')
      + '</div>'
      + '<div class="feesline">' + L.t('الرسوم: ', 'Fees: ') + fee + L.t(' · مفيش دفع على الموقع', ' · no payment on the site') + '</div>'
      + '<a class="fin-block" href="finishing.html">'
      + '<b>' + L.t('تشطيب أو صيانة الوحدة دي؟', 'Finishing or maintenance for this unit?') + '</b>'
      + '<span>' + L.t('تنفيذ بإشراف R-TECH، بعقود وتقسيط موثّق قبل بدء العمل', 'Delivered under R-TECH supervision, with contracts and a documented instalment plan before work starts') + '</span>'
      + '<em>' + L.t('اعرف أكتر', 'Learn more') + I.chevL + '</em></a>'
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
      + (prevU || nextU ? '<div class="unav">'
        + (prevU ? '<a class="btn-line" href="' + url(prevU) + '">' + I.chev + ' ' + L.t('اللي قبلها', 'Previous') + ' <span class="num" dir="ltr">' + prevU.code + '</span></a>' : '<span></span>')
        + (nextU ? '<a class="btn-line" href="' + url(nextU) + '">' + L.t('اللي بعدها', 'Next') + ' <span class="num" dir="ltr">' + nextU.code + '</span> ' + I.chevL + '</a>' : '<span></span>')
        + '</div>' : '')
      + '</div>';

    /* the dots on the photo: drawn only where this unit has a spot defined and
       a photo to put it on, nothing otherwise */
    if (window.RT_HOTSPOTS && $('#galImg')) window.RT_HOTSPOTS.mount($('#galImg'), u, 0);

    var ua = AREAS.filter(function (a) { return a.areaKey === u.area; })[0];
    if (ua && window.L) {
      var um = window.L.map(document.getElementById('unitMap'), { zoomControl: false, scrollWheelZoom: false,
        dragging: false, attributionControl: false, keyboard: false }).setView(ua.ll, 12);
      window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', { maxZoom: 16 }).addTo(um);
      window.L.circle(ua.ll, { radius: 2600, color: '#D8A94A', weight: 1.5, opacity: .8, fillColor: '#D8A94A', fillOpacity: .12 }).addTo(um);
      window.L.marker(ua.ll, { icon: window.L.divIcon({ className: 'rtpin', html: '<span class="rtpin-dot sel"></span>', iconSize: null, iconAnchor: [5, 5] }), keyboard: false }).addTo(um);
      setTimeout(function () { um.invalidateSize(); }, 200);
    }

    /* phase-0: nothing opens on WhatsApp and no request leaves without the tick */
    var uConsent = $('#uConsent'), uConsentNote = $('#uConsentNote');
    function uNeed() {
      if (uConsent && !uConsent.checked) {
        uConsentNote.textContent = L.t('لازم توافق على التواصل على واتساب الأول.', 'Tick the consent box first.');
        uConsent.focus();
        return true;
      }
      return false;
    }
    if ($('#uWa')) $('#uWa').addEventListener('click', function () {
      if (uNeed()) return;
      window.open(wa(u), '_blank', 'noopener');
    });
    /* the tick itself is the consent: it writes one contact_consents row for
       this unit, and nothing is written while it is not ticked */
    if (uConsent) uConsent.addEventListener('change', function () {
      if (!uConsent.checked || !window.RT_CONSENT) return;
      window.RT_CONSENT.unit(u.code);
      uConsentNote.textContent = L.t('اتسجلت موافقتك.', 'Your consent is recorded.');
    });

    var idx = 0;
    $$('[data-gal]').forEach(function (b) {
      b.addEventListener('click', function () {
        idx = (idx + Number(b.getAttribute('data-gal')) + imgs.length) % imgs.length;
        $('#galImg').src = img(u, idx);
        $('#galCount').textContent = (idx + 1) + '/' + imgs.length;
        if (window.RT_HOTSPOTS && $('#galImg')) window.RT_HOTSPOTS.mount($('#galImg'), u, idx);
      });
    });

    /* request sheet */
    var rs = $('#rsheet'), rday = 'بكرة';
    function openRs() { if (rs) { rs.hidden = false; document.body.classList.add('rs-open'); } }
    function closeRs() { if (rs) { rs.hidden = true; document.body.classList.remove('rs-open'); } }
    if ($('#reqOpen')) $('#reqOpen').addEventListener('click', openRs);
    if (location.hash === '#req') openRs();
    if ($('#rCancel')) $('#rCancel').addEventListener('click', closeRs);
    if (rs) rs.addEventListener('click', function (e) { if (e.target === rs) closeRs(); });
    $$('#rDays .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        rday = b.getAttribute('data-day');
        $$('#rDays .chip').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
    /* the request is a row in the database, not a line on the device: it lands in
       the console's viewing queue with the unit, the name, the number and the day,
       and the number the visitor is given is the one the database issued. */
    if ($('#rSend')) $('#rSend').addEventListener('click', function () {
      var rc = $('#rConsent'), rn = $('#rConsentNote'), btn = $('#rSend');
      if (rc && !rc.checked) {
        rn.textContent = L.t('لازم توافق على التواصل على واتساب الأول.', 'Tick the consent box first.');
        rc.focus();
        return;
      }
      var nameEl = $('#rName'), phoneEl = $('#rPhone');
      var name = (nameEl && nameEl.value || '').trim();
      var phone = (phoneEl && phoneEl.value || '').trim();
      if (name.length < 2) {
        rn.textContent = L.t('اكتب اسمك.', 'Enter your name.');
        if (nameEl) nameEl.focus();
        return;
      }
      if (!/^01[0-9]{9}$/.test(phone.replace(/\s|-/g, ''))) {
        rn.textContent = L.t('اكتب رقم موبايلك، 11 رقم ويبدأ بـ 01.', 'Enter your mobile: 11 digits starting with 01.');
        if (phoneEl) phoneEl.focus();
        return;
      }
      var note = ($('#rNote') || {}).value || '';
      function fail(err) {
        btn.disabled = false;
        btn.textContent = L.t('ابعت الطلب', 'Send the request');
        rn.textContent = (err && err.message) || L.t('مش قادرين نبعت الطلب دلوقتي. جرب تاني.', 'Could not send the request now. Try again.');
      }
      btn.disabled = true;
      btn.textContent = L.t('بنبعت الطلب…', 'Sending…');
      if (!window.RT_VIEWING) { fail(new Error(L.t('الصفحة محتاجة تحديث.', 'This page needs a refresh.'))); return; }
      window.RT_VIEWING({ code: u.code, propertyId: u.id, deal: u.deal, area: u.area,
        day: rday, note: note, name: name, phone: phone, consent: true }).then(function (res) {
        var ref = res && res.code;
        window.RT_STORE.addReq({ code: u.code, kind: 'viewing', day: rday, note: note, ref: ref || '' });
        rs.querySelector('.rsheet-in').innerHTML =
          '<div class="r-ok">' + I.check + '</div>'
          + '<b>' + (res && res.duplicate ? L.t('الطلب ده وصلنا قبل كده', 'We already have this request') : L.t('وصلنا طلبك', 'Request received')) + '</b>'
          + '<p class="mut">' + u.code + ' · ' + L.t('معاينة', 'viewing') + ' ' + rday + '</p>'
          + (ref
            ? '<p class="mut">' + L.t('رقم طلبك', 'Your request number') + ' <span class="num" dir="ltr">' + esc(ref) + '</span></p>'
            : '')
          + '<p class="mut">' + L.t('فريق ريتيك هيكلمك على واتساب يأكد الميعاد.', 'The R-TECH team will message you on WhatsApp to confirm.') + '</p>'
          + '<a class="btn-gold btn-block" href="requests.html" style="margin-block-start:10px">' + L.t('شوف طلباتي', 'My requests') + '</a>'
          + '<button class="btn-line btn-block" type="button" id="rDone" style="margin-block-start:8px">' + L.t('تمام', 'Done') + '</button>';
        $('#rDone').addEventListener('click', closeRs);
        fillIcons(rs);
      }).catch(fail);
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

  function esc(s) {
    return String(s).replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; });
  }

  /* ---------------- voice: speech to text only, nothing else behind it ---------------- */
  /* Arabic letters get normalised before anything is read out of a sentence: people say
     "القاهرة الجديدة" and the recogniser writes it with or without hamza and ta-marbuta. */
  function normAr(s) {
    return String(s || '').toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/\s+/g, ' ').trim();
  }
  var AREA_ALIAS = { 'التجمع': 'newcairo', 'التجمع الخامس': 'newcairo', 'القاهره الجديده': 'newcairo',
    'العاصمه الاداريه': 'capital', 'العاصمه': 'capital', 'مستقبل سيتي': 'mostakbal', 'زايد': 'zayed',
    'اكتوبر': 'october', 'الساحل الشمالي': 'coast', 'الساحل': 'coast', 'السخنه': 'sokhna',
    'العين السخنه': 'sokhna', 'العبور': 'obour', 'الشروق': 'shorouk' };

  /* reads the words people actually say: rooms, area, rent or sale, and a price */
  function parseAsk(text) {
    var t = normAr(text), o = { raw: String(text || ''), ok: false };
    var best = '';
    Object.keys(AREA).forEach(function (k) {
      var nm = normAr(AREA[k]);
      if (t.indexOf(nm) >= 0 && nm.length > best.length) { best = nm; o.area = k; }
    });
    if (!o.area) {
      Object.keys(AREA_ALIAS).forEach(function (a) {
        if (!o.area && t.indexOf(normAr(a)) >= 0) o.area = AREA_ALIAS[a];
      });
    }
    if (/ايجار|للايجار|استاجر|استئجار|اجار/.test(t)) { o.deal = 'rent'; o.dealSet = true; }
    else if (/بيع|للبيع|اشتري|شرا/.test(t)) { o.deal = 'sale'; o.dealSet = true; }
    var b = t.match(/([0-9]{1,2})\s*(?:غرفه|غرف|اوضه|اوض|نوم)/) || t.match(/(?:غرفه|غرف|اوضه|اوض)\s*([0-9]{1,2})/);
    if (b) o.beds = Number(b[1]);
    else if (/غرفتين|غرفتان/.test(t)) o.beds = 2;
    else if (/غرفه واحده|اوضه واحده/.test(t)) o.beds = 1;
    var m = t.match(/([0-9]+(?:[.,][0-9]+)?)\s*(?:مليون|مليون جنيه)/);
    if (m) o.max = Math.round(parseFloat(m[1].replace(',', '.')) * 1000000);
    else {
      var th = t.match(/([0-9]+)\s*(?:الف|الف جنيه)/);
      if (th) o.max = Number(th[1]) * 1000;
    }
    o.ok = !!(o.area || o.beds || o.max || o.dealSet);
    return o;
  }

  var VOICE = (function () {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var MSG = {
      unsupported: ['الميك مش بيشتغل في المتصفح ده. جرّب Chrome، أو اكتب طلبك.', 'Voice does not work in this browser. Try Chrome, or type your request.'],
      'not-allowed': ['محتاج إذن الميك. اسمح بالميك من إعدادات المتصفح وجرّب تاني.', 'Microphone permission is blocked. Allow the mic in your browser settings and try again.'],
      'service-not-allowed': ['المتصفح رافض خدمة الصوت. اسمح بالميك من الإعدادات.', 'The browser refused the speech service. Allow the mic in settings.'],
      'no-speech': ['مسمعتش حاجة. اتكلم وبعدين استنى لحظة.', 'I did not hear anything. Speak, then pause.'],
      'audio-capture': ['مفيش ميك متاح على الجهاز ده.', 'No microphone was found on this device.'],
      network: ['النت قطع وأنا بسمع. جرّب تاني.', 'The connection dropped while listening. Try again.'],
      'language-not-supported': ['العربي مش مدعوم في المتصفح ده. اكتب طلبك.', 'Arabic speech is not supported in this browser. Type your request.'],
      aborted: ['وقفت الاستماع.', 'Listening stopped.'],
      empty: ['مسمعتش كلام. جرّب تاني.', 'I did not catch any words. Try again.']
    };
    return {
      supported: function () { return !!SR; },
      message: function (k) { var m = MSG[k] || MSG.empty; return L.t(m[0], m[1]); },
      start: function (o) {
        if (!SR) { o.onError('unsupported'); return null; }
        var r = new SR(), said = '', got = false, failed = false;
        r.lang = 'ar-EG'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
        r.onstart = function () { if (o.onStart) o.onStart(); };
        r.onresult = function (e) {
          var interim = '';
          for (var i = e.resultIndex; i < e.results.length; i++) {
            var t = e.results[i][0].transcript;
            if (e.results[i].isFinal) { said += ' ' + t; got = true; }
            else interim += t;
          }
          if (interim && o.onInterim) o.onInterim(interim);
        };
        r.onerror = function (e) { failed = true; if (o.onError) o.onError(e.error || 'empty'); };
        r.onend = function () {
          if (got && said.trim()) { if (o.onFinal) o.onFinal(said.trim()); return; }
          if (!failed && o.onError) o.onError('empty');
        };
        try { r.start(); } catch (err) { failed = true; if (o.onError) o.onError('empty'); }
        return r;
      }
    };
  })();

  /* one mic behaviour for the assistant and both search boxes */
  function bindVoice(btn, input, onText, note) {
    if (!btn) return;
    var rec = null, live = false;
    function say(msg, kind) {
      if (!note) return;
      note.textContent = msg || '';
      note.setAttribute('data-kind', kind || '');
    }
    function look(on) {
      btn.setAttribute('data-rec', on ? '1' : '0');
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (!VOICE.supported()) {
      btn.setAttribute('data-nosupport', '1');
      btn.setAttribute('aria-label', VOICE.message('unsupported'));
      say(VOICE.message('unsupported'), 'err');
    }
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      if (live && rec) { try { rec.abort(); } catch (err) {} return; }
      if (!VOICE.supported()) { say(VOICE.message('unsupported'), 'err'); return; }
      var base = input ? input.value.trim() : '';
      rec = VOICE.start({
        onStart: function () { live = true; look(true); say(L.t('بسمع… اتكلم', 'Listening… speak')); },
        onInterim: function (t) { if (input) input.value = (base ? base + ' ' : '') + t; },
        onFinal: function (t) {
          live = false; look(false); say('');
          if (input) input.value = (base ? base + ' ' : '') + t;
          onText(t);
        },
        onError: function (k) { live = false; look(false); say(VOICE.message(k), 'err'); }
      });
    });
  }

  /* a typed search and a spoken one end up in the same filters */
  function searchHref(kw) {
    var o = parseAsk(kw), sp = new URLSearchParams();
    if (o.ok) {
      if (o.area) sp.set('area', o.area);
      if (o.dealSet) sp.set('deal', o.deal);
      if (o.beds) sp.set('beds', o.beds);
      if (o.max) sp.set('max', o.max);
    } else if (kw) sp.set('q', kw);
    return 'map.html' + (sp.toString() ? '?' + sp.toString() : '');
  }

  /* ---------------- assistant ---------------- */
  /* the same answer builder serves the canned question, a typed one and a spoken one.
     a filter the person did not ask for is never added, and a count is always the matched count. */
  function bedWord(n) { return L.en() ? (n + ' bedrooms') : (n === 1 ? 'غرفة واحدة' : n === 2 ? 'غرفتين' : n + ' غرف'); }
  function countWord(n) {
    if (L.en()) return n === 0 ? 'Nothing matches' : n === 1 ? 'Found one matching unit' : 'Found ' + n + ' matching units';
    return n === 0 ? 'مفيش ولا وحدة مطابقة' : n === 1 ? 'لقيت وحدة واحدة مطابقة' : n === 2 ? 'لقيت وحدتين مطابقتين' : 'لقيت ' + n + ' وحدات مطابقة';
  }
  function milTxt(v) { return (v / 1000000).toString().replace(/\.0+$/, ''); }
  function askSentence(o) {
    if (o.beds && o.area && o.max && o.deal !== 'rent') {
      return L.t('عايز شقة ' + o.beds + ' غرف في ' + areaAr(o.area) + ' لحد ' + milTxt(o.max) + ' مليون',
        'I want a ' + o.beds + '-bedroom flat in ' + areaAr(o.area) + ' up to ' + milTxt(o.max) + 'M');
    }
    var bits = [];
    if (o.beds) bits.push(bedWord(o.beds));
    if (o.area) bits.push(areaAr(o.area));
    if (o.dealSet || o.deal === 'rent') bits.push(o.deal === 'rent' ? L.t('إيجار', 'rent') : L.t('بيع', 'sale'));
    if (o.max) bits.push(L.t('لحد ' + milTxt(o.max) + ' مليون', 'up to ' + milTxt(o.max) + 'M'));
    return L.t('عايز ', 'I want ') + bits.join(' · ');
  }
  function critLine(o) {
    var bits = [];
    if (o.beds) bits.push(bedWord(o.beds));
    bits.push(o.area ? areaAr(o.area) : L.t('كل المناطق', 'all areas'));
    bits.push(o.deal === 'rent' ? L.t('إيجار', 'rent') : L.t('بيع', 'sale'));
    if (o.max) bits.push(L.t('لحد ' + milTxt(o.max) + ' مليون', 'up to ' + milTxt(o.max) + 'M'));
    return bits.join(' · ');
  }
  function answerHtml(o) {
    var byPrice = function (a, b) { return a.price - b.price; };
    var base = U.filter(function (u) { return (!o.area || u.area === o.area) && u.deal === o.deal; });
    var hit = base.filter(function (u) {
      if (o.beds && !(u.beds && u.beds >= o.beds)) return false;
      if (o.max && u.price > o.max) return false;
      return true;
    }).sort(byPrice);
    /* a unit with no recorded room count is never assumed to have rooms */
    var noBeds = o.beds ? base.filter(function (u) { return !u.beds; }).length : 0;
    var crit = critLine(o);

    function mini(u) {
      /* a unit with no photo gets the card without the frame, the same rule the
         unit page and the compare row already use; an empty src is a broken
         image, not a placeholder */
      var ph = img(u);
      return '<a class="mini" href="' + url(u) + '">' + (ph ? '<img src="' + ph + '" width="56" height="44" loading="lazy" alt="">' : '')
        + '<div><b>' + priceTxt(u) + '</b><span>' + typeName(u) + ' ' + u.size + m2()
        + (u.beds ? ' · ' + bedWord(u.beds) : '') + ' · ' + (u.compound || areaAr(u.area)) + '</span></div></a>';
    }
    function altCard(u, chip, note) {
      return '<div class="altcard"><span class="altchip">' + chip + '</span>' + mini(u)
        + '<div class="altnote">' + note + '</div></div>';
    }

    var out = '';
    if (hit.length) {
      out += '<div class="bub bot"><b>' + countWord(hit.length) + '</b>' + L.t(' للطلب: ' + crit + '. أرخصهم ' + priceTxt(hit[0]) + '.',
        ' for: ' + crit + '. Cheapest ' + priceTxt(hit[0]) + '.')
        + '<div class="altlist">' + hit.slice(0, 2).map(mini).join('') + '</div></div>';
    } else {
      out += '<div class="bub bot"><b>' + countWord(0) + '</b>' + L.t(' — ' + crit + '. مش هعرضلك حاجة قريبة وأقولك إنها إجابتك.',
        ' — ' + crit + '. I will not show you something close and call it your answer.') + '</div>';
      var alts = [];
      if (o.beds) {
        var byB = base.filter(function (u) { return u.beds && u.beds >= o.beds; }).sort(byPrice)[0];
        if (byB) alts.push(altCard(byB,
          L.t(bedWord(o.beds) + ' · بس فوق السعر', bedWord(o.beds) + ' · but over budget'),
          L.t('السعر ' + priceTxt(byB) + (o.max ? '، يعني فوق ' + milTxt(o.max) + ' مليون' : '') + '. الغرف اللي طلبتها موجودة، السعر لأ.',
            'Priced ' + priceTxt(byB) + (o.max ? ', over ' + milTxt(o.max) + 'M' : '') + '. Your bedrooms are there, your price is not.')));
      }
      if (o.max) {
        var byP = base.filter(function (u) { return u.price <= o.max; }).sort(byPrice)[0];
        if (byP) alts.push(altCard(byP,
          L.t('تحت ' + milTxt(o.max) + ' مليون · بس ' + (byP.beds ? bedWord(byP.beds) : 'عدد الغرف مش مسجل'),
            'Under ' + milTxt(o.max) + 'M · but ' + (byP.beds ? bedWord(byP.beds) : 'no room count recorded')),
          L.t('السعر داخل الحد، بس ' + (byP.beds ? 'فيها ' + bedWord(byP.beds) + (o.beds ? ' مش ' + bedWord(o.beds) : '') : 'عدد الغرف مش مسجل عندنا فمش أقدر أأكد الغرف') + '.',
            'The price fits, but it ' + (byP.beds ? 'has ' + bedWord(byP.beds) + (o.beds ? ', not ' + bedWord(o.beds) : '') : 'has no recorded room count, so I cannot confirm the bedrooms') + '.')));
      }
      if (alts.length) {
        out += '<div class="bub bot"><b>' + L.t('أقرب بديل', 'Nearest alternatives') + '</b>'
          + L.t(' — وكل واحد مكتوب فوقه إيه اللي مش مطابق:', ' — each labelled with what it does not match:')
          + '<div class="altlist">' + alts.join('') + '</div></div>';
      }
    }
    if (noBeds) {
      out += '<div class="bub bot note">' + L.t('ملاحظة: ' + noBeds + ' وحدة من ' + base.length + (o.area ? ' في ' + areaAr(o.area) : '') + ' من غير عدد غرف مسجّل، فمش دخلت في الفلتر ده.',
        'Note: ' + noBeds + ' of the ' + base.length + ' units' + (o.area ? ' in ' + areaAr(o.area) : '') + ' have no room count recorded, so they were left out of this filter.') + '</div>';
    }
    out += '<div class="bub bot">' + (o.beds && o.max
      ? L.t('تحب أوسّع السعر أو أقلل عدد الغرف؟', 'Want me to raise the budget or lower the bedrooms?')
      : L.t('تحب أوسّع البحث؟', 'Want me to widen the search?')) + '</div>';
    return out;
  }

  function assistantScreen() {
    var p = q();
    var asked = p.get('ask');
    var o = asked ? parseAsk(asked) : { area: p.get('area') || 'newcairo', deal: p.get('deal') || 'sale',
      beds: Number(p.get('beds')) || 3, max: Number(p.get('max')) || 7000000, ok: true, dealSet: true };
    if (!o.deal) o.deal = 'sale';

    function intro() {
      return '<div class="bub bot">' + L.t('مساء الخير. أنا مساعد ريتيك. أقدر أدور لك على وحدة، أقولك الأسعار في منطقة، أو أوصلك بفريق R-TECH.',
        'Evening. I am the R-TECH assistant. I can search for a unit, tell you prices in an area, or connect you to the R-TECH team.') + '</div>';
    }
    function question(o) { return '<div class="bub me">' + esc(asked || askSentence(o)) + '</div>'; }
    $('#thread').innerHTML = intro() + question(o) + (o.ok ? answerHtml(o) : notUnderstood());

    function notUnderstood() {
      return '<div class="bub bot"><b>' + L.t('مفيش مطابقة', 'No match') + '</b>'
        + L.t(' — مش فهمت الطلب ده. قوللي الغرف والمنطقة والسعر، مثلاً: «3 غرف في القاهرة الجديدة لحد 7 مليون».',
          ' — I could not read that request. Say the bedrooms, the area and the price, for example: “3 bedrooms in New Cairo up to 7M”.') + '</div>';
    }

    /* one answer path: what is spoken and what is typed get the same parser and
       the same answer screen, built from the units the database returned */
    function reply(text) {
      var o2 = parseAsk(text);
      if (!o2.deal) o2.deal = 'sale';
      $('#thread').insertAdjacentHTML('beforeend', '<div class="bub me">' + esc(text) + '</div>');
      $('#thread').insertAdjacentHTML('beforeend', o2.ok ? answerHtml(o2) : notUnderstood());
      window.scrollTo(0, document.body.scrollHeight);
    }

    bindVoice($('#chatMic'), $('#chatText'), function (t) {
      $('#chatText').value = '';
      reply(t);
    }, $('#vNote'));

    var form = $('#chatForm');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = $('#chatText').value.trim();
      if (!v) return;
      $('#chatText').value = '';
      reply(v);
    });
    $$('#chatSugg button').forEach(function (b) {
      b.addEventListener('click', function () { $('#chatText').value = b.textContent; form.dispatchEvent(new Event('submit')); });
    });
  }

  /* ---------------- add property ---------------- */
  /* four real steps: photos + listing type, your details with a code, the location, then review.
     the owner is never asked for size, price or rooms — the team fills those in during review. */
  function addScreen() {
    var deal = 'sale', stepMax = $$('#aSteps .s').length;
    var step = Math.min(Math.max(Number(q().get('step')) || 1, 1), stepMax);
    function priceLabel() {
      var lab = $('#aPriceLab');
      if (lab) lab.innerHTML = (deal === 'rent'
        ? L.t('السعر المطلوب للإيجار', 'Asking rent, per month')
        : L.t('السعر المطلوب للبيع', 'Asking price'))
        + '<small>' + L.t('بالجنيه المصري', 'EGP') + '</small>';
    }
    $$('#aDeal button').forEach(function (b) {
      b.addEventListener('click', function () {
        deal = b.getAttribute('data-deal');
        $$('#aDeal button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        priceLabel();
      });
    });
    priceLabel();
    $('#aArea').innerHTML = '<option value="">' + L.t('اختار المنطقة', 'Choose an area') + '</option>'
      + Object.keys(AREA).map(function (k) { return '<option value="' + k + '">' + areaAr(k) + '</option>'; }).join('');

    function photos() { return $('#aFile').files.length; }
    function reviewHtml() {
      var rows = [
        [L.t('الصور', 'Photos'), photos() ? L.t(photos() + ' صور', photos() + ' photos') : '—'],
        [L.t('نوع الإعلان', 'Listing'), deal === 'rent' ? L.t('إيجار', 'Rent') : L.t('بيع', 'Sale')],
        [L.t('السعر المطلوب', 'Asking price'), '<span class="num" dir="ltr">' + n($('#aPrice').value) + ' EGP' + (deal === 'rent' ? ' / Month' : '') + '</span>'],
        [L.t('الاسم', 'Name'), $('#aName').value.trim() || '—'],
        [L.t('التليفون', 'Phone'), '<span class="num">' + ($('#aPhone').value.trim() || '—') + '</span>'],
        [L.t('المنطقة', 'Area'), $('#aArea').value ? areaAr($('#aArea').value) : '—'],
        [L.t('الكمبوند أو الشارع', 'Compound or street'), $('#aPlace').value.trim() || '—']
      ];
      return rows.map(function (r) {
        return '<div class="row"><div><b>' + r[1] + '</b><div class="sub">' + r[0] + '</div></div></div>';
      }).join('');
    }
    function paint() {
      $$('#aSteps .s').forEach(function (el, i) { el.setAttribute('data-on', i < step ? '1' : '0'); });
      $$('.astep').forEach(function (el) { el.hidden = Number(el.getAttribute('data-step')) !== step; });
      $('#aNext').textContent = step === stepMax ? L.t('إرسال الطلب', 'Send request') : L.t('التالي', 'Next');
      $('#aBack').hidden = step === 1;
      if (step === stepMax) $('#aReview').innerHTML = reviewHtml();
      $('#aNote').textContent = step === stepMax
        ? L.t('ده استلام، مش نشر. بنراجع البيانات وبنتكلم معاك على واتساب.', 'This is a submission, not a listing. We review the details and message you on WhatsApp.')
        : L.t('ده استلام، مش نشر. بنراجع البيانات وبنكلمك على واتساب.', 'This is a submission, not a listing. We review the details and message you on WhatsApp.');
    }
    function stop(msg) { $('#aNote').textContent = msg; return true; }
    paint();

    /* each step checks its own fields, and the send checks all of them again */
    function badHere(which) {
      if (which === 1 && !photos()) return L.t('ارفع صورة واحدة على الأقل قبل ما تكمل.', 'Upload at least one photo before continuing.');
      if (which === 1) {
        var pv = Number($('#aPrice').value);
        if (!(pv > 0)) return L.t('اكتب السعر المطلوب، رقم أكبر من صفر.', 'Enter the asking price: a number above zero.');
      }
      if (which === 2) {
        if ($('#aName').value.trim().length < 3) return L.t('اكتب اسمك.', 'Enter your name.');
        if (!/^01[0-9]{9}$/.test($('#aPhone').value.trim())) return L.t('رقم التليفون لازم 11 رقم ويبدأ بـ 01.', 'The phone number must be 11 digits and start with 01.');
        if (!/^[0-9]{4}$/.test($('#aCode').value.trim())) return L.t('اكتب كود التحقق اللي وصلك، 4 أرقام.', 'Enter the 4-digit code you received.');
      }
      if (which === 3 && !$('#aArea').value) return L.t('اختار المنطقة.', 'Choose the area.');
      return '';
    }
    $('#aNext').addEventListener('click', function () {
      var bad = badHere(step);
      if (bad) return stop(bad);
      if (step === stepMax) {
        for (var k = 1; k <= 3; k++) { var b2 = badHere(k); if (b2) { step = k; paint(); return stop(b2); } }
      }

      if (step === stepMax) {
        if (!$('#aConsent').checked) {
          $('#aConsentNote').textContent = L.t('لازم توافق على التواصل على واتساب قبل الإرسال.', 'Tick the consent box before sending.');
          $('#aConsent').focus();
          return;
        }
        var bits = [$('#aName').value.trim(), $('#aPhone').value.trim(), areaAr($('#aArea').value), $('#aPlace').value.trim()]
          .filter(Boolean).join(' · ');
        function done(code) {
          window.RT_STORE.addReq({ code: code || 'وحدة جديدة', kind: 'listing', day: deal === 'rent' ? 'إيجار' : 'بيع',
            note: bits + (photos() ? ' · ' + photos() + L.t(' صور', ' photos') : '') });
          $('#aNote').innerHTML = '';
          var box = document.createElement('div');
          box.className = 'panel addok';
          box.innerHTML = '<div class="r-ok">' + I.check + '</div><b>وصلنا طلبك</b>'
            + '<p class="mut">' + (code
              ? L.t('كود المتابعة <span class="num" dir="ltr">' + code + '</span>', 'Tracking code <span class="num" dir="ltr">' + code + '</span>')
              : L.t('الطلب اتسجل باسمك ورقمك.', 'The request is saved with your name and number.'))
            + ' — ' + L.t('فريق ريتيك هيراجع البيانات ويكلمك على واتساب. الطلب دلوقتي قيد المراجعة ومش ظاهر للزوار.',
              'The R-TECH team reviews it and messages you on WhatsApp. It is in review and not visible to visitors.') + '</p>'
            + '<a class="btn-line btn-block" href="requests.html">شوف طلباتي</a>';
          $('#aBack').hidden = true;
          $('#aNext').replaceWith(box);
          fillIcons(box);
        }
        /* the request is a row in the database, not a line on the device: the
           tracking code is the one the database issued */
        if (window.RT_INTAKE) {
          var send = $('#aNext');
          send.disabled = true;
          $('#aNote').textContent = L.t('بنسجل طلبك…', 'Sending your request…');
          window.RT_INTAKE({
            name: $('#aName').value.trim(),
            phone: $('#aPhone').value.trim(),
            deal: deal,
            area: $('#aArea').value || null,
            district: $('#aPlace').value.trim() || null,
            price: Number($('#aPrice').value) || null,
            consent: true
          }).then(function (res) {
            done(res && res.code);
          }).catch(function (err) {
            send.disabled = false;
            $('#aNote').textContent = (err && err.message)
              || L.t('مش قادرين نسجل الطلب دلوقتي. جرب تاني.', 'Could not send the request now. Try again.');
          });
          return;
        }
        done(null);
        return;
      }
      step++; paint();
      window.scrollTo(0, 0);
    });
    $('#aBack').addEventListener('click', function () { if (step > 1) { step--; paint(); window.scrollTo(0, 0); } });

    $('#aSendCode').addEventListener('click', function () {
      $('#aOtpNote').textContent = /^01[0-9]{9}$/.test($('#aPhone').value.trim())
        ? L.t('ده عرض للشكل في الديمو — الكود مش بيتبعت فعلاً. اكتب أي 4 أرقام وكمّل.',
            'This is a demo of the shape — no code is actually sent. Type any 4 digits to continue.')
        : L.t('اكتب رقم التليفون الأول، 11 رقم ويبدأ بـ 01.', 'Enter the phone number first: 11 digits starting with 01.');
    });
    $('#uploadBtn').addEventListener('click', function () { $('#aFile').click(); });
    $('#aFile').addEventListener('change', function () {
      var c = photos();
      $('#uploadHint').textContent = c ? (c + L.t(' صورة جاهزة للرفع', ' photos ready to upload')) : L.t('اسحب الصور أو اختار من الجهاز', 'Drag photos here or choose from your device');
    });
  }

  /* ---------------- notifications ---------------- */
  function when(iso) {
    var t = new Date(iso), d = new Date();
    var mins = Math.round((d - t) / 60000);
    if (mins < 1) return 'دلوقتي';
    if (mins < 60) return 'قبل ' + mins + ' دقيقة';
    var hrs = Math.round(mins / 60);
    if (hrs < 24) return 'قبل ' + hrs + ' ساعة';
    var days = Math.round(hrs / 24);
    if (days === 1) return 'امبارح';
    if (days < 7) return 'قبل ' + days + ' أيام';
    return t.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
  }
  function notificationsScreen() {
    var st = window.RT_STORE, items = [];
    st.reqs().forEach(function (r) {
      var u = U.filter(function (x) { return x.code === r.code; })[0];
      items.push({ t: r.when, icon: 'cal', title: 'طلب معاينة ' + r.code + ' · ' + (r.day || ''),
        sub: u ? (u.typeAr + ' ' + u.size + ' م² · ' + areaArOnly(u.area)) : '', href: u ? url(u) : 'requests.html' });
    });
    st.saved().forEach(function (c) {
      var u = U.filter(function (x) { return x.code === c; })[0];
      if (!u) return;
      items.push({ t: st.savedAt(c), icon: 'heart',
        title: 'حفظت الوحدة ' + c, sub: u.typeAr + ' ' + u.size + ' م² · ' + areaArOnly(u.area), href: url(u) });
    });
    items.push({ t: new Date().toISOString(), icon: 'sparkle', title: 'أهلاً في ريتيك',
      sub: 'وحدات استلام فوري · 0% من المالك', href: 'map.html' });
    var list = $('#notifList');
    if (list) {
      list.innerHTML = items.map(function (it) {
        return '<a class="lrow nrow" href="' + it.href + '">'
          + '<span class="nicon">' + (I[it.icon] || I.bell) + '</span>'
          + '<div><h4>' + it.title + '</h4><p>' + it.sub + '</p></div>'
          + '<span class="when">' + (it.t ? when(it.t) : '') + '</span></a>';
      }).join('');
    }
    if ($('#notifEmpty')) $('#notifEmpty').hidden = items.length > 1;
    if (items.length === 1 && list) list.innerHTML = '';
    st.markSeen();
  }

  /* ---------------- saved ---------------- */
  function savedScreen() {
    var st = window.RT_STORE;
    var grid = $('#savedGrid'), empty = $('#savedEmpty');
    function props() {
      var picks = st.saved().map(function (c) { return U.filter(function (x) { return x.code === c; })[0]; })
        .filter(Boolean);
      grid.hidden = false;
      empty.hidden = !!picks.length;
      if (!picks.length) {
        empty.innerHTML = '<b>مفيش وحدات محفوظة</b><p>دوس على القلب في أي وحدة وهتلاقيها هنا.</p><a class="btn-line" href="map.html">شوف الوحدات</a>';
        grid.innerHTML = '';
        fillIcons(empty);
        return;
      }
      grid.innerHTML = picks.map(pcard).join('');
      markSaved();
    }
    function searches() {
      var list = st.searches();
      grid.hidden = true;
      empty.hidden = !!list.length;
      if (!list.length) {
        empty.innerHTML = '<b>مفيش بحثات محفوظة</b><p>من صفحة النتائج اضغط «حفظ البحث» وهتلاقيه هنا.</p><a class="btn-line" href="map.html">ابحث</a>';
        fillIcons(empty);
        return;
      }
      empty.hidden = true;
      grid.hidden = false;
      grid.className = '';
      grid.innerHTML = '<div class="panel">' + list.map(function (s2) {
        return '<div class="row srow"><a href="listings.html?' + s2.qs + '"><b>' + s2.label + '</b>'
          + '<em>' + when(s2.when) + '</em></a>'
          + '<button type="button" class="del" data-drop="' + s2.qs + '" aria-label="امسح البحث">' + I.x + '</button></div>';
      }).join('') + '</div>';
      $$('[data-drop]').forEach(function (b) {
        b.addEventListener('click', function () { st.dropSearch(b.getAttribute('data-drop')); searches(); });
      });
    }
    $$('#savedTabs button').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#savedTabs button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        if (b.getAttribute('data-tab') === 'searches') searches(); else { grid.className = 'pgrid'; props(); }
      });
    });
    grid.className = 'pgrid';
    props();
    if (new URLSearchParams(location.search).get('tab') === 'searches') {
      $$('#savedTabs button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-tab') === 'searches')); });
      grid.className = ''; searches();
    }
  }

  /* ---------------- profile ---------------- */
  function profileScreen() {
    var st = window.RT_STORE, pr = st.profile();
    var nameEl = $('#pName'), phoneEl = $('#pPhone');
    function paint() {
      var p = st.profile();
      /* an empty account is empty: it never borrows the owner's name or number */
      var blank = !(p.name || p.phone);
      if (nameEl) nameEl.textContent = p.name || (blank ? L.t('أضف بياناتك', 'Add your details') : '');
      if (phoneEl) phoneEl.textContent = p.phone || '';
      if ($('#pAvatar')) $('#pAvatar').textContent = (p.name || '').trim().charAt(0) || '·';
      if ($('#reqCount')) $('#reqCount').textContent = st.reqs().length;
      if ($('#savedCount')) $('#savedCount').textContent = st.saved().length;
    }
    paint();
    if ($('#pEdit')) $('#pEdit').addEventListener('click', function () {
      var n = prompt('اسمك', st.profile().name || '');
      if (n === null) return;
      var ph = prompt('رقم الموبايل', st.profile().phone || '');
      if (ph === null) return;
      st.setProfile({ name: n.trim(), phone: ph.trim() });
      paint();
    });
    $$('[data-panel]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = document.getElementById(b.getAttribute('data-panel'));
        if (!t) return;
        t.hidden = !t.hidden;
        b.setAttribute('aria-expanded', String(!t.hidden));
        fillIcons(t);
      });
    });
    if ($('#wipeData')) $('#wipeData').addEventListener('click', function () {
      try { localStorage.removeItem('rtech.v16'); } catch (e) {}
      location.href = 'index.html';
    });
  }

  /* ---------------- results list ---------------- */
  function listingsScreen() {
    var p = q();
    var list = sortUnits(U.filter(function (u) { return match(u, p); }), p.get('sort') || 'best');
    var grid = $('#resGrid'), empty = $('#resEmpty');
    $('#resCount').textContent = list.length + ' وحدة';
    $('#resDeal').textContent = qsLabel(p);
    if ($('#resMap')) $('#resMap').setAttribute('href', 'map.html?' + p.toString());
    grid.innerHTML = list.map(pcard).join('');
    empty.hidden = !!list.length;
    grid.hidden = !list.length;

    $$('#sortChips button').forEach(function (b) {
      b.setAttribute('aria-pressed', String((p.get('sort') || 'best') === b.getAttribute('data-sort')));
      b.addEventListener('click', function () {
        var nq = new URLSearchParams(location.search);
        nq.set('sort', b.getAttribute('data-sort'));
        location.search = nq.toString();
      });
    });

    /* active filters, each one removable */
    var chips = [];
    if (p.get('area') && p.get('area') !== 'all') chips.push(['area', areaArOnly(p.get('area'))]);
    if (p.get('sector')) {
      var sec = I.sectors.filter(function (x) { return x.key === p.get('sector'); })[0];
      if (sec) chips.push(['sector', sec.ar]);
    }
    if (p.get('max')) chips.push(['max', 'لحد ' + (Number(p.get('max')) / 1000000) + ' مليون']);
    if (p.get('min')) chips.push(['min', 'من ' + (Number(p.get('min')) / 1000000) + ' مليون']);
    if (p.get('beds')) chips.push(['beds', p.get('beds') + '+ غرف']);
    if (p.get('q')) chips.push(['q', '«' + p.get('q') + '»']);
    var ac = $('#activeChips');
    if (ac) {
      ac.innerHTML = chips.map(function (c) {
        return '<button class="chip on" type="button" data-clear="' + c[0] + '">' + c[1] + ' ' + I.x + '</button>';
      }).join('')
        + '<button class="chip save" type="button" id="saveSearch">' + I.heart + ' حفظ البحث</button>';
      $$('[data-clear]', ac).forEach(function (b) {
        b.addEventListener('click', function () {
          var nq = new URLSearchParams(location.search);
          nq.delete(b.getAttribute('data-clear'));
          location.search = nq.toString();
        });
      });
      if ($('#saveSearch')) $('#saveSearch').addEventListener('click', function () {
        window.RT_STORE.addSearch(location.search.replace(/^\?/, ''), qsLabel(p));
        $('#saveSearch').innerHTML = I.check + ' اتحفظ';
      });
    }
  }

  /* ---------------- my requests ---------------- */
  function requestsScreen() {
    var st = window.RT_STORE, list = st.reqs();
    var wrap = $('#reqList'), empty = $('#reqEmpty');
    if (!wrap) return;
    if (!list.length) { wrap.hidden = true; empty.hidden = false; fillIcons(empty); return; }
    empty.hidden = true;
    wrap.innerHTML = list.map(function (r) {
      var u = U.filter(function (x) { return x.code === r.code; })[0];
      var stt = r.status === 'new' ? ['wait', 'مستني رد'] : ['ok', 'اتكلمنا'];
      return '<a class="lrow reqrow" href="' + (u ? url(u) : 'map.html') + '">'
        + (u && img(u) ? '<img src="' + img(u) + '" width="64" height="52" loading="lazy" alt="">' : '')
        + '<div><h4>' + (u ? u.typeAr + ' ' + u.size + m2() : r.code) + '</h4>'
        + '<p>' + (u ? areaArOnly(u.area) : '') + ' · معاينة ' + (r.day || '') + (r.note ? ' · ' + r.note : '') + '</p>'
        + '<p class="rid">' + (r.ref ? '<span dir="ltr">' + esc(r.ref) + '</span>' : r.id) + ' · ' + when(r.when) + '</p></div>'
        + '<span class="pill ' + stt[0] + '">' + stt[1] + '</span></a>';
    }).join('');
  }

  /* ---------------- boot ---------------- */
  document.addEventListener('click', function (e) {
    var f = e.target.closest ? e.target.closest('[data-fav]') : null;
    if (!f) return;
    e.preventDefault();
    var on = window.RT_STORE.toggleSave(f.getAttribute('data-fav'));
    $$('[data-fav="' + f.getAttribute('data-fav') + '"]').forEach(function (x) {
      x.setAttribute('aria-pressed', String(on));
      x.classList.toggle('is-on', on);
    });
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


  function markSaved() {
    if (!window.RT_STORE) return;
    $$('[data-fav]').forEach(function (el) {
      var on = window.RT_STORE.isSaved(el.getAttribute('data-fav'));
      el.setAttribute('aria-pressed', String(on));
      el.classList.toggle('is-on', on);
    });
  }
  shell();
  markSaved();
  if (window.RT_LANG && window.RT_LANG.apply) window.RT_LANG.apply();
  var page = document.body.getAttribute('data-page');
  ({ home: home, map: mapScreen, unit: unitScreen, filters: filtersScreen, assistant: assistantScreen,
     add: addScreen, notifications: notificationsScreen, saved: savedScreen, profile: profileScreen,
     listings: listingsScreen, requests: requestsScreen }[page] || function () {})();
  if (window.RT_LANG && window.RT_LANG.apply) window.RT_LANG.apply();
  markSaved();
  parallax();
  motion();
})();
