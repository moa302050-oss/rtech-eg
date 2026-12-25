/* R-TECH v15 — the admin side: members and roles, the units queue, leads, the activity log, the company map.
   Front-end only. Every write here lands in localStorage; the note under each screen says what needs
   Supabase before it is real. No owner phone number is stored or rendered anywhere. */
(function () {
  var KEY = 'rtech.admin.v15';
  var U = (window.RT_UNITS || []).slice();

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
      return { code: u.code, by: ['كريم', 'منة', 'كريم', 'سارة', 'يوسف'][i], at: ['اليوم ١١:٢٠', 'اليوم ١٠:٠٥', 'أمس ٦:٤٠', 'أمس ٤:١٥', 'أمس ١١:٠٠'][i], state: i < 3 ? 'review' : 'review' };
    });
    if (!s.leads) s.leads = [
      { id: 'l1', code: U[0] ? U[0].code : 'RT-0001', who: 'عميل واتساب', at: 'اليوم ١٢:٠٤', owner: 'كريم', state: 'جديد' },
      { id: 'l2', code: U[2] ? U[2].code : 'RT-0003', who: 'عميل واتساب', at: 'اليوم ١١:٤٧', owner: 'منة', state: 'اتكلمنا' },
      { id: 'l3', code: U[4] ? U[4].code : 'RT-0005', who: 'عميل واتساب', at: 'أمس ٧:١٢', owner: 'كريم', state: 'معاينة' },
      { id: 'l4', code: U[6] ? U[6].code : 'RT-0007', who: 'عميل واتساب', at: 'أمس ٥:٣٠', owner: '', state: 'جديد' }
    ];
    if (!s.log) s.log = [
      { at: 'اليوم ١٢:٠٤', who: 'النظام', what: 'ليد جديد على الوحدة ' + (U[0] ? U[0].code : 'RT-0001') },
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
    owner: { ar: 'مالك', en: 'Owner', sees: ['members', 'queue', 'leads', 'activity', 'team'] },
    admin: { ar: 'أدمن', en: 'Admin', sees: ['members', 'queue', 'leads', 'activity', 'team'] },
    sales: { ar: 'سيلز', en: 'Sales', sees: ['leads', 'queue'] },
    telesales: { ar: 'تي سيلز', en: 'Telesales', sees: ['leads'] },
    marketing: { ar: 'ماركتنج', en: 'Marketing', sees: ['activity'] }
  };
  function can(area) {
    if (!S.me) return false;
    var r = ROLE[S.me.role];
    return !!r && r.sees.indexOf(area) > -1;
  }
  function meRole() { return S.me ? ROLE[S.me.role].ar : ''; }

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t).replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); }
  function unitOf(code) {
    for (var i = 0; i < U.length; i++) if (U[i].code === code) return U[i];
    return null;
  }
  function unitLabel(code) {
    var u = unitOf(code);
    if (!u) return code;
    return (u.typeAr || '') + ' ' + u.size + ' م² · <span dir="ltr">' + esc(u.compound || u.area) + '</span>';
  }

  var ADMIN_TABS = [
    { id: 'members', ar: 'الأعضاء', href: 'admin.html' },
    { id: 'queue', ar: 'طابور الوحدات', href: 'queue.html' },
    { id: 'leads', ar: 'الليدز', href: 'leads.html' },
    { id: 'activity', ar: 'سجل النشاط', href: 'activity.html' },
    { id: 'team', ar: 'خريطة الشركة', href: 'team.html' }
  ];
  function tabsHtml(current) {
    return '<div class="dtabs adm-tabs">' + ADMIN_TABS.map(function (t) {
      var locked = !can(t.id);
      return '<a href="' + (locked ? '#' : t.href) + '"' + (t.id === current ? ' aria-current="page"' : '')
        + (locked ? ' class="is-locked" aria-disabled="true" title="دورك مش مسموح له هنا"' : '') + '>' + t.ar
        + (locked ? ' <i>مقفول</i>' : '') + '</a>';
    }).join('') + '</div>';
  }

  /* ---------- the gate ---------- */
  function gate(area) {
    var box = $('#adm');
    if (!S.me) { box.innerHTML = loginCard(); wireLogin(); return; }
    if (!can(area)) {
      box.innerHTML = tabsHtml(area) + '<div class="panel adm-pad"><b>مش مسموح</b>'
        + '<p class="mut adm-p">دورك (' + meRole() + ') مش بيدخل هنا. لو محتاج الصلاحية دي كلّم المالك أو الأدمن.</p></div>';
      return;
    }
    return true;
  }

  function loginCard() {
    return '<div class="panel adm-pad">'
      + '<b class="adm-h">دخول الفريق</b>'
      + '<p class="mut adm-p">بالإيميل اللي اتضاف بيه. الدخول هنا عرض للشكل — مفيش تحقق حقيقي لسه.</p>'
      + '<label class="field adm-field"><span>الإيميل</span><input id="admEmail" type="email" inputmode="email" autocomplete="email" placeholder="name@r-tech.eg" dir="ltr"></label>'
      + '<div class="adm-row">'
      + '<button class="btn-gold btn-block" id="admGo" type="button">دخول</button>'
      + '</div>'
      + '<p class="legal adm-p" id="admErr" hidden>الإيميل ده مش في قايمة الفريق. اطلب من المالك دعوة.</p>'
      + '</div>';
  }
  function wireLogin() {
    var go = $('#admGo'), mail = $('#admEmail');
    if (!go) return;
    function submit() {
      var v = (mail.value || '').trim().toLowerCase();
      var m = S.members.filter(function (x) { return x.email.toLowerCase() === v && x.state !== 'revoked'; })[0];
      if (!m) { $('#admErr').hidden = false; return; }
      S.me = { id: m.id, name: m.name, email: m.email, role: m.role };
      save(S); log('دخل على لوحة الإدارة');
      location.reload();
    }
    go.addEventListener('click', submit);
    mail.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
  }

  /* ---------- header: who am I, switch role, sign out ---------- */
  function whoBar() {
    if (!S.me) return '';
    var opts = Object.keys(ROLE).map(function (k) {
      return '<option value="' + k + '"' + (S.me.role === k ? ' selected' : '') + '>' + ROLE[k].ar + '</option>';
    }).join('');
    return '<div class="panel adm-who">'
      + '<div class="adm-who-top"><div class="avatar">' + esc(S.me.name.charAt(0)) + '</div>'
      + '<div class="adm-who-t"><b>' + esc(S.me.name) + '</b><span class="adm-mail" dir="ltr">' + esc(S.me.email) + '</span></div></div>'
      + '<div class="adm-who-bot">'
      + '<label class="field adm-role"><span>الدور</span><select id="admRole">' + opts + '</select></label>'
      + '<button class="btn-line adm-out" id="admOut" type="button">خروج</button></div>'
      + '</div>';
  }
  function wireWho() {
    var sel = $('#admRole'), out = $('#admOut');
    if (sel) sel.addEventListener('change', function () {
      S.me.role = sel.value; save(S); log('غيّر الدور لـ' + ROLE[sel.value].ar); location.reload();
    });
    if (out) out.addEventListener('click', function () { S.me = null; save(S); location.reload(); });
  }

  /* ---------- 1. members ---------- */
  function membersScreen() {
    var rows = S.members.map(function (m) {
      var st = m.state === 'active' ? ['on', 'شغال'] : m.state === 'invited' ? ['rev', 'دعوة معلّقة'] : ['', 'اتسحب'];
      return '<div class="lrow adm-mrow">'
        + '<div class="avatar adm-av">' + esc(m.name.charAt(0)) + '</div>'
        + '<div><h4>' + esc(m.name) + '</h4><p dir="ltr">' + esc(m.email) + '</p></div>'
        + '<div class="adm-mact">'
        + '<span class="pill adm-role-pill">' + ROLE[m.role].ar + '</span>'
        + '<span class="pill ' + st[0] + '">' + st[1] + '</span>'
        + (m.role === 'owner' ? ''
          : '<button class="btn-line adm-rev" type="button" data-rev="' + m.id + '">سحب الوصول</button>')
        + '</div></div>';
    }).join('');

    var roleOpts = Object.keys(ROLE).map(function (k) { return '<option value="' + k + '">' + ROLE[k].ar + '</option>'; }).join('');
    return tabsHtml('members') + whoBar()
      + '<div class="panel adm-pad">'
      + '<b class="adm-h">دعوة عضو</b>'
      + '<p class="mut adm-p">بيتبعت له إيميل فيه لينك الدخول، وبيدخل بالدور اللي تختاره.</p>'
      + '<label class="field adm-field"><span>إيميل العضو</span><input id="invMail" type="email" inputmode="email" placeholder="name@r-tech.eg" dir="ltr"></label>'
      + '<label class="field adm-field"><span>الدور</span><select id="invRole">' + roleOpts + '</select></label>'
      + '<button class="btn-gold btn-block" id="invGo" type="button">ابعت الدعوة</button>'
      + '<p class="legal adm-p" id="invMsg" hidden></p>'
      + '</div>'
      + '<div class="adm-sec"><div><span class="en">TEAM</span><h2>الفريق</h2></div><span class="adm-count">' + S.members.length + ' أعضاء</span></div>'
      + '<div class="panel adm-list">' + rows + '</div>'
      + '<p class="legal adm-legal">الأعضاء والأدوار هنا محفوظة في المتصفح بس. الحقيقي محتاج Supabase: جدول أعضاء + دعوات + سياسات RLS لكل دور.</p>';
  }
  function wireMembers() {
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

  /* ---------- 2. units queue ---------- */
  function queueScreen() {
    var review = S.queue.filter(function (q) { return q.state === 'review'; });
    var done = S.queue.filter(function (q) { return q.state !== 'review'; });
    function row(q, isDone) {
      var u = unitOf(q.code);
      return '<div class="lrow adm-qrow">'
        + (u && u.imgs && u.imgs[0] ? '<img src="../demo/' + esc(u.imgs[0]) + '" width="58" height="46" loading="lazy" alt="">' : '')
        + '<div class="adm-qmain"><h4>' + unitLabel(q.code) + '</h4>'
        + '<p><span dir="ltr">' + esc(q.code) + '</span> · رفعها ' + esc(q.by) + ' · ' + esc(q.at) + '</p></div>'
        + '<div class="adm-qact"><span class="pill ' + (isDone ? 'on' : 'rev') + '">' + (isDone ? 'منشورة' : 'قيد المراجعة') + '</span>'
        + (isDone ? '<span class="adm-none">' + esc(q.by2 || '') + '</span>'
          : '<button class="btn-gold adm-ok" type="button" data-ok="' + q.code + '">اعتماد ونشر</button>')
        + '</div></div>';
    }
    return tabsHtml('queue')
      + '<div class="stats3 adm-stats">'
      + '<div class="st"><b>' + review.length + '</b><span>قيد المراجعة</span></div>'
      + '<div class="st"><b>' + done.length + '</b><span>منشورة</span></div>'
      + '<div class="st"><b>' + S.members.filter(function (m) { return m.state === 'active'; }).length + '</b><span>فريق شغال</span></div>'
      + '</div>'
      + '<div class="adm-sec"><div><span class="en">QUEUE</span><h2>مستنية مراجعة</h2></div></div>'
      + '<div class="panel adm-list">' + (review.length ? review.map(function (q) { return row(q, false); }).join('') : '<p class="mut adm-p">مفيش حاجة مستنية.</p>') + '</div>'
      + (done.length ? '<div class="adm-sec"><div><span class="en">PUBLISHED</span><h2>اتعتمدت</h2></div></div>'
        + '<div class="panel adm-list">' + done.map(function (q) { return row(q, true); }).join('') + '</div>' : '')
      + '<p class="legal adm-legal">الاعتماد هنا بيغيّر حالة في المتصفح بس. الحقيقي محتاج Supabase: جدول وحدات + عمود حالة + سجل مين اعتمد وامتى، وسياسة RLS تمنع غير المالك والأدمن من الاعتماد.</p>';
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
      var opts = '<option value="">مش متعيّن</option>' + staff.map(function (m) {
        return '<option value="' + esc(m.name) + '"' + (l.owner === m.name ? ' selected' : '') + '>' + esc(m.name) + '</option>';
      }).join('');
      return '<div class="lrow adm-lead">'
        + '<div class="adm-qmain"><h4>' + unitLabel(l.code) + '</h4>'
        + '<p><span dir="ltr">' + esc(l.code) + '</span> · ' + esc(l.who) + ' · ' + esc(l.at) + '</p></div>'
        + '<span class="pill adm-state">' + esc(l.state) + '</span>'
        + '<label class="field adm-assign"><span>مسؤول</span><select data-lead="' + l.id + '">' + opts + '</select></label>'
        + '</div>';
    }).join('');
    return tabsHtml('leads')
      + '<div class="stats3 adm-stats">'
      + '<div class="st"><b>' + S.leads.length + '</b><span>ليدز</span></div>'
      + '<div class="st"><b>' + S.leads.filter(function (l) { return !l.owner; }).length + '</b><span>مش متعيّن</span></div>'
      + '<div class="st"><b>' + S.leads.filter(function (l) { return l.state === 'معاينة'; }).length + '</b><span>معاينات</span></div>'
      + '</div>'
      + '<div class="adm-sec"><div><span class="en">LEADS</span><h2>الليدز</h2></div></div>'
      + '<div class="panel adm-list">' + (rows || '<p class="mut adm-p">مفيش ليدز.</p>') + '</div>'
      + '<p class="legal adm-legal">كل ليد بيبدأ من واتساب R-TECH وهو شايل كود الوحدة، ومحدش بيشوف رقم حد. الحقيقي محتاج Supabase: جدول ليدز + عمود مسؤول + ربط بكود الوحدة.</p>';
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
      return '<div class="lrow adm-logrow"><div><h4>' + esc(l.what) + '</h4><p>' + esc(l.who) + ' · ' + esc(l.at) + '</p></div></div>';
    }).join('');
    return tabsHtml('activity')
      + '<div class="adm-sec"><div><span class="en">ACTIVITY</span><h2>سجل النشاط</h2></div></div>'
      + '<div class="panel adm-list">' + (rows || '<p class="mut adm-p">مفيش نشاط لسه.</p>') + '</div>'
      + '<p class="legal adm-legal">السجل ده محفوظ في المتصفح. الحقيقي محتاج Supabase: جدول تدقيق append-only، ومحدش يقدر يعدّل فيه ولا يمسح.</p>';
  }

  /* ---------- 5. company map ---------- */
  function teamScreen() {
    var rows = Object.keys(ROLE).map(function (k) {
      var r = ROLE[k];
      var sees = r.sees.map(function (a) {
        var t = ADMIN_TABS.filter(function (x) { return x.id === a; })[0];
        return t ? t.ar : a;
      }).join(' · ');
      var count = S.members.filter(function (m) { return m.role === k && m.state === 'active'; }).length;
      return '<div class="lrow adm-maprow">'
        + '<div class="adm-mapdot' + (k === 'owner' ? ' is-owner' : '') + '"></div>'
        + '<div><h4>' + r.ar + '</h4><p>بيشوف: ' + sees + '</p></div>'
        + '<span class="pill adm-role-pill">' + count + ' عضو</span>'
        + '</div>';
    }).join('');
    return tabsHtml('team')
      + '<div class="panel adm-pad adm-org">'
      + '<b class="adm-h">ريتيك — خريطة الصلاحيات</b>'
      + '<p class="mut adm-p">المالك فوق الكل. الأدمن بيدير اليومي. كل قسم بيدخل يشوف الجزء بتاعه بس.</p>'
      + '</div>'
      + '<div class="panel adm-list">' + rows + '</div>'
      + '<p class="legal adm-legal">الصلاحيات دي معروضة ومطبّقة على الشاشات هنا. الحقيقي محتاج Supabase: دور لكل عضو في الـJWT، وسياسة RLS لكل جدول — وده اللي بيقفل الشاشة فعلاً مش الزرار.</p>';
  }

  /* ---------- boot ---------- */
  var area = document.body.getAttribute('data-admin');
  var render = { members: membersScreen, queue: queueScreen, leads: leadsScreen, activity: activityScreen, team: teamScreen }[area];
  var box = $('#adm');
  if (!box || !render) return;
  if (gate(area) === true) {
    box.innerHTML = render();
    wireWho(); wireMembers(); wireQueue(); wireLeads();
  }
  var out = $('#admOut'); if (out) wireWho();
})();
