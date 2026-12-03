/* Comptes facultatifs, connexion, sauvegarde et garde de sortie : chargé sur TOUTES les pages.
   Aucun serveur : les comptes sont enregistrés dans le navigateur (localStorage). */
window.SASession=(function(){
var C=window.CompteCore,d=document;
var AK="sa-accounts",SK="sa-session",SIG="sa-savesig",ANNEES=["1re année","2e année"];
var uid=0,mods=[],leaveOK=false,navInternal=false,navT=0,leaveT=0,leaveBox=null,toastT=0;

/* ---------- utilitaires ---------- */
function lget(k){try{var s=localStorage.getItem(k);return s===null?null:JSON.parse(s)}catch(e){return null}}
function lset(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function ldel(k){try{localStorage.removeItem(k)}catch(e){}}
function nz(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim()}
function tidy(s){return String(s||"").replace(/\s+/g," ").trim().slice(0,60)}
function idOf(p,n){return nz(p)+"|"+nz(n)}
function el(t,c,x){var e=d.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
function isObj(v){return v!==null&&typeof v==="object"&&!Array.isArray(v)}
function fmt(t){return new Date(t).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})}
function fire(){try{d.dispatchEvent(new CustomEvent("sa-account"))}catch(e){}}

/* ---------- comptes ---------- */
function accounts(){var a=lget(AK);return isObj(a)?a:{}}
function current(){
 var id=lget(SK),A=accounts();
 if(typeof id!=="string"||!Object.prototype.hasOwnProperty.call(A,id)||!isObj(A[id]))return null;
 var a=A[id];return{id:id,prenom:String(a.prenom||""),nom:String(a.nom||""),annee:ANNEES.indexOf(a.annee)>-1?a.annee:ANNEES[0],photo:typeof a.photo==="string"?a.photo:"",created:typeof a.created==="number"?a.created:Date.now()}}
function syncProfile(){
 var a=current();if(!a)return;
 lset("sa-profile",C.normProfile({prenom:a.prenom,nom:a.nom,formation:"BTS SIO",option:"SISR",annee:a.annee,created:a.created}))}
function checkFields(f,needAnnee){
 var p=tidy(f.prenom),n=tidy(f.nom);
 if(!p)return"Indique ton prénom.";
 if(!n)return"Indique ton nom.";
 if(needAnnee&&ANNEES.indexOf(f.annee)<0)return"Choisis ton année de BTS (1re ou 2e année).";
 return""}
function createAccount(f){
 if(!C.available())return{ok:false,error:"Le stockage local de ce navigateur est indisponible : impossible de créer un compte."};
 var e=checkFields(f,true);if(e)return{ok:false,error:e};
 var p=tidy(f.prenom),n=tidy(f.nom),id=idOf(p,n),A=accounts();
 if(Object.prototype.hasOwnProperty.call(A,id))return{ok:false,error:"Un compte existe déjà à ce nom sur cet appareil. Utilise « Me connecter »."};
 A[id]={prenom:p,nom:n,annee:f.annee,photo:f.photo||"",created:Date.now()};
 if(!lset(AK,A)||!lset(SK,id))return{ok:false,error:"Impossible d’enregistrer le compte (stockage plein ?)."};
 syncProfile();fire();return{ok:true,account:current()}}
function login(f){
 var e=checkFields(f,false);if(e)return{ok:false,error:e};
 var id=idOf(f.prenom,f.nom),A=accounts();
 if(!Object.prototype.hasOwnProperty.call(A,id))return{ok:false,error:"Aucun compte à ce nom sur cet appareil. Vérifie l’orthographe, ou crée un compte."};
 if(!lset(SK,id))return{ok:false,error:"Impossible d’ouvrir la session (stockage indisponible)."};
 syncProfile();fire();return{ok:true,account:current()}}
function updateAccount(patch){
 var cur=current();if(!cur)return{ok:false,error:"Tu n’es pas connecté·e."};
 var f={prenom:"prenom" in patch?patch.prenom:cur.prenom,nom:"nom" in patch?patch.nom:cur.nom,annee:"annee" in patch?patch.annee:cur.annee};
 var e=checkFields(f,true);if(e)return{ok:false,error:e};
 var p=tidy(f.prenom),n=tidy(f.nom),id=idOf(p,n),A=accounts();
 if(id!==cur.id&&Object.prototype.hasOwnProperty.call(A,id))return{ok:false,error:"Un autre compte existe déjà à ce nom."};
 var rec={prenom:p,nom:n,annee:f.annee,photo:"photo" in patch?(patch.photo||""):cur.photo,created:cur.created};
 delete A[cur.id];A[id]=rec;
 if(!lset(AK,A)||!lset(SK,id)){return{ok:false,error:"Impossible d’enregistrer (stockage plein ?)."}}
 syncProfile();fire();return{ok:true,account:current()}}
function endSession(){ldel(SK);ldel(SIG);fire()}
function removeAccount(){
 var cur=current();if(!cur)return false;
 var A=accounts();delete A[cur.id];lset(AK,A);ldel(SK);ldel(SIG);ldel("sa-profile");fire();return true}

/* ---------- avatar et photo ---------- */
function initials(a){var f=Array.from(String(a.prenom||"").trim())[0]||"",l=Array.from(String(a.nom||"").trim())[0]||"";return(f+l).toUpperCase()||"?"}
function avatar(node,a){
 node.textContent="";
 if(a&&typeof a.photo==="string"&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(a.photo)){var i=d.createElement("img");i.alt="";i.src=a.photo;node.appendChild(i)}
 else node.textContent=a?initials(a):"👤"}
function readPhoto(file){
 return new Promise(function(res,rej){
  if(!file||!/^image\/(png|jpe?g|webp|gif)$/i.test(file.type))return rej("Choisis une image (PNG, JPG, WebP ou GIF).");
  if(file.size>10*1024*1024)return rej("Cette image est trop lourde (10 Mo maximum).");
  var url=URL.createObjectURL(file),img=new Image();
  img.onload=function(){
   try{var S=256,c=d.createElement("canvas");c.width=c.height=S;var x=c.getContext("2d"),m=Math.min(img.width,img.height);
    x.fillStyle="#fff";x.fillRect(0,0,S,S);x.drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,S,S);
    URL.revokeObjectURL(url);res(c.toDataURL("image/jpeg",.85))}
   catch(e){URL.revokeObjectURL(url);rej("Impossible de traiter cette image.")}};
  img.onerror=function(){URL.revokeObjectURL(url);rej("Impossible de lire cette image.")};
  img.src=url})}

/* ---------- sauvegarde de la progression ---------- */
function sigNow(){
 var S=C.collect(),s=JSON.stringify(S.flat)+JSON.stringify(S.best),h=5381;
 for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;
 return h+":"+s.length}
function hasProgress(){return C.total(C.collect())>0}
function isUnsaved(){return hasProgress()&&lget(SIG)!==sigNow()}
function markSaved(){lset(SIG,sigNow())}
function download(text,name){
 var url=URL.createObjectURL(new Blob([text],{type:"application/json"})),a=d.createElement("a");
 a.href=url;a.download=name;d.body.appendChild(a);a.click();
 setTimeout(function(){URL.revokeObjectURL(url);if(a.parentNode)a.parentNode.removeChild(a)},500)}
function exportNow(){
 try{var now=new Date(),S=C.collect();S.prefs.theme=C.themeNow();
  var json=JSON.stringify(C.build(S,now),null,2),name=C.fileName(now);
  download(json,name);C.wr("sa-lastbackup",now.getTime());markSaved();
  return{ok:true,name:name}}
 catch(e){return{ok:false,error:"L’export a échoué : "+(e&&e.message?e.message:"erreur inconnue")}}}

/* ---------- styles injectés (toutes les pages) ---------- */
function css(){
 if(d.getElementById("sa-session-css"))return;
 var s=el("style");s.id="sa-session-css";
 s.textContent=".sa-md .mp{width:min(520px,100%)}.sa-md .mp h3{font-size:1.45rem}"+
 ".sa-p{line-height:1.55;margin:.5rem 0}.sa-info{color:var(--muted);font-size:.85rem;line-height:1.5;margin:.4rem 0}"+
 ".sa-wrn{margin:.6rem 0;padding:.7rem .9rem;border:1px solid #f59e0b;border-radius:12px;background:#f59e0b1f;font-size:.9rem;line-height:1.5}"+
 ".sa-err{margin:.2rem 0 0;padding:.7rem .9rem;border:1px solid #ef4444;border-radius:12px;background:#ef44441a;font-size:.88rem;line-height:1.5}.sa-err[hidden]{display:none}"+
 ".sa-form{display:grid;gap:.8rem;margin-top:.8rem}.sa-form label{display:flex;flex-direction:column;gap:.35rem;font-size:.85rem;color:var(--muted)}"+
 ".sa-form input,.sa-form select{font:inherit;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:.65rem .8rem;width:100%;min-width:0}"+
 ".sa-form input:focus,.sa-form select:focus{outline:none;border-color:var(--em);box-shadow:0 0 0 3px #10b98133}"+
 ".sa-form input:disabled{opacity:.65;cursor:not-allowed}.sa-form small{color:var(--muted);font-size:.78rem}"+
 ".sa-two{display:grid;grid-template-columns:1fr 1fr;gap:.8rem}@media(max-width:480px){.sa-two{grid-template-columns:1fr}}"+
 ".sa-ph{display:flex;align-items:center;gap:1rem;flex-wrap:wrap}.sa-ph .sa-b{display:flex;gap:.5rem;flex-wrap:wrap}"+
 ".sa-av{flex:none;width:72px;height:72px;border-radius:50%;display:grid;place-items:center;overflow:hidden;font-size:1.8rem;font-weight:700;color:#fff;background:linear-gradient(135deg,var(--violet),var(--blue));box-shadow:0 0 18px #8b5cf666}"+
 ".sa-av img{width:100%;height:100%;object-fit:cover;display:block}"+
 ".sa-sm{padding:.5rem .9rem!important;font-size:.85rem}"+
 ".sa-choices{display:grid;gap:.6rem;margin-top:1rem}.sa-choices .btn{text-align:left;width:100%}"+
 ".sa-choices .btn small{display:block;opacity:.85;font-size:.78rem;margin-top:.15rem}"+
 ".btn.sa-ghost{background:var(--bg);color:var(--text);border:1px solid var(--line);animation:none;box-shadow:none}"+
 ".btn.sa-danger{background:linear-gradient(90deg,#dc2626,#f97316);animation:none}"+
 ".sa-link{background:none;border:0;color:var(--blue);font:inherit;font-size:.88rem;cursor:pointer;text-decoration:underline;padding:.2rem 0;justify-self:start}"+
 ".sa-toast{position:fixed;left:50%;bottom:calc(1.2rem + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:95;max-width:min(92vw,520px);padding:.75rem 1.1rem;border-radius:12px;border:1px solid var(--em);background:var(--panel);color:var(--text);box-shadow:0 10px 30px #0006;font-size:.9rem;line-height:1.45}"+
 ".sa-toast.err{border-color:#ef4444}.sa-toast[hidden]{display:none}";
 d.head.appendChild(s)}

function toast(msg,err){
 css();var t=d.getElementById("sa-toast");
 if(!t){t=el("div","sa-toast");t.id="sa-toast";t.setAttribute("role","status");t.setAttribute("aria-live","polite");d.body.appendChild(t)}
 t.textContent=msg;t.className="sa-toast"+(err?" err":"");t.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){t.hidden=true},err?6000:4200)}

