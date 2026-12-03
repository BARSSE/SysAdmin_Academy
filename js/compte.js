(function(){
var C=window.CompteCore,SA=window.SASession,d=document,root=d.documentElement,$=function(i){return d.getElementById(i)};
var OK=C.available(),pending=null,lastFocus=null,toastT=null;
function fmtLong(t){return new Date(t).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})}
function fmtShort(t){return new Date(t).toLocaleDateString("fr-FR")}
function fmtRel(t){if(!t)return"—";var a=new Date(t),n=new Date(),z=function(x){return new Date(x.getFullYear(),x.getMonth(),x.getDate())},dd=Math.round((z(n)-z(a))/864e5);
 return dd<=0?"Aujourd’hui":dd===1?"Hier":fmtLong(t)}
function toast(msg,err){var t=$("cto");t.textContent=msg;t.className="cp-toast"+(err?" err":"");t.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){t.hidden=true},err?6000:3200)}
function el(tag,cls,txt){var e=d.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}

/* ---------- affichage global des préférences ---------- */
function applyDisplay(p){
 if(p.fs==="large")root.setAttribute("data-fs","large");else root.removeAttribute("data-fs");
 if(p.anim==="off")root.setAttribute("data-anim","off");else root.removeAttribute("data-anim");
 if(p.bg==="off")root.setAttribute("data-bg","off");else root.removeAttribute("data-bg")}
function applyTheme(th){
 if(th==="light"||th==="dark"){root.setAttribute("data-theme",th)}else{root.removeAttribute("data-theme")}
 var l=th==="light"||(th!=="dark"&&matchMedia("(prefers-color-scheme:light)").matches),b=d.querySelector(".themebtn");
 if(b)b.textContent=l?"🌙 Sombre":"☀️ Clair";
 if(window.BG&&BG.refresh)BG.refresh()}

/* ---------- profil et compte ---------- */
function renderTop(){
 var acc=SA.current(),S=C.collect(),cav=$("cav");
 $("cnm").textContent=acc?(acc.prenom+" "+acc.nom).trim():"Mon espace étudiant";
 $("cmt").textContent=acc?"BTS SIO · Option SISR · "+acc.annee:"Aucun compte (facultatif)";
 SA.avatar(cav,acc);
 var bg=$("cbg");bg.textContent=acc?"Connecté":"Non connecté";bg.className="cp-badge"+(acc?"":" off");
 bg.title=acc?"Tu es connecté·e à ton compte":"Un compte est facultatif : tout reste dans ce navigateur";
 $("ccl").textContent=acc?"Compte créé le":"Espace créé le";
 $("ccr").textContent=acc?fmtLong(acc.created):"—";
 $("bcr").hidden=$("bli").hidden=!!acc;$("bed").hidden=!acc;
 var la=C.lastActivity(S);$("cla").textContent=fmtRel(la);$("cla2").textContent=fmtRel(la)}
function fillProfileForm(){
 var acc=SA.current();$("pout").hidden=!!acc;$("fprof").hidden=!acc;
 if(!acc)return;
 $("ppre").value=acc.prenom;$("pnom").value=acc.nom;$("pann").value=acc.annee;
 SA.avatar($("pav"),acc);$("prm").hidden=!acc.photo}
function renderAuth(){
 var acc=SA.current();
 $("sout").hidden=!!acc;$("sin").hidden=!acc;
 $("sbx").textContent=acc?"Télécharger une sauvegarde JSON":"🔒 Connecte-toi pour sauvegarder ta progression";
 $("sbi").textContent=acc?"Importer un fichier JSON":"🔒 Connecte-toi pour restaurer une sauvegarde";
 $("bex").classList.toggle("cp-locked",!acc);$("bim").classList.toggle("cp-locked",!acc)}
