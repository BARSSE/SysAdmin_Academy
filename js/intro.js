/* Séquence d'intro de l'accueil : rejouée à chaque chargement et à chaque retour sur la page.
   Désactivée si prefers-reduced-motion ou si les animations sont coupées dans le compte. */
(function(){
  var r=document.documentElement;
  try{
    if(matchMedia("(prefers-reduced-motion:reduce)").matches||r.getAttribute("data-anim")==="off")return;
  }catch(e){return}
  r.classList.add("intro");
  /* une fois la séquence terminée, on retire les calques d'effets */
  setTimeout(function(){r.classList.add("intro-done")},3800);
  /* retour sur la page via le bouton « précédent » (page restaurée depuis le cache) : on relance tout */
  addEventListener("pageshow",function(e){if(e.persisted)location.reload()});
})();