/* ---------- fenêtres ---------- */
function btn(title,sub,cls,fn){var b=el("button","btn "+(cls||""));b.type="button";b.appendChild(d.createTextNode(title));if(sub)b.appendChild(el("small",null,sub));b.onclick=fn;return b}
function modal(title,o){
 css();o=o||{};
 var back=d.activeElement,m=el("div","modal sa-md"),p=el("div","mp"),x=el("button","mx","✕"),h=el("h3",null,title),body=el("div"),tid="sa-t"+(++uid),api;
 h.id=tid;p.setAttribute("role","dialog");p.setAttribute("aria-modal","true");p.setAttribute("aria-labelledby",tid);
 x.type="button";x.setAttribute("aria-label","Fermer");
 p.appendChild(x);p.appendChild(h);p.appendChild(body);m.appendChild(p);
 function close(){
  if(!m.parentNode)return;m.parentNode.removeChild(m);
  mods=mods.filter(function(z){return z!==api});
  if(!mods.length)d.removeEventListener("keydown",key);
  if(back&&back.focus&&d.contains(back))try{back.focus()}catch(e){}}
 function dismiss(){close();if(o.onDismiss)o.onDismiss()}
 function key(e){if(e.key==="Escape"&&mods.length&&mods[mods.length-1]===api){e.preventDefault();dismiss()}}
 api={body:body,close:close,dismiss:dismiss,root:m};
 x.onclick=dismiss;m.addEventListener("mousedown",function(e){if(e.target===m)dismiss()});
 if(!mods.length)d.addEventListener("keydown",key);
 mods.push(api);d.body.appendChild(m);
 setTimeout(function(){var f=body.querySelector("input:not([disabled]),select:not([disabled]),button");if(f)f.focus()},60);
 return api}

