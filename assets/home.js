var WA_NUMBER = "201092694195";

var AREAS = [
 ["capital","العاصمة الإدارية","New Capital"],["mostakbal","مستقبل سيتي","Mostakbal City"],
 ["newcairo","القاهرة الجديدة","New Cairo"],["zayed","الشيخ زايد","Sheikh Zayed"],
 ["october","6 أكتوبر","6th of October"],["coast","الساحل الشمالي","North Coast"],
 ["sokhna","العين السخنة","Ain Sokhna"],["obour","العبور","Obour"],["shorouk","الشروق","Shorouk"]];
var SECTORS = [
 ["residential","سكني","Residential"],["commercial","تجاري","Commercial"],["admin","إداري","Administrative"],
 ["medical","طبي","Medical"],["hotel","فندقي","Hotel"],["coastal","ساحلي","Coastal"],["industrial","صناعي ومخازن","Industrial & warehouses"],
 ["land","أراضي","Land · sale only"]];
var UNITS = [
 {code:"RT-101",area:"newcairo",sector:"residential",deal:"sale",size:220,beds:3,img:"p1.jpg",price:11900000},
 {code:"RT-102",area:"newcairo",sector:"residential",deal:"sale",size:600,beds:5,img:"p2.jpg",price:29100000},
 {code:"RT-103",area:"newcairo",sector:"residential",deal:"rent",size:140,beds:3,img:"p6.jpg",price:29000},
 {code:"RT-104",area:"coast",sector:"residential",deal:"sale",size:95,beds:3,img:"r1.jpg",price:5400000},
 {code:"RT-105",area:"newcairo",sector:"commercial",deal:"sale",size:60,img:"p5.jpg",price:4600000},
 {code:"RT-106",area:"capital",sector:"admin",deal:"rent",size:220,beds:3,img:"p3.jpg",price:82000},
 {code:"RT-107",area:"capital",sector:"admin",deal:"sale",size:350,beds:4,img:"p7.jpg",price:22900000},
 {code:"RT-108",area:"coast",sector:"hotel",deal:"rent",size:200,beds:2,img:"p9.jpg",price:77000},
 {code:"RT-109",area:"coast",sector:"hotel",deal:"sale",size:160,beds:2,img:"r4.jpg",price:17400000},
 {code:"RT-110",area:"october",sector:"industrial",deal:"sale",size:1200,img:"p8.jpg",price:13700000},
 {code:"RT-111",area:"capital",sector:"land",deal:"sale",size:600,img:"p4.jpg",price:16500000},
 {code:"RT-112",area:"capital",sector:"residential",deal:"sale",size:150,beds:3,img:"p1.jpg",price:9000000},
 {code:"RT-113",area:"capital",sector:"residential",deal:"sale",size:450,beds:5,img:"p2.jpg",price:24100000},
 {code:"RT-114",area:"sokhna",sector:"residential",deal:"sale",size:120,beds:3,img:"r1.jpg",price:4300000},
 {code:"RT-115",area:"newcairo",sector:"commercial",deal:"sale",size:300,img:"p5.jpg",price:24500000},
 {code:"RT-116",area:"newcairo",sector:"admin",deal:"sale",size:120,beds:3,img:"p3.jpg",price:7700000},
 {code:"RT-117",area:"newcairo",sector:"admin",deal:"sale",size:240,beds:4,img:"p7.jpg",price:16400000},
 {code:"RT-118",area:"sokhna",sector:"hotel",deal:"sale",size:140,beds:2,img:"p9.jpg",price:9600000},
 {code:"RT-119",area:"sokhna",sector:"hotel",deal:"sale",size:160,beds:2,img:"r4.jpg",price:11700000},
 {code:"RT-120",area:"october",sector:"industrial",deal:"rent",size:2400,img:"p8.jpg",price:109000},
 {code:"RT-121",area:"capital",sector:"land",deal:"sale",size:2000,img:"p4.jpg",price:58500000},
 {code:"RT-122",area:"mostakbal",sector:"residential",deal:"sale",size:200,beds:3,img:"p1.jpg",price:9600000},
 {code:"RT-123",area:"mostakbal",sector:"residential",deal:"rent",size:600,beds:5,img:"p2.jpg",price:122500},
 {code:"RT-124",area:"capital",sector:"commercial",deal:"sale",size:120,img:"p5.jpg",price:11300000},
 {code:"RT-125",area:"mostakbal",sector:"admin",deal:"sale",size:220,beds:3,img:"p3.jpg",price:12300000},
 {code:"RT-126",area:"newcairo",sector:"medical",deal:"sale",size:120,beds:3,img:"p7.jpg",price:9500000},
 {code:"RT-127",area:"capital",sector:"hotel",deal:"sale",size:200,beds:2,img:"p9.jpg",price:23000000},
 {code:"RT-128",area:"obour",sector:"industrial",deal:"sale",size:600,img:"p8.jpg",price:5500000},
 {code:"RT-129",area:"newcairo",sector:"land",deal:"sale",size:1000,img:"p4.jpg",price:24100000},
 {code:"RT-130",area:"zayed",sector:"residential",deal:"rent",size:110,beds:3,img:"p1.jpg",price:21000},
 {code:"RT-131",area:"zayed",sector:"residential",deal:"sale",size:380,beds:5,img:"p2.jpg",price:19400000},
 {code:"RT-132",area:"mostakbal",sector:"commercial",deal:"sale",size:180,img:"p5.jpg",price:12800000},
 {code:"RT-133",area:"zayed",sector:"admin",deal:"sale",size:300,beds:3,img:"p3.jpg",price:18700000},
 {code:"RT-134",area:"newcairo",sector:"medical",deal:"sale",size:300,beds:5,img:"p7.jpg",price:21300000},
 {code:"RT-135",area:"newcairo",sector:"hotel",deal:"sale",size:110,beds:2,img:"p9.jpg",price:10400000},
 {code:"RT-136",area:"obour",sector:"industrial",deal:"rent",size:2000,img:"p8.jpg",price:73000},
 {code:"RT-137",area:"october",sector:"land",deal:"sale",size:400,img:"p4.jpg",price:8500000},
 {code:"RT-138",area:"october",sector:"residential",deal:"sale",size:150,beds:3,img:"p1.jpg",price:5900000},
 {code:"RT-139",area:"october",sector:"residential",deal:"sale",size:520,beds:5,img:"p2.jpg",price:21900000},
 {code:"RT-140",area:"zayed",sector:"commercial",deal:"rent",size:60,img:"p5.jpg",price:27000},
 {code:"RT-141",area:"october",sector:"admin",deal:"rent",size:120,beds:3,img:"p3.jpg",price:29500},
 {code:"RT-142",area:"capital",sector:"medical",deal:"sale",size:200,beds:3,img:"p7.jpg",price:16500000},
 {code:"RT-143",area:"mostakbal",sector:"hotel",deal:"rent",size:140,beds:2,img:"p9.jpg",price:48500},
 {code:"RT-144",area:"newcairo",sector:"industrial",deal:"sale",size:1200,img:"p8.jpg",price:17900000},
 {code:"RT-145",area:"zayed",sector:"land",deal:"sale",size:600,img:"p4.jpg",price:15700000},
 {code:"RT-146",area:"obour",sector:"residential",deal:"rent",size:110,beds:3,img:"p1.jpg",price:16000},
 {code:"RT-147",area:"october",sector:"commercial",deal:"sale",size:90,img:"p5.jpg",price:5500000},
 {code:"RT-148",area:"coast",sector:"admin",deal:"sale",size:180,beds:3,img:"p3.jpg",price:11700000},
 {code:"RT-149",area:"mostakbal",sector:"medical",deal:"sale",size:90,beds:3,img:"p7.jpg",price:6600000},
 {code:"RT-150",area:"zayed",sector:"hotel",deal:"sale",size:170,beds:2,img:"p9.jpg",price:14600000},
 {code:"RT-151",area:"capital",sector:"industrial",deal:"sale",size:1800,img:"p8.jpg",price:26100000},
 {code:"RT-152",area:"mostakbal",sector:"land",deal:"sale",size:800,img:"p4.jpg",price:17900000},
 {code:"RT-153",area:"shorouk",sector:"residential",deal:"sale",size:130,beds:3,img:"p1.jpg",price:5300000},
 {code:"RT-154",area:"coast",sector:"commercial",deal:"sale",size:120,img:"p5.jpg",price:9900000},
 {code:"RT-155",area:"sokhna",sector:"admin",deal:"sale",size:220,beds:3,img:"p3.jpg",price:10800000},
 {code:"RT-156",area:"zayed",sector:"medical",deal:"rent",size:120,beds:3,img:"p7.jpg",price:44500},
 {code:"RT-157",area:"october",sector:"hotel",deal:"sale",size:200,beds:2,img:"p9.jpg",price:15900000},
 {code:"RT-158",area:"mostakbal",sector:"industrial",deal:"sale",size:600,img:"p8.jpg",price:7800000},
 {code:"RT-159",area:"coast",sector:"land",deal:"sale",size:1000,img:"p4.jpg",price:27200000},
 {code:"RT-160",area:"sokhna",sector:"commercial",deal:"rent",size:180,img:"p5.jpg",price:64000},
 {code:"RT-161",area:"obour",sector:"admin",deal:"rent",size:300,beds:3,img:"p3.jpg",price:63000},
 {code:"RT-162",area:"october",sector:"medical",deal:"sale",size:150,beds:3,img:"p7.jpg",price:9600000},
 {code:"RT-163",area:"obour",sector:"hotel",deal:"rent",size:110,beds:2,img:"p9.jpg",price:29500},
 {code:"RT-164",area:"zayed",sector:"industrial",deal:"sale",size:900,img:"p8.jpg",price:10900000},
 {code:"RT-165",area:"sokhna",sector:"land",deal:"sale",size:400,img:"p4.jpg",price:6900000},
 {code:"RT-166",area:"obour",sector:"commercial",deal:"sale",size:60,img:"p5.jpg",price:3100000},
 {code:"RT-167",area:"shorouk",sector:"admin",deal:"sale",size:120,beds:3,img:"p3.jpg",price:5600000},
 {code:"RT-168",area:"coast",sector:"medical",deal:"sale",size:200,beds:3,img:"p7.jpg",price:14400000},
 {code:"RT-169",area:"shorouk",sector:"hotel",deal:"sale",size:140,beds:2,img:"p9.jpg",price:9500000},
 {code:"RT-170",area:"coast",sector:"industrial",deal:"sale",size:1200,img:"p8.jpg",price:17000000},
 {code:"RT-171",area:"obour",sector:"land",deal:"sale",size:600,img:"p4.jpg",price:10400000},
 {code:"RT-172",area:"shorouk",sector:"commercial",deal:"sale",size:90,img:"p5.jpg",price:5400000},
 {code:"RT-173",area:"sokhna",sector:"medical",deal:"rent",size:90,beds:3,img:"p7.jpg",price:26500},
 {code:"RT-174",area:"sokhna",sector:"industrial",deal:"sale",size:1800,img:"p8.jpg",price:19200000},
 {code:"RT-175",area:"shorouk",sector:"land",deal:"sale",size:800,img:"p4.jpg",price:15700000},
 {code:"RT-176",area:"obour",sector:"medical",deal:"sale",size:120,beds:3,img:"p7.jpg",price:6500000},
 {code:"RT-177",area:"shorouk",sector:"industrial",deal:"sale",size:600,img:"p8.jpg",price:5700000},
 {code:"RT-178",area:"shorouk",sector:"medical",deal:"sale",size:150,beds:3,img:"p7.jpg",price:7800000}
];

