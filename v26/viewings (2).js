import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const SB_URL = 'https://zatusueldzfqyhtvhazp.supabase.co';
const SB_KEY = 'sb_publishable_GA3EjM0yzlvmWVfIrtO8iA__baB5Dop';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
import { loadCaps } from '../console/capabilities.js';
import { emptyState } from '../console/ui.js';

const VCOLS='id,scheduled_at,companion,result,search_request_id,property_id,created_at';
/* the card's title and location rows are the unit's own fields: same read, the
   four columns the mockup puts on the card added to it. No other query changed. */
const UCOLS='id,code,unit_type,district,compound,area';
const AREA={newcairo:'القاهرة الجديدة | New Cairo',capital:'العاصمة الإدارية | New Capital',mostakbal:'المستقبل | Mostakbal',zayed:'الشيخ زايد | Zayed',october:'أكتوبر | October',shorouk:'الشروق | Shorouk',obour:'العبور | Obour',coast:'الساحل | North Coast',sokhna:'السخنة | Sokhna'};
const RESULT={'لسه':'لسه | Pending','حضر':'حضر | Attended','مجاش':'مجاش | No-show','اتأجلت':'اتأجلت | Postponed','اتلغت':'اتلغت | Cancelled'};
const RESULT_OPTS=['لسه','حضر','مجاش','اتأجلت','اتلغت'];
/* the pill's word, its colour, and the filter it answers to */
const PILL={
  'حضر':{t:'تمت',e:'Done',c:'ok'},
  'لسه':{t:'قادمة',e:'Upcoming',c:'next'},
  'اتلغت':{t:'ملغاة',e:'Cancelled',c:'cancel'},
  'مجاش':{t:'مجاش',e:'No-show',c:'cancel'},
  'اتأجلت':{t:'اتأجلت',e:'Postponed',c:'next'},
};
const FILTER={'all':null,'next':'لسه','done':'حضر','cancel':'اتلغت'};
/* the strip's periods: the pipeline ahead of today, in Cairo days */
const PERIOD_DAYS={today:1,week:7,month:30};
let PERIOD_ON='week';
const inRange=(d,days)=>{const t=new Date(d).getTime();return t>=cairoMidnight(0).getTime()&&t<cairoMidnight(days).getTime()};
const countPeriod=k=>V.filter(v=>inRange(v.scheduled_at,PERIOD_DAYS[k])).length;

const esc=s=>String(s??'—').replace(/[<>&"]/g,c=>'&#'+c.charCodeAt()+';');
const LRI='\u2066', PDI='\u2069';
const when=d=>d?LRI+new Date(d).toLocaleString('en-GB',{timeZone:'Africa/Cairo',dateStyle:'short',timeStyle:'short'})+PDI:'—';
const clock=d=>d?new Date(d).toLocaleTimeString('en-GB',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit',hour12:false}):'—';
const ddmm=s=>{const m=String(s||'').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[\s,]+(\d{1,2}):(\d{2}))?$/);if(!m)return null;const d=new Date(+m[3],+m[2]-1,+m[1],+(m[4]||9),+(m[5]||0));return isNaN(d.getTime())?null:d};
const tzOffsetMin=(date,tz)=>{const dtf=new Intl.DateTimeFormat('en-US',{timeZone:tz,hour12:false,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});const p=Object.fromEntries(dtf.formatToParts(date).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));return (Date.UTC(+p.year,+p.month-1,+p.day,(+p.hour)%24,+p.minute,+p.second)-date.getTime())/60000};
const cairoMidnight=off=>{const now=new Date(),o=tzOffsetMin(now,'Africa/Cairo'),l=new Date(now.getTime()+o*60000);l.setUTCHours(0,0,0,0);l.setUTCDate(l.getUTCDate()+off);return new Date(l.getTime()-o*60000)};
const cairoDay=d=>new Date(d).toLocaleDateString('en-GB',{timeZone:'Africa/Cairo'});

