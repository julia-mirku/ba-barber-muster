/* Erster Bildschirm: Decke, Wand, Spiegel. Die Lampen gehen einzeln an, der Zeiger macht die Lampen in seiner Naehe heller. */
(function(){
"use strict";
var html=document.documentElement,ruhig=matchMedia("(prefers-reduced-motion:reduce)"),held=document.querySelector(".held"),cv=document.getElementById("raum"),sp=document.getElementById("spiegel"),txt=document.getElementById("wandtext"),foto=document.getElementById("foto");
function ohne(){html.classList.add("ohne","plakat")}
if(window.BALicht)BALicht.wandfarbe(getComputedStyle(html).getPropertyValue("--wand").trim());
var R=window.BALicht&&BALicht.szene(cv,0);
if(!R){ohne();return}
function zufall(i,j){var x=Math.sin(i*127.1+j*311.7)*43758.5453;return x-Math.floor(x)}
var S3=Math.sqrt(3),handy,W,H,dichte,voll,guete=1,gueteVoll=1;
function lage(){
  var r=held.getBoundingClientRect();W=r.width;H=r.height;handy=W<700;
  var cs=getComputedStyle(held),yc=parseFloat(cs.getPropertyValue("--decke"))/100*H,ro=handy?.42:.43,yh=yc/(1-ro),pxm=handy?112:Math.max(118,W/9.6),Zb=handy?4.2:4.5,f=pxm*Zb;
  var g={cx:W/2,yh:yh,f:f,a:(yh-yc)/pxm,b:(H*1.35-yh)/pxm,Zb:Zb,R:handy?.42:.47,rahmen:1,wl:handy?.44:.46,norm:handy?.9:1.0,aus:handy?90:110};
  g.rx=handy?2.05:Math.max(4.2,W/pxm*.5-.35);g.rz0=-1;g.rz1=Zb-.22;
  var s=sp.getBoundingClientRect(),x0=s.left-r.left,y0=s.top-r.top,z=Zb-.05,m=z/f;
  g.sp={z:z,x:(x0+s.width/2-g.cx)*m,y:-(y0+s.height/2-yh)*m,w:s.width/2*m,h:s.height/2*m,r:handy?.070:.058,e:.05};
  /* niedriger Spiegel (kleines Handy): der Ausschnitt rutscht nach unten, damit die Seite mit dem Verlauf zu sehen bleibt */
  g.foto={x:.5,y:(handy?.40:.44)+Math.max(0,Math.min(.45,(s.width/s.height-1.15)*1.4)),s:1};
  R.geo=g;var d=devicePixelRatio||1;dichte=Math.min(d,handy?1.5:1.25)*guete;voll=Math.max(dichte,Math.min(Math.max(d,1.5),handy?2.5:2)*gueteVoll);
  var alt={};R.Z.forEach(function(q){alt[q.i+","+q.j]=q});R.Z=[];
  var im=Math.ceil(g.rx/(1.5*g.R));
  for(var i=-im;i<=im;i++)for(var j=0;j<=9;j++){var X=1.5*g.R*i,Z=S3*g.R*(j+.5*(Math.abs(i)%2));
    if(Z<g.R*.9||Z>g.rz1-g.R*.98)continue;if(Math.abs(X)>g.rx-g.R*1.12)continue;
    var rand=Math.abs(X)>g.rx-g.R*2.2;if(rand&&zufall(i+1,j)<.42)continue;
    var q=alt[i+","+j]||{i:i,j:j,an:0,warm:0,t0:.02+(1-Z/Zb)*.14+zufall(i+3,j+7)*.62};q.x=X;q.z=Z;R.Z.push(q)}
  R.karte()}
var t0=0,letzt=0,raf=0,intro=!ruhig.matches,ENDE=1.35,maus=null,ziel=[0,0],fz=[0,0],ruhe=0,sicht=true,bereit=false,rollt=0,warte=0,abseits=0,steht=false;
function glimm(q,t){var d=t-q.t0;if(d<0)return 0;if(d<.045)return .75;if(d<.095)return .06;if(d<.14)return .9;if(d<.20)return .22;return Math.min(1,.22+(d-.20)/.28)*(1+.20*Math.exp(-(d-.26)*(d-.26)*26))}
function bild(now){raf=0;
  /* waehrend des Blaetterns ruht die Rechnung, das fertige Bild wird nur geschoben */
  if(!intro&&performance.now()-rollt<130){letzt=0;clearTimeout(warte);warte=setTimeout(an,140);return}
  if(BALicht.belegt(now,R)){an();return}
  var dt=letzt?Math.min(.05,(now-letzt)/1000):.016;letzt=now;if(!t0)t0=now;var t=(now-t0)/1000,lebt=intro;
  R.zeit=t;var k=1-Math.exp(-dt*7);
  R.Z.forEach(function(q){var z=1;if(maus){var a=q.x-maus.x,b=q.z-maus.z;z=.78+1.0*Math.exp(-(a*a+b*b)/(.66*.66))}
    if(intro&&t<ENDE)q.an=glimm(q,t);else{var d=z-q.an;if(Math.abs(d)>.004){q.an+=d*k;lebt=true}else q.an=z}});
  if(intro){R.rahmenAn=t<.34?0:t<.38?.8:t<.43?.1:Math.min(1,(t-.43)/.25);R.hell=Math.min(1,Math.max(0,(t-.12)/.85));R.spLicht=t<.66?0:t<.70?.7:t<.76?.1:Math.min(1,(t-.76)/.35);
    if(t>=ENDE)intro=false}
  else{R.rahmenAn=R.hell=R.spLicht=1;if(!steht){steht=true;setTimeout(BALicht.freigabe,60)}}
  for(var i=0;i<2;i++){var d=ziel[i]-R.cam[i];if(Math.abs(d)>.0005){R.cam[i]+=d*(1-Math.exp(-dt*5));lebt=true}else R.cam[i]=ziel[i];var e=fz[i]-R.fk[i];if(Math.abs(e)>.002){R.fk[i]+=e*(1-Math.exp(-dt*9));lebt=true}else R.fk[i]=fz[i]}
  R.male(W,H,lebt?dichte:voll);
  var q=R.geo.f/R.geo.Zb;txt.style.transform=R.cam[0]||R.cam[1]?"translate3d("+(-R.cam[0]*q).toFixed(2)+"px,"+(R.cam[1]*q).toFixed(2)+"px,0)":"";
  if(lebt)an();else letzt=0}
function an(){if(!raf&&sicht&&bereit)raf=requestAnimationFrame(bild)}
new IntersectionObserver(function(e){sicht=e[e.length-1].isIntersecting;if(sicht){letzt=0;an()}else{maus=null;ziel=[0,0];fz=[0,0];clearTimeout(abseits);abseits=setTimeout(neutral,3000);BALicht.freigabe()}}).observe(held);
/* Drei Sekunden aus dem Blick und alles ruhig: einmal neutral zeichnen (nicht frueher, sonst stoert es das Anspringen der Sterne). Kommt der Gast frueher zurueck, laufen Licht und Titel weich dorthin */
function neutral(){if(sicht||intro||!bereit||!R.cam[0]&&!R.cam[1]&&R.Z.every(function(q){return q.an===1}))return;if(performance.now()-rollt<500){abseits=setTimeout(neutral,500);return}
  R.cam=[0,0];R.fk=[0,0];R.Z.forEach(function(q){q.an=1});if(R.male(W,H,voll))txt.style.transform=""}
addEventListener("scroll",function(){rollt=performance.now();BALicht.freigabe()},{passive:true});
function punkt(e){var r=held.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,g=R.geo,dy=(g.yh-y)/g.f,z=dy>0?g.a/dy:1e4;z=Math.min(z,g.Zb-.8);return{x:(x-g.cx)/g.f*Math.min(g.Zb,Math.max(z,1.45)),z:z,u:x/r.width-.5,v:y/r.height-.5}}
if(matchMedia("(hover:hover) and (pointer:fine)").matches){
  held.addEventListener("pointermove",function(e){if(e.pointerType==="touch"||!R.geo||performance.now()-rollt<160)return;maus=punkt(e);
    if(!ruhig.matches)ziel=[maus.u*.22,-maus.v*.10];fz=[maus.u*2,maus.v*-2];an()},{passive:true});
  held.addEventListener("pointerleave",function(){maus=null;ziel=[0,0];an()})}
/* Finger: ein Tipp macht die Lampen dort kurz heller. Erst beim Loslassen, damit das Blaettern frei bleibt */
held.addEventListener("click",function(e){if(e.pointerType==="mouse"||!R.geo||e.target.closest("a"))return;maus=punkt(e);an();clearTimeout(ruhe);ruhe=setTimeout(function(){maus=null;an()},900)});
function los(){lage();an()}
R.neu=los;
function bildDa(){R.foto(foto);an()}
if(foto.complete&&foto.naturalWidth)bildDa();else foto.addEventListener("load",bildDa);
/* braucht ein Geraet lange zum Uebersetzen, steht solange das fertige Bild da, und das Licht ist dann gleich an */
var zuSpaet=setTimeout(function(){html.classList.add("plakat");intro=false;R.Z.forEach(function(q){q.an=1})},1300);
BALicht.wenn(0,function(){clearTimeout(zuSpaet);if(!intro)R.rahmenAn=R.hell=R.spLicht=1;lage();if(!intro)R.Z.forEach(function(q){q.an=1});
  /* einmal messen, wie schnell das Geraet zeichnet, und die Feinheit danach richten */
  R.messen(W,H,dichte);var t=R.messen(W,H,dichte);
  if(t>9){guete=Math.max(.55,Math.sqrt(9/t));gueteVoll=Math.min(1,Math.max(.5,Math.sqrt(150/(t*Math.pow(voll/dichte,2)))));lage()}
  BALicht.guete=guete;window.__licht={ms:Math.round(t*10)/10,dichte:dichte,voll:voll};
  bereit=true;html.classList.remove("plakat");an()},ohne);
var z=0;new ResizeObserver(function(){if(!bereit)return;clearTimeout(z);z=setTimeout(function(){var r=held.getBoundingClientRect();if(Math.abs(r.width-W)>1||Math.abs(r.height-H)>1)los()},60)}).observe(held);
})();
