/* R-TECH — the dots on a unit photo.

   One dot is one thing worth pointing at in the photo: the balcony, the
   kitchen, the entrance. A visitor taps it and reads a short line about that
   spot, in place. Nothing here decides what a unit has: a unit with no
   definition shows no dots, and a unit with no photo shows no frame at all.

   Where the definitions come from, in this order:
     · unit.hotspots — one array of rows on the unit, the shape the database
       will return
     · hotspots.json — the same rows keyed by unit code, until that table
       exists
   A row is {photo_index, x, y, title_ar, title_en, body_ar}. x and y are
   percentages of the photo itself, so a dot lands on the same spot at any
   screen width and inside any crop. Moving to the database changes where the
   rows are read, not how they are drawn. */
(function () {
  'use strict';

  var SRC = 'hotspots.json';
  var rows = null;      /* unit code -> rows, once the file answers */
  var current = null;   /* what is on screen right now */
  var listening = false;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  /* a row with no place, no title or nothing to say is not a dot */
  function clean(list) {
    var out = [];
    if (!list || typeof list.length !== 'number') return out;
    for (var i = 0; i < list.length; i++) {
      var r = list[i] || {};
      var x = Number(r.x), y = Number(r.y);
      var title = String(r.title_ar == null ? '' : r.title_ar).trim();
      var body = String(r.body_ar == null ? '' : r.body_ar).trim();
      if (!isFinite(x) || !isFinite(y) || x < 0 || x > 100 || y < 0 || y > 100) continue;
      if (!title || !body) continue;
      out.push({
        photo: Number(r.photo_index) || 0,
        x: x,
        y: y,
        title: title,
        titleEn: String(r.title_en == null ? '' : r.title_en).trim(),
        body: body
      });
    }
    return out;
  }

  function forUnit(unit) {
    if (!unit) return [];
    if (unit.hotspots) return clean(unit.hotspots);
    if (rows && unit.code && rows[unit.code]) return clean(rows[unit.code]);
    return [];
  }

  function load() {
    if (!window.fetch) return;
    fetch(SRC, { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { rows = j && typeof j === 'object' && !Array.isArray(j) ? j : {}; })
      .catch(function () { rows = {}; })
      .then(function () { if (current) mount(current.img, current.unit, current.index); });
  }

  /* the photo is object-fit: cover, so the content sits inside the element box
     with a crop on one axis. Percent of the photo becomes a pixel inside the
     element here, which is why a dot stays on the same balcony at any width. */
  function point(img, spot) {
    var nw = img.naturalWidth || 0, nh = img.naturalHeight || 0;
    var ew = img.clientWidth || 0, eh = img.clientHeight || 0;
    if (!nw || !nh || !ew || !eh) return null;
    var s = Math.max(ew / nw, eh / nh);
    var dw = nw * s, dh = nh * s;
    return {
      left: (ew - dw) / 2 + (img.offsetLeft || 0) + (spot.x / 100) * dw,
      top: (eh - dh) / 2 + (img.offsetTop || 0) + (spot.y / 100) * dh
    };
  }

  function paint() {
    var c = current;
    if (!c) return;
    var dots = c.layer.querySelectorAll('.hs-dot');
    for (var i = 0; i < dots.length; i++) {
      var p = point(c.img, c.spots[i]);
      if (!p) { dots[i].hidden = true; continue; }
      dots[i].hidden = false;
      dots[i].style.left = p.left + 'px';
      dots[i].style.top = p.top + 'px';
    }
    if (c.card) placeCard();
  }

  /* four places the card can sit around its dot. The one that hides the fewest
     other dots wins, so opening the balcony never buries the kitchen. */
  function placeCard() {
    var c = current;
    if (!c || !c.card || !c.spot) return;
    var p = point(c.img, c.spot);
    if (!p) return;
    var ew = c.img.clientWidth, eh = c.img.clientHeight;
    var cw = c.card.offsetWidth, ch = c.card.offsetHeight;
    var pad = 8;
    var tries = [
      { left: p.left - cw / 2, top: p.top - ch - 14 },
      { left: p.left - cw / 2, top: p.top + 18 },
      { left: p.left + 18, top: p.top - ch / 2 },
      { left: p.left - cw - 18, top: p.top - ch / 2 }
    ];
    var best = null, bestScore = 1e9;
    for (var i = 0; i < tries.length; i++) {
      var left = clamp(tries[i].left, pad, Math.max(pad, ew - cw - pad));
      var top = clamp(tries[i].top, pad, Math.max(pad, eh - ch - pad));
      var score = 0;
      for (var j = 0; j < c.spots.length; j++) {
        if (c.spots[j] === c.spot) continue;
        var q = point(c.img, c.spots[j]);
        if (!q) continue;
        if (q.left > left - 10 && q.left < left + cw + 10 && q.top > top - 10 && q.top < top + ch + 10) score++;
      }
      /* the photo counter and the badges own the bottom strip: a card there
         hides them, so it counts as half an obstacle */
      if (top + ch > eh - 34) score += 0.5;
      if (score < bestScore) { bestScore = score; best = { left: left, top: top }; }
      if (!score) break;
    }
    c.card.style.left = best.left + 'px';
    c.card.style.top = best.top + 'px';
  }

  function outside(e) {
    var c = current;
    if (!c || !c.card) return;
    var t = e.target;
    if (c.card.contains(t)) return;
    if (t && t.closest && t.closest('.hs-dot')) return;
    closeCard();
  }

  function onKey(e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    var d = current && current.dot;
    closeCard();
    if (d) d.focus();
  }

  function bind(on) {
    if (on === listening) return;
    listening = on;
    var m = on ? 'addEventListener' : 'removeEventListener';
    document[m]('click', outside, true);
    document[m]('keydown', onKey);
  }

  function closeCard() {
    var c = current;
    if (!c) return;
    if (c.card && c.card.parentNode) c.card.parentNode.removeChild(c.card);
    if (c.dot) c.dot.setAttribute('aria-expanded', 'false');
    c.card = null;
    c.dot = null;
    c.spot = null;
    bind(false);
  }

  function open(spot, dot) {
    var c = current;
    if (!c) return;
    closeCard();
    var card = document.createElement('div');
    card.className = 'hs-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'false');
    card.setAttribute('aria-label', spot.title + (spot.titleEn ? ' · ' + spot.titleEn : ''));
    card.innerHTML =
      '<button type="button" class="hs-x" aria-label="إغلاق · Close">'
      + '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"'
      + ' stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'
      + '<b class="hs-t">' + esc(spot.title) + '</b>'
      + (spot.titleEn ? '<span class="hs-en en" dir="ltr">' + esc(spot.titleEn) + '</span>' : '')
      + '<p class="hs-p">' + esc(spot.body) + '</p>';
    c.layer.appendChild(card);
    c.card = card;
    c.spot = spot;
    c.dot = dot;
    dot.setAttribute('aria-expanded', 'true');
    placeCard();
    var x = card.querySelector('.hs-x');
    if (x) x.addEventListener('click', function (e) {
      e.stopPropagation();
      closeCard();
      dot.focus();
    });
    bind(true);
  }

  function mount(img, unit, index) {
    if (!img || !img.parentNode) return;
    var host = img.parentNode;
    var layer = host.querySelector('.hs-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'hs-layer';
      host.appendChild(layer);
      img.addEventListener('load', paint);
      img.addEventListener('error', function () {
        layer.innerHTML = '';
        layer.hidden = true;
      });
    }
    closeCard();
    layer.innerHTML = '';
    var idx = Number(index) || 0;
    var spots = forUnit(unit).filter(function (s) { return s.photo === idx; });
    current = { img: img, unit: unit, index: idx, layer: layer, spots: spots, card: null, dot: null, spot: null };
    if (!spots.length) {
      layer.hidden = true;
      return;
    }
    layer.hidden = false;
    spots.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'hs-dot';
      b.hidden = true;
      b.setAttribute('aria-expanded', 'false');
      b.setAttribute('aria-label', s.title + (s.titleEn ? ' · ' + s.titleEn : ''));
      b.innerHTML = '<span class="hs-num" dir="ltr">' + (i + 1) + '</span>';
      b.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (b.getAttribute('aria-expanded') === 'true') { closeCard(); return; }
        open(s, b);
      });
      layer.appendChild(b);
    });
    paint();
  }

  window.RT_HOTSPOTS = { mount: mount, forUnit: forUnit, ready: load() };

  window.addEventListener('resize', paint);
  window.addEventListener('orientationchange', paint);
})();
