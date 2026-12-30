import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const SB_URL = 'https://zatusueldzfqyhtvhazp.supabase.co';
const SB_KEY = 'sb_publishable_GA3EjM0yzlvmWVfIrtO8iA__baB5Dop';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
import { loadCaps } from '../console/capabilities.js';
import { icon, hydrate } from '../console/icons.js';
import { emptyState } from '../console/ui.js';

const COLS='id,reference_code,full_name,whatsapp_phone,deal,area,sector,budget_min,budget_max,beds_min,status,assigned_to,responsible_id,next_step,next_step_due,property_id,close_reason,created_at,updated_at';
const AREA={newcairo:'القاهرة الجديدة | New Cairo',capital:'العاصمة الإدارية | New Capital',mostakbal:'المستقبل | Mostakbal',zayed:'الشيخ زايد | Zayed',october:'أكتوبر | October',shorouk:'الشروق | Shorouk',obour:'العبور | Obour',coast:'الساحل | North Coast',sokhna:'السخنة | Sokhna'};
const DEAL={sale:'بيع | Sale',rent:'إيجار | Rent'};
const CS={received:'جديد | New',contacting:'تم التواصل | Contacted',viewing:'معاينة محددة | Viewing booked',after_viewing:'بعد المعاينة | After viewing',negotiating:'تفاوض أو حجز | Negotiating',closing_requested:'في انتظار الإغلاق | Awaiting close',won:'تمت الصفقة | Won',closed:'مغلق | Closed'};
const STATES=['received','contacting','viewing','after_viewing','negotiating','closing_requested','won','closed'];
// the chip carries the state's family as a dot and its words as text: never colour alone
const STATE_CLASS={received:'is-review',contacting:'is-draft',viewing:'is-reserved',after_viewing:'is-reserved',
  negotiating:'is-review',closing_requested:'is-review',won:'is-ok',closed:'is-paused'};
const chip=st=>`<span class="chip ${STATE_CLASS[st]||''}">${esc(CS[st]||st)}</span>`;

const esc=s=>String(s??'—').replace(/[<>&"]/g,c=>'&#'+c.charCodeAt()+';');
// LRI/PDI: one amount is one isolated run, so a min and a max never swap under bidi
const LRI='\u2066', PDI='\u2069';
const money=v=>v==null?'—':LRI+Number(v).toLocaleString('en-US')+' ج.م'+PDI;
const when=d=>d?LRI+new Date(d).toLocaleString('en-GB',{timeZone:'Africa/Cairo',dateStyle:'short',timeStyle:'short'})+PDI:'—';
const ddmm=s=>{const m=String(s||'').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[\s,]+(\d{1,2}):(\d{2}))?$/);if(!m)return null;const d=new Date(+m[3],+m[2]-1,+m[1],+(m[4]||9),+(m[5]||0));return isNaN(d.getTime())?null:d};

const demo={clients:[
 {id:'d1',reference_code:'RT-Q-9001',full_name:'عميل تجريبي | Demo client',whatsapp_phone:'+201000000001',deal:'sale',area:'newcairo',sector:'residential',budget_min:3000000,budget_max:4500000,status:'received',next_step:'اتصال أول',next_step_due:new Date(Date.now()+36e5).toISOString(),property_id:'u1',assigned_to:'x',responsible_id:'x'},
 {id:'d2',reference_code:'RT-Q-9002',full_name:'عميلة تجريبية | Demo client',whatsapp_phone:'+201000000002',deal:'rent',area:'zayed',sector:'residential',budget_min:15000,budget_max:20000,status:'viewing',next_step:'معاينة',next_step_due:new Date(Date.now()+864e5).toISOString(),property_id:'u2',assigned_to:'y',responsible_id:'y'}],
 units:[{id:'u1',code:'RT-901'},{id:'u2',code:'RT-902'}],names:{}};

