(function(){
var D=DATA,F=D.F,$=function(i){return document.getElementById(i)},DAY=864e5,first=true;
var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function LS(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;")}
var MAT=[["sisr","SISR","🛡️"],["cejm","CEJM","⚖️"],["mathinfo","Maths pour l’informatique","🧮"],["mathapp","Maths approfondies","📐"]],MN={},LAB={};
MAT.forEach(function(m){MN[m[0]]=m[1];LAB[m[1]]=m[0]});
var FALL={sisr:87,cejm:18,mathinfo:40,mathapp:22};
var COURS=[],CBYH={};F.forEach(function(f){if(LAB[f[2]]){var c={t:f[0],h:f[1],m:LAB[f[2]]};COURS.push(c);CBYH[c.h]=c}});
var FK={},FT=0;function addF(k,m,d){if(!FK[k]){FK[k]={m:m,d:d};FT++}}
D.G.forEach(function(x){addF(x[0]+" ?","sisr","def")});
Object.keys(D.D).forEach(function(m){D.D[m].forEach(function(x){addF("Définition : "+x[0]+" ?",m,"def")})});
D.P.forEach(function(x){addF("Port de "+x[2]+" ?","sisr","por")});
D.C.forEach(function(x){addF(x[0],"sisr","cmd")});
var H,R,FC,FL,DN,TM,MISS,OB,POOL;
function load(){OBJ.stamp();H=LS("sa-hist")||[];R=LS("sa-res")||{};FC=LS("sa-fc")||{};FL=LS("sa-fcl")||[];DN=LS("sa-done")||{};TM=LS("sa-time")||{};MISS=LS("sa-miss")||{};OB=LS("sa-obj")||[];POOL=Object.assign({},FALL,LS("sa-pool2")||{})}
/* ---------- utilitaires ---------- */
function dayKey(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function today0(){var d=new Date();d.setHours(0,0,0,0);return d}
function fmtMin(m){return m<60?m+" min":Math.floor(m/60)+" h "+("0"+m%60).slice(-2)}
function fmtDate(iso){return new Date(iso+"T12:00:00").toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})}
function minsIn(a,b){var t=0;Object.keys(TM).forEach(function(k){var d=+new Date(k+"T00:00:00");if(d+DAY>a&&d<=b)t+=TM[k]});return Math.round(t/60)}
function ago(t){var s=Math.round((Date.now()-t)/1000);if(s<60)return"à l’instant";if(s<3600)return"il y a "+Math.floor(s/60)+" min";if(s<86400)return"il y a "+Math.floor(s/3600)+" h";var d=Math.floor(s/86400);return d===1?"hier":d<8?"il y a "+d+" jours":new Date(t).toLocaleDateString("fr-FR",{day:"numeric",month:"short"})}
function count(el,to,fmt){if(RM||!first||!to){el.textContent=fmt(to);return}var s0=null;requestAnimationFrame(function f(ts){if(!s0)s0=ts;var p=Math.min((ts-s0)/1000,1);el.textContent=fmt(Math.round(to*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(f)})}
function bar(pct,cls){return '<div class="bar"><i class="'+(cls||"")+'" data-w="'+Math.max(0,Math.min(100,pct))+'" style="--w:0%"></i></div>'}
/* ---------- métriques ---------- */
function answeredBy(c){var n=0;Object.keys(R).forEach(function(k){if(k.split("|")[0]===c)n++});return Math.min(n,POOL[c]||n)}
function seenKeys(){return Object.keys(FC).filter(function(k){return FK[k]&&FC[k].s})}
function matStat(m){var fi=COURS.filter(function(c){return c.m===m}),fd=fi.filter(function(c){return DN[c.h]}).length,ep=POOL[m]||0,ex=answeredBy(m),fs=0,ft=0;
Object.keys(FK).forEach(function(k){if(FK[k].m===m){ft++;if(FC[k]&&FC[k].s)fs++}});
var p=[];[[fd,fi.length],[ex,ep],[fs,ft]].forEach(function(x){if(x[1])p.push(x[0]/x[1])});
return{fd:fd,ft:fi.length,ex:ex,ep:ep,fs:fs,fT:ft,pct:p.length?Math.round(100*p.reduce(function(a,b){return a+b},0)/p.length):0}}
function general(){var cd=COURS.filter(function(c){return DN[c.h]}).length,ea=0,ep=0;MAT.forEach(function(m){ea+=answeredBy(m[0]);ep+=POOL[m[0]]||0});var fs=seenKeys().length;
var parts=[cd/COURS.length,ep?ea/ep:0,FT?fs/FT:0];return{cd:cd,ct:COURS.length,ea:ea,ep:ep,fs:fs,ft:FT,parts:parts,pct:Math.round(100*(parts[0]+parts[1]+parts[2])/3)}}
var prog=OBJ.prog,status=OBJ.status,dueSoon=OBJ.dueSoon;
/* ---------- rendu ---------- */
function paintBars(root){Array.prototype.forEach.call(root.querySelectorAll("i[data-w]"),function(i){var w=i.getAttribute("data-w");requestAnimationFrame(function(){requestAnimationFrame(function(){i.style.setProperty("--w",w+"%")})})})}
function renderGeneral(){var g=general(),fg=$("vrf");fg.style.strokeDasharray=(first?0:g.pct*3.267)+" 327";setTimeout(function(){fg.style.strokeDasharray=(g.pct*3.267)+" 327"},80);
count($("vgp"),g.pct,function(x){return x+"%"});
$("vgb").innerHTML=[["📖","Cours","fiches révisées",g.cd,g.ct,g.parts[0]],["🧪","Exercices","questions répondues",g.ea,g.ep,g.parts[1]],["🧠","Flashcards","cartes revues",g.fs,g.ft,g.parts[2]]].map(function(x,i){return '<div class="v-gr" style="--i:'+i+'"><div class="v-gh"><span>'+x[0]+' <b>'+x[1]+'</b></span><em>'+x[3]+' / '+x[4]+' '+x[2]+'</em></div>'+bar(100*x[5])+'</div>'}).join("");paintBars($("vgb"))}
function renderStats(){var g=general(),s=0,n=0;H.forEach(function(e){s+=e.s;n+=e.n});var rate=n?Math.round(100*s/n):null,ms=Object.keys(FC).filter(function(k){return FK[k]&&SRS.state(FC[k])==="mastered"}).length;
var ws=today0();ws.setDate(ws.getDate()-(ws.getDay()+6)%7);var wm=minsIn(+ws,Date.now()),oa=OB.filter(function(o){return prog(o).done}).length;
var T=[["📖","Fiches révisées",g.cd,"/ "+g.ct],["🧪","Questions répondues",g.ea,"/ "+g.ep],["🎯","Taux de réussite aux quiz",rate,"%"],["📝","Quiz terminés",H.length,""],["🧠","Flashcards revues",g.fs,"/ "+g.ft],["✅","Flashcards maîtrisées",ms,""],["⏱️","Temps cette semaine",wm,"min"],["🏆","Objectifs atteints",oa,"/ "+OB.length]];
$("vs").innerHTML=T.map(function(x,i){return '<div class="v-st" style="--i:'+i+'"><span class="v-si" aria-hidden="true">'+x[0]+'</span><b data-v="'+(x[2]===null?"":x[2])+'">'+(x[2]===null?"—":0)+'</b><small>'+x[3]+'</small><em>'+x[1]+'</em></div>'}).join("");
Array.prototype.forEach.call($("vs").querySelectorAll("b[data-v]"),function(b){var v=b.getAttribute("data-v");if(v!=="")count(b,+v,function(x){return x})})}
function renderObj(){var L=$("vol");$("von").textContent=OB.length?OB.length+" objectif"+(OB.length>1?"s":""):"";
if(!OB.length){L.innerHTML='<p class="v-empty">Aucun objectif pour l’instant. Fixe-toi un cap : par exemple « Réviser 20 flashcards par jour » ou « Faire 5 quiz cette semaine ».</p>';return}
L.innerHTML=OB.map(function(o,i){var p=prog(o),st=status(o,p),ds=dueSoon(o,p),meta=[];if(o.mat)meta.push(MN[o.mat]);if(o.rep==="day")meta.push("Chaque jour");else if(o.rep==="week")meta.push("Chaque semaine");else if(o.due)meta.push("Échéance : "+fmtDate(o.due));
return '<div class="v-ob" style="--i:'+i+'"><div class="v-oh"><b>'+esc(o.name)+'</b><span class="v-sb '+st.c+'">'+st.t+'</span></div>'+bar(p.pct,st.c)+'<div class="v-of"><span>'+esc(p.txt)+'</span><span class="v-oa">'+(o.type==="perso"?'<button type="button" data-a="m" data-i="'+i+'" aria-label="Retirer 1">−</button><button type="button" data-a="p" data-i="'+i+'" aria-label="Ajouter 1">＋</button>':'')+'<button type="button" data-a="e" data-i="'+i+'" aria-label="Modifier">✎</button><button type="button" data-a="d" data-i="'+i+'" aria-label="Supprimer">🗑️</button></span></div>'+(meta.length||o.desc?'<small class="v-od">'+esc(meta.join(" · "))+(o.desc?(meta.length?" · ":"")+esc(o.desc):"")+'</small>':'')+(ds!==null?'<small class="v-rm">⏰ '+(ds===0?"Dernier jour !":ds===1?"Plus qu’un jour":"Plus que "+ds+" jours")+'</small>':'')+'</div>'}).join("");paintBars(L)}
function renderRecent(){var E=[],lab={sisr:"Quiz SISR",cejm:"Quiz CEJM",mathinfo:"Quiz Maths pour l’informatique",mathapp:"Quiz Maths approfondies",exam:"Mode examen",retry:"Questions ratées"};
H.forEach(function(e){E.push({t:e.d,ic:"🧪",x:(lab[e.c]||"Quiz")+" : "+e.s+" / "+e.n+(e.m?" en "+Math.max(1,Math.round(e.m/60))+" min":"")})});
Object.keys(DN).forEach(function(h){if(CBYH[h]&&DN[h]>1)E.push({t:DN[h],ic:"📖",x:"Fiche révisée : "+CBYH[h].t})});
var G={};FL.forEach(function(e){if(!FK[e.k])return;var k=dayKey(new Date(e.t));G[k]=G[k]||{t:0,s:{}};G[k].t=Math.max(G[k].t,e.t);G[k].s[e.k]=1});
Object.keys(G).forEach(function(k){var n=Object.keys(G[k].s).length;E.push({t:G[k].t,ic:"🧠",x:n+" flashcard"+(n>1?"s":"")+" revue"+(n>1?"s":"")})});
OB.forEach(function(o){if(o.created)E.push({t:o.created,ic:"🎯",x:"Objectif créé : "+o.name})});
E.sort(function(a,b){return b.t-a.t});E=E.slice(0,8);
$("vr").innerHTML=E.length?E.map(function(e,i){return '<li style="--i:'+i+'"><span class="v-ri" aria-hidden="true">'+e.ic+'</span><span class="v-rx">'+esc(e.x)+'</span><time>'+ago(e.t)+'</time></li>'}).join(""):'<li class="v-empty">Aucune activité pour l’instant : révise une fiche, fais un quiz ou retourne une flashcard 🚀</li>'}
function renderMat(){$("vm").innerHTML=MAT.map(function(m,i){var s=matStat(m[0]);return '<div class="v-mt" style="--i:'+i+'"><div class="v-mh"><span class="v-mi" aria-hidden="true">'+m[2]+'</span><b>'+m[1]+'</b><em>'+s.pct+'%</em></div>'+bar(s.pct)+'<ul><li><span>📖 Fiches</span><span>'+s.fd+' / '+s.ft+'</span></li><li><span>🧪 Exercices</span><span>'+s.ex+' / '+s.ep+'</span></li><li><span>🧠 Flashcards</span><span>'+s.fs+' / '+s.fT+'</span></li></ul></div>'}).join("");paintBars($("vm"))}
function renderReco(){var C=[],miss=Object.keys(MISS).length,ms=MAT.map(function(m){return[m,matStat(m[0])]}).sort(function(a,b){return a[1].pct-b[1].pct}),w=ms[0],g=general();
OB.forEach(function(o){var p=prog(o),d=dueSoon(o,p);if(d!==null)C.push({ic:"⏰",t:"Objectif bientôt à échéance",x:"« "+o.name+" » : "+(d===0?"dernier jour":d===1?"il reste 1 jour":"il reste "+d+" jours")+", et tu en es à "+Math.round(p.pct)+" %.",l:"#objectifs",c:"Voir l’objectif"})});
if(miss)C.push({ic:"🔁",t:"Refais tes questions ratées",x:"Tu as "+miss+" question"+(miss>1?"s":"")+" à retravailler : elles disparaissent dès que tu réponds juste.",l:"exercices.html#retry",c:"Refaire maintenant"});
var next=COURS.filter(function(c){return c.m===w[0][0]&&!DN[c.h]})[0];
C.push({ic:w[0][2],t:"Renforce « "+w[0][1]+" »",x:"C’est ta matière la moins avancée ("+w[1].pct+" %)."+(next?" Commence par la fiche « "+next.t+" ».":" Passe aux exercices pour consolider."),l:next?next.h:"exercices.html#"+w[0][0],c:next?"Ouvrir la fiche":"Aller aux exercices",ext:!!next});
var hard=Object.keys(FC).filter(function(k){return FK[k]&&SRS.state(FC[k])==="hard"}).length;
if(hard)C.push({ic:"🧠",t:"Revois tes cartes difficiles",x:"Tu as "+hard+" flashcard"+(hard>1?"s":"")+" notée"+(hard>1?"s":"")+" « À revoir » ou « Difficile ».",l:"flashcards.html#session-hard",c:"Réviser ces cartes"});
else if(g.fs<20)C.push({ic:"🃏",t:"Lance-toi dans les flashcards",x:"Retourne quelques cartes puis dis si tu les savais : le suivi de mémorisation se construira tout seul.",l:"flashcards.html",c:"Ouvrir les flashcards"});
if(!H.some(function(e){return e.c==="exam"}))C.push({ic:"⏱️",t:"Teste-toi en conditions d’examen",x:"20 questions mélangées en 20 minutes : un bon moyen de repérer tes points faibles.",l:"exercices.html#exam",c:"Lancer le mode examen"});
if(!OB.length)C.push({ic:"🎯",t:"Fixe-toi un objectif",x:"Un objectif simple (5 quiz cette semaine, 20 flashcards par jour…) aide à garder le rythme.",a:"add",c:"Ajouter un objectif"});
C=C.slice(0,5);$("vc").innerHTML=C.map(function(c,i){var tag=c.a?'button type="button" data-add="1"':'a href="'+esc(c.l)+'"'+(c.ext?' target="_blank" rel="noopener"':''),end=c.a?'button':'a';return '<'+tag+' class="v-rc" style="--i:'+i+'"><span class="v-ci" aria-hidden="true">'+c.ic+'</span><b>'+esc(c.t)+'</b><span class="v-cx">'+esc(c.x)+'</span><em>'+c.c+' →</em></'+end+'>'}).join("")}
function renderAll(){load();renderGeneral();renderStats();renderObj();renderRecent();renderMat();renderReco();first=false}
/* ---------- fenêtre « Créer un objectif » ---------- */
var TY={quiz:{ic:"📋",t:"Quiz et exercices",s:"Réussir des évaluations",unit:"Quiz",def:5,name:"Faire 5 quiz cette semaine",mat:1,min:1},
flash:{ic:"🧠",t:"Flashcards",s:"Mémoriser des notions",unit:"Flashcards",def:20,name:"Réviser 20 flashcards par jour",cat:1,rep:"day"},
cours:{ic:"📖",t:"Fiches de cours",s:"Étudier des chapitres",unit:"Fiches",def:5,name:"Terminer 5 fiches cette semaine",mat:1},
temps:{ic:"⏱️",t:"Temps de révision",s:"Consacrer du temps au travail",unit:"Minutes",def:60,name:"Réviser 1 heure par jour",rep:"day"},
maitrise:{ic:"🎯",t:"Maîtrise d’une matière",s:"Atteindre un taux de réussite",unit:"%",def:80,name:"Atteindre 80 % en SISR",mat:1,req:1,minq:1},
perso:{ic:"🏆",t:"Objectif personnalisé",s:"Créer son propre objectif",unit:"",def:1,name:"Terminer mon dossier de portfolio",free:1}};
var PF=(function(){try{return JSON.parse(localStorage.getItem("sa-pref")||"{}")||{}}catch(e){return{}}})();
function pn(v,m,x){return Number.isInteger(v)&&v>=m&&v<=x?v:null}
if(pn(PF.objFlash,1,200)){TY.flash.def=PF.objFlash;TY.flash.name="Réviser "+PF.objFlash+" flashcards par jour"}
if(pn(PF.objQuiz,1,50)){TY.quiz.def=PF.objQuiz;TY.quiz.name="Faire "+PF.objQuiz+" quiz cette semaine"}
if(pn(PF.objCours,1,30)){TY.cours.def=PF.objCours;TY.cours.name="Terminer "+PF.objCours+" fiche"+(PF.objCours>1?"s":"")+" cette semaine"}
var sel="quiz",ed=null,dueTouched=false,remOn=PF.objRem!==false,lastF=null;
$("ot").innerHTML=Object.keys(TY).map(function(k){return '<button type="button" class="v-ty" data-t="'+k+'" aria-pressed="false"><span aria-hidden="true">'+TY[k].ic+'</span><b>'+TY[k].t+'</b><small>'+TY[k].s+'</small></button>'}).join("");
function setMatOpts(req){$("oma").innerHTML=(req?'<option value="">Choisis une matière</option>':'<option value="">Toutes les matières</option>')+MAT.map(function(m){return '<option value="'+m[0]+'">'+m[1]+'</option>'}).join("")}
function preset(){var rep=$("orp").value,per=$("op").value,st=$("od1").value||dayKey(new Date());if(rep!=="once"){$("op").value=rep==="day"?"today":"week";$("op").disabled=true;$("od2").value="";$("od2").disabled=true;return}
$("op").disabled=false;$("od2").disabled=false;if(dueTouched)return;var d=new Date(st+"T12:00:00");
if(per==="today")$("od2").value=st;else if(per==="week"){d.setDate(d.getDate()+6);$("od2").value=dayKey(d)}else if(per==="month"){$("od2").value=dayKey(new Date(d.getFullYear(),d.getMonth()+1,0))}else $("od2").value=""}
function defName(){var n=Math.round(+$("ov").value)||TY[sel].def,r=$("orp").value,p=$("op").value,w=r==="day"?" par jour":r==="week"?" par semaine":{today:" aujourd’hui",week:" cette semaine",month:" ce mois-ci",none:""}[p],m=$("oma").value?MN[$("oma").value]:"";
return{quiz:"Faire "+n+" quiz"+(m?" en "+m:"")+w,flash:"Réviser "+n+" flashcards"+w,cours:"Terminer "+n+" fiche"+(n>1?"s":"")+(m?" en "+m:"")+w,temps:"Réviser "+fmtMin(n)+w,maitrise:"Atteindre "+n+" %"+(m?" en "+m:""),perso:"Mon objectif"}[sel]}
function ph(){$("on").placeholder=defName()}
function applyType(k,keep){sel=k;var t=TY[k];Array.prototype.forEach.call($("ot").children,function(b){b.setAttribute("aria-pressed",b.dataset.t===k)});
setMatOpts(!!t.req);$("lma").hidden=!t.mat;$("lca").hidden=!t.cat;$("lmin").hidden=!t.min;$("lmq").hidden=!t.minq;$("lun").hidden=!t.free;
$("ou").textContent=t.free?($("oun").value||"unité"):t.unit;if(!keep){$("ov").value=t.def;$("orp").value=t.rep||"once";dueTouched=false;preset()}ph()}
function openOm(o){ed=o?o.id:null;lastF=document.activeElement;$("omt").textContent=o?"Modifier l’objectif":"Créer un objectif";$("osv").textContent=o?"💾 Enregistrer":"⊕ Créer mon objectif";
if(o){applyType(o.type,true);$("on").value=o.name;$("oma").value=o.mat||"";$("oca").value=o.cat||"";$("ov").value=o.target;$("oun").value=o.unit||"";$("omi").value=o.min||0;$("omq").value=o.minq||3;$("orp").value=o.rep;$("op").value=o.per;$("od1").value=o.start;$("od2").value=o.due||"";dueTouched=true;remOn=!!o.rem;$("ode").value=o.desc||"";$("ou").textContent=TY[o.type].free?(o.unit||"unité"):TY[o.type].unit;preset();if(o.rep==="once")$("od2").value=o.due||""}
else{$("on").value="";$("oma").value="";$("oca").value="";$("oun").value="";$("omi").value=0;$("omq").value=3;$("od1").value=dayKey(new Date());$("ode").value="";remOn=PF.objRem!==false;$("op").disabled=false;$("od2").disabled=false;$("op").value="week";applyType("quiz")}
setRem();$("om").hidden=false;$("on").focus()}
function closeOm(){$("om").hidden=true;if(lastF&&lastF.focus)lastF.focus()}
function setRem(){var b=$("orm");b.classList.toggle("on",remOn);b.setAttribute("aria-checked",remOn);b.textContent=remOn?"Activé":"Désactivé"}
function save(){var t=TY[sel],name=$("on").value.trim()||defName(),target=Math.round(+$("ov").value);
if(!(target>0)){$("ov").focus();return}if(t.req&&!$("oma").value){$("oma").focus();return}
if(t.free&&!$("oun").value.trim()){$("oun").focus();return}
var rep=$("orp").value,start=$("od1").value||dayKey(new Date()),due=rep==="once"?$("od2").value:"";if(due&&due<start){$("od2").focus();return}
var o={id:ed||("o"+Date.now()),type:sel,name:name,mat:t.mat||t.req?$("oma").value:"",cat:t.cat?$("oca").value:"",target:target,unit:t.free?$("oun").value.trim():t.unit,min:t.min?Math.max(0,Math.min(100,+$("omi").value||0)):0,minq:t.minq?Math.max(1,+$("omq").value||1):0,per:$("op").value,rep:rep,start:start,due:due,rem:remOn,desc:$("ode").value.trim(),cur:0,created:Date.now()};
var i=OB.findIndex(function(x){return x.id===o.id});if(i>-1){o.cur=OB[i].cur||0;o.created=OB[i].created||o.created;OB[i]=o}else OB.push(o);LS("sa-obj",OB);closeOm();renderAll()}
$("ot").addEventListener("click",function(e){var b=e.target.closest(".v-ty");if(b)applyType(b.dataset.t)});
$("op").addEventListener("change",function(){dueTouched=false;preset();ph()});["ov","oma"].forEach(function(i){$(i).addEventListener("input",ph)});$("od1").addEventListener("change",function(){if(!dueTouched)preset()});$("orp").addEventListener("change",function(){dueTouched=false;preset();ph()});
$("od2").addEventListener("input",function(){dueTouched=true});$("oun").addEventListener("input",function(){if(TY[sel].free)$("ou").textContent=this.value||"unité"});
$("orm").addEventListener("click",function(){remOn=!remOn;setRem()});$("osv").addEventListener("click",save);$("omx").addEventListener("click",closeOm);
$("om").addEventListener("click",function(e){if(e.target===$("om"))closeOm()});document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!$("om").hidden)closeOm()});
["vq","vadd"].forEach(function(i){$(i).addEventListener("click",function(){openOm()})});
document.addEventListener("click",function(e){var a=e.target.closest("[data-add]");if(a)openOm()});
$("vol").addEventListener("click",function(e){var b=e.target.closest("button[data-a]");if(!b)return;var i=+b.dataset.i,o=OB[i],a=b.dataset.a;
if(a==="d"){if(confirm("Supprimer l’objectif « "+o.name+" » ?")){OB.splice(i,1);LS("sa-obj",OB);renderAll()}}
else if(a==="e")openOm(o);else{o.cur=Math.max(0,(o.cur||0)+(a==="p"?1:-1));LS("sa-obj",OB);renderAll()}});
renderAll();setInterval(function(){load();renderRecent()},60000);
})();
