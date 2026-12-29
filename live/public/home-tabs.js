(function(){
  var tabs=document.getElementById("htabs"),inp=document.getElementById("dealInput"),note=document.getElementById("projNote");
  if(!tabs)return;
  tabs.addEventListener("click",function(e){
    var b=e.target.closest("[data-htab]");if(!b)return;
    var k=b.getAttribute("data-htab");
    [].forEach.call(tabs.querySelectorAll("[data-htab]"),function(x){x.setAttribute("aria-selected",String(x===b));});
    inp.value=(k==="projects")?"sale":k;
    note.style.display=(k==="projects")?"block":"none";
  });
})();