let SESSION=null, ROLE=null, NAME=null, LIVE=false, C=[], UNITS={}, NAMES={}, F={noReply:false,state:''}, NOTICE='', CAPS=new Set();
// «تمت الصفقة» is the admin's move: it is the row the commission hangs on.
const statesFor=()=>STATES.filter(s=>(s!=='won'||CAPS.has('client.win'))&&(s!=='closing_requested'||CAPS.has('client.request_close')));
const out=document.getElementById('out');
const banner=()=>LIVE?'':`<p class="notice">${icon('info')}<span>بيانات تجريبية · مفيش تسجيل دخول<small>Demo data, not signed in</small></span></p>`;
const codeOf=id=>UNITS[id]||'—';
const nameOf=id=>id?(NAMES[id]||'—'):'—';
// a value written "عربي | English" is set as two lines: Arabic first, English under it
const bi=v=>{const t=String(v??'—'),i=t.indexOf(' | ');return i<0?esc(t):`${esc(t.slice(0,i))}<small>${esc(t.slice(i+3))}</small>`};
const field=(ar,en,v,ltr,wide)=>`<div${wide?' class="wide"':''}><dt>${ar}<small>${en}</small></dt><dd${ltr?' class="ltr"':''}>${bi(v)}</dd></div>`;

function shown(){
  return C.filter(c=>(!F.noReply||c.status==='received')&&(!F.state||c.status===F.state));
}

function rowHtml(c){
  const bits=[];
  bits.push(`<span>${icon('unit','i-sm')}${esc(codeOf(c.property_id))}</span>`);
  bits.push(`<span>${icon('area','i-sm')}${esc(AREA[c.area]||c.area)}</span>`);
  bits.push(`<span>${icon('money','i-sm')}<span>${esc(money(c.budget_min)+' – '+money(c.budget_max))}</span></span>`);
  if(c.next_step) bits.push(`<span>${icon('pen','i-sm')}${esc(c.next_step)}</span>`);
  if(c.next_step_due) bits.push(`<span>${icon('clock','i-sm')}<span class="ltr">${esc(when(c.next_step_due))}</span></span>`);
  return `<a class="card" href="#${esc(c.reference_code)}">
    <div class="card-top wrap"><b class="name">${esc(c.full_name)}</b>${chip(c.status)}</div>
    <p class="meta"><span class="ltr">${esc(c.reference_code)}</span><span>${icon('phone','i-sm')}<span class="ltr">${esc(c.whatsapp_phone||'مخفي | Hidden')}</span></span></p>
    <p class="meta">${bits.join('')}</p>
    <div class="card-foot"><span>${icon('user','i-sm')}${esc(nameOf(c.responsible_id||c.assigned_to))}</span><span class="go">${icon('chevL')}</span></div>
  </a>`;
}

function listView(){
  const rows=shown();
  const body=rows.length?`<div class="rows">${rows.map(rowHtml).join('')}</div>`
    :(C.length
      ? emptyState({glyph:'search',title:'مفيش عملاء مطابقين للفلتر ده',en:'Nothing matches this filter',
          note:'شيل شرط أو غيّر الحالة.',noteEn:'Drop a condition or change the state.'})
      : emptyState({glyph:'clients',title:'مفيش عملاء لسه',en:'No clients yet',
          note:'أول عميل يتسجّل هيتفتح هنا بخطوته الجاية.',noteEn:'The first client you register opens here with its next step.'}));
  return `<section class="sec"><div class="sec-head"><h2>العملاء<span class="count">${rows.length}</span><small>Clients, ${C.length} in total</small></h2></div>${body}</section>`;
}

