/* R-TECH v10 — page behaviour. No build step, no library. */
(function(){
"use strict";
var d=document, W=window;
var AREAS=[
  ["capital","العاصمة الإدارية","New Capital"],["mostakbal","مستقبل سيتي","Mostakbal City"],
  ["newcairo","القاهرة الجديدة","New Cairo"],["zayed","الشيخ زايد","Sheikh Zayed"],
  ["october","6 أكتوبر","6th of October"],["coast","الساحل الشمالي","North Coast"],
  ["sokhna","العين السخنة","Ain Sokhna"],["obour","العبور","Obour"],["shorouk","الشروق","Shorouk"]
];
var SECTORS=[
  ["residential","سكني","Residential"],["commercial","تجاري","Commercial"],["admin","إداري","Administrative"],
  ["medical","طبي","Medical"],["hotel","فندقي","Hotel"],["coastal","ساحلي","Coastal"],
  ["industrial","صناعي ومخازن","Industrial"],["land","أراضي","Land"]
];
var UNITS=(W.RT_UNITS||[]);
var WA="https://wa.me/201092694195";
var DATA_LABEL="بيانات السوق · 15 ديسمبر 2026";
var POLICY_V="v10-2026-12";

function wa(t){return WA+"?text="+encodeURIComponent(t);}
function area(k){for(var i=0;i<AREAS.length;i++)if(AREAS[i][0]===k)return AREAS[i];return null;}
function sector(k){for(var i=0;i<SECTORS.length;i++)if(SECTORS[i][0]===k)return SECTORS[i];return null;}
function areaName(k){var a=area(k);return a?a[1]:k;}
function n(x){return Number(x).toLocaleString("en-US");}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function pm2(u){return u.size?Math.round(u.price/u.size):0;}
function seasonal(u){return u.deal==="rent"&&(u.area==="coast"||u.area==="sokhna");}
function money(u){return n(u.price)+" ج.م"+(u.deal==="rent"?" / شهر":"")+(seasonal(u)?" · موسمي":"");}
function typeOf(u){return u.typeAr||sector(u.sector)[1];}
function place(u){return u.compound||u.district||"";}
function unitById(c){for(var i=0;i<UNITS.length;i++)if(UNITS[i].code===c)return UNITS[i];return null;}
function bedTxt(k){k=+k;if(!k)return"—";return k===1?"غرفة":k===2?"غرفتين":k+" غرف";}
function bathTxt(k){k=+k;if(!k)return"";return k===1?"حمام":k===2?"حمامين":k+" حمام";}
function qs(k){var m=new RegExp("[?&]"+k+"=([^&]*)").exec(location.search);return m?decodeURIComponent(m[1]):"";}

var I={
  heart:'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-9.2A4 4 0 0 1 12 8a4 4 0 0 1 7 2.8C19 15.6 12 20 12 20Z"/></svg>',
  bed:'<svg viewBox="0 0 24 24"><path d="M3 18v-5h18v5M3 13V7m0 3h11a4 4 0 0 1 4 4M7 10.5h2"/></svg>',
  bath:'<svg viewBox="0 0 24 24"><path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3ZM7 12V6a2 2 0 0 1 3.4-1.4"/></svg>',
  size:'<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/></svg>',
  pin:'<svg viewBox="0 0 24 24"><path d="M12 21s6-5.3 6-10a6 6 0 1 0-12 0c0 4.7 6 10 6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg>',
  wa:'<svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-12.5 7.4L3.5 20.5l1.6-4.9A8.4 8.4 0 1 1 21 11.5Z"/><path d="M8.8 9.3c.4 2.3 2.6 4.2 4.7 4.6"/></svg>',
  search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>',
  chev:'<svg viewBox="0 0 24 24"><path d="M14 6l-6 6 6 6"/></svg>',
  chevL:'<svg viewBox="0 0 24 24"><path d="M10 6l6 6-6 6"/></svg>',
  cmp:'<svg viewBox="0 0 24 24"><path d="M5 4h6v16H5zM13 4h6v10h-6z"/></svg>',
  share:'<svg viewBox="0 0 24 24"><path d="M12 16V4m0 0L8 8m4-4 4 4M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5"/></svg>',
  flag:'<svg viewBox="0 0 24 24"><path d="M6 21V4m0 0h11l-2 4 2 4H6"/></svg>',
  check:'<svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>',
  x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  filt:'<svg viewBox="0 0 24 24"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
  map:'<svg viewBox="0 0 24 24"><path d="M9 4 4 6v14l5-2 6 2 5-2V4l-5 2-6-2Zm0 0v14m6-12v14"/></svg>',
  list:'<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  home:'<svg viewBox="0 0 24 24"><path d="M4 11l8-6 8 6v9H4v-9Z"/></svg>',
  user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
  bell:'<svg viewBox="0 0 24 24"><path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg>',
  plus:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  arrow:'<svg viewBox="0 0 24 24"><path d="M14 6l-6 6 6 6"/></svg>',
  clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
  info:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8h.01"/></svg>',
  cam:'<svg viewBox="0 0 24 24"><path d="M4 8h3l1.5-2h7L17 8h3v11H4V8Z"/><circle cx="12" cy="13" r="3"/></svg>',
  mic:'<svg viewBox="0 0 24 24"><rect x="9" y="4" width="6" height="10" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v3"/></svg>',
  layer:'<svg viewBox="0 0 24 24"><path d="m12 4 8 4-8 4-8-4 8-4Zm8 8-8 4-8-4m16 4-8 4-8-4"/></svg>',
  bld:'<svg viewBox="0 0 24 24"><path d="M4 20V7l7-3v16M11 20V9l8 3v8M4 20h16M7 9v.01M7 12v.01M7 15v.01M15 14v.01M15 17v.01"/></svg>',
  shop:'<svg viewBox="0 0 24 24"><path d="M4 9h16v10H4V9Zm0 0 2-5h12l2 5M9 19v-5h6v5"/></svg>',
  land:'<svg viewBox="0 0 24 24"><path d="M3 19V8l6 2 6-4 6 3v10H3Zm6-9v9m6-13v13"/></svg>',
  shield:'<svg viewBox="0 0 24 24"><path d="M12 4l7 3v5c0 4-3 7-7 8-4-1-7-4-7-8V7l7-3Z"/></svg>',
  bolt:'<svg viewBox="0 0 24 24"><path d="M13 4 6 13h5l-1 7 7-9h-5l1-7Z"/></svg>'
};

/* ---------- device-side store ---------- */
function ls(k,dflt){try{var v=JSON.parse(localStorage.getItem(k));return v==null?dflt:v;}catch(e){return dflt;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
var S={
  favs:function(){var v=ls("rt_favs_v10",[]);return Array.isArray(v)?v:[];},
  fav:function(code){var f=S.favs(),i=f.indexOf(code);if(i>-1)f.splice(i,1);else f.push(code);lsSet("rt_favs_v10",f);return i<0;},
  cmp:function(){var v=ls("rt_cmp_v10",[]);return Array.isArray(v)?v:[];},
  cmpToggle:function(code){
    var c=S.cmp(),i=c.indexOf(code);
    if(i>-1){c.splice(i,1);lsSet("rt_cmp_v10",c);return false;}
    if(c.length>=4)return "full";
    c.push(code);lsSet("rt_cmp_v10",c);return true;
  },
  seen:function(code){
    var v=ls("rt_seen_v10",[]);
    v=v.filter(function(x){return x!==code;});v.unshift(code);
    lsSet("rt_seen_v10",v.slice(0,24));
  },
  seenList:function(){var v=ls("rt_seen_v10",[]);return Array.isArray(v)?v:[];},
  searches:function(){var v=ls("rt_searches_v10",[]);return Array.isArray(v)?v:[];},
  saveSearch:function(q){
    var v=S.searches(),key=JSON.stringify(q);
    v=v.filter(function(x){return JSON.stringify(x.q)!==key;});
    v.unshift({q:q,at:new Date().toISOString()});
    lsSet("rt_searches_v10",v.slice(0,10));
  },
  consents:function(){var v=ls("rt_consent_v10",[]);return Array.isArray(v)?v:[];},
  consent:function(rec){var v=S.consents();v.unshift(rec);lsSet("rt_consent_v10",v.slice(0,50));},
  draft:function(){return ls("rt_draft_v10",null);},
  saveDraft:function(o){lsSet("rt_draft_v10",o);},
  clearDraft:function(){lsSet("rt_draft_v10",null);}
};

/* ---------- chrome ---------- */
function header(active){
  var links=[["index.html","الرئيسية","home"],["units.html?deal=sale","بيع","sale"],["units.html?deal=rent","إيجار","rent"],
    ["units.html?sector=land","أراضي","land"],["areas.html","المناطق","areas"],["policies.html","المساعدة","help"]];
  var nav=links.map(function(l){
    return '<a href="'+l[0]+'"'+(l[2]===active?' aria-current="page"':'')+'>'+l[1]+'</a>';
  }).join("");
  var nb=S.favs().length;
  return '<div class="wrap">'
    +'<a class="brand" href="index.html" aria-label="ريتيك"><span class="mk">ر</span><span><b>ريتيك</b><span class="en">R-TECH</span></span></a>'
    +'<nav class="nav" aria-label="التنقل">'+nav+'</nav>'
    +'<div class="act">'
    +'<a class="ic" href="saved.html" aria-label="المحفوظات" title="المحفوظات">'+I.heart+'</a>'
    +'<a class="ic" href="units.html" aria-label="بحث">'+I.search+'</a>'
    +'<a class="btn sm" href="add.html">أضف عقارك</a>'
    +'<button class="ic mnavbtn" type="button" data-menu aria-label="القائمة">'+I.list+'</button>'
    +'</div></div>';
}
function tabbar(active){
  var items=[["index.html","الرئيسية","home",I.home],["units.html","بحث","units",I.search],
    ["saved.html","محفوظات","saved",I.heart],["dashboard.html","حسابي","dash",I.user]];
  return items.map(function(it){
    return '<a href="'+it[0]+'"'+(it[2]===active?' aria-current="page"':'')+'>'+it[3]+'<span>'+it[1]+'</span></a>';
  }).join("");
}
function footer(){
  return '<div class="wrap"><div class="cols">'
    +'<div><a class="brand" href="index.html"><span class="mk">ر</span><span><b>ريتيك</b><span class="en">R-TECH</span></span></a>'
    +'<p>بيع وإيجار وحدات استلام فوري، من المالك مباشرة، في تسع مناطق.</p></div>'
    +'<div><h4>الوحدات</h4><ul><li><a href="units.html?deal=sale">وحدات للبيع</a></li><li><a href="units.html?deal=rent">وحدات للإيجار</a></li>'
    +'<li><a href="areas.html">المناطق</a></li><li><a href="saved.html">المحفوظات</a></li><li><a href="compare.html">المقارنة</a></li></ul></div>'
    +'<div><h4>للمالك</h4><ul><li><a href="add.html">أضف عقارك</a></li><li><a href="dashboard.html">لوحة المالك</a></li>'
    +'<li><a href="verify.html">طريقة الفحص</a></li><li><a href="request.html">انشر طلبك</a></li></ul></div>'
    +'<div><h4>المساعدة</h4><ul><li><a href="policies.html#fees">الرسوم</a></li><li><a href="policies.html#privacy">الخصوصية</a></li>'
    +'<li><a href="policies.html#terms">الشروط</a></li>'
    +'<li><a class="wa" href="'+WA+'" target="_blank" rel="noopener">'+I.wa+'<bdi dir="ltr">+20 109 269 4195</bdi></a></li></ul></div>'
    +'</div><div class="fine"><span class="sample">الوحدات دي من إعلانات السوق، مش عروض من ريتيك.</span>'
    +'<span>R-TECH · 2026 · نسخة تجريبية</span></div></div>';
}
function mount(){
  var page=d.body.getAttribute("data-page")||"";
  var h=d.getElementById("hdr");
  if(h){h.className="hdr";h.innerHTML=header(page);}
  var f=d.getElementById("ftr");
  if(f){f.className="ftr";f.innerHTML=footer();}
  var tb=d.getElementById("tabbar");
  if(tb){tb.className="tabbar";tb.innerHTML=tabbar(page);}
  var mb=d.querySelector("[data-menu]");
  if(mb){
    var m=d.createElement("div");
    m.className="sheet";m.id="mmenu";m.setAttribute("data-open","false");m.setAttribute("role","dialog");
    m.innerHTML='<div class="bd"></div><div class="pn"><div class="pnh"><b>القائمة</b>'
      +'<button class="xbtn" type="button" data-mclose aria-label="إغلاق">'+I.x+'</button></div>'
      +'<div class="pnc"><div class="fgroup"><h4>الوحدات</h4><div class="chips">'
      +'<a class="chip" href="units.html?deal=sale">بيع</a><a class="chip" href="units.html?deal=rent">إيجار</a>'
      +'<a class="chip" href="units.html?sector=land">أراضي</a><a class="chip" href="units.html">كل الوحدات</a></div></div>'
      +'<div class="fgroup"><h4>تصفح</h4><div class="chips">'
      +'<a class="chip" href="areas.html">المناطق</a><a class="chip" href="saved.html">المحفوظات</a>'
      +'<a class="chip" href="compare.html">المقارنة</a></div></div>'
      +'<div class="fgroup"><h4>للمالك</h4><div class="chips">'
      +'<a class="chip" href="add.html">أضف عقارك</a><a class="chip" href="dashboard.html">لوحة المالك</a>'
      +'<a class="chip" href="verify.html">طريقة الفحص</a></div></div>'
      +'<div class="fgroup" style="border:0"><h4>المساعدة</h4><div class="chips">'
      +'<a class="chip" href="policies.html#fees">الرسوم</a><a class="chip" href="policies.html#privacy">الخصوصية</a>'
      +'<a class="chip" href="policies.html">المساعدة</a>'
      +'<a class="chip" href="'+WA+'" target="_blank" rel="noopener">واتساب</a></div></div>'
      +'</div></div>';
    d.body.appendChild(m);
    mb.addEventListener("click",function(){m.setAttribute("data-open","true");});
    m.addEventListener("click",function(e){
      if(e.target.closest("[data-mclose]")||e.target.classList.contains("bd"))m.setAttribute("data-open","false");
    });
  }
}
function toast(msg){
  var t=d.getElementById("toast");
  if(!t){t=d.createElement("div");t.id="toast";t.setAttribute("role","status");d.body.appendChild(t);}
  t.textContent=msg;t.classList.add("on");
  clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove("on");},2300);
}
function reveal(){
  var els=d.querySelectorAll("[data-reveal]");
  if(!("IntersectionObserver" in W)){[].forEach.call(els,function(e){e.classList.add("in");});return;}
  var io=new IntersectionObserver(function(es){
    es.forEach(function(en){if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target);}});
  },{rootMargin:"0px 0px -8% 0px"});
  [].forEach.call(els,function(e){io.observe(e);});
}
W.RT10={I:I,S:S,wa:wa,area:area,areaName:areaName,sector:sector,n:n,esc:esc,pm2:pm2,money:money,
  typeOf:typeOf,place:place,unitById:unitById,bedTxt:bedTxt,bathTxt:bathTxt,toast:toast,qs:qs,
  units:UNITS,areas:AREAS,sectors:SECTORS,DATA_LABEL:DATA_LABEL,POLICY:function(){return POLICY_V;}};

