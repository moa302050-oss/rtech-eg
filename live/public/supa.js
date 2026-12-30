/* R-TECH live — the wire between the demo screens and Supabase.
   Reads come from /data.js (server, public_properties under RLS).
   Writes go through /api/intake and /api/consent, which insert as the
   anonymous visitor so the policies decide, not the browser. */
(function () {
  var LIVE = window.RT_LIVE || { source: 'supabase' };
  var POLICY_V = 'v1';

  function uuid() {
    try { return crypto.randomUUID(); } catch (e) {
      return 'idem-' + Date.now() + '-' + Math.random().toString(16).slice(2);
    }
  }

  function post(path, payload) {
    return fetch(path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    }).then(function (r) {
      return r.json().catch(function () { return {}; });
    }).then(function (j) {
      if (!j || !j.ok) throw new Error((j && j.error) || 'مش قادرين نسجل الطلب دلوقتي.');
      return j;
    });
  }

  function notice(msg) {
    var el = document.getElementById('rt-live-notice');
    if (!el) {
      el = document.createElement('div');
      el.id = 'rt-live-notice';
      el.dir = 'rtl';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.cssText = 'position:fixed;inset-inline:12px;bottom:16px;z-index:9999;background:#0A1526;' +
      'color:#F4EDE1;border:1px solid rgba(224,180,74,.45);border-radius:12px;padding:10px 14px;' +
      'font:13px/1.6 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)';
    clearTimeout(notice._t);
    notice._t = setTimeout(function () { el.remove(); }, 7000);
  }

  // The receipt prints a device-side code first; swap it for the database one.
  function swapCode(localCode, realCode) {
    if (!localCode || !realCode || localCode === realCode) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var hits = [], n;
    while ((n = walker.nextNode())) {
      if (n.nodeValue && n.nodeValue.indexOf(localCode) !== -1) hits.push(n);
    }
    hits.forEach(function (node) { node.nodeValue = node.nodeValue.split(localCode).join(realCode); });
  }

  function hookSearch() {
    if (!window.RT || !window.RT.store || window.RT.store.__live) return false;
    var orig = window.RT.store.add;
    window.RT.store.add = function (kind, data) {
      var rec = orig.apply(this, arguments);
      if (kind === 'request') {
        post('/api/intake', {
          kind: 'search',
          idempotency_key: uuid(),
          data: data,
          consent: !!(document.getElementById('rConsent') || {}).checked,
          policy_version: POLICY_V,
        }).then(function (res) {
          swapCode(rec.id, res.code);
        }).catch(function (err) {
          notice('الطلب محفوظ على جهازك بس، والسيرفر مردش: ' + (err.message || ''));
        });
      }
      return rec;
    };
    window.RT.store.__live = true;
    return true;
  }

  // Owner wizard (add.html) hands its record over here.
  window.RT_LIVE_OWNER = function (rec) {
    var d = (rec && rec.data) || {};
    post('/api/intake', {
      kind: 'owner',
      idempotency_key: uuid(),
      consent: !!(rec && rec.consent === true),
      policy_version: POLICY_V,
      data: {
        name: d.name, phone: d.phone, deal: d.deal, sector: d.sector, area: d.area,
        typeAr: d.typeAr, size: d.size, price: d.price, district: d.district,
        compound: d.compound, desc: d.desc,
      },
    }).then(function (res) {
      swapCode(rec.id, res.code);
      notice('الطلب اتسجل في قاعدة البيانات · ' + res.code);
    }).catch(function (err) {
      notice(err.message || 'الطلب اتسجل على الجهاز بس.');
    });
  };

  // Unit page: the fees/contact consent tick writes a real consent row.
  window.RT_LIVE_CONSENT = function (rec) {
    post('/api/consent', {
      code: rec.code,
      policy_version: POLICY_V,
    }).catch(function () {});
  };

  function boot() {
    if (!hookSearch()) setTimeout(hookSearch, 80);
    if (LIVE.error) notice('البيانات مش متاحة دلوقتي: ' + LIVE.error);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