function confirmBox(o){
 var m=modal(o.title);m.body.appendChild(el("p","sa-p",o.text));
 var ch=el("div","sa-choices");
 ch.appendChild(btn(o.ok,o.okSub,o.danger?"sa-danger":"",function(){m.close();o.onOk()}));
 ch.appendChild(btn("Annuler","Aucune modification.","sa-ghost",m.dismiss));
 m.body.appendChild(ch);return m}

function openCreate(){
 var cur=current();if(cur)return toast("Tu es déjà connecté·e en tant que "+cur.prenom+" "+cur.nom+".");
 if(!C.available())return toast("Le stockage local est indisponible : impossible de créer un compte.",true);
 var m=modal("Créer mon compte"),photo="",lp=C.normProfile(lget("sa-profile"));
 m.body.appendChild(el("p","sa-info","Un compte est facultatif. Il te permet de sauvegarder et de restaurer ta progression. Il reste dans ce navigateur."));
 var f=el("form","sa-form");f.noValidate=true;f.autocomplete="off";
 function field(lbl,input){var l=el("label");l.appendChild(d.createTextNode(lbl));l.appendChild(input);return l}
 function inp(type,ph){var i=el("input");i.type=type;i.maxLength=60;i.placeholder=ph||"";return i}
 var ip=inp("text","Ex. : Camille"),inm=inp("text","Ex. : Martin"),sa=el("select");
 ip.value=lp.prenom||"";inm.value=lp.nom||"";ip.required=inm.required=true;
 sa.appendChild(new Option("Choisir…",""));ANNEES.forEach(function(a){sa.appendChild(new Option(a,a))});if(ANNEES.indexOf(lp.annee)>-1)sa.value=lp.annee;
 var two=el("div","sa-two");two.appendChild(field("Prénom",ip));two.appendChild(field("Nom",inm));f.appendChild(two);
 f.appendChild(field("Année de BTS",sa));
 var t2=el("div","sa-two"),ib=inp("text");ib.value="BTS SIO";ib.disabled=true;var is=inp("text");is.value="SISR";is.disabled=true;
 t2.appendChild(field("Type de BTS",ib));t2.appendChild(field("Spécialité",is));f.appendChild(t2);
 f.appendChild(el("small",null,"Le BTS SIO option SISR est le seul choix possible : ces deux champs sont fixes."));
 var ph=el("div","sa-ph"),av=el("div","sa-av"),pb=el("div","sa-b"),fi=el("input");fi.type="file";fi.accept="image/png,image/jpeg,image/webp,image/gif";fi.hidden=true;
 var bp=el("button","btn alt sa-sm","📷 Ajouter une photo (facultatif)");bp.type="button";var br=el("button","btn sa-ghost sa-sm","Retirer");br.type="button";br.hidden=true;
 function pv(){avatar(av,{prenom:ip.value,nom:inm.value,photo:photo});if(!photo&&!ip.value.trim()&&!inm.value.trim())av.textContent="?";br.hidden=!photo}
 ip.addEventListener("input",pv);inm.addEventListener("input",pv);pv();
 bp.onclick=function(){fi.click()};
 fi.onchange=function(){var fl=fi.files&&fi.files[0];if(!fl)return;readPhoto(fl).then(function(u){photo=u;pv();err.hidden=true}).catch(function(m2){err.textContent=m2;err.hidden=false});fi.value=""};
 br.onclick=function(){photo="";pv()};
 pb.appendChild(bp);pb.appendChild(br);ph.appendChild(av);ph.appendChild(pb);ph.appendChild(fi);f.appendChild(ph);
 f.appendChild(el("small",null,"Sans photo, tes initiales (première lettre du prénom et du nom) s’affichent."));
 var err=el("div","sa-err");err.hidden=true;err.setAttribute("role","alert");f.appendChild(err);
 var ch=el("div","sa-choices"),ok=btn("✨ Créer mon compte","",""),ca=btn("Annuler","Aucun compte ne sera créé.","sa-ghost",m.dismiss);ok.type="submit";
 ch.appendChild(ok);ch.appendChild(ca);f.appendChild(ch);
 var lk=el("button","sa-link","J’ai déjà un compte : me connecter");lk.type="button";lk.onclick=function(){m.close();openLogin()};f.appendChild(lk);
 f.onsubmit=function(e){e.preventDefault();
  var r=createAccount({prenom:ip.value,nom:inm.value,annee:sa.value,photo:photo});
  if(!r.ok){err.textContent=r.error;err.hidden=false;return}
  m.close();toast("Compte créé ✔ Bienvenue "+r.account.prenom+" !")};
 m.body.appendChild(f)}

