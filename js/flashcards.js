(function(){
var D=DATA,$=function(i){return document.getElementById(i)},ALL=SRS.cards(D),BY={};
var PF=(function(){try{return JSON.parse(localStorage.getItem("sa-pref")||"{}")||{}}catch(e){return{}}})(),FMAX=[10,20,30,50].indexOf(PF.fcMax)>-1?PF.fcMax:30,FNEW=[0,5,10,15,20].indexOf(PF.fcNew)>-1?PF.fcNew:10;ALL.forEach(function(c){BY[c.k]=c});
var Y=(function(){try{return JSON.parse(localStorage.getItem("sa-yr")||"null")}catch(e){return null}})();if(["1","2","all"].indexOf(Y)<0)Y="all";
function inY(c){return Y==="all"||(c.y&&c.y.indexOf(Y)>-1)}
var YL={"1":"1re année","2":"2e année","12":"1re + 2e année"},AY=[],decks={};
function mk(){AY=ALL.filter(inY);decks={sig:AY.filter(function(c){return c.d==="def"}),por:AY.filter(function(c){return c.d==="por"}),cmd:AY.filter(function(c){return c.d==="cmd"}),all:AY}}mk();
var MN={sisr:"SISR",cejm:"CEJM",mathinfo:"Maths pour l’informatique",mathapp:"Maths approfondies"},DN={def:"DÉFINITION",por:"PORT RÉSEAU",cmd:"COMMANDE"};
function LS(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
var FC=LS("sa-fc")||{},FL=LS("sa-fcl")||[],FS=LS("sa-fcs")||[];
function logSeen(key,now){FL.push({t:now,k:key});if(FL.length>3000)FL=FL.slice(-3000);LS("sa-fcl",FL)}
/* ---------- révision libre (comme avant) ---------- */
var fc=$("fc"),fq=$("fq"),fa=$("fa"),cnt=$("cnt"),bar=$("pb"),cur=[],k=0;
function seen(g){var key=cur[k].k,now=Date.now();if(g!==undefined)FC[key]=SRS.rate(FC[key],g,now);else{var e=Object.assign({},FC[key]||{});e.s=now;FC[key]=e}
if(!fc.getAttribute("data-sn")){fc.setAttribute("data-sn","1");logSeen(key,now)}LS("sa-fc",FC)}
function show(){var c=cur[k];if(!c){fq.textContent="Aucune carte pour ce choix";fa.textContent="";cnt.textContent="0 / 0";bar.style.width="0";$("fqy").hidden=true;return}fc.classList.remove("flip");fc.removeAttribute("data-sn");fq.textContent=c.q;var yb=$("fqy");yb.hidden=!(Y==="all"&&c.y);yb.textContent=YL[c.y]||"";yb.dataset.y=c.y;fa.innerHTML=c.a;cnt.textContent=(k+1)+" / "+cur.length;bar.style.width=(100*(k+1)/cur.length)+"%"}
function pick(id){cur=decks[id].slice();k=0;[].forEach.call(document.querySelectorAll(".chip"),function(b){b.setAttribute("aria-pressed",b.dataset.id===id)});show()}
function flip(){fc.classList.toggle("flip");if(fc.classList.contains("flip"))seen()}
function nx(d){if(!cur.length)return;k=(k+d+cur.length)%cur.length;show()}
function sh(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
[].forEach.call(document.querySelectorAll(".chip"),function(b){b.onclick=function(){pick(b.dataset.id)}});
$("fl").onclick=flip;fc.onclick=flip;$("pv").onclick=function(){nx(-1)};$("nx").onclick=function(){nx(1)};$("sh").onclick=function(){sh(cur);k=0;show()};
$("ok").onclick=function(){seen(2);nx(1)};$("ko").onclick=function(){seen(0);nx(1)};
/* ---------- session de révision (répétition espacée) ---------- */
var S=null;
function endToday(){var d=new Date();d.setHours(23,59,59,999);return +d}
function build(mode){var now=Date.now(),eod=endToday(),pool=AY,L;
if(/^session-(def|por|cmd)$/.test(mode)){var d=mode.slice(8);pool=AY.filter(function(c){return c.d===d})}
if(mode==="session-hard"){L=pool.filter(function(c){return SRS.state(FC[c.k])==="hard"}).sort(function(a,b){var x=SRS.norm(FC[a.k]),y=SRS.norm(FC[b.k]);return (y.lp||0)-(x.lp||0)||x.g-y.g});return L.slice(0,FMAX)}
var due=pool.filter(function(c){var n=SRS.norm(FC[c.k]);return n&&n.due<=eod}).sort(function(a,b){return SRS.norm(FC[a.k]).due-SRS.norm(FC[b.k]).due});
var nw=sh(pool.filter(function(c){return SRS.state(FC[c.k])==="new"})).slice(0,FNEW);
L=due.concat(nw);
if(!L.length&&mode!=="session"){L=pool.filter(function(c){return FC[c.k]}).sort(function(a,b){return SRS.norm(FC[a.k]).due-SRS.norm(FC[b.k]).due}).slice(0,15)}
return L.slice(0,FMAX)}
function seg(){$("fss").innerHTML=S.L.map(function(c,i){return '<i class="'+(i<S.i?(S.res[i]>=2?"ok":"ko"):i===S.i?"cur":"")+'"></i>'}).join("")}
function card(){var c=S.L[S.i];$("fsc").textContent="Carte "+(S.i+1)+" / "+S.L.length;seg();
$("fscat").textContent=(MN[c.m]||"")+" — "+(DN[c.d]||"")+(Y==="all"&&c.y?" · "+YL[c.y]:"");$("fsq").textContent=c.q;
$("fsbi").hidden=false;$("fsa").hidden=true;$("fsa").innerHTML=c.a;$("fsh").hidden=false;$("fsh2").hidden=false;
var lb=SRS.labels(FC[c.k]);Array.prototype.forEach.call($("fsg").children,function(b,i){b.disabled=true;b.querySelector("small").textContent=lb[i]});S.rev=false;S.t0=Date.now()}
function reveal(){if(!S||S.rev||S.done)return;S.rev=true;$("fsbi").hidden=true;$("fsa").hidden=false;$("fsh").hidden=true;$("fsh2").textContent="Choisis ton niveau de maîtrise :";Array.prototype.forEach.call($("fsg").children,function(b){b.disabled=false})}
function rateS(g){if(!S||!S.rev||S.done)return;var c=S.L[S.i],now=Date.now();FC[c.k]=SRS.rate(FC[c.k],g,now);LS("sa-fc",FC);logSeen(c.k,now);
S.res[S.i]=g;S.n++;S.gr[g]++;if(g>=2)S.ok++;S.sec+=Math.min(60,Math.round((now-S.t0)/1000));
var i=FS.findIndex(function(x){return x.id===S.id}),r={id:S.id,t:S.start,n:S.n,ok:S.ok,sec:S.sec,mode:S.mode,gr:S.gr};if(i>-1)FS[i]=r;else FS.push(r);LS("sa-fcs",FS.slice(-100));
S.i++;if(S.i>=S.L.length)finish();else{card();$("fsm").classList.remove("fs-in");void $("fsm").offsetWidth;$("fsm").classList.add("fs-in")}}
function finish(){if(window.OBJ)OBJ.stamp();S.done=true;seg();$("fsm").hidden=true;$("fse").hidden=false;$("fsc").textContent="Terminée";var m=Math.max(1,Math.round(S.sec/60));
$("fsum").innerHTML='<div><b>'+S.n+'</b><small>cartes révisées</small></div><div><b>'+S.ok+' / '+S.n+'</b><small>réponses correctes</small></div><div><b>'+m+' min</b><small>durée</small></div>'}
function start(mode){var L=build(mode);$("fs").hidden=false;document.querySelector(".hero").hidden=true;document.querySelector(".fcw").hidden=true;
S={mode:mode,L:L,i:0,n:0,ok:0,sec:0,gr:[0,0,0,0],res:[],id:"s"+Date.now(),start:Date.now(),done:false};$("fse").hidden=true;
var t={session:"SESSION DE RÉVISION","session-hard":"CARTES DIFFICILES","session-def":"RÉVISION CIBLÉE · DÉFINITIONS","session-por":"RÉVISION CIBLÉE · PORTS","session-cmd":"RÉVISION CIBLÉE · COMMANDES"}[mode]||"SESSION DE RÉVISION";$("fstag").textContent=t;
if(!L.length){S.done=true;$("fsm").hidden=true;$("fse").hidden=false;$("fsc").textContent="—";$("fet").textContent="Rien à réviser pour le moment 🎉";$("fsum").innerHTML='<p class="fs-hint">Reviens plus tard : tes cartes reviendront à échéance. Tu peux aussi faire une révision libre.</p>';return}
$("fet").textContent="Session terminée !";$("fsm").hidden=false;card()}
function leave(){S=null;$("fs").hidden=true;document.querySelector(".hero").hidden=false;document.querySelector(".fcw").hidden=false;history.replaceState(null,"",location.pathname+location.search)}
$("fsr").onclick=reveal;$("fsg").addEventListener("click",function(e){var b=e.target.closest("button[data-g]");if(b&&!b.disabled)rateS(+b.dataset.g)});
$("fsx").onclick=leave;$("fsl").onclick=leave;$("fsn").onclick=function(){start(S.mode)};
document.addEventListener("keydown",function(e){
if(S&&!$("fs").hidden){if(e.key===" "||e.key==="Enter"){if(!S.rev&&!S.done){e.preventDefault();reveal()}}else if(/^[1-4]$/.test(e.key))rateS(+e.key-1);return}
if(e.key==="ArrowRight")nx(1);else if(e.key==="ArrowLeft")nx(-1);else if(e.key===" "){e.preventDefault();flip()}});
function route(){var m=location.hash.slice(1);if(/^session(-hard|-def|-por|-cmd)?$/.test(m)){FC=LS("sa-fc")||{};start(m)}else if(S)leave()}
addEventListener("hashchange",route);
function counts(){var n=function(d){return AY.filter(function(c){return c.d===d}).length};
var m={sig:n("def"),por:n("por"),cmd:n("cmd"),all:AY.length};[].forEach.call(document.querySelectorAll(".chip"),function(b){b.querySelector("small").textContent=m[b.dataset.id]+" carte"+(m[b.dataset.id]>1?"s":"")});
var sb=document.querySelector(".hero .sub");if(sb)sb.textContent=AY.length+" cartes : clique sur la carte pour la retourner"}
var cur0="sig";function applyY(){mk();counts();[].forEach.call(document.querySelectorAll("#fcy button"),function(b){b.setAttribute("aria-pressed",b.dataset.y===Y)});pick(cur0)}
var pk=pick;pick=function(id){cur0=id;pk(id)};
[].forEach.call(document.querySelectorAll("#fcy button"),function(b){b.onclick=function(){Y=b.dataset.y;LS("sa-yr",Y);applyY()}});
applyY();route();
})();
