(function(){var T=TUTOS,$=function(i){return document.getElementById(i)},sel=$("ap"),g=$("tg"),p=$("tp"),n=$("tn");
var SITE={"it-connect.fr":"IT-Connect","malekal.com":"Malekal","learn.microsoft.com":"Microsoft Learn","pve.proxmox.com":"Proxmox VE Wiki","youtube.com":"YouTube","urlz.fr":"IT-Connect (lien raccourci)","fr.wikipedia.org":"Wikipédia","cnil.fr":"CNIL","cyber.gouv.fr":"ANSSI","cybermalveillance.gouv.fr":"Cybermalveillance.gouv.fr","blog.stephane-robert.info":"Stéphane Robert","linuxtricks.fr":"LinuxTricks","docs.openmediavault.org":"OpenMediaVault","doc.ubuntu-fr.org":"Ubuntu-fr","docs.nxlog.co":"NXLog","rdr-it.com":"RDR-IT","neptunet.fr":"Neptunet","blogs.technet.microsoft.com":"TechNet","linux.goffinet.org":"Linux Goffinet","lockself.com":"Lockself","tutos.eu":"Tutos.eu","fr-wiki.ikoula.com":"Ikoula","edywerder.ch":"Edy Werder","bobcares.com":"Bobcares","linuxconfig.org":"LinuxConfig"};
var IDEAL={ap3:"E5, E6, Windows Server, Active Directory",partage:"E6, Windows Server, partage de fichiers",mail:"E6, messagerie, Linux",ap5:"E5, E6, E7, sauvegarde, NAS",ap7:"E5, E6, journalisation, supervision",ap9a:"E6, E7, haute disponibilité, Windows Server",ap9b:"E6, PowerShell, automatisation, Active Directory",ap11:"E5, E6, E7, SSH, VPN, Fail2ban, sécurité"};
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;")}
function nz(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
function host(u){return u.replace(/^https?:\/\//,"").split("/")[0].replace(/^www\./,"")}
function LS(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function html(f,i){return '<a class="doc" style="--i:'+(i%12)+'" href="'+esc(f.u)+'" target="_blank" rel="noopener"><span class="ic">'+esc(f.ic)+'</span><span><b class="dt">'+esc(f.t)+'</b><span class="desc">'+esc(f.d)+'</span>'+(f.id?'<span class="ideal">'+esc(f.id)+'</span>':'')+'<small>'+esc(f.s)+'</small></span></a>'}
function tcard(x,i,desc,ideal){var v=x[2]==="v";return html({u:x[1],ic:v?"🎬":"📄",t:x[0],d:desc,id:ideal?"Idéal pour : "+ideal+".":"",s:v?"Ouvrir la vidéo":"Ouvrir l’article"},i)}
/* favoris */
var FK="sa-fav",FV=LS(FK)||{};
function info(a){var q=function(s){var e=a.querySelector(s);return e?e.textContent:""};return{u:a.getAttribute("href"),ic:q(".ic"),t:q(".dt"),d:q(".desc"),id:q(".ideal"),s:q("small")}}
function wrap(a){var w=document.createElement("div");w.className="dw";w.dataset.h=a.getAttribute("href");
var b=document.createElement("button");b.type="button";b.className="chk fav";b.title="Ajouter aux favoris";b.setAttribute("aria-label","Ajouter aux favoris");
b.onclick=function(){var u=w.dataset.h;if(FV[u])delete FV[u];else FV[u]=info(w.querySelector("a.doc"));LS(FK,FV);renderFav();setBtn()};
if(a.parentNode)a.parentNode.replaceChild(w,a);w.appendChild(a);w.appendChild(b);return w}
function mount(box,h){box.innerHTML=h;Array.prototype.forEach.call(box.querySelectorAll("a.doc"),wrap)}
function setBtn(){Array.prototype.forEach.call(document.querySelectorAll(".dw"),function(w){var o=!!FV[w.dataset.h],b=w.lastChild;b.setAttribute("aria-pressed",o);b.textContent=o?"★":"☆";b.title=o?"Retirer des favoris":"Ajouter aux favoris";b.setAttribute("aria-label",b.title);w.classList.toggle("favd",o)})}
function renderFav(){var L=Object.keys(FV).map(function(k){return FV[k]});mount($("fv"),L.map(html).join(""));$("fn").textContent=L.length?L.length+" favori"+(L.length>1?"s":""):"";$("fe").hidden=!!L.length;setBtn()}
/* index de recherche (avant d'afficher les favoris) */
var idx=[];
Array.prototype.forEach.call(document.querySelectorAll("section:not(#tuto):not(#favoris) a.doc"),function(a){idx.push({f:info(a),t:nz(a.textContent+" "+a.getAttribute("href"))})});
T.forEach(function(a){var ap=a.t.split(" · ")[0];a.l.forEach(function(x){var h=host(x[1]),s=SITE[h]||h;idx.push({tuto:1,x:x,d:s+" · "+ap,ap:a.id,t:nz(x[0]+" "+s+" "+a.t+" "+x[1]+" "+IDEAL[a.id]+(x[2]==="v"?" video":" article tuto tutoriel"))})})});
Array.prototype.forEach.call(document.querySelectorAll("section:not(#tuto):not(#favoris) a.doc"),wrap);
/* menu déroulant des tutos */
sel.innerHTML='<option value="">— Choisir une AP —</option>'+T.map(function(a){return '<option value="'+a.id+'">'+esc(a.t)+'</option>'}).join("");
function rd(){var a=T.filter(function(x){return x.id===sel.value})[0];g.innerHTML="";
if(!a){p.hidden=false;n.textContent="";return}
p.hidden=true;n.textContent=a.l.length+" liens";
mount(g,a.l.map(function(x,i){var h=host(x[1]);return tcard(x,i,SITE[h]||h,IDEAL[a.id])}).join(""));setBtn()}
sel.addEventListener("change",rd);rd();renderFav();
/* recherche */
var hero=document.querySelector(".hero"),box=document.createElement("div");box.className="srch";
box.innerHTML='<input id="q" type="search" placeholder="🔍 Rechercher un lien (ANSSI, FSMO, rsyslog, E7…)" aria-label="Rechercher un lien"><p class="sub" id="qn"></p><div class="grid" id="qr"></div>';
hero.appendChild(box);var q=$("q"),qn=$("qn"),qr=$("qr");
q.addEventListener("input",function(){var v=nz(q.value).trim().split(/\s+/).filter(Boolean);qr.innerHTML="";
document.body.classList.toggle("searching",!!v.length);if(!v.length){qn.textContent="";return}
var m=idx.filter(function(i){return v.every(function(k){return i.t.indexOf(k)>-1})});
mount(qr,m.map(function(i,k){return i.tuto?tcard(i.x,k,i.d,IDEAL[i.ap]):html(i.f,k)}).join(""));setBtn();
qn.textContent=m.length?m.length+" lien"+(m.length>1?"s":"")+" trouvé"+(m.length>1?"s":""):"Aucun lien trouvé 🙈"});
})();
