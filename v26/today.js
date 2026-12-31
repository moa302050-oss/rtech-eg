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
let D = { units: [], clients: [], viewings: [], requests: [], late: [], search: [] }, LIVE = false;

async function load() {
  const { data } = await sb.auth.getSession();
  const session = data.session;
  if (!session) return false;
  const { data: prof } = await sb.from('profiles').select('full_name, app_role').eq('id', session.user.id).maybeSingle();
  const name = prof?.full_name || session.user.email || '—';
  document.getElementById('uname').textContent = name;
  document.getElementById('who').textContent = prof?.app_role ? 'الدور · ' + prof.app_role : 'مستخدم · user';
  document.getElementById('avatar').textContent = (name || 'R').trim().charAt(0);

  const grab = async (table, cols) => {
    const { data, error } = await sb.from(table).select(cols);
    if (error) { console.warn(table, error.message); return []; }
    return data || [];
  };
  D.units = await grab('properties', PCOLS);
  D.clients = await grab('v_clients', CCOLS);
  D.viewings = await grab('viewings', VCOLS);
  D.requests = await grab('owner_requests', '*');
  D.late = await grab('v_late', '*');
  D.search = await grab('search_requests', 'id,status,created_at,full_name,area,deal');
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
  inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.4 12.4 6 5.4h12l2.6 7v5.2a1.6 1.6 0 0 1-1.6 1.6H5a1.6 1.6 0 0 1-1.6-1.6z"/><path d="M3.4 12.4h4.2l1.2 2.4h6.4l1.2-2.4h4.2"/></svg>',
  rate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5M4 19h16"/><path d="m7.5 15 3.6-4 3 2.4 4.4-6"/></svg>'
};

function delta(now, before) {
  if (!before && !now) return { cls: 'flat', txt: '— · لا تغيير' };
  if (!before) return { cls: 'flat', txt: 'جديد · new' };
  const pct = Math.round(((now - before) / before) * 100);
  if (pct === 0) return { cls: 'flat', txt: '0% · ثابت' };
  return { cls: pct > 0 ? 'up' : 'down', txt: (pct > 0 ? '↑ +' : '↓ ') + pct + '%' };
}

function countWindow(rows, field, days) {
  const now = Date.now(), span = days * 86400000;
  let cur = 0, prev = 0;
  for (const r of rows) {
    const t = new Date(r[field] || 0).getTime();
    if (!t) continue;
    if (t > now - span) cur++;
    else if (t > now - span * 2) prev++;
  }
  return { cur, prev };
}

function kpis() {
  const byStatus = st => D.units.filter(u => u.status === st).length;
  const total = D.units.length;
  const review = byStatus('review') + byStatus('draft');
  const published = byStatus('published') + byStatus('reserved') + byStatus('sold_rented');
  const paused = byStatus('paused') + byStatus('rejected');
  const decided = D.units.filter(u => ['published', 'reserved', 'sold_rented', 'rejected', 'paused'].includes(u.status)).length;
  const rate = decided ? Math.round((published / decided) * 100) : null;
  const w = countWindow(D.units, 'created_at', 30);
  const cards = [
    { icon: ICON.units, n: num(total), ar: 'إجمالي العقارات', en: 'All properties', d: delta(w.cur, w.prev),
      sub: num(byStatus('draft')) + ' مسودة · drafts' },
    { icon: ICON.review, n: num(review), ar: 'بانتظار المراجعة', en: 'Waiting for review',
      d: { cls: 'flat', txt: review ? 'محتاج قرار · needs a call' : 'مفيش حاجة · clear' } },
    { icon: ICON.check, n: num(published), ar: 'العقارات المنشورة', en: 'Published',
      d: { cls: 'flat', txt: total ? Math.round((published / total) * 100) + '% من الإجمالي · of all' : '—' } },
    { icon: ICON.pause, n: num(paused), ar: 'العقارات الموقوفة', en: 'Paused or rejected',
      d: { cls: 'flat', txt: paused ? 'مراجعة مطلوبة · review' : 'مفيش · none' } },
    (() => { const q = countWindow(D.search, 'created_at', 30);
      return { icon: ICON.inbox, n: num(D.search.length), ar: 'طلبات التواصل', en: 'Contact requests',
        d: delta(q.cur, q.prev), sub: D.search.length ? 'آخر ٣٠ يوم · last 30d: ' + num(q.cur) : 'مفيش طلبات · none' }; })(),
    { icon: ICON.rate, n: rate == null ? '—' : rate + '%', ar: 'معدل الاعتماد', en: 'Approval rate',
      d: { cls: 'flat', txt: decided ? num(decided) + ' تم البت فيها · decided' : 'مفيش قرارات لسه · none yet' } }
  ];
  document.getElementById('kpis').innerHTML = cards.map(k => `<article class="db-card db-kpi">
    <span class="ico" aria-hidden="true">${k.icon}</span>
    <div><b>${k.n}</b><span class="lbl">${k.ar}<small>${k.en}</small></span>
    <span class="db-delta ${k.d.cls}">${k.d.txt}</span>${k.sub ? `<span class="db-sub">${k.sub}</span>` : ''}</div></article>`).join('');
}