/* ---------- renderers ---------- */
function badge(u){return '<span class="badge '+(u.deal==="sale"?"gold":"out")+'">'+(u.deal==="sale"?"بيع":"إيجار")+'</span>';}
function card(u){
  var a=areaName(u.area);
  return '<article class="card" data-card="'+u.code+'">'
    +'<a class="shot" href="unit.html?id='+u.code+'">'
    +'<img src="'+u.imgs[0]+'" alt="'+esc(typeOf(u)+" "+u.size+" م² في "+a)+'" width="460" height="345" loading="lazy" decoding="async">'
    +badge(u)+'<span class="mkchip">MARKET DATA</span></a>'
    +'<button class="fav" type="button" data-fav="'+u.code+'" aria-pressed="false" aria-label="حفظ الوحدة '+u.code+'">'+I.heart+'</button>'
    +'<div class="body">'
    +'<div class="price"><b>'+money(u)+'</b><span class="pm">'+n(pm2(u))+' ج.م/م²</span></div>'
    +'<h3><a href="unit.html?id='+u.code+'">'+esc(typeOf(u)+" "+u.size+" م² في "+a)+'</a></h3>'
    +'<div class="spec">'+(u.beds?'<i>'+I.bed+bedTxt(u.beds)+'</i>':'')+'<i>'+I.size+u.size+' م²</i>'+(u.baths?'<i>'+I.bath+bathTxt(u.baths)+'</i>':'')+'</div>'
    +'<div class="foot"><span class="code">'+u.code+'</span><span class="dlabel"><i></i><span class="dlf">'+DATA_LABEL+'</span><span class="dls">بيانات السوق</span></span></div>'
    +'</div></article>';
}
function row(u){
  var a=areaName(u.area);
  return '<article class="row" data-row="'+u.code+'">'
    +'<a class="shot" href="unit.html?id='+u.code+'"><img src="'+u.imgs[0]+'" alt="'+esc(typeOf(u)+" "+u.size+" م² في "+a)+'" loading="lazy" decoding="async">'+badge(u)+'</a>'
    +'<div class="in"><div class="top"><span class="code">'+u.code+'</span>'
    +'<div style="display:flex;gap:5px">'
    +'<button class="fav" type="button" data-fav="'+u.code+'" aria-pressed="false" aria-label="حفظ">'+I.heart+'</button>'
    +'<button class="fav" type="button" data-cmp="'+u.code+'" aria-pressed="false" aria-label="مقارنة">'+I.cmp+'</button>'
    +'</div></div>'
    +'<h3><a href="unit.html?id='+u.code+'">'+esc(typeOf(u)+" "+u.size+" م² في "+a)+'</a></h3>'
    +'<div class="meta"><i>'+I.size+u.size+' م²</i>'+(u.beds?'<i>'+I.bed+bedTxt(u.beds)+'</i>':'')
    +(u.baths?'<i>'+I.bath+bathTxt(u.baths)+'</i>':'')+'<i>'+I.pin+esc(place(u)||a)+'</i><i>'+esc(sector(u.sector)[1])+'</i></div>'
    +'<div class="prow"><div class="p"><b>'+money(u)+'</b><span>'+n(pm2(u))+' ج.م/م² · '+u.size+' م²</span></div>'
    +'<div class="acts"><a class="btn sm" href="unit.html?id='+u.code+'">تفاصيل</a></div></div>'
    +'<div class="dlabel"><i></i><span class="dlf">'+DATA_LABEL+'</span><span class="dls">بيانات السوق</span></div>'
    +'</div></article>';
}
function paintFavs(){
  var f=S.favs(),c=S.cmp();
  [].forEach.call(d.querySelectorAll("[data-fav]"),function(b){
    b.setAttribute("aria-pressed",f.indexOf(b.getAttribute("data-fav"))>-1?"true":"false");
  });
  [].forEach.call(d.querySelectorAll("[data-cmp]"),function(b){
    b.setAttribute("aria-pressed",c.indexOf(b.getAttribute("data-cmp"))>-1?"true":"false");
  });
  var tray=d.getElementById("ctray");
  if(tray){
    var cs=d.getElementById("ctrayList"),lbl=d.getElementById("ctrayLbl");
    if(c.length){
      tray.setAttribute("data-open","true");
      if(cs)cs.innerHTML=c.map(function(x){return "<span>"+x+"</span>";}).join("");
      if(lbl)lbl.innerHTML="<b>"+c.length+"</b> مختارة للمقارنة · لحد 4";
    }else{tray.setAttribute("data-open","false");}
  }
}
function bindToggles(){
  d.addEventListener("click",function(e){
    var fav=e.target.closest?e.target.closest("[data-fav]"):null;
    if(fav){
      var on=S.fav(fav.getAttribute("data-fav"));
      paintFavs();
      toast(on?"اتحفظت في المفضلة":"اتشالت من المفضلة");
      return;
    }
    var cmp=e.target.closest?e.target.closest("[data-cmp]"):null;
    if(cmp){
      var r=S.cmpToggle(cmp.getAttribute("data-cmp"));
      if(r==="full"){toast("المقارنة لحد 4 وحدات. شيل واحدة الأول.");return;}
      paintFavs();
      toast(r?"اتضافت للمقارنة":"اتشالت من المقارنة");
    }
  });
}
function tray(){
  return '<div class="ctray" id="ctray" data-open="false"><div class="wrap">'
    +'<span class="lbl" id="ctrayLbl"></span>'
    +'<div class="cs" id="ctrayList"></div>'
    +'<a class="btn sm" href="compare.html">قارن</a>'
    +'</div></div>';
}