/* the card's date line: the day in Arabic, then the hour as Cairo reads it */
const dayOf=d=>d?new Intl.DateTimeFormat('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(d)):'—';
const hourOf=d=>{
  if(!d) return '—';
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date(d)).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
  const h=(+p.hour)%24;
  return `${p.hour}:${p.minute} ${h<12?'صباحا':'مساء'}`;
};

const demo={viewings:[
 {id:'v1',scheduled_at:new Date(Date.now()+36e5).toISOString(),companion:'كريم — سيلز',result:'لسه',search_request_id:'c1',property_id:'u1'},
 {id:'v2',scheduled_at:new Date(Date.now()+864e5+72e5).toISOString(),companion:'منى — سيلز',result:'لسه',search_request_id:'c2',property_id:'u2'}],
 clients:[{id:'c1',reference_code:'RT-Q-9001',full_name:'عميل تجريبي | Demo client'},{id:'c2',reference_code:'RT-Q-9002',full_name:'عميلة تجريبية | Demo client'}],
 units:[{id:'u1',code:'RT-901'},{id:'u2',code:'RT-902'}]};

let SESSION=null, ROLE=null, NAME=null, LIVE=false, V=[], CLIENTS=[], UNITS={}, NOTICE='', CAPS=new Set();
let FILTER_ON='all', OPEN=new Set();
/* viewing requests that came in from the site and have no appointment yet, and
   the ones this session has already scheduled */
let PENDING=[], SCHEDULED=new Set();
const out=document.getElementById('out');
const banner=()=>LIVE?'':`<p class="notice"><span>بيانات تجريبية · مفيش تسجيل دخول<small>Demo data, not signed in</small></span></p>`;
const unitOf=id=>UNITS[id]||null;
const codeOf=id=>unitOf(id)?.code||'—';
const clientOf=id=>CLIENTS.find(c=>c.id===id)||null;
const canWrite=()=>LIVE&&CAPS.has('viewing.write_assigned');
const canDelete=()=>LIVE&&CAPS.has('viewing.delete');

/* one icon family for this screen: 24 box, 1.6 stroke, round caps — the same
   family console/icons.js draws, plus the glyphs this screen needs. */
const S=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const G={
  pin:S('<path d="M12 21s6.5-6.1 6.5-10.5a6.5 6.5 0 1 0-13 0C5.5 14.9 12 21 12 21Z"/><circle cx="12" cy="10.5" r="2.4"/>'),
  cal:S('<rect x="3.4" y="5.4" width="17.2" height="15.2" rx="3.2"/><path d="M8 3.2v4M16 3.2v4M3.4 10.6h17.2"/>'),
  user:S('<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.9-3.4 3.6-5.2 7-5.2s6.1 1.8 7 5.2"/>'),
  eye:S('<path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.6"/>'),
  pen:S('<path d="M4 20h4.2L20 8.2 15.8 4 4 15.8V20Z"/><path d="m14.4 5.4 4.2 4.2"/>'),
  trash:S('<path d="M4.5 7h15M9.5 7V4.8h5V7M6.8 7l.9 13.2h8.6L17.2 7"/>'),
  check:S('<path d="m5 12.5 4.5 4.5L19 7"/>'),
  clock:S('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.6V12l3 1.9"/>'),
  xcircle:S('<circle cx="12" cy="12" r="8.5"/><path d="m9.2 9.2 5.6 5.6M14.8 9.2l-5.6 5.6"/>'),
  star:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
};

function groups(){
  const g={};
  for(const v of V){ const k=cairoDay(v.scheduled_at); (g[k]=g[k]||[]).push(v); }
  return Object.entries(g).sort((a,b)=>a[1][0].scheduled_at<b[1][0].scheduled_at?-1:1);
}

