(function(){
var $=function(i){return document.getElementById(i)},DAY=864e5,first=true,showAll=false,lastF=null;
var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function LS(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;")}
var MAT=[["sisr","SISR","#12a37a"],["cejm","CEJM","#3b82f6"],["mathinfo","Maths pour l’informatique","#a07ad8"],["mathapp","Maths approfondies","#d99a2b"]];
var MN={};MAT.forEach(function(m){MN[m[0]]=m[1]});
var LAB={sisr:"Quiz SISR",cejm:"Quiz CEJM",mathinfo:"Quiz Maths pour l’informatique",mathapp:"Quiz Maths approfondies",exam:"Mode examen",retry:"Questions ratées"};
var st={mat:"",per:0,mode:"week"},H=[],R={};
function load(){H=(LS("sa-hist")||[]).filter(function(e){return e.n>0}).sort(function(a,b){return a.d-b.d});R=LS("sa-res")||{}}
/* ---------- calculs ---------- */
function rec(e,cat){if(!cat)return{t:e.d,s:e.s,n:e.n,e:e};if(e.x&&e.x[cat]&&e.x[cat][1])return{t:e.d,s:e.x[cat][0],n:e.x[cat][1],e:e};if(!e.x&&e.c===cat)return{t:e.d,s:e.s,n:e.n,e:e};return null}
function pick(cat,since,until){var o=[];H.forEach(function(e){if(e.d<since||(until&&e.d>=until))return;var r=rec(e,cat);if(r)o.push(r)});return o}
function sum(L){var s=0,n=0;L.forEach(function(a){s+=a.s;n+=a.n});return{s:s,n:n,p:n?100*s/n:null}}
function pc(a){return Math.round(100*a.s/a.n)}
function cls(p){return p>=80?"ok":p>=60?"mid":"low"}
function verdict(p){return p>=80?"Réussi":p>=60?"À améliorer":"À retravailler"}
function fmtD(t){return new Date(t).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"})}
function fmtL(t){var d=new Date(t),z=new Date();z.setHours(0,0,0,0);var diff=Math.round((z-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/DAY);return diff<=0?"Aujourd’hui":diff===1?"Hier":d.toLocaleDateString("fr-FR",{day:"numeric",month:"long"})}
function fmtDT(t){return new Date(t).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"})+" à "+new Date(t).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}
function since(){return st.per?Date.now()-st.per*DAY:0}
function count(el,to,fmt){if(RM||!first||!to){el.textContent=fmt(to);return}var s0=null;requestAnimationFrame(function f(ts){if(!s0)s0=ts;var p=Math.min((ts-s0)/900,1);el.textContent=fmt(Math.round(to*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(f)})}
function isoWeek(d){var t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);var y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y)/DAY+1)/7)}
/* ---------- chiffres clés ---------- */
function renderKpi(){var cat=st.mat||null,L=pick(cat,since(),0),all=pick(cat,0),a=sum(L),now=Date.now(),mo=new Date();mo.setDate(1);mo.setHours(0,0,0,0);
var nm=all.filter(function(x){return x.t>=+mo}).length,Lw=st.per===7?7:30,cur=sum(pick(cat,now-Lw*DAY)),prev=sum(pick(cat,now-2*Lw*DAY,now-Lw*DAY));
var d=cur.n&&prev.n?Math.round(cur.p-prev.p):null,best=null,last=L[L.length-1];L.forEach(function(x){if(!best||x.s/x.n>=best.s/best.n)best=x});
function ttl(r){return LAB[r.e.c]||"Quiz"}
var K=[["Quiz réalisés",L.length,"",(nm?"+"+nm+" ce mois-ci":"Aucun ce mois-ci"),nm?"good":"flat"],
["Moyenne générale",L.length?Math.round(a.p):null,"%",d===null?"Pas encore de comparaison":(d>0?"+":d<0?"−":"")+Math.abs(d)+" point"+(Math.abs(d)>1?"s":""),d===null||d===0?"flat":d>0?"good":"bad"],
["Meilleur score",best?pc(best):null,"%",best?ttl(best)+" · "+fmtD(best.t):"Sur un quiz",best?"good":"flat"],
["Dernier résultat",last?pc(last):null,"%",last?ttl(last)+" · "+fmtL(last.t):"Dernier quiz terminé","flat"]];
$("rk").innerHTML=K.map(function(k,i){return '<div class="rs-kp" style="--i:'+i+'"><small>'+k[0]+'</small><b data-v="'+(k[1]===null?"":k[1])+'" data-u="'+k[2]+'">'+(k[1]===null?"—":"0")+(k[1]===null?"":k[2]===""?"":" "+k[2])+'</b><em class="'+k[4]+'">'+esc(k[3])+'</em></div>'}).join("");
Array.prototype.forEach.call($("rk").querySelectorAll("b[data-v]"),function(b){var v=b.getAttribute("data-v"),u=b.getAttribute("data-u");if(v!=="")count(b,+v,function(x){return x+(u?" "+u:"")})});
$("rav").textContent=L.length?Math.round(a.p)+" %":"–"}
/* ---------- courbe ---------- */
function buckets(L,mode){if(mode==="ind")return L.map(function(a){return{y:100*a.s/a.n,lab:fmtD(a.t),tip:fmtDT(a.t)+" · "+LAB[a.e.c]+" : "+a.s+" / "+a.n,n:1}});
var G={},O=[];L.forEach(function(a){var d=new Date(a.t),k,lab,tip;
if(mode==="week"){var m=new Date(d.getFullYear(),d.getMonth(),d.getDate());m.setDate(m.getDate()-(m.getDay()+6)%7);k=+m;lab="S"+isoWeek(m);var e=new Date(+m+6*DAY);tip="Semaine du "+m.toLocaleDateString("fr-FR",{day:"numeric",month:"short"})+" au "+e.toLocaleDateString("fr-FR",{day:"numeric",month:"short"})}
else{k=d.getFullYear()*12+d.getMonth();lab=d.toLocaleDateString("fr-FR",{month:"short"}).replace(".","");tip=d.toLocaleDateString("fr-FR",{month:"long",year:"numeric"})}
if(!G[k]){G[k]={s:0,n:0,c:0,lab:lab,tip:tip,k:k};O.push(G[k])}G[k].s+=a.s;G[k].n+=a.n;G[k].c++});
return O.sort(function(a,b){return a.k-b.k}).map(function(g){return{y:100*g.s/g.n,lab:g.lab,tip:g.tip+" : "+Math.round(100*g.s/g.n)+" % sur "+g.c+" quiz",n:g.c}})}
function smooth(P,top,bot){var d="M"+P[0][0]+" "+P[0][1];for(var i=0;i<P.length-1;i++){var p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2,t=.18,cl=function(v){return Math.max(top,Math.min(bot,v))};d+=" C"+(p1[0]+(p2[0]-p0[0])*t)+" "+cl(p1[1]+(p2[1]-p0[1])*t)+","+(p2[0]-(p3[0]-p1[0])*t)+" "+cl(p2[1]-(p3[1]-p1[1])*t)+","+p2[0]+" "+p2[1]}return d}
function renderChart(){var cat=st.mat||null,L=pick(cat,since(),0),B=buckets(L,st.mode),box=$("rch"),W=Math.max(280,Math.round(box.clientWidth)||600),Ht=Math.max(230,Math.min(300,Math.round(W*.62))),l=46,r=20,t=34,b=42,pw=W-l-r,ph=Ht-t-b;
var cap={ind:"Chaque point est le score d’un quiz.",week:"Moyenne des scores obtenus, semaine par semaine.",month:"Moyenne des scores obtenus, mois par mois."}[st.mode];$("rcap").textContent=cap;
var tr=$("rtr");
if(!B.length){tr.textContent="Pas de données";tr.className="rs-badge flat";box.innerHTML='<p class="rs-empty">Aucun quiz terminé sur cette période. <a href="exercices.html">Lance un quiz</a> pour voir ta courbe 🚀</p>';return}
var Y=function(v){return t+ph*(1-v/100)},X=function(i){return B.length===1?l+pw/2:l+pw*i/(B.length-1)},P=B.map(function(p,i){return[X(i),Y(p.y)]});
if(B.length>1){var h=Math.floor(B.length/2),a1=B.slice(0,h).reduce(function(s,p){return s+p.y},0)/h,a2=B.slice(h).reduce(function(s,p){return s+p.y},0)/(B.length-h),dd=a2-a1;tr.textContent=dd>=2?"En hausse":dd<=-2?"En baisse":"Stable";tr.className="rs-badge "+(dd>=2?"up":dd<=-2?"down":"flat")}else{tr.textContent="Un seul point";tr.className="rs-badge flat"}
var g="";[0,25,50,75,100].forEach(function(v){g+='<line class="rs-g" x1="'+l+'" x2="'+(W-r)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text class="rs-yl" x="'+(l-8)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+v+' %</text>'});
var step=Math.ceil(B.length/Math.max(2,Math.floor(pw/54))),xl="";B.forEach(function(p,i){if(i%step===0||i===B.length-1)xl+='<text class="rs-xl" x="'+P[i][0]+'" y="'+(Ht-14)+'" text-anchor="middle">'+esc(p.lab)+'</text>'});
var line=B.length>1?smooth(P,t,t+ph):"",area=B.length>1?line+" L"+P[P.length-1][0]+" "+Y(0)+" L"+P[0][0]+" "+Y(0)+" Z":"",lp=P[P.length-1];
var pts=P.map(function(q,i){return '<g class="rs-pt" style="--i:'+i+'" tabindex="0" data-tip="'+esc(B[i].tip+(st.mode==="ind"?"":""))+'" data-pct="'+Math.round(B[i].y)+'"><circle class="rs-hit" cx="'+q[0]+'" cy="'+q[1]+'" r="16"/><circle class="rs-dot" cx="'+q[0]+'" cy="'+q[1]+'" r="5"/></g>'}).join("");
box.innerHTML='<svg viewBox="0 0 '+W+' '+Ht+'" role="img" aria-label="Courbe des scores"><defs><linearGradient id="rsg" x1="0" x2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#3b82f6"/></linearGradient><linearGradient id="rsa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b82f6" stop-opacity=".28"/><stop offset="1" stop-color="#3b82f6" stop-opacity="0"/></linearGradient></defs>'+g+'<text class="rs-yt" transform="translate(14 '+(t+ph/2)+') rotate(-90)" text-anchor="middle">Moyenne</text>'+(area?'<path class="rs-area" d="'+area+'"/>':'')+'<line class="rs-mk" x1="'+lp[0]+'" x2="'+lp[0]+'" y1="'+(t-6)+'" y2="'+Y(0)+'"/><text class="rs-ml" x="'+lp[0]+'" y="'+(t-12)+'" text-anchor="'+(lp[0]>W-60?"end":"middle")+'">'+esc(B[B.length-1].lab)+'</text>'+(line?'<path class="rs-line" id="rsl" d="'+line+'"/>':'')+xl+pts+'</svg><div class="rs-tip" id="rtp" hidden></div>';
var pl=$("rsl");if(pl&&!RM){var len=pl.getTotalLength();pl.style.strokeDasharray=len;pl.style.strokeDashoffset=len;requestAnimationFrame(function(){requestAnimationFrame(function(){pl.style.strokeDashoffset=0})})}}
function showTip(g){var tp=$("rtp"),c=$("rch").getBoundingClientRect(),r=g.querySelector(".rs-dot").getBoundingClientRect();tp.innerHTML="<b>"+g.dataset.pct+" %</b> "+esc(g.dataset.tip);tp.hidden=false;var w=tp.offsetWidth,x=r.left+r.width/2-c.left-w/2;x=Math.max(0,Math.min(c.width-w,x));tp.style.left=x+"px";tp.style.top=(r.top-c.top-tp.offsetHeight-10)+"px"}
$("rch").addEventListener("mouseover",function(e){var g=e.target.closest(".rs-pt");if(g)showTip(g)});
$("rch").addEventListener("focusin",function(e){var g=e.target.closest(".rs-pt");if(g)showTip(g)});
$("rch").addEventListener("click",function(e){var g=e.target.closest(".rs-pt");if(g)showTip(g)});
$("rch").addEventListener("mouseleave",function(){var tp=$("rtp");if(tp)tp.hidden=true});
document.addEventListener("scroll",function(){var tp=$("rtp");if(tp)tp.hidden=true},{passive:true});
/* ---------- par matière ---------- */
function mstat(cat,sn){var L=pick(cat,sn,0),a=sum(L),best=null;L.forEach(function(x){if(!best||x.s/x.n>=best.s/best.n)best=x});var last=L[L.length-1],tr=null;
if(L.length>=2){var k=Math.min(3,Math.floor(L.length/2)),cur=sum(L.slice(-k)),prev=sum(L.slice(-2*k,-k));if(prev.n)tr=Math.round(cur.p-prev.p)}
return{L:L,n:L.length,p:a.n?Math.round(a.p):null,best:best?pc(best):null,last:last?pc(last):null,tr:tr}}
function renderMat(){$("rm").innerHTML=MAT.map(function(m,i){var s=mstat(m[0],since());
return '<button type="button" class="rs-mt'+(st.mat===m[0]?" sel":"")+'" style="--i:'+i+';--c:'+m[2]+'" data-m="'+m[0]+'"><span class="rs-mh"><b>'+m[1]+'</b><em>'+(s.p===null?"—":s.p+" %")+'</em></span><span class="rs-bar"><i data-w="'+(s.p||0)+'" style="--w:0%"></i></span><span class="rs-mf"><span>'+s.n+' quiz'+(s.n?'':' · aucun sur la période')+'</span>'+(s.n?'<span>meilleur '+s.best+' % · dernier '+s.last+' %'+(s.tr?' · <u class="'+(s.tr>0?"up":"down")+'">'+(s.tr>0?"▲ +":"▼ −")+Math.abs(s.tr)+' pts</u>':'')+'</span>':'')+'</span></button>'}).join("");
Array.prototype.forEach.call($("rm").querySelectorAll("i[data-w]"),function(i){var w=i.getAttribute("data-w");requestAnimationFrame(function(){requestAnimationFrame(function(){i.style.setProperty("--w",w+"%")})})})}
function openMat(cat){var m=MAT.filter(function(x){return x[0]===cat})[0],s=mstat(cat,0),L=s.L.slice().reverse();lastF=document.activeElement;
$("rmb").innerHTML='<h3 class="rs-mtt" style="color:'+m[2]+'">'+m[1]+'</h3><div class="rs-chips"><span><b>'+(s.p===null?"—":s.p+" %")+'</b>moyenne</span><span><b>'+s.n+'</b>quiz</span><span><b>'+(s.best===null?"—":s.best+" %")+'</b>meilleur</span><span><b>'+(s.last===null?"—":s.last+" %")+'</b>dernier</span></div>'+(L.length?'<ul class="rs-list">'+L.map(function(a){var p=pc(a);return '<li><span class="rs-li">📋</span><span class="rs-lx"><b>'+esc(LAB[a.e.c])+'</b><small>'+fmtDT(a.t)+' · '+a.s+' / '+a.n+'</small></span><span class="rs-pc '+cls(p)+'" title="'+verdict(p)+'">'+p+' %</span></li>'}).join("")+'</ul>':'<p class="rs-empty">Aucun quiz terminé dans cette matière.</p>')+'<a class="btn" href="exercices.html#'+cat+'">🧪 Faire un quiz</a>';
$("rmd").hidden=false;$("rmx").focus()}
function closeMat(){$("rmd").hidden=true;if(lastF&&lastF.focus)lastF.focus()}
$("rm").addEventListener("click",function(e){var b=e.target.closest(".rs-mt");if(b)openMat(b.dataset.m)});
$("rmx").onclick=closeMat;$("rmd").addEventListener("click",function(e){if(e.target===$("rmd"))closeMat()});document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!$("rmd").hidden)closeMat()});
/* ---------- dernières évaluations ---------- */
function renderList(){var L=pick(st.mat||null,since(),0).slice().reverse(),n=showAll?30:3,sh=L.slice(0,n);$("rall").hidden=L.length<=3;$("rall").textContent=showAll?"Réduire":"Voir tout";
$("rl").innerHTML=sh.length?sh.map(function(a,i){var p=pc(a);return '<li style="--i:'+i+'"><span class="rs-li" aria-hidden="true">📋</span><span class="rs-lx"><b>'+esc(LAB[a.e.c])+'</b><small>'+fmtL(a.t)+' · '+a.s+' / '+a.n+(a.e.c==="exam"&&a.e.m&&a.n===a.e.n?' · '+Math.max(1,Math.round(a.e.m/60))+' min':'')+'</small></span><span class="rs-pc '+cls(p)+'" title="'+verdict(p)+'">'+p+' %</span></li>'}).join(""):'<li class="rs-empty">Aucune évaluation sur cette période.</li>'}
/* ---------- points forts / à améliorer ---------- */
function renderForts(){var G={},nm={b1:"SISR · Support (bloc 1)",b2:"SISR · Administration systèmes et réseaux (bloc 2)",b3:"SISR · Cybersécurité (bloc 3)",cejm:"CEJM",mathinfo:"Maths pour l’informatique",mathapp:"Maths approfondies"};
Object.keys(R).forEach(function(k){var c=k.split("|")[0],g=c==="sisr"?(R[k].b||"b2"):c;G[g]=G[g]||{ok:0,n:0,c:c};G[g].n++;if(R[k].ok)G[g].ok++});
var A=Object.keys(G).filter(function(g){return G[g].n>=3&&nm[g]}).map(function(g){return{g:g,l:nm[g],p:Math.round(100*G[g].ok/G[g].n),n:G[g].n,c:G[g].c}});
var good=A.filter(function(a){return a.p>=75}).sort(function(a,b){return b.p-a.p}).slice(0,3),bad=A.filter(function(a){return a.p<75}).sort(function(a,b){return a.p-b.p}).slice(0,3);
$("rpf").innerHTML=good.length?good.map(function(a){return '<li><span>'+esc(a.l)+'</span><b>'+a.p+' % de réussite</b></li>'}).join(""):'<li class="rs-empty">Réponds à quelques questions pour faire apparaître tes points forts.</li>';
$("rpa").innerHTML=bad.length?bad.map(function(a){return '<li><a href="exercices.html#'+a.c+'"><span>'+esc(a.l)+'</span><b>'+a.p+' % de réussite</b><em>Refaire les exercices →</em></a></li>'}).join(""):'<li class="rs-empty">'+(A.length?"Aucun thème en dessous de 75 % : bravo !":"Pas encore assez de réponses pour repérer des points à améliorer.")+'</li>'}
/* ---------- filtres ---------- */
function pressed(box,attr,val){Array.prototype.forEach.call(box.children,function(b){b.setAttribute("aria-pressed",String(b.dataset[attr])===String(val))})}
$("rfm").addEventListener("change",function(){st.mat=this.value;renderAll()});
$("rfp").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;st.per=+b.dataset.p;pressed($("rfp"),"p",st.per);renderAll()});
$("rfo").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;st.mode=b.dataset.m;pressed($("rfo"),"m",st.mode);renderChart()});
$("rall").addEventListener("click",function(){showAll=!showAll;renderList()});
function renderAll(){load();renderKpi();renderChart();renderMat();renderList();renderForts();first=false}
var rt;addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(renderChart,250)});
renderAll();
})();
