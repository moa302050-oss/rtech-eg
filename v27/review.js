import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const SB_URL = 'https://zatusueldzfqyhtvhazp.supabase.co';
const SB_KEY = 'sb_publishable_GA3EjM0yzlvmWVfIrtO8iA__baB5Dop';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
import { loadCaps } from '../console/capabilities.js';
import { icon, hydrate } from '../console/icons.js';
import { emptyState } from '../console/ui.js';

// The moves the guide allows, and the permission each one needs. A screen that
// offered a move the database refuses would be a lie, so the buttons are built
// from this table and from the account's capabilities, never from its role name.
const NEXT = {
  review:    [['published','اعتماد ونشر','Approve and publish','ok','unit.approve'],
              ['rejected','رفض','Reject','no','unit.reject']],
  published: [['reserved','حجز','Reserve','','unit.close'],
              ['sold_rented','اتباعت أو اتأجرت','Sold or rented','','unit.close'],
              ['paused','وقف','Pause','no','unit.pause']],
  reserved:  [['published','إلغاء الحجز','Release the reservation','','unit.close'],
              ['sold_rented','اتباعت أو اتأجرت','Sold or rented','','unit.close'],
              ['paused','وقف','Pause','no','unit.pause']],
  paused:    [['review','رجوع للمراجعة','Back to review','','unit.approve']],
};

const COLS = 'id,code,status,area,sector,deal,price,price_period,unit_type,size_m2,beds,baths,floor,year_built,furnished,district,compound,description,source,review_reason,next_step,next_step_due,created_at,owner_id,owner:profiles!properties_owner_id_fkey(full_name)';
const AREA={newcairo:'القاهرة الجديدة | New Cairo',capital:'العاصمة الإدارية | New Capital',mostakbal:'المستقبل | Mostakbal',zayed:'الشيخ زايد | Zayed',october:'أكتوبر | October',shorouk:'الشروق | Shorouk',obour:'العبور | Obour',coast:'الساحل | North Coast',sokhna:'السخنة | Sokhna'};
const SECTOR={residential:'سكني | Residential',commercial:'تجاري | Commercial',admin:'إداري | Office',medical:'طبي | Medical',hotel:'فندقي | Hotel',coastal:'ساحلي | Coastal',industrial:'صناعي | Industrial',land:'أرض | Land'};
const DEAL={sale:'بيع | Sale',rent:'إيجار | Rent'};
const ST={draft:'مسودة | Draft',review:'قيد المراجعة | In review',rejected:'ناقصة أو مرفوضة | Rejected',published:'منشورة | Published',reserved:'محجوزة | Reserved',sold_rented:'اتباعت أو اتأجرت | Sold or rented',paused:'موقوفة | Paused'};

// An owner request that has arrived and is waiting for the team. The row's own
// state in owner_requests is 'received'; in this queue it reads as what it is,
// قيد المراجعة, because that is the step it is standing in.
const OST={received:'قيد المراجعة | In review',contacting:'تم التواصل | Contacted',confirmed:'متأكد | Confirmed',published:'اتنشرت | Published',rejected:'مرفوض | Rejected',closed:'مغلق | Closed'};
const OS_CLASS={received:'is-review',contacting:'is-draft',confirmed:'is-reserved',published:'is-published',rejected:'is-rejected',closed:'is-paused'};

// the chip carries the state's family as a dot and its words as text: never colour alone
const STATE_CLASS={draft:'is-draft',review:'is-review',rejected:'is-rejected',published:'is-published',reserved:'is-reserved',sold_rented:'is-ok',paused:'is-paused'};
const chip=st=>`<span class="chip ${STATE_CLASS[st]||''}">${esc(ST[st]||st)}</span>`;
const MOVE_ICON={published:'publish',rejected:'reject',reserved:'reserve',sold_rented:'sold',paused:'pause',review:'review'};
const MOVE_CLASS={ok:'btn btn-gold',no:'btn btn-danger','':'btn btn-line'};

