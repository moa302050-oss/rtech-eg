import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const SB_URL = 'https://zatusueldzfqyhtvhazp.supabase.co';
const SB_KEY = 'sb_publishable_GA3EjM0yzlvmWVfIrtO8iA__baB5Dop';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
import { loadCaps } from '../console/capabilities.js';

const VCOLS='id,scheduled_at,companion,result,search_request_id,property_id,created_at';
const RESULT={'لسه':'لسه | Pending','حضر':'حضر | Attended','مجاش':'مجاش | No-show','اتأجلت':'اتأجلت | Postponed','اتلغت':'اتلغت | Cancelled'};
const RESULT_OPTS=['لسه','حضر','مجاش','اتأجلت','اتلغت'];

const esc=s=>String(s??'—').replace(/[<>&"]/g,c=>'&#'+c.charCodeAt()+';');
const when=d=>d?new Date(d).toLocaleString('en-GB',{timeZone:'Africa/Cairo',dateStyle:'short',timeStyle:'short'}):'—';
const time=d=>d?new Date(d).toLocaleString('en-GB',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit',hour12:false}):'—';
const ddmm=s=>{const m=String(s||'').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[\s,]+(\d{1,2}):(\d{2}))?$/);if(!m)return null;const d=new Date(+m[3],+m[2]-1,+m[1],+(m[4]||9),+(m[5]||0));return isNaN(d.getTime())?null:d};
const tzOffsetMin=(date,tz)=>{const dtf=new Intl.DateTimeFormat('en-US',{timeZone:tz,hour12:false,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});const p=Object.fromEntries(dtf.formatToParts(date).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));return (Date.UTC(+p.year,+p.month-1,+p.day,(+p.hour)%24,+p.minute,+p.second)-date.getTime())/60000};
const cairoMidnight=off=>{const now=new Date(),o=tzOffsetMin(now,'Africa/Cairo'),l=new Date(now.getTime()+o*60000);l.setUTCHours(0,0,0,0);l.setUTCDate(l.getUTCDate()+off);return new Date(l.getTime()-o*60000)};
const cairoDay=d=>new Date(d).toLocaleDateString('en-GB',{timeZone:'Africa/Cairo'});

const demo={viewings:[
 {id:'v1',scheduled_at:new Date(Date.now()+36e5).toISOString(),companion:'كريم — سيلز',result:'لسه',search_request_id:'c1',property_id:'u1'},
 {id:'v2',scheduled_at:new Date(Date.now()+864e5+72e5).toISOString(),companion:'منى — سيلز',result:'لسه',search_request_id:'c2',property_id:'u2'}],
 clients:[{id:'c1',reference_code:'RT-Q-9001',full_name:'عميل تجريبي | Demo client'},{id:'c2',reference_code:'RT-Q-9002',full_name:'عميلة تجريبية | Demo client'}],
 units:[{id:'u1',code:'RT-901'},{id:'u2',code:'RT-902'}]};

let SESSION=null, ROLE=null, NAME=null, LIVE=false, V=[], CLIENTS=[], UNITS={}, ARMED=new Set(), NOTICE='', CAPS=new Set();
const out=document.getElementById('out');
const banner=()=>LIVE?'':'<small>بيانات تجريبية · مفيش تسجيل دخول | Demo data, not signed in</small>';
const codeOf=id=>UNITS[id]||'—';
const clientOf=id=>CLIENTS.find(c=>c.id===id)||null;
const canWrite=()=>LIVE&&CAPS.has('viewing.write_assigned');
const canDelete=()=>LIVE&&CAPS.has('viewing.delete');

function groups(){
  const g={};
  for(const v of V){ const k=cairoDay(v.scheduled_at); (g[k]=g[k]||[]).push(v); }
  return Object.entries(g).sort((a,b)=>a[1][0].scheduled_at<b[1][0].scheduled_at?-1:1);
}

function rowHtml(v){
  const c=clientOf(v.search_request_id);
  const clientName=ROLE==='unit_owner'?'مخفي | Hidden':(c?c.full_name+' · '+c.reference_code:'—');
  const armed=ARMED.has(v.id);
  return `<div class="card">
    <div class="top"><b>${esc(codeOf(v.property_id))}</b><span class="time">${esc(when(v.scheduled_at))}</span></div>
    <div class="meta"><span>${esc(clientName)}</span><span>${esc(time(v.scheduled_at))}</span><span>المرافق: ${esc(v.companion)}</span><span>النتيجة: ${esc(RESULT[v.result]||v.result||'—')}</span></div>
    ${canWrite()?`<div class="acts">
      ${(canDelete()&&new Date(v.scheduled_at)>new Date())
        ? (armed?`<button class="yes" data-del="${esc(v.id)}">أكيد، امسح<small>Confirm delete</small></button><button class="no" data-cancel="${esc(v.id)}">تراجع<small>Keep it</small></button>`
                 :`<button data-arm="${esc(v.id)}">امسح<small>Delete</small></button>`)
        : (v.result!=='اتلغت'?`<button class="no" data-cancelview="${esc(v.id)}">ألغِ المعاينة<small>Cancel the viewing</small></button>`:'')}
    </div>`:''}
  </div>`;
}