var ICONS={
 residential:'<path d="M4 11.5 12 4.4l8 7.1"/><path d="M6.6 10.2V20h10.8v-9.8"/><path d="M10.4 20v-4.6h3.2V20"/>',
 commercial:'<path d="M3.6 10V8.2L5.4 5h13.2l1.8 3.2V10"/><path d="M4.4 10v10h15.2V10"/><path d="M9 20v-5.4h6V20"/>',
 admin:'<path d="M3.6 20.4V7.6l6-2.8v15.6"/><path d="M9.6 20.4V10.2l8 2.6v7.6"/><path d="M6.4 9.2v.1M6.4 12.4v.1M6.4 15.6v.1M13.4 14.6v.1M13.4 17.6v.1"/>',
 medical:'<path d="M4.6 20.4V8.6L12 4.2l7.4 4.4v11.8"/><path d="M12 10.4v6.2M8.9 13.5h6.2"/>',
 hotel:'<path d="M4 20.4v-9.6h9.4a3.2 3.2 0 0 1 3.2 3.2v6.4"/><path d="M2.8 20.4h18.4"/><path d="M4 16.2h16.6"/><path d="M7.2 10.8V8.2h3.6v2.6"/>',
 coastal:'<path d="M12.4 20.4V11"/><path d="M12.4 11c-1.2-2.9-3.9-3.8-6.4-3"/><path d="M12.4 11c1.2-2.9 3.9-3.8 6.4-3"/><path d="M12.4 11c-2.4-.4-4.6.6-5.6 2.2"/><path d="M12.4 11c2.4-.4 4.6.6 5.6 2.2"/><path d="M3.4 20.4c2-1.1 4.2-1.1 6.2 0 2-1.1 4.2-1.1 6.2 0 1.6-.9 3.3-1.1 4.8-.6"/>',
 industrial:'<path d="M3.4 20.4V11l5 3.2V11l5 3.2V7.4h7.2v13z"/><path d="M14.4 11.6v.1M17.4 11.6v.1"/>',
 land:'<path d="M12 21c3.9-3.6 5.9-6.9 5.9-9.6a5.9 5.9 0 1 0-11.8 0C6.1 14.1 8.1 17.4 12 21z"/><circle cx="12" cy="11.2" r="2.1"/>'
};
var I={
 area:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 15v5h-5M4 15v5h5M20 9V4h-5"/></svg>',
 bed:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18v-9M3 13h18v5M21 18v-4.5a2.5 2.5 0 0 0-2.5-2.5H11V9h6"/><path d="M6.5 10.5h2"/></svg>',
 pin:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s6-5.4 6-10a6 6 0 1 0-12 0c0 4.6 6 10 6 10z"/><circle cx="12" cy="11" r="2"/></svg>'
};
var HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3S4.6 15.7 4.6 10.4A3.9 3.9 0 0 1 12 8.3a3.9 3.9 0 0 1 7.4 2.1c0 5.3-7.4 9.9-7.4 9.9z"/></svg>';