/* ---------------- review queue ---------------- */
function reviewQueue() {
  const rows = D.units.filter(u => u.status === 'review' || u.status === 'draft')
    .sort((a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0)).slice(0, 6);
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
    { key: 'units', ar: 'وحدات', en: 'Units', color: '#FAC345', rows: D.units },
    { key: 'clients', ar: 'عملاء', en: 'Clients', color: '#4FA3FF', rows: D.clients },
    { key: 'viewings', ar: 'معاينات', en: 'Viewings', color: '#35D07F', rows: D.viewings }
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
  for (const u of D.units) {
    const raw = String(u.unit_type || 'غير محدد').split('|')[0].trim();
    groups[raw] = (groups[raw] || 0) + 1;
  }
  const entries = Object.entries(groups).sort((a, b) => b[1] - a[1]);
  const total = D.units.length;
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
const LL = {
  'الشيخ زايد': [30.010, 30.975], 'زايد': [30.010, 30.975], 'حدائق أكتوبر': [29.950, 30.870],
  '٦ أكتوبر': [29.928, 30.918], 'أكتوبر': [29.928, 30.918], '6 أكتوبر': [29.928, 30.918],
  'التجمع الخامس': [30.030, 31.470], 'التجمع': [30.030, 31.470], 'الرحاب': [30.062, 31.490],
  'القاهرة الجديدة': [30.030, 31.470], 'الشروق': [30.145, 31.620], 'العبور': [30.220, 31.470],
  'العاصمة الإدارية': [30.005, 31.735], 'العاصمة': [30.005, 31.735], 'العين السخنة': [29.600, 32.330],
  'السخنة': [29.600, 32.330], 'المعادي': [29.960, 31.257], 'مدينة نصر': [30.051, 31.366],
  'مصر الجديدة': [30.091, 31.330], 'الزمالك': [30.060, 31.220], 'المهندسين': [30.060, 31.200],
  'الدقي': [30.038, 31.210], 'الهرم': [29.977, 31.134], 'فيصل': [29.995, 31.160],
  'شبرا': [30.100, 31.245], 'حلوان': [29.850, 31.330], 'الساحل': [30.950, 28.750]
};
let MAPOBJ = null;

function mapNote(placed, unplaced) {
  return `<span class="db-map-note">${num(placed)} وحدة على الخريطة · units${unplaced ? ' · ' + num(unplaced) + ' بدون منطقة · no district' : ''}</span>
    <span class="db-map-key">المواقع تقريبية حسب المنطقة · approximate by district</span>`;
}

function mapPanel() {
  const el = document.getElementById('map');
  if (!el) return;
  const groups = new Map();
  let unplaced = 0;
  for (const u of D.units) {
    const name = String(districtOf(u) || '').trim();
    const ll = LL[name];
    if (!ll) { unplaced++; continue; }
    const g = groups.get(name) || { ll, units: [] };
    g.units.push(u);
    groups.set(name, g);
  }
  const placed = [...groups.values()].reduce((n, g) => n + g.units.length, 0);
  const list = [...groups.values()];

  if (!window.L || !list.length) { schematicMap(el, placed, unplaced); return; }

  el.innerHTML = `<div class="db-map"><div class="db-map-canvas" id="mapCanvas"></div>${mapNote(placed, unplaced)}</div>`;
  const canvas = document.getElementById('mapCanvas');
  if (MAPOBJ) { try { MAPOBJ.remove(); } catch (e) {} MAPOBJ = null; }
  const map = window.L.map(canvas, {
    zoomControl: false, scrollWheelZoom: false, attributionControl: false, worldCopyJump: false
  });
  MAPOBJ = map;
  window.L.control.attribution({ prefix: false }).addTo(map);
  let tileErrors = 0;
  const tiles = window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 16,
    attribution: 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors'
  });
  tiles.on('tileerror', () => {
    tileErrors++;
    if (tileErrors >= 3) { try { map.remove(); } catch (e) {} MAPOBJ = null; schematicMap(el, placed, unplaced); }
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
    window.L.marker(g.ll, { icon, keyboard: false, riseOnHover: true }).addTo(map)
      .bindTooltip(`${esc(g.units[0] ? districtOf(g.units[0]) : '')} · ${num(n)} ${n === 1 ? 'وحدة · unit' : 'وحدات · units'}`,
        { direction: 'top', offset: [0, -8], className: 'db-map-tip' });
    pts.push(g.ll);
  }
  map.fitBounds(window.L.latLngBounds(pts), { padding: [40, 40], maxZoom: 11 });
  setTimeout(() => { try { map.invalidateSize(); } catch (e) {} }, 250);
}