function renderAll(){renderTop();fillProfileForm();renderAuth();renderData()}
d.addEventListener("sa-account",renderAll);
$("bcr").addEventListener("click",SA.openCreate);$("bcr2").addEventListener("click",SA.openCreate);$("bcn").addEventListener("click",SA.openCreate);
$("bli").addEventListener("click",SA.openLogin);$("bli2").addEventListener("click",SA.openLogin);$("bln").addEventListener("click",SA.openLogin);
$("bed").addEventListener("click",function(){var r=$("dprof");r.open=true;r.scrollIntoView({behavior:"smooth",block:"center"});setTimeout(function(){$("ppre").focus()},350)});
$("fprof").addEventListener("submit",function(e){e.preventDefault();
 var r=SA.update({prenom:$("ppre").value,nom:$("pnom").value,annee:$("pann").value});
 if(!r.ok)return toast(r.error,true);toast("Profil mis à jour ✔")});
$("pph").addEventListener("click",function(){$("pfi").click()});
$("pfi").addEventListener("change",function(){
 var f=this.files&&this.files[0];this.value="";if(!f)return;
 SA.readPhoto(f).then(function(u){var r=SA.update({photo:u});toast(r.ok?"Photo de profil mise à jour ✔":r.error,!r.ok)}).catch(function(m){toast(m,true)})});
$("prm").addEventListener("click",function(){var r=SA.update({photo:""});toast(r.ok?"Photo retirée : tes initiales s’affichent.":r.error,!r.ok)});
$("pdel").addEventListener("click",function(){
 SA.confirm({title:"Supprimer mon compte ?",text:"Ton compte (nom, prénom, année et photo) sera supprimé de cet appareil et tu seras déconnecté·e. Ta progression actuelle n’est pas effacée.",ok:"🗑️ Supprimer mon compte",okSub:"Cette action est définitive.",danger:true,
  onOk:function(){SA.removeAccount();toast("Compte supprimé. Tu n’es plus connecté·e.")}})});

/* ---------- préférences ---------- */
function prefs(){var p=C.prefsAll(C.normPrefs(C.rd("sa-pref")));p.theme=C.themeNow();return p}
function savePref(k,v){
 if(!OK)return toast("Stockage local indisponible.",true);
 var p=C.normPrefs(C.rd("sa-pref"));p[k]=v;var q=C.normPrefs(p);
 if(!C.wr("sa-pref",q))return toast("Impossible d’enregistrer (stockage plein ?).",true);
 applyDisplay(prefs());toast("Préférence enregistrée ✔")}
function seg(id,val){Array.prototype.forEach.call($(id).children,function(b){b.setAttribute("aria-pressed",b.dataset.v===String(val))})}
function sw(id,on){var b=$(id);b.setAttribute("aria-checked",on?"true":"false")}
function renderPrefs(){
 var p=prefs();seg("sth",p.theme);seg("sfs",p.fs);sw("wan",p.anim==="off");sw("wbg",p.bg!=="off");sw("wrm",p.objRem!==false);
 $("sfm").value=String(p.fcMax);$("sfn").value=String(p.fcNew);$("ofl").value=p.objFlash;$("oqz").value=p.objQuiz;$("ocr").value=p.objCours;applyDisplay(p)}
$("sth").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var v=b.dataset.v;
 try{if(v==="auto")localStorage.removeItem("sa-theme");else localStorage.setItem("sa-theme",v)}catch(x){return toast("Stockage local indisponible.",true)}
 applyTheme(v);seg("sth",v);toast("Thème enregistré ✔")});
$("sfs").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;savePref("fs",b.dataset.v);seg("sfs",b.dataset.v)});
function bindSw(id,fn){$(id).addEventListener("click",function(){var on=this.getAttribute("aria-checked")!=="true";fn(on);this.setAttribute("aria-checked",on?"true":"false")})}
bindSw("wan",function(on){savePref("anim",on?"off":"on")});
bindSw("wbg",function(on){savePref("bg",on?"on":"off")});
bindSw("wrm",function(on){savePref("objRem",on)});
$("sfm").addEventListener("change",function(){savePref("fcMax",+this.value)});
$("sfn").addEventListener("change",function(){savePref("fcNew",+this.value)});
[["ofl","objFlash",200],["oqz","objQuiz",50],["ocr","objCours",30]].forEach(function(r){
 $(r[0]).addEventListener("change",function(){var n=Math.round(+this.value);if(!(n>=1&&n<=r[2])){this.value=prefs()[r[1]];return toast("Choisis une valeur entre 1 et "+r[2]+".",true)}this.value=n;savePref(r[1],n)})});