const esc=s=>String(s??'—').replace(/[<>&"]/g,c=>'&#'+c.charCodeAt()+';');
// LRI/PDI: one amount is one isolated run, so a price and a second price never swap under bidi
const LRI='\u2066', PDI='\u2069';
const money=(v,p)=>v==null?'—':LRI+Number(v).toLocaleString('en-US')+' ج.م'+(p==='monthly'?' / شهر':'')+PDI;
const when=d=>d?LRI+new Date(d).toLocaleString('en-GB',{timeZone:'Africa/Cairo',dateStyle:'short',timeStyle:'short'})+PDI:'—';
const day=d=>d?new Date(d).toLocaleDateString('en-GB',{timeZone:'Africa/Cairo'}):'—';

const demo={units:[
 {id:'d1',code:'RT-902',status:'review',area:'newcairo',sector:'residential',deal:'sale',price:5400000,price_period:'total',unit_type:'شقة',size_m2:160,beds:3,baths:2,district:'التجمع الخامس',compound:'—',furnished:false,description:'وحدة تجريبية للمعاينة',review_reason:null,next_step:'مراجعة الأوراق',next_step_due:new Date(Date.now()-864e5).toISOString(),created_at:new Date().toISOString(),owner:{full_name:'مالك تجريبي | Demo owner'}},
 {id:'d2',code:'RT-903',status:'review',area:'coast',sector:'coastal',deal:'rent',price:32000,price_period:'monthly',unit_type:'شاليه',size_m2:90,beds:2,baths:1,district:'سيدي عبد الرحمن',compound:'—',furnished:true,description:'وحدة تجريبية للمعاينة',review_reason:null,next_step:'مكالمة المالك',next_step_due:null,created_at:new Date(Date.now()-36e5).toISOString(),owner:{full_name:'مالك تجريبي | Demo owner'}}]};

let SESSION=null, ROLE=null, NAME=null, LIVE=false, U=[], OWN=[], NOTE='', CAPS=new Set(), MODE='review';
const out=document.getElementById('out');
const banner=()=>LIVE?'':`<p class="notice">${icon('info')}<span>بيانات تجريبية · مفيش تسجيل دخول، مفيش حفظ<small>Demo data, not signed in, nothing is saved</small></span></p>`;

// a value written "عربي | English" is set as two lines: Arabic first, English under it
function bi(v){
  const t=String(v??'—'), i=t.indexOf(' | ');
  return i<0?esc(t):`${esc(t.slice(0,i))}<small>${esc(t.slice(i+3))}</small>`;
}
function field(ar,en,v,ltr,wide){
  return `<div${wide?' class="wide"':''}><dt>${ar}<small>${en}</small></dt><dd${ltr?' class="ltr"':''}>${bi(v)}</dd></div>`;
}

/* one chip, two languages: the state's Arabic over its English, a dot for the family */
const biParts=v=>{const t=String(v??'—'),i=t.indexOf(' | ');return i<0?[t,'']:[t.slice(0,i),t.slice(i+3)]};
const stChip=st=>{const [ar,en]=biParts(ST[st]||st);const tone=STATE_CLASS[st]==='is-ok'?'ok':STATE_CLASS[st]==='is-review'?'next':'cancel';
  return `<span class="vs-pill ${tone}"><i class="vs-dot" aria-hidden="true"></i><span>${esc(ar)}<small>${esc(en)}</small></span></span>`};

/* a unit waiting for a decision: the code and its state, the asking price, then what it is */
function unitCard(u){
  const meta=[AREA[u.area]||u.area,SECTOR[u.sector]||u.sector,DEAL[u.deal]||u.deal].filter(Boolean);
  return `<a class="vs-uc" href="#${esc(u.code)}">
    <div class="vs-uc-top"><b>${esc(u.code)}</b>${stChip(u.status)}</div>
    <p class="vs-uc-price">${money(u.price,u.price_period)}</p>
    <p class="vs-uc-meta">${meta.map(biParts).map(([ar,en])=>`<span>${esc(ar)}${en?`<small>${esc(en)}</small>`:''}</span>`).join('')}</p>
    <div class="vs-uc-foot"><span>${icon('user','i-sm')}${esc(u.owner?.full_name||'—')}</span><span class="vs-uc-go">${icon('chevL')}</span></div>
  </a>`;
}

const stat=(n,ar,en)=>`<div class="vs-stat"><b>${n}</b><span>${ar}<small>${en}</small></span></div>`;

function list(){
  const tabs=`<nav class="vs-filters vs-filters-2" aria-label="نطاق المراجعة | Review scope">
    <button type="button" data-mode="review" aria-pressed="${MODE==='review'}"><span>مستنية المراجعة<small>Review queue</small></span>${icon('review')}</button>
    <button type="button" data-mode="all" aria-pressed="${MODE==='all'}"><span>كل الوحدات<small>All units</small></span>${icon('unit')}</button>
  </nav>`;
  const strip=`<section class="vs-strip vs-strip-2" aria-label="ملخص المراجعة | Review at a glance">
    ${stat(U.length,'وحدات','UNITS')}${stat(OWN.length,'طلبات مالكين','OWNER REQUESTS')}</section>`;
  const empty=MODE==='review'
    ? emptyState({glyph:'check',title:'مفيش وحدات مستنية المراجعة',en:'Nothing is waiting for review',
        note:'الوحدات اللي بتستنى قرارك هتظهر هنا.',noteEn:'Units waiting on your decision show here.'})
    : emptyState({glyph:'unit',title:'مفيش وحدات',en:'No units',
        note:'الوحدات اللي حسابك يقدر يشوفها هتظهر هنا.',noteEn:'Units your account can see show here.'});
  const body=U.length?`<div class="vs-rows">${U.map(unitCard).join('')}</div>`:empty;
  return tabs+strip+`<section class="vs-sec"><h2>${MODE==='review'?'مستنية المراجعة':'كل الوحدات'}<span class="n">${U.length}</span><small>${MODE==='review'?'Waiting for review':'Everything your account can see'}</small></h2>${body}</section>`+(MODE==='review'?ownerSection():'');
}

/* the intake queue: what an owner sent from the public form, with the price he
   declared himself. The card opens the add-unit form with that request behind it. */
function ownerSection(){
  const head=`<h2>طلبات المالكين<span class="n">${OWN.length}</span><small>Owner requests</small></h2>`;
  if(!OWN.length){
    return `<section class="vs-sec">${head}${emptyState({glyph:'check',title:'مفيش طلبات مالكين جديدة',en:'No new owner requests',
      note:'الطلب اللي المالك يبعته من صفحة «أضف عقارك» هيظهر هنا بكوده.',noteEn:'A request sent from the public add-property page shows here with its code.'})}</section>`;
  }
  const rows=OWN.map(r=>{
    const [ostAr,ostEn]=biParts(OST[r.status]||r.status);
    const tone=OS_CLASS[r.status]==='is-reserved'?'next':OS_CLASS[r.status]==='is-ok'?'ok':'cancel';
    return `<a class="vs-uc" href="../v26/add.html?from=${encodeURIComponent(r.tracking_code)}">
      <div class="vs-uc-top"><b>${esc(r.tracking_code)}</b><span class="vs-pill ${tone}"><i class="vs-dot" aria-hidden="true"></i><span>${esc(ostAr)}<small>${esc(ostEn)}</small></span></span></div>
      <p class="vs-uc-price">${money(r.price,r.deal==='rent'?'monthly':'total')}</p>
      <p class="vs-uc-meta">${[DEAL[r.deal]||r.deal,AREA[r.area]||r.area,SECTOR[r.sector]||r.sector].filter(Boolean).map(biParts).map(([ar,en])=>`<span>${esc(ar)}${en?`<small>${esc(en)}</small>`:''}</span>`).join('')}</p>
      <p class="vs-uc-meta"><span>${icon('user','i-sm')}${esc(r.full_name)}</span><span>${icon('phone','i-sm')}${esc(r.whatsapp_phone||'—')}</span>${r.district?`<span>${icon('home','i-sm')}${esc(r.district)}</span>`:''}</p>
      <div class="vs-uc-foot"><span>${icon('add','i-sm')}أضف الوحدة<small>Add the unit</small></span><span class="vs-uc-go">${icon('chevL')}</span></div>
    </a>`;
  }).join('');
  return `<section class="vs-sec">${head}<div class="vs-rows">${rows}</div></section>`;
}

function decisions(u){
  const moves=(NEXT[u.status]||[]).filter(m=>CAPS.has(m[4]));
  if(!moves.length) return `<p class="hint">مفيش قرار متاح لدورك على الوحدة دي في حالتها الحالية | No move is open to your role in this state</p>`;
  return `<section class="vs-sec"><h2>القرار<small>Decision</small></h2>
  <label class="vs-why">سبب الرفض<small>Rejection reason · required for reject</small><textarea id="why" maxlength="400" placeholder="اكتب السبب اللي المالك هيقراه"></textarea></label>
  <div class="vs-moves">${moves.map(m=>{const [ar,en]=biParts(m[1]+' | '+m[2]);
    return `<button class="${m[3]==='ok'?'vs-move gold':m[3]==='no'?'vs-move no':'vs-move'}" data-act="${m[0]}">${icon(MOVE_ICON[m[0]]||'check')}<span>${esc(ar)}<small>${esc(en)}</small></span></button>`}).join('')}</div>
  <p class="msg" id="msg" role="status"></p></section>`;
}

async function history(id){
  if(!LIVE) return '';
  const {data,error}=await sb.from('property_status_history').select('from_status,to_status,actor_role,reason,created_at').eq('property_id',id).order('created_at',{ascending:false}).limit(3);
  if(error) return `<p class="hint">السجل مش متاح | History not readable: ${esc(error.message)}</p>`;
  if(!data||!data.length) return '<p class="hint">مفيش سجل لسه | No history rows</p>';
  return `<section class="vs-sec"><h2>السجل<small>Status history · latest 3</small></h2><ul class="hist">${data.map(r=>`<li>${esc(when(r.created_at))} · ${esc(ST[r.from_status]||r.from_status||'—')} ← ${esc(ST[r.to_status]||r.to_status)} · ${esc(r.actor_role)}${r.reason?' · '+esc(r.reason):''}</li>`).join('')}</ul></section>`;
}

function detail(u){
  const [stAr,stEn]=biParts(ST[u.status]||u.status);
  const kv=(ar,en,v,ltr)=>`<div class="kv"><span class="k">${ar} <small>${en}</small></span><span class="v${ltr?' ltr':''}">${bi(v)}</span></div>`;
  return `<a class="vs-back" href="#">${icon('chev')}رجوع | Back</a>${banner()}
  <div class="vs-rec"><h2>${esc(u.code)} <small class="vs-rec-state">${esc(stAr)} · ${esc(stEn)}</small></h2>
    ${kv('المنطقة','Area',AREA[u.area]||u.area)}
    ${kv('القطاع','Sector',SECTOR[u.sector]||u.sector)}
    ${kv('بيع ولا إيجار','Deal',DEAL[u.deal]||u.deal)}
    ${kv('السعر','Price',money(u.price,u.price_period),true)}
    ${kv('نوع الوحدة','Unit type',u.unit_type)}
    ${kv('المساحة','Size m²',u.size_m2,true)}
    ${kv('غرف','Beds',u.beds,true)}
    ${kv('حمامات','Baths',u.baths,true)}
    ${kv('الدور','Floor',u.floor,true)}
    ${kv('سنة البناء','Year built',u.year_built,true)}
    ${kv('مفروشة','Furnished',u.furnished==null?'—':(u.furnished?'أيوه | Yes':'لأ | No'))}
    ${kv('الحي','District',u.district)}
    ${kv('الكومباوند','Compound',u.compound)}
    ${kv('المصدر','Source',u.source)}
    ${kv('المالك','Owner',u.owner?.full_name)}
    ${kv('الخطوة الجاية','Next step',u.next_step)}
    ${kv('ميعاد الخطوة','Next step due',when(u.next_step_due),true)}
    ${kv('سبب المراجعة','Review reason',u.review_reason)}
    ${kv('الوصف','Description',u.description)}
    ${kv('اتقدمت','Submitted',when(u.created_at),true)}
  </div>
  <div id="hist"></div>
  ${LIVE?decisions(u):`<p class="notice">${icon('info')}<span>مفيش تسجيل دخول، مفيش اعتماد ولا رفض<small>Not signed in, nothing is saved</small></span></p>`}`;
}

function paint(){
  const m=document.getElementById('who');
  m.textContent = LIVE ? `${NAME||''}${ROLE?' · '+ROLE:''}` : '';
  if(NOTE){ out.innerHTML=NOTE; return; }
  const [code]=location.hash.slice(1).split('/');
  document.querySelector('main').classList.toggle('is-detail',!!code);
  if(!code){ out.innerHTML=banner()+list(); scrollTo(0,0); return; }
  const u=U.find(x=>x.code===code);
  if(!u){ out.innerHTML=`<a class="vs-back" href="#">${icon('chev')}رجوع | Back</a><p class="msg">الوحدة مش في قايمة المراجعة | Not in the review queue</p>`; return; }
  out.innerHTML=detail(u);
  out.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>decide(u,b.dataset.act));
  if(LIVE) history(u.id).then(h=>{const el=document.getElementById('hist'); if(el) el.innerHTML=h});
  scrollTo(0,0);
}

function say(text,good){
  const el=document.getElementById('msg');
  if(el){ el.className='msg'+(good?' ok':''); el.textContent=text; }
}

async function decide(u,to){
  const btn=document.querySelector(`[data-act="${to}"]`);
  const why=document.getElementById('why');
  const reason=(why?.value||'').trim();
  if(to==='rejected'&&reason.length<4){ say('اكتب سبب الرفض الأول | Write the rejection reason first'); why?.focus(); return; }
  btn.disabled=true;
  // published_at is the database's clock now (20261231000001), not the browser's
  const patch={status:to, updated_by:SESSION.user.id};
  if(to==='published') patch.review_reason=null;
  if(to==='rejected') patch.review_reason=reason;
  try{
    const {data,error}=await sb.from('properties').update(patch).eq('id',u.id).eq('status',u.status).select('code,status,published_at');
    if(error) throw error;
    if(!data||!data.length){
      const {data:now}=await sb.from('properties').select('status').eq('id',u.id).maybeSingle();
      say(now&&now.status===u.status
        ? 'القاعدة رفضت التحديث · The database refused the update (row-level security)'
        : 'حالة الوحدة اتغيرت · The unit state changed under you, refresh');
      btn.disabled=false; return;
    }
    NOTE='';
    location.hash='';
    const word={published:'اتنشرت · Published',rejected:'اترفضت · Rejected',reserved:'اتحجزت · Reserved',
                sold_rented:'اتقفلت · Closed',paused:'اتوقفت · Paused',review:'رجعت للمراجعة · Back in review'}[to]||to;
    await load(`${data[0].code} · ${word}`);
  }catch(err){ say('متحفظش | Not saved: '+(err.message||err)); btn.disabled=false; }
}

async function load(note){
  if(note){ NOTE=''; }
  // a direct link to a published unit has to open too: the owner pauses,
  // reserves and closes a live unit from here
  if(location.hash.length>1) MODE='all';
  const q=sb.from('properties').select(COLS).order('created_at',{ascending:false});
  const {data,error}=MODE==='review'?await q.eq('status','review'):await q.limit(60);
  if(error){ NOTE=''; out.innerHTML=banner()+`<p class="msg">متحمّلتش | Could not load: ${esc(error.message)}</p>`; return; }
  U=data||[];
  // the owner requests the public form sent. Staff read them through the staff
  // policy; anyone else gets an empty list from RLS.
  OWN=[];
  if(MODE==='review'){
    const {data:own}=await sb.from('owner_requests')
      .select('id,tracking_code,full_name,whatsapp_phone,area,sector,deal,price,district,status,created_at')
      .in('status',['received','contacting'])
      .order('created_at',{ascending:false}).limit(25);
    OWN=own||[];
  }
  NOTE='';
  paint();
  if(note){ const el=document.createElement('p'); el.className='msg ok'; el.textContent=note; out.prepend(el); }
}

async function boot(){
  const {data}=await sb.auth.getSession();
  SESSION=data.session||null;
  if(!SESSION){ LIVE=false; CAPS=new Set(['unit.approve','unit.reject']); U=demo.units; hydrate(); paint(); return; }
  LIVE=true;
  const {data:prof,error}=await sb.from('profiles').select('full_name, app_role').eq('id',SESSION.user.id).maybeSingle();
  if(error){ out.innerHTML=`<p class="msg">متحمّلتش | Could not load the profile: ${esc(error.message)}</p>`; return; }
  ROLE=prof?.app_role||null; NAME=prof?.full_name||SESSION.user.email;
  CAPS=await loadCaps(sb,ROLE);
  if(!(CAPS.has('unit.approve')||CAPS.has('unit.reject'))){
    NOTE=`${banner()}<section class="vs-sec"><h2>الشاشة دي للأدمن<small>This screen is the admin's</small></h2><p class="msg">دورك ${esc(ROLE||'—')} · Your role is ${esc(ROLE||'—')}</p></section>`;
    paint(); return;
  }
  await load();
}

onhashchange=paint;
out.addEventListener('click',e=>{
  const b=e.target.closest('[data-mode]');
  if(b){ MODE=b.dataset.mode; location.hash=''; load(); }
});
hydrate();
boot().catch(e=>{ out.innerHTML=`<p class="msg">متحمّلتش: ${esc(e.message||e)} · Could not load, refresh</p>` });
