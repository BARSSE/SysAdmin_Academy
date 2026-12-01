/* Mon compte : logique de sauvegarde / restauration (aucune dépendance au DOM) */
window.CompteCore=(function(){
var APP="sysadmin-academy",VER=1,MAXBYTES=15*1024*1024;
var BAD={"__proto__":1,"constructor":1,"prototype":1};
var DEFPREFS={theme:"auto",fs:"normal",anim:"on",bg:"on",fcMax:30,fcNew:10,objRem:true,objFlash:20,objQuiz:5,objCours:5};
var PROFKEYS=["nom","prenom","formation","option","annee"];
/* clés localStorage de progression, avec leur emplacement dans le fichier JSON */
var SPEC=[
{k:"sa-done",p:"progress.completedCourses",t:"mapnum"},
{k:"sa-suivi",p:"progress.blockTracking",t:"mapany"},
{k:"sa-res",p:"exercises.answers",t:"mapobj",tf:"t"},
{k:"sa-miss",p:"exercises.toRetry",t:"mapobj"},
{k:"sa-hist",p:"quizResults",t:"arr",cap:200,tf:"d",id:function(e){return e.d+"|"+e.c+"|"+e.s+"|"+e.n},req:{d:"n",c:"s",s:"n",n:"n"}},
{k:"sa-fc",p:"flashcards.mastery",t:"mapobj",tf:"s"},
{k:"sa-fcl",p:"flashcards.reviewLog",t:"arr",cap:3000,tf:"t",id:function(e){return e.t+"|"+e.k},req:{t:"n",k:"s"}},
{k:"sa-fcs",p:"flashcards.sessions",t:"arr",cap:100,tf:"t",id:function(e){return e.id},req:{id:"s",t:"n"}},
{k:"sa-obj",p:"objectives.list",t:"arr",id:function(e){return e.id},req:{id:"any",type:"s",target:"n"}},
{k:"sa-objl",p:"objectives.achieved",t:"arr",cap:300,tf:"t",id:function(e){return e.key},req:{key:"s",t:"n"}},
{k:"sa-act",p:"activity.courseViews",t:"arr",cap:1000,tf:"t",id:function(e){return e.t+"|"+e.h},req:{t:"n",h:"s"}},
{k:"sa-exl",p:"activity.exerciseLog",t:"arr",cap:2000,tf:"t",id:function(e){return e.t+"|"+e.c+"|"+e.q},req:{t:"n",c:"s",q:"s"}},
{k:"sa-time",p:"activity.studyTime",t:"mapnum",date:1},
{k:"sa-fav",p:"favorites",t:"mapany"}
];
var LABELS={"sa-done":"Fiches terminées","sa-act":"Fiches consultées","sa-res":"Réponses aux exercices","sa-hist":"Quiz terminés","sa-fc":"Flashcards suivies","sa-fcl":"Révisions de cartes","sa-fcs":"Sessions de flashcards","sa-obj":"Objectifs","sa-objl":"Objectifs atteints","sa-time":"Jours de révision","sa-fav":"Liens favoris","sa-exl":"Exercices enregistrés","sa-miss":"Questions à refaire","sa-suivi":"Suivi des blocs"};
/* données d'affichage dans l'ordre */
var COUNT_ORDER=["sa-done","sa-act","sa-hist","sa-res","sa-fc","sa-fcl","sa-fcs","sa-obj","sa-objl","sa-time","sa-fav"];

function isObj(v){return v!==null&&typeof v==="object"&&!Array.isArray(v)}
function isNum(v){return typeof v==="number"&&isFinite(v)}
function isStr(v){return typeof v==="string"}
function clone(v){return JSON.parse(JSON.stringify(v))}
/* copie "sûre" d'une valeur JSON : pas de clé dangereuse, profondeur et taille limitées */
function clean(v,d){
 d=d||0;if(d>6)return undefined;
 if(v===null||typeof v==="boolean")return v;
 if(isNum(v))return v;
 if(isStr(v))return v.length>5000?v.slice(0,5000):v;
 if(Array.isArray(v)){if(v.length>6000)v=v.slice(-6000);var a=[];v.forEach(function(x){var c=clean(x,d+1);if(c!==undefined)a.push(c)});return a}
 if(isObj(v)){var o={},n=0;Object.keys(v).forEach(function(k){if(BAD[k]||k.length>300||n>6000)return;var c=clean(v[k],d+1);if(c!==undefined){o[k]=c;n++}});return o}
 return undefined}
function getPath(o,p){var s=p.split(".");for(var i=0;i<s.length;i++){if(!isObj(o))return undefined;o=o[s[i]]}return o}
function setPath(o,p,v){var s=p.split(".");for(var i=0;i<s.length-1;i++){if(!isObj(o[s[i]]))o[s[i]]={};o=o[s[i]]}o[s[s.length-1]]=v}
function empty(t){return t==="arr"?[]:{}}
function size(v){return Array.isArray(v)?v.length:isObj(v)?Object.keys(v).length:0}

/* ---------- stockage ---------- */
function rd(k){try{var s=localStorage.getItem(k);return s===null?null:JSON.parse(s)}catch(e){return null}}
function rawGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function wr(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function rawSet(k,s){try{localStorage.setItem(k,s);return true}catch(e){return false}}
function del(k){try{localStorage.removeItem(k)}catch(e){}}
function available(){try{localStorage.setItem("sa-test","1");localStorage.removeItem("sa-test");return true}catch(e){return false}}
function bestKeys(){var L=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf("sa-best-")===0)L.push(k)}}catch(e){}return L}

