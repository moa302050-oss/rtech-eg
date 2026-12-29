import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SB_URL = 'https://zatusueldzfqyhtvhazp.supabase.co';
const SB_KEY = 'sb_publishable_GA3EjM0yzlvmWVfIrtO8iA__baB5Dop';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });

const $ = (id) => document.getElementById(id);
const ROLE = { platform_owner: 'المالك', admin: 'أدمن', sales: 'سيلز', unit_owner: 'صاحب وحدة', customer: 'عميل' };
const STATE = { draft:'مسودة', received:'مستلم', contacting:'تواصل', confirmed:'مؤكد', review:'قيد المراجعة',
  incomplete:'ناقص', published:'منشور', reserved:'محجوز', paused:'موقوف', rejected:'مرفوض', sold_rented:'اتباع', closed:'مقفول' };
const WHY = { 'no responsible':'مفيش مسؤول', 'no next step':'مفيش خطوة جاية', 'no due date':'مفيش ميعاد', 'overdue':'متأخر' };
const esc = (s) => String(s ?? '').replace(/[<>&"]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
const money = (n) => Number(n || 0).toLocaleString('en-US');
const when = (iso) => {
  if (!iso) return '';
  const d = new Date(iso), days = Math.round((d - Date.now()) / 86400000);
  const date = d.toLocaleDateString('en-GB', { day:'2-digit', month:'2-digit' });
  return days < 0 ? `فات ${date}` : days === 0 ? `النهاردة ${date}` : `${date}`;
};

function signinScreen(on) {
  $('signin').hidden = !on;
  $('app').hidden = on;
  $('out').hidden = on;
}

async function load() {
  const { data: { user } } = await sb.auth.getUser();
  if (!user) { signinScreen(true); return; }

  const { data: prof } = await sb.from('profiles').select('full_name, app_role').eq('id', user.id).single();
  const role = prof?.app_role || 'customer';
  $('role').textContent = ROLE[role] || role;
  $('role').className = 'chip' + (role === 'platform_owner' ? ' owner' : '');
  $('name').textContent = prof?.full_name || user.email;
  signinScreen(false);

  const [late, units, clients] = await Promise.all([
    sb.from('v_late').select('kind,code,state,why,next_step,next_step_due,responsible'),
    sb.from('properties').select('code,status,deal,area,unit_type,price,district,next_step,next_step_due,responsible_id').order('code'),
    sb.from('v_clients').select('reference_code,full_name,whatsapp_phone,deal,area,budget_max,status,next_step,next_step_due,assigned_to')
  ]);

  const L = late.data || [], U = units.data || [], C = clients.data || [];

  $('lateN').textContent = L.length ? `${L.length}` : '';
  $('late').innerHTML = L.length ? L.map(r => `
    <div class="row">
      <span class="tag late">${esc(WHY[r.why] || r.why)}</span>
      <div class="t"><b>${esc(r.code)}</b><span>${r.kind === 'unit' ? 'وحدة' : 'عميل'} · ${esc(STATE[r.state] || r.state)}${r.next_step ? ' · ' + esc(r.next_step) : ''}</span></div>
      <div class="v">${esc(when(r.next_step_due))}</div>
    </div>`).join('')
    : `<div class="empty"><b>—</b>مفيش حاجة متأخرة. كل وحدة وكل عميل معاه مسؤول وخطوة جاية وميعاد.</div>`;

  $('unitN').textContent = U.length ? `${U.length}` : '';
  $('units').innerHTML = U.length ? U.map(u => `
    <div class="row">
      <div class="t"><b>${esc(u.district || u.area)} · ${esc(u.unit_type)}</b><span class="id">${esc(u.code)} · ${u.deal === 'rent' ? 'إيجار' : 'بيع'} · ${esc(STATE[u.status] || u.status)}</span></div>
      <div class="v">${money(u.price)}</div>
    </div>`).join('')
    : `<div class="empty"><b>—</b>مفيش وحدات ظاهرة لدورك.</div>`;

  $('clientN').textContent = C.length ? `${C.length}` : '';
  $('clients').innerHTML = C.length ? C.map(c => `
    <div class="row">
      <div class="t"><b>${esc(c.full_name)}</b><span class="id">${esc(c.reference_code)} · ${c.deal === 'rent' ? 'إيجار' : 'بيع'}${c.area ? ' · ' + esc(c.area) : ''}${c.budget_max ? ' · لحد ' + money(c.budget_max) : ''}</span>
      <span class="id">${c.whatsapp_phone ? esc(c.whatsapp_phone) : 'الرقم مخفي عن دورك'}</span></div>
      <span class="tag">${esc(STATE[c.status] || c.status)}</span>
    </div>`).join('')
    : `<div class="empty"><b>—</b>مفيش عملاء متوزعين عليك.</div>`;
}

$('go').addEventListener('click', async () => {
  $('err').textContent = '';
  const email = $('em').value.trim(), password = $('pw').value;
  if (!email || !password) { $('err').textContent = 'اكتب الإيميل وكلمة السر.'; return; }
  $('go').disabled = true;
  const { error } = await sb.auth.signInWithPassword({ email, password });
  $('go').disabled = false;
  if (error) { $('err').textContent = 'الدخول مرفوض: ' + (error.message === 'Invalid login credentials' ? 'الإيميل أو كلمة السر غلط' : error.message); return; }
  await load();
});

$('out').addEventListener('click', async () => { await sb.auth.signOut(); signinScreen(true); });

sb.auth.onAuthStateChange((evt) => { if (evt === 'SIGNED_OUT') signinScreen(true); });
load();
