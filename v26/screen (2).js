import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SB_URL = 'https://zatusueldzfqyhtvhazp.supabase.co';
const SB_KEY = 'sb_publishable_GA3EjM0yzlvmWVfIrtO8iA__baB5Dop';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });

const esc = s => String(s ?? '—').replace(/[<>&"]/g, c => '&#' + c.charCodeAt() + ';');
const num = n => Number(n || 0).toLocaleString('en-US');
const egp = n => n == null || n === '' ? '—' : num(n) + ' ج.م';
const LRI = '\u2066', PDI = '\u2069';
const dmy = d => d ? LRI + new Date(d).toLocaleDateString('en-GB', { timeZone: 'Africa/Cairo' }) + PDI : '—';
const STATUS = { draft: 'مسودة · Draft', review: 'قيد المراجعة · In review', published: 'منشورة · Published',
  reserved: 'محجوزة · Reserved', sold_rented: 'اتباعت · Sold', paused: 'موقوفة · Paused', rejected: 'مرفوضة · Rejected' };

const head = (table, build) => {
  let q = sb.from(table).select('id', { count: 'exact', head: true });
  if (build) q = build(q);
  return q.then(r => (r.error ? null : (r.count || 0)));
};
const rows = (table, cols, build) => {
  let q = sb.from(table).select(cols);
  if (build) q = build(q);
  return q.then(r => (r.error ? [] : (r.data || [])));
};
const table = (heads, body) => `<table class="cx-table"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>`;
const empty = (ar, en) => `<div class="cx-empty"><b>${ar}</b><span>${en}</span></div>`;

const VIEWS = {
  properties: {
    title: 'العقارات وإدارة الإعلانات', sub: 'Properties & ads',
    load: async () => {
      const [n, list] = await Promise.all([
        head('properties'),
        rows('properties', 'code,unit_type,district,area,deal,price,status,created_at',
          q => q.order('created_at', { ascending: false }).limit(50))
      ]);
      return { count: n, html: list.length ? table(['الكود · Code', 'النوع · Type', 'المنطقة · Area', 'العملية · Deal', 'السعر · Price', 'الحالة · Status'],
        list.map(u => `<tr><td dir="ltr">${esc(u.code)}</td><td>${esc((u.unit_type || '—').split('|')[0].trim())}</td>
          <td>${esc(u.district || u.area || '—')}</td><td>${esc(u.deal === 'rent' ? 'إيجار · Rent' : u.deal === 'sale' ? 'بيع · Sale' : (u.deal || '—'))}</td>
          <td dir="ltr">${egp(u.price)}</td><td>${esc(STATUS[u.status] || u.status || '—')}</td></tr>`).join('')) : empty('مفيش عقارات لسه', 'No properties yet') };
    }
  },
  owners: {
    title: 'الملاك وطلبات الإضافة', sub: 'Owners & listing requests',
    load: async () => {
      const [n, list] = await Promise.all([
        head('owner_requests'),
        rows('owner_requests', '*', q => q.order('created_at', { ascending: false }).limit(50))
      ]);
      return { count: n, html: list.length ? table(['الكود · Code', 'العملية · Deal', 'المنطقة · Area', 'السعر · Price', 'الحالة · Status', 'التاريخ · Date'],
        list.map(r => `<tr><td dir="ltr">${esc(r.tracking_code || '—')}</td>
          <td>${esc(r.deal === 'rent' ? 'إيجار · Rent' : r.deal === 'sale' ? 'بيع · Sale' : (r.deal || '—'))}</td>
          <td>${esc(r.area || r.district || '—')}</td><td dir="ltr">${egp(r.price)}</td>
          <td>${esc(r.status || '—')}</td><td>${dmy(r.created_at)}</td></tr>`).join('')) : empty('مفيش طلبات ملاك لسه', 'No owner requests yet') };
    }
  },
  deals: {
    title: 'الصفقات والعمولات', sub: 'Transactions & commission',
    load: async () => ({
      count: null,
      html: empty('مفيش جدول صفقات في قاعدة البيانات', 'There is no deals table in the database yet'),
      note: `<div class="cx-h"><h2>إيه اللي هيتحسب هنا<small>What this screen will hold</small></h2></div>
        <ul style="margin:0;padding-inline-start:18px;font-size:12px;line-height:1.9;color:#A6B7CB">
          <li>الصفقة: بيع أو إيجار، والتاريخ اللي اتقفلت فيه · the deal, sale or rent, and the closing date</li>
          <li>الوحدة المرتبطة بالصفقة · the unit it belongs to</li>
          <li>المشتري أو المستأجر · the buyer or tenant</li>
          <li>العمولة المستحقة، وهل اتقبضت · the commission owed and whether it was collected</li>
        </ul>
        <p style="margin:10px 0 0;font-size:11px;color:#6E86A3">مش بنعرض رقم من غير جدول حقيقي. أول ما الجدول يتعمل، الصفحة دي تعرض صفوفه وتبدأ تحسب منه إجمالي العمولة المستحقة والمتقبضة.</p>`
    })
  },
  users: {
    title: 'المستخدمون والصلاحيات', sub: 'Users & permissions',
    load: async () => {
      const [n, list] = await Promise.all([
        head('profiles'),
        rows('profiles', 'full_name,app_role,created_at', q => q.order('created_at', { ascending: true }).limit(50))
      ]);
      return { count: n, html: list.length ? table(['الاسم · Name', 'الدور · Role', 'تاريخ الإضافة · Added'],
        list.map(p => `<tr><td>${esc(p.full_name || '—')}</td><td dir="ltr">${esc(p.app_role || '—')}</td><td>${dmy(p.created_at)}</td></tr>`).join('')) : empty('مفيش مستخدمين لسه', 'No users yet') };
    }
  },
  reports: {
    title: 'التقارير والتحليلات', sub: 'Reports',
    load: async () => {
      const [total, published, rejected, paused, reviewQ] = await Promise.all([
        head('properties'),
        head('properties', q => q.in('status', ['published', 'reserved', 'sold_rented'])),
        head('properties', q => q.eq('status', 'rejected')),
        head('properties', q => q.eq('status', 'paused')),
        head('properties', q => q.in('status', ['draft', 'review']))
      ]);
      const decided = (published || 0) + (rejected || 0);
      const rate = decided ? Math.round((published / decided) * 100) : null;
      return {
        count: total,
        html: `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
          ${[['إجمالي العقارات · Total', total], ['منشورة · Published', published], ['مرفوضة · Rejected', rejected],
             ['موقوفة · Paused', paused], ['بانتظار الاعتماد · Review queue', reviewQ]]
            .map(([l, v]) => `<div class="cx-card" style="padding:12px"><b style="font-size:22px">${v == null ? '—' : num(v)}</b>
              <span style="display:block;font-size:11px;color:#A6B7CB;margin-top:3px">${l}</span></div>`).join('')}
          <div class="cx-card" style="padding:12px"><b style="font-size:22px">${rate == null ? '—' : rate + '%'}</b>
            <span style="display:block;font-size:11px;color:#A6B7CB;margin-top:3px">معدل الاعتماد · Approval rate</span></div>
        </div>
        <p style="margin:14px 0 0;font-size:11.5px;line-height:1.8;color:#A6B7CB">
          <b style="color:#FAC345">تعريف معدل الاعتماد · how the approval rate is defined:</b>
          البسط: الوحدات المعتمدة، يعني المنشورة + المحجوزة + المتباعة (${num(published || 0)}).
          المقام: المعتمدة + المرفوضة (${num(decided)}).
          الموقوفة مش قرار اعتماد، والمسودة وقيد المراجعة لسه ما اتقررش، فمش داخلين في الطرفين.
          الفترة: كل الوقت من أول وحدة اتسجلت.
          <br><span style="color:#6E86A3">Numerator: approved units — published + reserved + sold (${num(published || 0)}). Denominator: approved + rejected (${num(decided)}). Paused is not an approval decision; drafts and in-review units are undecided, so neither side counts them. Period: all time since the first unit was recorded.</span>
        </p>`
      };
    }
  },
  activity: {
    title: 'سجل النشاط والأمان', sub: 'Activity & security',
    load: async () => {
      const [units, reqs, leads] = await Promise.all([
        rows('properties', 'code,created_at,status', q => q.order('created_at', { ascending: false }).limit(10)),
        rows('owner_requests', 'tracking_code,created_at,status', q => q.order('created_at', { ascending: false }).limit(10)),
        rows('search_requests', 'reference_code,created_at,status', q => q.order('created_at', { ascending: false }).limit(10))
      ]);
      const ev = [
        ...units.map(u => ({ t: u.created_at, k: 'وحدة · Unit', c: u.code, s: u.status })),
        ...reqs.map(r => ({ t: r.created_at, k: 'طلب مالك · Owner request', c: r.tracking_code, s: r.status })),
        ...leads.map(l => ({ t: l.created_at, k: 'طلب عميل · Lead', c: l.reference_code, s: l.status }))
      ].filter(e => e.t).sort((a, b) => new Date(b.t) - new Date(a.t)).slice(0, 20);
      return { count: ev.length, html: ev.length ? table(['التاريخ · Date', 'النوع · Kind', 'الكود · Code', 'الحالة · Status'],
        ev.map(e => `<tr><td>${dmy(e.t)}</td><td>${esc(e.k)}</td><td dir="ltr">${esc(e.c || '—')}</td><td dir="ltr">${esc(e.s || '—')}</td></tr>`).join('')) : empty('مفيش نشاط لسه', 'No activity yet') };
    }
  },
  settings: {
    title: 'إعدادات المنصة', sub: 'Platform settings',
    load: async () => ({
      count: null,
      html: empty('الإعدادات لسه مش مبنية', 'Settings are not built yet'),
      note: `<div class="cx-h"><h2>إيه اللي هيتحط هنا<small>What will live here</small></h2></div>
        <ul style="margin:0;padding-inline-start:18px;font-size:12px;line-height:1.9;color:#A6B7CB">
          <li>بيانات المنصة والتواصل · platform and contact details</li>
          <li>إعدادات الإشعارات · notification settings</li>
          <li>حدود النشر والمراجعة · publishing and review rules</li>
          <li>الربط مع الواتساب والإيميل · WhatsApp and email connections</li>
        </ul>
        <p style="margin:10px 0 0;font-size:11px;color:#6E86A3">الصفحة دي فاضية عن قصد: مفيش مفتاح بيغيّر حاجة في النظام لسه، فمش بنعرض سويتشات مش موصولة بحاجة.</p>`
    })
  }
};

(async function boot() {
  const key = new URLSearchParams(location.search).get('s') || 'properties';
  const view = VIEWS[key] || VIEWS.properties;
  document.getElementById('cxTitle').firstChild.textContent = view.title;
  document.getElementById('cxSub').textContent = view.sub;
  document.getElementById('cxDate').textContent = new Date().toLocaleDateString('ar-EG', { timeZone: 'Africa/Cairo', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const { data } = await sb.auth.getSession();
  const session = data.session;
  if (!session) {
    document.getElementById('cxBody').innerHTML = `<div class="cx-empty"><b>مفيش تسجيل دخول</b><span>Not signed in — nothing is shown, no demo numbers</span></div>`;
    return;
  }
  const { data: prof } = await sb.from('profiles').select('full_name, app_role').eq('id', session.user.id).maybeSingle();
  const name = prof?.full_name || session.user.email || '—';
  document.getElementById('cxName').textContent = name;
  document.getElementById('cxWho').textContent = prof?.app_role ? 'الدور · ' + prof.app_role : 'مستخدم · user';
  document.getElementById('cxAvatar').textContent = (name || 'R').trim().charAt(0);

  try {
    const res = await view.load();
    document.getElementById('cxBody').innerHTML = res.html;
    document.getElementById('cxCount').innerHTML = res.count == null ? '' : `<span style="font-size:12px;color:#A6B7CB">${num(res.count)}</span>`;
    if (res.note) {
      const note = document.getElementById('cxNote');
      note.innerHTML = res.note;
      note.hidden = false;
    }
  } catch (e) {
    console.warn(e);
    document.getElementById('cxBody').innerHTML = `<div class="cx-empty"><b>حصلت مشكلة في القراءة</b><span>Could not read the data — nothing is shown rather than a made-up number</span></div>`;
  }
})();