function detail(c){
  const canEdit=LIVE&&CAPS.has('client.edit_assigned');
  const due=c.next_step_due?new Date(c.next_step_due).toLocaleString('en-GB',{timeZone:'Africa/Cairo',dateStyle:'short',timeStyle:'short'}).replace(',',''):'';
  return `<a class="back" href="#">${icon('chev')}رجوع | Back</a>
  ${banner()}
  <div class="rec"><h1>${esc(c.full_name)}<small>${esc(c.reference_code)}</small></h1>
  <p class="when">${esc(CS[c.status]||c.status)} · ${esc(when(c.updated_at||c.created_at))}</p></div>
  <dl class="fields">
    ${field('واتساب','WhatsApp',c.whatsapp_phone||'مخفي | Hidden',true)}
    ${field('شراء ولا إيجار','Buy or rent',DEAL[c.deal]||c.deal)}
    ${field('المنطقة','Area',AREA[c.area]||c.area)}
    ${field('الميزانية','Budget',(money(c.budget_min)+' – '+money(c.budget_max)),true)}
    ${field('الوحدة المطلوبة','Unit asked about',codeOf(c.property_id),true)}
    ${field('المسؤول','Responsible',nameOf(c.responsible_id||c.assigned_to))}
    ${field('الخطوة الجاية','Next step',c.next_step)}
    ${field('ميعاد الخطوة','Next step due',when(c.next_step_due),true)}
  </dl>
  ${canEdit?`<section class="sec"><div class="sec-head"><h2>تعديل المتابعة<small>Change the follow-up</small></h2></div>
  <form id="f">
    <label>الحالة<small>State</small><select name="status">${statesFor().map(s=>`<option value="${s}"${s===c.status?' selected':''}>${CS[s]}</option>`).join('')}</select></label>
    <label>الخطوة الجاية<small>Next step</small><input name="next_step" maxlength="120" value="${esc(c.next_step||'')}" placeholder="اتصال، معاينة، تفاوض…"></label>
    <label>الميعاد<small>Due date · dd/mm/yyyy hh:mm</small><input name="next_step_due" inputmode="numeric" value="${esc(due)}" placeholder="27/12/2026 18:00"></label>
    <label>سبب الإغلاق<small>Close reason · required when the state is «مغلق»</small><input name="close_reason" maxlength="200" value="${esc(c.close_reason||'')}" placeholder="ليه العميل اتقفل"></label>
    <button class="btn btn-gold save" type="submit">احفظ<small>Save</small></button>
    <p class="msg" id="msg" role="status"></p>
  </form></section>`:`<p class="hint">${LIVE?'مش من حق دورك تعدّل العميل ده | Your role cannot edit this client':'مفيش تسجيل دخول، مفيش حفظ | Not signed in, nothing is saved'}</p>`}`;
}

function paint(){
  document.getElementById('who').textContent=LIVE?(NAME||'')+(ROLE?' · '+ROLE:''):'';
  if(NOTICE){ out.innerHTML=NOTICE; return; }
  const [code]=location.hash.slice(1).split('/');
  document.querySelector('main').classList.toggle('is-detail',!!code);
  if(!code){
    out.innerHTML=banner()+`<div class="toolbar">
      <button type="button" class="btn" id="nr" aria-pressed="${F.noReply}">${icon('filter')}<span>عملاء بدون رد<small>No reply yet</small></span></button>
      <label><small>الحالة | State</small><select id="st"><option value="">كل الحالات | All states</option>${statesFor().map(s=>`<option value="${s}"${F.state===s?' selected':''}>${CS[s]}</option>`).join('')}</select></label>
    </div>`+listView();
    document.getElementById('nr').onclick=()=>{F.noReply=!F.noReply;paint()};
    document.getElementById('st').onchange=e=>{F.state=e.target.value;paint()};
    scrollTo(0,0); return;
  }
  const c=C.find(x=>x.reference_code===code);
  if(!c){ out.innerHTML=`<a class="back" href="#">${icon('chev')}رجوع | Back</a><p class="hint">العميل مش موجود أو مش متاح لدورك | Not found or not allowed for your role</p>`; return; }
  out.innerHTML=detail(c);
  const f=document.getElementById('f');
  if(f) f.onsubmit=e=>{e.preventDefault();save(c,f)};
  scrollTo(0,0);
}

function say(text,good){const el=document.getElementById('msg');if(el){el.className='msg'+(good?' ok':'');el.textContent=text}}

