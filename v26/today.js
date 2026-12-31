import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const SB_URL = 'https://zatusueldzfqyhtvhazp.supabase.co';
const SB_KEY = 'sb_publishable_GA3EjM0yzlvmWVfIrtO8iA__baB5Dop';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
import { icon, hydrate } from '../console/icons.js';
import { emptyState, emptyLine } from '../console/ui.js';

const ago=h=>new Date(Date.now()+h*36e5).toISOString();
const demo={v_late:[{kind:'unit',code:'RT-401',why:'overdue'},{kind:'client',code:'RT-Q-0001',why:'no next step'}],
properties:[{id:'u1',code:'RT-401',status:'review',unit_type:'شقة | Apartment',price:3500000,next_step:'مكالمة المالك | Call owner',next_step_due:ago(-5)}],
v_clients:[{reference_code:'RT-Q-0001',full_name:'عميل تجريبي | Demo client',status:'received',property_id:'u1'},{reference_code:'RT-Q-0002',full_name:'عميل معاينة | Demo viewing',status:'viewing',next_step:'معاينة | Viewing',next_step_due:ago(0),property_id:'u1'}]};
const L={overdue:'متأخر | Overdue','no responsible':'مفيش مسؤول | No owner','no next step':'مفيش خطوة | No next step','no due date':'مفيش ميعاد | No due date',
  draft:'مسودة | Draft',review:'قيد المراجعة | In review',rejected:'ناقصة أو مرفوضة | Rejected',published:'منشورة | Published',
  reserved:'محجوزة | Reserved',sold_rented:'اتباعت أو اتأجرت | Sold or rented',paused:'موقوفة | Paused',
  received:'جديد | New',contacting:'تم التواصل | Contacted',viewing:'معاينة محددة | Viewing booked',after_viewing:'بعد المعاينة | After viewing',
  negotiating:'تفاوض أو حجز | Negotiating',won:'تمت الصفقة | Won',closed:'مغلق | Closed',matched:'مطابق | Matched',cancelled:'ملغي | Cancelled'};
// the chip carries the state's family as a dot and its words as text: never colour alone
const STATE_CLASS={draft:'is-draft',review:'is-review',rejected:'is-rejected',published:'is-published',reserved:'is-reserved',
  sold_rented:'is-ok',paused:'is-paused',received:'is-review',contacting:'is-draft',viewing:'is-reserved',
  after_viewing:'is-reserved',negotiating:'is-review',won:'is-ok',closed:'is-paused',matched:'is-ok',cancelled:'is-paused'};
