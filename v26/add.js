import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
const SB_URL = 'https://zatusueldzfqyhtvhazp.supabase.co';
const SB_KEY = 'sb_publishable_GA3EjM0yzlvmWVfIrtO8iA__baB5Dop';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
import { loadCaps } from '../console/capabilities.js';
import { icon, hydrate } from '../console/icons.js';

const areas=[['newcairo','القاهرة الجديدة | New Cairo'],['capital','العاصمة الإدارية | New Capital'],['mostakbal','المستقبل | Mostakbal'],['zayed','الشيخ زايد | Zayed'],['october','أكتوبر | October'],['shorouk','الشروق | Shorouk'],['obour','العبور | Obour'],['coast','الساحل | North Coast'],['sokhna','السخنة | Sokhna']];
const sectors=[['residential','سكني | Residential'],['commercial','تجاري | Commercial'],['admin','إداري | Office'],['medical','طبي | Medical'],['hotel','فندقي | Hotel'],['coastal','ساحلي | Coastal'],['industrial','صناعي | Industrial'],['land','أرض | Land']];
const deals=[['sale','بيع | Sale'],['rent','إيجار | Rent']];
const lab=(ar,en,ctl)=>`<label>${ar}<small>${en}</small>${ctl}</label>`;
const inp=(n,ar,en,a='required')=>lab(ar,en,`<input name="${n}" ${a}>`);
const sel=(n,ar,en,o)=>lab(ar,en,`<select name="${n}" required><option value="">اختار | Choose</option>${o.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select>`);
const follow=(states,staff)=>`<h2 class="form-head">المتابعة<small>Follow-up</small></h2>`+sel('status','الحالة','State',states)+sel('responsible_id','المسؤول','Responsible',staff)+inp('next_step','الخطوة الجاية','Next step','required maxlength="120"')+
  lab('الميعاد','Due date',`<input name="next_step_due" placeholder="26/12/2026 18:00" inputmode="numeric" required><span class="hint">يوم/شهر/سنة والساعة · dd/mm/yyyy hh:mm</span>`);
const end=(ar,en,id)=>`<button class="btn btn-gold save" type="submit">${icon('check')}<span>${ar}<small>${en}</small></span></button><p id="msg-${id}" class="msg" role="status"></p>`;
const F={unit:document.getElementById('unit'),client:document.getElementById('client')};

let SESSION=null, ROLE=null, CAPS=new Set(), STAFF=[['','من غير | None']];
const { data:sd } = await sb.auth.getSession();
SESSION = sd.session;
if(SESSION){
  const { data:prof } = await sb.from('profiles').select('full_name, app_role').eq('id', SESSION.user.id).maybeSingle();
  ROLE = prof?.app_role || null;
  CAPS = await loadCaps(sb, ROLE);
  if(CAPS.has('staff.manage')||ROLE==='platform_owner'||ROLE==='admin'){
    const { data:people } = await sb.from('profiles').select('id, full_name, app_role').in('app_role',['platform_owner','admin','sales']).eq('active',true);
    STAFF=[['','من غير | None'],...(people||[]).map(p=>[p.id,(p.full_name||'—')+' · '+({platform_owner:'مالك',admin:'أدمن',sales:'سيلز'}[p.app_role]||p.app_role)])];
  } else {
    STAFF=[['','من غير | None'],[SESSION.user.id,(prof?.full_name||SESSION.user.email)+' · أنا']];
  }
}
document.getElementById('banner').innerHTML = SESSION
  ? `<span>محفوظ على القاعدة<small>Saving to the database</small></span>`
  : `<span>مفيش تسجيل دخول، مفيش حفظ · <a href="../v25/app.html">ادخل | Sign in</a><small>Not signed in, nothing is saved</small></span>`;

const canUnit = !SESSION || CAPS.has('unit.create');
const canClient = !SESSION || CAPS.has('client.assign');
const unitStates = CAPS.has('unit.approve') ? [['draft','مسودة | Draft'],['review','قيد المراجعة | In review']] : [['draft','مسودة | Draft']];
F.unit.innerHTML=canUnit?(sel('deal','بيع ولا إيجار','Deal',deals)+sel('area','المنطقة','Area',areas)+sel('sector','القطاع','Sector',sectors)+inp('unit_type','نوع الوحدة','Unit type')+inp('size_m2','المساحة م²','Size m²','type="number" min="1" step="0.01" required')+inp('price','السعر (الإيجار بالشهر)','Price (rent is monthly)','type="number" min="1" required')+inp('district','الحي','District','')+follow(unitStates,STAFF)+end('احفظ الوحدة','Save unit','unit'))
  :'<p class="hint">مش من حق دورك يضيف وحدة | Your role cannot add a unit</p>';
