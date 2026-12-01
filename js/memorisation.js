(function(){
var D=DATA,$=function(i){return document.getElementById(i)},ALL=SRS.cards(D),DAY=864e5,first=true;
var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function LS(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;")}
var MN={sisr:"SISR",cejm:"CEJM",mathinfo:"Maths pour l’informatique",mathapp:"Maths approfondies"};
var CAT=[["def","Définitions"],["por","Ports réseau"],["cmd","Commandes"]];
function count(el,to,fmt){if(RM||!first||!to){el.textContent=fmt(to);return}var s0=null;requestAnimationFrame(function f(ts){if(!s0)s0=ts;var p=Math.min((ts-s0)/900,1);el.textContent=fmt(Math.round(to*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(f)})}
function paint(root){Array.prototype.forEach.call(root.querySelectorAll("[data-w]"),function(i){var w=i.getAttribute("data-w");requestAnimationFrame(function(){requestAnimationFrame(function(){i.style.setProperty("--w",w+"%")})})})}
function fmtL(t){var d=new Date(t),z=new Date();z.setHours(0,0,0,0);var diff=Math.round((z-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/DAY);return diff<=0?"Aujourd’hui":diff===1?"Hier":d.toLocaleDateString("fr-FR",{day:"numeric",month:"long"})}
function dayKey(t){var d=new Date(t);return d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate()}
function render(){
var FC=LS("sa-fc")||{},FL=LS("sa-fcl")||[],FS=LS("sa-fcs")||[],now=Date.now(),eod=new Date();eod.setHours(23,59,59,999);eod=+eod;var t0=new Date();t0.setHours(0,0,0,0);t0=+t0;
var st={mastered:0,learning:0,hard:0,new:0},cat={def:{t:0,m:0},por:{t:0,m:0},cmd:{t:0,m:0}},due=[],nw=0,hard=[];
ALL.forEach(function(c){var e=FC[c.k],s=SRS.state(e),n=SRS.norm(e);st[s]++;cat[c.d].t++;if(s==="mastered")cat[c.d].m++;if(n&&n.due<=eod)due.push(c);if(s==="new")nw++;if(s==="hard")hard.push({c:c,n:n})});
var total=ALL.length,dueIn=Math.min(30,due.length),newIn=Math.min(10,nw,30-dueIn),N=dueIn+newIn;
var seenToday={};FL.forEach(function(e){if(e.t>=t0)seenToday[e.k]=1});var rt=Object.keys(seenToday).length,pct=rt+N?Math.round(100*rt/(rt+N)):0;
var sn=0,ss=0;FS.forEach(function(x){sn+=x.n;ss+=x.sec});var avg=sn>=5?ss/sn:20,est=Math.max(1,Math.round(N*avg/60));
/* prochaine session */
$("mn").innerHTML='<div class="mm-nh"><h2>Ta prochaine session</h2><span class="mm-bd '+(N?"go":"ok")+'">'+(N?"Prêt à réviser":"À jour")+'</span></div><b class="mm-big" id="mnb">'+(N?"0 cartes":"Aucune carte")+'</b><p class="mm-cap">Cartes arrivées à échéance ou à revoir aujourd’hui.</p>'+(N?'<p class="mm-det">'+dueIn+' à échéance · '+newIn+' nouvelle'+(newIn>1?"s":"")+' · environ '+est+' min</p>':'<p class="mm-det">Reviens demain, ou fais une révision libre.</p>')+'<div class="mm-pr"><span class="mm-bar"><i data-w="'+pct+'" style="--w:0%"></i></span><em>'+pct+' %</em></div><a class="mm-go" href="'+(N?"flashcards.html#session":"flashcards.html")+'"><span aria-hidden="true">▶</span> '+(N?"Commencer ma session":"Faire une révision libre")+'</a><p class="mm-sm">'+(rt?rt+" carte"+(rt>1?"s":"")+" révisée"+(rt>1?"s":"")+" aujourd’hui.":"Pas encore de carte révisée aujourd’hui.")+'</p>';
if(N)count($("mnb"),N,function(x){return x+" carte"+(x>1?"s":"")});paint($("mn"));
/* tuiles */
var T=[["✅","Maîtrisées","Cartes bien acquises",st.mastered,"g"],["🔄","En apprentissage","À consolider",st.learning,"b"],["⚠️","À revoir","Cartes difficiles",st.hard,"a"],["📚","Non découvertes","Jamais révisées",st.new,"p"]];
$("mt").innerHTML=T.map(function(x,i){return '<div class="mm-tile '+x[4]+'" style="--i:'+(i+1)+'"><div class="mm-th"><span aria-hidden="true">'+x[0]+'</span><em>'+x[1]+'</em></div><b data-v="'+x[3]+'">0</b><small>'+x[2]+'</small></div>'}).join("");
Array.prototype.forEach.call($("mt").querySelectorAll("b[data-v]"),function(b){count(b,+b.getAttribute("data-v"),function(x){return x})});
/* maîtrise globale */
var gp=Math.round(100*st.mastered/total),sg=[["g",st.mastered,"Maîtrisées"],["b",st.learning,"En apprentissage"],["a",st.hard,"À revoir"],["p",st.new,"Non découvertes"]];
$("mg").innerHTML='<div class="mm-nh"><h2>Maîtrise globale</h2><b class="mm-gp" id="mgp">0 %</b></div><div class="mm-stack" role="img" aria-label="Répartition des cartes">'+sg.map(function(x){return '<i class="'+x[0]+'" data-w="'+(100*x[1]/total)+'" style="--w:0%" title="'+x[2]+' : '+x[1]+'"></i>'}).join("")+'</div><p class="mm-cap">'+st.mastered+' / '+total+' cartes maîtrisées</p><ul class="mm-lg">'+sg.map(function(x){return '<li><i class="'+x[0]+'"></i>'+x[2]+' <b>'+x[1]+'</b></li>'}).join("")+'</ul>';
count($("mgp"),gp,function(x){return x+" %"});paint($("mg"));
/* par catégorie */
$("mc").innerHTML='<h2>Ma progression par catégorie</h2>'+CAT.map(function(c,i){var x=cat[c[0]],p=x.t?Math.round(100*x.m/x.t):0;return '<div class="mm-row" style="--i:'+i+'"><div class="mm-rh"><b>'+c[1]+'</b><span>'+x.m+' / '+x.t+'</span></div><span class="mm-bar"><i data-w="'+p+'" style="--w:0%"></i></span><small>'+p+' % maîtrisées</small></div>'}).join("");paint($("mc"));
/* cartes difficiles */
hard.sort(function(a,b){return (b.n.lp||0)-(a.n.lp||0)||a.n.g-b.n.g||(a.n.ef||2.5)-(b.n.ef||2.5)});var H=hard.slice(0,5);
$("mh").innerHTML='<div class="mm-nh"><h2>Tes cartes à retravailler</h2>'+(hard.length?'<span class="mm-bd warn">'+hard.length+' carte'+(hard.length>1?"s":"")+'</span>':'')+'</div><p class="mm-cap">Priorité de révision</p>'+(H.length?'<ul class="mm-hl">'+H.map(function(x,i){return '<li style="--i:'+i+'"><span class="mm-hx"><b>'+esc(x.c.q)+'</b><small>'+esc(x.c.l+" · "+(MN[x.c.m]||""))+'</small></span><span class="mm-bd '+(x.n.g===0?"warn":"hard")+'">'+(x.n.g===0?"À revoir":"Difficile")+'</span></li>'}).join("")+'</ul><a class="mm-go sec" href="flashcards.html#session-hard">🎯 Réviser mes cartes difficiles</a>':'<p class="mm-empty">Aucune carte difficile pour l’instant : les cartes notées « À revoir » ou « Difficile » apparaîtront ici 🎉</p>');
/* historique */
var S=FS.slice().sort(function(a,b){return b.t-a.t}),last=S[0],days={};FL.forEach(function(e){var k=dayKey(e.t);days[k]=days[k]||{};days[k][e.k]=1});
var bars=[];for(var d=13;d>=0;d--){var dt=new Date(t0-d*DAY),k=dayKey(+dt);bars.push({n:days[k]?Object.keys(days[k]).length:0,l:dt.toLocaleDateString("fr-FR",{weekday:"narrow"}),t:dt.toLocaleDateString("fr-FR",{day:"numeric",month:"long"})})}
var mx=Math.max(1,Math.max.apply(null,bars.map(function(b){return b.n})));
$("ma").innerHTML='<h2>Historique des révisions</h2><div class="mm-kv"><span>Dernière session</span><b>'+(last?fmtL(last.t):"Aucune")+'</b></div><div class="mm-kv"><span>Cartes révisées</span><b>'+(last?last.n:"—")+'</b></div><div class="mm-kv"><span>Réponses correctes</span><b class="ok">'+(last?last.ok+" / "+last.n:"—")+'</b></div><p class="mm-cap">Activité des 14 derniers jours (cartes révisées par jour)</p><div class="mm-act" role="img" aria-label="Activité des 14 derniers jours">'+bars.map(function(b,i){return '<span title="'+b.t+' : '+b.n+' carte'+(b.n>1?"s":"")+'" style="--i:'+i+'"><i data-h="'+Math.round(100*b.n/mx)+'" style="--h:0%"></i><em>'+b.l+'</em></span>'}).join("")+'</div>'+(S.length?'<p class="mm-cap">Dernières sessions</p><ul class="mm-sl">'+S.slice(0,6).map(function(x,i){var p=x.n?Math.round(100*x.ok/x.n):0;return '<li style="--i:'+i+'"><span>'+fmtL(x.t)+'</span><span>'+x.n+' carte'+(x.n>1?"s":"")+'</span><span class="'+(p>=70?"ok":"mid")+'">'+x.ok+' / '+x.n+'</span><span>'+Math.max(1,Math.round(x.sec/60))+' min</span></li>'}).join("")+'</ul>':'<p class="mm-empty">Aucune session pour l’instant : lance ta première session de révision 🚀</p>');
Array.prototype.forEach.call($("ma").querySelectorAll("[data-h]"),function(i){var h=i.getAttribute("data-h");requestAnimationFrame(function(){requestAnimationFrame(function(){i.style.setProperty("--h",h+"%")})})});
first=false}
$("mtg").addEventListener("click",function(){var o=$("msb").hidden;$("msb").hidden=!o;this.setAttribute("aria-expanded",o)});
render();
})();
