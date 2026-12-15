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
var UNITS=[
  {code:"RT-101",area:"newcairo",sector:"residential",deal:"sale",size:220,beds:3,img:"u1",price:11900000,floor:3,year:2023},
  {code:"RT-102",area:"newcairo",sector:"residential",deal:"sale",size:600,beds:5,img:"u1",price:29100000,floor:1,year:2024},
  {code:"RT-103",area:"newcairo",sector:"residential",deal:"rent",size:140,beds:3,img:"u2",price:29000,floor:5,year:2022},
  {code:"RT-104",area:"coast",sector:"residential",deal:"sale",size:95,beds:3,img:"u3",price:5400000,floor:2,year:2024},
  {code:"RT-105",area:"newcairo",sector:"commercial",deal:"sale",size:60,img:"u5",price:4600000,floor:0,year:2021},
  {code:"RT-106",area:"capital",sector:"admin",deal:"rent",size:220,beds:3,img:"u2",price:82000,floor:7,year:2024},
  {code:"RT-107",area:"capital",sector:"admin",deal:"sale",size:350,beds:4,img:"u3",price:22900000,floor:9,year:2025},
  {code:"RT-108",area:"coast",sector:"hotel",deal:"rent",size:200,beds:2,img:"u4",price:77000,floor:4,year:2023},
  {code:"RT-109",area:"coast",sector:"hotel",deal:"sale",size:160,beds:2,img:"u4",price:17400000,floor:6,year:2024},
  {code:"RT-110",area:"october",sector:"industrial",deal:"sale",size:1200,img:"u6",price:13700000,floor:0,year:2022},
  {code:"RT-111",area:"capital",sector:"land",deal:"sale",size:600,img:"u7",price:16500000,floor:0,year:2025},
  {code:"RT-114",area:"sokhna",sector:"residential",deal:"sale",size:120,beds:3,img:"u8",price:4300000,floor:2,year:2023},
  {code:"RT-120",area:"october",sector:"industrial",deal:"rent",size:2400,img:"u6",price:109000,floor:0,year:2021},
  {code:"RT-122",area:"mostakbal",sector:"residential",deal:"sale",size:200,beds:3,img:"u1",price:9600000,floor:3,year:2024},
  {code:"RT-123",area:"mostakbal",sector:"residential",deal:"rent",size:600,beds:5,img:"u2",price:122500,floor:1,year:2025},
  {code:"RT-125",area:"mostakbal",sector:"admin",deal:"sale",size:220,beds:3,img:"u3",price:12300000,floor:4,year:2023},
  {code:"RT-130",area:"zayed",sector:"residential",deal:"sale",size:180,beds:3,img:"u2",price:10800000,floor:2,year:2024},
  {code:"RT-131",area:"zayed",sector:"residential",deal:"rent",size:150,beds:3,img:"u1",price:34000,floor:4,year:2023},
  {code:"RT-132",area:"obour",sector:"residential",deal:"sale",size:130,beds:3,img:"u3",price:3900000,floor:1,year:2022},
  {code:"RT-133",area:"obour",sector:"residential",deal:"rent",size:110,beds:2,img:"u8",price:16000,floor:3,year:2021},
  {code:"RT-134",area:"shorouk",sector:"residential",deal:"sale",size:165,beds:3,img:"u2",price:7200000,floor:2,year:2024},
  {code:"RT-135",area:"shorouk",sector:"residential",deal:"rent",size:145,beds:3,img:"u1",price:24000,floor:5,year:2023},
  {code:"RT-136",area:"sokhna",sector:"coastal",deal:"rent",size:90,beds:2,img:"u4",price:21000,floor:1,year:2024},
  {code:"RT-137",area:"coast",sector:"coastal",deal:"sale",size:110,beds:2,img:"u4",price:6900000,floor:1,year:2025}
];
UNITS.forEach(function(u){u.publisher="owner";});
var BASE=/\/areas\//.test(location.pathname)?"../":"";
var WA="https://wa.me/201092694195";
function wa(t){return WA+"?text="+encodeURIComponent(t);}
function area(k){for(var i=0;i<AREAS.length;i++)if(AREAS[i][0]===k)return AREAS[i];return null;}
function sector(k){for(var i=0;i<SECTORS.length;i++)if(SECTORS[i][0]===k)return SECTORS[i];return null;}
function n(x){return x.toLocaleString("en-US");}
function pm2(u){return Math.round(u.price/u.size);}
function money(u){return n(u.price)+" ج.م"+(u.deal==="rent"?" / شهر":"");}
function unitById(c){for(var i=0;i<UNITS.length;i++)if(UNITS[i].code===c)return UNITS[i];return null;}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}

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
  var f=0,t=0;["img","size","beds","price","floor","year"].forEach(function(k){t++;if(u[k]!==undefined&&u[k]!==null)f++;});
  if(u.sector!=="land")t++; else f++;
  return Math.round(f/t*100);
}
function verifyHTML(u){
  return '<div class="verify">'
    +'<div class="vh"><b>ما تحققنا منه</b><span class="en">VERIFIED</span></div>'
    +'<div class="bar" role="img" aria-label="اكتمال البيانات '+completeness(u)+'%"><i style="width:'+completeness(u)+'%"></i></div>'
    +'<ul>'
    +'<li>'+I.check+'رقم المالك موثّق</li>'
    +'<li>'+I.check+'مراجعة ملكية قبل النشر</li>'
    +'<li>'+I.check+'بيانات الوحدة مكتملة</li>'
    +'</ul>'
    +'<p class="note">المستندات بتفضل خاصة، والتقييم مش حكم على الوحدة. الوحدة دي في النموذج، فالعلامات دي شكلها بعد المراجعة.</p>'
    +'</div>';
}