function $(id){return document.getElementById(id)}
function find(list,slug){for(var i=0;i<list.length;i++)if(list[i][0]===slug)return list[i];return [slug,slug,slug]}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function fmt(n){return new Intl.NumberFormat("en-US").format(n)}
function imgSrc(k){return (window.RTECH_IMG&&window.RTECH_IMG[k])||k}
function waLink(code){
  if(!WA_NUMBER)return "contact.html"+(code?"?unit="+encodeURIComponent(code):"");
  var t=code?"أستفسر عن الوحدة "+code:"أريد الاستفسار عن وحدة";
  return "https://wa.me/"+WA_NUMBER+"?text="+encodeURIComponent(t);
}
var arrow='<svg class="ic" aria-hidden="true"><use href="#i-arrow"/></svg>';

/* ---- search selects + land is sale only ---- */
(function(){
  var fa=$("fa"),fs=$("fs"),f=$("sf");
  AREAS.forEach(function(a){fa.add(new Option(a[1]+" / "+a[2],a[0]))});
  SECTORS.forEach(function(s){fs.add(new Option(s[1]+" / "+s[2],s[0]))});
  function sync(){
    var rent=f.deal.value==="rent",land=fs.querySelector('[value="land"]');
    if(land){land.disabled=rent}
    if(rent&&fs.value==="land")fs.value="";
  }
  f.addEventListener("change",sync);sync();
})();

