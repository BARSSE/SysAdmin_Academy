(function(){
var D=DATA,F=D.F,$=function(i){return document.getElementById(i)},DAY=864e5,first=true,limit=15,lastF=null;
var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function LS(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;")}
function nz(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
var MN={sisr:"SISR",cejm:"CEJM",mathinfo:"Maths pour l’informatique",mathapp:"Maths approfondies"};
var QL={sisr:"Quiz SISR",cejm:"Quiz CEJM",mathinfo:"Quiz Maths pour l’informatique",mathapp:"Quiz Maths approfondies",exam:"Mode examen",retry:"Questions ratées"};
var TY={cours:["📖","Cours","c"],exo:["📝","Exercice","e"],quiz:["✅","Quiz","q"],flash:["🧠","Flashcards","f"],obj:["🎯","Objectif","o"]};
var FB={};F.forEach(function(f){if(f[2]!=="Infos BTS")FB[f[1]]={t:f[0],l:f[2],h:f[1]}});
var st={p:0,t:"all",q:""},E=[];
function dk(t){var d=new Date(t);return d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate()}
function fmtT(t){return new Date(t).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}
function fmtDT(t){return new Date(t).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})+" à "+fmtT(t)}
function dur(s){var m=Math.max(1,Math.round(s/60));return m+" min"}
function dayHead(t){var d=new Date(t),z=new Date();z.setHours(0,0,0,0);var diff=Math.round((z-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/DAY),
x=d.toLocaleDateString("fr-FR",diff<7&&diff>1?{weekday:"long",day:"numeric",month:"long"}:{day:"numeric",month:"long",year:d.getFullYear()===z.getFullYear()?undefined:"numeric"});
return(diff<=0?"Aujourd’hui — ":diff===1?"Hier — ":"")+x}
function count(el,to,fmt){if(RM||!first||!to){el.textContent=fmt(to);return}var s0=null;requestAnimationFrame(function f(ts){if(!s0)s0=ts;var p=Math.min((ts-s0)/900,1);el.textContent=fmt(Math.round(to*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(f)})}
/* ---------- construction du journal ---------- */
function build(){var L=[],DN=LS("sa-done")||{},ACT=LS("sa-act")||[],EXL=LS("sa-exl")||[],H=LS("sa-hist")||[],FS=LS("sa-fcs")||[],FL=LS("sa-fcl")||[],OL=LS("sa-objl")||[];
/* fiches consultées (une par fiche et par tranche de 30 min) */
var lastV={};ACT.slice().sort(function(a,b){return a.t-b.t}).forEach(function(a){var f=FB[a.h];if(!f)return;if(lastV[a.h]&&a.t-lastV[a.h]<18e5)return;lastV[a.h]=a.t;
L.push({t:a.t,ty:"cours",title:f.t,det:"Fiche consultée · "+f.l,kv:[["Fiche",f.t],["Matière",f.l],["État","Consultée"],["Date",fmtDT(a.t)]],link:[f.h,"Ouvrir la fiche"]})});
Object.keys(DN).forEach(function(h){var f=FB[h];if(!f||!(DN[h]>1))return;L.push({t:DN[h],ty:"cours",title:f.t,det:"Fiche marquée comme terminée · "+f.l,kv:[["Fiche",f.t],["Matière",f.l],["État","Terminée"],["Date",fmtDT(DN[h])]],link:[f.h,"Ouvrir la fiche"]})});
/* exercices : regroupés par jour et par matière */
var G={};EXL.forEach(function(e){var k=dk(e.t)+"|"+e.c;G[k]=G[k]||{c:e.c,t:0,n:0,ok:0,q:[]};var g=G[k];g.t=Math.max(g.t,e.t);g.n++;if(e.ok)g.ok++;g.q.push(e)});
Object.keys(G).forEach(function(k){var g=G[k],m=MN[g.c]||g.c;L.push({t:g.t,ty:"exo",title:"Exercices — "+m,det:g.n+" question"+(g.n>1?"s":"")+" · "+g.ok+" réussie"+(g.ok>1?"s":""),kv:[["Matière",m],["Questions travaillées",g.n],["Réussies",g.ok],["Taux de réussite",Math.round(100*g.ok/g.n)+" %"],["Dernière réponse",fmtDT(g.t)]],list:g.q.slice().sort(function(a,b){return a.t-b.t}).map(function(e){return[e.ok,e.q]})})});
/* quiz */
H.forEach(function(e){if(!e.n)return;var p=Math.round(100*e.s/e.n),kv=[["Quiz",QL[e.c]||"Quiz"],["Score",p+" % ("+e.s+" / "+e.n+")"],["Bonnes réponses",e.s],["Mauvaises ou sans réponse",e.n-e.s]];if(e.m)kv.push(["Durée",dur(e.m)]);
if(e.x)Object.keys(e.x).forEach(function(c){kv.push([(MN[c]||c),e.x[c][0]+" / "+e.x[c][1]])});kv.push(["Date",fmtDT(e.d)]);
L.push({t:e.d,ty:"quiz",title:QL[e.c]||"Quiz",det:"Score : "+p+" % · "+e.s+" / "+e.n+" bonnes réponses"+(e.m?" · "+dur(e.m):""),kv:kv})});
/* flashcards : sessions + révisions libres */
var MODE={session:"Session de révision","session-hard":"Révision des cartes difficiles","session-def":"Révision ciblée · Définitions","session-por":"Révision ciblée · Ports réseau","session-cmd":"Révision ciblée · Commandes"},cnt={};
FS.forEach(function(x){cnt[dk(x.t)]=(cnt[dk(x.t)]||0)+x.n;var kv=[["Cartes révisées",x.n],["Bonnes réponses",x.ok],["Erreurs",x.n-x.ok],["Durée",dur(x.sec||0)]];
if(x.gr)kv.push(["À revoir / Difficile / Bien / Facile",x.gr.join(" / ")]);kv.push(["Date",fmtDT(x.t)]);
L.push({t:x.t,ty:"flash",title:MODE[x.mode]||"Session de révision",det:x.n+" carte"+(x.n>1?"s":"")+" révisée"+(x.n>1?"s":"")+" · "+x.ok+" bonne"+(x.ok>1?"s":"")+" réponse"+(x.ok>1?"s":""),kv:kv})});
var DF={};FL.forEach(function(e){var k=dk(e.t);DF[k]=DF[k]||{t:0,s:{}};DF[k].t=Math.max(DF[k].t,e.t);DF[k].s[e.k]=1});
Object.keys(DF).forEach(function(k){var free=Object.keys(DF[k].s).length-(cnt[k]||0);if(free>0)L.push({t:DF[k].t,ty:"flash",title:"Révision libre",det:free+" carte"+(free>1?"s":"")+" revue"+(free>1?"s":""),kv:[["Cartes revues",free],["Mode","Révision libre"],["Dernière carte",fmtDT(DF[k].t)]]})});
/* objectifs atteints */
OL.forEach(function(o){L.push({t:o.t,ty:"obj",title:"Objectif : "+o.name,det:"Objectif atteint · "+o.txt,kv:[["Objectif",o.name],["Cible",o.target+(o.unit?" "+o.unit:"")],["Progression",o.txt],["Matière",o.mat?MN[o.mat]:"Toutes"],["Répétition",o.rep==="day"?"Chaque jour":o.rep==="week"?"Chaque semaine":"Une seule fois"],["Atteint le",fmtDT(o.t)]]})});
L.sort(function(a,b){return b.t-a.t});return L}
function pass(e,withType){if(st.p&&e.t<Date.now()-st.p*DAY)return false;if(withType&&st.t!=="all"&&e.ty!==st.t)return false;if(st.q&&nz(TY[e.ty][1]+" "+e.title+" "+e.det).indexOf(nz(st.q))<0)return false;return true}
/* ---------- rendu ---------- */
function render(){try{OBJ.stamp()}catch(x){}E=build();
var now=new Date(),m0=new Date(now.getFullYear(),now.getMonth(),1).getTime(),dm={};E.forEach(function(e){if(e.t>=m0)dm[dk(e.t)]=1});
var DN=LS("sa-done")||{},fd=Object.keys(DN).filter(function(h){return FB[h]}).length,oa=E.filter(function(e){return e.ty==="obj"}).length;
var K=[["📈","Activités enregistrées",E.length,"c"],["📅","Jours actifs ce mois",Object.keys(dm).length,"g"],["📖","Fiches terminées",fd,"p"],["🏆","Objectifs atteints",oa,"a"]];
$("hk").innerHTML=K.map(function(x,i){return '<div class="mm-tile '+(x[3]==="c"?"b":x[3])+'" style="--i:'+(i+1)+'"><div class="mm-th"><span aria-hidden="true">'+x[0]+'</span></div><b data-v="'+x[2]+'">0</b><small>'+x[1]+'</small></div>'}).join("");
Array.prototype.forEach.call($("hk").querySelectorAll("b[data-v]"),function(b){count(b,+b.getAttribute("data-v"),function(x){return x})});
renderList();renderRep();first=false}
function renderList(){var L=E.filter(function(e){return pass(e,true)}),sh=L.slice(0,limit),h="",cur="";
$("hn").textContent=L.length+" activité"+(L.length>1?"s":"");
if(!E.length)h='<p class="mm-empty">Aucune activité enregistrée pour l’instant : révise une fiche, fais un quiz ou une session de flashcards, et ton journal se remplira tout seul 🚀</p>';
else if(!L.length)h='<p class="mm-empty">Aucune activité ne correspond à ces filtres.</p>';
sh.forEach(function(e,i){var k=dk(e.t);if(k!==cur){cur=k;h+='<h3 class="hs-day">'+esc(dayHead(e.t))+'</h3>'}var t=TY[e.ty];
h+='<button type="button" class="hs-ev" data-i="'+E.indexOf(e)+'" style="--i:'+(i%15)+'"><span class="hs-ic '+t[2]+'" aria-hidden="true">'+t[0]+'</span><span class="hs-ex"><span class="hs-eh"><small>'+t[1]+'</small><time>'+fmtT(e.t)+'</time></span><b>'+esc(e.title)+'</b><small>'+esc(e.det)+'</small></span></button>'});
$("hj").innerHTML=h;$("hm").hidden=L.length<=limit;$("hx").hidden=!L.length}
function renderRep(){var L=E.filter(function(e){return pass(e,false)}),c={f:0,q:0,c:0,o:0};L.forEach(function(e){c[{flash:"f",quiz:"q",exo:"q",cours:"c",obj:"o"}[e.ty]]++});var tot=L.length;
var S=[["c","Flashcards",c.f],["g","Quiz et exercices",c.q],["p","Cours",c.c],["a","Objectifs",c.o]],cl={c:"b",g:"g",p:"p",a:"a"};
$("hr").innerHTML='<h2>Répartition de ton activité</h2><p class="mm-cap">'+(tot?"Répartition des activités enregistrées sur la période choisie.":"Pas encore d’activité sur cette période.")+'</p><div class="mm-stack hs-st" role="img" aria-label="Répartition des activités">'+S.map(function(x){return '<i class="'+x[0]+'" data-w="'+(tot?100*x[2]/tot:0)+'" style="--w:0%"></i>'}).join("")+'</div><ul class="mm-lg">'+S.map(function(x){return '<li><i class="'+x[0]+'"></i>'+x[1]+' <b>'+(tot?Math.round(100*x[2]/tot):0)+' %</b></li>'}).join("")+'</ul>';
Array.prototype.forEach.call($("hr").querySelectorAll("[data-w]"),function(i){var w=i.getAttribute("data-w");requestAnimationFrame(function(){requestAnimationFrame(function(){i.style.setProperty("--w",w+"%")})})})}
/* ---------- détail d'une activité ---------- */
function openD(e){var t=TY[e.ty];lastF=document.activeElement;
$("hmb").innerHTML='<span class="hs-ic '+t[2]+' big" aria-hidden="true">'+t[0]+'</span><p class="hs-mt">'+t[1]+'</p><h3 class="hs-mh">'+esc(e.title)+'</h3><dl class="hs-kv">'+e.kv.map(function(x){return '<div><dt>'+esc(x[0])+'</dt><dd>'+esc(x[1])+'</dd></div>'}).join("")+'</dl>'+(e.list?'<h4>Questions travaillées</h4><ul class="hs-ql">'+e.list.map(function(q){return '<li class="'+(q[0]?"ok":"ko")+'"><span aria-hidden="true">'+(q[0]?"✓":"✗")+'</span>'+esc(q[1])+'</li>'}).join("")+'</ul>':'')+(e.link?'<a class="mm-go sec" href="'+esc(e.link[0])+'" target="_blank" rel="noopener">'+esc(e.link[1])+'</a>':'');
$("hmd").hidden=false;$("hmx").focus()}
function closeD(){$("hmd").hidden=true;if(lastF&&lastF.focus)lastF.focus()}
$("hj").addEventListener("click",function(ev){var b=ev.target.closest(".hs-ev");if(b)openD(E[+b.dataset.i])});
$("hmx").onclick=closeD;$("hmd").addEventListener("click",function(ev){if(ev.target===$("hmd"))closeD()});document.addEventListener("keydown",function(ev){if(ev.key==="Escape"&&!$("hmd").hidden)closeD()});
/* ---------- filtres, pagination, export ---------- */
function pr(box,attr,val){Array.prototype.forEach.call(box.children,function(b){b.setAttribute("aria-pressed",String(b.dataset[attr])===String(val))})}
$("hp").addEventListener("click",function(ev){var b=ev.target.closest("button");if(!b)return;st.p=+b.dataset.p;pr($("hp"),"p",st.p);limit=15;renderList();renderRep()});
$("ht").addEventListener("click",function(ev){var b=ev.target.closest("button");if(!b)return;st.t=b.dataset.t;pr($("ht"),"t",st.t);limit=15;renderList()});
$("hq").addEventListener("input",function(){st.q=this.value.trim();limit=15;renderList();renderRep()});
$("hm").addEventListener("click",function(){limit+=15;renderList()});
$("hx").addEventListener("click",function(){var L=E.filter(function(e){return pass(e,true)}),q=function(s){return '"'+String(s).replace(/"/g,'""')+'"'},rows=["Date;Heure;Type;Titre;Détail"];
L.forEach(function(e){var d=new Date(e.t);rows.push([d.toLocaleDateString("fr-FR"),fmtT(e.t),TY[e.ty][1],e.title,e.det].map(q).join(";"))});
var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+rows.join("\n")],{type:"text/csv;charset=utf-8"}));a.download="historique-sysadmin-academy.csv";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)});
render();
})();