/* ---------- état des données ---------- */
function renderData(){
 var S=C.collect(),n=C.total(S),g=$("ccn");g.textContent="";
 C.COUNT_ORDER.forEach(function(k,i){var c=C.size(S.flat[k]);var b=el("div");b.style.setProperty("--i",i);b.appendChild(el("b",null,String(c)));b.appendChild(el("span",null,C.LABELS[k]));g.appendChild(b)});
 var mins=0,T=S.flat["sa-time"];Object.keys(T).forEach(function(k){mins+=T[k]});mins=Math.round(mins/60);
 var tb=el("div");tb.style.setProperty("--i",C.COUNT_ORDER.length);tb.appendChild(el("b",null,mins<60?mins+" min":Math.floor(mins/60)+" h "+("0"+mins%60).slice(-2)));tb.appendChild(el("span",null,"Temps de révision"));g.appendChild(tb);
 renderBadge();
 var lb=C.rd("sa-lastbackup");$("clb").textContent=typeof lb==="number"?fmtShort(lb):"Jamais";
 renderSafety()}
function renderBadge(){
 var n=C.total(C.collect()),acc=SA.current(),bd=$("cbd");
 if(!OK){bd.textContent="Indisponible";bd.className="cp-badge warn";$("cst").textContent="Le stockage local de ce navigateur est indisponible.";return}
 if(!acc){bd.textContent="Non connecté";bd.className="cp-badge off";$("cst").textContent="Tu n’es pas connecté·e : crée un compte ou connecte-toi pour pouvoir sauvegarder ta progression.";return}
 if(!n){bd.textContent="Aucune donnée";bd.className="cp-badge warn";$("cst").textContent="Aucune donnée enregistrée pour l’instant : commence un quiz, une fiche ou des flashcards.";return}
 if(SA.isUnsaved()){bd.textContent="Non sauvegardées";bd.className="cp-badge warn";$("cst").textContent="Ta progression a changé depuis ta dernière sauvegarde. Exporte tes données pour ne rien perdre."}
 else{bd.textContent="Sauvegardées";bd.className="cp-badge";$("cst").textContent="Ta progression est à jour dans ta dernière sauvegarde."}}
function renderSafety(){
 var b=$("csf"),s=C.getSafety();b.textContent="";
 if(!s){b.hidden=true;return}
 b.hidden=false;b.appendChild(el("b",null,"🛟 Sauvegarde de sécurité du "+fmtLong(s.at)));
 b.appendChild(el("div",null,"Créée automatiquement "+(s.reason||"avant une modification")+", et conservée sur cet appareil."));
 var r=el("div","row"),a=el("button","btn alt","↩️ Restaurer");a.type="button";a.onclick=function(){openImport(s.json,"sécurité")};
 var dl=el("button","btn alt","⬇️ Télécharger");dl.type="button";dl.onclick=function(){download(s.json,"sysadmin-academy-securite-"+C.dateStr(new Date(s.at))+".json")};
 var rm=el("button","btn alt","Supprimer");rm.type="button";rm.onclick=function(){C.del("sa-safety");renderSafety();toast("Sauvegarde de sécurité supprimée.")};
 r.appendChild(a);r.appendChild(dl);r.appendChild(rm);b.appendChild(r)}

/* ---------- export ---------- */
function download(text,name){
 var url=URL.createObjectURL(new Blob([text],{type:"application/json"})),a=d.createElement("a");a.href=url;a.download=name;d.body.appendChild(a);a.click();
 setTimeout(function(){URL.revokeObjectURL(url);d.body.removeChild(a)},500)}
