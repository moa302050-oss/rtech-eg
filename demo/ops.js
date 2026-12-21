/* Demo · internal operations screen. All rows are demo data. */
(function(){
"use strict";
var d=document;
var ST={received:["تم الاستلام","received"],contacting:["جاري التواصل","contacting"],
  confirmed:["تم التأكيد","confirmed"],published:["منشور","published"],rejected:["مرفوض","rejected"]};
var ROWS=[
  {code:"RT-R-1042",area:"القاهرة الجديدة",unit:"شقة 180 م² · 3 غرف",st:"received",who:"—"},
  {code:"RT-R-1041",area:"الشيخ زايد",unit:"شقة 200 م² · 3 غرف",st:"contacting",who:"سلمى"},
  {code:"RT-R-1039",area:"العاصمة الإدارية",unit:"مكتب 95 م²",st:"confirmed",who:"أحمد"},
  {code:"RT-R-1036",area:"6 أكتوبر",unit:"شقة 145 م² · 3 غرف",st:"published",who:"منى"},
  {code:"RT-R-1033",area:"العبور",unit:"محل 60 م²",st:"rejected",who:"سلمى"}
];
var ROLE={admin:["نشر","استكمال","رفض"],intake:["استكمال"],contact:["استكمال"],
  quality:["استكمال","رفض"],content:["نشر"]};
var role="admin";

function toast(msg){
  var t=d.getElementById("vtoast");
  if(!t){t=d.createElement("div");t.id="vtoast";t.style.cssText=
    "position:fixed;inset-block-end:88px;inset-inline:16px;max-width:420px;margin:auto;z-index:99;"+
    "background:#0A1526;color:#fff;padding:11px 15px;border-radius:12px;font:600 12.5px var(--disp);"+
    "text-align:center;box-shadow:0 18px 40px -22px rgba(10,21,38,.8);transition:opacity .2s";d.body.appendChild(t);}
  t.textContent=msg;t.style.opacity="1";
  clearTimeout(t._h);t._h=setTimeout(function(){t.style.opacity="0";},2200);
}

function paint(){
  var body=d.getElementById("opsRows");
  body.innerHTML=ROWS.map(function(r,i){
    var s=ST[r.st];
    var acts=[];
    if(r.st!=="published"&&r.st!=="rejected"){
      acts.push('<button class="ok" data-i="'+i+'" data-act="publish"'+(ROLE[role].indexOf("نشر")<0?" disabled":"")+'>اعتماد النشر</button>');
      acts.push('<button class="warn" data-i="'+i+'" data-act="complete"'+(ROLE[role].indexOf("استكمال")<0?" disabled":"")+'>طلب استكمال</button>');
      acts.push('<button class="bad" data-i="'+i+'" data-act="reject"'+(ROLE[role].indexOf("رفض")<0?" disabled":"")+'>رفض بسبب</button>');
    } else {
      acts.push('<span style="font-size:11px;color:var(--mut2)">مقفول</span>');
    }
    return '<tr><td class="code" data-l="الطلب">'+r.code+'</td>'
      +'<td data-l="المنطقة">'+r.area+'</td><td data-l="الوحدة">'+r.unit+'</td>'
      +'<td data-l="الحالة"><span class="st '+s[1]+'">'+s[0]+'</span></td>'
      +'<td data-l="المسؤول">'+r.who+'</td>'
      +'<td data-l="إجراء"><div class="opsact">'+acts.join("")+'</div></td></tr>';
  }).join("");
  var open=ROWS.filter(function(r){return r.st!=="published"&&r.st!=="rejected";}).length;
  var pub=ROWS.filter(function(r){return r.st==="published";}).length;
  d.getElementById("opsOpen").textContent=open;
  d.getElementById("opsPub").textContent=pub;
}

d.addEventListener("click",function(e){
  var b=e.target.closest?e.target.closest("button"):null;
  if(!b)return;
  if(b.classList.contains("role")){
    role=b.getAttribute("data-role");
    [].forEach.call(d.querySelectorAll(".role"),function(x){
      x.setAttribute("aria-pressed",x===b?"true":"false");});
    var hints={admin:"صلاحيات كاملة",intake:"تسجيل الطلبات بس",contact:"تأكيد بيانات المالك",
      quality:"تدقيق الصور والوصف والتكرار",content:"اعتماد النشر والإيقاف"};
    d.getElementById("roleHint").textContent=hints[role];
    paint();
    toast("الدور اتغير: "+b.textContent);
    return;
  }
  if(b.hasAttribute("data-act")){
    var i=+b.getAttribute("data-i"),a=b.getAttribute("data-act"),r=ROWS[i];
    if(a==="publish"){r.st="published";r.who="منى";toast("اتنشر "+r.code+" · اتسجل في سجل التدقيق");}
    if(a==="complete"){r.st="contacting";toast("طلب استكمال اتبعت للمالك على واتساب");}
    if(a==="reject"){r.st="rejected";toast("الرفض اتسجل مع السبب واتبلغ المالك");}
    paint();
    return;
  }
  if(b.id==="opsDeals"){toast("سجل الصفقات مقيد: الطلب بيتبعت للمشرف، وكل قراءة بتتسجل");return;}
});

d.addEventListener("change",function(e){
  if(e.target.closest&&e.target.closest("#opsCheck")){
    var all=[].slice.call(d.querySelectorAll("#opsCheck input"));
    var n=all.filter(function(x){return x.checked;}).length;
    var hint=d.getElementById("checkHint");
    hint.textContent=n===all.length?"كل البنود اتظبطت. النشر متاح.":
      (n+" من "+all.length+" اتظبطوا. النشر بيتفتح لما الستة يخلصوا.");
  }
});

paint();
})();
