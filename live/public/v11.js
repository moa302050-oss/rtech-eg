/* R-TECH v11 — blueprint reproduction layer. Runs after v10.js.
   Puts back what the blueprint draws: «مالك موثّق» on every card and on the
   advertiser card, the card action row (تفاصيل / مشاركة / مقارنة), and the
   floating R-TECH assistant panel. Same components on mobile and desktop. */
(function(){
  var d=document,W=window;
  var R=W.RT10||{};

  var IC={
    share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.6 15.4 6.4M8.6 13.4l6.8 4.2"/></svg>',
    cmp:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/></svg>'
  };

  /* ---------- مالك موثّق on cards ---------- */
  function badges(){
    [].forEach.call(d.querySelectorAll(".mkchip"),function(el){
      if(el.getAttribute("data-v11")==="1")return;
      el.setAttribute("data-v11","1");
      el.textContent="مالك موثّق";
    });
  }

  /* ---------- card action row ---------- */
  function cardActs(){
    [].forEach.call(d.querySelectorAll(".card"),function(c){
      if(c.querySelector(".cact"))return;
      var code=c.getAttribute("data-card");if(!code)return;
      var body=c.querySelector(".body");if(!body)return;
      var acts=d.createElement("div");
      acts.className="cact";
      acts.innerHTML='<a class="btn gold sm" href="unit.html?id='+code+'">تفاصيل</a>'
        +'<button class="ic2" type="button" data-share="'+code+'" aria-label="مشاركة الوحدة '+code+'">'+IC.share+'</button>'
        +'<button class="ic2" type="button" data-cmp="'+code+'" aria-pressed="false" aria-label="مقارنة الوحدة '+code+'">'+IC.cmp+'</button>';
      body.appendChild(acts);
    });
  }
  d.addEventListener("click",function(e){
    var b=e.target.closest?e.target.closest("[data-share]"):null;
    if(!b)return;
    var code=b.getAttribute("data-share");
    var url=location.origin+location.pathname.replace(/[^/]*$/,"")+"unit.html?id="+code;
    var done=function(){
      if(R.toast)R.toast("اللينك اتنسخ — ابعته لأي حد يفتح الوحدة");
      else alert(url);
    };
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(done,function(){done();});
    }else{done();}
  });

  function watch(){
    badges();cardActs();
    if(!W.MutationObserver)return;
    var t=null;
    new MutationObserver(function(){
      if(t)return;
      t=setTimeout(function(){t=null;badges();cardActs();},60);
    }).observe(d.body,{childList:true,subtree:true});
  }

  /* ---------- advertiser card (blueprint owner card) ---------- */
  function ownerCard(){
    var el=d.getElementById("uOwner");
    if(!el)return;
    el.innerHTML='<div class="oh"><span class="av">R</span><div class="who">'
      +'<b>فريق R-TECH</b>'
      +'<span class="vbadge">✓ مالك موثّق</span>'
      +'<span class="since">المعلن والمستندات بيتراجعوا يدوي قبل المعاينة</span></div></div>'
      +'<a class="obtn" href="verify.html">عرض المزيد عن مالك العقار</a>'
      +'<p class="onote">الوحدة دي من إعلانات السوق، مش إعلان مباشر من المالك. لو عايز تعرف تفاصيل التحقق، صفحة التحقق فيها الخطوات كاملة.</p>';
  }

  /* ---------- floating assistant ---------- */
  function assistant(){
    var page=d.body.getAttribute("data-page")||"";
    if(page!=="units"&&page!=="unit")return;
    var a=d.createElement("aside");
    var narrow=W.matchMedia&&W.matchMedia("(max-width:999px)").matches;
    a.className="asst";a.id="asst";a.setAttribute("data-open",narrow?"0":"1");a.setAttribute("role","complementary");
    a.setAttribute("aria-label","مساعد R-TECH");
    a.innerHTML='<div class="ah"><span class="av">AI</span><div><b>R-TECH AI Assistant</b><span>مساعد ذكي</span></div>'
      +'<button class="x" type="button" data-asst="close" aria-label="إغلاق المساعد">✕</button></div>'
      +'<div class="ab"><p class="bub">مرحبا، أنا مساعد R-TECH الذكي. كيف يمكنني مساعدتك اليوم؟</p>'
      +'<div class="achips">'
      +'<button type="button" data-ask="similar">عرض خيارات مشابهة</button>'
      +'<button type="button" data-ask="fees">ما هي الرسوم؟</button>'
      +'<button type="button" data-ask="area">ابحث في نفس المنطقة</button>'
      +'<button type="button" data-ask="verify">إزاي بتتأكدوا من المالك؟</button>'
      +'</div>'
      +'<div class="ain"><input id="asstIn" type="text" placeholder="اكتب سؤالك..." aria-label="سؤالك للمساعد">'
      +'<button type="button" data-asst="send" aria-label="إرسال">➤</button></div>'
      +'<p class="alim">المساعد بيرد على أسئلة البيانات والرسوم بس. مش بيبعت رسائل عنك ولا بيعمل حجز.</p></div>';
    if(page==="unit"&&!narrow){
      var rail=d.querySelector("#main aside");
      if(rail){a.classList.add("inline");rail.appendChild(a);}
      else d.body.appendChild(a);
    }else d.body.appendChild(a);

    var fab=d.createElement("button");
    fab.type="button";fab.className="afab";fab.setAttribute("data-asst","open");
    fab.setAttribute("aria-label","افتح مساعد R-TECH");
    fab.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M21 11.5a8.4 8.4 0 0 1-12.5 7.4L3.5 20.5l1.6-4.9A8.4 8.4 0 1 1 21 11.5Z"/></svg>';
    d.body.appendChild(fab);

    var body=a.querySelector(".ab");
    function say(q,ans){
      var u=d.createElement("p");u.className="u";u.textContent=q;
      var b=d.createElement("p");b.className="bub";b.textContent=ans;
      var inp=body.querySelector(".ain");
      body.insertBefore(u,inp);body.insertBefore(b,inp);
      a.setAttribute("data-open","1");
    }
    function answer(k){
      var id=new URLSearchParams(location.search).get("id");
      var u=(R.units||[]).filter(function(x){return x.code===id;})[0];
      if(k==="similar"){
        var area=u?u.area:null;
        var n=(R.units||[]).filter(function(x){return x.deal===(u?u.deal:"sale")&&(!area||x.area===area);}).length;
        return "في "+(area?(R.areaName?R.areaName(area):area):"كل المناطق")+" فيه "+n+" وحدة معروضة دلوقتي. هتلاقيها تحت في «عقارات مشابهة».";
      }
      if(k==="fees"){
        return "على المالك ٠٪. على المشتري في إعادة البيع ١٪ بعد ما الصفقة تخلص. على المستأجر نص شهر بعد التعاقد. مفيش أي دفع على الموقع.";
      }
      if(k==="area"){
        return "افتح صفحة الوحدات وهي مفلترة على نفس المنطقة من اللينك اللي تحت. الفلاتر بتفضل معاك في العنوان.";
      }
      return "الفحص يدوي: بنراجع المعلن والمستندات قبل المعاينة. الوحدات اللي جاية من السوق مكتوب عليها إنها بيانات سوق.";
    }
    a.addEventListener("click",function(e){
      var t=e.target.closest("[data-ask],[data-asst]");
      if(!t)return;
      var act=t.getAttribute("data-asst");
      if(act==="close"){a.setAttribute("data-open","0");return;}
      if(act==="open"){a.setAttribute("data-open","1");return;}
      if(act==="send"){
        var inp=d.getElementById("asstIn");
        var q=(inp.value||"").trim();
        if(!q)return;
        inp.value="";
        say(q,"ده مساعد تجريبي بيرد على الأسئلة الجاهزة بس. جرّب الشيبس اللي فوق، أو كلّمنا على واتساب.");
        return;
      }
      say(t.textContent.trim(),answer(t.getAttribute("data-ask")));
    });
  }

  /* ---------- detail page: verified chip + price up top on mobile ---------- */
  function detailTweaks(){
    var utop=d.querySelector(".utop");
    if(utop&&!utop.querySelector(".vchip")){
      var t=utop.firstElementChild||utop;
      var c=d.createElement("span");c.className="vchip";c.textContent="مالك موثّق";
      t.insertBefore(c,t.firstChild);
    }
    var bb=d.querySelector("#main aside .buybox");
    if(bb&&bb.getAttribute("data-moved")!=="1"&&W.matchMedia&&W.matchMedia("(max-width:999px)").matches){
      var ul=d.querySelector(".ulayout");
      if(ul){bb.setAttribute("data-moved","1");ul.parentNode.insertBefore(bb,ul);}
    }
  }

  function boot(){watch();ownerCard();detailTweaks();assistant();}
  if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",boot);
  else boot();
  W.addEventListener("load",function(){badges();cardActs();ownerCard();detailTweaks();});
})();