/* ---------- map ---------- */
function mapSVG(active,counts){
  var P={coast:[110,80],zayed:[88,160],october:[60,236],obour:[244,132],
    shorouk:[300,168],capital:[268,214],newcairo:[186,214],mostakbal:[280,266],sokhna:[230,300]};
  var L={coast:[0,-21],zayed:[0,-21],october:[0,-21],obour:[0,-21],shorouk:[0,-21],
    capital:[0,-21],newcairo:[0,-21],mostakbal:[0,-21],sokhna:[0,-21]};
  var S={coast:"الساحل",zayed:"زايد",october:"أكتوبر",obour:"العبور",shorouk:"الشروق",
    capital:"العاصمة",newcairo:"الجديدة",mostakbal:"مستقبل",sokhna:"السخنة"};
  var N={coast:"الساحل الشمالي",zayed:"الشيخ زايد",october:"6 أكتوبر",obour:"العبور",
    shorouk:"الشروق",capital:"العاصمة الإدارية",newcairo:"القاهرة الجديدة",
    mostakbal:"مستقبل سيتي",sokhna:"العين السخنة"};
  var pins=AREAS.map(function(a){
    var k=a[0],p=P[k],c=(counts&&counts[k])||0;
    var lp=L[k]||[0,-21], lx=p[0]+lp[0], ly=p[1]+lp[1];
    return '<g class="pin'+(c?"":" zero")+(active===k?" on":"")+'" data-pin="'+k+'">'
      +'<title>'+(N[k]||a[1]||"")+'</title>'
      +'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="13"></circle>'
      +'<text x="'+p[0]+'" y="'+(p[1]+3.6)+'">'+(c||"0")+'</text>'
      +'<text class="plbl" x="'+lx+'" y="'+ly+'" text-anchor="middle">'+(N[k]||(a[1]||""))+'</text>'
      +'<text class="pshort" x="'+lx+'" y="'+ly+'" text-anchor="middle">'+(S[k]||(a[1]||""))+'</text></g>';
  }).join("");
  return '<svg class="mapsvg" viewBox="0 0 360 330" role="img" aria-label="خريطة توضيحية للمناطق التسعة">'
    +'<rect width="360" height="330" fill="#CFE3F1"></rect>'
    +'<path class="land" d="M6 56 C74 36 132 62 196 50 C250 40 300 58 344 46 L344 320 L6 320 Z"></path>'
    +'<path class="water" d="M306 152 L344 128 L344 320 L298 320 Z"></path>'
    +'<g class="blob"><ellipse cx="82" cy="190" rx="50" ry="62"></ellipse><ellipse cx="248" cy="212" rx="72" ry="62"></ellipse>'
    +'<ellipse cx="110" cy="78" rx="56" ry="24"></ellipse></g>'
    +'<g class="nile"><path d="M170 50 C158 100 176 152 158 208 C148 252 156 288 152 320"></path>'
    +'<path d="M170 50 C160 70 146 78 138 84"></path><path d="M170 50 C182 72 196 80 204 86"></path></g>'
    +'<g class="road"><path d="M110 80 L88 160 L60 236"></path>'
    +'<path d="M244 132 L300 168 L268 214"></path><path d="M186 214 L268 214"></path>'
    +'<path d="M186 214 L280 266 L230 300"></path><path d="M186 214 L150 208"></path></g>'
    +pins+'</svg>';
}

/* ---------- home ---------- */
function initHome(){
  var cats=d.getElementById("cats");
  if(cats){
    cats.innerHTML=SECTORS.map(function(s){
      var c=UNITS.filter(function(u){return u.sector===s[0];}).length;
      var ic=(s[0]==="commercial"?I.shop:(s[0]==="land"?I.land:I.bld));
      return '<a class="cat" href="units.html?sector='+s[0]+'"><span class="ci">'+ic+'</span>'
        +'<b>'+s[1]+'</b><span>'+c+' وحدة</span></a>';
    }).join("");
  }
  var latest=d.getElementById("latest");
  if(latest){
    var list=UNITS.slice(0,8);
    latest.innerHTML=list.map(card).join("");
  }
  var feat=d.getElementById("featured");
  if(feat){
    var best={},shown={};
    (d.getElementById("latest")?UNITS.slice(0,8):[]).forEach(function(u){shown[u.code]=1;});
    UNITS.forEach(function(u){
      if(u.deal!=="sale"||shown[u.code])return;
      var k=u.area, v=pm2(u);
      if(!best[k]||v<best[k].v)best[k]={u:u,v:v};
    });
    var picks=Object.keys(best).map(function(k){return best[k].u;}).slice(0,4);
    feat.innerHTML=picks.map(card).join("");
  }
  var amap=d.getElementById("areamap");
  if(amap){
    var counts={};
    UNITS.forEach(function(u){counts[u.area]=(counts[u.area]||0)+1;});
    amap.innerHTML=mapSVG("",counts);
    var al=d.getElementById("arealist");
    if(al){
      al.innerHTML=AREAS.map(function(a){
        var list=UNITS.filter(function(u){return u.area===a[0];});
        var min=list.length?Math.min.apply(null,list.map(function(u){return u.price;})):0;
        return '<a class="maplist-row" href="units.html?area='+a[0]+'" style="display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-block-end:1px dashed var(--line2);font-size:12.5px">'
          +'<span>'+a[1]+'</span><span style="color:var(--mut)">'+list.length+' وحدة'+(min?' · من '+n(min)+' ج.م':'')+'</span></a>';
      }).join("");
    }
  }
}