/* the unit's own words: its type in its compound, and where it is */
function titleOf(u){ return u?[u.unit_type,u.compound||u.district].filter(Boolean).join(' في ')||u.code:'—'; }
function placeOf(u){
  if(!u) return '—';
  return [u.district,u.compound].filter(Boolean).join(' - ')||u.area||u.code;
}

function cardHtml(v,i){
  const u=unitOf(v.property_id), c=clientOf(v.search_request_id);
  const clientName=ROLE==='unit_owner'?'مخفي | Hidden':(c?c.full_name:'—');
  const pill=PILL[v.result]||{t:v.result||'—',c:'cancel'};
  const open=OPEN.has(v.id);
  const acts=[`<button class="vs-abtn" type="button" data-open="${esc(v.id)}" aria-expanded="${open}">${open?'إخفاء':'عرض التفاصيل'}${G.eye}</button>`];
  if(canWrite()&&v.result!=='اتلغت') acts.push(`<button class="vs-abtn" type="button" data-cancelview="${esc(v.id)}">إلغاء${G.trash}</button>`);
  return `<article class="vs-card">
    <div class="vs-thumb t${(i%3)+1}" role="img" aria-label="${esc(u?.code||'')}">
      <span class="vs-fav">مميز<small>Featured</small>${G.star}</span>
    </div>
    <div class="vs-body">
      <h3>${esc(titleOf(u))}</h3>
      <p class="vs-row">${G.pin}<span>${esc(placeOf(u))}</span></p>
      <p class="vs-row wrap">${G.cal}<span>${esc(dayOf(v.scheduled_at))} <span class="t">• ${esc(hourOf(v.scheduled_at))}</span></span></p>
      <p class="vs-row">${G.user}<span>مع العميل · Client: ${esc(clientName)}</span></p>
    </div>
    <div class="vs-side">
      <span class="vs-pill ${pill.c}"><i class="vs-dot" aria-hidden="true"></i><span>${esc(pill.t)}<small>${esc(pill.e||'')}</small></span></span>
      <div class="vs-btns">${acts.join('')}</div>
    </div>
    ${open?`<div class="vs-more">
      <div class="kv"><span class="k">المرافق <small>Companion</small></span><span class="v">${esc(v.companion||'—')}</span></div>
      <div class="kv"><span class="k">النتيجة <small>Result</small></span><span class="v">${esc(RESULT[v.result]||v.result||'—')}</span></div>
      <div class="kv"><span class="k">كود الوحدة <small>Unit code</small></span><span class="v ltr">${esc(u?.code||'—')}</span></div>
      <div class="kv"><span class="k">كود العميل <small>Client code</small></span><span class="v ltr">${ROLE==='unit_owner'?'—':esc(c?.reference_code||'—')}</span></div>
      <div class="kv"><span class="k">اتحددت في <small>Scheduled</small></span><span class="v ltr">${when(v.created_at)}</span></div>
    </div>`:''}
  </article>`;
}

/* a request from the unit page: it is a client row with the unit it asks about.
   Until somebody gives it a time it is not a viewing, so it sits above them. */
function pendingHtml(){
  const rows = PENDING.filter(r=>!SCHEDULED.has(r.id));
  if(!rows.length) return '';
  const cards = rows.map(r=>{
    const u = unitOf(r.property_id);
    const area = String(AREA[r.area] || r.area || '').split(' | ')[0];
    return `<article class="vs-card">
      <div class="vs-body">
        <h3>${esc(u ? (u.unit_type ? u.unit_type.split('|')[0].trim()+' · ' : '') + u.code : (r.reference_code||'—'))}</h3>
        <p class="vs-row wrap">${G.user}<span>${esc(r.full_name||'—')} · <span class="ltr">${esc(r.whatsapp_phone||'مخفي · Hidden')}</span></span></p>
        <p class="vs-row wrap">${G.cal}<span>${esc(r.timing||'من غير يوم')}${r.note?' · '+esc(r.note):''}</span></p>
        <p class="vs-row wrap">${G.pin}<span>${esc(area)} · <span class="ltr">${esc(r.reference_code||'')}</span> · ${esc(when(r.created_at))}</span></p>
      </div>
      <div class="vs-side">
        <span class="vs-pill next"><i class="vs-dot" aria-hidden="true"></i><span>مستنية ميعاد<small>No time yet</small></span></span>
        <div class="vs-btns"><button class="vs-abtn" type="button" data-sched="${esc(r.id)}">حدّد الميعاد${G.clock}</button></div>
      </div>
    </article>`;
  }).join('');
  return `<section class="vs-sec"><h2>طلبات معاينة من الموقع<span class="n">${rows.length}</span><small>Viewing requests from the site</small></h2><div class="vs-list">${cards}</div></section>`;
}