/* même fichier que le bouton « Exporter mes données » (réservé aux comptes connectés) */
function exportNow(){var r=SA.exportNow();if(!r.ok){toast(r.error,true);return null}return r.name}
$("bex").addEventListener("click",function(){if(!SA.requireAccount("sauvegarder ta progression"))return;var n=exportNow();if(n){renderData();toast("Sauvegarde téléchargée : "+n)}});

/* ---------- import ---------- */
function openModal(id,focusId){lastFocus=d.activeElement;$(id).hidden=false;var f=$(focusId);if(f)f.focus()}
function closeModal(id){$(id).hidden=true;if(lastFocus&&lastFocus.focus&&d.contains(lastFocus))lastFocus.focus()}
function closeImport(){closeModal("imd");pending=null}
$("bim").addEventListener("click",function(){if(!OK)return toast("Stockage local indisponible.",true);if(!SA.requireAccount("restaurer une sauvegarde"))return;$("fin").value="";$("fin").click()});
$("fin").addEventListener("change",function(){
 var f=this.files&&this.files[0];if(!f)return;
 if(f.size>15*1024*1024){showError("Le fichier est trop volumineux (15 Mo maximum).");return}
 var r=new FileReader();r.onload=function(){openImport(String(r.result),f.name)};r.onerror=function(){showError("Impossible de lire le fichier. Vérifie qu’il est accessible et réessaie.")};
 try{r.readAsText(f)}catch(e){showError("Impossible de lire le fichier.")}});
function showError(msg){var b=$("imb");b.textContent="";$("imt").textContent="Restauration impossible";b.appendChild(el("div","cp-err","❌ "+msg));
 var r=el("div","row cp-left"),c=el("button","btn","Fermer");c.type="button";c.onclick=closeImport;r.appendChild(c);b.appendChild(r);pending=null;openModal("imd","imx")}
function openImport(text,source){
 if(!SA.current())return SA.requireAccount("restaurer une sauvegarde");
 var res=C.parse(text);if(!res.ok)return showError(res.error);
 pending={res:res,source:source};renderPreview()}
function renderPreview(){
 var res=pending.res,cur=C.collect(),b=$("imb");b.textContent="";$("imt").textContent="Sauvegarde détectée";
 var info=[];if(res.exportedAt)info.push("Exportée le "+fmtLong(res.exportedAt));info.push("version "+res.version);
 b.appendChild(el("p","cp-info","Fichier valide ✔ · "+info.join(" · ")+"."));
 var t=el("table","cp-pv"),h=el("thead"),hr=el("tr");["Donnée","Dans le fichier","Sur cet appareil"].forEach(function(x){hr.appendChild(el("th",null,x))});h.appendChild(hr);t.appendChild(h);
 var tb=el("tbody");
 C.COUNT_ORDER.forEach(function(k){var a=C.size(res.state.flat[k]),c=C.size(cur.flat[k]);if(!a&&!c)return;var tr=el("tr",a>c?"new":"");tr.appendChild(el("td",null,C.LABELS[k]));tr.appendChild(el("td",null,String(a)));tr.appendChild(el("td",null,String(c)));tb.appendChild(tr)});
 var bs=C.size(res.state.best);if(bs){var tr2=el("tr");tr2.appendChild(el("td",null,"Meilleurs scores"));tr2.appendChild(el("td",null,String(bs)));tr2.appendChild(el("td",null,String(C.size(cur.best))));tb.appendChild(tr2)}
 var pr=C.size(res.state.profile)>0,pf=C.size(res.state.prefs)>0;
 if(pr||pf){var tr3=el("tr");tr3.appendChild(el("td",null,"Profil et préférences"));tr3.appendChild(el("td",null,[pr?"profil":"",pf?"préférences":""].filter(Boolean).join(" + ")));tr3.appendChild(el("td",null,"—"));tb.appendChild(tr3)}
 t.appendChild(tb);b.appendChild(t);
 res.warnings.forEach(function(w){b.appendChild(el("div","cp-wrn","⚠️ "+w))});
 b.appendChild(el("p","cp-info","Les lignes en vert contiennent plus de données dans le fichier que sur cet appareil. Une sauvegarde de sécurité de tes données actuelles sera conservée avant toute modification."));
 var ch=el("div","cp-choices");
 ch.appendChild(choice("🔄 Remplacer les données actuelles","Les données du fichier prennent la place des tiennes.","btn",askReplace));
 ch.appendChild(choice("➕ Fusionner avec les données actuelles","Ajoute le contenu du fichier sans doublons et conserve tes historiques.","btn alt",doMerge));
 ch.appendChild(choice("Annuler","Aucune modification.","btn ghost",closeImport));
 b.appendChild(ch);openModal("imd","imx")}
