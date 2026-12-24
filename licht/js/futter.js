/* Futteral des Barbers: wer eine Tasche antippt, holt das Werkzeug heraus. Es steigt aus der Tasche, fliegt in die grosse Wabe und stellt sich dort ueber die Summe.
   Abgewaehlt geht es denselben Weg zurueck. Bewegt werden nur transform und opacity, und nur solange etwas unterwegs ist. */
(function(){
"use strict";
var form=document.getElementById("wahl"),F=form&&form.querySelector(".futter"),lampe=form&&form.querySelector(".lampe");if(!F||!lampe)return;
var ruhig=matchMedia("(prefers-reduced-motion:reduce)"),weit=matchMedia("(min-width:1181px)"),flug=document.createElement("div"),raf=0,letzt=0,auf=false,r=150,mx=0,my=0;
flug.className="flug";flug.setAttribute("aria-hidden","true");form.appendChild(flug);
function bau(ein,namen,fach){var k=document.createElement("div"),d=fach&&fach.querySelector(".ding"),q=d?[].slice.call(d.children):namen.map(function(n){var i=new Image();i.className="d-"+n;i.alt="";i.decoding="async";i.src=F.querySelector(".d-dose").getAttribute("src").replace("dose",n);return i});
  k.className="stueck";if(namen)k.classList.add("allein");q.forEach(function(i){var c=d?i.cloneNode():i;c.loading="eager";k.appendChild(c)});flug.appendChild(k);
  return{ein:ein,fach:fach,ding:d,k:k,u:0,z:0,x:0,y:0,w:1,h:1,hub:0,sx:0,sk:0,tx:0,tk:0,da:false}}
var T=[].map.call(F.querySelectorAll(".fach"),function(f){return bau(f.querySelector("input"),null,f)});
[].forEach.call(form.querySelectorAll(".g3 input"),function(e){T.push(bau(e,[e.value==="Wax"?"dose":"oel"],null))});

/* Lage: alles in Punkten von form aus, ohne laufende Bewegungen */
function ort(e){var x=0,y=0;while(e&&e!==form){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return[x,y]}
function mass(){var l=ort(lampe);r=lampe.offsetWidth/2;mx=l[0]+r;my=l[1]+r*.80;
  T.forEach(function(t){var q=(t.ding||t.k).children,a=1e9,b=1e9,c=-1e9,d=-1e9,i,e;for(i=0;i<q.length;i++){e=q[i];a=Math.min(a,e.offsetLeft);b=Math.min(b,e.offsetTop);c=Math.max(c,e.offsetLeft+e.offsetWidth);d=Math.max(d,e.offsetTop+e.offsetHeight)}
    t.w=c-a;t.h=d-b;if(!t.ding)return;var o=ort(t.ding),m=ort(t.fach.querySelector(".tasche"));t.x=o[0]+(a+c)/2;t.y=o[1]+d;t.hub=t.y-m[1]-6;
    for(i=0;i<q.length;i++){t.k.children[i].style.left=q[i].offsetLeft-(a+c)/2+"px";t.k.children[i].style.top=q[i].offsetTop-d+"px"}});
  plaetze(true)}
/* Aufstellung in der Wabe: das Hoechste steht in der Mitte, die Kleinen aussen. Werden es viele, stehen sie kleiner und enger */
function plaetze(sofort){var l=T.filter(function(t){return t.z}).sort(function(a,b){return b.h-a.h}),o=[],i;l.forEach(function(t,n){n%2?o.push(t):o.unshift(t)});
  var k=r/150*.76,luft=r*.075,b=o.reduce(function(s,t){return s+t.w*k},0)+luft*(o.length-1),max=r*1.42;if(b>max){k*=max/b;luft*=max/b;b=max}
  var x=mx-b/2;o.forEach(function(t){t.tx=x+t.w*k/2;t.tk=k;x+=t.w*k+luft;if(sofort||t.u===0){t.sx=t.tx;t.sk=t.tk}})}

function sanft(u){return u*u*(3-2*u)}
/* Weg: erst gerade aus der Tasche, dann im Bogen in die Wabe. Gleichmaessig nach Laenge, damit nichts ruckt */
function punkt(t){var x1=t.x,y1=t.y-t.hub,x2=t.sx,y2=my,cx=x1+(x2-x1)*.22,cy=Math.min(y1,y2)-46,P=[[x1,y1,0]],L=0,i,s,a,b;
  for(i=1;i<=18;i++){s=i/18;a=(1-s)*(1-s)*x1+2*s*(1-s)*cx+s*s*x2;b=(1-s)*(1-s)*y1+2*s*(1-s)*cy+s*s*y2;L+=Math.hypot(a-P[i-1][0],b-P[i-1][1]);P.push([a,b,L])}
  var g=sanft(t.u)*(t.hub+L);if(g<=t.hub)return{hub:g};g-=t.hub;for(i=1;i<18&&P[i][2]<g;i++);s=(g-P[i-1][2])/(P[i][2]-P[i-1][2]||1);
  return{x:P[i-1][0]+(P[i][0]-P[i-1][0])*s,y:P[i-1][1]+(P[i][1]-P[i-1][1])*s,s:g/L}}
function setz(t){var p,s;if(!t.ding||!weit.matches){s=t.sk*(t.ding?1:.86+.14*sanft(t.u));t.k.style.transform="translate("+t.sx+"px,"+my+"px) scale("+s+")";t.k.style.opacity=t.u;if(t.ding){t.ding.style.transform="";t.ding.style.opacity=""}return}
  p=punkt(t);if(p.hub!==undefined){t.k.style.opacity=0;t.ding.style.opacity=1;t.ding.style.transform=t.u?"translateY("+-Math.max(p.hub,t.fach.matches("html:not(.jr-finger) *:hover")?8:0)+"px)":"";return}
  s=sanft(p.s);t.ding.style.opacity=0;t.ding.style.transform="";t.k.style.opacity=1;t.k.style.transform="translate("+p.x+"px,"+p.y+"px) scale("+(1+(t.sk-1)*s)+")"}
function dauer(t){return t.ding&&weit.matches?.36+Math.hypot(t.sx-t.x,my-t.y)*.00024:.24}
function bild(now){raf=0;var dt=Math.min(.034,(now-letzt)/1000||.016),lebt=false;letzt=now;
  T.forEach(function(t){var d=t.z-t.u,m=false;if(d){var v=dt/dauer(t);if(Math.abs(d)<=v){t.u=t.z;if(t.z&&window.__preislampe)__preislampe(.3)}else t.u+=d>0?v:-v;m=true}
    var a=t.tx-t.sx,b=t.tk-t.sk;if(t.u&&(Math.abs(a)>.2||Math.abs(b)>.002)){var f=1-Math.exp(-dt*13);t.sx+=a*f;t.sk+=b*f;m=true}else if(t.u){t.sx=t.tx;t.sk=t.tk}
    if(m||t.neu){t.neu=false;setz(t);lebt=lebt||m}if(t.ding)t.ding.classList.toggle("los",m)});
  if(lebt)an()}
function an(){if(!raf){letzt=performance.now();raf=requestAnimationFrame(bild)}}
function alle(){T.forEach(function(t){t.neu=true});an()}
/* seite.js ruft das nach jeder Wahl */
window.__futter=function(){if(!auf)return;T.forEach(function(t){t.z=t.ein.checked?1:0});plaetze();if(ruhig.matches)T.forEach(function(t){t.u=t.z;t.sx=t.tx;t.sk=t.tk;t.neu=true});an()};

mass();
var o=0;new ResizeObserver(function(){clearTimeout(o);o=setTimeout(function(){mass();alle()},60)}).observe(form);
weit.addEventListener("change",function(){mass();alle()});
/* Beim ersten Blick schauen die Werkzeuge eines nach dem anderen aus ihren Taschen, dann fliegt das vorgewaehlte in die Wabe. Einmal */
T.forEach(function(t,n){if(t.fach)t.fach.style.setProperty("--n",n)});
function oeffnen(){F.classList.add("geht");F.classList.remove("zu");setTimeout(function(){F.classList.remove("geht")},900);setTimeout(function(){auf=true;__futter()},ruhig.matches?0:430)}
if(F.getBoundingClientRect().top>innerHeight*.75&&!ruhig.matches)F.classList.add("zu");
var s=new IntersectionObserver(function(e){if(e.some(function(x){return x.isIntersecting})){s.disconnect();oeffnen()}},{threshold:.35});s.observe(F);
form.addEventListener("change",function(){if(!auf){s.disconnect();F.classList.remove("zu");auf=true;__futter()}});
})();