/* fallback: labelled districts drawn by hand, used when Leaflet or the tiles are unavailable */
function schematicMap(el, placed, unplaced) {
  const ZONES = [
    { ar: '٦ أكتوبر', match: ['٦ أكتوبر', 'أكتوبر', 'حدائق أكتوبر', '6 أكتوبر'], x: 3, y: 46, w: 22, h: 22 },
    { ar: 'الشيخ زايد', match: ['الشيخ زايد', 'زايد'], x: 8, y: 26, w: 24, h: 17 },
    { ar: 'الهرم', match: ['الهرم', 'فيصل'], x: 21, y: 55, w: 16, h: 15 },
    { ar: 'المعادي', match: ['المعادي'], x: 39, y: 48, w: 19, h: 18 },
    { ar: 'مدينة نصر', match: ['مدينة نصر'], x: 55, y: 24, w: 21, h: 16 },
    { ar: 'مصر الجديدة', match: ['مصر الجديدة', 'الزمالك', 'المهندسين', 'الدقي'], x: 45, y: 6, w: 26, h: 14 },
    { ar: 'التجمع الخامس', match: ['التجمع الخامس', 'التجمع', 'الرحاب', 'الشروق'], x: 64, y: 42, w: 24, h: 18 },
    { ar: 'العاصمة الإدارية', match: ['العاصمة الإدارية', 'العاصمة'], x: 80, y: 62, w: 17, h: 13 },
    { ar: 'العين السخنة', match: ['العين السخنة', 'السخنة'], x: 66, y: 66, w: 12, h: 12 }
  ];
  const hits = new Map();
  for (const u of D.units) {
    const name = String(districtOf(u) || '').trim();
    const z = ZONES.find(z => z.match.includes(name));
    if (z) { const a = hits.get(z) || []; a.push(u); hits.set(z, a); }
  }
  const zones = ZONES.map(z => {
    const units = hits.get(z) || [];
    const on = units.length > 0;
    const cx = z.x + z.w / 2, cy = z.y + z.h / 2;
    const dots = units.slice(0, 3).map((u, i) => {
      const dx = units.length === 1 ? 0 : (i - (Math.min(units.length, 3) - 1) / 2) * 4.6;
      return `<circle class="db-pin" cx="${(cx + dx).toFixed(1)}" cy="${(cy - 1.4).toFixed(1)}" r="1.9"/>
              <circle cx="${(cx + dx).toFixed(1)}" cy="${(cy - 1.4).toFixed(1)}" r="4.4" fill="rgba(250,195,69,.16)"/>`;
    }).join('');
    return `<g>
      <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="4"
        fill="${on ? 'rgba(250,195,69,.07)' : 'rgba(166,183,203,.045)'}"
        stroke="${on ? 'rgba(250,195,69,.34)' : 'rgba(166,183,203,.16)'}" stroke-width=".5"/>
      <text x="${cx.toFixed(1)}" y="${(z.y + 4.4).toFixed(1)}" text-anchor="middle" font-size="3.3" fill="${on ? '#E8C87A' : '#7B93AE'}">${esc(z.ar)}</text>
      ${dots}</g>`;
  }).join('');
  el.innerHTML = `<div class="db-map">
    <svg viewBox="0 0 100 84" role="img" aria-label="خريطة مناطق القاهرة الكبرى مع الوحدات | districts of Greater Cairo with the units">
      <rect width="100" height="84" fill="#03152E"/>
      <path d="M27 84 C31 66 35 52 41 38 C45 28 47 16 45 0" fill="none" stroke="#123E6B" stroke-width="4.6" stroke-linecap="round"/>
      <text x="36.5" y="17.5" text-anchor="middle" font-size="3.1" fill="#2F5F92">النيل · Nile</text>
      ${zones}
    </svg>
    ${mapNote(placed, unplaced)}
  </div>`;
}