function choice(title,sub,cls,fn){var b=el("button",cls);b.type="button";b.appendChild(d.createTextNode(title));b.appendChild(el("small",null,sub));b.onclick=fn;return b}
function askReplace(){
 var b=$("imb");b.textContent="";$("imt").textContent="Remplacer tes données ?";
 b.appendChild(el("div","cp-wrn","⚠️ Tes données actuelles seront remplacées par celles du fichier (uniquement les rubriques présentes dans le fichier). Une sauvegarde de sécurité de l’état actuel est conservée sur cet appareil, et tu pourras la restaurer."));
 var ch=el("div","cp-choices");
 ch.appendChild(choice("✅ Oui, remplacer mes données","Cette action modifie les données de cet appareil.","btn cp-del",doReplace));
 ch.appendChild(choice("Retour","Revenir à l’aperçu.","btn ghost",renderPreview));
 b.appendChild(ch)}
function afterRestore(msg){SA.syncProfile();closeImport();renderTop();renderPrefs();applyTheme(C.themeNow());fillProfileForm();renderData();toast(msg)}
function doReplace(){
 if(!pending)return;
 if(!C.makeSafety("avant une restauration (remplacement)")){return showError("Impossible de créer la sauvegarde de sécurité (stockage plein ?). Rien n’a été modifié. Exporte d’abord tes données au format JSON.")}
 var ok=C.replaceWith(pending.res.state,pending.res.present);
 if(!ok)return showError("L’écriture a échoué (stockage plein ?). Tes données d’origine ont été remises en place, rien n’a été perdu.");
 SA.markSaved();afterRestore("Restauration terminée : données remplacées ✔")}
function doMerge(){
 if(!pending)return;
 if(!C.makeSafety("avant une restauration (fusion)")){return showError("Impossible de créer la sauvegarde de sécurité (stockage plein ?). Rien n’a été modifié. Exporte d’abord tes données au format JSON.")}
 var r=C.mergeInto(pending.res.state);
 if(!r.ok)return showError("L’écriture a échoué (stockage plein ?). Tes données d’origine ont été remises en place, rien n’a été perdu.");
 afterRestore("Fusion terminée ✔ "+(r.added?r.added+" entrée"+(r.added>1?"s":"")+" ajoutée"+(r.added>1?"s":"")+".":"Aucune nouvelle entrée : tes données étaient déjà à jour."))}
$("imx").addEventListener("click",closeImport);
$("imd").addEventListener("click",function(e){if(e.target===this)closeImport()});

/* ---------- réinitialisation ---------- */
function nz(s){return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toUpperCase()}
$("brs").addEventListener("click",function(){if(!OK)return toast("Stockage local indisponible.",true);$("rmi").value="";$("rmo").disabled=true;openModal("rmd","rmi")});
$("rmi").addEventListener("input",function(){$("rmo").disabled=nz(this.value)!=="REINITIALISER"});
function closeReset(){closeModal("rmd")}
$("rmn").addEventListener("click",closeReset);$("rmx").addEventListener("click",closeReset);
$("rmd").addEventListener("click",function(e){if(e.target===this)closeReset()});
$("rmo").addEventListener("click",function(){
 if(nz($("rmi").value)!=="REINITIALISER")return;
 if(!C.resetProgress()){closeReset();return toast("Réinitialisation annulée : la sauvegarde de sécurité n’a pas pu être créée. Rien n’a été supprimé.",true)}
 closeReset();renderTop();renderData();toast("Progression réinitialisée. Une sauvegarde de sécurité est disponible ci-dessous.")});