function openLogin(){
 var cur=current();if(cur)return toast("Tu es déjà connecté·e en tant que "+cur.prenom+" "+cur.nom+".");
 if(!C.available())return toast("Le stockage local est indisponible : impossible de se connecter.",true);
 var m=modal("Me connecter");
 m.body.appendChild(el("p","sa-info","Entre simplement ton prénom et ton nom."));
 var f=el("form","sa-form");f.noValidate=true;f.autocomplete="off";
 function field(lbl,input){var l=el("label");l.appendChild(d.createTextNode(lbl));l.appendChild(input);return l}
 var ip=el("input"),inm=el("input");ip.type=inm.type="text";ip.maxLength=inm.maxLength=60;ip.placeholder="Prénom";inm.placeholder="Nom";
 var two=el("div","sa-two");two.appendChild(field("Prénom",ip));two.appendChild(field("Nom",inm));f.appendChild(two);
 var err=el("div","sa-err");err.hidden=true;err.setAttribute("role","alert");f.appendChild(err);
 var ch=el("div","sa-choices"),ok=btn("🔑 Me connecter","",""),ca=btn("Annuler","Rester sans compte.","sa-ghost",m.dismiss);ok.type="submit";
 ch.appendChild(ok);ch.appendChild(ca);f.appendChild(ch);
 var lk=el("button","sa-link","Pas encore de compte : en créer un");lk.type="button";lk.onclick=function(){m.close();openCreate()};f.appendChild(lk);
 f.appendChild(el("small",null,"Les comptes sont enregistrés dans ce navigateur. Pour retrouver ta progression sur un autre appareil, crée un compte à ton nom puis restaure ton fichier de sauvegarde."));
 f.onsubmit=function(e){e.preventDefault();
  var r=login({prenom:ip.value,nom:inm.value});
  if(!r.ok){err.textContent=r.error;err.hidden=false;return}
  m.close();toast("Connecté·e ✔ Content de te revoir "+r.account.prenom+" !"+(hasProgress()?"":" Ta progression est vide : utilise « Restaurer une sauvegarde » dans Mon compte pour la retrouver."))};
 m.body.appendChild(f)}