async function save(c,f){
  const btn=f.querySelector('.save'), msg=f.querySelector('.msg');
  const r=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,String(v).trim()]));
  let due=null;
  if(r.next_step_due){ due=ddmm(r.next_step_due); if(!due){ msg.className='msg'; msg.textContent='الميعاد لازم يبقى يوم/شهر/سنة · Use dd/mm/yyyy hh:mm'; return; } }
  if(r.status==='closed'&&(r.close_reason||'').trim().length<3){ msg.className='msg'; msg.textContent='الإغلاق محتاج سبب مكتوب | Closing needs a written reason'; return; }
  btn.disabled=true;
  try{
    const patch={status:r.status, next_step:r.next_step||null, next_step_due:due?due.toISOString():null,
                 close_reason:(r.close_reason||'').trim()||null, updated_by:SESSION.user.id};
    const {error}=await sb.from('search_requests').update(patch).eq('id',c.id);
    if(error) throw error;
    const {data:back,error:e2}=await sb.from('v_clients').select(COLS).eq('id',c.id).maybeSingle();
    if(e2) throw e2;
    const sameDue=(a,b)=>(a?new Date(a).getTime():null)===(b?new Date(b).getTime():null);
    if(!back||back.status!==patch.status||(back.next_step||null)!==patch.next_step||!sameDue(back.next_step_due,patch.next_step_due)
       ||((back.close_reason||null)!==patch.close_reason)){
      msg.className='msg'; msg.textContent='القاعدة ما غيّرتش الصف · The database did not change the row (row-level security)'; btn.disabled=false; return;
    }
    C=C.map(x=>x.id===back.id?back:x); f.reset();
    await load();
    const el=document.createElement('p'); el.className='msg ok'; el.textContent='اتحفظ · Saved'; document.querySelector('#out').prepend(el);
  }catch(err){ msg.className='msg'; msg.textContent='متحفظش | Not saved: '+(err.message||err); btn.disabled=false; }
}

async function load(){
  const {data,error}=await sb.from('v_clients').select(COLS).order('created_at',{ascending:false});
  if(error){ NOTICE=''; out.innerHTML=banner()+`<p class="msg">متحمّلتش | Could not load: ${esc(error.message)}</p>`; return; }
  C=data||[];
  const {data:units}=await sb.from('properties').select('id,code');
  UNITS=Object.fromEntries((units||[]).map(u=>[u.id,u.code]));
  // the team directory (names only) is readable by every staff role; before the
  // migration lands the view is missing and the old paths take over
  const {data:people,error:e3}=await sb.from('staff_directory').select('id,full_name');
  if(!e3&&people&&people.length){ NAMES=Object.fromEntries(people.map(p=>[p.id,p.full_name])); }
  else if(ROLE==='platform_owner'||ROLE==='admin'){
    const {data:pp}=await sb.from('profiles').select('id,full_name');
    NAMES=Object.fromEntries((pp||[]).map(p=>[p.id,p.full_name]));
  } else if(SESSION){ NAMES={[SESSION.user.id]:NAME}; }
  paint();
}

async function boot(){
  const {data}=await sb.auth.getSession();
  SESSION=data.session||null;
  if(!SESSION){ LIVE=false; C=demo.clients; UNITS=Object.fromEntries(demo.units.map(u=>[u.id,u.code])); NAMES={x:'سيلز تجريبي | Demo sales'}; hydrate(); paint(); return; }
  LIVE=true;
  const {data:prof,error}=await sb.from('profiles').select('full_name, app_role').eq('id',SESSION.user.id).maybeSingle();
  if(error){ out.innerHTML=`<p class="msg">متحمّلتش | Could not load the profile: ${esc(error.message)}</p>`; return; }
  ROLE=prof?.app_role||null; NAME=prof?.full_name||SESSION.user.email;
  CAPS=await loadCaps(sb,ROLE);
  await load();
}

onhashchange=paint;
hydrate();
boot().catch(e=>{ out.innerHTML=`<p class="msg">متحمّلتش: ${esc(e.message||e)} · Could not load, refresh</p>` });