d.addEventListener("keydown",function(e){if(e.key!=="Escape")return;if(!$("imd").hidden)closeImport();else if(!$("rmd").hidden)closeReset();else if(!$("lmd").hidden)closeLogout()});

/* ---------- déconnexion ---------- */
function lmBody(){var b=$("lmb");b.textContent="";return b}
function lmBtn(title,sub,cls,fn){return choice(title,sub,cls,fn)}
function openLogout(){
 var b=lmBody();$("lmt").textContent="Sauvegarder ta progression ?";
 b.appendChild(el("p","cp-mdp","Tu es sur le point de te déconnecter. Veux-tu sauvegarder ta progression en cours avant de quitter ?"));
 b.appendChild(el("p","cp-info","Un fichier JSON sera téléchargé (le même que « Exporter mes données »). Tu pourras le réimporter plus tard avec « Restaurer une sauvegarde »."));
 var ch=el("div","cp-choices");
 ch.appendChild(lmBtn("💾 Oui, sauvegarder","Télécharger le fichier JSON, puis me déconnecter.","btn",function(){var n=exportNow();if(!n)return;finishLogout("Sauvegarde téléchargée ("+n+"). Tu es déconnecté·e : les données de cet appareil ont été effacées.")}));
 ch.appendChild(lmBtn("Non, ne pas sauvegarder","Me déconnecter sans télécharger de fichier.","btn alt",lostStep));
 ch.appendChild(lmBtn("Annuler","Rester connecté·e.","btn ghost",closeLogout));
 b.appendChild(ch);openModal("lmd","lmx")}
function lostStep(){
 var b=lmBody(),lb=C.rd("sa-lastbackup");$("lmt").textContent="Progression non sauvegardée";
 b.appendChild(el("div","cp-wrn","⚠️ Ta progression réalisée depuis ton dernier import sera définitivement perdue. Elle ne pourra pas être récupérée."));
 b.appendChild(el("p","cp-info",typeof lb==="number"?"Dernière sauvegarde téléchargée : "+fmtShort(lb)+". Tout ce que tu as fait depuis ne sera pas conservé.":"Tu n’as encore jamais téléchargé de sauvegarde sur cet appareil."));
 var ch=el("div","cp-choices");
 ch.appendChild(lmBtn("🚪 Me déconnecter quand même","Effacer les données de cet appareil sans sauvegarde.","btn cp-del",function(){finishLogout("Tu es déconnecté·e. Ta progression non sauvegardée a été définitivement supprimée de cet appareil.")}));
 ch.appendChild(lmBtn("↩️ Retour","Revenir à la question précédente.","btn ghost",openLogout));
 b.appendChild(ch)}
function closeLogout(){closeModal("lmd")}
function finishLogout(msg){C.logout();SA.endSession();closeLogout();renderAll();toast(msg)}
$("blo").addEventListener("click",function(){if(!OK)return toast("Stockage local indisponible.",true);openLogout()});
$("lmx").addEventListener("click",closeLogout);$("lmd").addEventListener("click",function(e){if(e.target===this)closeLogout()});

/* ---------- démarrage ---------- */
if(!OK){$("cpw").hidden=false;["bex","bim","brs","blo","bln","bcn","bcr","bli","bcr2","bli2"].forEach(function(i){$(i).disabled=true});Array.prototype.forEach.call(d.querySelectorAll("#compte input,#compte select,#compte .cp-sw,#compte .cp-seg button,#fprof button"),function(x){x.disabled=true})}
if(SA.current())SA.syncProfile();
fillProfileForm();renderPrefs();applyTheme(C.themeNow());renderTop();renderAuth();renderData();
setInterval(renderBadge,10000);
if(location.hash){var t=$(location.hash.slice(1));if(t&&t.tagName==="DETAILS")t.open=true}
})();