const esc=s=>String(s??'—').replace(/[<>&"]/g,c=>'&#'+c.charCodeAt()+';');
const day=d=>new Date(d).toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'});
const LRI='\u2066', PDI='\u2069';
const when=d=>d?LRI+new Date(d).toLocaleString('en-GB',{timeZone:'Africa/Cairo',dateStyle:'short',timeStyle:'short'})+PDI:'—';
let D, SESSION=null, ROLE=null;
const out=document.getElementById('out');
const banner=()=>window.__live?'':`<p class="notice">${icon('info')}<span>بيانات تجريبية · مفيش تسجيل دخول<small>Demo data, not signed in</small></span></p>`;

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
  const ownerIds=[...new Set((o.properties||[]).map(u=>u.owner_id).filter(Boolean))];
  if(ownerIds.length){
    const { data:pp } = await sb.from('profiles').select('id, full_name').in('id', ownerIds);
    o._owners=Object.fromEntries((pp||[]).map(p=>[p.id,p.full_name]));
  }
  o._name = prof?.full_name || SESSION.user.email;
  return { data:o, live:true };
}

// one line per record: the code or the name first, the state at the end, an arrow to open it
const row=(href,a,b)=>`<a href="${href}"><span class="k">${esc(a)}</span><span class="v">${esc(b)}</span>${icon('chevL')}</a>`;
const unit=u=>row('#unit/'+u.code,u.code+' · '+(u.unit_type||''),L[u.status]||u.status);
const client=c=>row('#client/'+c.reference_code,c.full_name,c.status==='viewing'?when(c.next_step_due):(L[c.status]||c.status));
const sec=(ar,en,a)=>`<section class="sec"><div class="sec-head"><h2>${ar}<span class="count">${a.length}</span><small>${en}</small></h2></div>${a.length?`<div class="list">${a.join('')}</div>`:emptyLine('مفيش حاجة','Nothing here')}</section>`;

// the late view flags a unit with no responsible_id as 'no responsible'. A unit
// that already has an owner must never read as unassigned, so name the owner.
const lateWhy=r=>{
  if(r.kind==='unit'&&r.why==='no responsible'){
    const u=(D.properties||[]).find(x=>x.code===r.code);
    const nm=u&&u.owner_id&&D._owners?D._owners[u.owner_id]:null;
    if(nm) return 'المالك: '+nm;
  }
  return L[r.why]||r.why;
};

function show(){
  const [kind,code]=location.hash.slice(1).split('/');
  document.querySelector('main').classList.toggle('is-detail',!!code);
  document.getElementById('who').textContent=window.__live&&D._name?`${D._name}${ROLE?' · '+(L[ROLE]||ROLE):''}`:'';
  if(!code){
    const late=D.v_late.map(r=>row(`#${r.kind}/${r.code}`,r.code,lateWhy(r)));
    const review=D.properties.filter(u=>u.status==='review').map(unit);
    const noReply=D.v_clients.filter(c=>c.status==='received').map(client);
    const today=D.v_clients.filter(c=>c.status==='viewing'&&c.next_step_due&&day(c.next_step_due)===day(Date.now())).map(client);
    const add=`<a class="btn btn-gold btn-block" href="add.html">${icon('add')}<span>ضيف وحدة أو عميل<small>Add unit or client</small></span></a>`;
    const nothing=!late.length&&!review.length&&!noReply.length&&!today.length;
    out.innerHTML=banner()+add+(nothing
      ? emptyState({glyph:'today',title:'مفيش حاجة محتاجة منك النهاردة',en:'Nothing needs you today',
          note:'المتأخر، والوحدات اللي مستنية مراجعة، والعملاء اللي من غير رد، ومعاينات النهاردة. كلهم هيتجمعوا هنا.',
          noteEn:'Late items, units waiting for review, clients with no reply and today’s viewings collect here.'})
      : sec('المتأخر','Late',late)
        +sec('مستني مراجعة','Waiting for review',review)
        +sec('عملاء بدون رد','Clients with no reply',noReply)
        +sec('معاينات اليوم','Today’s viewings',today));
    return;
  }
  const x=kind==='unit'?D.properties.find(u=>u.code===code):D.v_clients.find(c=>c.reference_code===code);
  const bi=v=>{const t=String(v??'—'),i=t.indexOf(' | ');return i<0?esc(t):`${esc(t.slice(0,i))}<small>${esc(t.slice(i+3))}</small>`};
  const f=(ar,v)=>`<div><dt>${ar}</dt><dd>${bi(v)}</dd></div>`;
  out.innerHTML=`<a class="back" href="#">${icon('chev')}رجوع | Back</a>${banner()}
    <div class="rec"><h1>${esc(code)}</h1></div>`+(!x?'<p class="hint">مش موجود أو مش متاح لدورك | Not found or not allowed</p>':
    `<dl class="fields">`+f('الحالة | State',L[x.status]||x.status)+f('الخطوة الجاية | Next step',x.next_step)+f('الميعاد | Due',when(x.next_step_due))+
    (kind==='unit'?f('النوع | Type',x.unit_type)+f('السعر | Price',x.price!=null?Number(x.price).toLocaleString('en-US'):'—'):
      f('الاسم | Name',x.full_name)+f('واتساب | WhatsApp',x.whatsapp_phone||'مخفي | Hidden')+
      D.properties.filter(u=>u.id===x.property_id).map(u=>f('الوحدة | Unit',u.code+' · '+(L[u.status]||u.status))).join(''))+`</dl>`);
  scrollTo(0,0);
}

load().then(({data,live})=>{D=data;window.__live=live;onhashchange=show;hydrate();show()})
  .catch(e=>{out.textContent='متحمّلش: '+e.message+' · Could not load, refresh'});