/* ---------- units / results ---------- */
function initUnits(){
  var st={deal:qs("deal")||"sale",sector:qs("sector")||"all",area:qs("area")||"all",q:qs("q")||"",
    sort:"new",pmin:"",pmax:"",smin:"",smax:"",beds:"",baths:"",furn:""};
  var res=d.getElementById("results"),head=d.getElementById("rhead"),cnt=d.getElementById("rcount");
  var filters=d.getElementById("filters"),sheet=d.getElementById("fsheet"),body=d.getElementById("fsheetBody");

  function counts(){
    var c={};
    UNITS.forEach(function(u){if(u.deal===st.deal&&(st.sector==="all"||u.sector===st.sector)){c[u.area]=(c[u.area]||0)+1;}});
    return c;
  }
  function list(){
    var out=UNITS.filter(function(u){
      if(u.deal!==st.deal)return false;
      if(st.area!=="all"&&u.area!==st.area)return false;
      if(st.sector!=="all"&&u.sector!==st.sector)return false;
      if(st.pmin&&u.price<+st.pmin)return false;
      if(st.pmax&&u.price>+st.pmax)return false;
      if(st.smin&&u.size<+st.smin)return false;
      if(st.smax&&u.size>+st.smax)return false;
      if(st.beds&&(u.beds||0)<+st.beds)return false;
      if(st.baths&&(u.baths||0)<+st.baths)return false;
      if(st.furn==="yes"&&!u.furnished)return false;
      if(st.furn==="no"&&u.furnished)return false;
      if(st.q){
        var hay=(u.code+" "+typeOf(u)+" "+areaName(u.area)+" "+(place(u)||"")).toLowerCase();
        if(hay.indexOf(st.q.toLowerCase())<0)return false;
      }
      return true;
    });
    if(st.sort==="price-asc")out.sort(function(a,b){return a.price-b.price;});
    else if(st.sort==="price-desc")out.sort(function(a,b){return b.price-a.price;});
    else if(st.sort==="size")out.sort(function(a,b){return b.size-a.size;});
    else if(st.sort==="pm2")out.sort(function(a,b){return pm2(a)-pm2(b);});
    return out;
  }
  function paintMapPanel(l){
    var wraps=d.querySelectorAll("[data-mapwrap]");
    if(!wraps.length)return;
    var byArea={};
    l.forEach(function(u){byArea[u.area]=(byArea[u.area]||0)+1;});
    var mlHtml=AREAS.map(function(a){
      var c=byArea[a[0]]||0;
      return '<button type="button" data-maplist="'+a[0]+'" aria-pressed="'+(st.area===a[0])+'">'
        +'<span>'+a[1]+'</span><b>'+(c?c+" وحدة":"مفيش")+'</b></button>';
    }).join("");
    [].forEach.call(wraps,function(w){
      w.innerHTML=mapSVG(st.area,byArea);
      var ml=w.parentNode.querySelector(".maplist");
      if(ml)ml.innerHTML=mlHtml;
    });
  }
  function paintFilters(){
    var el=d.getElementById("activeFilters");
    if(!el)return;
    var bits=[];
    if(st.area!=="all")bits.push(["area",areaName(st.area)]);
    if(st.sector!=="all")bits.push(["sector",sector(st.sector)[1]]);
    if(st.pmin||st.pmax)bits.push(["price","سعر "+(st.pmin?n(st.pmin):"0")+"–"+(st.pmax?n(st.pmax):"∞")]);
    if(st.smin||st.smax)bits.push(["size","مساحة "+(st.smin||"0")+"–"+(st.smax||"∞")+" م²"]);
    if(st.beds)bits.push(["beds","+ "+st.beds+" غرف"]);
    if(st.baths)bits.push(["baths","+ "+st.baths+" حمام"]);
    if(st.furn)bits.push(["furn",st.furn==="yes"?"مفروش":"مش مفروش"]);
    if(st.q)bits.push(["q",'"'+st.q+'"']);
    el.innerHTML=bits.length
      ? ('<span class="hint2">الفلتر الحالي:</span>'+bits.map(function(b){
          return '<button class="fchip" type="button" data-clear="'+b[0]+'">'+b[1]
            +'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
            +'<span class="sr">امسح الفلتر</span></button>';}).join("")
         +'<button class="fchip all" type="button" data-clear="all">امسح الكل</button>')
      : '<span class="hint2">مفيش فلاتر. النتائج كلها.</span>';
  }
  function apply(){
    var l=list();
    if(res)res.innerHTML=l.length?l.map(row).join(""):'<div class="empty"><div class="ic">'+I.search+'</div>'
      +'<b>مفيش وحدات بالشكل ده دلوقتي</b><p>جرّب منطقة تانية، أو وسّع الميزانية. ولو بتدور على حاجة معينة قولنا وإحنا ندور معاك.</p>'
      +'<div class="acts"><a class="btn sm" href="request.html">انشر طلبك</a><a class="btn sm ghost" href="'+wa("عايز أعرف المتاح دلوقتي")+'" target="_blank" rel="noopener">كلّمنا على واتساب</a></div></div>';
    if(cnt)cnt.innerHTML="<b>"+l.length+"</b> وحدة";
    if(head)head.textContent=(st.sector==="all"?"وحدات":sector(st.sector)[1])+" "+(st.deal==="sale"?"للبيع":"للإيجار")
      +(st.area!=="all"?" في "+areaName(st.area):"");
    paintMapPanel(l);paintFilters();paintFavs();
    var b=d.getElementById("fcount");if(b)b.innerHTML="<b>"+l.length+"</b> نتيجة";
  }
  d.addEventListener("click",function(e){
    var cl=e.target.closest?e.target.closest("[data-clear]"):null;
    if(cl){
      var k=cl.getAttribute("data-clear");
      if(k==="all"){st.area="all";st.sector="all";st.pmin="";st.pmax="";st.smin="";st.smax="";st.beds="";st.baths="";st.furn="";st.q="";}
      if(k==="area")st.area="all";
      if(k==="sector")st.sector="all";
      if(k==="price"){st.pmin="";st.pmax="";}
      if(k==="size"){st.smin="";st.smax="";}
      if(k==="beds")st.beds="";
      if(k==="baths")st.baths="";
      if(k==="furn")st.furn="";
      if(k==="q")st.q="";
      apply();return;
    }
    var t=e.target.closest?e.target.closest("[data-deal],[data-sector],[data-beds],[data-baths],[data-furn],[data-maplist],[data-pin]"):null;
    if(!t)return;
    if(t.hasAttribute("data-deal")){st.deal=t.getAttribute("data-deal");}
    else if(t.hasAttribute("data-sector")){st.sector=t.getAttribute("data-sector");}
    else if(t.hasAttribute("data-beds")){st.beds=t.getAttribute("data-beds");}
    else if(t.hasAttribute("data-baths")){st.baths=t.getAttribute("data-baths");}
    else if(t.hasAttribute("data-furn")){st.furn=t.getAttribute("data-furn");}
    else if(t.hasAttribute("data-maplist")||t.hasAttribute("data-pin")){
      var k=t.getAttribute("data-maplist")||t.getAttribute("data-pin");
      st.area=(st.area===k)?"all":k;
      var sel=d.getElementById("farea");if(sel)sel.value=st.area;
    }
    syncChips();apply();
  });
  function syncChips(){
    [].forEach.call(d.querySelectorAll("[data-deal]"),function(x){x.setAttribute("aria-pressed",String(x.getAttribute("data-deal")===st.deal));});
    [].forEach.call(d.querySelectorAll("[data-sector]"),function(x){x.setAttribute("aria-pressed",String(x.getAttribute("data-sector")===st.sector));});
    [].forEach.call(d.querySelectorAll("[data-beds]"),function(x){x.setAttribute("aria-pressed",String(x.getAttribute("data-beds")===st.beds));});
    [].forEach.call(d.querySelectorAll("[data-baths]"),function(x){x.setAttribute("aria-pressed",String(x.getAttribute("data-baths")===st.baths));});
    [].forEach.call(d.querySelectorAll("[data-furn]"),function(x){x.setAttribute("aria-pressed",String(x.getAttribute("data-furn")===st.furn));});
  }
  d.addEventListener("change",function(e){
    var t=e.target;
    if(t.id==="farea"){st.area=t.value;}
    else if(t.id==="fsort"){st.sort=t.value;}
    else if(t.id==="pmin"){st.pmin=t.value;}
    else if(t.id==="pmax"){st.pmax=t.value;}
    else if(t.id==="smin"){st.smin=t.value;}
    else if(t.id==="smax"){st.smax=t.value;}
    else return;
    apply();
  });
  var qf=d.getElementById("q");
  if(qf)qf.addEventListener("input",function(){st.q=qf.value;apply();});
  var clear=d.getElementById("fclear");
  if(clear)clear.addEventListener("click",function(){
    st.area="all";st.sector="all";st.pmin="";st.pmax="";st.smin="";st.smax="";st.beds="";st.baths="";st.furn="";st.q="";
    ["pmin","pmax","smin","smax","q"].forEach(function(id){var el=d.getElementById(id);if(el)el.value="";});
    var sel=d.getElementById("farea");if(sel)sel.value="all";
    syncChips();apply();toast("اتشالت الفلاتر");
  });
  var save=d.getElementById("fsave");
  if(save)save.addEventListener("click",function(){
    S.saveSearch({deal:st.deal,sector:st.sector,area:st.area,beds:st.beds,pmax:st.pmax,smin:st.smin,q:st.q});
    toast("اتحفظ البحث. هتلاقيه في المحفوظات.");
  });
  var openBtn=d.getElementById("fopen"),closeBtn=d.getElementById("fclose");
  var home=null,next=null;
  if(openBtn&&sheet&&body&&filters){
    openBtn.addEventListener("click",function(){
      home=filters.parentNode;next=filters.nextSibling;
      body.appendChild(filters);sheet.setAttribute("data-open","true");
    });
  }
  if(closeBtn&&sheet&&filters){
    closeBtn.addEventListener("click",function(){
      sheet.setAttribute("data-open","false");
      if(home)home.insertBefore(filters,next);
    });
  }
  var bd=sheet?sheet.querySelector(".bd"):null;
  if(bd)bd.addEventListener("click",function(){if(closeBtn)closeBtn.click();});
  syncChips();apply();
}

