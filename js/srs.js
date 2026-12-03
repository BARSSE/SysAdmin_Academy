/* Répétition espacée des flashcards : état d'une carte, notation, liste des cartes */
window.SRS=(function(){
var DAY=864e5,MIN=6e4;
function norm(e){if(!e||!e.s)return null;if(e.g!==undefined)return e;var n=Object.assign({},e);
if(e.m===1){n.g=2;n.reps=1;n.iv=1;n.ef=2.5;n.due=e.s+DAY;n.lp=0}
else if(e.m===0){n.g=0;n.reps=0;n.iv=0;n.ef=2.3;n.due=e.s;n.lp=1}
else{n.g=-1;n.reps=0;n.iv=0;n.ef=2.5;n.due=e.s+DAY;n.lp=0}
return n}
function state(e){var n=norm(e);if(!n)return"new";if(n.g===-1)return"learning";if(n.g<=1)return"hard";return n.iv>=7&&n.reps>=2?"mastered":"learning"}
function rate(e,g,now){now=now||Date.now();var n=Object.assign({},norm(e)||{reps:0,iv:0,ef:2.5,lp:0}),ef=n.ef||2.5,iv;
n.s=now;n.t=n.t||now;n.g=g;n.m=g>=2?1:0;
if(g===0){n.lp=(n.lp||0)+1;n.reps=0;n.iv=0;n.ef=Math.max(1.3,ef-.2);n.due=now+10*MIN}
else{if(g===1){iv=Math.max(1,Math.round((n.iv||0)*1.2));n.ef=Math.max(1.3,ef-.15)}
else if(g===2){iv=n.reps<1?1:n.reps<2?3:Math.round((n.iv||1)*ef);n.ef=ef}
else{iv=n.reps<1?4:Math.round((n.iv||1)*ef*1.3);n.ef=ef+.15}
n.iv=Math.max(1,iv);n.reps=(n.reps||0)+1;n.due=now+n.iv*DAY}
return n}
function lab(ms){var m=Math.round(ms/MIN);if(m<60)return"≈ "+Math.max(1,m)+" min";var d=Math.round(ms/DAY);return d<1?"≈ "+Math.round(ms/36e5)+" h":d<14?d+" j":d<60?Math.round(d/7)+" sem.":Math.round(d/30)+" mois"}
function labels(e,now){now=now||Date.now();return[0,1,2,3].map(function(g){return lab(rate(e,g,now).due-now)})}
function yr(D,name,cs,fb){if(D.YO&&D.YO[name])return D.YO[name];var s={};(cs||[]).forEach(function(i){var f=D.F[i];if(!f)return;if(/sisr-1ere-annee/.test(f[1]))s[1]=1;else if(/\/sisr\//.test(f[1]))s[2]=1});return Object.keys(s).sort().join("")||fb||"2"}
function cards(D){var L=[],seen={};function add(k,a,d,m,l,y){if(seen[k])return;seen[k]=1;L.push({k:k,q:k,a:a,d:d,m:m,l:l,y:y||""})}
D.G.forEach(function(x){add(x[0]+" ?",x[1]+" — "+x[2],"def","sisr","Sigle",yr(D,x[0],x[3]))});
Object.keys(D.D).forEach(function(m){D.D[m].forEach(function(x){add("Définition : "+x[0]+" ?",x[1],"def",m,"Définition",m==="sisr"?yr(D,x[0],x[2]):"")})});
D.P.forEach(function(x){add("Port de "+x[2]+" ?",x[0]+" / "+x[1]+" — "+x[3],"por","sisr","Port réseau",yr(D,x[0],x[10]))});
D.C.forEach(function(x){add(x[0],"<code>"+String(x[1]).replace(/<\/?code>/g,"")+"</code>","cmd","sisr","Commande",yr(D,x[0],[],x[2]))});
return L}
return{norm:norm,state:state,rate:rate,labels:labels,cards:cards,DAY:DAY}
})();