function listView(){
  const gs=groups();
  if(!gs.length) return `<p class="hint">مفيش معاينات من النهاردة لسبع أيام قدام.<small>No viewings from today to seven days ahead.</small></p>`;
  const today=cairoDay(new Date());
  return gs.map(([day,rows])=>`<h2>${day===today?'النهاردة · '+day:day} (${rows.length})<small>${day===today?'Today':'Viewing day'}</small></h2>${rows.map(rowHtml).join('')}`).join('');
}

function formHtml(){
  if(!canWrite()) return LIVE?'<p class="hint">مش من حق دورك يحدد معاينة | Your role cannot schedule a viewing</p>':'<p class="hint">مفيش تسجيل دخول، مفيش حفظ | Not signed in, nothing is saved</p>';
  const unitOpts=Object.entries(UNITS).map(([id,code])=>`<option value="${esc(id)}">${esc(code)}</option>`).join('');
  const clientOpts=CLIENTS.map(c=>`<option value="${esc(c.id)}">${esc(c.reference_code)} · ${esc(c.full_name)}</option>`).join('');
  return `<h2>معاينة جديدة<small>Schedule a viewing</small></h2>
  <form id="f">
    <label>الوحدة<small>Unit</small><select name="property_id" required><option value="">اختار | Choose</option>${unitOpts}</select></label>
    <label>العميل<small>Client</small><select name="search_request_id" required><option value="">اختار | Choose</option>${clientOpts}</select></label>
    <label>الميعاد<small>Date and time · dd/mm/yyyy hh:mm</small><input name="scheduled_at" inputmode="numeric" required placeholder="28/12/2026 17:30"></label>
    <label>المرافق<small>Companion</small><input name="companion" maxlength="80" value="${esc(NAME||'')}"></label>
    <label>النتيجة<small>Result</small><select name="result">${RESULT_OPTS.map(r=>`<option value="${r}">${RESULT[r]}</option>`).join('')}</select></label>
    <button class="save" type="submit">احفظ المعاينة<small>Save the viewing</small></button>
    <p class="msg" id="msg" role="status"></p>
  </form>`;
}

function paint(){
  document.getElementById('who').textContent=LIVE?(NAME||'')+(ROLE?' · '+ROLE:''):'';
  if(NOTICE){ out.innerHTML=NOTICE; return; }
  out.innerHTML=banner()+`<h2>من النهاردة لسبع أيام (${V.length})<small>Today and the next seven days</small></h2>`+listView()+formHtml();
  out.querySelectorAll('[data-arm]').forEach(b=>b.onclick=()=>{ARMED.add(b.dataset.arm);paint()});
  out.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>{ARMED.delete(b.dataset.cancel);paint()});
  out.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>del(b.dataset.del));
  out.querySelectorAll('[data-cancelview]').forEach(b=>b.onclick=()=>cancelView(b.dataset.cancelview));
  const f=document.getElementById('f');
  if(f) f.onsubmit=e=>{e.preventDefault();create(f)};
  scrollTo(0,0);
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
    ARMED.delete(id); await load();
    const el=document.createElement('p'); el.className='msg ok'; el.textContent='اتمسحت · Deleted';
    out.prepend(el);
  }catch(err){ NOTICE=''; out.innerHTML=`<p class="msg">متمسحتش | Not deleted: ${esc(err.message||err)}</p><div class="bar"><a href="viewings.html">رجوع | Back</a></div>`; }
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
  const from=cairoMidnight(0), to=cairoMidnight(8);
  const {data,error}=await sb.from('viewings').select(VCOLS).gte('scheduled_at',from.toISOString()).lt('scheduled_at',to.toISOString()).order('scheduled_at',{ascending:true});
  if(error){ NOTICE=''; out.innerHTML=banner()+`<p class="msg">متحمّلتش | Could not load: ${esc(error.message)}</p>`; return; }
  V=data||[];
  const {data:cl,error:e2}=await sb.from('v_clients').select('id,reference_code,full_name').order('created_at',{ascending:false});
  if(e2){ NOTICE=''; out.innerHTML=banner()+`<p class="msg">متحمّلش العملاء | Could not load the clients: ${esc(e2.message)}</p>`; return; }
  CLIENTS=cl||[];
  const {data:units}=await sb.from('properties').select('id,code').order('code');
  UNITS=Object.fromEntries((units||[]).map(u=>[u.id,u.code]));
  NOTICE=''; paint();
}

async function boot(){
  const {data}=await sb.auth.getSession();
  SESSION=data.session||null;
  if(!SESSION){
    LIVE=false; V=demo.viewings; CLIENTS=demo.clients; UNITS=Object.fromEntries(demo.units.map(u=>[u.id,u.code])); paint(); return;
  }
  LIVE=true;
  const {data:prof,error}=await sb.from('profiles').select('full_name, app_role').eq('id',SESSION.user.id).maybeSingle();
  if(error){ out.innerHTML=`<p class="msg">متحمّلتش | Could not load the profile: ${esc(error.message)}</p>`; return; }
  ROLE=prof?.app_role||null; NAME=prof?.full_name||SESSION.user.email;
  CAPS=await loadCaps(sb,ROLE);
  await load();
}

boot().catch(e=>{ out.innerHTML=`<p class="msg">متحمّلتش: ${esc(e.message||e)} · Could not load, refresh</p>` });
