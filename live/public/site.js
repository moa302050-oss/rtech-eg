/* R-TECH v8 — shared data and page behaviour. No build step, no library. */
(function(){
"use strict";
var d=document;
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
var UNITS=(window.RT_UNITS||[]);
UNITS.forEach(function(u){u.publisher="owner";});
var BASE=/\/areas\//.test(location.pathname)?"../":"";
var WA="https://wa.me/201092694195";
function wa(t){return WA+"?text="+encodeURIComponent(t);}
function area(k){for(var i=0;i<AREAS.length;i++)if(AREAS[i][0]===k)return AREAS[i];return null;}
function sector(k){for(var i=0;i<SECTORS.length;i++)if(SECTORS[i][0]===k)return SECTORS[i];return null;}
function n(x){return x.toLocaleString("en-US");}
function bedTxt(k){k=+k;if(!k)return"—";return k===1?"غرفة":k===2?"غرفتين":k<=10?k+" غرف":k+" غرفة";}
function bathTxt(k){k=+k;if(!k)return"";return k===1?"حمام":k===2?"حمامين":k+" حمام";}
function pm2(u){return u.size?Math.round(u.price/u.size):0;}
function seasonal(u){return u.deal==="rent"&&(u.area==="coast"||u.area==="sokhna");}
function money(u){return n(u.price)+" ج.م"+(u.deal==="rent"?" / شهر":"")+(seasonal(u)?" · موسمي":"");}
function typeOf(u){return u.typeAr||sector(u.sector)[1];}
function place(u){return u.compound||u.district||"";}
function unitById(c){for(var i=0;i<UNITS.length;i++)if(UNITS[i].code===c)return UNITS[i];return null;}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
/* ---- shared record store (owner listings + buyer/tenant requests) ----
   One shape for both intakes. Device-side record + a coded WhatsApp handoff;
   the durable copy is the WhatsApp thread until a server database is connected. */
var RT=(window.RT=window.RT||{});
RT.DATA_DATE="2026-12-15";
RT.DATA_LABEL="بيانات السوق · 15 ديسمبر 2026";
RT.VALID_DAYS=30;
RT.STORE_KEY="rtech_requests_v1";
function pad(n){n=String(n);while(n.length<4)n="0"+n;return n;}
RT.store={
  all:function(){try{var v=JSON.parse(localStorage.getItem(RT.STORE_KEY)||"[]");return Array.isArray(v)?v:[];}catch(e){return [];}},
  save:function(list){try{localStorage.setItem(RT.STORE_KEY,JSON.stringify(list.slice(-300)));}catch(e){}},
  add:function(kind,data){
    var list=RT.store.all();
    var seq=list.filter(function(x){return x.kind===kind;}).length+1;
    var rec={id:(kind==="request"?"RT-Q-":"RT-O-")+pad(seq),kind:kind,at:new Date().toISOString(),read:false,data:data};
    list.push(rec);RT.store.save(list);return rec;
  },
  unread:function(kind){return RT.store.all().filter(function(x){return (!kind||x.kind===kind)&&!x.read;}).length;},
  mark:function(id,val){var l=RT.store.all();l.forEach(function(x){if(x.id===id)x.read=(val!==false);});RT.store.save(l);},
  countPhone:function(phone,kind){
    var p=String(phone||"").replace(/\D/g,"").slice(-9);
    if(!p)return 0;
    return RT.store.all().filter(function(x){return x.kind===kind&&String((x.data||{}).phone||"").replace(/\D/g,"").slice(-9)===p;}).length;
  }
};
var WHEN={now:"دلوقتي",month:"خلال شهر",quarter:"خلال ٣ شهور",later:"بعد كده"};
var PAYL={cash:"كاش",install:"تقسيط",unsure:"مش متأكد",monthly:"شهري",quarter:"كل ٣ شهور",year:"سنوي"};
function payLabel(deal,pay){return PAYL[pay]||"مش محدد";}
function fmtDate(iso){
  var d=new Date(iso+"T00:00:00");
  var m=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  return d.getDate()+" "+m[d.getMonth()]+" "+d.getFullYear();
}
function expiryDate(){
  var d=new Date(RT.DATA_DATE+"T00:00:00");d.setDate(d.getDate()+RT.VALID_DAYS);
  var m=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  return d.getDate()+" "+m[d.getMonth()]+" "+d.getFullYear();
}
/* ---- reveal on scroll + stagger for rendered lists ---- */
function revealAll(){
  var els=[].slice.call(d.querySelectorAll("[data-reveal]"));
  if(!("IntersectionObserver" in window)){els.forEach(function(e){e.classList.add("rv-in");});return;}
  var io=new IntersectionObserver(function(en){
    en.forEach(function(x){if(x.isIntersecting){x.target.classList.add("rv-in");io.unobserve(x.target);}});
  },{rootMargin:"0px 0px -6% 0px",threshold:0.04});
  els.forEach(function(e){io.observe(e);});
}
function stagger(root){
  if(!root)return;
  [].slice.call(root.children).forEach(function(el,i){
    el.classList.add("rv");el.style.transitionDelay=Math.min(i,8)*45+"ms";
    requestAnimationFrame(function(){el.classList.add("rv-in");});
  });
}

/* ---- icons ---- */
var I={
  bed:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18v-5h18v5M3 13V7m18 6v6M3 18h18"/></svg>',
  size:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6"/></svg>',
  pin:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.4"/></svg>',
  heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.6-7-9.4A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7 2.6C19 15.4 12 20 12 20Z"/></svg>',
  check:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 13 4 4L19 7"/></svg>',
  arrow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>',
  search:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>',
  wa:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.5 7.4L3.5 20.5l1.6-4.9A8.4 8.4 0 1 1 21 11.5Z"/></svg>'
};

/* ---- verification: what the page will show after review ---- */
function completeness(u){
  var checks=[!!(u.imgs&&u.imgs.length),!!u.size,!!u.price,!!u.typeAr,!!u.district];
  if(u.sector==="residential"||u.sector==="coastal")checks.push(u.beds!=null);
  var f=checks.filter(Boolean).length;
  return Math.round(f/checks.length*100);
}
function verifyHTML(u){
  var c=completeness(u);
  return '<div class="verify">'
    +'<div class="vh"><b>البيانات اللي عندنا</b><span class="en">MARKET DATA</span></div>'
    +'<div class="bar" role="img" aria-label="اكتمال البيانات '+c+'%"><i style="width:'+c+'%"></i></div>'
    +'<ul>'
    +'<li>'+I.check+'جاهزة للاستلام حسب الإعلان</li>'
    +'<li>'+I.check+'السعر ظاهر، ومعاه سعر المتر</li>'
    +'<li>'+I.check+'الصور من الإعلان نفسه</li>'
    +'</ul>'
    +'<p class="note">الوحدة دي من إعلان في السوق، مش معروضة من صاحبها على ريتيك. آخر تحديث '+fmtDate(RT.DATA_DATE)+'. الصلاحية '+RT.VALID_DAYS+' يوم. أوراق الملكية مع المالك.</p>'
    +'<a class="link-more" href="'+BASE+'verify.html" style="font-size:10.5px">بنفحص إيه وإيه اللي مش بنفحصه<svg viewBox="0 0 24 24"><path d="M14 6l-6 6 6 6"/></svg></a>'
    +'</div>';
}

/* ---- card / row markup ---- */
function cardHTML(u){
  var a=area(u.area),s=sector(u.sector);
  return '<article class="card">'
    +'<div class="shot"><a href="'+BASE+'unit.html?id='+u.code+'" aria-label="'+esc(typeOf(u)+" "+u.size+" م² في "+a[1])+'">'
    +'<img src="'+BASE+u.imgs[0]+'" alt="'+esc(typeOf(u)+" "+u.size+" م² في "+a[1]+" — "+u.code)+'" width="460" height="345" loading="lazy" decoding="async"></a>'
    +'<span class="badge gold">'+(u.deal==="sale"?"بيع":"إيجار"+(seasonal(u)?" موسمي":""))+'</span>'
    +'<button class="fav" type="button" data-fav="'+u.code+'" aria-pressed="false" aria-label="حفظ الوحدة '+u.code+'">'+I.heart+'</button>'
    +(u.premium?'<span class="premium">PREMIUM OWNER</span>':'<span class="mkchip">MARKET DATA</span>')+'</div>'
    +'<div class="body">'
    +'<div class="top"><span class="code">'+u.code+'</span><span class="en">'+esc(a[2])+'</span></div>'
    +'<h3><a href="'+BASE+'unit.html?id='+u.code+'">'+esc(typeOf(u)+" "+u.size+" م² في "+a[1])+'</a></h3>'
    +'<div class="specline"><i>'+I.bed+bedTxt(u.beds)+'</i><i>'+I.size+u.size+' م²</i>'
    +(u.baths?'<i>'+bathTxt(u.baths)+'</i>':'')+'</div>'
    +'<div class="spec"><i>'+I.pin+(place(u)?esc(place(u)):esc(a[1]))+'</i><i>'+esc(s[1])+'</i></div>'
    +'<div class="price"><b>'+money(u)+'</b><span class="pm">'+n(pm2(u))+' ج.م/م²</span></div>'
    +'<div class="dlrow"><span class="dlabel" title="الصلاحية 30 يوم، لحد '+expiryDate()+'"><i></i>'+RT.DATA_LABEL+'</span></div>'
    +'</div></article>';
}
function rowHTML(u){
  var a=area(u.area),s=sector(u.sector);
  return '<article class="row">'
    +'<a class="shot" href="'+BASE+'unit.html?id='+u.code+'"><img src="'+BASE+u.imgs[0]+'" alt="'+esc(typeOf(u)+" "+u.size+" م² في "+a[1]+" — "+u.code)+'" width="460" height="345" loading="lazy" decoding="async">'
    +'<span class="badge '+(u.deal==="sale"?"gold":"")+'">'+(u.deal==="sale"?"بيع":"إيجار")+'</span></a>'
    +'<div class="in">'
    +'<div class="top" style="display:flex;justify-content:space-between;align-items:center;gap:8px">'
    +'<span class="code" style="font-size:9px;letter-spacing:.16em;color:var(--bronze);direction:ltr">'+u.code+'</span>'
    +'<button class="fav" type="button" data-fav="'+u.code+'" aria-pressed="false" aria-label="حفظ الوحدة '+u.code+'" style="position:static">'+I.heart+'</button></div>'
    +'<h3><a href="'+BASE+'unit.html?id='+u.code+'">'+esc(typeOf(u)+" "+u.size+" م² في "+a[1])+'</a></h3>'
    +'<div class="meta"><i>'+I.size+u.size+' م²</i>'+(u.beds?'<i>'+I.bed+u.beds+' غرف</i>':'')
    +'<i>'+I.pin+esc(a[1])+'</i>'+(place(u)?'<i>'+esc(place(u))+'</i>':'<i>'+esc(s[1])+'</i>')+'</div>'
    +'<div class="prow"><div class="p"><b>'+money(u)+'</b><span>'+n(pm2(u))+' ج.م/م²</span></div>'
    +'<div class="acts"><a class="btn sm" href="'+BASE+'unit.html?id='+u.code+'">تفاصيل الوحدة</a>'
    +'<a class="btn sm ghost" href="'+wa("أستفسر عن الوحدة "+u.code+" — "+a[1])+'" target="_blank" rel="noopener">'+I.wa+'كلّمنا</a></div></div>'
    +'<div class="dlabel" title="الصلاحية 30 يوم، لحد '+expiryDate()+'"><i></i>'+RT.DATA_LABEL+'</div>'
    +'</div></article>';
}

/* ---- favourites (device only) ---- */
var LS="rtech_save_v1";
function favs(){try{var v=JSON.parse(localStorage.getItem(LS)||"[]");return Array.isArray(v)?v:[];}catch(e){return [];}}
function paintFavs(){
  var f=favs();
  [].forEach.call(d.querySelectorAll("[data-fav]"),function(b){
    b.setAttribute("aria-pressed",f.indexOf(b.getAttribute("data-fav"))>-1?"true":"false");
  });
}
d.addEventListener("click",function(e){
  var b=e.target.closest("[data-fav]");if(!b)return;
  e.preventDefault();
  var c=b.getAttribute("data-fav"),f=favs(),i=f.indexOf(c);
  if(i>-1){f.splice(i,1);toast("اتشالت من المحفوظ");}else{f.push(c);toast("اتحفظت على جهازك");}
  try{localStorage.setItem(LS,JSON.stringify(f));}catch(err){}
  paintFavs();
});
var tEl=null,tT=0;
function toast(m){
  if(!tEl){tEl=d.createElement("div");tEl.id="toast";tEl.setAttribute("role","status");d.body.appendChild(tEl);}
  tEl.textContent=m;tEl.classList.add("on");clearTimeout(tT);
  tT=setTimeout(function(){tEl.classList.remove("on");},2200);
}

/* ---- search bar (every page) ---- */
[].forEach.call(d.querySelectorAll("[data-sbar]"),function(bar){
  var seg=bar.querySelector(".seg");
  if(seg){
    seg.addEventListener("click",function(e){
      var b=e.target.closest("button[data-deal]");if(!b)return;
      [].forEach.call(seg.querySelectorAll("button"),function(x){x.setAttribute("aria-pressed",String(x===b));});
    });
  }
  var go=bar.querySelector(".go");
  if(go)go.addEventListener("click",function(e){
    e.preventDefault();
    var deal=(seg&&seg.querySelector('button[aria-pressed="true"]')||{}).getAttribute?seg.querySelector('button[aria-pressed="true"]').getAttribute("data-deal"):"sale";
    var ar=bar.querySelector("select[name=area]"),q=bar.querySelector("input[name=q]");
    var p=new URLSearchParams();
    p.set("deal",deal);
    if(ar&&ar.value&&ar.value!=="all")p.set("area",ar.value);
    if(q&&q.value.trim())p.set("q",q.value.trim());
    location.href=BASE+"units.html?"+p.toString();
  });
});
/* area options in every search bar */
[].forEach.call(d.querySelectorAll("select[name=area]"),function(sel){
  if(sel.options.length>1)return;
  var h='<option value="all">كل المناطق</option>';
  AREAS.forEach(function(a){h+='<option value="'+a[0]+'">'+a[1]+'</option>';});
  sel.innerHTML=h;
});

/* ---- page: home ---- */
var CATS=[["residential","سكني","Residential Homes","M3 10.5 12 4l9 6.5V20H3z"],
  ["commercial","تجاري","Commercial Offices","M4 20V7h9v13M13 20V4h7v16"],
  ["admin","إداري","Administrative Spaces","M4 20h16M6 20V9h12v11M9 12h2M13 12h2"],
  ["medical","طبي","Medical Clinics","M12 5v14M5 12h14"],
  ["coastal","ساحلي","Coastal","M3 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0M12 4v8"],
  ["industrial","صناعي ومخازن","Industrial","M3 20V9l5 3V9l5 3V6h8v14z"],
  ["land","أراضي","Land","M4 18 9 8l4 6 3-4 4 8z"]];
var catBox=d.getElementById("catTiles");
if(catBox){
  catBox.innerHTML=CATS.map(function(c){
    return '<a class="cat" href="'+BASE+'units.html?deal=sale&sector='+c[0]+'">'
      +'<svg viewBox="0 0 24 24"><path d="'+c[3]+'"/></svg>'
      +'<b>'+c[2]+'</b><span>'+c[1]+'</span></a>';
  }).join("");
}
var ph=d.getElementById("phoneCard");
if(ph&&UNITS.length){
  var pu=UNITS.filter(function(x){return x.deal==="sale";})[0]||UNITS[0];
  ph.innerHTML='<div class="screen"><div class="shot"><img src="'+pu.imgs[0]+'" alt="" width="460" height="345" loading="lazy"></div>'
    +'<div class="body"><span class="code">'+pu.code+'</span>'
    +'<span class="t">'+esc(typeOf(pu)+" "+pu.size+" م² في "+area(pu.area)[1])+'</span>'
    +'<span class="p">'+money(pu)+'</span>'
    +'<span class="m">'+n(pm2(pu))+' ج.م/م² · '+esc(area(pu.area)[1])+'</span>'
    +'<div class="bar"><i></i><i></i><i></i><i></i></div></div></div>';
}
var dp=d.getElementById("dashPreview");
if(dp){
  var all0=RT.store.all();
  var reqs0=all0.filter(function(x){return x.kind==="request";});
  var own0=all0.filter(function(x){return x.kind==="owner";});
  var un0=RT.store.unread();
  var rows0=reqs0.slice(-2).reverse().map(function(x){
    var dd=x.data||{};
    return '<div class="rowline"><span class="c">'+esc(x.id)+'</span><span class="t">'+esc((dd.deal==="rent"?"إيجار":"شراء")+" · "+(dd.area&&dd.area!=="any"?area(dd.area)[1]:"أي منطقة"))+'</span><span class="s">'+(x.read?"مقروء":"جديد")+'</span></div>';
  }).join("");
  dp.innerHTML='<div class="top"><b>لوحة الطلبات</b><span class="pill">'+(un0?"جديد "+un0:"فاضية")+'</span></div>'
    +'<div class="cnts"><div><b>'+un0+'</b><span>جديد</span></div><div><b>'+reqs0.length+'</b><span>طلبات</span></div><div><b>'+own0.length+'</b><span>وحدات</span></div></div>'
    +(rows0||'<div class="rowline emptyline"><span class="t">مفيش طلبات على الجهاز ده لسه. أول طلب هيتسجل هنا وهتلاقي كوده.</span></div>');
}
var feat=d.getElementById("featured");
if(feat){
  var seen={},pick=[];
  UNITS.filter(function(u){return u.deal==="sale"&&(u.sector==="residential"||u.sector==="coastal");}).forEach(function(u){
    if(seen[u.area])return;seen[u.area]=1;pick.push(u);
  });
  var sale=pick.slice(0,6);
  feat.innerHTML=sale.map(cardHTML).join("");
  paintFavs();stagger(feat);
}
var uc=d.getElementById("unitCount");
if(uc)uc.textContent=String(UNITS.length);
var hu=d.getElementById("hUnits");
if(hu)hu.textContent=String(UNITS.length);
var arStrip=d.getElementById("areasStrip");
if(arStrip){
  arStrip.innerHTML=AREAS.map(function(a){
    var s=UNITS.filter(function(u){return u.area===a[0]&&u.deal==="sale";}).length;
    var r=UNITS.filter(function(u){return u.area===a[0]&&u.deal==="rent";}).length;
    return '<div class="areacard"><b>'+a[1]+'<span class="en">'+a[2]+'</span></b><div class="cnts">'
      +'<a href="areas/'+a[0]+'-sale.html">'+s+' للبيع</a>'
      +'<a href="areas/'+a[0]+'-rent.html">'+r+' للإيجار</a></div></div>';
  }).join("");
}

/* ---- page: search ---- */
var res=d.getElementById("results");
if(res){
  var qs=new URLSearchParams(location.search);
  var st={deal:qs.get("deal")||"sale",area:qs.get("area")||"all",sector:qs.get("sector")||"all",pub:"all",sort:"new"};
  function apply(){
    var list=UNITS.filter(function(u){
      return u.deal===st.deal&&(st.area==="all"||u.area===st.area)&&(st.sector==="all"||u.sector===st.sector)&&(st.pub==="all"||u.publisher===st.pub);
    });
    if(st.sort==="price-asc")list.sort(function(a,b){return (a.price/a.size)-(b.price/b.size);});
    if(st.sort==="price-desc")list.sort(function(a,b){return (b.price/b.size)-(a.price/a.size);});
    if(st.sort==="size")list.sort(function(a,b){return b.size-a.size;});
    res.innerHTML=list.length?list.map(rowHTML).join(""):'<div class="empty"><div class="ic">'+I.search+'</div><b>مفيش وحدات بالشكل ده دلوقتي</b><p>جرّب منطقة تانية، أو قولنا بتدور على إيه.</p><div class="acts"><a class="btn sm" href="'+BASE+'request.html">انشر طلبك</a><a class="btn sm ghost" href="'+wa("عايز أعرف المتاح دلوقتي")+'" target="_blank" rel="noopener">كلّمنا على واتساب</a></div></div>';
    var c=d.getElementById("rcount");if(c)c.textContent=list.length+" وحدة";
    var h=d.getElementById("rhead");
    if(h){h.textContent=(st.sector==="all"?"وحدات":sector(st.sector)[1])+" "+(st.deal==="sale"?"للبيع":"للإيجار")+" في "+(st.area==="all"?"كل المناطق":area(st.area)[1]);}
    paintFavs();paintMap();stagger(res);
  }
  function paintMap(){
    [].forEach.call(d.querySelectorAll(".pin"),function(p){
      p.classList.toggle("on",p.getAttribute("data-area")===st.area);
    });
  }
  [].forEach.call(d.querySelectorAll("[data-fdeal]"),function(b){
    b.addEventListener("click",function(){
      st.deal=b.getAttribute("data-fdeal");
      [].forEach.call(d.querySelectorAll("[data-fdeal]"),function(x){x.setAttribute("aria-pressed",String(x===b));});
      apply();
    });
  });
  [].forEach.call(d.querySelectorAll("[data-fsector]"),function(b){
    b.addEventListener("click",function(){
      st.sector=b.getAttribute("data-fsector");
      [].forEach.call(d.querySelectorAll("[data-fsector]"),function(x){x.setAttribute("aria-pressed",String(x===b));});
      apply();
    });
  });
  [].forEach.call(d.querySelectorAll("[data-fpub]"),function(b){
    b.addEventListener("click",function(){
      st.pub=b.getAttribute("data-fpub");
      [].forEach.call(d.querySelectorAll("[data-fpub]"),function(x){x.setAttribute("aria-pressed",String(x===b));});
      apply();
    });
  });
  var farea=d.getElementById("farea");
  if(farea)farea.addEventListener("change",function(){st.area=farea.value;apply();});
  var fsort=d.getElementById("fsort");
  if(fsort)fsort.addEventListener("change",function(){st.sort=fsort.value;apply();});
  [].forEach.call(d.querySelectorAll(".pin"),function(p){
    p.addEventListener("click",function(){
      st.area=p.getAttribute("data-area");
      if(farea)farea.value=st.area;
      apply();
    });
  });
  // initial chip states from the URL
  [].forEach.call(d.querySelectorAll("[data-fdeal]"),function(x){x.setAttribute("aria-pressed",String(x.getAttribute("data-fdeal")===st.deal));});
  if(farea)farea.value=st.area;
  apply();
}

/* ---- page: unit ---- */
var uroot=d.getElementById("unit");
if(uroot){
  var id=new URLSearchParams(location.search).get("id")||(UNITS[0]||{}).code;
  var u=unitById(id)||UNITS[0];
  var a=area(u.area),s=sector(u.sector);
  var imgs=u.imgs||[];
  d.getElementById("uCrumb").innerHTML='<a href="'+BASE+'index.html">الرئيسية</a>'+I.arrow
    +'<a href="'+BASE+'areas.html">المناطق</a>'+I.arrow
    +'<a href="'+BASE+'areas/'+a[0]+'-'+u.deal+'.html">'+a[1]+'</a>'+I.arrow+'<span>'+u.code+'</span>';
  d.getElementById("uTitle").textContent=typeOf(u)+" "+u.size+" م² في "+a[1];
  d.getElementById("uSub").textContent=u.code+" · "+(u.deal==="sale"?"بيع":"إيجار"+(seasonal(u)?" موسمي":""))+" · "+a[2];
  d.getElementById("uGal").innerHTML='<div class="main"><img id="uMain" src="'+BASE+imgs[0]+'" alt="'+esc(typeOf(u)+" "+u.size+" م² في "+a[1]+" — "+u.code)+'" width="920" height="575"></div>'
    +'<div class="thumbs">'+imgs.map(function(k,i){
        return '<button type="button" data-img="'+k+'" aria-pressed="'+(i===0)+'"><img src="'+BASE+k+'" alt="صورة '+(i+1)+' للوحدة '+u.code+'" width="230" height="172" loading="lazy"></button>';
      }).join("")+'</div>';
  [].forEach.call(d.querySelectorAll("#uGal .thumbs button"),function(b){
    b.addEventListener("click",function(){
      d.getElementById("uMain").src=BASE+b.getAttribute("data-img");
      [].forEach.call(d.querySelectorAll("#uGal .thumbs button"),function(x){x.setAttribute("aria-pressed",String(x===b));});
    });
  });
  d.getElementById("uPrice").textContent=money(u);
  d.getElementById("uPm").textContent=n(pm2(u))+" ج.م للمتر · سعر طلب من السوق"+(seasonal(u)?" · إيجار موسمي بالشهر":"");
  var sp='<div><span>المساحة</span><b>'+u.size+' م²</b></div>';
  if(u.beds!=null)sp+='<div><span>الغرف</span><b>'+u.beds+'</b></div>';
  if(u.baths!=null)sp+='<div><span>الحمامات</span><b>'+u.baths+'</b></div>';
  sp+='<div><span>النوع</span><b>'+typeOf(u)+'</b></div>';
  sp+='<div><span>المنطقة</span><b>'+a[1]+'</b></div>';
  if(u.district)sp+='<div><span>الحي</span><b>'+esc(u.district)+'</b></div>';
  if(u.compound)sp+='<div><span>الكومباوند</span><b>'+esc(u.compound)+'</b></div>';
  if(u.floor!=null)sp+='<div><span>الدور</span><b>'+(u.floor===0?"أرضي":u.floor)+'</b></div>';
  if(u.year!=null)sp+='<div><span>سنة التسليم</span><b>'+u.year+'</b></div>';
  if(u.furnished)sp+='<div><span>مفروشة</span><b>آه</b></div>';
  d.getElementById("uSpecs").innerHTML=sp;
  d.getElementById("uVerify").innerHTML=verifyHTML(u);
  var dl='<div><dt>كود الوحدة</dt><b>'+u.code+'</b></div>'
    +'<div><dt>العملية</dt><b>'+(u.deal==="sale"?"بيع":"إيجار"+(seasonal(u)?" موسمي":" شهري"))+'</b></div>'
    +'<div><dt>القطاع</dt><b>'+s[1]+'</b></div>'
    +'<div><dt>المنطقة</dt><b>'+a[1]+'</b></div>';
  if(u.district)dl+='<div><dt>الحي</dt><b>'+esc(u.district)+'</b></div>';
  dl+='<div><dt>سعر المتر</dt><b>'+n(pm2(u))+' ج.م</b></div>';
  d.getElementById("uDl").innerHTML=dl;
  var p2=d.getElementById("uPrice2"),pm2b=d.getElementById("uPm2"),ct2=d.getElementById("uCta2");
  if(p2){p2.textContent=money(u);pm2b.textContent=n(pm2(u))+" ج.م/م²";}
  if(ct2)ct2.href=wa("أستفسر عن الوحدة "+u.code+" — "+a[1]);
  d.getElementById("uCta").href=wa("أستفسر عن الوحدة "+u.code+" — "+a[1]);
  d.getElementById("uFinish").href=wa("عايز أعرف تفاصيل خدمة التشطيب بالتقسيط للوحدة "+u.code);
  d.getElementById("uFees").innerHTML=
    '<div><dt>عمولة المالك</dt><b>0%</b></div>'
    +'<div><dt>مشتري إعادة البيع</dt><b>1% بعد ما الصفقة تخلص</b></div>'
    +'<div><dt>المستأجر</dt><b>نصف شهر بعد التعاقد</b></div>';
  var sim=d.getElementById("uSimilar");
  if(sim){
    var near=UNITS.filter(function(x){return x.code!==u.code&&x.deal===u.deal&&x.area===u.area;});
    if(near.length<4)near=near.concat(UNITS.filter(function(x){return x.code!==u.code&&x.deal===u.deal&&x.area!==u.area;}));
    sim.innerHTML=near.slice(0,4).map(cardHTML).join("");
    paintFavs();stagger(sim);
  }
}

/* ---- page: add listing ---- */
var add=d.getElementById("addForm");
if(add){
  var steps=[].slice.call(d.querySelectorAll(".fsteps span"));
  function upd(){
    var filled=[d.getElementById("f1"),d.getElementById("f2"),d.getElementById("f3")];
    var k=0;
    if(filled[0].value&&filled[1].value&&filled[2].value)k=1;
    if(d.getElementById("f4").value&&d.getElementById("f5").value)k=2;
    if(d.getElementById("f6").value&&d.getElementById("f7").value)k=3;
    steps.forEach(function(s,i){s.classList.toggle("on",i<k);});
  }
  [].forEach.call(add.querySelectorAll("input,select,textarea"),function(el){el.addEventListener("input",upd);});
  add.addEventListener("submit",function(e){
    e.preventDefault();
    var v=function(id){var el=d.getElementById(id);return el?el.value.trim():"";};
    if(!v("f1")||!v("f2")){toast("اكتب اسمك ورقمك الأول");d.getElementById("f1").focus();return;}
    if(RT.store.countPhone(v("f2"),"owner")>=5){toast("الحد ٥ وحدات لكل رقم. كلّمنا على واتساب لو عندك أكتر.");return;}
    var rec=RT.store.add("owner",{name:v("f1"),phone:v("f2"),area:v("f3"),deal:v("f4"),sector:v("f5"),size:v("f6"),price:v("f7"),note:v("f8")});
    var msg="وحدة جديدة على ريتيك\n"
      +"الكود: "+rec.id+"\n"
      +"الاسم: "+v("f1")+"\n"
      +"الرقم: "+v("f2")+"\n"
      +"المنطقة: "+(v("f3")?area(v("f3"))[1]:v("f3"))+"\n"
      +"العملية: "+(v("f4")==="rent"?"إيجار":"بيع")+"\n"
      +"النوع: "+(v("f5")?sector(v("f5"))[1]:"")+"\n"
      +"المساحة: "+v("f6")+" م²\n"
      +"السعر: "+v("f7")+"\n"
      +"تفاصيل: "+v("f8");
    window.open(wa(msg),"_blank","noopener");
    toast("اتفتح واتساب ومعاه الطلب");
  });
}

/* ---- page: area landing ---- */
var alb=d.getElementById("areaLanding");
if(alb){
  var ak=alb.getAttribute("data-area"),dk=alb.getAttribute("data-deal");
  var A=area(ak);
  var list=UNITS.filter(function(u){return u.area===ak&&u.deal===dk;});
  alb.innerHTML=list.length?list.map(cardHTML).join(""):'<p class="sub">مفيش وحدات في المنطقة دي في الاختيار الحالي. سجّل وحدتك وبتنشر بعد المراجعة، أو كلّمنا على واتساب.</p>';
  stagger(alb);
  var cnt=d.getElementById("areaCount");
  if(cnt)cnt.textContent=list.length+" وحدة";
  paintFavs();
}

/* ---- page: request (buyer / tenant demand intake) ---- */
var rq=d.getElementById("reqForm");
if(rq){
  var rqDeal="sale";
  var rqSeg=[].slice.call(rq.querySelectorAll("[data-rdeal]"));
  var rqPay=d.getElementById("rPay");
  var rqBudgetLbl=d.getElementById("rBudgetLbl");
  var rqBudgetHint=d.getElementById("rBudgetHint");
  var PAY={sale:[["cash","كاش"],["install","تقسيط"],["unsure","مش متأكد"]],
           rent:[["monthly","شهري"],["quarter","كل ٣ شهور"],["year","سنوي"],["unsure","مش متأكد"]]};

  function payOpts(dk){
    rqPay.innerHTML='<option value="">اختار</option>'+PAY[dk].map(function(x){
      return '<option value="'+x[0]+'">'+x[1]+'</option>';}).join("");
  }
  function setDeal(dk){
    rqDeal=dk;
    rqSeg.forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-rdeal")===dk));});
    if(rqBudgetLbl)rqBudgetLbl.textContent=dk==="rent"?"الإيجار الشهري":"الميزانية";
    if(rqBudgetHint)rqBudgetHint.textContent=dk==="rent"?"بالشهر، بالجنيه":"إجمالي السعر، بالجنيه";
    payOpts(dk);
  }
  rqSeg.forEach(function(b){b.addEventListener("click",function(){setDeal(b.getAttribute("data-rdeal"));});});
  setDeal("sale");
  var rqs=new URLSearchParams(location.search);
  if(rqs.get("deal")==="rent")setDeal("rent");
  if(rqs.get("area")){var ra=d.getElementById("rArea");if(ra&&ra.querySelector('option[value="'+rqs.get("area")+'"]'))ra.value=rqs.get("area");}
  if(rqs.get("sector")){var rs=d.getElementById("rSector");if(rs&&rs.querySelector('option[value="'+rqs.get("sector")+'"]'))rs.value=rqs.get("sector");}
  var rqErr=d.getElementById("rqErr");
  rq.addEventListener("submit",function(e){
    e.preventDefault();
    var g=function(id){var el=d.getElementById(id);return el?el.value.trim():"";};
    var name=g("rName"),phone=g("rPhone"),areaK=g("rArea"),sectorK=g("rSector"),
        bmin=g("rMin"),bmax=g("rMax"),pay=g("rPay"),when=g("rWhen"),beds=g("rBeds"),note=g("rNote");
    if(!areaK){if(rqErr)rqErr.textContent="اختار المنطقة أو «أي منطقة».";d.getElementById("rArea").focus();return;}
    if(!bmin&&!bmax){if(rqErr)rqErr.textContent="اكتب الميزانية، ولو تقديري.";d.getElementById("rMin").focus();return;}
    if(!name){if(rqErr)rqErr.textContent="اكتب اسمك.";d.getElementById("rName").focus();return;}
    if(!/^01[0-9]{9}$/.test(phone.replace(/\D/g,""))){if(rqErr)rqErr.textContent="اكتب رقم واتساب مصري صحيح، زي 01012345678.";d.getElementById("rPhone").focus();return;}
    var rc=d.getElementById("rConsent");
    if(!rc||!rc.checked){if(rqErr)rqErr.textContent="لازم توافق على التواصل على واتساب قبل ما نبعت الطلب.";if(rc)rc.focus();return;}
    if(rqErr)rqErr.textContent="";
    var aObj=area(areaK),sObj=sector(sectorK);
    var payTxt=(PAY[rqDeal].filter(function(x){return x[0]===pay;})[0]||["","—"])[1];
    var data={name:name,phone:phone,area:areaK,deal:rqDeal,sector:sectorK,budgetMin:bmin,budgetMax:bmax,pay:pay,when:when,beds:beds};
    var rec=RT.store.add("request",data);
    var bud=(bmin&&bmax?("من "+n(+bmin)+" لـ "+n(+bmax)):(bmin?("من "+n(+bmin)):("لحد "+n(+bmax))))+" ج.م"+(rqDeal==="rent"?" في الشهر":"");
    var whenTxt=WHEN[when]||"مش محدد";
    var msg="طلب جديد على ريتيك\n"
      +"الكود: "+rec.id+"\n"
      +"العملية: "+(rqDeal==="rent"?"إيجار":"شراء")+"\n"
      +"المنطقة: "+(areaK==="any"?"أي منطقة":aObj[1])+"\n"
      +"الميزانية: "+bud+"\n"
      +"طريقة الدفع: "+payTxt+"\n"
      +"النوع: "+(sectorK?sObj[1]:"مش محدد")+(beds?" · "+beds+" غرف":"")+"\n"
      +"الميعاد: "+whenTxt+"\n"
      +(note?"ملاحظة: "+note+"\n":"")
      +"الاسم: "+name+"\n"
      +"الرقم: "+phone;
    var kv='<div><span>العملية</span><b>'+(rqDeal==="rent"?"إيجار":"شراء")+'</b></div>'
      +'<div><span>المنطقة</span><b>'+(areaK==="any"?"أي منطقة":aObj[1])+'</b></div>'
      +'<div><span>الميزانية</span><b>'+bud+'</b></div>'
      +'<div><span>الدفع</span><b>'+payTxt+'</b></div>'
      +'<div><span>النوع</span><b>'+(sectorK?sObj[1]:"مش محدد")+(beds?" · "+beds+" غرف":"")+'</b></div>'
      +'<div><span>الميعاد</span><b>'+whenTxt+'</b></div>'
      +(note?'<div><span>ملاحظة</span><b>'+esc(note)+'</b></div>':'')
      +'<div><span>الرقم</span><b style="direction:ltr">'+esc(phone)+'</b></div>';
    var wrap=d.getElementById("reqWrap");
    if(wrap){
      wrap.innerHTML='<div class="receipt"><div class="ok">'+I.check+'</div>'
        +'<h2>طلبك جاهز</h2>'
        +'<div class="code">'+rec.id+'</div>'
        +'<div class="kv">'+kv+'</div>'
        +'<p>احتفظ بالكود. بنبعتلك الوحدات اللي تطابق طلبك، وبنكلمك على رقمك. رقمك ما بيتعرضش، والطلب ما بيتبعتش لوسطاء.</p>'
        +'<div style="display:flex;gap:8px;flex-wrap:wrap">'
        +'<a class="btn" href="'+wa(msg)+'" target="_blank" rel="noopener">ابعت الطلب على واتساب</a>'
        +'<a class="btn ghost rghost" href="units.html">شوف الوحدات المتاحة</a></div>'
        +'<p style="font-size:10.5px;color:rgba(239,232,218,.4)">لو الواتساب ما فتحش لوحده، اضغط الزرار اللي فوق.</p></div>';
      wrap.scrollIntoView({behavior:"smooth",block:"start"});
    }
    window.open(wa(msg),"_blank","noopener");
  });
}

/* ---- page: dashboard (reads the same store the forms write) ---- */
var db=d.getElementById("dash");
if(db){
  var dTab="request";
  var MON=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  function when(iso){
    var t=new Date(iso),n=new Date();
    var d0=new Date(n.getFullYear(),n.getMonth(),n.getDate());
    var dd=new Date(t.getFullYear(),t.getMonth(),t.getDate());
    var diff=Math.round((d0-dd)/86400000);
    var hm=("0"+t.getHours()).slice(-2)+":"+("0"+t.getMinutes()).slice(-2);
    if(diff===0)return "النهاردة · "+hm;
    if(diff===1)return "امبارح · "+hm;
    return t.getDate()+" "+MON[t.getMonth()]+" · "+hm;
  }
  function areaName(k){if(k==="any")return "أي منطقة";var a=area(k);return a?a[1]:k||"—";}
  function reqRow(x){
    var d=x.data||{};
    var bud=(d.budgetMin&&d.budgetMax?("من "+n(+d.budgetMin)+" لـ "+n(+d.budgetMax)):(d.budgetMin?("من "+n(+d.budgetMin)):("لحد "+n(+d.budgetMax||0))))+" ج.م"+(d.deal==="rent"?" / شهر":"");
    var kv='<div><span>الاسم</span><b>'+esc(d.name||"—")+'</b></div>'
      +'<div><span>الرقم</span><b style="direction:ltr">'+esc(d.phone||"—")+'</b></div>'
      +'<div><span>طريقة الدفع</span><b>'+esc(payLabel(d.deal,d.pay))+'</b></div>'
      +'<div><span>الميعاد</span><b>'+esc(WHEN[d.when]||"مش محدد")+'</b></div>'
      +(d.note?'<div><span>ملاحظة</span><b>'+esc(d.note)+'</b></div>':'');
    return '<article class="ditem" data-unread="'+(x.read?"0":"1")+'"><details><summary>'
      +'<span class="l1"><span class="code">'+x.id+'</span><span class="st">'+(x.read?"مقروء":"جديد")+'</span>'
      +'<span class="t">'+(d.deal==="rent"?"إيجار":"شراء")+' · '+esc(areaName(d.area))+'</span></span>'
      +'<span class="chev"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span>'
      +'<span class="m"><span>'+esc(bud)+'</span><span>'+when(x.at)+'</span><span>'+(d.sector?sector(d.sector)[1]:"نوع مش محدد")+'</span></span>'
      +'</summary><div class="body"><div class="kv">'+kv+'</div><div class="acts">'
      +'<button class="btn sm" type="button" data-mark="'+x.id+'" data-val="'+(x.read?"0":"1")+'">'+(x.read?"علّمه جديد":"علّمه مقروء")+'</button>'
      +'<a class="btn sm ghost" href="'+wa("بخصوص الطلب "+x.id)+'" target="_blank" rel="noopener">واتساب</a>'
      +'</div></div></details></article>';
  }
  function ownRow(x){
    var d=x.data||{};
    var kv='<div><span>الاسم</span><b>'+esc(d.name||"—")+'</b></div>'
      +'<div><span>الرقم</span><b style="direction:ltr">'+esc(d.phone||"—")+'</b></div>'
      +'<div><span>المساحة</span><b>'+esc(d.size||"—")+' م²</b></div>'
      +'<div><span>السعر</span><b>'+esc(d.price?n(+d.price)+" ج.م":"—")+'</b></div>'
      +(d.note?'<div><span>تفاصيل</span><b>'+esc(d.note)+'</b></div>':'');
    return '<article class="ditem" data-unread="'+(x.read?"0":"1")+'"><details><summary>'
      +'<span class="l1"><span class="code">'+x.id+'</span><span class="st">'+(x.read?"مقروء":"جديد")+'</span>'
      +'<span class="t">'+(d.deal==="rent"?"إيجار":"بيع")+' · '+esc(areaName(d.area))+'</span></span>'
      +'<span class="chev"><svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></span>'
      +'<span class="m"><span>'+esc(d.sector?sector(d.sector)[1]:"نوع مش محدد")+'</span><span>'+when(x.at)+'</span></span>'
      +'</summary><div class="body"><div class="kv">'+kv+'</div><div class="acts">'
      +'<button class="btn sm" type="button" data-mark="'+x.id+'" data-val="'+(x.read?"0":"1")+'">'+(x.read?"علّمه جديد":"علّمه مقروء")+'</button>'
      +'<a class="btn sm ghost" href="'+wa("بخصوص الوحدة "+x.id)+'" target="_blank" rel="noopener">واتساب</a>'
      +'</div></div></details></article>';
  }
  function render(){
    var all=RT.store.all().slice().sort(function(a,b){return (b.at||"").localeCompare(a.at||"");});
    var reqs=all.filter(function(x){return x.kind==="request";});
    var owns=all.filter(function(x){return x.kind==="owner";});
    var un=RT.store.unread();
    var bell=d.getElementById("bell");
    if(bell){bell.setAttribute("data-zero",un?"0":"1");d.getElementById("bellN").textContent=String(un);}
    var s1=d.getElementById("sReq"),s2=d.getElementById("sOwn"),s3=d.getElementById("sNew");
    if(s1)s1.textContent=String(reqs.length);
    if(s2)s2.textContent=String(owns.length);
    if(s3)s3.textContent=String(un);
    var t1=d.getElementById("tReq"),t2=d.getElementById("tOwn");
    if(t1)t1.textContent=String(reqs.length);
    if(t2)t2.textContent=String(owns.length);
    [].forEach.call(d.querySelectorAll("[data-dtab]"),function(b){b.setAttribute("aria-selected",String(b.getAttribute("data-dtab")===dTab));});
    var list=dTab==="request"?reqs:owns;
    var box=d.getElementById("dlist");
    if(box){
      box.innerHTML=list.length?list.map(dTab==="request"?reqRow:ownRow).join("")
        :'<div class="dash-empty"><b>مفيش '+(dTab==="request"?"طلبات":"وحدات")+' لسه</b>'
        +'<p>'+(dTab==="request"?"الطلبات اللي بتتسجل من صفحة «انشر طلبك» بتظهر هنا.":"الوحدات اللي بتتسجل من صفحة «أضف وحدتك» بتظهر هنا.")+'</p>'
        +'<a class="btn sm" href="'+(dTab==="request"?"request.html":"add.html")+'">'+(dTab==="request"?"انشر طلبك":"أضف وحدتك")+'</a></div>';
    }
    var last=d.getElementById("dLast");
    if(last)last.textContent=all.length?when(all[0].at):"—";
  }
  [].forEach.call(d.querySelectorAll("[data-dtab]"),function(b){
    b.addEventListener("click",function(){dTab=b.getAttribute("data-dtab");render();});
  });
  db.addEventListener("click",function(e){
    var m=e.target.closest("[data-mark]");
    if(!m)return;
    e.preventDefault();
    RT.store.mark(m.getAttribute("data-mark"),m.getAttribute("data-val")==="1");
    render();
  });
  window.addEventListener("storage",function(e){if(e.key===RT.STORE_KEY)render();});
  render();
}
revealAll();
})();