/* ---------- unit detail ---------- */
function initUnit(){
  var code=qs("id"),u=unitById(code);
  var root=d.getElementById("unitRoot");
  if(!u){
    if(root)root.innerHTML='<div class="empty" style="margin-block:40px"><div class="ic">'+I.search+'</div>'
      +'<b>الوحدة دي مش موجودة</b><p>يمكن اتشالت أو الكود غلط. شوف الوحدات المتاحة دلوقتي.</p>'
      +'<div class="acts"><a class="btn sm" href="units.html">كل الوحدات</a></div></div>';
    return;
  }
  S.seen(code);
  d.title=typeOf(u)+" "+u.size+" م² في "+areaName(u.area)+" · ريتيك";
  var a=areaName(u.area),pl=place(u);

  var crumb=d.getElementById("uCrumb");
  if(crumb)crumb.innerHTML='<a href="index.html">الرئيسية</a>'+I.chev+'<a href="units.html?deal='+u.deal+'">'
    +(u.deal==="sale"?"وحدات للبيع":"وحدات للإيجار")+'</a>'+I.chev+'<a href="units.html?area='+u.area+'">'+a+'</a>'+I.chev+'<span>'+u.code+'</span>';

  var gal=d.getElementById("uGal");
  if(gal){
    var imgs=u.imgs.slice(0,5);
    gal.innerHTML='<div class="main"><img id="galMain" src="'+imgs[0]+'" alt="'+esc(typeOf(u)+" في "+a)+'" width="900" height="675">'
      +'<span class="count" id="galCount">1 / '+imgs.length+'</span>'
      +'<button class="navbtn prev" type="button" data-gstep="-1" aria-label="السابق">'+I.chev+'</button>'
      +'<button class="navbtn next" type="button" data-gstep="1" aria-label="التالي">'+I.chevL+'</button></div>'
      +'<div class="thumbs">'+imgs.map(function(src,i){
        return '<button type="button" data-gthumb="'+i+'" aria-pressed="'+(i===0)+'"><img src="'+src+'" alt="" loading="lazy"></button>';
      }).join("")+'</div>';
    var idx=0;
    function show(i){
      idx=(i+imgs.length)%imgs.length;
      d.getElementById("galMain").src=imgs[idx];
      d.getElementById("galCount").textContent=(idx+1)+" / "+imgs.length;
      [].forEach.call(gal.querySelectorAll("[data-gthumb]"),function(b){
        b.setAttribute("aria-pressed",String(+b.getAttribute("data-gthumb")===idx));
      });
    }
    gal.addEventListener("click",function(e){
      var th=e.target.closest?e.target.closest("[data-gthumb]"):null;
      var stp=e.target.closest?e.target.closest("[data-gstep]"):null;
      if(th)show(+th.getAttribute("data-gthumb"));
      if(stp)show(idx+ +stp.getAttribute("data-gstep"));
    });
  }

  var t=d.getElementById("uTitle");if(t)t.textContent=typeOf(u)+" "+u.size+" م² في "+a;
  var sub=d.getElementById("uSub");
  if(sub)sub.innerHTML=(pl?esc(pl)+" · ":"")+esc(sector(u.sector)[1])+" · "+u.code
    +' · <span style="color:var(--mut2)">آخر تحديث '+DATA_LABEL.replace("بيانات السوق · ","")+'</span>';
  var pr=d.getElementById("uPrice");if(pr)pr.textContent=money(u);
  var pm=d.getElementById("uPm");if(pm)pm.textContent=n(pm2(u))+" ج.م للمتر";

  var specs=d.getElementById("uSpecs");
  if(specs){
    var rows=[["النوع",typeOf(u)],["المساحة",u.size+" م²"],["الغرف",u.beds?bedTxt(u.beds):"—"],
      ["الحمامات",u.baths?bathTxt(u.baths):"—"],["الدور",u.floor?u.floor:"—"],["سنة البناء",u.year?u.year:"—"],
      ["الفرش",u.furnished?"مفروش":"غير مفروش"],["المنطقة",a],["المشروع",pl||"—"]];
    specs.innerHTML=rows.map(function(r){return "<div><span>"+r[0]+"</span><b>"+esc(r[1])+"</b></div>";}).join("");
  }
  var dl=d.getElementById("uDl");
  if(dl){
    dl.innerHTML='<div><dt>الكود</dt><dd>'+u.code+'</dd></div>'
      +'<div><dt>العملية</dt><dd>'+(u.deal==="sale"?"بيع":("إيجار"+(seasonal(u)?" موسمي":"")))+'</dd></div>'
      +'<div><dt>سعر المتر</dt><dd>'+n(pm2(u))+' ج.م</dd></div>'
      +'<div><dt>مصدر البيانات</dt><dd>إعلان سوق منشور</dd></div>'
      +'<div><dt>آخر تحديث</dt><dd>15 ديسمبر 2026</dd></div>';
  }
  var fees=d.getElementById("uFees");
  if(fees){
    fees.innerHTML=u.deal==="sale"
      ? '<div><span>على المالك</span><b>0%</b></div><div><span>على المشتري</span><b>1% بعد ما الصفقة تخلص</b></div>'
      : '<div><span>على المالك</span><b>0%</b></div><div><span>على المستأجر</span><b>نص شهر بعد التعاقد</b></div>';
  }
  var owner=d.getElementById("uOwner");
  if(owner){
    owner.innerHTML='<div class="oh"><span class="av">إ</span><div><b>إعلان سوق</b><span>مصدر البيانات: إعلان منشور على السوق</span></div></div>'
      +'<div class="vrow yes">'+I.check+'<span>البيانات اللي في الصفحة دي منقولة من الإعلان زي ما هو، ومن غير زيادة.</span></div>'
      +'<div class="vrow no">'+I.x+'<span>صفة المعلن (مالك أو مفوض) لسه ما اتأكدتش عندنا.</span></div>'
      +'<div class="vrow no">'+I.x+'<span>الوحدة ما اتزارتش من فريقنا، والمستندات ما اتشيكتش.</span></div>'
      +'<p class="asknote" style="margin-block-start:4px">بنراجع الاتنين دول قبل أي معاينة. مش بنكتب «موثّق» قبل ما نعملهم فعلًا.</p>';
  }
  var sim=d.getElementById("uSimilar");
  if(sim){
    var l=UNITS.filter(function(x){return x.code!==u.code&&(x.area===u.area||x.sector===u.sector);}).slice(0,4);
    sim.innerHTML=l.length?l.map(card).join(""):'<p class="sub">مفيش وحدات قريبة دلوقتي.</p>';
  }
  var ask=d.getElementById("uAsk");
  if(ask){
    var qs2=["السعر قابل للتفاوض؟","الوحدة متاحة للمعاينة؟","إيه حالة التشطيب؟","ليه سعر المتر كده؟"];
    ask.innerHTML=qs2.map(function(q){
      return '<a class="chip" href="'+wa(q+" — الوحدة "+u.code)+'" target="_blank" rel="noopener">'+q+'</a>';
    }).join("");
  }
  // actions
  var sv=d.getElementById("uSave");
  if(sv)sv.addEventListener("click",function(){S.fav(code);paintFavs();toast(S.favs().indexOf(code)>-1?"اتحفظت":"اتشالت");});
  var cp=d.getElementById("uCmp");
  if(cp)cp.addEventListener("click",function(){
    var r=S.cmpToggle(code);
    if(r==="full"){toast("المقارنة لحد 4 وحدات.");return;}
    paintFavs();toast(r?"اتضافت للمقارنة":"اتشالت من المقارنة");
  });
  var sh=d.getElementById("uShare");
  if(sh)sh.addEventListener("click",function(){
    var url=location.href;
    if(navigator.share){navigator.share({title:d.title,url:url}).catch(function(){});}
    else if(navigator.clipboard){navigator.clipboard.writeText(url).then(function(){toast("اتنسخ اللينك");});}
    else toast(url);
  });
  var fl=d.getElementById("uFlag");
  if(fl)fl.addEventListener("click",function(){
    location.href=wa("بلاغ عن الوحدة "+code+" — ");
  });
  // consent gate
  var modal=d.getElementById("consent"),cta=d.getElementById("uCta"),cta2=d.getElementById("uCta2");
  function openConsent(){
    if(!modal)return;
    var box=d.getElementById("consentFees");
    if(box)box.innerHTML=u.deal==="sale"
      ? '<div><span>على المالك</span><b>0%</b></div><div><span>على المشتري</span><b>1% بعد ما الصفقة تخلص</b></div>'
      : '<div><span>على المالك</span><b>0%</b></div><div><span>على المستأجر</span><b>نص شهر بعد التعاقد</b></div>';
    var sum=d.getElementById("consentSum");
    if(sum)sum.textContent=typeOf(u)+" "+u.size+" م² في "+a+" · "+u.code+" · "+money(u);
    modal.setAttribute("data-open","true");
    var ok=d.getElementById("consentOk");if(ok)ok.disabled=true;
  }
  function closeConsent(){if(modal)modal.setAttribute("data-open","false");}
  if(cta)cta.addEventListener("click",function(e){e.preventDefault();openConsent();});
  if(cta2)cta2.addEventListener("click",function(e){e.preventDefault();openConsent();});
  if(modal){
    var bd=modal.querySelector(".bd");if(bd)bd.addEventListener("click",closeConsent);
    var cx=modal.querySelector("[data-close]");if(cx)cx.addEventListener("click",closeConsent);
    var ck=d.getElementById("consentTick"),ok=d.getElementById("consentOk");
    if(ck&&ok)ck.addEventListener("change",function(){ok.disabled=!ck.checked;});
    if(ok)ok.addEventListener("click",function(){
      if(!ck.checked)return;
      S.consent({code:code,at:new Date().toISOString(),policy:POLICY_V,deal:u.deal,price:u.price});
      if(window.RT_LIVE_CONSENT)window.RT_LIVE_CONSENT({code:code,deal:u.deal,price:u.price});
      var msg="أستفسر عن الوحدة "+code+" — "+typeOf(u)+" "+u.size+" م² في "+a
        +".\nقرأت الرسوم ووافقت عليها (سياسة "+POLICY_V+").";
      location.href=wa(msg);
    });
  }
  paintFavs();
}

/* ---------- compare ---------- */
function initCompare(){
  var root=d.getElementById("cmpRoot");
  if(!root)return;
  var codes=S.cmp(),list=codes.map(unitById).filter(Boolean);
  if(!list.length){
    root.innerHTML='<div class="empty"><div class="ic">'+I.cmp+'</div><b>مفيش وحدات في المقارنة</b>'
      +'<p>افتح أي وحدة واضغط علامة المقارنة. بتقدر تقارن لحد 4 وحدات جنب بعض.</p>'
      +'<div class="acts"><a class="btn sm" href="units.html">شوف الوحدات</a></div></div>';
    return;
  }
  var rows=[
    ["السعر",function(u){return "<b>"+money(u)+"</b>";}],
    ["سعر المتر",function(u){return n(pm2(u))+" ج.م";}],
    ["المساحة",function(u){return u.size+" م²";}],
    ["الغرف",function(u){return u.beds?bedTxt(u.beds):'<span class="na">مش مذكور</span>';}],
    ["الحمامات",function(u){return u.baths?bathTxt(u.baths):'<span class="na">مش مذكور</span>';}],
    ["الفرش",function(u){return u.furnished?"مفروش":"غير مفروش";}],
    ["النوع",function(u){return typeOf(u);}],
    ["المنطقة",function(u){return areaName(u.area);}],
    ["المشروع",function(u){return u.compound?esc(u.compound):'<span class="na">مش مذكور</span>';}],
    ["سنة البناء",function(u){return u.year?u.year:'<span class="na">مش مذكور</span>';}],
    ["مصدر البيانات",function(u){return "إعلان سوق";}],
    ["صفة المعلن",function(u){return '<span class="na">لسه ما اتأكدتش</span>';}],
    ["رسوم المشتري",function(u){return u.deal==="sale"?"1% بعد ما الصفقة تخلص":"—";}],
    ["رسوم المستأجر",function(u){return u.deal==="rent"?"نص شهر بعد التعاقد":"—";}]
  ];
  var head='<thead><tr><th>الوحدة</th>'+list.map(function(u){
    return '<th><div style="display:grid;gap:6px"><img src="'+u.imgs[0]+'" alt="" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px">'
      +'<span style="font-family:var(--disp);font-size:11px;color:var(--mut2);direction:ltr">'+u.code+'</span>'
      +'<a href="unit.html?id='+u.code+'" style="font-size:11.5px;color:var(--cyan-d)">التفاصيل</a>'
      +'<button type="button" data-rmcmp="'+u.code+'" style="font-size:10.5px;color:var(--err);justify-self:start">شيلها</button></div></th>';
  }).join("")+'</tr></thead>';
  var bodyHtml=rows.map(function(r){
    return '<tr><th>'+r[0]+'</th>'+list.map(function(u){return "<td>"+r[1](u)+"</td>";}).join("")+'</tr>';
  }).join("");
  root.innerHTML='<div class="cscroll"><table class="ctable">'+head+'<tbody>'+bodyHtml+'</tbody></table></div>'
    +'<p class="sub" style="font-size:11px;margin-block-start:10px">الحقول اللي مش موجودة في الإعلان مكتوب جنبها «مش مذكور». ما بنستنتجهاش. المقارنة دي مش توصية مالية.</p>';
  root.addEventListener("click",function(e){
    var b=e.target.closest?e.target.closest("[data-rmcmp]"):null;
    if(b){S.cmpToggle(b.getAttribute("data-rmcmp"));initCompare();}
  });
}

