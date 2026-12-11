/* Séquence d'intro de l'accueil : une seule fois par visite (sessionStorage),
   désactivée si prefers-reduced-motion ou si les animations sont coupées dans le compte. */
(function(){
  var r=document.documentElement,K="sa-intro";
  try{
    if(matchMedia("(prefers-reduced-motion:reduce)").matches||r.getAttribute("data-anim")==="off")return;
    if(sessionStorage.getItem(K))return;
    sessionStorage.setItem(K,"1");
  }catch(e){return}
  r.classList.add("intro");
  /* une fois la séquence terminée, on retire les calques d'effets */
  setTimeout(function(){r.classList.add("intro-done")},3800);
})();