function normProfile(p){var o={};if(!isObj(p))return o;PROFKEYS.forEach(function(k){if(isStr(p[k])&&p[k].trim())o[k]=p[k].trim().slice(0,60)});if(isNum(p.created)&&p.created>0)o.created=p.created;return o}
function normPrefs(p){
 var o={};if(!isObj(p))return o;
 if(["auto","light","dark"].indexOf(p.theme)>-1)o.theme=p.theme;
 if(["normal","large"].indexOf(p.fs)>-1)o.fs=p.fs;
 if(["on","off"].indexOf(p.anim)>-1)o.anim=p.anim;
 if(["on","off"].indexOf(p.bg)>-1)o.bg=p.bg;
 if([10,20,30,50].indexOf(p.fcMax)>-1)o.fcMax=p.fcMax;
 if([0,5,10,15,20].indexOf(p.fcNew)>-1)o.fcNew=p.fcNew;
 if(typeof p.objRem==="boolean")o.objRem=p.objRem;
 [["objFlash",200],["objQuiz",50],["objCours",30]].forEach(function(r){if(Number.isInteger(p[r[0]])&&p[r[0]]>=1&&p[r[0]]<=r[1])o[r[0]]=p[r[0]]});
 return o}
function prefsAll(p){var o=clone(DEFPREFS);Object.keys(p||{}).forEach(function(k){o[k]=p[k]});return o}

/* ---------- état courant ---------- */
function themeNow(){var t=rawGet("sa-theme");return t==="light"||t==="dark"?t:"auto"}
function collect(){
 var S={flat:{},best:{},profile:normProfile(rd("sa-profile")),prefs:normPrefs(rd("sa-pref"))};
 SPEC.forEach(function(s){var v=rd(s.k);S.flat[s.k]=(s.t==="arr"?Array.isArray(v):isObj(v))?v:empty(s.t)});
 bestKeys().forEach(function(k){var n=Number(rawGet(k));if(isFinite(n))S.best[k.slice(8)]=n});
 S.prefs.theme=themeNow();
 return S}
