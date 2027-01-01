import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SB_URL = 'https://zatusueldzfqyhtvhazp.supabase.co';
const SB_KEY = 'sb_publishable_GA3EjM0yzlvmWVfIrtO8iA__baB5Dop';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });

/* ---------------- helpers ---------------- */
const esc = s => String(s ?? '—').replace(/[<>&"]/g, c => '&#' + c.charCodeAt() + ';');
const num = n => Number(n || 0).toLocaleString('en-US');
const egp = n => n == null || n === '' ? '—' : num(n) + ' ج.م';
const LRI = '\u2066', PDI = '\u2069';
const dayKey = d => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
const dmy = d => d ? LRI + new Date(d).toLocaleDateString('en-GB', { timeZone: 'Africa/Cairo' }) + PDI : '—';
const hm = d => d ? LRI + new Date(d).toLocaleTimeString('en-GB', { timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit' }) + PDI : '—';
const rel = d => {
  if (!d) return '—';
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return 'الآن · now';
  if (s < 3600) return 'منذ ' + Math.floor(s / 60) + ' دقيقة · ' + Math.floor(s / 60) + 'm';
  if (s < 86400) return 'منذ ' + Math.floor(s / 3600) + ' ساعة · ' + Math.floor(s / 3600) + 'h';
  if (s < 2592000) return 'منذ ' + Math.floor(s / 86400) + ' يوم · ' + Math.floor(s / 86400) + 'd';
  return dmy(d);
};
const AR_MONTH = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const todayLabel = () => {
  const n = new Date();
  return n.toLocaleDateString('ar-EG', { timeZone: 'Africa/Cairo', weekday: 'long' }) + '، ' +
    n.toLocaleDateString('ar-EG', { timeZone: 'Africa/Cairo', day: 'numeric' }) + ' ' +
    AR_MONTH[Number(n.toLocaleDateString('en-GB', { timeZone: 'Africa/Cairo', month: 'numeric' })) - 1] + ' ' +
    n.toLocaleDateString('en-GB', { timeZone: 'Africa/Cairo', year: 'numeric' });
};

const STATUS = {
  draft: ['مسودة · Draft', ''], review: ['قيد المراجعة · In review', 'warn'], rejected: ['مرفوضة · Rejected', 'warn'],
  published: ['منشورة · Published', 'ok'], reserved: ['محجوزة · Reserved', 'info'], sold_rented: ['اتباعت · Sold', 'ok'],
  paused: ['موقوفة · Paused', '']
};
const WHY = {
  'no responsible': 'مفيش مسؤول · no owner', 'no next step': 'مفيش خطوة · no next step',
  'no due date': 'مفيش ميعاد · no due date', 'overdue': 'متأخر · overdue'
};
const REQ_STATUS = { received: 'جديد · New', contacted: 'تم التواصل · Contacted', review: 'قيد المراجعة · In review' };
const whyAr = w => WHY[w] || w || '—';
const reqStatus = st => REQ_STATUS[st] || (st ? String(st) : 'جديد · New');
const chip = (word, tone) => `<span class="db-chip ${tone || ''}">${esc(word)}</span>`;

const districtOf = u => u.district || u.area || '';
/* ---------------- data ---------------- */
const PCOLS = 'id,code,status,area,sector,deal,price,price_period,unit_type,size_m2,district,compound,created_at,owner_id,published_at';
const CCOLS = 'id,reference_code,full_name,deal,area,status,next_step,next_step_due,created_at';
const VCOLS = 'id,scheduled_at,result,property_id,created_at';
const CAP = 1000;                       /* hard ceiling on any row-returning query */
let D = { rows: [], latest: [], review: [], requests: [], late: [], clients: [], viewings: [],
          chart: { units: [], clients: [], viewings: [] }, S: {} }, LIVE = false, CAPPED = false;

/* A read that failed is not an empty table. The message is kept so the strip at
   the top can say the database is not answering, instead of printing zeros under
   a green "System OK". */
const ERRS = [];
const noteErr = (where, r) => { if (r && r.error) ERRS.push(where + ': ' + (r.error.message || 'error')); return r; };

async function load() {
  const { data } = await sb.auth.getSession();
  const session = data.session;
  if (!session) return false;
  const { data: prof } = await sb.from('profiles').select('full_name, app_role').eq('id', session.user.id).maybeSingle();
  const name = prof?.full_name || session.user.email || '—';
  document.getElementById('uname').textContent = name;
  document.getElementById('who').textContent = prof?.app_role ? 'الدور · ' + prof.app_role : 'مستخدم · user';
  document.getElementById('avatar').textContent = (name || 'R').trim().charAt(0);

  /* headline numbers: server-side counts, zero rows transferred */
  const head = (table, build) => {
    let q = sb.from(table).select('id', { count: 'exact', head: true });
    if (build) q = build(q);
    return q.then(r => (noteErr(table, r).error ? null : (r.count || 0)));
  };
  const rowsQ = (table, cols, build) => {
    let q = sb.from(table).select(cols);
    if (build) q = build(q);
    return q.then(r => (noteErr(table, r).error ? [] : (r.data || [])));
  };
  const since = new Date(Date.now() - 8 * 7 * 864e5).toISOString();

  const [total, reviewQ, leads, ownerReq, viewingsN] = await Promise.all([
    head('properties'),
    head('properties', q => q.in('status', ['draft', 'review'])),
    head('search_requests'),
    head('owner_requests'),
    head('viewings')
  ]);
  D.S = { total, reviewQ, leads, ownerReq, viewings: viewingsN, deals: null };

  /* rows: one narrow, capped slice for the breakdowns, plus small lists for the panels */
  const [rows, latest, review, reqs, late, clients, viewRows, chUnits, chClients, chView] = await Promise.all([
    rowsQ('properties', 'unit_type,district,area,owner_id,price,deal', q => q.limit(CAP)),
    rowsQ('properties', PCOLS, q => q.order('created_at', { ascending: false }).limit(6)),
    rowsQ('properties', PCOLS, q => q.in('status', ['review', 'draft']).order('created_at').limit(6)),
    rowsQ('owner_requests', '*', q => q.order('created_at', { ascending: false }).limit(6)),
    rowsQ('v_late', '*', q => q.limit(6)),
    rowsQ('v_clients', CCOLS, q => q.order('created_at', { ascending: false }).limit(6)),
    rowsQ('viewings', VCOLS, q => q.order('created_at', { ascending: false }).limit(6)),
    rowsQ('properties', 'created_at', q => q.gte('created_at', since)),
    rowsQ('v_clients', 'created_at', q => q.gte('created_at', since)),
    rowsQ('viewings', 'created_at', q => q.gte('created_at', since))
  ]);
  D.rows = rows;
  CAPPED = (total || 0) > CAP;
  D.latest = latest; D.review = review; D.requests = reqs; D.late = late;
  D.clients = clients; D.viewings = viewRows;
  D.chart = { units: chUnits, clients: chClients, viewings: chView };
  return true;
}

/* ---------------- KPI ---------------- */
const ICON = {
  units: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 21V7.5L12 3l8.5 4.5V21"/><path d="M9 21v-5h6v5"/></svg>',
  clients: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.4" r="3.4"/><path d="M2.8 20c.8-3.4 3.3-5.2 6.2-5.2s5.4 1.8 6.2 5.2"/><path d="M16.4 5.6a3.4 3.4 0 0 1 0 6.4"/></svg>',
  viewings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.4" y="5" width="17.2" height="15.4" rx="2.4"/><path d="M3.4 10h17.2M8.2 3.4v3.2M15.8 3.4v3.2"/></svg>',
  owners: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V9l8-5 8 5v11"/><path d="M9.4 20v-6h5.2v6"/></svg>',
  review: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.2a7.8 7.8 0 1 1-7.4 10.2"/><path d="M12 8.2V12l2.6 1.8"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="m8.2 12.2 2.6 2.6 5-5.2"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="5" width="3.6" height="14" rx="1.4"/><rect x="13.4" y="5" width="3.6" height="14" rx="1.4"/></svg>',
  deal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.6 12 4l8 4.6v6.8L12 20l-8-4.6z"/><path d="M12 11.4v8.6M4 8.6l8 2.8 8-2.8"/></svg>',
  inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.4 12.4 6 5.4h12l2.6 7v5.2a1.6 1.6 0 0 1-1.6 1.6H5a1.6 1.6 0 0 1-1.6-1.6z"/><path d="M3.4 12.4h4.2l1.2 2.4h6.4l1.2-2.4h4.2"/></svg>',
  rate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5M4 19h16"/><path d="m7.5 15 3.6-4 3 2.4 4.4-6"/></svg>'
};

function kpis() {
  const S = D.S, dash = '—';
  const card = (icon, n, ar, en, sub, link, def) => ({ icon, n, ar, en, sub, link, def });
  const cards = [
    card(ICON.units, num(S.total ?? 0), 'إجمالي العقارات', 'Total properties', 'كل الحالات · every status', null,
      'كل صف في جدول properties، أي حالة · every row in properties, whatever its status'),
    card(ICON.review, num(S.reviewQ ?? 0), 'بانتظار الاعتماد', 'Review queue',
      (S.reviewQ ? 'محتاج قرار · needs a call' : 'مفيش حاجة · clear'), '../v27/review.html',
      'الحالة مسودة أو قيد المراجعة · status in (draft, review)'),
    card(ICON.clients, num(S.leads ?? 0), 'طلبات العملاء', 'Leads', 'طلبات التواصل · contact requests', '../v27/clients.html',
      'كل صف في search_requests، من أي مصدر · every row in search_requests'),
    card(ICON.inbox, num(S.ownerReq ?? 0), 'طلبات الملاك', 'Owner requests', 'طلبات الإضافة · listing requests', '../v26/review.html',
      'كل صف في owner_requests · every row in owner_requests'),
    card(ICON.viewings, num(S.viewings ?? 0), 'المعاينات', 'Viewings', 'كل المعاينات · all viewings', '../v27/viewings.html',
      'كل صف في viewings، مجدولة أو تمت · every row in viewings, scheduled or done'),
    card(ICON.deal, S.deals == null ? dash : num(S.deals), 'الصفقات', 'Transactions',
      S.deals == null ? 'مفيش جدول صفقات · no deals table yet' : 'صفوف جدول الصفقات · deals table', null,
      'محسوبة من جدول الصفقات — الجدول مش موجود في قاعدة البيانات، فمفيش رقم · counted from a deals table, which does not exist yet, so there is no number')
  ];
  document.getElementById('kpis').innerHTML = cards.map((k, i) => {
    const body = `<span class="ico" aria-hidden="true">${k.icon}</span>
      <div><b>${k.n}</b><span class="lbl">${k.ar}<small>${k.en}</small></span>
      <span class="db-delta flat">${k.sub}</span></div>
      <button class="db-kpi-q" type="button" aria-expanded="false" aria-controls="kdef${i}"
        aria-label="تعريف الرقم | what this number counts">؟</button>
      <span class="db-kpi-def" id="kdef${i}" hidden>${k.def}</span>`;
    return k.link
      ? `<a class="db-card db-kpi" href="${k.link}">${body}</a>`
      : `<article class="db-card db-kpi">${body}</article>`;
  }).join('');
  document.querySelectorAll('#kpis .db-kpi-q').forEach(btn => {
    btn.addEventListener('click', ev => {
      ev.preventDefault(); ev.stopPropagation();
      const card = btn.closest('.db-kpi');
      const def = card.querySelector('.db-kpi-def');
      const open = def.hidden;
      document.querySelectorAll('#kpis .db-kpi-def').forEach(d => { d.hidden = true; });
      document.querySelectorAll('#kpis .db-kpi-q').forEach(b => b.setAttribute('aria-expanded', 'false'));
      def.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
    });
  });
  definitions();
}

/* the full list stays on the page, but behind one quiet line */
function definitions() {
  const el = document.getElementById('kpiDefs');
  if (!el) return;
  const rows = [
    ['إجمالي العقارات · Total properties', 'كل صف في جدول properties، أي حالة · every row in properties, whatever its status'],
    ['بانتظار الاعتماد · Review queue', 'الحالة مسودة أو قيد المراجعة · status in (draft, review)'],
    ['طلبات العملاء · Leads', 'كل صف في search_requests، من أي مصدر · every row in search_requests'],
    ['طلبات الملاك · Owner requests', 'كل صف في owner_requests · every row in owner_requests'],
    ['المعاينات · Viewings', 'كل صف في viewings، مجدولة أو تمت · every row in viewings, scheduled or done'],
    ['الصفقات · Transactions', 'من جدول الصفقات — مش موجود في قاعدة البيانات لحد الآن · from a deals table that does not exist yet']
  ];
  el.innerHTML = `<details class="db-defs-box">
      <summary>كل رقم بيتحسب إزاي · how each number is counted</summary>
      <ul class="db-defs">${rows.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ul>
    </details>
    ${CAPPED ? `<p class="db-defs-note">التوزيعات تحت محسوبة على آخر ${num(CAP)} وحدة · the breakdowns below cover the latest ${num(CAP)} units only</p>` : ''}`;
}

/* ---------------- review queue ---------------- */
function reviewQueue() {
  const rows = D.review;
  const el = document.getElementById('review');
  if (!el) return;
  el.innerHTML = `<div class="db-card-head">
      <h2>قائمة المراجعة<small>Review queue</small></h2><span class="grow"></span>
      <a class="db-link" href="../v27/review.html">افتح المراجعة · Open review</a></div>
    ${rows.length ? `<table class="db-table"><thead><tr><th>الكود · Code</th><th>المنطقة · Area</th><th>السعر · Price</th><th>الحالة · Status</th></tr></thead>
      <tbody>${rows.map(u => `<tr><td data-l="الكود · Code" dir="ltr">${esc(u.code || '—')}</td><td data-l="المنطقة · Area">${esc(districtOf(u) || '—')}</td>
        <td data-l="السعر · Price" dir="ltr">${egp(u.price)}</td><td data-l="الحالة · Status">${chip((STATUS[u.status] || [u.status, ''])[0], 'warn')}</td></tr>`).join('')}</tbody></table>`
    : `<div class="db-empty"><b>مفيش حاجة مستنية المراجعة</b><span>Nothing waiting for review</span></div>`}`;
}

/* ---------------- line chart: last 8 weeks ---------------- */
function weeks(n) {
  const out = [], now = new Date();
  const start = new Date(now); start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  for (let i = n - 1; i >= 0; i--) {
    const s = new Date(start); s.setDate(s.getDate() - i * 7);
    const e = new Date(s); e.setDate(e.getDate() + 7);
    out.push({ s, e, label: s.toLocaleDateString('en-GB', { timeZone: 'Africa/Cairo', day: 'numeric', month: 'short' }) });
  }
  return out;
}

function chart() {
  const W = 620, H = 236, PADL = 46, PADB = 30, PADT = 14;
  const w = weeks(8);
  const series = [
    { key: 'units', ar: 'وحدات', en: 'Units', color: '#FAC345', rows: D.chart.units },
    { key: 'clients', ar: 'عملاء', en: 'Clients', color: '#4FA3FF', rows: D.chart.clients },
    { key: 'viewings', ar: 'معاينات', en: 'Viewings', color: '#35D07F', rows: D.chart.viewings }
  ].map(s => ({
    ...s,
    pts: w.map(b => s.rows.filter(r => {
      const t = new Date(r.created_at || 0);
      return t >= b.s && t < b.e;
    }).length)
  }));
  const max = Math.max(1, ...series.flatMap(s => s.pts));
  const step = max <= 4 ? 1 : Math.ceil(max / 4);
  const top = Math.ceil(max / step) * step;
  const x = i => PADL + (i * (W - PADL - 10)) / (w.length - 1);
  const y = v => PADT + (1 - v / top) * (H - PADT - PADB);
  const grid = [];
  for (let v = 0; v <= top; v += step) {
    const yy = y(v);
    grid.push(`<line x1="${PADL}" y1="${yy.toFixed(1)}" x2="${W - 10}" y2="${yy.toFixed(1)}" stroke="rgba(166,183,203,.13)" stroke-width="1"/>` +
      `<text x="${PADL - 10}" y="${(yy + 4.5).toFixed(1)}" text-anchor="end" font-size="12.5" fill="#93AAC6" font-variant-numeric="tabular-nums">${v}</text>`);
  }
  const paths = series.map(s => {
    const d = s.pts.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
    const dots = s.pts.map((v, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="3" fill="${s.color}"/>`).join('');
    return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" opacity=".95"/>${dots}`;
  }).join('');
  const xl = w.map((b, i) => `<text x="${x(i).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="11.5" fill="#93AAC6">${b.label}</text>`).join('');
  const flat = series.every(s => s.pts.every(v => v === 0));
  document.getElementById('chart').innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="عدد الوحدات والعملاء والمعاينات في آخر ٨ أسابيع | units, clients and viewings over the last 8 weeks">
      ${grid.join('')}${paths}${xl}
    </svg>
    ${flat ? `<div class="db-empty"><b>مفيش بيانات في آخر ٨ أسابيع</b><span>No records in the last 8 weeks yet</span></div>` : ''}`;
  document.getElementById('chartlegend').innerHTML = series.map(s =>
    `<span><i style="background:${s.color}"></i>${s.ar} · ${s.en}</span>`).join('');
}

/* ---------------- donut: units by type ---------------- */
function donut() {
  const groups = {};
  for (const u of D.rows) {
    const raw = String(u.unit_type || 'غير محدد').split('|')[0].trim();
    groups[raw] = (groups[raw] || 0) + 1;
  }
  const entries = Object.entries(groups).sort((a, b) => b[1] - a[1]);
  const total = D.rows.length;
  const COLORS = ['#FAC345', '#4FA3FF', '#35D07F', '#B07BFF', '#F5A623', '#FF6B6B'];
  const R = 52, C = 2 * Math.PI * R;
  let acc = 0;
  const arcs = entries.map(([k, v], i) => {
    const frac = total ? v / total : 0;
    const seg = `<circle cx="66" cy="66" r="${R}" fill="none" stroke="${COLORS[i % COLORS.length]}" stroke-width="15"
      stroke-dasharray="${(frac * C).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-acc * C).toFixed(2)}"
      transform="rotate(-90 66 66)" stroke-linecap="butt"/>`;
    acc += frac;
    return seg;
  }).join('');
  const legend = entries.map(([k, v], i) => `<li><i style="background:${COLORS[i % COLORS.length]}"></i>${esc(k)}
    <b>${total ? Math.round((v / total) * 100) : 0}%</b></li>`).join('');
  document.getElementById('donut').innerHTML = total ? `<div class="db-donut">
    <div class="ring"><svg viewBox="0 0 132 132" width="132" height="132" role="img" aria-label="توزيع الوحدات حسب النوع | units by type">
      <circle cx="66" cy="66" r="${R}" fill="none" stroke="rgba(166,183,203,.14)" stroke-width="15"/>${arcs}</svg>
      <div class="mid"><b>${num(total)}</b><small>وحدات · units</small></div></div>
    <ul>${legend}</ul></div>`
    : `<div class="db-empty"><b>مفيش وحدات مسجّلة</b><span>No units yet</span></div>`;
}

/* ---------------- map: real Esri tiles (same source as the public site), pins from real rows ---------------- */
/* the nine areas the site works in, with their real coordinates — the same list the public map uses */
const AREAS = [
  { ar: 'العاصمة الإدارية', en: 'New Capital', ll: [30.005, 31.735], aliases: ['العاصمة الإدارية', 'العاصمة'], x: 82, y: 50, w: 16, h: 12 },
  { ar: 'مستقبل سيتي', en: 'Mostakbal City', ll: [30.085, 31.635], aliases: ['مستقبل سيتي', 'مستقبل'], x: 66, y: 22, w: 18, h: 12 },
  { ar: 'القاهرة الجديدة', en: 'New Cairo', ll: [30.030, 31.470], aliases: ['القاهرة الجديدة', 'التجمع الخامس', 'التجمع', 'الرحاب'], x: 56, y: 46, w: 18, h: 14 },
  { ar: 'الشيخ زايد', en: 'Sheikh Zayed', ll: [30.010, 30.975], aliases: ['الشيخ زايد', 'زايد'], x: 12, y: 34, w: 20, h: 14 },
  { ar: '6 أكتوبر', en: '6th of October', ll: [29.928, 30.918], aliases: ['6 أكتوبر', '٦ أكتوبر', 'أكتوبر', 'حدائق أكتوبر'], x: 8, y: 52, w: 20, h: 14 },
  { ar: 'الساحل', en: 'North Coast', ll: [30.950, 28.750], aliases: ['الساحل', 'الساحل الشمالي'], x: 2, y: 6, w: 22, h: 14 },
  { ar: 'العين السخنة', en: 'Ain Sokhna', ll: [29.600, 32.330], aliases: ['العين السخنة', 'السخنة'], x: 70, y: 66, w: 16, h: 12 },
  { ar: 'العبور', en: 'El Obour', ll: [30.220, 31.470], aliases: ['العبور'], x: 56, y: 8, w: 16, h: 12 },
  { ar: 'الشروق', en: 'El Shorouk', ll: [30.145, 31.620], aliases: ['الشروق'], x: 72, y: 34, w: 14, h: 11 }
];
const AREA_OF = name => AREAS.find(a => a.aliases.includes(String(name || '').trim())) || null;
let MAPOBJ = null;

const unitHref = u => '../unit.html?code=' + encodeURIComponent(u.code || '');
const unitRow = u => `<a class="db-map-unit" href="${unitHref(u)}">
    <b dir="ltr">${esc(u.code || '—')}</b>
    <span>${esc((u.unit_type || 'وحدة').split('|')[0].trim())}${u.size_m2 ? ' · ' + num(u.size_m2) + ' م²' : ''}</span>
    <small>${esc(districtOf(u) || 'بدون منطقة')}${u.price ? ' · ' + egp(u.price) : ''}</small></a>`;

function mapNote(placed, unplaced) {
  return `<span class="db-map-note">${num(placed)} وحدة على الخريطة · units${unplaced ? ' · ' + num(unplaced) + ' بدون منطقة · no district' : ''}</span>
    <span class="db-map-key">الموقع تقريبي حسب المنطقة لحماية خصوصية المالك · approximate by district to protect the owner's privacy</span>`;
}

function mapGroups() {
  const groups = new Map();
  let unplaced = 0;
  for (const u of D.rows) {
    const area = AREA_OF(districtOf(u));
    if (!area) { unplaced++; continue; }
    const g = groups.get(area.ar) || { area, units: [] };
    g.units.push(u);
    groups.set(area.ar, g);
  }
  return { groups, unplaced, placed: [...groups.values()].reduce((n, g) => n + g.units.length, 0) };
}

function mapPanel() {
  const el = document.getElementById('map');
  if (!el) return;
  const { groups, unplaced, placed } = mapGroups();
  const list = [...groups.values()];

  if (!window.L) { schematicMap(el, groups, placed, unplaced); return; }

  el.innerHTML = `<div class="db-map"><div class="db-map-canvas" id="mapCanvas"></div>${mapNote(placed, unplaced)}</div>`;
  const canvas = document.getElementById('mapCanvas');
  if (MAPOBJ) { try { MAPOBJ.remove(); } catch (e) {} MAPOBJ = null; }
  const map = window.L.map(canvas, { zoomControl: false, scrollWheelZoom: false, attributionControl: false, worldCopyJump: false });
  MAPOBJ = map;
  window.L.control.attribution({ prefix: false }).addTo(map);
  let tileErrors = 0;
  const tiles = window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 16,
    attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors'
  });
  tiles.on('tileerror', () => {
    tileErrors++;
    if (tileErrors >= 3) { try { map.remove(); } catch (e) {} MAPOBJ = null; schematicMap(el, groups, placed, unplaced); }
  });
  tiles.addTo(map);
  const pts = [];
  for (const g of list) {
    const n = g.units.length;
    const icon = window.L.divIcon({
      className: 'db-pin-wrap',
      html: `<span class="db-pin-dot">${n > 1 ? n : ''}</span>`,
      iconSize: [18, 18], iconAnchor: [9, 9]
    });
    const marker = window.L.marker(g.area.ll, { icon, keyboard: true, riseOnHover: true, title: g.area.ar });
    marker.addTo(map);
    if (n === 1) {
      marker.bindTooltip(`${esc(g.area.ar)} · ${esc(g.units[0].code || '')}`, { direction: 'top', offset: [0, -8], className: 'db-map-tip' });
      marker.on('click', () => { location.href = unitHref(g.units[0]); });
    } else {
      marker.bindTooltip(`${esc(g.area.ar)} · ${num(n)} وحدات · units`, { direction: 'top', offset: [0, -8], className: 'db-map-tip' });
      marker.bindPopup(`<div class="db-map-pop"><b>${esc(g.area.ar)} · ${num(n)} وحدات</b>${g.units.map(unitRow).join('')}</div>`,
        { className: 'db-map-popwrap', maxWidth: 260, minWidth: 200, autoPan: true });
      marker.on('click', () => marker.openPopup());
    }
    pts.push(g.area.ll);
  }
  if (pts.length) map.fitBounds(window.L.latLngBounds(pts), { padding: [40, 40], maxZoom: 11 });
  else map.setView([30.03, 31.35], 9);
  setTimeout(() => { try { map.invalidateSize(); } catch (e) {} }, 250);
}

/* fallback: the same nine areas drawn by hand, used when Leaflet or the tiles are unavailable */
function schematicMap(el, groups, placed, unplaced) {
  const zones = AREAS.map((a, i) => {
    const g = groups.get(a.ar);
    const units = g ? g.units : [];
    const on = units.length > 0;
    const cx = a.x + a.w / 2, cy = a.y + a.h / 2;
    const dot = on ? `<circle class="db-pin" cx="${cx.toFixed(1)}" cy="${(cy + 1.4).toFixed(1)}" r="2.1"/>
      <circle cx="${cx.toFixed(1)}" cy="${(cy + 1.4).toFixed(1)}" r="4.8" fill="rgba(250,195,69,.16)"/>
      ${units.length > 1 ? `<text x="${(cx + 6).toFixed(1)}" y="${(cy + 2.6).toFixed(1)}" text-anchor="middle" font-size="3" fill="#FAC345">${units.length}</text>` : ''}` : '';
    return `<g class="db-zone${on ? ' on' : ''}" data-area="${i}" role="button" tabindex="0" aria-label="${esc(a.ar)}">
      <rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" rx="4"
        fill="${on ? 'rgba(250,195,69,.07)' : 'rgba(166,183,203,.045)'}"
        stroke="${on ? 'rgba(250,195,69,.34)' : 'rgba(166,183,203,.16)'}" stroke-width=".5"/>
      <text x="${cx.toFixed(1)}" y="${(a.y + 4.4).toFixed(1)}" text-anchor="middle" font-size="3.1" fill="${on ? '#E8C87A' : '#7B93AE'}">${esc(a.ar)}</text>
      ${dot}</g>`;
  }).join('');
  el.innerHTML = `<div class="db-map">
    <svg viewBox="0 0 100 84" role="img" aria-label="خريطة مناطق القاهرة الكبرى مع الوحدات | the nine areas with their units">
      <rect width="100" height="84" fill="#03152E"/>
      <path d="M40 84 C42 66 44 52 47 38 C49 26 48 14 46 0" fill="none" stroke="#123E6B" stroke-width="4.2" stroke-linecap="round"/>
      <text x="43" y="30" text-anchor="middle" font-size="2.8" fill="#2F5F92">النيل · Nile</text>
      ${zones}
    </svg>
    ${mapNote(placed, unplaced)}
    <div class="db-map-list" id="mapList" hidden></div>
  </div>`;
  const open = i => {
    const a = AREAS[i];
    const g = groups.get(a.ar);
    const box = el.querySelector('#mapList');
    if (!box) return;
    if (!g) { box.hidden = true; return; }
    box.innerHTML = `<b>${esc(a.ar)} · ${num(g.units.length)} وحدات</b>${g.units.map(unitRow).join('')}`;
    box.hidden = false;
  };
  el.querySelectorAll('.db-zone').forEach(z => {
    const go = () => open(Number(z.dataset.area));
    z.addEventListener('click', go);
    z.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(); } });
  });
}

window.addEventListener('resize', () => { if (MAPOBJ) { try { MAPOBJ.invalidateSize(); } catch (e) {} } });

/* ---------------- property cards ---------------- */
function props() {
  const rows = D.latest;
  document.getElementById('props').innerHTML = rows.length ? `<div class="db-cards">${rows.map(u => {
    const st = STATUS[u.status] || [u.status || '—', ''];
    const price = u.deal === 'rent'
      ? egp(u.price) + (u.price_period === 'monthly' ? ' / شهر' : '')
      : egp(u.price);
    return `<a class="db-prop" href="../unit.html?code=${encodeURIComponent(u.code || '')}">
      <span class="ph">مفيش صورة · no photo</span>
      <span class="bd">
        <span style="display:flex;justify-content:space-between;gap:6px;align-items:center">
          <span class="db-code" style="font-size:10px;color:var(--gold);font-weight:700">${esc(u.code || '—')}</span>
          ${chip(st[0], st[1])}
        </span>
        <b>${esc((u.unit_type || 'وحدة').split('|')[0].trim())}${u.size_m2 ? ' · ' + num(u.size_m2) + ' م²' : ''}</b>
        <span class="loc">${esc(districtOf(u) || 'بدون منطقة')}</span>
        <span class="price" dir="ltr">${price}</span>
      </span></a>`;
  }).join('')}</div>` : `<div class="db-empty"><b>مفيش وحدات مسجّلة</b><span>No units yet</span></div>`;
}

/* ---------------- owner requests table ---------------- */
function requests() {
  const rows = D.requests;
  document.getElementById('reqs').innerHTML = rows.length ? `<table class="db-table">
    <thead><tr><th>التاريخ · Date</th><th>النوع · Type</th><th>المنطقة · Area</th><th>السعر · Price</th><th>الحالة · Status</th></tr></thead>
    <tbody>${rows.map(r => `<tr>
      <td data-l="التاريخ · Date">${dmy(r.created_at)}<small>${esc(r.tracking_code || '')}</small></td>
      <td data-l="النوع · Type">${esc(r.deal === 'rent' ? 'إيجار · Rent' : r.deal === 'sale' ? 'بيع · Sale' : (r.deal || '—'))}</td>
      <td data-l="المنطقة · Area">${esc(r.area || r.district || '—')}</td>
      <td data-l="السعر · Price" dir="ltr">${egp(r.price)}</td>
      <td data-l="الحالة · Status">${chip(reqStatus(r.status), 'warn')}</td></tr>`).join('')}</tbody></table>`
    : `<div class="db-empty"><b>مفيش طلبات مالكين</b><span>No owner requests yet</span></div>`;
}

/* ---------------- activity feed ---------------- */
function activity() {
  const ev = [];
  D.latest.forEach(u => ev.push({ t: u.created_at, ic: '⌂', tx: 'وحدة جديدة · ' + (u.code || '') + ' — ' + (districtOf(u) || 'بدون منطقة'), sub: 'New unit' }));
  D.clients.forEach(c => ev.push({ t: c.created_at, ic: '☰', tx: 'طلب عميل · ' + (c.full_name || c.reference_code || ''), sub: 'Client request' }));
  D.viewings.forEach(v => ev.push({ t: v.created_at || v.scheduled_at, ic: '◷', tx: 'معاينة · ' + (v.result || 'مجدولة'), sub: 'Viewing' }));
  D.requests.forEach(r => ev.push({ t: r.created_at, ic: '✎', tx: 'طلب مالك · ' + (r.tracking_code || ''), sub: 'Owner request' }));
  const rows = ev.filter(e => e.t).sort((a, b) => new Date(b.t) - new Date(a.t)).slice(0, 6);
  document.getElementById('act').innerHTML = rows.length ? `<ul class="db-act">${rows.map(e =>
    `<li><span class="ic" aria-hidden="true">${e.ic}</span><span class="tx">${esc(e.tx)}<small>${esc(e.sub)} · ${rel(e.t)}</small></span></li>`).join('')}</ul>`
    : `<div class="db-empty"><b>مفيش نشاط لسه</b><span>No activity yet</span></div>`;
}

/* ---------------- quick stats ---------------- */
function quick() {
  const sales = D.rows.filter(u => u.deal === 'sale' && u.price);
  const rents = D.rows.filter(u => u.deal === 'rent' && u.price);
  const avg = a => a.length ? Math.round(a.reduce((s, u) => s + Number(u.price), 0) / a.length) : null;
  const areas = new Set(D.rows.map(districtOf).filter(Boolean));
  const owners = new Set(D.rows.map(u => u.owner_id).filter(Boolean));
  const box = (b, s) => `<div><b>${b}</b><small>${s}</small></div>`;
  document.getElementById('qs').innerHTML = `<div class="db-qs">
    ${box(avg(sales) == null ? '—' : num(avg(sales)), 'متوسط سعر البيع · avg sale')}
    ${box(avg(rents) == null ? '—' : num(avg(rents)), 'متوسط الإيجار · avg rent')}
    ${box(num(areas.size), areas.size === 1 ? 'المنطقة · area' : 'المناطق · areas')}
    ${box(num(owners.size), owners.size === 1 ? 'المالك · owner' : 'الملاك · owners')}
  </div>`;
}

/* ---------------- needs attention ---------------- */
function needs() {
  const rows = D.late;
  const body = rows.length ? `<table class="db-table"><thead><tr><th>النوع · Kind</th><th>الكود · Code</th><th>السبب · Why</th></tr></thead>
    <tbody>${rows.map(r => `<tr><td data-l="النوع · Kind">${esc(r.kind === 'client' ? 'عميل · Client' : 'وحدة · Unit')}</td>
      <td data-l="الكود · Code" dir="ltr">${esc(r.code || '—')}</td><td data-l="السبب · Why">${esc(whyAr(r.why))}</td></tr>`).join('')}</tbody></table>`
    : `<div class="db-empty"><b>مفيش حاجة متأخرة</b><span>Nothing overdue</span></div>`;
  document.getElementById('needs').innerHTML = `<div class="db-card-head"><h2>محتاج تدخّل<small>Needs attention</small></h2></div>${body}`;
}

/* ---------------- status strip ---------------- */
function statusStrip(ok) {
  const el = document.getElementById('status');
  const dot = ok ? '' : ' style="color:#FF6B6B"';
  const mark = ok ? '' : ' style="background:#FF6B6B;box-shadow:0 0 0 3px rgba(255,107,107,.15)"';
  const why = ERRS.length ? `<span${dot}>${esc(ERRS[0])}${ERRS.length > 1 ? ' · +' + (ERRS.length - 1) : ''}</span>` : '';
  el.innerHTML = `<span class="ok"${dot}><i${mark}></i>${ok ? 'النظام شغال · System OK' : 'الداتابيز مش راجعة · Database not answering'}</span>${why}
    <span>آخر تحديث · Updated ${hm(new Date().toISOString())}</span>
    <span class="sep"></span>
    <span>${num(D.S.total ?? 0)} وحدة · units</span><span>${num(D.S.leads ?? 0)} طلب عميل · leads</span>
    <span>${num(D.S.viewings ?? 0)} معاينة · viewings</span><span>${num(D.S.ownerReq ?? 0)} طلب مالك · owner requests</span>`;
}

function notSignedIn() {
  const box = id => { const e = document.getElementById(id); if (e) e.innerHTML = `<div class="db-empty"><b>مفيش تسجيل دخول</b><span>Not signed in — nothing is shown, no demo numbers</span></div>`; };
  ['chart', 'donut', 'map', 'props', 'reqs', 'act', 'qs', 'needs', 'review', 'kpiDefs'].forEach(box);
  document.getElementById('kpis').innerHTML = '';
  document.getElementById('chartlegend').innerHTML = '';
  statusStrip(false);
  document.getElementById('status').insertAdjacentHTML('afterbegin', '<span>مفيش جلسة · no session</span>');
}

/* ---------------- boot ---------------- */
(async function boot() {
  document.getElementById('today').textContent = todayLabel();
  const burger = document.getElementById('burger'), side = document.getElementById('cxSide') || document.getElementById('side'), scrim = document.getElementById('cxScrim') || document.getElementById('scrim');
  const close = () => { if (side) side.classList.remove('open'); if (scrim) scrim.classList.remove('open'); };
  burger && side && scrim && burger.addEventListener('click', () => { side.classList.toggle('open'); scrim.classList.toggle('open'); });
  scrim && scrim.addEventListener('click', close);
  document.querySelectorAll('.db-menu a').forEach(a => a.addEventListener('click', close));
  const mic = document.getElementById('mic');
  if (mic) mic.addEventListener('click', () => { location.href = '../assistant.html'; });
  document.querySelectorAll('[data-mic]').forEach(b => b.addEventListener('click', () => { location.href = '../assistant.html'; }));

  let ok = false;
  try { ok = await load(); } catch (e) { console.warn(e); }
  if (!ok) return notSignedIn();
  LIVE = true;
  kpis(); chart(); donut(); mapPanel(); props(); reviewQueue(); requests(); activity(); quick(); needs();
  statusStrip(ERRS.length === 0);
})();