function authRequired(what){
 var m=modal("Compte requis");
 m.body.appendChild(el("p","sa-p","Pour "+(what||"utiliser cette fonction")+", il faut être connecté·e à un compte."));
 m.body.appendChild(el("p","sa-info","Le compte est gratuit, facultatif et reste dans ce navigateur."));
 var ch=el("div","sa-choices");
 ch.appendChild(btn("🔑 Me connecter","Entrer mon prénom et mon nom.","",function(){m.close();openLogin()}));
 ch.appendChild(btn("✨ Créer un compte","Prénom, nom et année de BTS.","alt",function(){m.close();openCreate()}));
 ch.appendChild(btn("Annuler","Fermer cette fenêtre.","sa-ghost",m.dismiss));
 m.body.appendChild(ch)}
function requireAccount(what){if(current())return true;authRequired(what);return false}

/* ---------- garde de sortie (toutes les pages) ---------- */
function needsWarn(){
 if(leaveOK||!C.available())return false;
 return current()?isUnsaved():hasProgress()}
function giveUp(href){
 leaveOK=true;
 if(href){location.href=href;return}
 try{window.close()}catch(e){}
 setTimeout(function(){toast("Avertissement désactivé : tu peux fermer l’onglet quand tu veux.")},300)}
function showLeave(href){
 if(leaveBox&&leaveBox.root.parentNode)return;
 var acc=current();
 if(!acc&&!hasProgress())return;
 if(acc&&!isUnsaved())return;
 var m=modal(acc?"Progression non sauvegardée ⚠️":"Tu n’es pas connecté·e ⚠️",{onDismiss:function(){}});leaveBox=m;
 var ch=el("div","sa-choices");
 if(acc){
  var lb=C.rd("sa-lastbackup");
  m.body.appendChild(el("div","sa-wrn","Si tu quittes maintenant, tu perdras toute ta progression depuis ta dernière sauvegarde."));
  m.body.appendChild(el("p","sa-info",typeof lb==="number"?"Dernière sauvegarde : "+fmt(lb)+".":"Tu n’as encore jamais sauvegardé ta progression."));
  ch.appendChild(btn("💾 Sauvegarder ma progression","Télécharger le fichier JSON, puis quitter tranquille.","",function(){
   var r=exportNow();if(!r.ok)return toast(r.error,true);
   m.close();toast("Sauvegarde téléchargée ✔ ("+r.name+"). Tu peux maintenant quitter la page.")}));
  ch.appendChild(btn("🚪 Quitter quand même","Ma progression depuis la dernière sauvegarde sera perdue.","sa-danger",function(){m.close();giveUp(href)}));
 }else{
  m.body.appendChild(el("div","sa-wrn","Si tu ne te connectes pas ou ne crées pas de compte, ta progression sera perdue."));
  m.body.appendChild(el("p","sa-info","Avec un compte, tu peux sauvegarder ta progression dans un fichier et la restaurer plus tard."));
  ch.appendChild(btn("🔑 Me connecter","Entrer mon prénom et mon nom.","",function(){m.close();openLogin()}));
  ch.appendChild(btn("✨ Créer un compte","Prénom, nom et année de BTS.","alt",function(){m.close();openCreate()}));
  ch.appendChild(btn("🚪 Partir quand même","Ma progression sera perdue.","sa-danger",function(){m.close();giveUp(href)}));
 }
 m.body.appendChild(ch)}