/* ---- stats ---- */
(function(){
  var n=function(num,l,en){return '<div><b data-n="'+num+'">'+fmt(num)+'</b><span>'+l+'<i>'+en+'</i></span></div>'};
  $("stats").innerHTML=n(UNITS.length,"وحدة معروضة","Units listed")
    +n(AREAS.length,"منطقة","Areas")
    +n(SECTORS.length,"قطاع","Sectors");
})();

/* ---- favourites (local only) ---- */
var FAVS=(function(){
  try{return JSON.parse(localStorage.getItem("rtech_favs")||"[]")||[]}catch(e){return []}
})();
function isFav(c){return FAVS.indexOf(c)>-1}
function toggleFav(c){
  var i=FAVS.indexOf(c);
  if(i>-1)FAVS.splice(i,1);else FAVS.push(c);
  try{localStorage.setItem("rtech_favs",JSON.stringify(FAVS))}catch(e){}
}

/* ---- units ---- */
function unitHTML(u,lead){
  var a=find(AREAS,u.area),s=find(SECTORS,u.sector);
  var deal=u.deal==="sale"?"للبيع":"للإيجار";
  var href="unit.html?id="+encodeURIComponent(u.code);
  var specs='<div class="specs">'
    +(u.size?'<span>'+I.area+'<bdi>'+esc(u.size)+'</bdi> م²</span>':'')
    +(u.beds?'<span>'+I.bed+'<bdi>'+esc(u.beds)+'</bdi> غرف</span>':'')
    +'<span>'+I.pin+esc(a[1])+'</span></div>';
  return '<article class="card'+(lead?' lead':'')+'">'
   +'<div class="phw"><a href="'+href+'" tabindex="-1" aria-hidden="true"><img alt="" loading="lazy" src="'+esc(imgSrc(u.img||""))+'"></a>'
     +'<span class="pill">'+deal+'</span>'
     +'<button class="heart" type="button" aria-pressed="'+(isFav(u.code)?"true":"false")+'" aria-label="حفظ الوحدة '+esc(u.code)+'" data-code="'+esc(u.code)+'">'+HEART+'</button></div>'
   +'<div class="body">'
     +'<div class="kick"><span>'+esc(u.code)+'</span><span class="dot"></span><span class="smp">بيانات تجريبية</span></div>'
     +'<h3><a href="'+href+'">'+esc(s[1])+' في '+esc(a[1])+'</a></h3>'
     +specs
     +'<div class="price"><i>EGP</i><b>'+fmt(u.price)+'</b></div>'
     +'<div class="acts"><a class="btn" href="'+waLink(u.code)+'"><svg class="ic" aria-hidden="true"><use href="#i-chat"/></svg>تواصل</a>'
     +'<a class="lnk" href="'+href+'" data-prop="'+esc(u.code)+'">التفاصيل'+arrow+'</a></div>'
   +'</div></article>';
}
(function(){
  var FEATURED="RT-102";
  var list=UNITS.slice(0,5).sort(function(x,y){return (y.code===FEATURED?1:0)-(x.code===FEATURED?1:0)}),box=$("units");
  if(!list.length){box.innerHTML='<p>لا توجد وحدات معروضة الآن.</p>';return}
  var html=unitHTML(list[0],true);
  if(list.length>1)html+='<div class="rows">'+list.slice(1).map(function(u){return unitHTML(u,false)}).join("")+'</div>';
  box.innerHTML=html;
  [].forEach.call(box.querySelectorAll(".phw"),function(ph){
    var im=ph.querySelector("img");
    function bad(){ph.style.background="repeating-linear-gradient(135deg,#13293F 0 12px,#0E2237 12px 13px)";im.remove()}
    if(!(im.complete&&im.naturalWidth)){im.addEventListener("error",bad)}
  });
  box.addEventListener("click",function(e){
    var b=e.target.closest?e.target.closest(".heart"):null;
    if(!b)return;
    e.preventDefault();
    var c=b.getAttribute("data-code");
    toggleFav(c);
    b.setAttribute("aria-pressed",isFav(c)?"true":"false");
  });
})();

