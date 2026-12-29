(function(){
  var apply=document.getElementById("fapply"),close=document.getElementById("fclose");
  if(apply)apply.addEventListener("click",function(){if(close)close.click();});
  var vl=document.getElementById("vlist"),vm=document.getElementById("vmap"),rg=document.getElementById("rgrid");
  if(vl&&vm&&rg){
    vl.addEventListener("click",function(){rg.classList.remove("mapview");});
    vm.addEventListener("click",function(){rg.classList.add("mapview");});
  }
})();