F.client.innerHTML=canClient?(inp('full_name','الاسم','Name','required minlength="2" maxlength="120"')+inp('whatsapp_phone','واتساب','WhatsApp','type="tel" inputmode="tel" required placeholder="01012345678"')+sel('deal','شراء ولا إيجار','Buy or rent',[['sale','شراء | Buy'],['rent','إيجار | Rent']])+sel('area','المنطقة','Area',areas)+inp('budget_max','أقصى ميزانية','Max budget','type="number" min="0"')+sel('source','المصدر','Source',[['whatsapp','واتساب | WhatsApp'],['facebook','فيسبوك | Facebook'],['call','مكالمة | Call'],['referral','ترشيح | Referral']])+lab('الوحدة المطلوبة','Unit asked about',`<select name="property_id"><option value="">من غير | None</option></select>`)+follow([['received','جديد | New'],['contacting','تم التواصل | Contacted']],STAFF)+end('احفظ العميل','Save client','client'))
  :'<p class="hint">مش من حق دورك يسجّل عميل. الأدمن هو اللي بيسجّل ويوزّع | Only the admin registers and distributes a client</p>';

// the price label follows the deal: sale = asking price, rent = monthly figure.
// Wired once here so the ?from= prefill and a manual change agree.
const priceField = F.unit.elements.price;
const priceLabel = priceField ? priceField.closest('label') : null;
const syncPriceLabel = () => {
  if(!priceLabel || !F.unit.elements.deal) return;
  const rent = F.unit.elements.deal.value === 'rent';
  priceLabel.childNodes[0].nodeValue = rent ? 'السعر (الإيجار بالشهر)' : 'السعر المطلوب للبيع';
  const small = priceLabel.querySelector('small');
  if(small) small.textContent = rent ? 'Price (rent is monthly)' : 'Asking price, EGP';
};
if(F.unit.elements.deal){
  F.unit.elements.deal.addEventListener('change', syncPriceLabel);
  syncPriceLabel();
}

// a request picked from the review queue comes in as ?from=<tracking code>: the
// deal and the asking price the owner already declared are filled in for the
// staff member, who can still change either one before saving
(async()=>{
  const from = new URLSearchParams(location.search).get('from');
  if(!from || !SESSION || !canUnit) return;
  const { data } = await sb.from('owner_requests').select('tracking_code,deal,price').eq('tracking_code',from).maybeSingle();
  if(!data) return;
  if(data.deal && F.unit.elements.deal) F.unit.elements.deal.value = data.deal;
  if(data.price != null && F.unit.elements.price) F.unit.elements.price.value = data.price;
  syncPriceLabel();
})();

const ddmm = s => {
  const m = String(s||'').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[\s,]+(\d{1,2}):(\d{2}))?$/);
  if(!m) return null;
  const d = new Date(+m[3], +m[2]-1, +m[1], +(m[4]||9), +(m[5]||0));
  return isNaN(d.getTime()) ? null : d;
};

for(const [kind,f] of Object.entries(F)){
  let key=crypto.randomUUID();
  f.onsubmit=async e=>{
    e.preventDefault();
    const msg=f.querySelector('.msg'),btn=f.querySelector('.save');
    const r=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,String(v).trim()||null]));
    const bad=Object.entries(r).some(([k,v])=>!v&&f.elements[k]&&f.elements[k].required);
    if(bad){msg.textContent='كمّل الخانات المطلوبة | Fill the required fields';return}
    const due=ddmm(r.next_step_due);
    if(!due){msg.textContent='الميعاد لازم يبقى يوم/شهر/سنة · Use dd/mm/yyyy';return}
    r.next_step_due=due.toISOString();
    if(kind==='unit'){ r.price_period=r.deal==='rent'?'monthly':'total'; r.source=ROLE==='unit_owner'?'owner':'market'; }
    else{
      const p=r.whatsapp_phone.replace(/[\s-]/g,'').replace(/^0/,'+20');
      if(!/^\+[1-9]\d{7,14}$/.test(p)){msg.textContent='رقم الواتساب مش صحيح | Check the number';return}
      r.whatsapp_phone=p; r.idempotency_key=key;
      if(!r.property_id) delete r.property_id;
      if(r.responsible_id){ r.assigned_to=r.responsible_id; r.distributed_at=new Date().toISOString(); }
    }
    if(!SESSION){msg.textContent='مفيش تسجيل دخول، مفيش حفظ | Not signed in, nothing saved';return}
    btn.disabled=true;
    try{
      if(kind==='unit'){
        const { data, error } = await sb.from('properties').insert(r).select('code').single();
        if(error) throw error;
        msg.textContent='اتحفظ · '+data.code+' | Saved';
        location.href='today.html#unit/'+encodeURIComponent(data.code);
        return;
      }
      const { error } = await sb.from('search_requests').insert(r);
      if(error) throw error;
      f.reset(); key=crypto.randomUUID(); msg.textContent='اتحفظ | Saved';
    }catch(err){ msg.textContent='متحفظش | Not saved: '+(err.message||err); }
    btn.disabled=false;
  };
}

// the client's unit list, from the database when signed in
(async()=>{
  const { data } = SESSION ? await sb.from('properties').select('id,code').order('code') : { data:[] };
  for(const u of data||[]) F.client.elements.property_id.add(new Option(u.code,u.id));
})();

document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>document.querySelectorAll('nav button').forEach(x=>{x.setAttribute('aria-pressed',x===b);F[x.dataset.t].hidden=x!==b}));

hydrate();