/* ---- sectors ---- */
$("sectors").innerHTML=SECTORS.map(function(s){
  var q=s[0]==="land"?"?sector=land&deal=sale":"?sector="+s[0];
  return '<li><a class="stile" href="listings.html'+q+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+(ICONS[s[0]]||"")+'</svg>'
    +'<b>'+s[1]+'</b><span>'+s[2]+'</span></a></li>';
}).join("");

/* ---- areas ---- */
(function(){
  var counts={};UNITS.forEach(function(u){counts[u.area]=(counts[u.area]||0)+1});
  $("areas").innerHTML=AREAS.map(function(a,i){
    var c=counts[a[0]]||0;
    return '<li><a href="listings.html?area='+a[0]+'"><span class="n">'+("0"+(i+1)).slice(-2)+'</span>'
      +'<span class="nm"><b>'+a[1]+'</b><span>'+a[2]+'</span></span>'
      +'<span class="ct">'+c+' وحدة</span>'+arrow+'</a></li>';
  }).join("");
})();

/* ---- schematic map: R pins, area chips, docked unit card ---- */
(function(){
  var P={"coast":[66,44],"zayed":[80,112],"october":[52,152],"obour":[205,92],"shorouk":[245,122],
         "newcairo":[190,146],"mostakbal":[272,160],"capital":[302,104],"sokhna":[298,192]};
  var L={"coast":[0,36],"zayed":[0,36],"october":[0,36],"obour":[0,36],"shorouk":[0,36],
         "newcairo":[0,36],"mostakbal":[0,37],"capital":[0,36],"sokhna":[0,33]};
  var hx=150,hy=120,h="";
  AREAS.forEach(function(a){
    var p=P[a[0]];if(!p)return;
    var dx=p[0]-hx,dy=p[1]-hy,mx=hx+dx/2,my=hy+dy/2;
    h+='<path class="arc" d="M'+hx+' '+hy+' Q'+(mx-dy*0.16).toFixed(1)+' '+(my+dx*0.16).toFixed(1)+' '+p[0]+' '+p[1]+'"/>';
  });
  AREAS.forEach(function(a){
    var p=P[a[0]];if(!p)return;
    var l=L[a[0]]||[0,36];
    h+='<a href="listings.html?area='+a[0]+'"><title>'+a[1]+' / '+a[2]+'</title>'
      +'<g class="pin" transform="translate('+p[0]+','+p[1]+')"><path d="M0 0c-4.6 0-8.2 3.4-8.2 7.7C-8.2 13.3 0 20.5 0 20.5s8.2-7.2 8.2-12.8C8.2 3.4 4.6 0 0 0z"/>'
      +'<text x="0" y="9.4" text-anchor="middle">R</text></g>'
      +'<rect class="chip" x="0" y="0" width="0" height="15" rx="7.5"/>'
      +'<text class="lbl" x="'+(p[0]+l[0])+'" y="'+(p[1]+l[1])+'" text-anchor="middle">'+a[1]+'</text></a>';
  });
  $("map").innerHTML=h;
  function chips(){
    [].forEach.call($("map").querySelectorAll("a"),function(a){
      var t=a.querySelector("text.lbl"),r=a.querySelector("rect.chip");
      if(!t||!r)return;
      var w=60;try{w=t.getComputedTextLength()+16}catch(e){}
      var x=+t.getAttribute("x"),y=+t.getAttribute("y");
      r.setAttribute("x",(x-w/2).toFixed(1));r.setAttribute("y",(y-10.5).toFixed(1));r.setAttribute("width",w.toFixed(1));
    });
  }
  chips();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(chips);
  var seg=$("mapseg");
  function card(deal){
    var u=null,i;
    for(i=0;i<UNITS.length;i++){if(deal==="all"||UNITS[i].deal===deal){u=UNITS[i];break}}
    if(!u)u=UNITS[0];
    var ua=find(AREAS,u.area),us=find(SECTORS,u.sector),href="unit.html?id="+encodeURIComponent(u.code);
    $("mapcard").innerHTML='<a class="mcimg" href="'+href+'"><img src="'+esc(imgSrc(u.img||""))+'" alt="">'
      +'<div><b>'+esc(us[1])+' في '+esc(ua[1])+'</b><span>EGP '+fmt(u.price)+'</span></div></a>'
      +'<a class="mcbtn" href="'+href+'">عرض التفاصيل</a>';
  }
  seg.addEventListener("click",function(e){
    var b=e.target.closest?e.target.closest("button"):null;if(!b)return;
    [].forEach.call(seg.querySelectorAll("button"),function(x){x.classList.remove("on")});
    b.classList.add("on");card(b.getAttribute("data-deal"));
  });
  card("all");
})();