window.addEventListener('resize', () => { if (MAPOBJ) { try { MAPOBJ.invalidateSize(); } catch (e) {} } });

/* ---------------- property cards ---------------- */
function props() {
  const rows = [...D.units].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)).slice(0, 6);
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
  const rows = [...D.requests].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)).slice(0, 6);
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
  D.units.forEach(u => ev.push({ t: u.created_at, ic: '⌂', tx: 'وحدة جديدة · ' + (u.code || '') + ' — ' + (districtOf(u) || 'بدون منطقة'), sub: 'New unit' }));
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
  const sales = D.units.filter(u => u.deal === 'sale' && u.price);
  const rents = D.units.filter(u => u.deal === 'rent' && u.price);
  const avg = a => a.length ? Math.round(a.reduce((s, u) => s + Number(u.price), 0) / a.length) : null;
  const areas = new Set(D.units.map(districtOf).filter(Boolean));
  const owners = new Set(D.units.map(u => u.owner_id).filter(Boolean));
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
  const rows = (D.late || []).slice(0, 6);
  const body = rows.length ? `<table class="db-table"><thead><tr><th>النوع · Kind</th><th>الكود · Code</th><th>السبب · Why</th></tr></thead>
    <tbody>${rows.map(r => `<tr><td data-l="النوع · Kind">${esc(r.kind === 'client' ? 'عميل · Client' : 'وحدة · Unit')}</td>
      <td data-l="الكود · Code" dir="ltr">${esc(r.code || '—')}</td><td data-l="السبب · Why">${esc(whyAr(r.why))}</td></tr>`).join('')}</tbody></table>`
    : `<div class="db-empty"><b>مفيش حاجة متأخرة</b><span>Nothing overdue</span></div>`;
  document.getElementById('needs').innerHTML = `<div class="db-card-head"><h2>محتاج تدخّل<small>Needs attention</small></h2></div>${body}`;
}

/* ---------------- status strip ---------------- */
function statusStrip(ok) {
  const el = document.getElementById('status');
  el.innerHTML = `<span class="ok"><i></i>${ok ? 'النظام شغال · System OK' : 'الداتابيز مش راجعة · Database not answering'}</span>
    <span>آخر تحديث · Updated ${hm(new Date().toISOString())}</span>
    <span class="sep"></span>
    <span>${num(D.units.length)} وحدة · units</span><span>${num(D.clients.length)} عميل · clients</span>
    <span>${num(D.viewings.length)} معاينة · viewings</span><span>${num(D.requests.length)} طلب مالك · owner requests</span>`;
}

function notSignedIn() {
  const box = id => { const e = document.getElementById(id); if (e) e.innerHTML = `<div class="db-empty"><b>مفيش تسجيل دخول</b><span>Not signed in — nothing is shown, no demo numbers</span></div>`; };
  ['chart', 'donut', 'map', 'props', 'reqs', 'act', 'qs', 'needs', 'review'].forEach(box);
  document.getElementById('kpis').innerHTML = '';
  document.getElementById('chartlegend').innerHTML = '';
  statusStrip(false);
  document.getElementById('status').insertAdjacentHTML('afterbegin', '<span>مفيش جلسة · no session</span>');
}

/* ---------------- boot ---------------- */
(async function boot() {
  document.getElementById('today').textContent = todayLabel();
  const burger = document.getElementById('burger'), side = document.getElementById('side'), scrim = document.getElementById('scrim');
  const close = () => { side.classList.remove('open'); scrim.classList.remove('open'); };
  burger && burger.addEventListener('click', () => { side.classList.toggle('open'); scrim.classList.toggle('open'); });
  scrim && scrim.addEventListener('click', close);
  document.querySelectorAll('.db-menu a').forEach(a => a.addEventListener('click', close));
  const mic = document.getElementById('mic');
  if (mic) mic.addEventListener('click', () => { location.href = '../assistant.html'; });
  document.querySelectorAll('[data-mic]').forEach(b => b.addEventListener('click', () => { location.href = '../assistant.html'; }));

  let ok = false;
  try { ok = await load(); } catch (e) { console.warn(e); }
  if (!ok) return notSignedIn();
  LIVE = true;
  kpis(); chart(); donut(); mapPanel(); props(); reviewQueue(); requests(); activity(); quick(); needs(); statusStrip(true);
})();
