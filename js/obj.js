/* Évaluation des objectifs personnels (partagée par Vue d'ensemble, Historique, quiz et flashcards) */
window.OBJ=(function(){
var D=DATA,DAY=864e5,LABM={"SISR":"sisr","CEJM":"cejm","Maths pour l’informatique":"mathinfo","Maths approfondies":"mathapp"};
function LS(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
var CBYH={};D.F.forEach(function(f){if(LABM[f[2]])CBYH[f[1]]={m:LABM[f[2]]}});
var FK={};function addF(k,d){if(!FK[k])FK[k]={d:d}}
D.G.forEach(function(x){addF(x[0]+" ?","def")});Object.keys(D.D).forEach(function(m){D.D[m].forEach(function(x){addF("Définition : "+x[0]+" ?","def")})});
D.P.forEach(function(x){addF("Port de "+x[2]+" ?","por")});D.C.forEach(function(x){addF(x[0],"cmd")});
var H=[],FL=[],DN={},TM={};
function refresh(){H=LS("sa-hist")||[];FL=LS("sa-fcl")||[];DN=LS("sa-done")||{};TM=LS("sa-time")||{}}
function today0(){var d=new Date();d.setHours(0,0,0,0);return d}
function fmtMin(m){return m<60?m+" min":Math.floor(m/60)+" h "+("0"+m%60).slice(-2)}
function minsIn(a,b){var t=0;Object.keys(TM).forEach(function(k){var d=+new Date(k+"T00:00:00");if(d+DAY>a&&d<=b)t+=TM[k]});return Math.round(t/60)}
function win(o){var n=Date.now();if(o.rep==="day")return[+today0(),n];if(o.rep==="week"){var d=today0(),w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return[+d,n]}return[+new Date(o.start+"T00:00:00"),o.due?+new Date(o.due+"T23:59:59"):Infinity]}
function prog(o){var w=win(o),a=w[0],b=w[1],v=0,txt="",t=o.target;
if(o.type==="quiz"){v=H.filter(function(e){return e.d>=a&&e.d<=b&&(!o.mat||e.c===o.mat)&&(!o.min||(e.n&&100*e.s/e.n>=o.min))}).length;txt=v+" / "+t+" quiz"+(o.min?" (≥ "+o.min+" %)":"")}
else if(o.type==="flash"){var S={};FL.forEach(function(e){if(e.t>=a&&e.t<=b&&FK[e.k]&&(!o.cat||FK[e.k].d===o.cat))S[e.k]=1});v=Object.keys(S).length;txt=v+" / "+t+" flashcards"}
else if(o.type==="cours"){v=Object.keys(DN).filter(function(h){return CBYH[h]&&DN[h]>=a&&DN[h]<=b&&(!o.mat||CBYH[h].m===o.mat)}).length;txt=v+" / "+t+" fiche"+(t>1?"s":"")}
else if(o.type==="temps"){v=minsIn(a,b);txt=fmtMin(v)+" / "+fmtMin(t)}
else if(o.type==="maitrise"){var L=H.filter(function(e){return e.d>=a&&e.d<=b&&e.c===o.mat}),s=0,n=0;L.forEach(function(e){s+=e.s;n+=e.n});v=n?Math.round(100*s/n):0;txt=v+" / "+t+" %"+(o.minq?" · "+L.length+" / "+o.minq+" quiz":"");return{v:v,txt:txt,pct:Math.min(100,100*v/t),done:v>=t&&L.length>=(o.minq||0)}}
else{v=o.cur||0;txt=v+" / "+t+" "+(o.unit||"")}
return{v:v,txt:txt,pct:Math.min(100,100*v/t),done:v>=t}}
function status(o,p){if(p.done)return{c:"ok",t:"Atteint"};var n=Date.now();if(o.rep==="once"&&o.due&&n>+new Date(o.due+"T23:59:59"))return{c:"late",t:"Expiré"};if(o.rep==="once"&&+new Date(o.start+"T00:00:00")>n)return{c:"soon",t:"À venir"};return{c:o.type==="maitrise"?"warn":"run",t:"En cours"}}
function dueSoon(o,p){var pf=LS("sa-pref")||{};if(pf.objRem===false||!o.rem||p.done||!o.due||o.rep!=="once")return null;var d=Math.ceil((+new Date(o.due+"T23:59:59")-Date.now())/DAY);return d>=0&&d<=2?d:null}
/* enregistre l'atteinte d'un objectif (une fois par période pour les objectifs récurrents) */
function stamp(){refresh();var OB=LS("sa-obj")||[],L=LS("sa-objl")||[],seen={},ch=false;L.forEach(function(e){seen[e.key]=1});
OB.forEach(function(o){var p=prog(o);if(!p.done)return;var key=o.id+"|"+(o.rep==="once"?"once":win(o)[0]);if(seen[key])return;seen[key]=1;ch=true;L.push({t:Date.now(),key:key,id:o.id,name:o.name,type:o.type,txt:p.txt,target:o.target,unit:o.unit||"",mat:o.mat||"",rep:o.rep})});
if(ch)LS("sa-objl",L.slice(-300))}
return{refresh:refresh,prog:prog,status:status,dueSoon:dueSoon,stamp:stamp}
})();
