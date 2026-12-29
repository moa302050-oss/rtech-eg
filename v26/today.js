import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const SB_URL = 'https://zatusueldzfqyhtvhazp.supabase.co';
const SB_KEY = 'sb_publishable_GA3EjM0yzlvmWVfIrtO8iA__baB5Dop';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });

const ago=h=>new Date(Date.now()+h*36e5).toISOString();
const demo={v_late:[{kind:'unit',code:'RT-401',why:'overdue'},{kind:'client',code:'RT-Q-0001',why:'no next step'}],
properties:[{id:'u1',code:'RT-401',status:'review',unit_type:'شقة | Apartment',price:3500000,next_step:'مكالمة المالك | Call owner',next_step_due:ago(-5)}],
v_clients:[{reference_code:'RT-Q-0001',full_name:'عميل تجريبي | Demo client',status:'received',property_id:'u1'},{reference_code:'RT-Q-0002',full_name:'عميل معاينة | Demo viewing',status:'viewing',next_step:'معاينة | Viewing',next_step_due:ago(0),property_id:'u1'}]};
const L={overdue:'متأخر | Overdue','no responsible':'مفيش مسؤول | No owner','no next step':'مفيش خطوة | No next step','no due date':'مفيش ميعاد | No due date',
  draft:'مسودة | Draft',review:'قيد المراجعة | In review',rejected:'ناقصة أو مرفوضة | Rejected',published:'منشورة | Published',
  reserved:'محجوزة | Reserved',sold_rented:'اتباعت أو اتأجرت | Sold or rented',paused:'موقوفة | Paused',
  received:'جديد | New',contacting:'تم التواصل | Contacted',viewing:'معاينة محددة | Viewing booked',after_viewing:'بعد المعاينة | After viewing',
  negotiating:'تفاوض أو حجز | Negotiating',won:'تمت الصفقة | Won',closed:'مغلق | Closed',matched:'مطابق | Matched',cancelled:'ملغي | Cancelled'};
const esc=s=>String(s??'—').replace(/[<>&"]/g,c=>'&#'+c.charCodeAt()+';');
const day=d=>new Date(d).toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'});
const when=d=>d?new Date(d).toLocaleString('en-GB',{timeZone:'Africa/Cairo',dateStyle:'short',timeStyle:'short'}):'—';
let D, SESSION=null, ROLE=null;

async function load(){
  const { data } = await sb.auth.getSession();
  SESSION = data.session;
  if(!SESSION) return { data: demo, live:false };
  const { data: prof } = await sb.from('profiles').select('full_name, app_role').eq('id', SESSION.user.id).maybeSingle();
  ROLE = prof?.app_role || null;
  const o={};
  for(const t of ['v_late','properties','v_clients']){
    const { data, error } = await sb.from(t).select('*');
    if(error) throw error;
    o[t]=data;
  }
  o._name = prof?.full_name || SESSION.user.email;
  return { data:o, live:true };
}

const row=(href,a,b)=>`<a href="${href}"><span>${esc(a)}</span><span>${esc(b)}</span></a>`;
const unit=u=>row('#unit/'+u.code,u.code+' · '+(u.unit_type||''),L[u.status]||u.status);
const client=c=>row('#client/'+c.reference_code,c.full_name,c.status==='viewing'?when(c.next_step_due):(L[c.status]||c.status));
const sec=(ar,en,a)=>`<h2>${ar} (${a.length})<small>${en}</small></h2>${a.join('')||'<p>مفيش حاجة | Nothing here</p>'}`;

function show(){
  const m=document.querySelector('main'),[kind,code]=location.hash.slice(1).split('/');
  const banner=window.__live?'':'<small>بيانات تجريبية · مفيش تسجيل دخول | Demo data, not signed in</small>';
  const who=window.__live&&D._name?`<p class="who">${esc(D._name)}${ROLE?' · '+(L[ROLE]||ROLE):''}</p>`:'';
  if(!code){
    m.innerHTML=`<h1>النهاردة<small>Today</small></h1>${banner}${who}<a href="add.html">ضيف وحدة أو عميل | Add unit or client</a>`
      +sec('المتأخر','Late',D.v_late.map(r=>row(`#${r.kind}/${r.code}`,r.code,L[r.why]||r.why)))
      +sec('مستني مراجعة','Waiting for review',D.properties.filter(u=>u.status==='review').map(unit))
      +sec('عملاء بدون رد','Clients with no reply',D.v_clients.filter(c=>c.status==='received').map(client))
      +sec('معاينات اليوم','Today’s viewings',D.v_clients.filter(c=>c.status==='viewing'&&c.next_step_due&&day(c.next_step_due)===day(Date.now())).map(client));
    return;
  }
  const x=kind==='unit'?D.properties.find(u=>u.code===code):D.v_clients.find(c=>c.reference_code===code);
  const f=(ar,v)=>`<p><small>${ar}</small>${esc(v)}</p>`;
  m.innerHTML=`<a href="#">رجوع | Back</a>${banner}<h1>${esc(code)}</h1>`+(!x?'<p>مش موجود أو مش متاح لدورك | Not found or not allowed</p>':
    f('الحالة | State',L[x.status]||x.status)+f('الخطوة الجاية | Next step',x.next_step)+f('الميعاد | Due',when(x.next_step_due))+
    (kind==='unit'?f('النوع | Type',x.unit_type)+f('السعر | Price',x.price!=null?Number(x.price).toLocaleString('en-US'):'—'):
      f('الاسم | Name',x.full_name)+f('واتساب | WhatsApp',x.whatsapp_phone||'مخفي | Hidden')+
      D.properties.filter(u=>u.id===x.property_id).map(unit).join('')));
  scrollTo(0,0);
}

load().then(({data,live})=>{D=data;window.__live=live;onhashchange=show;show()})
  .catch(e=>{document.querySelector('main').textContent='متحمّلش: '+e.message+' · Could not load, refresh'});
