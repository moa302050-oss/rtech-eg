/* R-TECH — the public screens read the published units from the database.

   Same markup, same classes, same layout: the only thing that changes is where
   window.RT_UNITS comes from. There is no demo set behind this file. If the
   query returns nothing the page says so; if the query fails the page says that
   too, in the open. Stale made-up units are worse than an honest error.

   Three things live here, all of them on the anonymous publishable key:
     · reads   public_properties      — the view built for visitors
     · intake  owner_requests + claim_intake_code — the path the schema was
               built for: insert as the visitor, then ask the database for the
               code it issued
     · consent contact_consents       — only when the visitor ticked the box

   No service key exists in a browser, and nothing is written unless the
   visitor ticked the consent box. */
(function () {
  'use strict';

  var SB_URL = 'https://zatusueldzfqyhtvhazp.supabase.co';
  var SB_KEY = 'sb_publishable_GA3EjM0yzlvmWVfIrtO8iA__baB5Dop';
  var COLS = 'id,code,area,sector,deal,unit_type,size_m2,beds,baths,floor,year_built,'
    + 'price,price_period,district,compound,furnished,description,published_at';
  var POLICY = 'v1';
  var BASE = { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY };
  var JSONH = { 'Content-Type': 'application/json' };
  var TIMEOUT = 9000;

  function num(v) { return v == null || v === '' ? null : Number(v); }
  function str(v) { return v == null ? null : String(v); }

  function merge() {
    var out = {};
    for (var i = 0; i < arguments.length; i++) {
      for (var k in arguments[i]) {
        if (Object.prototype.hasOwnProperty.call(arguments[i], k)) out[k] = arguments[i][k];
      }
    }
    return out;
  }

  /* one row of the public view, in the shape the pages already render */
  function toUnit(r) {
    return {
      id: r.id,
      code: r.code,
      area: r.area,
      sector: r.sector,
      deal: r.deal,
      size: num(r.size_m2),
      beds: r.beds,
      baths: r.baths,
      floor: r.floor,
      year: r.year_built,
      price: num(r.price),
      period: r.price_period === 'monthly' ? 'monthly' : 'total',
      typeAr: str(r.unit_type) || '',
      district: str(r.district) || '',
      compound: str(r.compound) || '',
      furnished: !!r.furnished,
      // the media bucket is private and no unit has an uploaded photo yet, so a
      // unit with no media renders without a photo frame instead of a broken one
      imgs: [],
      publishedAt: r.published_at || null
    };
  }

  function readUnits() {
    var url = SB_URL + '/rest/v1/public_properties?select=' + COLS
      + '&order=published_at.desc&limit=500';
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, TIMEOUT) : null;
    return fetch(url, { headers: BASE, cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (rows) {
        if (timer) clearTimeout(timer);
        if (!Array.isArray(rows)) throw new Error('bad payload');
        window.RT_UNITS = rows.map(toUnit);
        window.RT_DATA_SOURCE = 'database';
        return rows.length;
      });
  }

  /* ---------------------------------------------------------------- writes */

  /* 01xxxxxxxxx -> +201xxxxxxxxx, the shape owner_requests requires */
  function e164(raw) {
    var d = String(raw || '').replace(/\D/g, '');
    if (/^01[0-9]{9}$/.test(d)) return '+20' + d.slice(1);
    if (/^20[0-9]{10}$/.test(d)) return '+' + d;
    if (/^[1-9][0-9]{7,14}$/.test(d)) return '+' + d;
    return null;
  }

  function uuid() {
    if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /* the database's own words stay out of the page: a constraint name is a map
     of the schema for whoever reads the answer */
  function said(status, text) {
    if (/rate limit/i.test(text || '')) return 'استنى شوية قبل ما تبعت طلب تاني.';
    return 'مش قادرين نسجل الطلب دلوقتي. جرب تاني بعد شوية.';
  }

  function insertConsent(row) {
    return fetch(SB_URL + '/rest/v1/contact_consents', {
      method: 'POST',
      headers: merge(BASE, JSONH, { Prefer: 'return=minimal' }),
      body: JSON.stringify(row)
    }).then(function (r) {
      if (!r.ok) throw new Error('consent ' + r.status);
      return true;
    });
  }

  /* the code the database issued for the row we just inserted. Anon may insert
     but not select, so this is the one narrow function that answers it. */
  function claimCode(kind, key, phone) {
    return fetch(SB_URL + '/rest/v1/rpc/claim_intake_code', {
      method: 'POST',
      headers: merge(BASE, JSONH),
      body: JSON.stringify({ p_kind: kind, p_idempotency_key: key, p_phone: phone })
    }).then(function (r) {
      return r.ok ? r.json() : null;
    }).catch(function () { return null; });
  }

  /* the add-property form: one owner request, then its code.
     status, source and the tracking code belong to the database. */
  window.RT_INTAKE = function (p) {
    var phone = e164(p.phone);
    if (!phone) return Promise.reject(new Error('رقم التليفون لازم 11 رقم ويبدأ بـ 01.'));
    var name = String(p.name || '').trim().slice(0, 120);
    if (name.length < 2) return Promise.reject(new Error('اكتب اسمك.'));
    var price = Number(p.price);
    if (!(price > 0)) return Promise.reject(new Error('اكتب السعر المطلوب.'));
    var key = uuid();
    var row = {
      idempotency_key: key,
      profile_id: null,
      full_name: name,
      whatsapp_phone: phone,
      area: p.area || null,
      sector: p.sector || null,
      deal: p.deal === 'rent' ? 'rent' : 'sale',
      price: Math.round(price),
      unit_type: p.unitType ? String(p.unitType).slice(0, 60) : null,
      district: p.district ? String(p.district).slice(0, 120) : null,
      description: p.description ? String(p.description).slice(0, 2000) : null,
      source: 'form',
      status: 'received'
    };

    return fetch(SB_URL + '/rest/v1/owner_requests', {
      method: 'POST',
      headers: merge(BASE, JSONH, { Prefer: 'return=minimal' }),
      body: JSON.stringify(row)
    }).then(function (r) {
      if (r.ok) return true;
      return r.text().then(function (t) { throw new Error(said(r.status, t)); });
    }).then(function () {
      // the tick is what writes the consent row; an unticked box never gets here
      return p.consent
        ? insertConsent({
            profile_id: null,
            phone: phone,
            scope: 'contact',
            policy_version: POLICY,
            granted: true,
            source: 'add_form'
          }).catch(function () { return null; })
        : null;
    }).then(function () {
      return claimCode('owner', key, phone);
    }).then(function (code) {
      return { code: code || null };
    });
  };

  /* a viewing request from the unit page. It is a search request: the row the
     console's clients and viewings screens already work from, the one the
     database lets a visitor write (status received, nothing assigned). The
     tracking number is the database's, not one made up in the browser.

     The same visitor asking for the same unit on the same day is one request:
     the key below is built from those three things, the table's unique index
     refuses the second write, and the answer is the code of the first. */
  function cairoDay() {
    try { return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }

  window.RT_VIEWING = function (p) {
    var phone = e164(p.phone);
    if (!phone) return Promise.reject(new Error('رقم التليفون لازم 11 رقم ويبدأ بـ 01.'));
    var name = String(p.name || '').trim().slice(0, 120);
    if (name.length < 2) return Promise.reject(new Error('اكتب اسمك.'));
    var key = 'v-' + String(p.code || '') + '-' + phone.replace(/\D/g, '') + '-' + cairoDay();
    var row = {
      idempotency_key: key,
      full_name: name,
      whatsapp_phone: phone,
      deal: p.deal === 'rent' ? 'rent' : 'sale',
      area: p.area || null,
      property_id: p.propertyId || null,
      timing: p.day ? String(p.day).slice(0, 40) : null,
      note: p.note ? String(p.note).slice(0, 500) : null,
      source: 'site'
    };
    var dup = false;

    return fetch(SB_URL + '/rest/v1/search_requests', {
      method: 'POST',
      headers: merge(BASE, JSONH, { Prefer: 'return=minimal' }),
      body: JSON.stringify(row)
    }).then(function (r) {
      if (r.ok) return true;
      // 409 is the unique key: this visitor already asked for this unit today
      if (r.status === 409) { dup = true; return true; }
      return r.text().then(function (t) { throw new Error(said(r.status, t)); });
    }).then(function () {
      return p.consent
        ? insertConsent({
            profile_id: null,
            phone: phone,
            scope: 'contact',
            policy_version: POLICY,
            granted: true,
            source: 'viewing',
            property_code: String(p.code || '').slice(0, 20)
          }).catch(function () { return null; })
        : null;
    }).then(function () {
      return claimCode('search', key, phone);
    }).then(function (code) {
      return { code: code || null, duplicate: dup };
    });
  };

  /* the unit page: the tick itself is the consent, there is no phone field */
  window.RT_CONSENT = {
    unit: function (code) {
      return insertConsent({
        profile_id: null,
        phone: null,
        scope: 'contact',
        policy_version: POLICY,
        granted: true,
        source: 'unit',
        property_code: String(code || '').slice(0, 20)
      }).catch(function () { return null; });
    }
  };

  /* ------------------------------------------------------------------ boot */

  /* one line in the page's own visual language, above the content */
  function notice(kind) {
    var app = document.querySelector('.app');
    if (!app || document.getElementById('dataNotice')) return;
    var head = app.querySelector('.topbar, .appbar, .h13-his');
    var box = document.createElement('div');
    box.className = 'empty';
    box.id = 'dataNotice';
    box.style.margin = '14px 16px';
    box.innerHTML = kind === 'error'
      ? '<span data-icon="info" data-size="26"></span>'
        + '<b>مش قادرين نوصل لبيانات الوحدات دلوقتي</b>'
        + '<p>الصفحة مش قادرة تقرأ الوحدات من القاعدة. جرّب تحدّث الصفحة بعد شوية.</p>'
        + '<button class="btn-line" type="button" id="dataRetry">حدّث الصفحة</button>'
      : '<span data-icon="info" data-size="26"></span>'
        + '<b>مفيش وحدات منشورة لسه</b>'
        + '<p>الوحدات اللي فريق ريتيك يعتمدها هي اللي بتظهر هنا.</p>';
    if (head && head.nextSibling) app.insertBefore(box, head.nextSibling);
    else app.insertBefore(box, app.firstChild);
    var retry = document.getElementById('dataRetry');
    if (retry) retry.onclick = function () { location.reload(); };
  }

  /* app.js reads RT_UNITS once, when it runs, so it has to run after the
     answer — with the answer, or with nothing and a visible reason. */
  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    var s = document.createElement('script');
    // versioned like the rest of the site: a cached copy of app.js from
    // before a deploy must never render the page
    s.src = 'app.js?v=32';
    s.async = false;
    document.body.appendChild(s);
  }

  readUnits().then(function (n) {
    if (!n) notice('empty');
    boot();
  }).catch(function () {
    notice('error');
    window.RT_UNITS = [];
    boot();
  });
})();