function listView(){
  const want=FILTER[FILTER_ON];
  const rows=V.filter(v=>inRange(v.scheduled_at,PERIOD_DAYS[PERIOD_ON])).filter(v=>!want||v.result===want);
  if(!rows.length) return emptyState({
    glyph:'viewings',
    title:FILTER_ON==='all'?(PERIOD_ON==='today'?'مفيش معاينات النهاردة':'مفيش معاينات في الفترة دي'):`مفيش معاينات ${FILTER_ON==='next'?'قادمة':FILTER_ON==='done'?'تمت':'ملغاة'}`,
    en:FILTER_ON==='all'?(PERIOD_ON==='today'?'No viewings today':PERIOD_ON==='month'?'No viewings from today to thirty days ahead':'No viewings from today to seven days ahead'):`No ${FILTER_ON} viewings`,
    note:'أي معاينة تتحدد هتظهر هنا باليوم والساعة والعميل.',
    noteEn:'A viewing you schedule shows here with its day, time and client.',
  });
  return `<div class="vs-list">${rows.map((v,i)=>cardHtml(v,i)).join('')}</div>`;
}

function formHtml(){
  if(!canWrite()) return `<p class="notice"><span>${LIVE?'مش من حق دورك يحدد معاينة':'مفيش تسجيل دخول، مفيش حفظ'}<small>${LIVE?'Your role cannot schedule a viewing':'Not signed in, nothing is saved'}</small></span></p>`;
  const unitOpts=Object.values(UNITS).map(u=>`<option value="${esc(u.id)}">${esc(u.code)}</option>`).join('');
  const clientOpts=CLIENTS.map(c=>`<option value="${esc(c.id)}">${esc(c.reference_code)} · ${esc(c.full_name)}</option>`).join('');
  return `<section class="vs-new">
  <h2 class="vs-form-head">معاينة جديدة<small>Schedule a viewing</small></h2>
  <form id="f">
    <label>الوحدة<small>Unit</small><select name="property_id" required><option value="">اختار | Choose</option>${unitOpts}</select></label>
    <label>العميل<small>Client</small><select name="search_request_id" required><option value="">اختار | Choose</option>${clientOpts}</select></label>
    <label>الميعاد<small>Date and time · dd/mm/yyyy hh:mm</small><input name="scheduled_at" inputmode="numeric" required placeholder="28/12/2026 17:30"></label>
    <label>المرافق<small>Companion</small><input name="companion" maxlength="80" value="${esc(NAME||'')}"></label>
    <label>النتيجة<small>Result</small><select name="result">${RESULT_OPTS.map(r=>`<option value="${r}">${esc(RESULT[r])}</option>`).join('')}</select></label>
    <button class="btn save" type="submit">احفظ المعاينة<small>Save the viewing</small></button>
    <p class="msg" id="msg" role="status"></p>
  </form></section>`;
}

