/* Bewertungen: fuenf goldene Waben mit Stern gehen eine nach der anderen weich an. Die sechste leuchtet weiss und ist frei: sie wird golden, sobald jemand sie beruehrt, und fuehrt zu Google. */
document.getElementById("bewerten").classList.add("wartet");
BAVorab.danach(function(){
"use strict";
var ruhig=matchMedia("(prefers-reduced-motion:reduce)"),feld=document.getElementById("waben"),cv=document.getElementById("sterne"),a6=document.getElementById("bewerten");
var R=window.BALicht&&BALicht.szene(cv,1);if(!R)return;
var S3=Math.sqrt(3),W,H,Rp,dichte,voll,GOLD=[[-1,0],[0,0],[1,0],[1,1],[-1,1]],Q={},se={i:0,j:1,an:0,warm:0,stern:0,frei:true};
GOLD.forEach(function(p,n){Q[p]={i:p[0],j:p[1],an:0,warm:1,stern:0,n:n}});
R.Z=GOLD.map(function(p){return Q[p]}).concat([se]);R.hell=1;
function lage(){var r=cv.getBoundingClientRect(),handy=innerWidth<700;W=r.width;R.versatz=handy?-.32:-.27;H=r.height;Rp=a6.offsetWidth/2;var f=Rp/.46;
  R.geo={aus:handy?1:34,cx:W/2,yh:H/2-1.299*Rp,f:f,a:2.1,R:.46};R.maske=[W/2,H/2];R.umg=1;
  var d=devicePixelRatio||1;var g=BALicht.guete||1;dichte=Math.min(d,handy?2:1.5)*g;voll=Math.min(d,handy?3:2)*Math.max(.7,g)}
var letzt=0,raf=0,sicht=false,bereit=false,start=0,intro=true,wach=0,zeigt=false,ziel=[0,0],zk=0,zz=[0,-.3],rollt=0,warte=0,halb=false,GRUSS=1.25,ENDE=2,v6=0;
function weich(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function bild(now){raf=0;if(band&&performance.now()-band<130){if(intro&&start&&letzt)start+=now-letzt;letzt=now;an_();return}if(!intro&&!wach&&performance.now()-rollt<130){letzt=0;clearTimeout(warte);warte=setTimeout(an_,140);return}
  if(BALicht.belegt(now,R)||R.dauer>5&&performance.now()-rollt<130&&(halb=!halb)){an_();return}
  var dt=letzt?Math.min(.05,(now-letzt)/1000):.016;letzt=now;if(!start)start=now;var t=(now-start)/1000,lebt=false,k=1-Math.exp(-dt*7);
  if(intro&&ruhig.matches)intro=false;
  GOLD.forEach(function(p,n){var q=Q[p];if(intro&&t<GRUSS){var d=t-.03-n*.15;q.an=.90*weich(d/.5);q.stern=weich((d-.12)/.46)}
    else{var z=.90;if(zk>.01){var x=1.5*.46*q.i-zz[0],y=S3*.46*(q.j+.5*(Math.abs(q.i)%2))-zz[1];z+=.30*zk*Math.exp(-(x*x+y*y)/.2)}var e=z-q.an;if(Math.abs(e)>.003){q.an+=e*k;lebt=true}else q.an=z;q.stern=1}});
  /* die freie Wabe: geht nach den fuenf goldenen einmal weich in weissem Licht an und bleibt so. Golden mit vollem Stern wird sie bei Zeiger, Finger oder Tastatur */
  var an=wach||a6.classList.contains("gewaehlt"),e6=(an?1:0)-v6,k6=intro?weich((t-GRUSS)/(ENDE-GRUSS)):1;
  if(Math.abs(e6)>.004){v6+=e6*(1-Math.exp(-dt*(an?9:6)));lebt=true}else v6=an?1:0;
  se.an=.34*k6*(1-v6)+1.05*v6;se.warm=v6;R.se=[0,1,weich((v6-.08)/.8),0];
  if(intro&&t>=ENDE){intro=false;lebt=true}
  a6.classList.toggle("hell",R.se[2]>.45);
  for(var i=0;i<2;i++){var d=ziel[i]-R.cam[i];if(Math.abs(d)>.001){R.cam[i]+=d*(1-Math.exp(-dt*6));lebt=true}}
  var zi=zeigt?1:0,dz=zi-zk;if(Math.abs(dz)>.004){zk+=dz*(1-Math.exp(-dt*6));lebt=true}else zk=zi;
  R.zeiger=[zz[0],zz[1],zk];
  R.male(W,H,intro||lebt?dichte:voll,steht);
  if(intro||lebt)an_();else letzt=0}
/* dauert das Uebersetzen lange oder geht es nicht, steht solange das fertige Bild da, und das Licht ist dann gleich an */
var fest=false,zuSpaet=0;
function steht(){feld.classList.add("lebt");if(fest){fest=false;feld.classList.remove("fest")}}
function festbild(){if(bereit)return;fest=true;intro=false;GOLD.forEach(function(p){Q[p].an=.9;Q[p].stern=1});feld.classList.add("fest")}
/* wer mitten im Anspringen weiterblaettert, findet beim Zurueckkommen alle fuenf fertig vor */
function ganz(){intro=false;GOLD.forEach(function(p){Q[p].an=.9;Q[p].stern=1});se.an=.34;se.warm=v6=0;R.se=[0,1,0,0];BALicht.reihum(function(){if(!sicht)R.male(W,H,voll)},cv)}
function an_(){if(!raf&&sicht&&bereit)raf=requestAnimationFrame(bild)}
/* wer die Bewertungen zur Seite schiebt, waehrend die Waben noch angehen: das Licht haelt kurz inne und geht danach an derselben Stelle weiter, damit die Leiste ruhig laeuft */
var band=0,bx=0,by=0;
addEventListener("scroll",function(e){if(e.target===document)rollt=performance.now();else band=performance.now()},{passive:true,capture:true});
["touchstart","touchmove"].forEach(function(n){addEventListener(n,function(e){var p=e.touches[0];if(!e.target.closest||!e.target.closest(".stimmen,.wand"))return;if(n==="touchstart"){bx=p.clientX;by=p.clientY}else if(Math.abs(p.clientX-bx)<=Math.abs(p.clientY-by))return;band=performance.now()},{passive:true,capture:true})});
new IntersectionObserver(function(e){/* mehrere Meldungen auf einmal: die letzte gilt */var x=e[e.length-1],da=x.isIntersecting;sicht=da&&(start||x.intersectionRatio>.3);feld.classList.toggle("sicht",da);if(!da&&start&&intro)ganz();/* wer von unten kommt oder daran vorbeigesprungen ist, sieht am oberen Rand gleich das fertige Bild */if(da&&!start&&!sicht&&x.boundingClientRect.top<0){start=1;sicht=true;ganz()}if(sicht){an_();if(!bereit&&!zuSpaet)zuSpaet=setTimeout(festbild,2500)}},{threshold:[0,.3,.5]}).observe(feld);
var haupt=feld.closest("section");
if(matchMedia("(hover:hover) and (pointer:fine)").matches){haupt.addEventListener("pointermove",function(e){if(e.pointerType==="touch"||!R.geo||performance.now()-rollt<160)return;var r=cv.getBoundingClientRect(),x=(e.clientX-r.left-W/2)/R.geo.f,y=(e.clientY-r.top-R.geo.yh)/R.geo.f;zz=[x,y];zeigt=true;if(!ruhig.matches)ziel=[Math.max(-.6,Math.min(.6,x*.35)),Math.max(-.6,Math.min(.6,(y-.6)*.35))];an_()},{passive:true});
  haupt.addEventListener("pointerleave",function(){zeigt=false;ziel=[0,0];an_()})}
function auf(){wach=1;an_()}function zu(){wach=0;an_()}
function maus(f){return function(e){if(e.pointerType!=="touch")f()}}
a6.addEventListener("pointerenter",maus(auf));a6.addEventListener("pointerleave",maus(zu));a6.addEventListener("focus",function(){if(a6.matches(":focus-visible"))auf()});a6.addEventListener("blur",zu);BALicht.finger(a6,auf,zu);
a6.addEventListener("click",function(){a6.classList.add("gewaehlt");an_()});
R.neu=function(){lage();an_()};
BALicht.wenn(1,function(){clearTimeout(zuSpaet);lage();bereit=true;an_();BALicht.reihum(function(){if(!sicht&&!start)R.male(W,H,dichte,function(){feld.classList.add("lebt")})},cv)},festbild);
var z=0;new ResizeObserver(function(){if(!bereit)return;clearTimeout(z);z=setTimeout(function(){lage();an_()},60)}).observe(feld);
});