addEventListener("beforeunload",function(e){
 if(navInternal||!needsWarn())return;
 e.preventDefault();e.returnValue="";
 /* si l'utilisateur reste sur la page (il refuse la boîte du navigateur), on affiche notre fenêtre */
 clearTimeout(leaveT);leaveT=setTimeout(function(){showLeave()},350);
 return""});
d.addEventListener("click",function(e){
 var a=e.target&&e.target.closest?e.target.closest("a[href]"):null;if(!a)return;
 if(a.hasAttribute("download")||a.target==="_blank"||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 var h=a.getAttribute("href");if(!h||h.charAt(0)==="#"||/^(mailto:|tel:|javascript:)/i.test(h))return;
 var internal=true;
 try{var u=new URL(a.href,location.href);internal=u.origin===location.origin||(u.protocol==="file:"&&location.protocol==="file:")}catch(x){}
 if(internal){navInternal=true;clearTimeout(navT);navT=setTimeout(function(){navInternal=false},2000);return}
 if(!needsWarn())return;
 e.preventDefault();showLeave(a.href)},true);

return{current:current,createAccount:createAccount,login:login,update:updateAccount,endSession:endSession,removeAccount:removeAccount,syncProfile:syncProfile,
 avatar:avatar,initials:initials,readPhoto:readPhoto,ANNEES:ANNEES,
 isUnsaved:isUnsaved,hasProgress:hasProgress,markSaved:markSaved,exportNow:exportNow,download:download,
 openCreate:openCreate,openLogin:openLogin,requireAccount:requireAccount,confirm:confirmBox,toast:toast}
})();