/* ---- card / row markup ---- */
function cardHTML(u){
  var a=area(u.area),s=sector(u.sector);
  return '<article class="card">'
    +'<div class="shot"><a href="'+BASE+'unit.html?id='+u.code+'" aria-label="'+esc(s[1]+" "+u.size+" م² في "+a[1])+'">'
    +'<img src="'+BASE+'img/'+u.img+'.webp" alt="صورة توضيحية للوحدة '+u.code+'" width="460" height="345" loading="lazy" decoding="async"></a>'
    +'<span class="badge gold">'+(u.deal==="sale"?"بيع":"إيجار")+'</span>'
    +'<button class="fav" type="button" data-fav="'+u.code+'" aria-pressed="false" aria-label="حفظ الوحدة '+u.code+'">'+I.heart+'</button>'
    +'<span class="badge sample">بيانات تجريبية</span></div>'
    +'<div class="body">'
    +'<div class="top"><span class="code">'+u.code+'</span><span class="en">'+esc(a[2])+'</span></div>'
    +'<h3><a href="'+BASE+'unit.html?id='+u.code+'">'+esc(s[1]+" "+u.size+" م² في "+a[1])+'</a></h3>'
    +'<div class="spec">'
    +'<i>'+I.size+u.size+' م²</i>'+(u.beds?'<i>'+I.bed+u.beds+' غرف</i>':'')
    +'<i>'+I.pin+esc(a[1])+'</i></div>'
    +'<div class="price"><b>'+money(u)+'</b><span class="pm">'+n(pm2(u))+' ج.م/م²</span></div>'
    +'</div></article>';
}
function rowHTML(u){
  var a=area(u.area),s=sector(u.sector);
  return '<article class="row">'
    +'<a class="shot" href="'+BASE+'unit.html?id='+u.code+'"><img src="'+BASE+'img/'+u.img+'.webp" alt="صورة توضيحية للوحدة '+u.code+'" width="460" height="345" loading="lazy" decoding="async">'
    +'<span class="badge '+(u.deal==="sale"?"gold":"")+'">'+(u.deal==="sale"?"بيع":"إيجار")+'</span></a>'
    +'<div class="in">'
    +'<div class="top" style="display:flex;justify-content:space-between;align-items:center;gap:8px">'
    +'<span class="code" style="font-size:9px;letter-spacing:.16em;color:var(--bronze);direction:ltr">'+u.code+'</span>'
    +'<button class="fav" type="button" data-fav="'+u.code+'" aria-pressed="false" aria-label="حفظ الوحدة '+u.code+'" style="position:static">'+I.heart+'</button></div>'
    +'<h3><a href="'+BASE+'unit.html?id='+u.code+'">'+esc(s[1]+" "+u.size+" م² في "+a[1])+'</a></h3>'
    +'<div class="meta"><i>'+I.size+u.size+' م²</i>'+(u.beds?'<i>'+I.bed+u.beds+' غرف</i>':'')
    +'<i>'+I.pin+esc(a[1])+'</i><i>'+esc(s[1])+'</i></div>'
    +'<div class="p"><b>'+money(u)+'</b><span>'+n(pm2(u))+' ج.م/م²</span></div>'
    +'<div class="acts"><a class="btn sm" href="'+BASE+'unit.html?id='+u.code+'">تفاصيل الوحدة</a>'
    +'<a class="btn sm ghost" href="'+wa("أستفسر عن الوحدة "+u.code+" — "+a[1])+'" target="_blank" rel="noopener">'+I.wa+'كلّمنا</a></div>'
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
var feat=d.getElementById("featured");
if(feat){
  var sale=UNITS.filter(function(u){return u.deal==="sale";}).slice(0,6);
  feat.innerHTML=sale.map(cardHTML).join("");
  paintFavs();
}
var uc=d.getElementById("unitCount");
if(uc)uc.textContent=String(UNITS.length);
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
  var st={deal:qs.get("deal")||"sale",area:qs.get("area")||"all",sector:"all",pub:"all",sort:"new"};
  function apply(){
    var list=UNITS.filter(function(u){
      return u.deal===st.deal&&(st.area==="all"||u.area===st.area)&&(st.sector==="all"||u.sector===st.sector)&&(st.pub==="all"||u.publisher===st.pub);
    });
    if(st.sort==="price-asc")list.sort(function(a,b){return (a.price/a.size)-(b.price/b.size);});
    if(st.sort==="price-desc")list.sort(function(a,b){return (b.price/b.size)-(a.price/a.size);});
    if(st.sort==="size")list.sort(function(a,b){return b.size-a.size;});
    res.innerHTML=list.length?list.map(rowHTML).join(""):'<p class="sub" style="padding:28px 0">مفيش وحدات في الاختيار ده دلوقتي. جرّب منطقة تانية أو كلّمنا على واتساب.</p>';
    var c=d.getElementById("rcount");if(c)c.textContent=list.length+" وحدة في النموذج";
    var h=d.getElementById("rhead");
    if(h){h.textContent=(st.sector==="all"?"وحدات":sector(st.sector)[1])+" "+(st.deal==="sale"?"للبيع":"للإيجار")+" في "+(st.area==="all"?"كل المناطق":area(st.area)[1]);}
    paintFavs();paintMap();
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
  var id=new URLSearchParams(location.search).get("id")||"RT-101";
  var u=unitById(id)||UNITS[0];
  var a=area(u.area),s=sector(u.sector);
  var imgs=[u.img,"u1","u2","u3"].filter(function(v,i,arr){return arr.indexOf(v)===i;});
  d.getElementById("uCrumb").innerHTML='<a href="index.html">الرئيسية</a>'+I.arrow
    +'<a href="areas.html">المناطق</a>'+I.arrow
    +'<a href="areas/'+a[0]+'-'+u.deal+'.html">'+a[1]+'</a>'+I.arrow+'<span>'+u.code+'</span>';
  d.getElementById("uTitle").textContent=s[1]+" "+u.size+" م² في "+a[1];
  d.getElementById("uSub").textContent=u.code+" · "+(u.deal==="sale"?"بيع":"إيجار")+" · "+a[2];
  d.getElementById("uGal").innerHTML='<div class="main"><img id="uMain" src="'+BASE+'img/'+u.img+'.webp" alt="الوحدة '+u.code+'" width="920" height="575"><span class="badge sample">صورة توضيحية · بيانات تجريبية</span></div>'
    +'<div class="thumbs">'+imgs.map(function(k,i){
        return '<button type="button" data-img="'+k+'" aria-pressed="'+(i===0)+'"><img src="'+BASE+'img/'+k+'.webp" alt="" width="230" height="172" loading="lazy"></button>';
      }).join("")+'</div>';
  [].forEach.call(d.querySelectorAll("#uGal .thumbs button"),function(b){
    b.addEventListener("click",function(){
      d.getElementById("uMain").src=BASE+"img/"+b.getAttribute("data-img")+".webp";
      [].forEach.call(d.querySelectorAll("#uGal .thumbs button"),function(x){x.setAttribute("aria-pressed",String(x===b));});
    });
  });
  d.getElementById("uPrice").textContent=money(u);
  d.getElementById("uPm").textContent=n(pm2(u))+" ج.م للمتر · السعر ظاهر ومش بيتخبى";
  d.getElementById("uSpecs").innerHTML=
    '<div><span>المساحة</span><b>'+u.size+' م²</b></div>'
    +(u.beds?'<div><span>الغرف</span><b>'+u.beds+'</b></div>':'')
    +'<div><span>النوع</span><b>'+s[1]+'</b></div>'
    +'<div><span>المنطقة</span><b>'+a[1]+'</b></div>'
    +'<div><span>الدور</span><b>'+(u.floor===0?"أرضي":u.floor)+'</b></div>'
    +'<div><span>سنة التسليم</span><b>'+u.year+'</b></div>';
  d.getElementById("uVerify").innerHTML=verifyHTML(u);
  d.getElementById("uDl").innerHTML=
    '<div><dt>كود الوحدة</dt><b>'+u.code+'</b></div>'
    +'<div><dt>العملية</dt><b>'+(u.deal==="sale"?"بيع":"إيجار")+'</b></div>'
    +'<div><dt>القطاع</dt><b>'+s[1]+'</b></div>'
    +'<div><dt>المنطقة</dt><b>'+a[1]+'</b></div>'
    +'<div><dt>سعر المتر</dt><b>'+n(pm2(u))+' ج.م</b></div>';
  var p2=d.getElementById("uPrice2"),pm2b=d.getElementById("uPm2"),ct2=d.getElementById("uCta2");
  if(p2){p2.textContent=money(u);pm2b.textContent=n(pm2(u))+" ج.م/م²";}
  if(ct2)ct2.href=wa("أستفسر عن الوحدة "+u.code+" — "+a[1]);
  d.getElementById("uCta").href=wa("أستفسر عن الوحدة "+u.code+" — "+a[1]);
  d.getElementById("uFinish").href=wa("عايز أعرف تفاصيل خدمة التشطيب بالتقسيط للوحدة "+u.code);
  d.getElementById("uFees").innerHTML=
    '<div><dt>عمولة المالك</dt><b>0%</b></div>'
    +'<div><dt>مشتري إعادة البيع</dt><b>1% بعد إتمام الصفقة</b></div>'
    +'<div><dt>المستأجر</dt><b>نصف شهر بعد التعاقد</b></div>';
  var sim=d.getElementById("uSimilar");
  if(sim){
    sim.innerHTML=UNITS.filter(function(x){return x.code!==u.code&&x.deal===u.deal;}).slice(0,4).map(cardHTML).join("");
    paintFavs();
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
    var msg="وحدة جديدة على ريتيك\n"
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
  alb.innerHTML=list.length?list.map(cardHTML).join(""):'<p class="sub">مفيش وحدات في النموذج في المنطقة دي دلوقتي. سجّل وحدتك وبتنشر بعد المراجعة، أو كلّمنا على واتساب.</p>';
  var cnt=d.getElementById("areaCount");
  if(cnt)cnt.textContent=list.length+" وحدة في النموذج";
  paintFavs();
}
})();
