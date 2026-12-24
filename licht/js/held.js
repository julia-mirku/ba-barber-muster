/* Erster Bildschirm: Decke, Wand, Spiegelrahmen, fein gerechnet. Der Raum steht schon hell da (Skript im HTML), hier wird er lebendig:
   der Zeiger macht die Lampen in seiner Naehe heller und die Decke neigt sich ein wenig mit */
BAVorab.danach(function(){
"use strict";
var html=document.documentElement,V=window.BAVorab,ruhig=matchMedia("(prefers-reduced-motion:reduce)").matches,held=document.querySelector(".held"),cv=document.getElementById("raum"),txt=document.getElementById("wandtext"),sp=document.getElementById("heldregal");
if(window.BALicht)BALicht.wandfarbe(getComputedStyle(html).getPropertyValue("--wand").trim());
var R=window.BALicht&&BALicht.szene(cv,0);
function ohne(){html.classList.add("ohne")}
/* ohne WebGL bleibt der gezeichnete helle Raum stehen */
if(!R){ohne();return}
var imSpiegel=0,spWarte=0,W,H,dichte,voll,guete=1,gueteVoll=1,bereit=false,letzt=0,raf=0,maus=null,ziel=[0,0],fz=[0,0],ruhe=0,sicht=true,rollt=0,warte=0,abseits=0,da=0;
function weich(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function lage(){
  txt.style.transform=sp.style.transform="";
  var g=V.raum(),handy=g.handy;W=g.W;H=g.H;R.geo=g;var d=devicePixelRatio||1;dichte=(handy?Math.min(d,1.5):(d<1.4?1.5:1.25))*guete;voll=Math.max(dichte,Math.min(Math.max(d,1.5),handy?2.5:2)*gueteVoll);
  var alt={};R.Z.forEach(function(q){alt[q.i+","+q.j]=q});
  R.Z=g.Z.map(function(n){var q=alt[n.i+","+n.j];if(q){q.x=n.x;q.z=n.z;return q}n.an=1;n.warm=0;return n});
  R.karte();neige()}
/* Titel und Spiegel haengen an derselben Wand und gehen mit */
function neige(){var q=R.geo.f/R.geo.Zb,m=R.geo.f/R.geo.sp.z,s=R.cam[0]||R.cam[1];txt.style.transform=s?"translate3d("+(-R.cam[0]*q).toFixed(2)+"px,"+(R.cam[1]*q).toFixed(2)+"px,0)":"";sp.style.transform=s?"translate3d("+(-R.cam[0]*m).toFixed(2)+"px,"+(R.cam[1]*m).toFixed(2)+"px,0)":""}
R.hell=R.spLicht=1;R.deck=0;R.davor=V.fertigbild;
function bild(now){raf=0;
  /* waehrend des Blaetterns ruht die Rechnung, das fertige Bild wird nur geschoben */
  if(performance.now()-rollt<130){letzt=0;clearTimeout(warte);warte=setTimeout(an,140);return}
  if(BALicht.belegt(now,R)){an();return}
  var dt=letzt?Math.min(.05,(now-letzt)/1000):.016,lebt=false,k=1-Math.exp(-dt*7);letzt=now;
  R.Z.forEach(function(q){var z=1;if(maus){var a=q.x-maus.x,b=q.z-maus.z;z=.89+.5*Math.exp(-(a*a+b*b)/(.66*.66))}
    var d=z-q.an;if(Math.abs(d)>.004){q.an+=d*k;lebt=true}else q.an=z});
  if(da<1){da=Math.min(1,da+dt/.6);R.deck=weich(da);lebt=true;if(da>=1){R.davor=null;V.uebernommen()}}
  for(var i=0;i<2;i++){var d=ziel[i]-R.cam[i];if(Math.abs(d)>.0005){R.cam[i]+=d*(1-Math.exp(-dt*5));lebt=true}else R.cam[i]=ziel[i];var e=fz[i]-R.fk[i];if(Math.abs(e)>.002){R.fk[i]+=e*(1-Math.exp(-dt*9));lebt=true}else R.fk[i]=fz[i]}
  var spaeter=!lebt&&performance.now()<imSpiegel;R.male(W,H,lebt||spaeter?dichte:voll,neige);if(spaeter){clearTimeout(spWarte);spWarte=setTimeout(an,imSpiegel-performance.now()+30)}
  if(lebt)an();else letzt=0}
function an(){if(!raf&&sicht&&bereit)raf=requestAnimationFrame(bild)}
new IntersectionObserver(function(e){sicht=e[e.length-1].isIntersecting;if(sicht){letzt=0;an()}else{maus=null;ziel=[0,0];fz=[0,0];clearTimeout(abseits);abseits=setTimeout(neutral,3000)}}).observe(held);
/* Drei Sekunden aus dem Blick und alles ruhig: einmal neutral zeichnen (nicht frueher, sonst stoert es das Anspringen der Sterne). Kommt der Gast frueher zurueck, laufen Licht und Titel weich dorthin */
function neutral(){if(sicht||!bereit||da<1||!R.cam[0]&&!R.cam[1]&&R.Z.every(function(q){return q.an===1}))return;if(performance.now()-rollt<500){abseits=setTimeout(neutral,500);return}
  R.cam=[0,0];R.fk=[0,0];R.Z.forEach(function(q){q.an=1});R.male(W,H,voll,neige)}
addEventListener("scroll",function(){rollt=performance.now()},{passive:true});
function punkt(e){var r=held.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,g=R.geo,dy=(g.yh-y)/g.f,z=dy>0?g.a/dy:1e4;z=Math.min(z,g.Zb-.8);return{x:(x-g.cx)/g.f*Math.min(g.Zb,Math.max(z,1.45)),z:z,u:x/r.width-.5,v:y/r.height-.5}}
if(matchMedia("(hover:hover) and (pointer:fine)").matches){
  held.addEventListener("pointermove",function(e){if(e.pointerType==="touch"||!R.geo||performance.now()-rollt<160)return;if(e.target.closest&&e.target.closest(".stuhl"))return;maus=punkt(e);
    if(!ruhig)ziel=[maus.u*.055,-maus.v*.025];fz=[maus.u,-maus.v];an()},{passive:true});
  var stuhl=held.querySelector(".stuhl");if(stuhl)["pointerenter","pointerleave"].forEach(function(n){stuhl.addEventListener(n,function(e){imSpiegel=performance.now()+(n==="pointerenter"?1500:2000)})});
  held.addEventListener("pointerleave",function(){maus=null;ziel=[0,0];an()})}
/* Finger: ein Tipp macht die Lampen dort kurz heller. Erst beim Loslassen, damit das Blaettern frei bleibt */
held.addEventListener("click",function(e){if(e.pointerType==="mouse"||!R.geo||e.target.closest("a,.spiegel,.stuhl"))return;maus=punkt(e);an();clearTimeout(ruhe);ruhe=setTimeout(function(){maus=null;an()},900)});
function los(){lage();an()}
R.neu=los;
/* der Raum wird schon ausgerechnet, waehrend das Licht noch uebersetzt wird */
setTimeout(function(){if(!bereit)lage()},0);
BALicht.wenn(0,function(){lage();
  /* einmal messen, wie schnell das Geraet zeichnet, und die Feinheit danach richten */
  var t=R.messen(W,H,dichte);
  if(t>9){guete=Math.max(.55,Math.sqrt(9/t));gueteVoll=Math.min(1,Math.max(.5,Math.sqrt(150/(t*Math.pow(voll/dichte,2)))));lage()}
  BALicht.guete=guete;window.__licht={ms:Math.round(t*10)/10,dichte:dichte,voll:voll};
  bereit=true;an()},ohne);
var z=0;new ResizeObserver(function(){clearTimeout(z);z=setTimeout(function(){if(!bereit)return;var r=held.getBoundingClientRect();if(Math.abs(r.width-W)>1||Math.abs(r.height-H)>1)los()},60)}).observe(held);
});