/* ---------- saved ---------- */
function initSaved(){
  var root=d.getElementById("savedRoot");
  if(!root)return;
  var tabs=d.querySelectorAll("[data-stab]");
  function render(which){
    if(which==="fav"){
      var l=S.favs().map(unitById).filter(Boolean);
      root.innerHTML=l.length?'<div class="grid g3">'+l.map(card).join("")+'</div>'
        :'<div class="empty"><div class="ic">'+I.heart+'</div><b>مفيش حاجة محفوظة</b>'
        +'<p>دوس على القلب في أي وحدة وهتلاقيها هنا. الحفظ على الجهاز ده.</p>'
        +'<div class="acts"><a class="btn sm" href="units.html">شوف الوحدات</a></div></div>';
    }else if(which==="search"){
      var s=S.searches();
      root.innerHTML=s.length?'<div class="rrows">'+s.map(function(x){
        var q=x.q,bits=[];
        if(q.area&&q.area!=="all")bits.push(areaName(q.area));
        if(q.sector&&q.sector!=="all")bits.push(sector(q.sector)[1]);
        if(q.beds)bits.push("+ "+q.beds+" غرف");
        if(q.pmax)bits.push("لحد "+n(q.pmax)+" ج.م");
        if(q.q)bits.push('"'+esc(q.q)+'"');
        var href="units.html?deal="+(q.deal||"sale")+(q.area&&q.area!=="all"?"&area="+q.area:"")+(q.sector&&q.sector!=="all"?"&sector="+q.sector:"");
        return '<div class="row" style="grid-template-columns:1fr"><div class="in"><div class="top"><span class="code">بحث محفوظ</span>'
          +'<span class="dlabel"><i></i>'+new Date(x.at).toLocaleDateString("ar-EG")+'</span></div>'
          +'<h3><a href="'+href+'">'+(bits.length?bits.join(" · "):"كل الوحدات")+'</a></h3>'
          +'<div class="prow"><span class="sub" style="font-size:11px">بتفتح بنفس الفلاتر</span>'
          +'<a class="btn sm ghost" href="'+href+'">افتح البحث</a></div></div></div>';
      }).join("")+'</div>'
        :'<div class="empty"><div class="ic">'+I.search+'</div><b>مفيش بحوث محفوظة</b>'
        +'<p>من صفحة الوحدات، ظبط الفلاتر واضغط «احفظ البحث».</p>'
        +'<div class="acts"><a class="btn sm" href="units.html">افتح البحث</a></div></div>';
    }else{
      var v=S.seenList().map(unitById).filter(Boolean);
      root.innerHTML=v.length?'<div class="rrows">'+v.map(row).join("")+'</div>'
        :'<div class="empty"><div class="ic">'+I.clock+'</div><b>لسه ما فتحتش وحدات</b>'
        +'<p>الوحدات اللي تفتحها بتظهر هنا. تقدر تمسح السجل في أي وقت.</p></div>';
    }
    paintFavs();
  }
  [].forEach.call(tabs,function(t){
    t.addEventListener("click",function(){
      [].forEach.call(tabs,function(x){x.setAttribute("aria-selected",String(x===t));});
      render(t.getAttribute("data-stab"));
    });
  });
  var clearSeen=d.getElementById("clearSeen");
  if(clearSeen)clearSeen.addEventListener("click",function(){lsSet("rt_seen_v10",[]);toast("اتمسح السجل");render("seen");});
  render("fav");
}

