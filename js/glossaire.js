(function(){var D=DATA,F=D.F,MAT={sisr:"SISR",cejm:"CEJM",mathinfo:"Maths pour l’informatique",mathapp:"Maths approfondies"};
var $=function(i){return document.getElementById(i)},g=$("gl"),df=$("df"),sel=$("mat"),p=$("pt"),q=$("q"),n=$("qn"),md=$("md"),last=null;
function nz(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
function esc(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;")}
function card(cls,i,k,x,t){return '<button type="button" class="gc'+cls+'" style="--i:'+i%12+'" '+k+'="'+i+'" data-t="'+nz(t)+'"><b>'+esc(x[0])+'</b>'+(cls?'':'<span>'+esc(x[1])+'</span>')+'<small>'+esc(cls?x[1]:x[2])+'</small><em class="hint">📚 Voir les cours →</em></button>'}
function gcat(x){var c={};(x[3]||[]).concat(x[4]||[]).forEach(function(i){var f=F[i];if(f)c[f[2]==="CEJM"?"cejm":f[2]==="Maths pour l’informatique"?"mathinfo":"sisr"]=1});if(!Object.keys(c).length)c.sisr=1;return Object.keys(c).join(" ")}
g.innerHTML=D.G.map(function(x,i){return card("",i,"data-g",x,x.slice(0,3).join(" ")).replace(' data-t=',' data-cat="'+gcat(x)+'" data-t=')}).join("");
var gsel=$("gcat"),gh=$("gh"),autoS=false,prevC="";
p.innerHTML=D.P.map(function(x,i){return '<tr class="pr" tabindex="0" style="--i:'+i%12+'" data-i="'+i+'" data-pr="'+x[1]+'" data-t="'+nz(x.slice(0,10).join(" "))+'"><td><em class="pill">'+esc(x[0])+'</em></td><td>'+esc(x[1])+'</td><td><b>'+esc(x[2])+'</b></td><td>'+esc(x[3])+'<span class="pfh">📄 fiche</span></td></tr>'}).join("");
function li(i){var f=F[i];return '<li><a href="'+f[1]+'" target="_blank" rel="noopener">📄 '+esc(f[0])+'<small>'+esc(f[2])+'</small></a></li>'}
function pop(t,sub,def,c,inf){$("mt").textContent=t;$("mn").textContent=sub||"";$("mdf").textContent=def;var h="";
if(c.length)h+="<h4>📚 Apparaît dans "+(c.length>1?"ces "+c.length+" cours":"ce cours")+"</h4><ul>"+c.map(li).join("")+"</ul>";
if(inf&&inf.length)h+="<h4>🎓 Cité dans les fiches infos BTS</h4><ul>"+inf.map(li).join("")+"</ul>";
if(!h)h='<p class="none">Ce terme n’apparaît dans aucune fiche pour l’instant.</p>';
$("ml").innerHTML=h;last=document.activeElement;md.hidden=false;$("mx").focus()}
function close(){md.hidden=true;if(last&&last.focus)last.focus()}
g.addEventListener("click",function(e){var b=e.target.closest(".gc");if(!b)return;var x=D.G[+b.dataset.g];pop(x[0],x[1],x[2],x[3],x[4])});
df.addEventListener("click",function(e){var b=e.target.closest(".gc");if(!b)return;var x=D.D[sel.value][+b.dataset.d];pop(x[0],MAT[sel.value],x[1],x[2],[])});
$("mx").onclick=close;md.addEventListener("click",function(e){if(e.target===md)close()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!md.hidden)close()});
function filt(){var v=nz(q.value).trim().split(/\s+/).filter(Boolean),c=0,pf=$("pf").value;
var gc=gsel.value,gn=0;
if(v.length){var cnt={sisr:0,cejm:0,mathinfo:0};Array.prototype.forEach.call(g.children,function(e){if(v.every(function(k){return e.dataset.t.indexOf(k)>-1}))e.dataset.cat.split(" ").forEach(function(x){cnt[x]++})});
if(!gc||!cnt[gc]){var bc="",bn=0;["sisr","cejm","mathinfo"].forEach(function(x){if(cnt[x]>bn){bn=cnt[x];bc=x}});
if(bc){if(!autoS){autoS=true;prevC=gc}gc=bc;gsel.value=bc}}}
else if(autoS){autoS=false;gc=prevC;gsel.value=prevC}
Array.prototype.forEach.call(document.querySelectorAll("[data-t]"),function(e){var ok=v.every(function(k){return e.dataset.t.indexOf(k)>-1})&&(!e.dataset.pr||!pf||e.dataset.pr===pf);if(ok&&e.dataset.cat!==undefined){ok=!!gc&&(" "+e.dataset.cat+" ").indexOf(" "+gc+" ")>-1;if(ok)gn++}e.hidden=!ok;if(ok)c++});
gh.hidden=!!gc;$("gn").textContent=gc?gn+" sigle"+(gn>1?"s":""):D.G.length+" sigles";
n.textContent=v.length||pf?c+" résultat"+(c>1?"s":""):""}
function rd(){var L=D.D[sel.value];df.innerHTML=L.map(function(x,i){return card(" def",i,"data-d",x,x[0]+" "+x[1])}).join("");$("dn").textContent=L.length+" mots";filt()}

var pm=$("pmd");
function popPort(i){var x=D.P[i],c=x[10]||[],bc={"Très courant":"tc","Non chiffré":"nc"}[x[4]]||"cc";
$("pmb").innerHTML='<div class="pf-h"><b class="pf-n">'+esc(x[0])+'</b><span class="pf-b '+bc+'">'+esc(x[4])+'</span></div><h3 class="pf-s">'+esc(x[2])+'</h3><p class="pf-m">'+esc(x[1])+' · '+esc(x[5])+'</p><hr><h4>Description</h4><p>'+esc(x[6])+'</p><h4>Exemple d’utilisation</h4><p>'+esc(x[7])+'</p><h4>À connaître pour le BTS</h4><p>'+esc(x[8])+'</p><p class="pf-c">Cours associés : '+esc(x[9])+'.</p>'+(c.length?'<ul>'+c.map(li).join("")+'</ul>':'');
last=document.activeElement;pm.hidden=false;$("pmx").focus()}
function closeP(){pm.hidden=true;if(last&&last.focus)last.focus()}
p.addEventListener("click",function(e){var r=e.target.closest("tr.pr");if(r)popPort(+r.dataset.i)});
p.addEventListener("keydown",function(e){if(e.key!=="Enter"&&e.key!==" ")return;var r=e.target.closest("tr.pr");if(r){e.preventDefault();popPort(+r.dataset.i)}});
$("pmx").onclick=closeP;pm.addEventListener("click",function(e){if(e.target===pm)closeP()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!pm.hidden)closeP()});
$("pf").addEventListener("change",filt);
gsel.addEventListener("change",function(){autoS=false;filt()});sel.addEventListener("change",rd);q.addEventListener("input",filt);rd();
var h=location.hash.slice(1);if(h==="definitions"||h==="ports"||h==="glossaire"){var s=$(h);if(s)setTimeout(function(){s.scrollIntoView()},50)}
})();