function total(S){var n=0;SPEC.forEach(function(s){n+=size(S.flat[s.k])});return n+size(S.best)}
function snapshotRaw(){var R={};SPEC.forEach(function(s){R[s.k]=rawGet(s.k)});bestKeys().forEach(function(k){R[k]=rawGet(k)});["sa-profile","sa-pref","sa-theme"].forEach(function(k){R[k]=rawGet(k)});return R}
function restoreRaw(R){bestKeys().forEach(function(k){if(!(k in R))del(k)});Object.keys(R).forEach(function(k){if(R[k]===null)del(k);else rawSet(k,R[k])})}
function lastActivity(S){
 var m=0;function up(L,f){(L||[]).forEach(function(e){if(isObj(e)&&isNum(e[f])&&e[f]>m)m=e[f]})}
 up(S.flat["sa-act"],"t");up(S.flat["sa-exl"],"t");up(S.flat["sa-fcl"],"t");up(S.flat["sa-hist"],"d");up(S.flat["sa-fcs"],"t");
 Object.keys(S.flat["sa-done"]||{}).forEach(function(k){var v=S.flat["sa-done"][k];if(isNum(v)&&v>m)m=v});
 return m}

/* ---------- export ---------- */
function pad(n){return("0"+n).slice(-2)}
function dateStr(d){d=d||new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function build(S,when){
 when=when||new Date();
 var o={app:APP,version:VER,exportDate:dateStr(when),exportedAt:when.toISOString(),profile:S.profile,preferences:prefsAll(S.prefs)};
 SPEC.forEach(function(s){setPath(o,s.p,S.flat[s.k])});
 setPath(o,"exercises.bestScores",S.best);
 var c={};SPEC.forEach(function(s){c[s.k]=size(S.flat[s.k])});o.meta={counts:c};
 return o}
function fileName(d){return"sysadmin-academy-backup-"+dateStr(d)+".json"}

/* ---------- lecture / vérification d'un fichier ---------- */
function sanitizeSpec(s,raw){
 var out=empty(s.t),ign=0;
 if(s.t==="arr"){
  if(!Array.isArray(raw))return{bad:true,val:out,ign:0};
  var seen={};
  raw.forEach(function(e){
   if(!isObj(e)){ign++;return}
   var okk=true;Object.keys(s.req||{}).forEach(function(f){var ty=s.req[f],v=e[f];
    if(ty==="n"&&!isNum(v))okk=false;else if(ty==="s"&&!isStr(v))okk=false;else if(ty==="any"&&!(isNum(v)||isStr(v)))okk=false});
   if(!okk){ign++;return}
   var c=clean(e);if(!isObj(c)){ign++;return}
   var id=s.id?s.id(c):null;if(id!==null){if(seen[id]){return}seen[id]=1}
   out.push(c)});
  if(s.cap&&out.length>s.cap){if(s.tf)out.sort(function(a,b){return a[s.tf]-b[s.tf]});out=out.slice(-s.cap)}
  return{val:out,ign:ign}}
 if(!isObj(raw))return{bad:true,val:out,ign:0};
 Object.keys(raw).forEach(function(k){
  var v=raw[k];if(BAD[k]||!k||k.length>300){ign++;return}
  if(s.t==="mapnum"){if(!isNum(v)||(s.date&&!/^\d{4}-\d{2}-\d{2}$/.test(k))){ign++;return}out[k]=v}
  else if(s.t==="mapobj"){if(!isObj(v)){ign++;return}var c=clean(v);if(c)out[k]=c;else ign++}
  else{var c2=clean(v);if(c2===undefined)ign++;else out[k]=c2}});
 return{val:out,ign:ign}}
function parse(text){
 var R={ok:false,error:"",warnings:[]};
 if(!isStr(text)||!text.trim()){R.error="Le fichier est vide.";return R}
 if(text.length>MAXBYTES){R.error="Le fichier est trop volumineux (15 Mo maximum).";return R}
 var o;try{o=JSON.parse(text)}catch(e){R.error="Le fichier n’est pas un JSON valide : il est peut-être corrompu ou incomplet.";return R}
 if(!isObj(o)){R.error="La structure du fichier est incorrecte : un objet JSON est attendu.";return R}
 if(o.app!==APP){R.error="Ce fichier n’est pas une sauvegarde de SysAdmin Academy.";return R}
 if(!Number.isInteger(o.version)||o.version<1){R.error="Le numéro de version de la sauvegarde est absent ou invalide.";return R}
 if(o.version>VER){R.error="Version incompatible : cette sauvegarde est en version "+o.version+" alors que cette page gère jusqu’à la version "+VER+". Mets le site à jour avant de la restaurer.";return R}
 var S={flat:{},best:{},profile:{},prefs:{}},present={},ign=0,bad=[];
 SPEC.forEach(function(s){
  var raw=getPath(o,s.p);
  if(raw===undefined){S.flat[s.k]=empty(s.t);return}
  var r=sanitizeSpec(s,raw);
  if(r.bad){bad.push(s.p);S.flat[s.k]=empty(s.t);return}
  S.flat[s.k]=r.val;present[s.k]=1;ign+=r.ign});
 var bs=getPath(o,"exercises.bestScores");
 if(bs!==undefined){
  if(!isObj(bs))bad.push("exercises.bestScores");
  else{present.best=1;Object.keys(bs).forEach(function(k){if(/^[A-Za-z0-9_-]{1,40}$/.test(k)&&isNum(bs[k])&&bs[k]>=0&&bs[k]<=1000)S.best[k]=bs[k];else ign++})}}
 if(o.profile!==undefined){if(isObj(o.profile)){S.profile=normProfile(o.profile);present.profile=1}else bad.push("profile")}
 if(o.preferences!==undefined){if(isObj(o.preferences)){S.prefs=normPrefs(o.preferences);present.prefs=1}else bad.push("preferences")}
 if(bad.length)R.warnings.push("Section(s) de structure incorrecte, ignorée(s) : "+bad.join(", ")+".");
 if(ign)R.warnings.push(ign+" entrée"+(ign>1?"s":"")+" invalide"+(ign>1?"s":"")+" ignorée"+(ign>1?"s":"")+".");
 var rec=total(S)+size(S.profile)+size(S.prefs);
 if(!rec){R.error="Cette sauvegarde ne contient aucune donnée récupérable."+(bad.length?" Section(s) de structure incorrecte : "+bad.join(", ")+".":"");return R}
 var d=null;if(isStr(o.exportedAt)&&!isNaN(Date.parse(o.exportedAt)))d=Date.parse(o.exportedAt);else if(isStr(o.exportDate)&&/^\d{4}-\d{2}-\d{2}$/.test(o.exportDate))d=Date.parse(o.exportDate+"T12:00:00");
 R.ok=true;R.state=S;R.present=present;R.version=o.version;R.exportedAt=d;R.ignored=ign;return R}

/* ---------- fusion ---------- */
function mergeArr(s,A,B){
 var seen={},out=[];
 A.concat(B).forEach(function(e){var id=s.id?s.id(e):JSON.stringify(e);if(seen[id])return;seen[id]=1;out.push(e)});
 if(s.tf)out.sort(function(a,b){return a[s.tf]-b[s.tf]});
 return s.cap&&out.length>s.cap?out.slice(-s.cap):out}
function mergeMap(s,A,B){
 var out=clone(A);
 Object.keys(B).forEach(function(k){
  if(!(k in out)){out[k]=clone(B[k]);return}
  if(s.k==="sa-time"){out[k]=Math.max(out[k],B[k])}
  else if(s.k==="sa-fc"||s.k==="sa-res"){var tf=s.tf,a=out[k][tf]||0,b=B[k][tf]||0;if(b>a)out[k]=clone(B[k])}
  else if(s.t==="mapany"&&isObj(out[k])&&isObj(B[k])){Object.keys(B[k]).forEach(function(f){if(!(f in out[k]))out[k][f]=clone(B[k][f])})}});
 return out}
function merge(cur,imp){
 var S={flat:{},best:{},profile:clone(cur.profile),prefs:clone(cur.prefs)};
 SPEC.forEach(function(s){S.flat[s.k]=s.t==="arr"?mergeArr(s,cur.flat[s.k],imp.flat[s.k]):mergeMap(s,cur.flat[s.k],imp.flat[s.k])});
 /* une question refaite avec succès (résultat plus récent) ne reste pas « à refaire » */
 Object.keys(S.flat["sa-miss"]).forEach(function(k){if(!(k in cur.flat["sa-miss"])){var r=S.flat["sa-res"][k];if(r&&r.ok===1)delete S.flat["sa-miss"][k]}});
 S.best=clone(cur.best);Object.keys(imp.best).forEach(function(k){if(!(k in S.best)||imp.best[k]>S.best[k])S.best[k]=imp.best[k]});
 PROFKEYS.forEach(function(k){if(!S.profile[k]&&imp.profile[k])S.profile[k]=imp.profile[k]});
 if(imp.profile.created&&(!S.profile.created||imp.profile.created<S.profile.created))S.profile.created=imp.profile.created;
 Object.keys(imp.prefs).forEach(function(k){if(!(k in S.prefs))S.prefs[k]=imp.prefs[k]});
 return S}

/* ---------- écriture sécurisée (avec retour en arrière si le stockage est plein) ---------- */
function writeState(S,only){
 var snap=snapshotRaw(),okk=true;
 function put(k,v,empt){if(!okk)return;if(empt){del(k)}else if(!wr(k,v))okk=false}
 SPEC.forEach(function(s){if(only&&!only[s.k])return;put(s.k,S.flat[s.k],size(S.flat[s.k])===0)});
 if(!only||only.best){bestKeys().forEach(function(k){del(k)});Object.keys(S.best).forEach(function(k){if(okk&&!rawSet("sa-best-"+k,String(S.best[k])))okk=false})}
 if(!only||only.profile){put("sa-profile",S.profile,size(S.profile)===0)}
 if(!only||only.prefs){var p=clone(S.prefs);var th=p.theme;delete p.theme;put("sa-pref",p,size(p)===0);
  if(okk&&th){if(th==="auto")del("sa-theme");else rawSet("sa-theme",th)}}
 if(!okk){restoreRaw(snap);return false}
 return true}
function replaceWith(imp,present){return writeState(imp,present)}
function mergeInto(imp){var cur=collect(),m=merge(cur,imp);return{ok:writeState(m),added:Math.max(0,total(m)-total(cur))}}

/* ---------- sauvegarde de sécurité ---------- */
function makeSafety(reason){var json=JSON.stringify(build(collect()),null,2);return wr("sa-safety",{at:Date.now(),reason:reason,json:json})}
function getSafety(){var s=rd("sa-safety");return isObj(s)&&isStr(s.json)&&isNum(s.at)?s:null}

/* ---------- réinitialisation ---------- */
function resetProgress(){
 if(!makeSafety("avant la réinitialisation de la progression"))return false;
 SPEC.forEach(function(s){del(s.k)});bestKeys().forEach(del);return true}

/* ---------- déconnexion : efface les données personnelles de cet appareil (les réglages d'affichage restent) ---------- */
function logout(){SPEC.forEach(function(s){del(s.k)});bestKeys().forEach(del);["sa-profile","sa-lastbackup","sa-safety"].forEach(del);return true}

return{logout:logout,APP:APP,VER:VER,SPEC:SPEC,LABELS:LABELS,COUNT_ORDER:COUNT_ORDER,DEFPREFS:DEFPREFS,available:available,rd:rd,wr:wr,del:del,rawGet:rawGet,collect:collect,total:total,size:size,build:build,fileName:fileName,parse:parse,merge:merge,replaceWith:replaceWith,mergeInto:mergeInto,makeSafety:makeSafety,getSafety:getSafety,resetProgress:resetProgress,lastActivity:lastActivity,prefsAll:prefsAll,normPrefs:normPrefs,normProfile:normProfile,themeNow:themeNow,dateStr:dateStr}
})();
