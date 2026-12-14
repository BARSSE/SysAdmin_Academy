(function(){var d=document,r=d.documentElement,K="sa-theme",t;try{t=localStorage.getItem(K)}catch(e){}
if(t)r.setAttribute("data-theme",t);
try{var pf=JSON.parse(localStorage.getItem("sa-pref")||"{}")||{};if(pf.fs==="large")r.setAttribute("data-fs","large");if(pf.anim==="off")r.setAttribute("data-anim","off");if(pf.bg==="off")r.setAttribute("data-bg","off")}catch(e){}
function cur(){return r.getAttribute("data-theme")||(matchMedia("(prefers-color-scheme:light)").matches?"light":"dark")}
d.addEventListener("DOMContentLoaded",function(){
var tl=d.querySelector(".tools"),b=d.createElement("button");b.className="themebtn";b.type="button";
function ic(){var l=cur()==="light";b.textContent=l?"🌙 Sombre":"☀️ Clair";b.setAttribute("aria-label",l?"Passer au thème sombre":"Passer au thème clair")}
b.onclick=function(){var n=cur()==="light"?"dark":"light";r.setAttribute("data-theme",n);try{localStorage.setItem(K,n)}catch(e){}ic();if(window.BG&&BG.refresh)BG.refresh()};
ic();if(tl)tl.appendChild(b);
var u=d.createElement("button");u.className="totop";u.type="button";u.textContent="↑";u.setAttribute("aria-label","Retour en haut");
u.onclick=function(){scrollTo({top:0,behavior:"smooth"})};d.body.appendChild(u);
addEventListener("scroll",function(){u.classList.toggle("show",scrollY>400)},{passive:true});
if(window.BG&&BG.refresh)BG.refresh()})})();

(function(){var d=document;
var PG=[["index.html","🏠","Accueil"],["cours.html","📚","Cours"],["exercices.html","🧪","Exercices"],["infos.html","🎓","Infos BTS"],["flashcards.html","🃏","Flashcards"],["glossaire.html","📖","Glossaire et ports"],["liens.html","🔗","Liens utiles"],["progression.html","📈","Ma progression"],["compte.html","👤","Mon compte"],["à-propos.html","💡","À propos"]];
d.addEventListener("DOMContentLoaded",function(){
var top=d.querySelector("header .top");if(!top)return;
var old=d.querySelector("header .nav");if(old)old.parentNode.removeChild(old);
var cur=decodeURIComponent(location.pathname.split("/").pop()||"index.html").normalize("NFC");
var mb=d.createElement("button");mb.type="button";mb.className="menubtn";mb.setAttribute("aria-label","Ouvrir le menu");mb.setAttribute("aria-expanded","false");mb.innerHTML="<span></span><span></span><span></span>";
var lg=top.querySelector("a"),hl=d.createElement("div");hl.className="hl";top.insertBefore(hl,top.firstChild);hl.appendChild(mb);if(lg)hl.appendChild(lg);
var ov=d.createElement("div");ov.className="dov";
var dr=d.createElement("nav");dr.className="drawer";dr.setAttribute("aria-label","Navigation du site");dr.setAttribute("aria-hidden","true");
var h='<div class="dh"><b>Menu</b><button type="button" class="dx" aria-label="Fermer le menu">✕</button></div>';
PG.filter(function(p){return p[0]!==cur}).forEach(function(p,i){h+='<a href="'+p[0]+'" style="--i:'+i+'"><span>'+p[1]+'</span>'+p[2]+'</a>'});
dr.innerHTML=h;d.body.appendChild(ov);d.body.appendChild(dr);
function op(o){dr.classList.toggle("open",o);ov.classList.toggle("open",o);dr.setAttribute("aria-hidden",o?"false":"true");mb.setAttribute("aria-expanded",o?"true":"false");d.body.classList.toggle("noscroll",o);if(o){var a=dr.querySelector("a");if(a)a.focus()}else mb.focus()}
mb.onclick=function(){op(true)};ov.onclick=function(){op(false)};dr.querySelector(".dx").onclick=function(){op(false)};
d.addEventListener("keydown",function(e){if(e.key==="Escape"&&dr.classList.contains("open"))op(false)});
});
var TK="sa-time",lastAct=Date.now();
["pointerdown","keydown","scroll","touchstart","mousemove"].forEach(function(e){addEventListener(e,function(){lastAct=Date.now()},{passive:true})});
setInterval(function(){if(d.visibilityState!=="visible"||Date.now()-lastAct>120000)return;var t;try{t=JSON.parse(localStorage.getItem(TK)||"{}")||{}}catch(e){t={}}var n=new Date(),k=n.getFullYear()+"-"+("0"+(n.getMonth()+1)).slice(-2)+"-"+("0"+n.getDate()).slice(-2);t[k]=(t[k]||0)+10;try{localStorage.setItem(TK,JSON.stringify(t))}catch(e){}},10000);
})();