/* ---------- add wizard ---------- */
function initAdd(){
  var body=d.getElementById("wbody"),stepsEl=d.getElementById("wsteps");
  if(!body||!stepsEl)return;
  var D=S.draft()||{step:0,deal:"sale",sector:"residential",typeAr:"",area:"newcairo",district:"",compound:"",
    price:"",period:"total",neg:false,size:"",beds:"",baths:"",floor:"",year:"",furnished:"no",
    role:"owner",doc:"",note:"",photos:[]};
  if(D.step==null)D.step=0;
  var STEPS=["نوع العملية","نوع العقار","الموقع","السعر","المواصفات","الصور","بياناتك","مراجعة ونشر"];

  function save(){S.saveDraft(D);}
  function stepBar(){
    stepsEl.innerHTML=STEPS.map(function(s,i){
      return '<button type="button" data-step="'+i+'"'+(i===D.step?' aria-current="step"':'')+(i<D.step?' class="done"':'')
        +'><span class="n">'+(i<D.step?"✓":(i+1))+'</span><span>'+s+'</span></button>';
    }).join("")+'<span class="wprog">'+(D.step+1)+' من '+STEPS.length+'</span>';
    stepsEl.setAttribute("data-prog",(D.step+1)+" / "+STEPS.length);
    var dn=d.getElementById("draftNote");
    if(dn)dn.innerHTML=I.check+"<span>مسودة محفوظة على جهازك. تقدر تقفل وترجع تكمل.</span>";
  }
  function chips(list,cur,attr){
    return '<div class="chips">'+list.map(function(x){
      return '<button class="chip" type="button" '+attr+'="'+x[0]+'" aria-pressed="'+(cur===x[0])+'">'+x[1]+'</button>';
    }).join("")+'</div>';
  }
  function render(){
    stepBar();
    var h="";
    if(D.step===0){
      h='<h2>هتعرض الوحدة للبيع ولا للإيجار؟</h2><p class="sub">ده بيحدد باقي الأسئلة والرسوم اللي بتظهر للمشتري.</p>'
        +'<div class="fset">'+chips([["sale","بيع"],["rent","إيجار"]],D.deal,"data-wdeal")+'</div>';
    }else if(D.step===1){
      h='<h2>نوع العقار</h2><p class="sub">اختار الفئة، واكتب النوع زي ما بيتقال عندك.</p>'
        +'<div class="fset">'+chips(SECTORS,D.sector,"data-wsector")+'</div>'
        +'<div class="fset" style="margin-block-start:14px"><div class="field"><label for="wType">النوع بالتفصيل</label>'
        +'<input id="wType" type="text" placeholder="شقة، فيلا، محل، مكتب، أرض…" value="'+esc(D.typeAr)+'"></div></div>';
    }else if(D.step===2){
      h='<h2>الموقع</h2><p class="sub">المنطقة والكمبوند أو الشارع. العنوان الدقيق بيتبعت في المراجعة، ومش بيتنشر كامل.</p>'
        +'<div class="fset two"><div class="field"><label for="wArea">المنطقة</label><select id="wArea">'
        +AREAS.map(function(a){return '<option value="'+a[0]+'"'+(D.area===a[0]?" selected":"")+'>'+a[1]+'</option>';}).join("")
        +'</select></div><div class="field"><label for="wDistrict">الحي أو الشارع</label>'
        +'<input id="wDistrict" type="text" placeholder="مثال: التجمع الخامس" value="'+esc(D.district)+'"></div></div>'
        +'<div class="fset" style="margin-block-start:12px"><div class="field"><label for="wCompound">الكمبوند أو المشروع (اختياري)</label>'
        +'<input id="wCompound" type="text" value="'+esc(D.compound)+'"></div></div>'
        +'<p class="hint" style="font-size:11px;color:var(--mut2);margin-block-start:10px">مفيش دبوس على خريطة هنا لسه. بنأكد العنوان معاك في المراجعة.</p>';
    }else if(D.step===3){
      h='<h2>السعر</h2><p class="sub">السعر اللي هيتنشر. بنحسب سعر المتر ونعرضه معاه.</p>'
        +'<div class="fset two"><div class="field"><label for="wPrice">السعر بالجنيه</label>'
        +'<input id="wPrice" type="number" inputmode="numeric" min="0" value="'+esc(D.price)+'"></div>'
        +'<div class="field"><label for="wPeriod">نوع السعر</label><select id="wPeriod">'
        +'<option value="total"'+(D.period==="total"?" selected":"")+'>إجمالي</option>'
        +'<option value="month"'+(D.period==="month"?" selected":"")+'>شهري</option></select></div></div>'
        +'<label class="tick" style="margin-block-start:14px"><input type="checkbox" id="wNeg"'+(D.neg?" checked":"")+'>'
        +'<span>السعر قابل للتفاوض. لو مش محدد، بنكتب «السعر المعلن».</span></label>';
    }else if(D.step===4){
      h='<h2>المواصفات</h2><p class="sub">اللي تعرفه. سيب الباقي فاضي، وما بنخترعش أرقام.</p>'
        +'<div class="fset two"><div class="field"><label for="wSize">المساحة (م²)</label>'
        +'<input id="wSize" type="number" min="0" value="'+esc(D.size)+'"></div>'
        +'<div class="field"><label for="wBeds">الغرف</label><input id="wBeds" type="number" min="0" value="'+esc(D.beds)+'"></div></div>'
        +'<div class="fset two" style="margin-block-start:12px"><div class="field"><label for="wBaths">الحمامات</label>'
        +'<input id="wBaths" type="number" min="0" value="'+esc(D.baths)+'"></div>'
        +'<div class="field"><label for="wFloor">الدور</label><input id="wFloor" type="text" value="'+esc(D.floor)+'"></div></div>'
        +'<div class="fset two" style="margin-block-start:12px"><div class="field"><label for="wYear">سنة البناء</label>'
        +'<input id="wYear" type="number" min="1900" max="2030" value="'+esc(D.year)+'"></div>'
        +'<div class="field"><label for="wFurn">الفرش</label><select id="wFurn">'
        +'<option value="no"'+(D.furnished==="no"?" selected":"")+'>غير مفروش</option>'
        +'<option value="yes"'+(D.furnished==="yes"?" selected":"")+'>مفروش</option></select></div></div>';
    }else if(D.step===5){
      h='<h2>الصور</h2><p class="sub">صور الوحدة. الأولى هي الغلاف، وتقدر تشيل وتعيد الترتيب.</p>'
        +'<div class="photogrid" id="phGrid"></div>'
        +'<p class="hint" style="font-size:11px;color:var(--mut2);margin-block-start:10px">الصور بتفضل على جهازك في المعاينة دي، وبتتبعتلنا على واتساب مع الطلب.</p>';
    }else if(D.step===6){
      h='<h2>بياناتك</h2><p class="sub">الاسم والرقم لازم علشان نقدر نكلمك على الوحدة.</p>'
        +'<div class="fset two"><div class="field"><label for="wName">الاسم</label><input id="wName" type="text" autocomplete="name" value="'+esc(D.name||"")+'" placeholder="اسمك"></div>'
        +'<div class="field"><label for="wPhone">واتساب</label><input id="wPhone" type="tel" inputmode="tel" autocomplete="tel" value="'+esc(D.phone||"")+'" placeholder="01xxxxxxxxx"></div></div>'
        +'<div class="fset two" style="margin-block-start:12px"><div class="field"><label for="wRole">صفتك</label><select id="wRole">'
        +'<option value="owner"'+(D.role==="owner"?" selected":"")+'>مالك</option>'
        +'<option value="agent"'+(D.role==="agent"?" selected":"")+'>مفوض عن المالك</option></select></div>'
        +'<div class="field"><label for="wDoc">مستند تقدر توريه</label><select id="wDoc">'
        +'<option value=""'+(D.doc===""?" selected":"")+'>مش دلوقتي</option>'
        +'<option value="contract"'+(D.doc==="contract"?" selected":"")+'>عقد</option>'
        +'<option value="allocation"'+(D.doc==="allocation"?" selected":"")+'>تخصيص</option>'
        +'<option value="other"'+(D.doc==="other"?" selected":"")+'>مستند تاني</option></select></div></div>'
        +'<div class="field" style="margin-block-start:12px"><label for="wNote">حاجة تحب تقولها</label>'
        +'<textarea id="wNote" placeholder="جاهزة للاستلام، فيها tenant، أي تفاصيل مهمة…">'+esc(D.note)+'</textarea></div>'
        +'<label class="tick" style="margin-block-start:12px"><input type="checkbox" id="wConsent"'+(D.consent===true?" checked":"")+'><span>أوافق على التواصل معايا على واتساب بخصوص الطلب ده.</span></label>'
        +'<p class="hint" style="font-size:11px;color:var(--mut2);margin-block-start:8px">بنشوف المستند في المراجعة وما بنحتفظش بيه.</p>';
    }else{
      var rows=[["العملية",D.deal==="sale"?"بيع":"إيجار"],["النوع",(D.typeAr||sector(D.sector)[1])],
        ["المنطقة",areaName(D.area)+(D.district?" · "+D.district:"")],["الكمبوند",D.compound||"—"],
        ["السعر",D.price?n(D.price)+" ج.م"+(D.period==="month"?" / شهر":""):"—"],
        ["المساحة",D.size?D.size+" م²":"—"],["الغرف",D.beds||"—"],["الحمامات",D.baths||"—"],
        ["الفرش",D.furnished==="yes"?"مفروش":"غير مفروش"],["صور",D.photos.length?D.photos.length+" صورة":"—"],
        ["صفتك",D.role==="owner"?"مالك":"مفوض"]];
      h='<h2>مراجعة قبل النشر</h2><p class="sub">شوف اللي هيتنشر. بعد كده بيتراجع من فريقنا قبل ما يظهر.</p>'
        +'<div class="dl" style="margin-block-start:6px">'+rows.map(function(r){
          return '<div><dt>'+r[0]+'</dt><dd>'+esc(r[1])+'</dd></div>';
        }).join("")+'</div>'
        +'<div class="note" style="margin-block-start:14px">'+I.info+'<span>الحالة الابتدائية «قيد المراجعة». مش بننشر قبل ما نتأكد من صفة المعلن والوحدة. الرسوم على المالك 0%.</span></div>';
    }
    var last=D.step===STEPS.length-1;
    h+='<div class="wfoot"><button class="btn ghost" type="button" data-wback'+(D.step===0?" disabled":"")+'>السابق</button>'
      +'<div style="display:flex;gap:8px;flex-wrap:wrap">'
      +'<button class="btn ghost" type="button" data-wsave>احفظ المسودة</button>'
      +(last?'<button class="btn" type="button" data-wsubmit>ابعت للمراجعة</button>'
        :'<button class="btn" type="button" data-wnext>التالي</button>')
      +'</div></div><p class="err" id="wErr"></p>';
    body.innerHTML=h;
    if(D.step===5)paintPhotos();
  }
  function paintPhotos(){
    var g=d.getElementById("phGrid");
    if(!g)return;
    g.innerHTML=D.photos.map(function(p,i){
      return '<div class="ph"><img src="'+p+'" alt="">'
        +(i===0?'<span class="cov">الغلاف</span>':'<button class="rm" type="button" data-phrm="'+i+'" aria-label="شيل">'+I.x+'</button>')
        +'</div>';
    }).join("")+'<label class="addph">'+I.cam+'<span>أضف صور</span>'
      +'<input type="file" accept="image/*" multiple style="display:none" id="phInput"></label>';
    var inp=d.getElementById("phInput");
    if(inp)inp.addEventListener("change",function(){
      [].forEach.call(inp.files||[],function(f){
        if(D.photos.length>=8)return;
        D.photos.push(URL.createObjectURL(f));
      });
      save();paintPhotos();
    });
  }
  function collect(){
    function v(id){var e=d.getElementById(id);return e?e.value:null;}
    if(d.getElementById("wType")!==null)D.typeAr=v("wType");
    if(d.getElementById("wArea"))D.area=v("wArea");
    if(d.getElementById("wDistrict"))D.district=v("wDistrict");
    if(d.getElementById("wCompound"))D.compound=v("wCompound");
    if(d.getElementById("wPrice"))D.price=v("wPrice");
    if(d.getElementById("wPeriod"))D.period=v("wPeriod");
    if(d.getElementById("wNeg"))D.neg=d.getElementById("wNeg").checked;
    if(d.getElementById("wSize"))D.size=v("wSize");
    if(d.getElementById("wBeds"))D.beds=v("wBeds");
    if(d.getElementById("wBaths"))D.baths=v("wBaths");
    if(d.getElementById("wFloor"))D.floor=v("wFloor");
    if(d.getElementById("wYear"))D.year=v("wYear");
    if(d.getElementById("wFurn"))D.furnished=v("wFurn");
    if(d.getElementById("wName"))D.name=v("wName");
    if(d.getElementById("wPhone"))D.phone=v("wPhone");
    if(d.getElementById("wRole"))D.role=v("wRole");
    if(d.getElementById("wDoc"))D.doc=v("wDoc");
    if(d.getElementById("wNote"))D.note=v("wNote");
    if(d.getElementById("wConsent"))D.consent=d.getElementById("wConsent").checked;
    save();
  }
  function err(m){var e=d.getElementById("wErr");if(e)e.textContent=m;}
  body.addEventListener("click",function(e){
    var t=e.target.closest?e.target.closest("[data-wdeal],[data-wsector],[data-wnext],[data-wback],[data-wsave],[data-wsubmit],[data-step],[data-phrm]"):null;
    if(!t)return;
    if(t.hasAttribute("data-wdeal")){collect();D.deal=t.getAttribute("data-wdeal");save();render();return;}
    if(t.hasAttribute("data-wsector")){collect();D.sector=t.getAttribute("data-wsector");save();render();return;}
    if(t.hasAttribute("data-phrm")){var i=+t.getAttribute("data-phrm");D.photos.splice(i,1);save();paintPhotos();return;}
    if(t.hasAttribute("data-step")){collect();D.step=+t.getAttribute("data-step");save();render();return;}
    if(t.hasAttribute("data-wsave")){collect();toast("المسودة اتحفظت على جهازك");return;}
    if(t.hasAttribute("data-wback")){collect();D.step=Math.max(0,D.step-1);save();render();return;}
    if(t.hasAttribute("data-wnext")){
      collect();
      if(D.step===3&&!D.price){err("اكتب السعر، أو كمّل وبنجيبه في المراجعة.");}
      if(D.step===4&&!D.size){err("المساحة مهمة. لو مش متأكد سيبها فاضية وكمّل.");}
      D.step=Math.min(STEPS.length-1,D.step+1);save();render();return;
    }
    if(t.hasAttribute("data-wsubmit")){
      collect();
      if(!D.price||!D.size){err("السعر والمساحة لازم يكونوا موجودين قبل الإرسال.");return;}
      if(!D.name||String(D.name).trim().length<2){err("اكتب اسمك.");return;}
      if(!/^01[0-9]{9}$/.test(String(D.phone||"").replace(/\D/g,""))){err("اكتب رقم واتساب مصري صحيح، زي 01012345678.");return;}
      if(D.consent!==true){err("لازم توافق على التواصل على واتساب قبل الإرسال.");return;}
      var list=ls("rt_listings_v10",[]);
      var rec={id:"RT-L-"+String(list.length+1).padStart(4,"0"),at:new Date().toISOString(),
        state:"review",consent:D.consent===true,data:{name:D.name,phone:D.phone,deal:D.deal,sector:D.sector,typeAr:D.typeAr,area:D.area,district:D.district,
        compound:D.compound,price:D.price,period:D.period,neg:D.neg,size:D.size,beds:D.beds,baths:D.baths,
        floor:D.floor,year:D.year,furnished:D.furnished,role:D.role,photos:D.photos.length,desc:D.note||""}};
      list.push(rec);lsSet("rt_listings_v10",list);
      if(window.RT_LIVE_OWNER)window.RT_LIVE_OWNER(rec);
      var msg="وحدة جديدة للمراجعة "+rec.id+"\n"+(D.deal==="sale"?"بيع":"إيجار")+" · "+(D.typeAr||sector(D.sector)[1])
        +" · "+areaName(D.area)+(D.district?" · "+D.district:"")
        +"\nالسعر: "+n(D.price)+" ج.م"+(D.period==="month"?" / شهر":"")
        +"\nالمساحة: "+D.size+" م² · غرف "+D.beds+" · حمامات "+D.baths
        +"\nصور: "+D.photos.length;
      S.clearDraft();
      var st1="تم الاستلام", st2="جاري التواصل", st3="مراجعة الجودة", st4="النشر";
      body.innerHTML='<div class="wdone">'
        +'<div class="wdoneic">✓</div>'
        +'<h2>وصلنا طلبك</h2>'
        +'<p class="sub">رقم الطلب <b>'+rec.id+'</b>. ده استلام، مش نشر. فريق <span dir="ltr">R-TECH</span> بيراجع البيانات ويكلمك على واتساب، والنشر بيحتاج موافقتك.</p>'
        +'<ol class="wdsteps"><li class="on">'+st1+'</li><li>'+st2+'</li><li>'+st3+'</li><li>'+st4+'</li></ol>'
        +'<div class="acts" style="display:flex;gap:10px;flex-wrap:wrap">'
        +'<a class="btn gold" href="dashboard.html">تابع في لوحة المالك</a>'
        +'<a class="btn ghost" href="'+wa(msg)+'">افتح واتساب</a></div>'
        +'<p class="sub" style="font-size:11px;margin-block-start:12px">الطلب اتسجل في قاعدة البيانات، والرقم اللي فوق هو رقمك للمتابعة.</p>'
        +'</div>';
      if(stepsEl)stepsEl.innerHTML='';
    }
  });
  render();
}

