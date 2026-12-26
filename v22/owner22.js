/* R-TECH v22 — team performance on the owner's side.
   Runs after admin.js and owner21.js have drawn the screen, and adds four things
   on top of what is already there:
   1. الأعضاء: every member row carries his day — in, still in or last seen, and
      today's numbers (وحدات راجعها · ليدز رد عليها · معاينات)
   2. a member opens his own panel: the last 7 days of in/out, his work today in
      detail, and the last thing he was doing
   3. نظرة عامة: a «الفريق النهاردة» strip — who is in, the team's totals, who is
      late on something
   4. every decision that waits for the owner carries when it is due, on the
      queue cards and in التنبيهات
   The numbers are the demo store's; the online dot is the app's own heartbeat.
   Nothing is labelled live that is not. */
(function () {
  var KEY = 'rtech.admin.v16';
  var T = window.RT_TEAM;
  var I = window.RT_ICONS || {};
  var page = document.body.getAttribute('data-admin');

  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } }
  function node(html) { var d = document.createElement('div'); d.innerHTML = String(html).trim(); return d.firstElementChild; }
  function txt(n) { return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function esc(t) { return String(t == null ? '' : t).replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); }
  function n(v) { return String(v == null ? 0 : v); }
  /* the noun follows the number: 1 وحدة · 2 وحدتين · 3-10 وحدات · 11+ وحدة */
  function pl(v, one, two, many) {
    var k = Number(v) || 0;
    if (k === 1) return one;
    if (k === 2) return two;
    if (k >= 3 && k <= 10) return many;
    return one;
  }
  var UNITS = ['وحدة', 'وحدتين', 'وحدات'];
  var LEADS = ['ليد', 'ليدين', 'ليدز'];
  var VIEWS = ['معاينة', 'معاينتين', 'معاينات'];

  var S = read();
  if (!S || !S.me || !T) return;
  /* following each member's day is the owner's view: الأعضاء itself is his screen */
  if (S.me.role !== 'owner') return;

  /* ---------- who is in, from the same heartbeat admin.js writes ----------
     online means his last_seen is under a minute old and he did not sign out */
  var ONLINE_MS = 60000;
  function pres(id) {
    var r = (S.presence || {})[id];
    if (!r || !r.at) return { online: false, at: null };
    var age = Date.now() - new Date(r.at).getTime();
    return { online: !r.out && age >= 0 && age < ONLINE_MS, at: r.at };
  }
  function seenShort(p) {
    if (!p.at) return 'لسه مادخلش';
    if (p.online) return 'شغال دلوقتي';
    var d = new Date(p.at), now = new Date();
    var hh = d.getHours() % 12; if (hh === 0) hh = 12;
    var mm = String(d.getMinutes()).length < 2 ? '0' + d.getMinutes() : d.getMinutes();
    var same = d.toDateString() === now.toDateString();
    return 'آخر ظهور ' + (same ? '' : 'أمس ') + hh + ':' + mm + (d.getHours() < 12 ? ' ص' : ' م');
  }

  function roleOf(id) {
    var m = (S.members || []).filter(function (x) { return x.id === id; })[0];
    if (!m) return '';
    var R = { owner: 'مالك المنصة', admin: 'أدمن', sales: 'سيلز', telesales: 'تي سيلز', marketing: 'ماركتنج' };
    return R[m.role] || '';
  }
  function nameOf(id) {
    var m = (S.members || []).filter(function (x) { return x.id === id; })[0];
    return m ? m.name : '';
  }

  /* ---------- 1. الأعضاء — a day under every row ---------- */
  function decorateRows() {
    if (page !== 'members') return;
    [].forEach.call(document.querySelectorAll('.adm-mwrap'), function (w) {
      var btn = w.querySelector('[data-more]');
      var id = btn ? btn.getAttribute('data-more') : '';
      var d = T.members[id];
      if (!d || w.querySelector('.v22-perf')) return;
      var p = pres(id);
      var invited = !d.todayIn;
      /* in: since when · out: when he left · away: last seen, and since when he came in */
      var state = invited
        ? '<i class="v22-dot"></i>لسه مادخلش'
        : p.online
          ? '<i class="v22-dot on"></i>شغال دلوقتي · دخل ' + T.fmt(d.todayIn)
          : d.todayOut
            ? '<i class="v22-dot"></i>خرج ' + T.fmt(d.todayOut) + ' · دخل ' + T.fmt(d.todayIn)
            : '<i class="v22-dot"></i>' + seenShort(p) + ' · دخل ' + T.fmt(d.todayIn);
      var nums = '<span class="v22-nums"><b>' + n(d.nums.rev) + '</b> ' + pl(d.nums.rev, UNITS[0], UNITS[1], UNITS[2])
        + ' · <b>' + n(d.nums.leads) + '</b> ' + pl(d.nums.leads, LEADS[0], LEADS[1], LEADS[2])
        + ' · <b>' + n(d.nums.view) + '</b> ' + pl(d.nums.view, VIEWS[0], VIEWS[1], VIEWS[2]) + '</span>';
      var perf = node('<div class="v22-perf">'
        + '<span class="v22-live">' + state + '</span>'
        + nums
        + '<span class="v22-chev">' + (I.chevL || '') + '</span></div>');
      var row = w.querySelector('.adm-mrow');
      (row || w).parentNode.insertBefore(perf, (row || w).nextSibling);
      w.setAttribute('data-v22', id);
      w.classList.add('v22-has-perf');
    });
    document.addEventListener('click', function (e) {
      var w = e.target.closest ? e.target.closest('.v22-has-perf') : null;
      if (!w) return;
      if (e.target.closest('button, a, select, input, .adm-menu')) return;
      e.stopPropagation();
      openMember(w.getAttribute('data-v22'));
    }, true);
  }

  /* ---------- 2. one member's panel ---------- */
  function openMember(id) {
    var d = T.members[id];
    if (!d) return;
    var p = pres(id);
    var name = nameOf(id), role = roleOf(id);
    var invited = !d.todayIn;

    var work = d.work.length
      ? '<ul class="v22-work">' + d.work.map(function (w) {
          return '<li><time>' + T.fmt(w.t) + '</time><p>' + esc(w.what)
            + (w.obj ? ' <b dir="ltr">' + esc(w.obj) + '</b>' : '') + '</p></li>';
        }).join('') + '</ul>'
      : '<p class="v22-none">مفيش شغل مسجل النهاردة.</p>';

    var last = d.work.length
      ? esc(d.work[0].what) + (d.work[0].obj ? ' <b dir="ltr">' + esc(d.work[0].obj) + '</b>' : '')
        + '<time>' + T.fmt(d.work[0].t) + '</time>'
      : 'مفيش حاجة مسجلة.';

    var days = d.last7.map(function (r, i) {
      var label = T.dayLabel(i);
      if (!r[0]) {
        return '<li' + (i === 0 ? ' class="is-today"' : '') + '><span>' + label + '</span>'
          + '<em class="none">مجاش</em></li>';
      }
      var inn = T.fmt(r[0]);
      var out = r[1] ? T.fmt(r[1]) : (i === 0 ? 'لسه شغال' : '—');
      return '<li' + (i === 0 ? ' class="is-today"' : '') + '><span>' + label + '</span>'
        + '<em>' + inn + '</em><i></i><em class="out">' + out + '</em></li>';
    }).join('');

    var ov = node('<div class="v22-ov" id="v22ov">'
      + '<div class="v22-sheet" role="dialog" aria-modal="true" aria-label="' + esc(name) + '">'
      + '<div class="v22-sheet-h">'
      + '<span class="v22-av">' + esc(String(name).charAt(0)) + '</span>'
      + '<div class="v22-sheet-t"><b>' + esc(name) + '</b><span>' + esc(role) + '</span></div>'
      + '<button class="v22-x" type="button" aria-label="إغلاق">' + (I.x || '&#215;') + '</button>'
      + '</div>'
      + '<p class="v22-state">' + (invited ? '<i class="v22-dot"></i>لسه مادخلش'
        : p.online ? '<i class="v22-dot on"></i>شغال دلوقتي · دخل ' + T.fmt(d.todayIn)
        : d.todayOut ? '<i class="v22-dot"></i>خرج ' + T.fmt(d.todayOut) + ' · دخل ' + T.fmt(d.todayIn)
        : '<i class="v22-dot"></i>' + seenShort(p) + ' · دخل ' + T.fmt(d.todayIn)) + '</p>'

      + (d.work.length ? '<div class="v22-block">'
        + '<h4>آخر حاجة كان بيعملها</h4>'
        + '<p class="v22-last">' + last + '</p>'
        + '</div>' : '')

      + '<div class="v22-block">'
      + '<h4>شغله النهاردة</h4>'
      + '<div class="v22-numrow">'
      + '<span><b>' + n(d.nums.rev) + '</b> ' + pl(d.nums.rev, UNITS[0], UNITS[1], UNITS[2]) + ' راجعها</span>'
      + '<span><b>' + n(d.nums.leads) + '</b> ' + pl(d.nums.leads, LEADS[0], LEADS[1], LEADS[2]) + ' رد عليها</span>'
      + '<span><b>' + n(d.nums.view) + '</b> ' + pl(d.nums.view, VIEWS[0], VIEWS[1], VIEWS[2]) + '</span>'
      + '</div>'
      + work
      + '</div>'

      + '<div class="v22-block">'
      + '<h4>سجل الدخول والخروج · آخر 7 أيام</h4>'
      + '<ul class="v22-days">' + days + '</ul>'
      + '</div>'

      + (d.late ? '<p class="v22-late-p"><b>متأخر:</b> ' + esc(d.late.what) + '</p>' : '')
      + '<p class="v22-note">ده ديمو محفوظ في المتصفح. الحقيقي على Supabase: جدول حضور (دخول/خروج) وجدول شغل مربوط بالوحدات والليدز.</p>'
      + '</div></div>');

    document.body.appendChild(ov);
    document.body.style.overflow = 'hidden';
    function close() {
      ov.classList.add('is-out');
      document.body.style.overflow = '';
      setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 180);
      document.removeEventListener('keydown', onKey);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    ov.querySelector('.v22-x').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(function () { ov.classList.add('is-in'); });
  }

  /* ---------- 3. نظرة عامة — الفريق النهاردة ---------- */
  function teamStrip() {
    if (page !== 'dash') return;
    var body = document.querySelector('.adm-body');
    if (!body || body.querySelector('.v22-team')) return;
    var order = T.order.slice();
    var inNow = order.filter(function (id) { return pres(id).online; });
    var late = order.filter(function (id) { return !!T.members[id].late; });
    var t = T.totals();

    var chips = order.map(function (id) {
      var p = pres(id);
      return '<span class="v22-pc' + (p.online ? ' on' : '') + '"><i class="v22-dot' + (p.online ? ' on' : '') + '"></i>'
        + esc(nameOf(id)) + '</span>';
    }).join('');

    var lateRows = late.length
      ? late.map(function (id) {
          return '<p class="v22-late-r"><b>' + esc(nameOf(id)) + '</b><span>' + esc(T.members[id].late.what)
            + (T.members[id].late.obj ? ' <b dir="ltr">' + esc(T.members[id].late.obj) + '</b>' : '') + '</span></p>';
        }).join('')
      : '<p class="v22-none">مفيش حد متأخر.</p>';

    var inText = inNow.length === 0 ? 'مفيش حد شغال دلوقتي'
      : inNow.length === 1 ? 'واحد شغال دلوقتي'
      : n(inNow.length) + ' شغالين دلوقتي';
    var strip = node('<section class="v22-team">'
      + '<div class="v22-team-h"><b>الفريق النهاردة</b>'
      + '<span>' + inText + '</span></div>'
      + '<div class="v22-pcs">' + chips + '</div>'
      + '<div class="v22-totals">'
      + '<div><b>' + n(t.rev) + '</b><span>وحدات اتراجعت</span></div>'
      + '<div><b>' + n(t.leads) + '</b><span>ليدز اترد عليها</span></div>'
      + '<div><b>' + n(t.view) + '</b><span>معاينات</span></div>'
      + '</div>'
      + '<div class="v22-lates"><b class="v22-lates-h">متأخرين</b>' + lateRows + '</div>'
      + '<p class="v22-note">الحضور من نبضة التطبيق (آخر ظهور أقل من دقيقة = شغال). الأرقام ديمو من متجر المتصفح.</p>'
      + '</section>');

    var anchor = body.querySelector('.v21-today');
    if (anchor) anchor.parentNode.insertBefore(strip, anchor.nextSibling);
    else body.insertBefore(strip, body.firstChild);
  }

  /* ---------- 4. every decision carries its due ---------- */
  function dueChips() {
    [].forEach.call(document.querySelectorAll('.adm-unit'), function (card) {
      if (!card.querySelector('[data-ok]')) return;      /* only what still waits for him */
      if (card.querySelector('.v22-due')) return;
      var meta = card.querySelector('.adm-umeta [dir="ltr"]');
      var code = txt(meta);
      var lvl = T.due[code];
      if (!lvl) return;
      var el = node('<p class="v22-due is-' + lvl + '"><i></i>' + T.dueText[lvl] + '</p>');
      var m = card.querySelector('.adm-umeta');
      if (!m) return;
      m.parentNode.insertBefore(el, m.nextSibling);
    });
  }

  /* the amber approvals list on التنبيهات carries the same due */
  function dueOnAlerts() {
    [].forEach.call(document.querySelectorAll('.v21-alert'), function (a) {
      var sub = a.querySelector('p span');
      if (!sub || a.querySelector('.v22-alert-due')) return;
      var code = txt(sub).split('·').pop().trim();
      var lvl = T.due[code];
      if (!lvl) return;
      sub.appendChild(node('<span class="v22-alert-due is-' + lvl + '">' + T.dueText[lvl] + '</span>'));
    });
  }

  decorateRows();
  teamStrip();
  dueChips();
  dueOnAlerts();

  /* a member can be linked straight to his panel: admin.html?member=m2 */
  var want = (location.search.match(/[?&]member=([a-z0-9]+)/i) || [])[1];
  if (want && T.members[want]) setTimeout(function () { openMember(want); }, 120);
})();
