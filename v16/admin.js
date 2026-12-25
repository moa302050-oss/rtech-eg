/* R-TECH v15 — the admin side, laid out on the approved mock:
   photo band with the page title, pill tabs, stat cards with icons, unit cards,
   the member card, the invite card, the team list and the login card.
   Front-end only. Every write lands in localStorage; the note under each screen
   says what needs Supabase before it is real.
   No owner phone number is stored or rendered anywhere. */
(function () {
  var KEY = 'rtech.admin.v15';
  var U = (window.RT_UNITS || []).slice();
  var I = window.RT_ICONS || {};

  /* ---------- state ---------- */
  var seed = {
    me: null,
    members: [
      { id: 'm1', name: 'محمد', email: 'owner@r-tech.eg', role: 'owner', state: 'active', since: '2026-12-01' },
      { id: 'm2', name: 'سارة', email: 'sara@r-tech.eg', role: 'admin', state: 'active', since: '2026-12-10' },
      { id: 'm3', name: 'كريم', email: 'karim@r-tech.eg', role: 'sales', state: 'active', since: '2026-12-12' },
      { id: 'm4', name: 'منة', email: 'menna@r-tech.eg', role: 'telesales', state: 'invited', since: '2026-12-24' },
      { id: 'm5', name: 'يوسف', email: 'youssef@r-tech.eg', role: 'marketing', state: 'active', since: '2026-12-18' }
    ],
    queue: null,
    leads: null,
    log: null
  };

  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    var d = JSON.parse(JSON.stringify(seed));
    if (!s || typeof s !== 'object') return d;
    ['members', 'queue', 'leads', 'log'].forEach(function (k) { if (!s[k]) s[k] = d[k]; });
    if (!s.queue) s.queue = U.slice(0, 5).map(function (u, i) {
      return { code: u.code, by: ['كريم', 'منة', 'كريم', 'سارة', 'يوسف'][i], at: ['اليوم ١:٣٠', 'اليوم ١:٠٥', 'أمس ٦:٤٠', 'أمس ٤:١٥', 'أمس ١١:٠٠'][i], state: 'review' };
    });
    if (!s.leads) s.leads = [
      { id: 'l1', code: U[0] ? U[0].code : 'RT-201', who: 'عميل واتساب', at: 'اليوم ١٢:٠٤', owner: 'كريم', state: 'جديد' },
      { id: 'l2', code: U[2] ? U[2].code : 'RT-203', who: 'عميل واتساب', at: 'اليوم ١١:٤٧', owner: 'منة', state: 'اتكلمنا' },
      { id: 'l3', code: U[4] ? U[4].code : 'RT-205', who: 'عميل واتساب', at: 'أمس ٧:١٢', owner: 'كريم', state: 'معاينة' },
      { id: 'l4', code: U[6] ? U[6].code : 'RT-207', who: 'عميل واتساب', at: 'أمس ٥:٣٠', owner: '', state: 'جديد' }
    ];
    if (!s.log) s.log = [
      { at: 'اليوم ١٢:٠٤', who: 'النظام', what: 'ليد جديد على الوحدة ' + (U[0] ? U[0].code : 'RT-201') },
      { at: 'اليوم ١١:٢٠', who: 'كريم', what: 'رفع وحدة للمراجعة' },
      { at: 'أمس ٦:٤٠', who: 'سارة', what: 'اعتمدت ونشرت وحدة' }
    ];
    return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var S = load();

  function log(what) {
    var d = new Date();
    var hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0');
    S.log.unshift({ at: 'اليوم ' + hh + ':' + mm, who: S.me ? S.me.name : 'زائر', what: what });
    S.log = S.log.slice(0, 60);
    save(S);
  }

  /* ---------- roles ---------- */
  var ROLE = {
    owner: { ar: 'مالك المنصة', en: 'Platform owner', sees: ['owner', 'members', 'queue', 'leads', 'activity', 'team'] },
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
    members: { t: 'الأعضاء والصلاحيات', e: 'MEMBERS' },
    queue: { t: 'قائمة الوحدات', e: 'QUEUE' },
    leads: { t: 'الليدز', e: 'LEADS' },
    activity: { t: 'سجل النشاط', e: 'ACTIVITY' },
    team: { t: 'خريطة الشركة', e: 'TEAM' }
  };
  var ADMIN_TABS = [
    { id: 'members', ar: 'الأعضاء', href: 'admin.html' },
    { id: 'queue', ar: 'قائمة الوحدات', href: 'queue.html' },
    { id: 'leads', ar: 'الليدز', href: 'leads.html' },
    { id: 'activity', ar: 'سجل النشاط', href: 'activity.html' },
    { id: 'team', ar: 'خريطة الشركة', href: 'team.html' }
  ];

  /* ---------- the team tab bar: the five team screens, not the visitor's ---------- */
  var BAR_ICON = { members: 'user', queue: 'home', leads: 'msg', activity: 'cal', team: 'map' };
  function adminBar(cur) {
    var tb = document.querySelector('.tabbar-in');
    if (!tb) return;
    /* the owner's own seat is a home screen; the team bar is the same five screens */
    var tabs = ADMIN_TABS;
    if (S.me && S.me.role === 'owner') {
      tabs = [{ id: 'owner', ar: 'الرئيسية', href: 'owner.html' }].concat(ADMIN_TABS.filter(function (t) { return t.id !== 'activity'; }));
    }
    tb.innerHTML = tabs.map(function (t) {
      var locked = !can(t.id);
      return '<a class="tab' + (t.id === cur ? ' is-cur' : '') + (locked ? ' is-off' : '') + '" href="'
        + (locked ? '#' : t.href) + '"' + (t.id === cur ? ' aria-current="page"' : '') + '>'
        + (I[BAR_ICON[t.id]] || I.home) + '<span>' + t.ar + '</span></a>';
    }).join('');
  }

  /* ---------- page furniture ---------- */
  function hero(area) {
    var a = AREA[area];
    return '<div class="adm-hero">'
      + '<div class="adm-hero-in">'
      + '<span class="adm-eyebrow">' + a.e + '<i></i></span>'
      + '<h1>' + a.t + '</h1><span class="adm-rule"></span>'
      + '</div></div>';
  }
  function chips(cur) {
    return '<div class="dtabs adm-chips">' + ADMIN_TABS.map(function (t) {
      var locked = !can(t.id);
      return '<a href="' + (locked ? '#' : t.href) + '"' + (t.id === cur ? ' aria-current="page"' : '')
        + (locked ? ' class="is-locked" aria-disabled="true" title="دورك مش مسموح له هنا"' : '') + '>' + t.ar + '</a>';
    }).join('') + '</div>';
  }
  function page(area, body) { return hero(area) + chips(area) + '<div class="pad adm-body">' + body + '</div>'; }
  function sec(en, ar, count) {
    return '<div class="adm-sec"><div><span class="en">' + en + '</span><h2>' + ar + '</h2></div>'
      + (count == null ? '' : '<span class="adm-count">' + count + '</span>') + '</div>';
  }
  function stat(icon, n, label) {
    var mut = typeof n === 'string';
    return '<div class="adm-stat"><i>' + icon + '</i><b' + (mut ? ' class="adm-stat-mut"' : '') + '>' + n + '</b><span>' + label + '</span></div>';
  }
  function statRow(cells) { return '<div class="adm-stats">' + cells.join('') + '</div>'; }

  /* ---------- login ---------- */
  function loginPage() {
    return '<div class="pad adm-loginpad">'
      + '<div class="panel adm-login">'
      + '<div class="adm-login-h"><div class="adm-lock">' + I.lock + '</div><b>دخول الفريق</b></div>'
      + '<p class="adm-p">اكتب إيميلك اللي اتدعيت بيه، وهتدخل على لوحة فريقك على طول. مفيش كلمة سر — الإيميل هو اللي بيحدد دورك وصلاحيتك.</p>'
      + '<div class="adm-box">' + I.mail
      + '<div class="adm-bx"><label for="admEmail">الإيميل</label>'
      + '<input id="admEmail" type="email" inputmode="email" autocomplete="email" placeholder="name@r-tech.eg" dir="ltr"></div></div>'
      + '<button class="btn-gold btn-block adm-go" id="admGo" type="button">دخول' + I.chevL + '</button>'
      + '<p class="legal adm-p" id="admErr" hidden>الإيميل ده مش في قايمة الفريق. اطلب من المالك دعوة.</p>'
      + '<p class="legal adm-p">ده عرض للشكل في الديمو — التحقق الحقيقي بالإيميل لسه مش متوصل.</p>'
      + '</div>'
      + '<div class="adm-band"><div class="adm-band-in"><b>R-TECH</b><small>REAL ESTATE · SMARTER</small></div></div>'
      + '</div>';
  }
  function wireLogin() {
    var go = $('#admGo'), mail = $('#admEmail');
    if (!go) return;
    function submit() {
      var v = (mail.value || '').trim().toLowerCase();
      var m = S.members.filter(function (x) { return x.email.toLowerCase() === v && x.state !== 'revoked'; })[0];
      if (!m) { $('#admErr').hidden = false; return; }
      S.me = { id: m.id, name: m.name, email: m.email, role: m.role, phone: m.phone || '' };
      save(S); log('دخل على لوحة الإدارة');
      /* the platform owner lands on his own overview, the team lands on its own screen */
      if (m.role === 'owner' && area !== 'owner') { location.href = 'owner.html'; return; }
      location.reload();
    }
    go.addEventListener('click', submit);
    mail.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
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
      + '<div class="adm-me-name"><b>' + esc(m.name) + '</b><span class="adm-rolechip">' + meRole() + '</span></div>'
      + '<div class="adm-avbig">' + I.user + '</div>'
      + '</div>'
      + '<div class="adm-irow">' + I.mail + '<span dir="ltr">' + esc(m.email) + '</span></div>'
      + '<div class="adm-irow">' + I.phone + phone
      + '<button class="btn-line adm-edit" id="admEdit" type="button">تعديل' + I.pen + '</button></div>'
      + '<div class="adm-me-foot">'
      + '<label class="adm-rolesel">الدور<select id="admRole">' + opts + '</select></label>'
      + '<button class="adm-out" id="admOut" type="button">خروج</button>'
      + '</div></div>';
  }
  function wireMe() {
    var sel = $('#admRole'), out = $('#admOut'), ed = $('#admEdit');
    if (sel) sel.addEventListener('change', function () {
      S.me.role = sel.value; save(S); log('غيّر الدور لـ' + ROLE[sel.value].ar); location.reload();
    });
    if (out) out.addEventListener('click', function () { S.me = null; save(S); location.reload(); });
    if (ed) ed.addEventListener('click', function () {
      var v = prompt('رقم موبايل ' + S.me.name + ' (اختياري):', S.me.phone || '');
      if (v === null) return;
      S.me.phone = v.trim();
      S.members.forEach(function (x) { if (x.id === S.me.id) x.phone = S.me.phone; });
      save(S); log('حدّث بياناته'); location.reload();
    });
  }

  /* ---------- 1. members ---------- */
  function membersScreen() {
    var rows = S.members.map(function (m) {
      var st = m.state === 'active' ? ['on', 'شغال'] : m.state === 'invited' ? ['rev', 'دعوة معلّقة'] : ['', 'اتسحب'];
      return '<div class="adm-mrow">'
        + '<div class="avatar adm-av">' + esc(m.name.charAt(0)) + '</div>'
        + '<div class="adm-mmain"><b>' + esc(m.name) + '</b><span dir="ltr">' + esc(m.email) + '</span></div>'
        + '<div class="adm-mchips"><span class="pill adm-role-pill">' + ROLE[m.role].ar + '</span>'
        + '<span class="pill ' + st[0] + '">' + st[1] + '</span>'
        + (m.role === 'owner' ? '' : '<button class="adm-rev" type="button" data-rev="' + m.id + '" aria-label="سحب الوصول">' + I.x + '</button>')
        + '</div></div>';
    }).join('');

    var roleOpts = Object.keys(ROLE).map(function (k) { return '<option value="' + k + '">' + ROLE[k].ar + '</option>'; }).join('');
    return page('members', meCard()
      + sec('TEAM', 'الفريق', S.members.length + ' أعضاء')
      + '<div class="panel adm-list">' + rows + '</div>'
      + '<button class="btn-line adm-invbtn" type="button" id="invToggle">' + I.plus + ' دعوة عضو</button>'
      + '<div class="panel adm-inv" id="invCard" hidden>'
      + '<button class="adm-inv-x" type="button" id="invClose" aria-label="إغلاق">' + I.x + '</button>'
      + '<div class="adm-inv-h"><b>دعوة عضو</b>' + I.shield + '</div>'
      + '<p class="adm-p">بيتبعت له إيميل فيه لينك الدخول، وبيدخل بالدور اللي تختاره.</p>'
      + '<div class="adm-box">' + I.mail
      + '<div class="adm-bx"><label for="invMail">إيميل العضو</label>'
      + '<input id="invMail" type="email" inputmode="email" placeholder="name@r-tech.eg" dir="ltr"></div></div>'
      + '<div class="adm-box adm-box-sel">' + I.user
      + '<div class="adm-bx"><label for="invRole">الدور</label><select id="invRole">' + roleOpts + '</select></div>'
      + I.chevD + '</div>'
      + '<button class="btn-gold btn-block adm-go" id="invGo" type="button">ابعت الدعوة' + I.send + '</button>'
      + '<p class="legal adm-p" id="invMsg" hidden></p>'
      + '</div>'
      + '<p class="legal adm-legal">الأعضاء والأدوار هنا محفوظة في المتصفح بس. الحقيقي محتاج Supabase: جدول أعضاء + دعوات + سياسات RLS لكل دور.</p>');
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
    var go = $('#invGo');
    if (go) go.addEventListener('click', function () {
      var mail = ($('#invMail').value || '').trim().toLowerCase();
      var role = $('#invRole').value;
      var msg = $('#invMsg');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) { msg.hidden = false; msg.textContent = 'الإيميل مش مظبوط.'; return; }
      if (S.members.some(function (m) { return m.email.toLowerCase() === mail && m.state !== 'revoked'; })) {
        msg.hidden = false; msg.textContent = 'الإيميل ده موجود بالفعل.'; return;
      }
      S.members.push({ id: 'm' + Date.now(), name: mail.split('@')[0], email: mail, role: role, state: 'invited', since: 'اليوم' });
      save(S); log('بعت دعوة لـ' + mail + ' (' + ROLE[role].ar + ')');
      location.reload();
    });
    $$('[data-rev]').forEach(function (b) {
      b.addEventListener('click', function () {
        var m = S.members.filter(function (x) { return x.id === b.getAttribute('data-rev'); })[0];
        if (!m) return;
        if (!confirm('تسحب وصول ' + m.name + ' (' + m.email + ')؟')) return;
        m.state = 'revoked'; save(S); log('سحب وصول ' + m.email);
        location.reload();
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
      + sec('REVIEW', 'مستنية مراجعة')
      + '<div class="panel adm-list">' + (review.length ? review.map(function (q) { return queueCard(q, false); }).join('') : '<p class="adm-p">مفيش حاجة مستنية.</p>') + '</div>'
      + (done.length ? sec('PUBLISHED', 'اتعتمدت') + '<div class="panel adm-list">' + done.map(function (q) { return queueCard(q, true); }).join('') + '</div>' : '')
      + '<p class="legal adm-legal">الاعتماد هنا بيغيّر حالة في المتصفح بس. الحقيقي محتاج Supabase: جدول وحدات + عمود حالة + سجل مين اعتمد وامتى، وسياسة RLS تمنع غير المالك والأدمن من الاعتماد.</p>');
  }
  function wireQueue() {
    $$('[data-ok]').forEach(function (b) {
      b.addEventListener('click', function () {
        var code = b.getAttribute('data-ok');
        var q = S.queue.filter(function (x) { return x.code === code; })[0];
        if (!q) return;
        q.state = 'live'; q.by2 = 'اعتمدها ' + (S.me ? S.me.name : '');
        save(S); log('اعتمد ونشر الوحدة ' + code);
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
        log('عيّن ليد الوحدة ' + l.code + (sel.value ? ' لـ' + sel.value : ' من غير مسؤول'));
        location.reload();
      });
    });
  }

  /* ---------- 4. activity ---------- */
  function activityScreen() {
    var rows = S.log.map(function (l) {
      return '<div class="adm-log"><div class="adm-logi">' + I.cal + '</div>'
        + '<div class="adm-logt"><b>' + esc(l.what) + '</b><span>' + esc(l.who) + ' · ' + esc(l.at) + '</span></div></div>';
    }).join('');
    return page('activity',
      '<div class="panel adm-list">' + (rows || '<p class="adm-p">مفيش نشاط لسه.</p>') + '</div>'
      + '<p class="legal adm-legal">السجل ده محفوظ في المتصفح. الحقيقي محتاج Supabase: جدول تدقيق append-only، ومحدش يقدر يعدّل فيه ولا يمسح.</p>');
  }

  /* ---------- 5. the company map ---------- */
  function teamScreen() {
    var rows = Object.keys(ROLE).map(function (k) {
      var r = ROLE[k];
      var sees = r.sees.map(function (a) {
        var t = ADMIN_TABS.filter(function (x) { return x.id === a; })[0];
        return t ? t.ar : a;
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

    return page('owner',
      sec('DASHBOARD', 'نظرة سريعة')
      + statRow([
        stat(I.bolt, n(review.length), 'قيد المراجعة'),
        stat(I.eye, n(done.length), 'منشورة'),
        stat(I.cal, n(active), 'فريق شغال'),
        stat(I.msg, n(leads.length), 'الليدز'),
        stat(I.sparkle, n(finishing), 'طلبات التشطيب')
      ])
      + '<p class="legal adm-legal" style="text-align:start;padding:8px 2px 0">طلبات التشطيب والصيانة مش بتتسجل في التطبيق: الزائر بيكلم الفريق على واتساب.</p>'

      + (order.length ? sec('LEADS', 'الليدز حسب الحالة')
        + '<div class="panel adm-pad"><div class="adm-leadstates">' + leadChips + '</div></div>' : '')

      + sec('EVERYWHERE', 'كل التابات')
      + '<div class="panel adm-list adm-entries">'
      + entry('queue.html', 'home', 'قائمة الوحدات', n(review.length) === 'مفيش' ? 'مفيش حاجة مستنية' : review.length + ' مستنية مراجعة')
      + entry('admin.html', 'user', 'الأعضاء والصلاحيات', active + ' عضو · ' + (invites ? invites + ' دعوة معلّقة' : 'مفيش دعوات معلّقة'))
      + entry('leads.html', 'msg', 'الليدز', leads.length ? leads.length + ' ليد' : 'مفيش ليدز')
      + entry('activity.html', 'cal', 'سجل النشاط', 'آخر اللي حصل على المنصة')
      + entry('team.html', 'map', 'خريطة الشركة', 'الأدوار والدعوات')
      + entry('admin.html?invite=1', 'plus', 'إضافة عضو', 'دعوة بإيميل ودور')
      + '<button class="row" type="button" id="ownSetBtn">' + I.settings
      + '<div><b>إعدادات</b><div class="sub">بياناتك، دورك، والخروج</div></div>'
      + '<span class="chev">' + I.chevD + '</span></button>'
      + '</div>'
      + '<div id="ownSet" hidden style="margin-block-start:10px">' + meCard() + '</div>'

      /* the queue, as he drew it, sitting right under the dashboard */
      + sec('REVIEW', 'قائمة الوحدات')
      + '<div class="panel adm-list">'
      + (review.length ? review.map(function (q) { return queueCard(q, false); }).join('') : '<p class="adm-p">مفيش حاجة مستنية مراجعة.</p>')
      + '</div>'
      + (done.length ? sec('PUBLISHED', 'اتعتمدت')
        + '<div class="panel adm-list">' + done.map(function (q) { return queueCard(q, true); }).join('') + '</div>' : '')
      + '<p class="legal adm-legal">الاعتماد هنا بيغيّر حالة في المتصفح بس. الحقيقي محتاج Supabase: جدول وحدات + عمود حالة + سجل مين اعتمد وامتى.</p>');
  }
  function wireOwner() {
    var b = $('#ownSetBtn');
    if (b) b.addEventListener('click', function () {
      var p = $('#ownSet');
      p.hidden = !p.hidden;
      if (!p.hidden) p.scrollIntoView({ block: 'center' });
    });
  }

  /* ---------- boot ---------- */
  var area = document.body.getAttribute('data-admin');
  var render = { owner: ownerScreen, members: membersScreen, queue: queueScreen, leads: leadsScreen, activity: activityScreen, team: teamScreen }[area];
  var box = $('#adm');
  if (!box || !render) return;

  var bar = document.querySelector('.tabbar');
  if (!S.me) {
    if (bar) bar.hidden = true;
    box.innerHTML = loginPage();
    wireLogin();
  } else if (!can(area)) {
    adminBar(area);
    box.innerHTML = page(area, '<div class="panel adm-pad"><b class="adm-h">مش مسموح</b>'
      + '<p class="adm-p">دورك (' + meRole() + ') مش بيدخل هنا. الصلاحية دي لمالك المنصة.</p></div>');
  } else {
    adminBar(area);
    box.innerHTML = render();
    wireMe(); wireMembers(); wireQueue(); wireLeads(); wireOwner();
    centerChip();
    window.addEventListener('load', centerChip);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(centerChip);
    setTimeout(centerChip, 300);
  }
})();
