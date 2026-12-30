import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const SB_URL = 'https://zatusueldzfqyhtvhazp.supabase.co';
const SB_KEY = 'sb_publishable_GA3EjM0yzlvmWVfIrtO8iA__baB5Dop';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
import { loadCaps } from '../console/capabilities.js';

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

const esc=s=>String(s??'—').replace(/[<>&"]/g,c=>'&#'+c.charCodeAt()+';');
const money=(v,p)=>v==null?'—':Number(v).toLocaleString('en-US')+' ج.م'+(p==='monthly'?' / شهر':'');
const when=d=>d?new Date(d).toLocaleString('en-GB',{timeZone:'Africa/Cairo',dateStyle:'short',timeStyle:'short'}):'—';
const day=d=>d?new Date(d).toLocaleDateString('en-GB',{timeZone:'Africa/Cairo'}):'—';

const demo={units:[
 {id:'d1',code:'RT-902',status:'review',area:'newcairo',sector:'residential',deal:'sale',price:5400000,price_period:'total',unit_type:'شقة',size_m2:160,beds:3,baths:2,district:'التجمع الخامس',compound:'—',furnished:false,description:'وحدة تجريبية للمعاينة',review_reason:null,next_step:'مراجعة الأوراق',next_step_due:new Date(Date.now()-864e5).toISOString(),created_at:new Date().toISOString(),owner:{full_name:'مالك تجريبي | Demo owner'}},
 {id:'d2',code:'RT-903',status:'review',area:'coast',sector:'coastal',deal:'rent',price:32000,price_period:'monthly',unit_type:'شاليه',size_m2:90,beds:2,baths:1,district:'سيدي عبد الرحمن',compound:'—',furnished:true,description:'وحدة تجريبية للمعاينة',review_reason:null,next_step:'مكالمة المالك',next_step_due:null,created_at:new Date(Date.now()-36e5).toISOString(),owner:{full_name:'مالك تجريبي | Demo owner'}}]};

let SESSION=null, ROLE=null, NAME=null, LIVE=false, U=[], NOTE='', CAPS=new Set(), MODE='review';
const out=document.getElementById('out');
const banner=()=>LIVE?'':'<small>بيانات تجريبية · مفيش تسجيل دخول، مفيش حفظ | Demo data, not signed in, nothing is saved</small>';

function field(ar,en,v,wide){return `<p${wide?' class="wide"':''}><small>${ar} · ${en}</small><span>${esc(v)}</span></p>`}

function rowHtml(u){
  return `<a class="card" href="#${esc(u.code)}">
    <span class="top"><b>${esc(u.code)}</b><span class="price">${money(u.price,u.price_period)}</span></span>
    <span class="meta"><span>${esc(AREA[u.area]||u.area)}</span><span>${esc(SECTOR[u.sector]||u.sector)}</span><span>${esc(DEAL[u.deal]||u.deal)}</span><span>المالك: ${esc(u.owner?.full_name)}</span></span>
  </a>`;
}

function list(){
  const tabs=`<div class="bar">
    <button type="button" data-mode="review" aria-pressed="${MODE==='review'}">مستنية المراجعة<small>Review queue</small></button>
    <button type="button" data-mode="all" aria-pressed="${MODE==='all'}">كل الوحدات<small>All units</small></button>
  </div>`;
  const h=MODE==='review'
    ? `<h2>مستنية المراجعة (${U.length})<small>Waiting for review</small></h2>`
    : `<h2>كل الوحدات (${U.length})<small>Everything your account can see</small></h2>`;
  const empty=MODE==='review'?'<p class="hint">مفيش وحدات مستنية المراجعة | Nothing is waiting for review</p>'
                             :'<p class="hint">مفيش وحدات | No units</p>';
  return tabs+h+(U.length?U.map(rowHtml).join(''):empty);
}

function decisions(u){
  const moves=(NEXT[u.status]||[]).filter(m=>CAPS.has(m[4]));
  if(!moves.length) return `<p class="hint">مفيش قرار متاح لدورك على الوحدة دي في حالتها الحالية | No move is open to your role in this state</p>`;
  return `<h2>القرار<small>Decision</small></h2>
  <label>سبب الرفض<small>Rejection reason, written, required for «رفض»</small><textarea id="why" maxlength="400" placeholder="اكتب السبب اللي المالك هيقراه"></textarea></label>
  <div class="acts">${moves.map(m=>`<button class="${m[3]}" data-act="${m[0]}">${m[1]}<small>${m[2]}</small></button>`).join('')}</div>
  <p class="msg" id="msg" role="status"></p>`;
}

async function history(id){
  if(!LIVE) return '';
  const {data,error}=await sb.from('property_status_history').select('from_status,to_status,actor_role,reason,created_at').eq('property_id',id).order('created_at',{ascending:false}).limit(3);
  if(error) return `<p class="hint">السجل مش متاح | History not readable: ${esc(error.message)}</p>`;
  if(!data||!data.length) return '<p class="hint">مفيش سجل لسه | No history rows</p>';
  return `<h2>السجل<small>Status history, latest 3</small></h2><ul class="hist">${data.map(r=>`<li>${esc(when(r.created_at))} · ${esc(ST[r.from_status]||r.from_status||'—')} ← ${esc(ST[r.to_status]||r.to_status)} · ${esc(r.actor_role)}${r.reason?' · '+esc(r.reason):''}</li>`).join('')}</ul>`;
}

function detail(u){
  const h=`<div class="bar"><a href="#">رجوع | Back</a></div>
  ${banner()}<h1>${esc(u.code)}<small>${esc(ST[u.status]||u.status)}</small></h1>
  <p class="who">اتقدمت ${esc(when(u.created_at))} · Submitted</p>
  <div class="f">
    ${field('المنطقة','Area',AREA[u.area]||u.area)}
    ${field('القطاع','Sector',SECTOR[u.sector]||u.sector)}
    ${field('بيع ولا إيجار','Deal',DEAL[u.deal]||u.deal)}
    ${field('السعر','Price',money(u.price,u.price_period))}
    ${field('نوع الوحدة','Unit type',u.unit_type)}
    ${field('المساحة','Size m²',u.size_m2)}
    ${field('غرف','Beds',u.beds)}
    ${field('حمامات','Baths',u.baths)}
    ${field('الدور','Floor',u.floor)}
    ${field('سنة البناء','Year built',u.year_built)}
    ${field('مفروشة','Furnished',u.furnished==null?'—':(u.furnished?'أيوه | Yes':'لأ | No'))}
    ${field('الحي','District',u.district)}
    ${field('الكومباوند','Compound',u.compound)}
    ${field('المصدر','Source',u.source)}
    ${field('المالك','Owner',u.owner?.full_name)}
    ${field('الخطوة الجاية','Next step',u.next_step)}
    ${field('ميعاد الخطوة','Next step due',when(u.next_step_due))}
    ${field('سبب المراجعة','Review reason',u.review_reason)}
    ${field('الوصف','Description',u.description,true)}
  </div>
  <div id="hist"></div>
  ${LIVE?decisions(u):`<p class="hint">مفيش تسجيل دخول، مفيش اعتماد ولا رفض | Not signed in, nothing is saved</p>`}`;
  return h;
}

function paint(){
  const m=document.getElementById('who');
  m.textContent = LIVE ? `${NAME||''}${ROLE?' · '+ROLE:''}` : '';
  if(NOTE){ out.innerHTML=NOTE; return; }
  const [code]=location.hash.slice(1).split('/');
  if(!code){ out.innerHTML=banner()+list(); scrollTo(0,0); return; }
  const u=U.find(x=>x.code===code);
  if(!u){ out.innerHTML=`<div class="bar"><a href="#">رجوع | Back</a></div><p class="hint">الوحدة مش في قايمة المراجعة | Not in the review queue</p>`; return; }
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
  NOTE='';
  paint();
  if(note){ const el=document.createElement('p'); el.className='msg ok'; el.textContent=note; out.prepend(el); }
}

async function boot(){
  const {data}=await sb.auth.getSession();
  SESSION=data.session||null;
  if(!SESSION){ LIVE=false; CAPS=new Set(['unit.approve','unit.reject']); U=demo.units; paint(); return; }
  LIVE=true;
  const {data:prof,error}=await sb.from('profiles').select('full_name, app_role').eq('id',SESSION.user.id).maybeSingle();
  if(error){ out.innerHTML=`<p class="msg">متحمّلتش | Could not load the profile: ${esc(error.message)}</p>`; return; }
  ROLE=prof?.app_role||null; NAME=prof?.full_name||SESSION.user.email;
  CAPS=await loadCaps(sb,ROLE);
  if(!(CAPS.has('unit.approve')||CAPS.has('unit.reject'))){
    NOTE=`${banner()}<h2>الشاشة دي للأدمن<small>This screen is the admin's</small></h2><p class="hint">دورك ${esc(ROLE||'—')} · Your role is ${esc(ROLE||'—')}</p><div class="bar"><a href="../v26/today.html">النهاردة | Today</a><a href="clients.html">العملاء | Clients</a><a href="viewings.html">المعاينات | Viewings</a></div>`;
    paint(); return;
  }
  await load();
}

onhashchange=paint;
out.addEventListener('click',e=>{
  const b=e.target.closest('[data-mode]');
  if(b){ MODE=b.dataset.mode; location.hash=''; load(); }
});
boot().catch(e=>{ out.innerHTML=`<p class="msg">متحمّلتش: ${esc(e.message||e)} · Could not load, refresh</p>` });