$("wa").href=waLink("");

/* ---- motion layer: reveal, parallax, counters, header ---- */
(function(){
  var root=document.documentElement;
  if(!root.classList.contains("js"))return;            /* reduced motion: static page */
  var raf=window.requestAnimationFrame||function(f){return setTimeout(f,16)};

  /* map pin stagger */
  [].forEach.call(document.querySelectorAll(".mapbox a"),function(a,i){a.style.setProperty("--pd",(i*70)+"ms")});

  /* reveal once */
  if(!("IntersectionObserver" in window))return;
  function mark(sel,step){
    [].forEach.call(document.querySelectorAll(sel),function(el,i){
      el.classList.add("rv");
      if(step)el.style.setProperty("--d",((i%step)*70)+"ms");
    });
  }
  mark(".sec-head .kick,.sec-head h2,.sec-head .sub,.sec-head .more",1);
  mark(".sec-head .ob",0);
  mark(".eyebrow",0);
  mark(".pillar",2); mark(".stile",2); mark(".card",3); mark(".alist li",3);
  mark(".fee",2); mark(".steps li",1); mark(".band-in>div",1); mark(".bandline",0);
  mark(".mapbox",0); mark(".ctin>div",1); mark("#stats>div",1);
  mark(".ai-form",0); mark(".ai-copy>p",0); mark(".fgrid>div",1);

  function countUp(el){
    var target=+el.getAttribute("data-n")||0,t0=0,dur=900;
    function step(t){
      if(!t0)t0=t;
      var p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,3);
      el.textContent=fmt(Math.round(target*e));
      if(p<1)raf(step);else el.textContent=fmt(target);
    }
    raf(step);
  }

  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting)return;
      var el=en.target;
      el.classList.add("in");
      if(el.classList.contains("sec-head")){var ob=el.querySelector(".ob");if(ob)ob.classList.add("in")}
      if(el.id==="stats"||el.parentNode&&el.parentNode.id==="stats"&&el.hasAttribute("data-n")){}
      io.unobserve(el);
    });
  },{rootMargin:"0px 0px -6% 0px",threshold:.15});
  [].forEach.call(document.querySelectorAll(".rv"),function(el){io.observe(el)});

  var stats=document.getElementById("stats");
  if(stats){
    var so=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(!en.isIntersecting)return;
        [].forEach.call(stats.querySelectorAll("b[data-n]"),function(b){countUp(b)});
        so.unobserve(stats);
      });
    },{threshold:.4});
    so.observe(stats);
  }

  /* hero parallax + header condense, one rAF per frame */
  var hero=document.querySelector(".hero"),ph=document.querySelector(".hb-ph"),
      hi=document.querySelector(".hb-hi"),art=document.querySelector(".heroart img"),
      top=document.querySelector(".top"),tick=false,cond=false;
  function apply(){
    var y=window.pageYOffset||root.scrollTop||0;
    if(top){var want=y>24;if(want!==cond){cond=want;top.classList.toggle("sc",want)}}
    if(!hero)return;
    var h=hero.offsetHeight;
    if(y>h+80)return;
    if(ph)ph.style.transform="translate3d(0,"+(y*0.16).toFixed(1)+"px,0) scale(1.06)";
    if(hi)hi.style.transform="translate3d(0,"+(y*0.30).toFixed(1)+"px,0)";
    if(art)art.style.transform="translate3d(0,"+(y*-0.05).toFixed(1)+"px,0)";
  }
  window.addEventListener("scroll",function(){
    if(!tick){tick=true;raf(function(){tick=false;apply()})}
  },{passive:true});
  apply();
})();

