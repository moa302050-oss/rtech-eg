/* R-TECH v15 — the admin side, laid out on the approved mock:
   photo band with the page title, pill tabs, stat cards with icons, unit cards,
   the member card, the invite card, the team list and the login card.
   Front-end only. Every write lands in localStorage; the note under each screen
   says what needs Supabase before it is real.
   No owner phone number is stored or rendered anywhere. */
(function () {
  var KEY = 'rtech.admin.v16';
  var U = (window.RT_UNITS || []).slice();
  var I = window.RT_ICONS || {};

  /* ---------- state ---------- */
  var seed = {
    me: null,
    members: [
      { id: 'm1', name: 'محمد', email: 'owner@r-tech.eg', role: 'owner', state: 'active', since: '2026-12-01', pass: 'owner2026', phone: '+20 112 345 6789' },
      { id: 'm2', name: 'سارة', email: 'sara@r-tech.eg', role: 'admin', state: 'active', since: '2026-12-10', pass: 'sara2026' },
      { id: 'm3', name: 'كريم', email: 'karim@r-tech.eg', role: 'sales', state: 'active', since: '2026-12-12', pass: 'karim2026' },
      { id: 'm4', name: 'منة', email: 'menna@r-tech.eg', role: 'telesales', state: 'invited', since: '2026-12-24', pass: 'menna2026' },
      { id: 'm5', name: 'يوسف', email: 'youssef@r-tech.eg', role: 'marketing', state: 'active', since: '2026-12-18', pass: 'youssef2026' }
    ],
    queue: null,
    leads: null,
    log: null,
    /* presence: last time each member's app was open. The demo seeds it; the real
       build writes the same shape from a heartbeat row on Supabase. */
    presence: null
  };

  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    var d = JSON.parse(JSON.stringify(seed));
    /* a first visit starts from the seed and then fills the lists below, exactly
       like a stored state does — returning the bare seed left the queue null */
    if (!s || typeof s !== 'object') s = d;
    ['members', 'queue', 'leads', 'log', 'presence'].forEach(function (k) { if (!s[k]) s[k] = d[k]; });
    if (!s.queue) s.queue = U.slice(0, 5).map(function (u, i) {
      return { code: u.code, by: ['كريم', 'منة', 'كريم', 'سارة', 'يوسف'][i], at: ['اليوم ١:٣٠', 'اليوم ١:٠٥', 'أمس ٦:٤٠', 'أمس ٤:١٥', 'أمس ١١:٠٠'][i], state: 'review' };
    });
    if (!s.leads) s.leads = [
      { id: 'l1', code: U[0] ? U[0].code : 'RT-201', who: 'عميل واتساب', at: 'اليوم ١٢:٠٤', owner: 'كريم', state: 'جديد' },
      { id: 'l2', code: U[2] ? U[2].code : 'RT-203', who: 'عميل واتساب', at: 'اليوم ١١:٤٧', owner: 'منة', state: 'اتكلمنا' },
      { id: 'l3', code: U[4] ? U[4].code : 'RT-205', who: 'عميل واتساب', at: 'أمس ٧:١٢', owner: 'كريم', state: 'معاينة' },
      { id: 'l4', code: U[6] ? U[6].code : 'RT-207', who: 'عميل واتساب', at: 'أمس ٥:٣٠', owner: '', state: 'جديد' }
    ];
    if (!s.presence) {
      var now = Date.now();
      s.presence = {
        m1: { at: new Date(now - 12000).toISOString(), out: false },
        m2: { at: new Date(now - 30000).toISOString(), out: false },
        m3: { at: new Date(now - 3 * 3600 * 1000).toISOString(), out: true },
        m4: { at: '', out: true },
        m5: { at: new Date(now - 20000).toISOString(), out: false }
      };
    }
    if (!s.log) s.log = [
      { at: 'اليوم ١٢:٠٤', by: 'منة', byId: 'm4', what: 'سجّلت ليد جديد من واتساب', obj: U[0] ? U[0].code : 'RT-201' },
      { at: 'اليوم ١١:٢٠', by: 'كريم', byId: 'm3', what: 'رفع وحدة للمراجعة', obj: U[2] ? U[2].code : 'RT-203' },
      { at: 'أمس ٦:٤٠', by: 'سارة', byId: 'm2', what: 'اعتمدت ونشرت وحدة', obj: U[0] ? U[0].code : 'RT-201' }
    ];
    /* every member signs in with a password of his own; a member stored by an
       older build gets the demo one so the same email keeps working */
    s.members.forEach(function (m) {
      if (!m.pass) m.pass = (String(m.email).split('@')[0] || 'rtech').replace(/[^a-zA-Z0-9]/g, '') + '2026';
    });
    return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var S = load();

  /* every entry carries the person who did it, what he did, the unit or object
     he did it on, and the time. There is no system line: if a person did it,
     his name is on it. */
  function log(what, obj) {
    var d = new Date();
    var hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0');
    S.log.unshift({
      at: 'اليوم ' + hh + ':' + mm, ts: d.toISOString(),
      by: S.me ? S.me.name : 'زائر', byId: S.me ? S.me.id : '',
      what: what, obj: obj || ''
    });
    S.log = S.log.slice(0, 60);
    save(S);
  }

  /* ---------- presence: who has the app open right now ----------
     a signed-in member's app writes his last_seen every 30 seconds while it is
     open. Online means last_seen is under a minute old and he did not sign out.
     Nothing here decides "online" from a stored flag, so a phone that goes away
     turns grey on its own. */
  var ONLINE_MS = 60000;
  function beat() {
    if (!S.me) return;
    S.presence = S.presence || {};
    S.presence[S.me.id] = { at: new Date().toISOString(), out: false };
    save(S);
  }
  function presenceOf(id) {
    var r = (S.presence || {})[id];
    if (!r || !r.at) return { online: false, at: null };
    var age = Date.now() - new Date(r.at).getTime();
    return { online: !r.out && age >= 0 && age < ONLINE_MS, at: r.at };
  }
  function seenText(p) {
    if (!p.at) return 'لسه مادخلش';
    if (p.online) return 'دلوقتي';
    var d = new Date(p.at), now = new Date();
    var same = d.toDateString() === now.toDateString();
    var hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0');
    return (same ? 'آخر ظهور اليوم ' : 'آخر ظهور ' + d.getDate() + '/' + (d.getMonth() + 1) + ' ') + hh + ':' + mm;
  }

  function presenceStrip() {
    return (S.members || []).filter(function (m) { return m.state !== 'revoked'; }).map(function (m) {
      var p = presenceOf(m.id);
      return '<div class="adm-pres"><span class="adm-dot' + (p.online ? ' is-on' : '') + '"></span>'
        + '<div class="adm-pres-t"><b>' + esc(m.name) + '</b><span>' + (ROLE[m.role] ? ROLE[m.role].ar : '') + '</span></div>'
        + '<span class="adm-pres-s">' + seenText(p) + '</span></div>';
    }).join('');
  }

  /* ---------- roles ---------- */
  var ROLE = {
    owner: { ar: 'مالك المنصة', en: 'Platform owner', sees: ['owner', 'dash', 'members', 'queue', 'leads', 'activity', 'team', 'notifications', 'fees'] },
    /* the permission screen (الأعضاء والصلاحيات) is the owner's alone */
    admin: { ar: 'أدمن', en: 'Admin', sees: ['queue', 'leads', 'activity', 'team'] },
    sales: { ar: 'سيلز', en: 'Sales', sees: ['leads', 'queue'] },
    telesales: { ar: 'تي سيلز', en: 'Telesales', sees: ['leads'] },
    marketing: { ar: 'ماركتنج', en: 'Marketing', sees: ['activity'] }
  };
  function can(area) {
    if (!S.me) return false;
    var r = ROLE[S.me.role];
    return !!r && r.sees.indexOf(area) > -1;
  }
  function meRole() { return S.me && ROLE[S.me.role] ? ROLE[S.me.role].ar : ''; }

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t == null ? '' : t).replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); }
  function unitOf(code) {
    for (var i = 0; i < U.length; i++) if (U[i].code === code) return U[i];
    return null;
  }
  function photo(u) { return u && u.imgs && u.imgs[0] ? '../demo/' + u.imgs[0] : ''; }
  function unitName(u, code) { return u ? (u.compound || u.district || code) : code; }
  function unitSize(u) { return u ? ((u.typeAr || '') + ' ' + u.size + ' م²') : ''; }

  var AREA = {
    owner: { t: 'لوحة المالك', e: 'OWNER' },
    dash: { t: 'نظرة المالك', e: 'OWNER' },
    login: { t: 'دخول الفريق', e: 'TEAM' },
    members: { t: 'الأعضاء والصلاحيات', e: 'MEMBERS' },
    queue: { t: 'قائمة الوحدات', e: 'QUEUE' },
    leads: { t: 'الليدز', e: 'LEADS' },
    activity: { t: 'سجل النشاط', e: 'ACTIVITY' },
    notifications: { t: 'التنبيهات', e: 'NOTIFICATIONS' },
    team: { t: 'خريطة الشركة', e: 'TEAM' },
    fees: { t: 'كشف العمولة', e: 'FEES' }
  };
  var ADMIN_TABS = [
    { id: 'members', ar: 'الأعضاء', href: 'admin.html' },
    { id: 'queue', ar: 'قائمة الوحدات', href: 'queue.html' },
    { id: 'leads', ar: 'الليدز', href: 'leads.html' },
    { id: 'activity', ar: 'السجل', href: 'activity.html' },
    { id: 'team', ar: 'خريطة', href: 'team.html' }
  ];

  /* one tab list for the chip row and the bottom bar, so a screen never appears
     in one and not the other. The owner gets his overview next to his queue. */
  function tabsFor() {
    var t = ADMIN_TABS.slice();
    if (S.me && S.me.role === 'owner') {
      t = [{ id: 'queue', ar: 'الوحدات', href: 'owner.html' },
           { id: 'dash', ar: 'نظرة عامة', href: 'dash.html' }]
        .concat(ADMIN_TABS.filter(function (x) { return x.id !== 'queue'; }));
    }
    return t;
  }

  /* ---------- the team tab bar: the five team screens, not the visitor's ---------- */
  var BAR_ICON = { members: 'user', queue: 'home', dash: 'bolt', leads: 'msg', activity: 'cal', team: 'map' };
  function adminBar(cur) {
    var tb = document.querySelector('.tabbar-in');
    if (!tb) return;
    /* the owner's own seat is a home screen; the team bar is the same five screens */
    var tabs = tabsFor();
    /* the bar carries five; the activity log stays in the chip row and the bell */
    if (S.me && S.me.role === 'owner') {
      tabs = tabs.filter(function (t) { return t.id !== 'activity'; });
    }
    var BAR_EN = { members: 'Members', queue: 'Units', dash: 'Overview', leads: 'Leads', activity: 'Log', team: 'Map' };
    tb.innerHTML = tabs.map(function (t) {
      var locked = !can(t.id);
      return '<a class="tab' + (t.id === cur ? ' is-cur' : '') + (locked ? ' is-off' : '') + '" href="'
        + (locked ? '#' : t.href) + '"' + (t.id === cur ? ' aria-current="page"' : '') + '>'
        + (I[BAR_ICON[t.id]] || I.home) + '<span class="lbl">' + t.ar + '</span>'
        + '<span class="en">' + (BAR_EN[t.id] || '') + '</span></a>';
    }).join('');
  }

  /* ---------- page furniture ---------- */
  function hero(area) {
    var a = AREA[area];
    return '<div class="adm-hero">'
      + '<div class="adm-hero-photo"></div>'
      + '<div class="adm-hero-in">'
      + '<span class="adm-eyebrow">' + a.e + '<i></i></span>'
      + '<h1>' + a.t + '</h1><span class="adm-rule"></span>'
      + '</div></div>';
  }
  function chips(cur) {
    return '<div class="dtabs adm-chips">' + tabsFor().map(function (t) {
      var locked = !can(t.id);
      return '<a href="' + (locked ? '#' : t.href) + '"' + (t.id === cur ? ' aria-current="page"' : '')
        + (locked ? ' class="is-locked" aria-disabled="true" title="دورك مش مسموح له هنا"' : '') + '>' + t.ar + '</a>';
    }).join('') + '</div>';
  }
  function page(area, body) { return hero(area) + chips(area) + '<div class="pad adm-body">' + body + '</div>'; }
  function sec(en, ar, count) {
    return '<div class="adm-sec"><div>' + (en ? '<span class="en">' + en + '</span>' : '') + '<h2>' + ar + '</h2></div>'
      + (count == null ? '' : '<span class="adm-count">' + count + '</span>') + '</div>';
  }
  function stat(icon, n, label) {
    var mut = typeof n === 'string';
    return '<div class="adm-stat"><i>' + icon + '</i><b' + (mut ? ' class="adm-stat-mut"' : '') + '>' + n + '</b><span>' + label + '</span></div>';
  }
  function statRow(cells) { return '<div class="adm-stats">' + cells.join('') + '</div>'; }

  /* the login band, drawn rather than photographed: the pyramids and the city
     in the brand navy with a gold horizon line, then the water under it */
  function skyline() {
    var far = '', near = '';
    var i, x, y;
    /* the far city: a low silhouette of towers, drawn small and quiet */
    var farBlocks = [[10,120,16,26],[30,112,12,34],[44,124,10,22],[58,116,14,30],[76,126,9,20],
                     [250,124,10,22],[264,114,14,32],[282,122,11,24],[296,110,13,36],[312,120,10,26],[326,126,9,20]];
    for (i = 0; i < farBlocks.length; i++) {
      var b = farBlocks[i];
      far += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" fill="#0D263C"/>';
    }
    /* the near city: darker, taller, in front of the far one */
    var nearBlocks = [[0,132,22,26],[24,120,16,38],[42,136,14,22],[212,128,18,30],[232,138,12,20],[246,124,16,34],[264,132,14,26],[280,142,10,16],[292,130,14,28],[308,140,12,18],[322,134,16,24],[340,142,12,16],[354,136,18,22]];
    for (i = 0; i < nearBlocks.length; i++) {
      var n = nearBlocks[i];
      near += '<rect x="' + n[0] + '" y="' + n[1] + '" width="' + n[2] + '" height="' + n[3] + '" fill="#060F19"/>';
      for (y = n[1] + 5; y < 154; y += 9) {
        near += '<rect x="' + (n[0] + 4) + '" y="' + y + '" width="1.6" height="1.6" fill="#D8A94A" opacity=".3"/>';
        if (n[2] > 13) near += '<rect x="' + (n[0] + n[2] - 6) + '" y="' + y + '" width="1.6" height="1.6" fill="#D8A94A" opacity=".18"/>';
      }
    }
    return '<svg class="adm-sky" viewBox="0 0 375 210" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'
      + '<defs>'
      + '<linearGradient id="skSky" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0" stop-color="#0A1F33"/><stop offset=".55" stop-color="#0B2135"/><stop offset="1" stop-color="#123049"/></linearGradient>'
      + '<radialGradient id="skGlow" cx=".5" cy=".78" r=".62">'
      + '<stop offset="0" stop-color="#D8A94A" stop-opacity=".26"/><stop offset="1" stop-color="#D8A94A" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="skLit" x1="0" y1="0" x2="1" y2="0">'
      + '<stop offset="0" stop-color="#1B3F5C"/><stop offset="1" stop-color="#123049"/></linearGradient>'
      + '<linearGradient id="skDark" x1="0" y1="0" x2="1" y2="0">'
      + '<stop offset="0" stop-color="#0A1B2B"/><stop offset="1" stop-color="#071320"/></linearGradient>'
      + '<linearGradient id="skReflect" x1="0" y1="0" x2="0" y2="1">'
      + '<stop offset="0" stop-color="#123049" stop-opacity=".55"/><stop offset="1" stop-color="#07101D" stop-opacity="0"/></linearGradient>'
      + '</defs>'
      + '<rect width="375" height="210" fill="url(#skSky)"/>'
      + '<rect width="375" height="210" fill="url(#skGlow)"/>'
      + far
      /* the big pyramid: one face lit, one in shadow, with a warm rim on the lit edge */
      + '<path d="M74 158 150 44 226 158Z" fill="url(#skLit)"/>'
      + '<path d="M150 44 226 158 150 158Z" fill="url(#skDark)"/>'
      + '<path d="M150 44 74 158" stroke="#E8C57E" stroke-width="1.2" stroke-opacity=".75" fill="none"/>'
      + '<path d="M150 44 226 158" stroke="#D8A94A" stroke-width=".8" stroke-opacity=".3" fill="none"/>'
      /* the two smaller ones behind and to the side */
      + '<path d="M212 158 250 104 288 158Z" fill="url(#skLit)" opacity=".92"/>'
      + '<path d="M250 104 288 158 250 158Z" fill="url(#skDark)" opacity=".92"/>'
      + '<path d="M250 104 212 158" stroke="#E8C57E" stroke-width="1" stroke-opacity=".6" fill="none"/>'
      + '<path d="M286 158 312 126 338 158Z" fill="url(#skLit)" opacity=".8"/>'
      + '<path d="M312 126 338 158 312 158Z" fill="url(#skDark)" opacity=".8"/>'
      + '<path d="M312 126 286 158" stroke="#E8C57E" stroke-width=".9" stroke-opacity=".45" fill="none"/>'
      + near
      /* the gold horizon, and the water taking the light under it */
      + '<path d="M0 158h375" stroke="#E8C57E" stroke-width="1.1" stroke-opacity=".55"/>'
      + '<rect y="158" width="375" height="52" fill="#050D16"/>'
      + '<path d="M74 158 150 196 226 158Z" fill="url(#skReflect)" opacity=".5"/>'
      + '<path d="M212 158 250 184 288 158Z" fill="url(#skReflect)" opacity=".35"/>'
      + '<path d="M40 172h54M118 182h74M210 174h62M290 186h48" stroke="#E8C57E" stroke-width=".9" stroke-opacity=".14"/>'
      + '</svg>';
  }

  /* ---------- login ---------- */
  function loginPage() {
    return '<div class="pad adm-loginpad">'
      + '<div class="panel adm-login">'
      + '<div class="adm-login-h"><span class="adm-lock2">' + I.lock + '</span><b>دخول الفريق</b></div>'
      + '<p class="adm-p adm-login-help">بالإيميل والباسورد اللي مالك المنصة عملهولك. للدخول هنا عرض للشكل — مفيش تحقق حقيقي لسه.</p>'
      + '<div class="adm-box">' + I.mail
      + '<div class="adm-bx"><label for="admEmail">الإيميل</label>'
      + '<input id="admEmail" type="email" inputmode="email" autocomplete="username" placeholder="name@r-tech.eg" dir="ltr"></div></div>'
      + '<div class="adm-box adm-box-pass">' + I.lock
      + '<div class="adm-bx"><label for="admPass">الباسورد</label>'
      + '<input id="admPass" type="password" autocomplete="current-password" placeholder="••••••••" dir="ltr"></div>'
      + '<button class="adm-eye" type="button" id="admEye" aria-label="إظهار الباسورد">' + I.eye + '</button></div>'
      + '<button class="btn-gold btn-block adm-go" id="admGo" type="button">دخول' + I.chevL + '</button>'
      + '<p class="legal adm-p" id="admErr" hidden></p>'
      + '<p class="legal adm-p adm-login-warn">ديمو مش محمي: الباسوردات في المتصفح، وأي حد يفتح اللينك يدخل.</p>'
      + '<details class="adm-demoaccts"><summary>حسابات الديمو</summary>'
      + S.members.filter(function (m) { return m.state !== 'revoked'; }).map(function (m) {
        return '<div class="adm-demoline"><span>' + esc(m.name) + '</span>'
          + '<span dir="ltr">' + esc(m.email) + '</span><b dir="ltr">' + esc(m.pass || '') + '</b></div>';
      }).join('')
      + '</details>'
      + '</div>'
      + '<div class="adm-loginband">' + skyline()
      + '<div class="adm-loginband-in"><b>R-TECH</b><small>REAL ESTATE · SMARTER</small></div></div>'
      + '</div>';
  }
  function wireLogin() {
    var go = $('#admGo'), mail = $('#admEmail'), pass = $('#admPass'), eye = $('#admEye');
    if (!go) return;
    if (eye) eye.addEventListener('click', function () {
      pass.type = pass.type === 'password' ? 'text' : 'password';
      pass.focus();
    });
    function submit() {
      var v = (mail.value || '').trim().toLowerCase();
      var p = pass.value || '';
      var err = $('#admErr');
      var m = S.members.filter(function (x) { return x.email.toLowerCase() === v; })[0];
      if (!m || !m.pass || m.pass !== p) { err.hidden = false; err.textContent = 'الإيميل أو الباسورد غلط.'; return; }
      if (m.state === 'revoked') { err.hidden = false; err.textContent = 'الحساب ده موقوف. كلم مالك المنصة.'; return; }
      /* the first sign-in is where the person sets his own password: the owner
         only hands him a temporary one */
      if (m.state === 'invited') { setPassCard(m); return; }
      S.me = { id: m.id, name: m.name, email: m.email, role: m.role, phone: m.phone || '' };
      save(S); beat();
      log(first ? 'دخل أول مرة وفعّل حسابه' : 'دخل على لوحة الفريق');
      if (forceLogin) { location.href = m.role === 'owner' ? 'owner.html' : (ROLE[m.role].sees.indexOf('queue') > -1 ? 'queue.html' : 'activity.html'); return; }
      /* the platform owner lands on his own overview, the team lands on its own screen */
      if (m.role === 'owner' && area !== 'queue' && area !== 'dash') { location.href = 'queue.html'; return; }
      location.reload();
    }
    go.addEventListener('click', submit);
    [mail, pass].forEach(function (f) { f.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); }); });
  }

  /* the invited member sets his password the first time he signs in */
  function setPassCard(m) {
    var card = $('.adm-login');
    if (!card) return;
    card.innerHTML = '<div class="adm-login-h"><span class="adm-lock2">' + I.lock + '</span><b>حدد باسوردك</b></div>'
      + '<p class="adm-p adm-login-help">أول دخول ليك يا ' + esc(m.name) + '. اختار باسورد لنفسك — 8 حروف على الأقل.</p>'
      + '<div class="adm-box">' + I.lock
      + '<div class="adm-bx"><label for="setP1">الباسورد الجديد</label>'
      + '<input id="setP1" type="password" placeholder="••••••••" dir="ltr"></div></div>'
      + '<div class="adm-box">' + I.lock
      + '<div class="adm-bx"><label for="setP2">تأكيد الباسورد</label>'
      + '<input id="setP2" type="password" placeholder="••••••••" dir="ltr"></div></div>'
      + '<button class="btn-gold btn-block adm-go" id="setGo" type="button">دخول' + I.chevL + '</button>'
      + '<p class="legal adm-p" id="setMsg" hidden></p>';
    $('#setGo').addEventListener('click', function () {
      var a = $('#setP1').value || '', b = $('#setP2').value || '', msg = $('#setMsg');
      if (a.length < 8) { msg.hidden = false; msg.textContent = 'الباسورد لازم 8 حروف على الأقل.'; return; }
      if (a !== b) { msg.hidden = false; msg.textContent = 'الباسوردين مش زي بعض.'; return; }
      m.pass = a; m.state = 'active';
      S.me = { id: m.id, name: m.name, email: m.email, role: m.role, phone: m.phone || '' };
      save(S); beat();
      log('دخل أول مرة وحدد باسورده');
      if (m.role === 'owner' && area !== 'queue' && area !== 'dash') { location.href = 'queue.html'; return; }
      location.reload();
    });
  }

  /* ---------- the signed-in member card ---------- */
  function meCard() {
    var m = S.me;
    var opts = Object.keys(ROLE).map(function (k) {
      return '<option value="' + k + '"' + (m.role === k ? ' selected' : '') + '>' + ROLE[k].ar + '</option>';
    }).join('');
    var phone = m.phone ? '<span dir="ltr">' + esc(m.phone) + '</span>' : '<span class="mut">مش متسجل</span>';
    return '<div class="panel adm-me">'
      + '<div class="adm-me-top">'
      + '<div class="adm-me-name"><b>' + esc(m.name) + '</b><span class="adm-me-role">' + meRole() + '</span></div>'
      + '<div class="adm-avbig">' + I.user + '</div>'
      + '</div>'
      + '<div class="adm-irow">' + I.mail + '<span dir="ltr">' + esc(m.email) + '</span></div>'
      + '<div class="adm-irow">' + I.phone + phone
      + '<button class="btn-line adm-edit" id="admEdit" type="button">تعديل' + I.pen + '</button></div>'
      /* editing my own number: the same field and the same gold button, not a browser dialog */
      + '<div class="adm-sub" id="admEditBox" hidden>'
      + '<div class="adm-box">' + I.phone
      + '<div class="adm-bx"><label for="admPhone">رقم الموبايل</label>'
      + '<input id="admPhone" type="tel" inputmode="tel" dir="ltr" placeholder="+20 1xx xxx xxxx" value="' + esc(m.phone || '') + '"></div></div>'
      + '<button class="btn-gold btn-block adm-go" type="button" id="admPhoneSave">احفظ' + I.check + '</button>'
      + '</div>'
      + '</div>';
  }
  function wireMe() {
    var sel = $('#admRole'), out = $('#admOut'), ed = $('#admEdit');
    if (sel) sel.addEventListener('change', function () {
      S.me.role = sel.value; save(S); log('غيّر الدور لـ' + ROLE[sel.value].ar); location.reload();
    });
    if (out) out.addEventListener('click', function () {
      log('خرج من اللوحة');
      S.presence = S.presence || {};
      S.presence[S.me.id] = { at: new Date().toISOString(), out: true };
      S.me = null; save(S); location.reload();
    });
    if (ed) ed.addEventListener('click', function () {
      var box = $('#admEditBox');
      if (!box) return;
      box.hidden = !box.hidden;
      if (!box.hidden) { var i = $('#admPhone'); if (i) i.focus(); }
    });
    var ps = $('#admPhoneSave');
    if (ps) ps.addEventListener('click', function () {
      var i = $('#admPhone');
      S.me.phone = (i && i.value ? i.value : '').trim();
      S.members.forEach(function (x) { if (x.id === S.me.id) x.phone = S.me.phone; });
      save(S); log('حدّث بياناته'); location.reload();
    });
  }

  /* ---------- 1. members ---------- */
  function membersScreen() {
    var rows = S.members.map(function (m) {
      var st = m.state === 'active' ? ['on', 'شغال'] : m.state === 'invited' ? ['rev', 'مدعو'] : ['', 'موقوف'];
      var isOwner = m.role === 'owner';
      var opts = Object.keys(ROLE).map(function (k) {
        return '<option value="' + k + '"' + (m.role === k ? ' selected' : '') + '>' + ROLE[k].ar + '</option>';
      }).join('');
      return '<div class="adm-mwrap">'
        + '<div class="adm-mrow">'
        + '<div class="avatar adm-av">' + I.user + '</div>'
        + '<div class="adm-mmain"><b>' + esc(m.name) + '</b><span dir="ltr">' + esc(m.email) + '</span></div>'
        + '<div class="adm-mchips"><span class="pill adm-role-pill">' + ROLE[m.role].ar + '</span>'
        + '<span class="pill ' + st[0] + '">' + st[1] + '</span>'
        + '</div>'
        + (isOwner ? '' : '<button class="adm-mmore" type="button" data-more="' + m.id + '" aria-label="إدارة الحساب">'
          + '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="12" cy="19" r="1.7"/></svg>'
          + '</button>')
        + '</div>'
        /* the owner's three actions on an account live behind the three dots,
           so the row itself stays as clean as his drawing */
        + (isOwner ? '' : '<div class="adm-menu" id="mm-' + m.id + '" hidden>'
          + '<div class="adm-box adm-box-sel">' + I.user
          + '<div class="adm-bx"><label for="rl-' + m.id + '">الدور</label>'
          + '<select id="rl-' + m.id + '" data-role="' + m.id + '">' + opts + '</select></div>' + I.chevD + '</div>'
          + '<div class="adm-mtwo">'
          + '<button class="adm-mbtn" type="button" data-pass="' + m.id + '">' + I.lock + 'باسورد جديد</button>'
          + '<button class="adm-mbtn' + (m.state === 'revoked' ? ' is-on' : '') + '" type="button" data-state="' + m.id + '">'
          + (m.state === 'revoked' ? 'تشغيل' : 'إيقاف') + '</button>'
          + '</div>'
          /* the same card, the same field and the same gold button as the invite form */
          + '<div class="adm-sub" id="pf-' + m.id + '" hidden>'
          + '<div class="adm-box">' + I.lock
          + '<div class="adm-bx"><label for="np-' + m.id + '">باسورد جديد لـ' + esc(m.name) + '</label>'
          + '<input id="np-' + m.id + '" type="password" dir="ltr" placeholder="8 حروف"></div>'
          + '<button class="adm-eye" type="button" data-eye="np-' + m.id + '" aria-label="إظهار الباسورد">' + I.eye + '</button></div>'
          + '<button class="btn-gold btn-block adm-go" type="button" data-passsave="' + m.id + '">احفظ الباسورد' + I.check + '</button>'
          + '<p class="legal adm-p" id="pm-' + m.id + '" hidden></p>'
          + '</div>'
          + '<div class="adm-sub" id="cf-' + m.id + '" hidden>'
          + '<p class="adm-p">توقف حساب ' + esc(m.name) + '؟ مش هيقدر يدخل تاني.</p>'
          + '<button class="btn-gold btn-block adm-go" type="button" data-stateok="' + m.id + '">أيوه، وقف الحساب' + I.check + '</button>'
          + '<button class="btn-line btn-block" type="button" data-cancel="' + m.id + '">إلغاء</button>'
          + '</div>'
          + '</div>')
        + '</div>';
    }).join('');

    var roleOpts = Object.keys(ROLE).map(function (k) {
      return '<option value="' + k + '"' + (k === 'sales' ? ' selected' : '') + '>' + ROLE[k].ar + '</option>';
    }).join('');
    return page('members', meCard()
      + '<button class="adm-outrow" id="admOut" type="button">تسجيل الخروج</button>'
      + sec('TEAM', 'الفريق', S.members.length + ' أعضاء')
      + '<div class="panel adm-list">' + rows + '</div>'
      + '<button class="btn-line adm-invbtn" type="button" id="invToggle">' + I.plus + ' إنشاء حساب</button>'
      + '<div class="panel adm-inv" id="invCard" hidden>'
      + '<button class="adm-inv-x" type="button" id="invClose" aria-label="إغلاق">' + I.x + '</button>'
      + '<div class="adm-inv-h">' + I.shield + '<b>دعوة عضو</b></div>'
      + '<p class="adm-p">بتعمله حساب بدور وباسورد مؤقت، وأول دخول ليه بيحدد باسورده.</p>'
      + '<div class="adm-box">' + I.mail
      + '<div class="adm-bx"><label for="invMail">إيميل العضو</label>'
      + '<input id="invMail" type="email" inputmode="email" placeholder="name@r-tech.eg" dir="ltr"></div></div>'
      + '<div class="adm-box adm-box-sel">' + I.user
      + '<div class="adm-bx"><label for="invRole">الدور</label><select id="invRole">' + roleOpts + '</select></div>'
      + I.chevD + '</div>'
      + '<div class="adm-invtwo">'
      + '<div class="adm-box">' + I.user
      + '<div class="adm-bx"><label for="invName">الاسم</label>'
      + '<input id="invName" type="text" placeholder="اسم الموظف"></div></div>'
      + '<div class="adm-box">' + I.lock
      + '<div class="adm-bx"><label for="invPass">باسورد مؤقت</label>'
      + '<input id="invPass" type="password" placeholder="8 حروف" dir="ltr"></div>'
      + '<button class="adm-eye" type="button" id="invEye" aria-label="إظهار الباسورد">' + I.eye + '</button></div>'
      + '</div>'
      + '<button class="btn-gold btn-block adm-go" id="invGo" type="button">ابعت الدعوة' + I.send + '</button>'
      + '<p class="legal adm-p" id="invMsg" hidden></p>'
      + '</div>'
      + '<p class="legal adm-legal">الأعضاء والأدوار والباسوردات هنا محفوظة في المتصفح بس. الحقيقي محتاج Supabase: جدول أعضاء + Auth + سياسات RLS لكل دور.</p>');
  }
  function wireMembers() {
    if ($('#invToggle') && /[?&]invite=1/.test(location.search)) {
      $('#invCard').hidden = false; $('#invToggle').hidden = true;
      var f0 = $('#invMail'); if (f0) f0.focus();
    }
    if ($('#invToggle')) $('#invToggle').addEventListener('click', function () {
      var c = $('#invCard'); c.hidden = false; $('#invToggle').hidden = true;
      var f = $('#invMail'); if (f) f.focus();
    });
    if ($('#invClose')) $('#invClose').addEventListener('click', function () {
      $('#invCard').hidden = true; $('#invToggle').hidden = false;
    });
    var go = $('#invGo'), eye = $('#invEye');
    if (eye) eye.addEventListener('click', function () {
      var f = $('#invPass');
      f.type = f.type === 'password' ? 'text' : 'password';
      f.focus();
    });
    if (go) go.addEventListener('click', function () {
      var name = ($('#invName').value || '').trim();
      var mail = ($('#invMail').value || '').trim().toLowerCase();
      var role = $('#invRole').value;
      var pw = $('#invPass').value || '';
      var msg = $('#invMsg');
      function bad(t) { msg.hidden = false; msg.textContent = t; }
      if (name.length < 2) return bad('اكتب اسم الموظف.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) return bad('الإيميل مش مظبوط.');
      if (S.members.some(function (m) { return m.email.toLowerCase() === mail; })) return bad('الإيميل ده موجود بالفعل.');
      if (pw.length < 8) return bad('الباسورد لازم 8 حروف على الأقل.');
      S.members.push({ id: 'm' + Date.now(), name: name, email: mail, role: role, state: 'invited', since: 'اليوم', pass: pw });
      save(S); log('أنشأ حساب لـ' + name + ' (' + ROLE[role].ar + ')', mail);
      location.reload();
    });
    $$('[data-more]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-more'), m = $('#mm-' + id);
        if (!m) return;
        $$('.adm-menu').forEach(function (x) { if (x !== m) x.hidden = true; });
        m.hidden = !m.hidden;
      });
    });
    /* the owner manages an account after it exists: role, password, on/off */
    $$('[data-role]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var m = S.members.filter(function (x) { return x.id === sel.getAttribute('data-role'); })[0];
        if (!m || m.role === 'owner') return;
        m.role = sel.value; save(S);
        log('غيّر دور ' + m.name + ' لـ' + ROLE[sel.value].ar, m.email);
        location.reload();
      });
    });
    $$('[data-pass]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-pass');
        var f = $('#pf-' + id), c = $('#cf-' + id);
        if (c) c.hidden = true;
        if (f) { f.hidden = !f.hidden; if (!f.hidden) { var i = $('#np-' + id); if (i) i.focus(); } }
      });
    });
    $$('[data-eye]').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = document.getElementById(b.getAttribute('data-eye'));
        if (!i) return;
        i.type = i.type === 'password' ? 'text' : 'password';
        i.focus();
      });
    });
    $$('[data-passsave]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-passsave');
        var m = S.members.filter(function (x) { return x.id === id; })[0];
        var i = $('#np-' + id), msg = $('#pm-' + id);
        if (!m || !i) return;
        var v = (i.value || '').trim();
        if (v.length < 8) { if (msg) { msg.hidden = false; msg.textContent = 'الباسورد لازم 8 حروف على الأقل.'; } return; }
        m.pass = v; save(S);
        log('عمل باسورد جديد لـ' + m.name, m.email);
        location.reload();
      });
    });
    $$('[data-state]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-state');
        var m = S.members.filter(function (x) { return x.id === id; })[0];
        if (!m || m.role === 'owner') return;
        if (m.state === 'revoked') {   /* bringing an account back needs no question */
          m.state = 'active'; save(S);
          log('رجّع حساب ' + m.name, m.email);
          location.reload();
          return;
        }
        var f = $('#pf-' + id), c = $('#cf-' + id);
        if (f) f.hidden = true;
        if (c) c.hidden = !c.hidden;
      });
    });
    $$('[data-stateok]').forEach(function (b) {
      b.addEventListener('click', function () {
        var m = S.members.filter(function (x) { return x.id === b.getAttribute('data-stateok'); })[0];
        if (!m || m.role === 'owner') return;
        m.state = 'revoked'; save(S);
        log('وقف حساب ' + m.name, m.email);
        location.reload();
      });
    });
    $$('[data-cancel]').forEach(function (b) {
      b.addEventListener('click', function () {
        var c = $('#cf-' + b.getAttribute('data-cancel'));
        if (c) c.hidden = true;
      });
    });
  }

  /* ---------- 2. the units queue ---------- */
  function queueCard(q, isDone) {
    var u = unitOf(q.code);
    return '<div class="adm-unit">'
      + (photo(u) ? '<img class="adm-uthumb" src="' + esc(photo(u)) + '" alt="" loading="lazy">' : '')
      + '<div class="adm-umain">'
      + '<h4>' + esc(unitName(u, q.code)) + I.pin + '</h4>'
      + '<p class="adm-usize">' + esc(unitSize(u)) + '</p>'
      + '<p class="adm-umeta"><span dir="ltr">' + esc(q.code) + '</span> · رفعها ' + esc(q.by) + ' · ' + esc(q.at) + '</p>'
      + '<div class="adm-uchips"><span class="pill ' + (isDone ? 'on' : 'rev') + '">' + (isDone ? 'منشورة' : 'قيد المراجعة') + '</span>'
      + (isDone ? '<span class="adm-none">' + esc(q.by2 || '') + '</span>'
        : '<button class="btn-gold adm-ok" type="button" data-ok="' + esc(q.code) + '">اعتماد وتم' + I.check + '</button>')
      + '<span class="adm-uchev">' + I.chevL + '</span>'
      + '</div></div></div>';
  }
  function queueScreen() {
    var review = S.queue.filter(function (q) { return q.state === 'review'; });
    var done = S.queue.filter(function (q) { return q.state !== 'review'; });
    var team = S.members.filter(function (m) { return m.state === 'active'; }).length;
    return page('queue',
      statRow([stat(I.bolt, review.length, 'قيد المراجعة'), stat(I.eye, done.length, 'منشورة'), stat(I.cal, team, 'فريق شغال')])
      + sec('', 'مستنية مراجعة')
      + '<div class="panel adm-list">' + (review.length ? review.map(function (q) { return queueCard(q, false); }).join('') : '<p class="adm-p">مفيش حاجة مستنية.</p>') + '</div>'
      + (done.length ? sec('', 'اتعتمدت') + '<div class="panel adm-list">' + done.map(function (q) { return queueCard(q, true); }).join('') + '</div>' : '')
      + (S.me && S.me.role === 'owner'
        ? '<p class="legal adm-legal"><a href="login.html" style="color:var(--gold);text-decoration:none">دخول الفريق</a> · شاشة دخول الفريق زي ما هي، للعرض</p>'
        : '')
      + '<p class="legal adm-legal">الاعتماد هنا بيغيّر حالة في المتصفح بس. الحقيقي محتاج Supabase: جدول وحدات + عمود حالة + سجل مين اعتمد وامتى، وسياسة RLS تمنع غير المالك والأدمن من الاعتماد.</p>');
  }
  function wireQueue() {
    $$('[data-ok]').forEach(function (b) {
      b.addEventListener('click', function () {
        var code = b.getAttribute('data-ok');
        var q = S.queue.filter(function (x) { return x.code === code; })[0];
        if (!q) return;
        q.state = 'live'; q.by2 = 'اعتمدها ' + (S.me ? S.me.name : '');
        save(S); log('اعتمد ونشر الوحدة', code);
        location.reload();
      });
    });
  }

  /* ---------- 3. leads ---------- */
  function leadsScreen() {
    var staff = S.members.filter(function (m) { return m.state === 'active' && m.role !== 'owner'; });
    var rows = S.leads.map(function (l) {
      var u = unitOf(l.code);
      var opts = '<option value="">مش متعيّن</option>' + staff.map(function (m) {
        return '<option value="' + esc(m.name) + '"' + (l.owner === m.name ? ' selected' : '') + '>' + esc(m.name) + '</option>';
      }).join('');
      return '<div class="adm-unit">'
        + (photo(u) ? '<img class="adm-uthumb" src="' + esc(photo(u)) + '" alt="" loading="lazy">' : '')
        + '<div class="adm-umain">'
        + '<h4>' + esc(unitName(u, l.code)) + I.pin + '</h4>'
        + '<p class="adm-usize">' + esc(unitSize(u)) + '</p>'
        + '<p class="adm-umeta"><span dir="ltr">' + esc(l.code) + '</span> · ' + esc(l.who) + ' · ' + esc(l.at) + '</p>'
        + '<div class="adm-leadrow">'
        + '<label class="adm-assign"><span class="adm-lbl">المسؤول</span>'
        + '<select data-lead="' + l.id + '">' + opts + '</select>' + I.chevD + '</label>'
        + '<span class="adm-statewrap"><span class="adm-lbl">حالة الليد</span>'
        + '<span class="pill adm-state">' + esc(l.state) + '</span></span>'
        + '</div></div></div>';
    }).join('');
    return page('leads',
      statRow([
        stat(I.msg, S.leads.length, 'ليدز'),
        stat(I.user, S.leads.filter(function (l) { return !l.owner; }).length, 'مش متعيّن'),
        stat(I.eye, S.leads.filter(function (l) { return l.state === 'معاينة'; }).length, 'معاينات')
      ])
      + '<div class="panel adm-list">' + (rows || '<p class="adm-p">مفيش ليدز.</p>') + '</div>'
      + '<p class="legal adm-legal">كل ليد بيبدأ من واتساب R-TECH وهو شايل كود الوحدة، ومحدش بيشوف رقم حد. الحقيقي محتاج Supabase: جدول ليدز + عمود مسؤول + ربط بكود الوحدة.</p>');
  }
  function wireLeads() {
    $$('[data-lead]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var l = S.leads.filter(function (x) { return x.id === sel.getAttribute('data-lead'); })[0];
        if (!l) return;
        l.owner = sel.value; save(S);
        log(sel.value ? 'عيّن مسؤول الليد لـ' + sel.value : 'شال مسؤول الليد', l.code);
        location.reload();
      });
    });
  }

  /* ---------- 4. activity ---------- */
  function activityScreen() {
    var isOwner = S.me && S.me.role === 'owner';
    var mine = S.log.filter(function (l) {
      if (isOwner) return true;
      return l.byId ? l.byId === S.me.id : l.by === S.me.name;
    });
    var rows = mine.map(function (l) {
      var m = S.members.filter(function (x) { return x.id === l.byId; })[0];
      var role = m && ROLE[m.role] ? ROLE[m.role].ar : '';
      return '<div class="adm-log"><div class="adm-logi">' + esc(String(l.by || '؟').charAt(0)) + '</div>'
        + '<div class="adm-logt">'
        + '<div class="adm-logwho"><b>' + esc(l.by) + '</b>'
        + (role ? '<span class="pill adm-role-pill">' + role + '</span>' : '') + '</div>'
        + '<span class="adm-logwhat">' + esc(l.what) + '</span>'
        + '<span class="adm-logmeta">' + (l.obj ? '<span dir="ltr">' + esc(l.obj) + '</span> · ' : '') + esc(l.at) + '</span>'
        + '</div></div>';
    }).join('');
    return page('activity',
      (isOwner ? '' : '<p class="legal adm-legal" style="text-align:start;padding:0 2px 8px">انت شايف اللي انت عملته بس. المالك هو اللي بيشوف السجل كله.</p>')
      + '<div class="panel adm-list">' + (rows || '<p class="adm-p">مفيش نشاط لسه.</p>') + '</div>'
      + '<p class="legal adm-legal">كل سطر مكتوب فيه مين عمله وامتى. السجل ده ديمو محفوظ في المتصفح. على Supabase كل سطر بيتكتب باسم صاحبه، ومحدش يقدر يعدّل فيه ولا يمسحه.</p>');
  }

  /* ---------- 4b. the owner's notifications ----------
     the same shell as every other owner screen; the amber «مستني موافقتك» group
     above the list is added by owner21.js from the queue */
  function notifScreen() {
    return page('notifications',
      '<div id="notifList"></div>'
      + '<div id="notifEmpty" class="empty" hidden>'
      + '<b>مفيش تنبيهات</b>'
      + '<p>لما تحفظ وحدة أو تبعت طلب، هتلاقي التنبيه هنا.</p>'
      + '<a class="btn-line" href="map.html">شوف الوحدات</a>'
      + '</div>'
      + '<p class="legal adm-legal">التنبيهات دي من اللي انت عملته على الجهاز ده — مفيش إشعارات من السيرفر لسه.</p>');
  }

  /* ---------- 5. the company map ---------- */
  function teamScreen() {
    var rows = Object.keys(ROLE).map(function (k) {
      var r = ROLE[k];
      var sees = r.sees.map(function (a) {
        var t = ADMIN_TABS.filter(function (x) { return x.id === a; })[0];
        return t ? t.ar : (AREA[a] ? AREA[a].t : a);
      }).join(' · ');
      /* the same members the الأعضاء list shows: everyone with the role who is not revoked,
         with a pending invitation counted apart so the two screens can never disagree */
      var of = S.members.filter(function (m) { return m.role === k && m.state !== 'revoked'; });
      var act = of.filter(function (m) { return m.state === 'active'; }).length;
      var inv = of.length - act;
      var count = act + ' عضو' + (inv ? ' · ' + inv + ' دعوة' : '');
      return '<div class="adm-map">'
        + '<div class="adm-mapdot' + (k === 'owner' ? ' is-owner' : '') + '"></div>'
        + '<div class="adm-mapt"><b>' + r.ar + '</b><span>بيشوف: ' + sees + '</span></div>'
        + '<span class="pill adm-role-pill">' + count + '</span></div>';
    }).join('');
    return page('team',
      '<div class="panel adm-pad adm-org">'
      + '<b class="adm-h">ريتيك — خريطة الصلاحيات</b>'
      + '<p class="adm-p">المالك فوق الكل. الأدمن بيدير اليومي. كل قسم بيدخل يشوف الجزء بتاعه بس.</p>'
      + '</div>'
      + '<div class="panel adm-list">' + rows + '</div>'
      + '<p class="legal adm-legal">الصلاحيات دي معروضة ومطبّقة على الشاشات هنا. الحقيقي محتاج Supabase: دور لكل عضو في الـJWT، وسياسة RLS لكل جدول — وده اللي بيقفل الشاشة فعلاً مش الزرار.</p>');
  }

  /* keep the active tab visible when the row scrolls on a narrow phone */
  function centerChip() {
    var row = $('.adm-chips'), cur = $('.adm-chips a[aria-current="page"]');
    if (!row || !cur) return;
    var r = row.getBoundingClientRect(), a = cur.getBoundingClientRect();
    var delta = (a.left + a.width / 2) - (r.left + r.width / 2);
    row.scrollLeft += delta;
  }

  /* ---------- 0. the owner's own seat ---------- */
  /* his three screens keep their shape; the dashboard is what sits above them.
     Every tile is counted from what the app already holds — the review queue, the
     leads, the member list. A zero says «مفيش» instead of a number, and there is
     no invented view, inquiry or commission figure anywhere. */
  function ownerScreen() {
    var queue = S.queue || [], leads = S.leads || [], members = S.members || [];
    var review = queue.filter(function (x) { return x.state === 'review'; });
    var done = queue.filter(function (x) { return x.state !== 'review'; });
    var active = members.filter(function (m) { return m.state === 'active'; }).length;
    var invites = members.filter(function (m) { return m.state === 'invited'; }).length;
    var finishing = 0; /* nothing is recorded from the finishing page: it opens a WhatsApp chat */
    /* the inventory is the 157 units the app already carries, split by how they
       are offered. Nothing here is entered by hand. */
    var all = U.slice();
    var total = all.length;
    var sale = all.filter(function (u) { return u.deal === 'sale'; }).length;
    var rent = all.filter(function (u) { return u.deal === 'rent'; }).length;
    var resi = all.filter(function (u) { return u.sector === 'residential'; }).length;
    var coastal = all.filter(function (u) { return u.sector === 'coastal'; }).length;
    function pct(a, b) { return b ? Math.round(a * 100 / b) : null; }
    function ratioRow(label, a, b) {
      var v = pct(a, b);
      return '<div class="adm-ratio"><div class="adm-ratio-t"><b>' + label + '</b><span>' + (v == null ? 'مفيش' : v + '%') + '</span></div>'
        + '<div class="adm-bar"><i style="width:' + (v == null ? 0 : v) + '%"></i></div>'
        + '<span class="adm-ratio-s">' + a + ' من ' + b + '</span></div>';
    }
    var assigned = leads.filter(function (l) { return !!l.owner; }).length;
    var headRoles = Object.keys(ROLE);
    var byState = {}, order = [];
    leads.forEach(function (l) {
      if (!byState[l.state]) { byState[l.state] = 0; order.push(l.state); }
      byState[l.state]++;
    });
    function n(v) { return v ? v : 'مفيش'; }

    function entry(href, icon, title, sub) {
      return '<a class="row" href="' + href + '">' + (I[icon] || I.home)
        + '<div><b>' + title + '</b>' + (sub ? '<div class="sub">' + sub + '</div>' : '') + '</div>'
        + '<span class="chev">' + I.chevL + '</span></a>';
    }

    var leadChips = order.length
      ? order.map(function (st) { return '<span class="pill">' + esc(st) + ' <b>' + byState[st] + '</b></span>'; }).join('')
      : '<span class="mut">مفيش ليدز مسجلة</span>';

    /* the overview is a tab of its own, so its chip lights up like every other */
    var here = document.body.getAttribute('data-admin') === 'dash' ? 'dash' : 'owner';
    return page(here,
      sec('', 'نظرة سريعة')
      + statRow([
        stat(I.bolt, n(review.length), 'قيد المراجعة'),
        stat(I.eye, n(done.length), 'منشورة'),
        stat(I.cal, n(active), 'فريق شغال'),
        stat(I.msg, n(leads.length), 'الليدز'),
        stat(I.sparkle, n(finishing), 'طلبات التشطيب')
      ])
      + '<p class="legal adm-legal" style="text-align:start;padding:8px 2px 0">طلبات التشطيب والصيانة مش بتتسجل في التطبيق: الزائر بيكلم الفريق على واتساب.</p>'

      /* what is on the shelf: resale against rental, counted from the units */
      + sec('', 'الوحدات')
      + '<div class="panel adm-pad adm-invsplit">'
      + '<div class="adm-split"><div><span>للبيع</span><b>' + sale + '</b></div><div class="adm-split-r"><i style="width:' + (pct(sale, total) || 0) + '%"></i></div></div>'
      + '<div class="adm-split"><div><span>للإيجار</span><b>' + rent + '</b></div><div class="adm-split-r"><i style="width:' + (pct(rent, total) || 0) + '%"></i></div></div>'
      + '<p class="adm-ratio-s" style="margin-block-start:6px">' + total + ' وحدة على الموقع · محسوبة من الوحدات نفسها</p>'
      + '</div>'

      /* the ratios: each one is a real division of what the app holds */
      + sec('', 'النسب')
      + '<div class="panel adm-pad adm-ratios">'
      + ratioRow('الوحدات للبيع', sale, total)
      + ratioRow('الوحدات للإيجار', rent, total)
      + ratioRow('الوحدات السكنية', resi, total)
      + ratioRow('الوحدات الساحلية', coastal, total)
      + ratioRow('اعتماد الوحدات', done.length, done.length + review.length)
      + ratioRow('الليدز المتعيّنة', assigned, leads.length)
      + '<p class="adm-ratio-s" style="margin-block-start:2px">مفيش نسبة مبيعات مقفولة: مفيش صفقة متسجلة في الديمو، فمكانها «مفيش» مش رقم.</p>'
      + '</div>'

      /* who is on the team, by role */
      + sec('', 'الفريق')
      + '<div class="panel adm-list">'
      + headRoles.map(function (k) {
        var on = members.filter(function (m) { return m.role === k && m.state === 'active'; }).length;
        var inv = members.filter(function (m) { return m.role === k && m.state === 'invited'; }).length;
        return '<div class="adm-hcrow"><span class="adm-role-pill pill">' + ROLE[k].ar + '</span>'
          + '<b>' + (on || 'مفيش') + '</b>'
          + '<span class="adm-hcinv">' + (inv ? inv + ' مدعو' : '') + '</span></div>';
      }).join('')
      + '</div>'

      /* who has the app open right now, and when the rest were last seen */
      + sec('', 'مين معانا دلوقتي')
      + '<div class="panel adm-list" id="ownPresence">' + presenceStrip() + '</div>'
      + '<p class="legal adm-legal" style="text-align:start;padding:4px 2px 0">الحضور ديمو: التطبيق بيكتب آخر ظهور كل 30 ثانية وهو مفتوح، وأونلاين يعني آخر ظهور أقل من دقيقة. حضور باقي الفريق هنا أرقام ديمو — الحقيقي محتاج عمود heartbeat على Supabase.</p>'

      + (order.length ? sec('', 'الليدز حسب الحالة')
        + '<div class="panel adm-pad"><div class="adm-leadstates">' + leadChips + '</div></div>' : '')

      + sec('', 'كل التابات')
      + '<div class="panel adm-list adm-entries">'
      + entry('owner.html', 'home', 'قائمة الوحدات', n(review.length) === 'مفيش' ? 'مفيش حاجة مستنية' : review.length + ' مستنية مراجعة')
      + entry('admin.html', 'user', 'الأعضاء والصلاحيات', active + ' عضو · ' + (invites ? invites + ' دعوة معلّقة' : 'مفيش دعوات معلّقة'))
      + entry('leads.html', 'msg', 'الليدز', leads.length ? leads.length + ' ليد' : 'مفيش ليدز')
      + entry('activity.html', 'cal', 'سجل النشاط', 'آخر اللي حصل على المنصة')
      + entry('team.html', 'map', 'خريطة الشركة', 'الأدوار والدعوات')
      + entry('admin.html?invite=1', 'plus', 'إضافة عضو', 'اسم وإيميل ودور وباسورد')
      + '<button class="row" type="button" id="ownSetBtn">' + I.settings
      + '<div><b>إعدادات</b><div class="sub">بياناتك، دورك، والخروج</div></div>'
      + '<span class="chev">' + I.chevD + '</span></button>'
      + '</div>'
      + '<div id="ownSet" hidden style="margin-block-start:10px">' + meCard() + '</div>'

      /* the queue, as he drew it, sitting right under the dashboard */
      + sec('', 'قائمة الوحدات')
      + '<div class="panel adm-list">'
      + (review.length ? review.map(function (q) { return queueCard(q, false); }).join('') : '<p class="adm-p">مفيش حاجة مستنية مراجعة.</p>')
      + '</div>'
      + (done.length ? sec('', 'اتعتمدت')
        + '<div class="panel adm-list">' + done.map(function (q) { return queueCard(q, true); }).join('') + '</div>' : '')
      + (S.me && S.me.role === 'owner'
        ? '<p class="legal adm-legal"><a href="login.html" style="color:var(--gold);text-decoration:none">دخول الفريق</a> · شاشة دخول الفريق زي ما هي، للعرض</p>'
        : '')
      + '<p class="legal adm-legal">الاعتماد هنا بيغيّر حالة في المتصفح بس. الحقيقي محتاج Supabase: جدول وحدات + عمود حالة + سجل مين اعتمد وامتى.</p>');
  }
  function wireOwner() {
    setInterval(function () {
      var el = $('#ownPresence');
      if (el) el.innerHTML = presenceStrip();
    }, 30000);
    var b = $('#ownSetBtn');
    if (b) b.addEventListener('click', function () {
      var p = $('#ownSet');
      p.hidden = !p.hidden;
      if (!p.hidden) p.scrollIntoView({ block: 'center' });
    });
  }

  /* the commission ledger is a page of its own: the numbers strip links into it */
  function feesScreen() {
    return page('fees', window.RT_MONEY && window.RT_MONEY.screen ? window.RT_MONEY.screen() : '');
  }

  /* ---------- boot ---------- */
  var area = document.body.getAttribute('data-admin');
  var render = { owner: ownerScreen, dash: ownerScreen, members: membersScreen, queue: queueScreen, leads: leadsScreen, activity: activityScreen, team: teamScreen, notifications: notifScreen, fees: feesScreen }[area];
  var box = $('#adm');
  if (!box || !render) return;

  var bar = document.querySelector('.tabbar');
  /* the team login also has its own page, so the owner can show that flow
     without being signed out of his own */
  var forceLogin = document.body.getAttribute('data-force-login') === '1';
  if (forceLogin) S.me = null;
  /* the owner's entry page is his template, not a login: in the demo he arrives
     already signed in as the owner. The team side keeps its sign-in. */
  if (!S.me && document.body.getAttribute('data-owner-entry') === '1') {
    var own = S.members.filter(function (m) { return m.role === 'owner' && m.state !== 'revoked'; })[0];
    if (own) {
      S.me = { id: own.id, name: own.name, email: own.email, role: own.role, phone: own.phone || '' };
      save(S);
      var once = 'rtech.owner.entered';
      try { if (!sessionStorage.getItem(once)) { sessionStorage.setItem(once, '1'); log('دخل على لوحة الفريق'); } } catch (e) {}
    }
  }
  if (!S.me) {
    if (bar) bar.hidden = true;
    box.innerHTML = hero('login') + loginPage();
    wireLogin();
  } else if (!can(area)) {
    box.innerHTML = page(area, '<div class="panel adm-pad"><b class="adm-h">مش مسموح</b>'
      + '<p class="adm-p">دورك (' + meRole() + ') مش بيدخل هنا. الصلاحية دي لمالك المنصة.</p></div>');
  } else {
    box.innerHTML = render();
    beat();
    setInterval(beat, 30000);
    wireMe(); wireMembers(); wireQueue(); wireLeads(); wireOwner();
    centerChip();
    window.addEventListener('load', centerChip);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(centerChip);
    setTimeout(centerChip, 300);
  }
})();