function stripHtml(){
  const tiles=[['today','النهاردة','TODAY'],['week','الأسبوع','WEEK'],['month','الشهر','MONTH']];
  return `<section class="vs-strip" aria-label="ملخص المعاينات | Viewings at a glance">
    <label class="vs-period"><span class="vs-sr">الفترة | Period</span><select id="period">
      ${[['today','اليوم · Today'],['week','الأسبوع · Week'],['month','الشهر · Month']].map(([k,t])=>`<option value="${k}"${PERIOD_ON===k?' selected':''}>${t}</option>`).join('')}
    </select></label>
    ${tiles.map(([k,t,en])=>`<div class="vs-stat${PERIOD_ON===k?' on':''}"><b>${countPeriod(k)}</b><span>${t}<small>${en}</small></span></div>`).join('')}
  </section>`;
}

function paint(){
  document.getElementById('who').textContent=LIVE?(NAME||'')+(ROLE?' · '+ROLE:''):'';
  if(NOTICE){ out.innerHTML=NOTICE; return; }
  out.innerHTML=banner()+stripHtml()+pendingHtml()+listView()+formHtml();
  const per=document.getElementById('period');
  if(per) per.onchange=()=>{ PERIOD_ON=per.value; paint(); };
  out.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{const id=b.dataset.open;OPEN.has(id)?OPEN.delete(id):OPEN.add(id);paint()});
  out.querySelectorAll('[data-cancelview]').forEach(b=>b.onclick=()=>cancelView(b.dataset.cancelview));
  out.querySelectorAll('[data-sched]').forEach(b=>b.onclick=()=>prefill(b.dataset.sched));
  const f=document.getElementById('f');
  if(f) f.onsubmit=e=>{e.preventDefault();create(f)};
}

function prefill(id){
  const r = PENDING.find(x=>x.id===id);
  const f = document.getElementById('f');
  if(!r || !f) return;
  if(r.property_id && UNITS[r.property_id]) f.elements.property_id.value = r.property_id;
  f.elements.search_request_id.value = r.id;
  f.elements.scheduled_at.value = '';
  f.elements.scheduled_at.focus();
  f.scrollIntoView({block:'center',behavior:'smooth'});
}

function say(text,good){const el=document.getElementById('msg');if(el){el.className='msg'+(good?' ok':'');el.textContent=text}}

async function create(f){
  const btn=f.querySelector('.save');
  const r=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,String(v).trim()]));
  const at=ddmm(r.scheduled_at);
  if(!r.property_id||!r.search_request_id){ say('اختار الوحدة والعميل | Choose the unit and the client'); return; }
  if(!at){ say('الميعاد لازم يبقى يوم/شهر/سنة والساعة · Use dd/mm/yyyy hh:mm'); return; }
  btn.disabled=true;
  try{
    const row={search_request_id:r.search_request_id,property_id:r.property_id,scheduled_at:at.toISOString(),companion:r.companion||null,result:r.result||null,created_by:SESSION.user.id};
    const {data,error}=await sb.from('viewings').insert(row).select(VCOLS).single();
    if(error) throw error;
    // the request it came from is no longer waiting for a time. An admin or the
    // owner can write this; a sales account may be refused by the row's policy,
    // and then the row stays in the list above, which is honest.
    SCHEDULED.add(row.search_request_id);
    await sb.from('search_requests').update({status:'viewing'}).eq('id',row.search_request_id)
      .eq('status','received');
    await sb.from('search_requests').update({status:'viewing'}).eq('id',row.search_request_id)
      .eq('status','contacting');
    await load();
    const el=document.createElement('p'); el.className='msg ok'; el.textContent='اتحفظت المعاينة · Viewing saved';
    out.prepend(el);
  }catch(err){ say('متحفظش | Not saved: '+(err.message||err)); btn.disabled=false; }
}