/* ---- owner submission + property details modals ---- */
(function(){
  var om=$("ownerModal"),pm=$("propModal"),last=null;
  function lock(on){document.documentElement.style.overflow=on?"hidden":""}
  function open(m,trigger){
    last=trigger||document.activeElement;
    m.classList.add("on");lock(true);
    var f=m.querySelector("input,textarea,select");
    if(f)setTimeout(function(){try{f.focus({preventScroll:true})}catch(e){}},150);
  }
  function close(m){
    if(!m||!m.classList.contains("on"))return;
    m.classList.remove("on");lock(false);
    if(last&&last.focus)try{last.focus({preventScroll:true})}catch(e){}
  }
  function fill(code){
    var u=null,i;
    for(i=0;i<UNITS.length;i++)if(UNITS[i].code===code){u=UNITS[i];break}
    if(!u)return false;
    var a=find(AREAS,u.area),s=find(SECTORS,u.sector);
    $("pmT").textContent=s[1]+" في "+a[1];
    var meta='<span>'+esc(u.code)+'</span><span>'+(u.deal==="sale"?"للبيع":"للإيجار")+'</span>';
    if(u.size)meta+='<span>'+esc(u.size)+' م²</span>';
    if(u.beds)meta+='<span>'+esc(u.beds)+' غرف</span>';
    meta+='<span>'+esc(a[1])+'</span>';
    $("pmMeta").innerHTML=meta;
    $("pmPrice").innerHTML='<i>EGP</i>'+fmt(u.price)+(u.deal==="rent"?' <small>/ شهر</small>':'');
    $("pmStat").innerHTML='<b>قيد المراجعة</b> · بيانات تجريبية لحد ما المالك يوثّق الوحدة';
    $("pmWa").href=waLink(u.code);
    $("pmFull").href="unit.html?id="+encodeURIComponent(u.code);
    return true;
  }
  window.RT_PROP=function(code,trigger){if(fill(code))open(pm,trigger)};

  document.addEventListener("click",function(e){
    if(!e.target||!e.target.closest)return;
    var ow=e.target.closest("[data-owner]");
    if(ow){e.preventDefault();open(om,ow);return}
    var pr=e.target.closest("[data-prop]");
    if(pr){e.preventDefault();if(fill(pr.getAttribute("data-prop")))open(pm,pr);return}
    var cl=e.target.closest("[data-close]");
    if(cl){e.preventDefault();close(cl.closest(".modal"));return}
    if(e.target.classList&&e.target.classList.contains("modal"))close(e.target);
  });
  document.addEventListener("keydown",function(e){
    if(e.key!=="Escape")return;
    if(pm.classList.contains("on"))close(pm);else if(om.classList.contains("on"))close(om);
  });

  var form=$("ownerForm");
  if(form)form.addEventListener("submit",function(e){
    e.preventDefault();
    var f=e.target,v={},k=["name","phone","op","area","type","price","details"],i;
    for(i=0;i<k.length;i++)v[k[i]]=(f.elements[k[i]]&&f.elements[k[i]].value||"").trim();
    if(v.name.length<2||v.phone.replace(/\D/g,"").length<8){$("ownerErr").classList.add("on");return}
    $("ownerErr").classList.remove("on");
    var msg="طلب إضافة وحدة — ريتيك\nالاسم: "+v.name+"\nالهاتف: "+v.phone
      +"\nالعملية: "+v.op
      +(v.area?"\nالمنطقة: "+v.area:"")
      +"\nنوع العقار: "+v.type
      +(v.price?"\nالسعر المطلوب: "+v.price:"")
      +(v.details?"\nالتفاصيل: "+v.details:"")
      +"\n\n(المالك لا يدفع عمولة. الطلب يمر بمراجعة قبل النشر.)";
    var url=WA_NUMBER?"https://wa.me/"+WA_NUMBER+"?text="+encodeURIComponent(msg):"contact.html";
    $("ownerFallback").href=url;
    $("ownerOk").classList.add("on");
    setTimeout(function(){try{$("ownerOk").scrollIntoView({block:"nearest"})}catch(err){}},80);
    try{window.open(url,"_blank","noopener")}catch(err){}
  });
})();

