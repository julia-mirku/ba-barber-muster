/* Bewertungen: fuenf goldene Waben mit Stern. Die sechste ist weisses Glas und frei: sie geht an, sobald jemand sie beruehrt, und fuehrt zu Google. */
(function(){
"use strict";
var ruhig=matchMedia("(prefers-reduced-motion:reduce)"),feld=document.getElementById("waben"),cv=document.getElementById("sterne"),a6=document.getElementById("bewerten");
a6.classList.add("wartet");
var R=window.BALicht&&BALicht.szene(cv,1);if(!R)return;
var S3=Math.sqrt(3),W,H,Rp,dichte,voll,GOLD=[[-1,0],[0,0],[1,0],[1,1],[-1,1]],Q={},se={i:0,j:1,an:0,warm:0,stern:0,frei:true};
GOLD.forEach(function(p,n){Q[p]={i:p[0],j:p[1],an:0,warm:1,stern:0,n:n}});
R.Z=GOLD.map(function(p){return Q[p]}).concat([se]);R.hell=1;
function lage(){var r=cv.getBoundingClientRect(),handy=innerWidth<700;W=r.width;R.versatz=handy?-.32:-.27;H=r.height;Rp=a6.offsetWidth/2;var f=Rp/.46;
  R.geo={aus:handy?1:34,cx:W/2,yh:H/2-1.299*Rp,f:f,a:2.1,R:.46};R.maske=[W/2,H/2];R.umg=1;
  var d=devicePixelRatio||1;var g=BALicht.guete||1;dichte=Math.min(d,handy?2:1.5)*g;voll=Math.min(d,handy?3:2)*Math.max(.7,g)}
var letzt=0,raf=0,sicht=false,bereit=false,start=0,intro=true,wach=0,zeigt=false,ziel=[0,0],zk=0,zz=[0,-.3],rollt=0,warte=0,halb=false,GRUSS=1.15,ENDE=2.35;
function weich(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function flack(d){return d<0?0:d<.05?.8:d<.11?.08:d<.17?.95:d<.25?.2:Math.min(1,.2+(d-.25)/.3)*(1+.2*Math.exp(-(d-.32)*(d-.32)*26))}
function bild(now){raf=0;if(!intro&&!wach&&performance.now()-rollt<130){letzt=0;clearTimeout(warte);warte=setTimeout(an_,140);return}
  if(BALicht.belegt(now,R)||R.dauer>5&&performance.now()-rollt<130&&(halb=!halb)){an_();return}
  var dt=letzt?Math.min(.05,(now-letzt)/1000):.016;letzt=now;if(!start)start=now;var t=(now-start)/1000,lebt=false,k=1-Math.exp(-dt*7);
  if(intro&&ruhig.matches)intro=false;
  GOLD.forEach(function(p,n){var q=Q[p];if(intro&&t<GRUSS){var d=t-.05-n*.13;q.an=.94*flack(d);q.stern=weich((d-.12)/.36)}
    else{var z=.90;if(zk>.01){var x=1.5*.46*q.i-zz[0],y=S3*.46*(q.j+.5*(Math.abs(q.i)%2))-zz[1];z+=.30*zk*Math.exp(-(x*x+y*y)/.2)}var e=z-q.an;if(Math.abs(e)>.003){q.an+=e*k;lebt=true}else q.an=z;q.stern=1}});
  /* die freie Wabe: blinkt einmal weich, wenn der Block erscheint; an bei Zeiger, Finger oder Tastatur */
  var an=wach||a6.classList.contains("gewaehlt");
  if(an){if(!se.t1)se.t1=now;var d6=(now-se.t1)/1000;se.an=ruhig.matches?1.05:1.08*flack(d6);se.warm=1;R.se=[0,1,weich((d6-.08)/.34),0];if(d6<1)lebt=true}
  else{se.t1=0;var z6=0;if(intro&&t>GRUSS)z6=.80*Math.pow(Math.sin(Math.PI*Math.min(1,(t-GRUSS)/(ENDE-GRUSS))),2);
    if(intro){se.an=z6;se.warm=1}else{if(se.an>.004){se.an*=Math.exp(-dt*6);lebt=true}else se.an=0}
    var f6=Math.max(0,R.se[2]-dt*3.4);if(R.se[2]>0)lebt=true;R.se=[0,1,f6,0]}
  if(intro&&t>=ENDE){intro=false;lebt=true}
  a6.classList.toggle("hell",R.se[2]>.45);
  for(var i=0;i<2;i++){var d=ziel[i]-R.cam[i];if(Math.abs(d)>.001){R.cam[i]+=d*(1-Math.exp(-dt*6));lebt=true}}
  var zi=zeigt?1:0,dz=zi-zk;if(Math.abs(dz)>.004){zk+=dz*(1-Math.exp(-dt*6));lebt=true}else zk=zi;
  R.zeiger=[zz[0],zz[1],zk];
  if(R.male(W,H,intro||lebt?dichte:voll)&&fest){fest=false;feld.classList.remove("fest")}
  if(intro||lebt)an_();else letzt=0}
/* dauert das Uebersetzen lange oder geht es nicht, steht solange das fertige Bild da, und das Licht ist dann gleich an */
var fest=false,zuSpaet=0;
function festbild(){if(bereit)return;fest=true;intro=false;GOLD.forEach(function(p){Q[p].an=.9;Q[p].stern=1});feld.classList.add("fest")}
function an_(){if(!raf&&sicht&&bereit)raf=requestAnimationFrame(bild)}
addEventListener("scroll",function(){rollt=performance.now()},{passive:true});
new IntersectionObserver(function(e){/* mehrere Meldungen auf einmal: die letzte gilt */var x=e[e.length-1],da=x.isIntersecting;sicht=da&&(start||x.intersectionRatio>.3);feld.classList.toggle("sicht",da);if(sicht){an_();if(!bereit&&!zuSpaet)zuSpaet=setTimeout(festbild,900)}},{threshold:[0,.3,.5]}).observe(feld);
var haupt=feld.closest("section");
if(matchMedia("(hover:hover) and (pointer:fine)").matches){haupt.addEventListener("pointermove",function(e){if(e.pointerType==="touch"||!R.geo||performance.now()-rollt<160)return;var r=cv.getBoundingClientRect(),x=(e.clientX-r.left-W/2)/R.geo.f,y=(e.clientY-r.top-R.geo.yh)/R.geo.f;zz=[x,y];zeigt=true;if(!ruhig.matches)ziel=[Math.max(-.6,Math.min(.6,x*.35)),Math.max(-.6,Math.min(.6,(y-.6)*.35))];an_()},{passive:true});
  haupt.addEventListener("pointerleave",function(){zeigt=false;ziel=[0,0];an_()})}
function auf(){wach=1;an_()}function zu(){wach=0;an_()}
a6.addEventListener("pointerenter",auf);a6.addEventListener("pointerleave",zu);a6.addEventListener("focus",auf);a6.addEventListener("blur",zu);a6.addEventListener("pointerdown",auf);a6.addEventListener("pointercancel",zu);
a6.addEventListener("click",function(){a6.classList.add("gewaehlt");an_()});
R.neu=function(){lage();an_()};
BALicht.wenn(1,function(){clearTimeout(zuSpaet);lage();bereit=true;if(!sicht)R.male(W,H,dichte);an_()},festbild);
var z=0;new ResizeObserver(function(){if(!bereit)return;clearTimeout(z);z=setTimeout(function(){lage();an_()},60)}).observe(feld);
})();