async function del(id){
  try{
    const {error}=await sb.from('viewings').delete().eq('id',id);
    if(error) throw error;
    const {data:left}=await sb.from('viewings').select('id').eq('id',id);
    if(left&&left.length){ NOTICE=''; out.innerHTML=`<p class="msg">القاعدة ما مسحتش الصف · The database did not delete the row (row-level security)</p>`; return; }
    await load();
    const el=document.createElement('p'); el.className='msg ok'; el.textContent='اتمسحت · Deleted';
    out.prepend(el);
  }catch(err){ NOTICE=''; out.innerHTML=`<p class="msg">متمسحتش | Not deleted: ${esc(err.message||err)}</p>`; }
}

// a viewing that already happened is a record: it is cancelled, never erased
async function cancelView(id){
  try{
    const {error}=await sb.from('viewings').update({result:'اتلغت'}).eq('id',id);
    if(error) throw error;
    await load();
    const el=document.createElement('p'); el.className='msg ok'; el.textContent='اتلغت · Cancelled';
    out.prepend(el);
  }catch(err){ NOTICE=''; out.innerHTML=`<p class="msg">ماتلغتش | Not cancelled: ${esc(err.message||err)}</p>`; }
}

async function load(){
  const from=cairoMidnight(0), to=cairoMidnight(PERIOD_DAYS.month);
  const {data,error}=await sb.from('viewings').select(VCOLS).gte('scheduled_at',from.toISOString()).lt('scheduled_at',to.toISOString()).order('scheduled_at',{ascending:true});
  if(error){ NOTICE=''; out.innerHTML=banner()+`<p class="msg">متحمّلتش | Could not load: ${esc(error.message)}</p>`; return; }
  V=data||[];
  const {data:cl,error:e2}=await sb.from('v_clients').select('id,reference_code,full_name').order('created_at',{ascending:false});
  if(e2){ NOTICE=''; out.innerHTML=banner()+`<p class="msg">متحمّلش العملاء | Could not load the clients: ${esc(e2.message)}</p>`; return; }
  CLIENTS=cl||[];
  const {data:units}=await sb.from('properties').select(UCOLS).order('code');
  UNITS=Object.fromEntries((units||[]).map(u=>[u.id,u]));
  /* the requests that came from the unit page: a client row that names the unit
     it is about. v_clients already hides a phone from a role that may not see it. */
  const {data:pend,error:e3}=await sb.from('v_clients')
    .select('id,reference_code,full_name,whatsapp_phone,area,property_id,timing,note,status,created_at')
    .not('property_id','is',null).in('status',['received','contacting'])
    .order('created_at',{ascending:false}).limit(20);
  PENDING = e3 ? [] : (pend||[]);
  NOTICE=''; paint();
}

function wireFilters(){
  const bar=document.querySelector('.vs-filters');
  if(!bar) return;
  bar.querySelectorAll('button[data-filter]').forEach(b=>b.onclick=()=>{
    FILTER_ON=b.dataset.filter;
    bar.querySelectorAll('button[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    paint();
  });
}

function wireMic(){
  const m=document.getElementById('mic');
  if(!m) return;
  m.onclick=()=>{ say('البحث الصوتي لسه مش متوصّل على الكونسول · Voice search is not wired to the console yet',false); };
}

async function boot(){
  wireFilters(); wireMic();
  const {data}=await sb.auth.getSession();
  SESSION=data.session||null;
  if(!SESSION){
    LIVE=false; V=demo.viewings; CLIENTS=demo.clients; UNITS=Object.fromEntries(demo.units.map(u=>[u.id,u])); paint(); return;
  }
  LIVE=true;
  const {data:prof,error}=await sb.from('profiles').select('full_name, app_role').eq('id',SESSION.user.id).maybeSingle();
  if(error){ out.innerHTML=`<p class="msg">متحمّلتش | Could not load the profile: ${esc(error.message)}</p>`; return; }
  ROLE=prof?.app_role||null; NAME=prof?.full_name||SESSION.user.email;
  CAPS=await loadCaps(sb,ROLE);
  await load();
}

boot().catch(e=>{ out.innerHTML=`<p class="msg">متحمّلتش: ${esc(e.message||e)} · Could not load, refresh</p>` });