/* ---- AI matching: keyword match over the sample units (no model, no backend) ---- */
(function(){
  var out=$("aiout"),btn=$("aigo"),ta=$("aiq");
  if(!out||!btn||!ta)return;
  function N(s){
    return String(s||"").toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g,"")
      .replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")
      .replace(/[٠-٩]/g,function(d){return String("٠١٢٣٤٥٦٧٨٩".indexOf(d))})
      .replace(/[^\u0600-\u06FF0-9a-z\s]/g," ")
      .replace(/\s+/g," ").trim();
  }
  var AH=[["التجمع","newcairo"],["القاهرة الجديدة","newcairo"],["العاصمة","capital"],["الادارية","capital"],
    ["مستقبل","mostakbal"],["الشروق","shorouk"],["شروق","shorouk"],["العبور","obour"],["عبور","obour"],
    ["اكتوبر","october"],["زايد","zayed"],["الساحل","coast"],["ساحل","coast"],["سخنة","sokhna"],["السخنة","sokhna"]]
    .map(function(h){return [N(h[0]),h[1]]});
  var SH=[["سكني","residential"],["شقة","residential"],["فيلا","residential"],["بيت","residential"],["شقق","residential"],
    ["تجاري","commercial"],["محل","commercial"],["اداري","admin"],["مكتب","admin"],["مكاتب","admin"],
    ["طبي","medical"],["عيادة","medical"],["فندقي","hotel"],["ساحلي","coastal"],["شاليه","coastal"],["بحر","coastal"],
    ["صناعي","industrial"],["مخزن","industrial"],["ارض","land"],["اراضي","land"],["قطعة","land"]]
    .map(function(h){return [N(h[0]),h[1]]});

  function parse(q){
    var t=N(q),o={area:null,sector:null,deal:null,price:null,beds:null,any:false},i;
    for(i=0;i<AH.length;i++)if(t.indexOf(AH[i][0])>-1){o.area=AH[i][1];o.any=true}
    for(i=0;i<SH.length;i++)if(t.indexOf(SH[i][0])>-1){o.sector=SH[i][1];o.any=true}
    if(/ايجار|rent|شهري|شهر/.test(t)){o.deal="rent";o.any=true}
    if(/بيع|شرا|تمليك|sale/.test(t)){o.deal="sale";o.any=true}
    var bm=t.match(/(\d+)\s*(?:غرف|غرفه|اوض|اوضه|نوم)/);
    if(bm){o.beds=+bm[1];o.any=true}
    var mil=t.match(/(\d+(?:[.,]\d+)?)\s*(?:مليون|مليونين|m)/);
    if(mil){o.price=Math.round(parseFloat(mil[1].replace(",","."))*1e6);o.any=true}
    else{var th=t.match(/(\d[\d,]{2,})\s*(?:الف|k)?/);if(th){var v=+th[1].replace(/,/g,"");if(v>=100000){o.price=v;o.any=true}}}
    return o;
  }

  function run(){
    var q=ta.value.trim();
    if(!q){out.innerHTML='<p>اكتب وصف الوحدة اللي بتدور عليها الأول.</p>';return}
    var o=parse(q);
    if(!o.any){
      out.innerHTML='<p class="hint">مش قادر أقرأ طلبك</p><p>الوصف مفيهوش حاجة أعرف أطابقها. جرّب تكتب المنطقة (التجمع، العاصمة، الساحل)، أو القطاع (سكني، إداري)، أو الميزانية (6 مليون).</p>';
      return;
    }
    var scored=[],i,u,a,s;
    for(i=0;i<UNITS.length;i++){
      u=UNITS[i];var sc=0;
      if(o.area&&u.area===o.area)sc+=4;
      if(o.sector&&u.sector===o.sector)sc+=3;
      if(o.deal&&u.deal===o.deal)sc+=2;
      if(o.beds&&+u.beds===o.beds)sc+=2;
      if(o.price&&u.deal==="sale"){var r=u.price/o.price;if(r>=.75&&r<=1.25)sc+=4;else if(r>=.5&&r<=1.6)sc+=2}
      if(sc>0)scored.push([sc,u]);
    }
    scored.sort(function(x,y){return y[0]-x[0]});
    var top=scored.slice(0,3);
    if(!top.length){
      out.innerHTML='<p class="hint">مفيش مطابقة</p><p>مفيش وحدة في العينة الحالية تطابق الوصف ده. جرّب تشيل شرط أو تغيّره، أو كلّمنا على واتساب نقولك أول ما تنزل وحدة زيها.</p>';
      return;
    }
    var rows=top.map(function(p,j){
      var u=p[1],a=find(AREAS,u.area),s=find(SECTORS,u.sector);
      return '<li style="--i:'+j+'"><div><b>'+esc(s[1])+' في '+esc(a[1])+'</b>'
        +'<small>'+esc(u.code)+(u.size?' · '+esc(u.size)+' م²':'')+(u.beds?' · '+esc(u.beds)+' غرف':'')+'</small></div>'
        +'<span class="mp">EGP '+fmt(u.price)+'</span>'
        +'<button type="button" data-prop="'+esc(u.code)+'">التفاصيل</button></li>';
    }).join("");
    out.innerHTML='<p class="hint">أقرب '+(top.length===1?"وحدة":top.length+" وحدات")+' من العينة المعروضة</p><p>دي أقرب حاجة عندنا، ومش بالضرورة مطابقة لكل اللي كتبته.</p>'
      +'<ul class="mres">'+rows+'</ul>';
  }
  btn.addEventListener("click",run);
  ta.addEventListener("keydown",function(e){if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();run()}});
})();
