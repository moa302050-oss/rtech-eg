/* R-TECH v21 — the owner's dashboard layer.
   Runs after admin.js/app.js have drawn the screen and decorates what is there:
   1. النهاردة · ٣ قرارات + the done list above the queue
   2. اعتماد / رفض on every review card (his «اعتماد وتم» label stays as it is)
   3. الأعضاء as an org chart: أنت → departments → rows
   4. السجل as a done-tree, one line per event
   5. التنبيهات: «مستني موافقتك» in amber, apart from ordinary notifications
   Nothing here invents a screen: it decorates the screens that already exist. */
(function () {
  var KEY = 'rtech.admin.v16';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var I = window.RT_ICONS || {};
  var page = document.body.getAttribute('data-admin');
  var ownerEntry = document.body.getAttribute('data-owner-entry') === '1';

  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } }
  /* the app writes its numbers in Latin digits (5 قيد المراجعة, 4 فريق شغال), so the
     dashboard's numbers follow the same hand instead of mixing two numeral systems */
  function ar(n) { return String(n); }
  function node(html) { var d = document.createElement('div'); d.innerHTML = String(html).trim(); return d.firstElementChild; }
  function txt(n) { return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : ''; }

  var S = read();
  if (!S || !S.me) return;
  var isOwner = S.me.role === 'owner';
  var queue = S.queue || [];
  var review = queue.filter(function (q) { return q.state === 'review'; });

  /* ---------- 1. النهاردة ---------- */
  /* what the owner settled today, in his own words. The three decisions are the
     demo's day so far; the queue below still shows every unit that is waiting. */
  var DONE = [
    ['اتراجع ', '5', ' وحدات'],
    ['', '7', ' رسائل واتساب'],
    ['', '2', ' معاينة'],
    ['', '3', ' منشورين']
  ];
  function todayBand() {
    var rows = DONE.map(function (d) {
      return '<li><i>&#10003;</i><p>' + d[0] + '<b>' + d[1] + '</b>' + d[2] + '</p></li>';
    }).join('');
    return node('<section class="v21-today">'
      + '<div class="v21-today-top"><b>النهاردة · 3 قرارات</b><span>كل حاجة تانية خلصت</span></div>'
      + '<ul class="v21-done">' + rows + '</ul></section>');
  }
  function placeToday() {
    if (page !== 'owner' && page !== 'queue' && page !== 'dash') return;
    var body = document.querySelector('.adm-body');
    if (!body || body.querySelector('.v21-today')) return;
    var band = todayBand();
    if (page === 'dash') { body.insertBefore(band, body.firstChild); return; }
    var secs = [].slice.call(body.querySelectorAll('.adm-sec'));
    for (var i = 0; i < secs.length; i++) {
      if (txt(secs[i].querySelector('h2')).indexOf('مستنية مراجعة') > -1) {
        secs[i].parentNode.insertBefore(band, secs[i]);
        return;
      }
    }
    body.insertBefore(band, body.firstChild);
  }

  /* ---------- 2. اعتماد / رفض ---------- */
  function reject(code) {
    var st = read();
    if (!st) return;
    var q = (st.queue || []).filter(function (x) { return x.code === code; })[0];
    if (!q) return;
    q.state = 'rejected';
    q.by2 = 'رفضها ' + (st.me ? st.me.name : '');
    var d = new Date();
    var hh = ('0' + d.getHours()).slice(-2), mm = ('0' + d.getMinutes()).slice(-2);
    st.log = st.log || [];
    st.log.unshift({ at: 'اليوم ' + hh + ':' + mm, ts: d.toISOString(),
      by: st.me ? st.me.name : 'زائر', byId: st.me ? st.me.id : '',
      what: 'رفض الوحدة', obj: code });
    st.log = st.log.slice(0, 60);
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
    location.reload();
  }
  function decisionPair() {
    var st = read() || {};
    [].forEach.call(document.querySelectorAll('.adm-unit'), function (card) {
      var meta = card.querySelector('.adm-umeta [dir="ltr"]');
      var code = txt(meta);
      var ok = card.querySelector('[data-ok]');
      if (ok) {
        var dec = node('<div class="v21-dec"></div>');
        ok.parentNode.insertBefore(dec, ok);
        dec.appendChild(ok);
        var no = node('<button class="v21-no" type="button">رفض</button>');
        no.addEventListener('click', function () { reject(code); });
        dec.appendChild(no);
        card.classList.add('v21-unit');
      }
      /* a unit he declined sits in the approved list with the wrong pill: fix it */
      if (code) {
        var q = (st.queue || []).filter(function (x) { return x.code === code; })[0];
        var pill = card.querySelector('.adm-uchips .pill');
        if (q && q.state === 'rejected' && pill) { pill.textContent = 'مرفوضة'; pill.className = 'pill v21-rej'; }
      }
    });
  }

  /* ---------- 3. الأعضاء — the org chart ---------- */
  var DEPTS = [
    { ar: 'مبيعات', icon: 'msg', roles: ['sales', 'telesales'] },
    { ar: 'تسويق', icon: 'sparkle', roles: ['marketing'] },
    { ar: 'دعم', icon: 'help', roles: [] },
    { ar: 'مالية', icon: 'chart', roles: [] },
    { ar: 'عمليات', icon: 'sliders', roles: ['admin'] }
  ];
  var ROLE_AR = { 'مالك المنصة': 'owner', 'أدمن': 'admin', 'سيلز': 'sales', 'تي سيلز': 'telesales', 'ماركتنج': 'marketing' };
  function orgChart() {
    if (page !== 'members') return;
    var wraps = [].slice.call(document.querySelectorAll('.adm-mwrap'));
    if (!wraps.length) return;
    var panel = wraps[0].closest ? wraps[0].closest('.panel') : null;
    var org = node('<div class="v21-org"></div>');
    var me = S.me;
    org.appendChild(node('<div class="v21-you">'
      + '<span class="v21-av">' + (I.user || '') + '</span>'
      + '<div class="v21-you-t"><b>' + me.name + '</b><span>' + (me.role === 'owner' ? 'مالك المنصة' : '') + '</span></div>'
      + '<em>أنت</em></div>'));
    var deptNodes = [];
    DEPTS.forEach(function (d, i) {
      var mine = wraps.filter(function (w) {
        var role = ROLE_AR[txt(w.querySelector('.adm-mrole, .adm-role-pill'))] || '';
        return d.roles.indexOf(role) > -1;
      });
      var card = node('<div class="v21-dept"><div class="v21-dept-h">' + (I[d.icon] || I.user)
        + '<b>' + d.ar + '</b><span>' + (mine.length ? ar(mine.length) + ' عضو' : 'فاضي') + '</span></div>'
        + '<div class="v21-dept-b"></div></div>');
      card.style.animationDelay = (0.12 + i * 0.06) + 's';
      var bodyEl = card.querySelector('.v21-dept-b');
      if (mine.length) {
        mine.forEach(function (w, j) {
          var row = w.querySelector('.adm-mrow');
          if (row) row.style.animationDelay = (0.2 + i * 0.06 + j * 0.05) + 's';
          bodyEl.appendChild(w);
        });
      } else {
        bodyEl.appendChild(node('<div class="v21-empty">مفيش حد في القسم ده لسه</div>'));
      }
      deptNodes.push(card);
      org.appendChild(card);
    });
    /* the owner's own row is the pill above, so it does not repeat inside a dept */
    wraps.forEach(function (w) {
      var role = ROLE_AR[txt(w.querySelector('.adm-mrole, .adm-role-pill'))] || '';
      if (role === 'owner') w.remove();
    });
    if (panel) { panel.parentNode.insertBefore(org, panel); panel.remove(); }
    /* one card opens at a time, and the open one lifts */
    deptNodes.forEach(function (card) {
      card.addEventListener('click', function (e) {
        if (e.target.closest('button, a, select')) return;
        var on = card.classList.contains('is-open');
        deptNodes.forEach(function (c) { c.classList.remove('is-open'); });
        if (!on) card.classList.add('is-open');
      });
    });
    if (deptNodes[0]) deptNodes[0].classList.add('is-open');
  }

  /* ---------- 4. السجل — a done-tree ---------- */
  function doneTree() {
    if (page !== 'activity') return;
    var logs = [].slice.call(document.querySelectorAll('.adm-log'));
    if (!logs.length) return;
    var panel = logs[0].parentNode;
    var tree = node('<div class="v21-tree"></div>');
    logs.forEach(function (l, i) {
      var what = txt(l.querySelector('.adm-logwhat'));
      var by = txt(l.querySelector('.adm-logwho b'));
      var meta = l.querySelector('.adm-logmeta');
      var obj = txt(meta && meta.querySelector('[dir="ltr"]'));
      var time = txt(meta);
      if (obj) time = time.replace(obj, '').replace(/^[·\s]+/, '').trim();
      var line = node('<div class="v21-ev"><i>&#10003;</i><p>' + what
        + (obj ? ' <b dir="ltr">' + obj + '</b>' : '') + (by ? ' · ' + by : '') + '</p>'
        + '<time>' + time + '</time></div>');
      line.style.animationDelay = (i * 0.04) + 's';
      tree.appendChild(line);
    });
    panel.innerHTML = '';
    panel.appendChild(tree);
    panel.className = '';
    var head = node('<p class="v21-evhead"><b>' + ar(logs.length) + '</b> حاجة خلصت · كلها متسجلة باسم صاحبها</p>');
    panel.parentNode.insertBefore(head, panel);
  }

  /* ---------- 5. التنبيهات — amber approvals ---------- */
  function approvals() {
    if (!isOwner) return;
    var list = document.getElementById('notifList');
    if (!list || !review.length) return;
    var box = node('<div class="v21-alerts"><div class="v21-alerts-h"><b>مستني موافقتك</b>'
      + '<span>' + ar(review.length) + '</span></div></div>');
    review.forEach(function (q) {
      var u = (window.RT_UNITS || []).filter(function (x) { return x.code === q.code; })[0];
      var name = u ? (u.compound || u.district || q.code) : q.code;
      box.appendChild(node('<a class="v21-alert" href="owner.html">'
        + '<p>' + name + '<span>مستني موافقتك · ' + q.code + '</span></p><em>راجع</em></a>'));
    });
    list.parentNode.insertBefore(box, list);
    /* this screen is drawn by admin.js, so the visitor's empty state needs a nudge:
       nothing in the list means the empty card shows */
    var empty = document.getElementById('notifEmpty');
    if (empty) empty.hidden = !!(list.textContent || '').trim();
    list.parentNode.insertBefore(node('<p class="v21-plain-h">تنبيهات عادية</p>'), list);
  }

  placeToday();
  decisionPair();
  orgChart();
  doneTree();
  approvals();
})();
