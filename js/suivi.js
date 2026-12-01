(function(){
var B=[["b1","B1","Support et mise à disposition de services informatiques","U5 · E5 · coef 4",4,"q","sisr"],["b2","B2","Administration des systèmes et des réseaux (SISR)","U6 · E6 · coef 4",4,"q","sisr"],["b3","B3","Cybersécurité des services informatiques (SISR)","U7 · E7 · coef 4",4,"q","sisr"],["b4","B4","Culture générale et expression","U1 · E1 · coef 2",2,"m"],["b5","B5","Expression et communication en langue anglaise","U2 · E2 · coef 2",2,"m"],["b6","B6","Mathématiques pour l’informatique","U3 · E3 · coef 3",3,"q","mathinfo"],["b7","B7","Culture économique, juridique et managériale","U4 · E4 · coef 3",3,"q","cejm"]];
var K="sa-suivi",$=function(i){return document.getElementById(i)},rows=$("sv"),RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function LS(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}}
var S=LS(K)||{},P=LS("sa-pool")||{},R=LS("sa-res")||{},V={};
function sv(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
function stat(b){var pool=P[b]||0,ok=0,ans=0;Object.keys(R).forEach(function(k){if(R[k].b===b){ans++;if(R[k].ok)ok++}});ok=Math.min(ok,pool||ok);return{pool:pool,ok:ok,ans:ans,v:pool?Math.min(100,Math.round(100*ok/pool)):0}}
rows.innerHTML=B.map(function(b,i){var q=b[5]==="q";return '<div class="srow" style="--i:'+i+'" data-k="'+b[0]+'"><div class="sh"><span class="sl"><b>'+b[1]+'</b> — '+b[2]+'<small>'+b[3]+'</small></span><span class="sp">0%</span></div><div class="bar"><i></i></div>'+(q?'':'<input type="range" min="0" max="100" step="5" value="0" aria-label="Avancement : '+b[2]+'">')+'<span class="sm"></span>'+(q?'<a class="go" href="exercices.html#'+b[6]+'">🧪 S’entraîner</a>':'')+'</div>'}).join("");
function msg(v){return v===0?"À démarrer":v<50?"En cours":v<80?"Bien avancé":v<100?"Presque prêt":"Acquis ✔"}
function detail(b,v){if(b[5]!=="q")return msg(v)+" · à régler à la main (pas de quiz pour ce bloc)";var s=stat(b[0]);return s.pool?msg(v)+" · "+s.ok+" / "+s.pool+" questions réussies · "+s.ans+" répondue"+(s.ans>1?"s":""):"Fais un quiz pour démarrer le suivi"}
function paint(r,b,v,txt){r.querySelector(".bar i").style.setProperty("--w",v+"%");r.querySelector(".sp").textContent=(txt===undefined?v:txt)+"%";r.querySelector(".sm").textContent=detail(b,v);r.classList.toggle("ok",v===100)}
function total(){var t=0;B.forEach(function(b){t+=V[b[0]]*b[4]});return Math.round(t/22)}
function paintTot(v){$("sgb").style.setProperty("--w",v+"%");$("sg").textContent=v+"%"}
function count(el,to,done){if(RM||!to){done(to);return}var s0=null;requestAnimationFrame(function f(ts){if(!s0)s0=ts;var p=Math.min((ts-s0)/900,1);el(Math.round(to*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(f);else done(to)})}
B.forEach(function(b){V[b[0]]=b[5]==="q"?stat(b[0]).v:(+S[b[0]]||0)});
Array.prototype.forEach.call(rows.querySelectorAll(".srow"),function(r,i){var b=B[i],v=V[b[0]],inp=r.querySelector("input");if(inp)inp.value=v;
setTimeout(function(){paint(r,b,0,0);count(function(x){r.querySelector(".sp").textContent=x+"%"},v,function(x){paint(r,b,x)})},60);
if(inp)inp.addEventListener("input",function(){var n=+inp.value;S[b[0]]=n;V[b[0]]=n;sv();paint(r,b,n);paintTot(total())})});
setTimeout(function(){var t=total();count(function(x){$("sg").textContent=x+"%"},t,paintTot);$("sgb").style.setProperty("--w",t+"%")},60);
$("sr").addEventListener("click",function(){if(!confirm("Remettre les blocs 4 et 5 à 0 % ?"))return;Array.prototype.forEach.call(rows.querySelectorAll(".srow"),function(r,i){var b=B[i];if(b[5]!=="m")return;S[b[0]]=0;V[b[0]]=0;r.querySelector("input").value=0;paint(r,b,0)});sv();paintTot(total())});
$("sq").addEventListener("click",function(){if(!confirm("Effacer tous tes résultats de quiz ? Le suivi des blocs 1, 2, 3, 6 et 7 repartira de 0 %."))return;try{localStorage.removeItem("sa-res")}catch(e){}location.reload()});
})();