/* ---------- dashboard ---------- */
function initDash(){
  var root=d.getElementById("dashRoot"),stats=d.getElementById("dashStats");
  if(!root)return;
  var listings=ls("rt_listings_v10",[]);
  var live=listings.filter(function(x){return x.state==="live";}).length;
  var review=listings.filter(function(x){return x.state==="review";}).length;
  if(stats){
    stats.innerHTML='<div class="dstat"><span>إعلاناتك</span><b>'+(listings.length||0)+'</b></div>'
      +'<div class="dstat"><span>قيد المراجعة</span><b class="g">'+review+'</b></div>'
      +'<div class="dstat"><span>استفسارات</span><b>0</b></div>'
      +'<div class="dstat"><span>مشاهدات</span><b>—</b></div>';
  }
  function lrow(x){
    var dd=x.data||{};
    var stMap={review:["rev","قيد المراجعة"],live:["on","منشور"],sold:["end","اتباعت"],arch:["end","مؤرشف"]};
    var s=stMap[x.state]||stMap.review;
    return '<div class="lrow"><div class="shot" style="display:grid;place-items:center;color:var(--mut2);font-size:10px">'+esc(x.id)+'</div>'
      +'<div><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'
      +'<h3>'+esc((dd.typeAr||"وحدة")+" "+(dd.size||"")+" م² · "+areaName(dd.area||""))+'</h3>'
      +'<span class="pill '+s[0]+'">'+s[1]+'</span></div>'
      +'<div class="m"><span>'+(dd.price?n(dd.price)+" ج.م":"—")+'</span><span>'+(dd.deal==="sale"?"بيع":"إيجار")+'</span>'
      +'<span>'+(dd.photos||0)+' صورة</span><span>'+new Date(x.at).toLocaleDateString("ar-EG")+'</span></div>'
      +'<div class="iact"><button type="button" data-lstate="'+x.id+':arch">أرشفة</button>'
      +'<button type="button" data-lstate="'+x.id+':sold">علّمها كمباع</button>'
      +'<a href="add.html">تعديل</a></div></div></div>';
  }
  function render(which){
    if(which==="list"){
      root.innerHTML=listings.length
        ? '<div style="display:grid;gap:9px">'+listings.map(lrow).join("")+'</div>'
          +'<div class="note" style="margin-block-start:12px">'+I.info+'<span>أرقام الأداء (مشاهدات، حفظ، نقرات) بتظهر بعد ما الإعلان يتنشر ويبقى فيه ترافيك حقيقي. ما بنكتبش أرقام من عندنا.</span></div>'
        : '<div class="empty"><div class="ic">'+I.home+'</div><b>مفيش إعلانات لسه</b>'
          +'<p>أضف وحدتك، وهتظهر هنا بحالة «قيد المراجعة» لحد ما نتأكد منها.</p>'
          +'<div class="acts"><a class="btn sm" href="add.html">أضف عقارك</a></div></div>';
    }else if(which==="msg"){
      root.innerHTML='<div class="empty"><div class="ic">'+I.bell+'</div><b>مفيش استفسارات لسه</b>'
        +'<p>الاستفسارات بتوصلك على واتساب مع كود الوحدة، وبتتسجل هنا لما الإعلان يتنشر.</p>'
        +'<div class="acts"><a class="btn sm ghost" href="'+wa("عندي سؤال عن لوحة المالك")+'" target="_blank" rel="noopener">كلّمنا على واتساب</a></div></div>';
    }else{
      var cs=S.consents();
      root.innerHTML='<div class="ucard"><h2>حالة التحقق</h2>'
        +'<div class="dl" style="margin-block-start:6px">'
        +'<div><dt>الاسم والرقم</dt><dd><span class="pill end">لم يتم</span></dd></div>'
        +'<div><dt>صفة المعلن (مالك أو مفوض)</dt><dd><span class="pill end">لم يتم</span></dd></div>'
        +'<div><dt>الوحدة اتزارت</dt><dd><span class="pill end">لم يتم</span></dd></div>'
        +'<div><dt>المستندات</dt><dd><span class="pill end">لم يتم</span></dd></div>'
        +'<div><dt>حالة الإعلان</dt><dd><span class="pill rev">قيد المراجعة</span></dd></div>'
        +'</div>'
        +'<p class="asknote" style="margin-block-start:12px">التحقق من الحساب، والتحقق من ملكية العقار، وصحة كل معلومة في الإعلان: تلات حاجات منفصلة. بنقول كل واحدة على حدة، ومش بنكتب «موثّق» على أي واحدة قبل ما تخلص.</p></div>'
        +'<div class="ucard" style="margin-block-start:12px"><h2>سجل موافقات التواصل</h2>'
        +(cs.length?'<div class="dl">'+cs.slice(0,8).map(function(c){
            return '<div><dt>'+esc(c.code)+'</dt><dd>'+new Date(c.at).toLocaleString("ar-EG")+' · سياسة '+esc(c.policy)+'</dd></div>';
          }).join("")+'</div>'
          :'<p class="sub" style="font-size:12px">مفيش موافقات مسجلة على الجهاز ده. لما تفتح تواصل على أي وحدة، بنسجل وقت الموافقة ونسخة السياسة هنا.</p>')
        +'</div>';
    }
  }
  var tabs=d.querySelectorAll("[data-dtab]");
  [].forEach.call(tabs,function(t){
    t.addEventListener("click",function(){
      [].forEach.call(tabs,function(x){x.setAttribute("aria-selected",String(x===t));});
      render(t.getAttribute("data-dtab"));
    });
  });
  root.addEventListener("click",function(e){
    var b=e.target.closest?e.target.closest("[data-lstate]"):null;
    if(!b)return;
    var parts=b.getAttribute("data-lstate").split(":");
    var list=ls("rt_listings_v10",[]);
    list.forEach(function(x){if(x.id===parts[0])x.state=parts[1];});
    lsSet("rt_listings_v10",list);listings=list;toast("اتحدثت الحالة");render("list");
  });
  render("list");
}

/* ---------- dispatch ---------- */
function boot(){
  mount();bindToggles();reveal();
  var page=d.body.getAttribute("data-page");
  if(page==="units"||page==="unit"){
    if(!d.getElementById("ctray"))d.body.insertAdjacentHTML("beforeend",tray());
  }
  if(page==="home")initHome();
  else if(page==="units")initUnits();
  else if(page==="unit")initUnit();
  else if(page==="compare")initCompare();
  else if(page==="saved")initSaved();
  else if(page==="add")initAdd();
  else if(page==="dash")initDash();
  paintFavs();
}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",boot);else boot();
})();
