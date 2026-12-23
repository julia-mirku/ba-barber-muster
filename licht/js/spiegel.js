/* Spiegel: die Haarschnitte darin blaettert nur der Gast weiter, mit den Pfeilen, mit dem Finger, mit der Maus oder mit den Pfeiltasten.
   Ein einziger Wert bestimmt das Bild (stelle). In Ruhe ist er immer eine ganze Zahl: es steht nie ein halbes Bild im Glas, auch wenn eine Bewegung unterbrochen wird */
(function(){
"use strict";
var sp=document.getElementById("spiegel"),glas=document.getElementById("scheibe"),l=[].slice.call(glas.querySelectorAll("img")),glanz=glas.querySelector(".glanz"),n=l.length,ruhig=matchMedia("(prefers-reduced-motion:reduce)"),
  stelle=0,von=0,ziel=0,start=0,dauer=0,raf=0,zug=null,wunsch=0;
function weich(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function rund(k){return(k%n+n)%n}
/* wie eine Spiegelung: das neue Bild liegt erst durchsichtig ueber dem alten, beide gleiten ein Stueck, ein Lichtstreifen geht ueber das Glas */
function zeige(){var a=Math.floor(stelle),q=stelle-a,A=rund(a),B=rund(a+1),still=q<.0005,g=ruhig.matches?0:6;
  l.forEach(function(b,k){var s=b.style;
    if(k===A){s.visibility="visible";s.zIndex=1;s.opacity=1;s.transform=still?"none":"translate3d("+(-q*g).toFixed(3)+"%,0,0) scale("+(1+q*g*.021).toFixed(4)+")"}
    else if(k===B&&!still){s.visibility="visible";s.zIndex=2;s.opacity=weich((q-.12)/.76).toFixed(3);s.transform="translate3d("+((1-q)*g).toFixed(3)+"%,0,0) scale("+(1+(1-q)*g*.021).toFixed(4)+")"}
    else{s.visibility="hidden";s.zIndex=0;s.opacity=0;s.transform="none"}});
  if(still||!g)glanz.style.opacity=0;else{glanz.style.opacity=Math.sin(Math.PI*q).toFixed(3);glanz.style.transform="translate3d("+((.5-q)*72).toFixed(2)+"%,0,0)"}}
function takt(){raf=0;if(zug&&zug.zieht)return;var t=dauer?Math.min(1,(performance.now()-start)/dauer):1;t=t<.5?4*t*t*t:1-Math.pow(2-2*t,3)/2;stelle=von+(ziel-von)*t;
  if(t>=1){stelle=von=ziel=rund(ziel);zeige();return}
  zeige();raf=requestAnimationFrame(takt)}
/* erst wenn das naechste Foto fertig entpackt ist, faengt die Bewegung an: so ruckt nichts */
function gleite(z,ms){var w=++wunsch,b=l[rund(z)];if(b.loading==="lazy")b.loading="eager";
  function los(){if(w!==wunsch)return;von=stelle;ziel=z;start=performance.now();dauer=ruhig.matches?220:ms;if(!raf)raf=requestAnimationFrame(takt)}
  if(b.complete&&b.naturalWidth&&b.__da)los();else if(b.decode)b.decode().then(function(){b.__da=true;los()},los);else los()}
function weiter(r){var z=(raf||wunsch&&ziel!==stelle?ziel:stelle);z=Math.round(z)+r;ziel=z;gleite(z,560)}
sp.querySelector(".zurueck").addEventListener("click",function(){weiter(-1)});
sp.querySelector(".vor").addEventListener("click",function(){weiter(1)});
sp.addEventListener("keydown",function(e){var r=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(r){e.preventDefault();weiter(r)}});
/* Ziehen: quer gehoert dem Spiegel, hoch und runter bleibt dem Blaettern der Seite (touch-action im CSS) */
glas.addEventListener("pointerdown",function(e){if(e.button||zug)return;wunsch++;if(raf){cancelAnimationFrame(raf);raf=0}zug={id:e.pointerId,x:e.clientX,s:stelle,zieht:false,lx:e.clientX,lt:e.timeStamp,v:0};
  l.forEach(function(b){if(b.loading==="lazy")b.loading="eager"})});
glas.addEventListener("pointermove",function(e){if(!zug||e.pointerId!==zug.id)return;if(e.pointerType==="mouse"&&!e.buttons){los();return}var dx=e.clientX-zug.x;
  if(!zug.zieht){if(Math.abs(dx)<5)return;zug.zieht=true;zug.x=e.clientX;dx=0;try{glas.setPointerCapture(e.pointerId)}catch(_){}}
  var dt=e.timeStamp-zug.lt;if(dt>0){zug.v=zug.v*.6+(e.clientX-zug.lx)/dt*.4;zug.lx=e.clientX;zug.lt=e.timeStamp}
  stelle=zug.s-Math.max(-1,Math.min(1,dx/(glas.offsetWidth*.85)));zeige()});
function los(e){if(!zug||e&&e.pointerId!==undefined&&e.pointerId!==zug.id)return;var z=zug;zug=null;var g=Math.round(z.s),r=stelle-z.s,v=e&&e.type==="pointerup"&&e.timeStamp-z.lt<90?z.v:0,k=stelle;
  if(z.zieht)k=v<-.35?Math.ceil(stelle-.001):v>.35?Math.floor(stelle+.001):Math.abs(r)>.2?g+(r>0?1:-1):Math.round(stelle);else k=Math.round(stelle);
  ziel=k;von=stelle;if(Math.abs(k-stelle)<.0005){stelle=von=ziel=rund(k);zeige();return}gleite(k,360)}
addEventListener("pointerup",los);addEventListener("pointercancel",los);glas.addEventListener("lostpointercapture",los);
addEventListener("blur",function(){los()});
glas.addEventListener("dragstart",function(e){e.preventDefault()});
/* die uebrigen Fotos entpacken, sobald die Seite steht */
addEventListener("load",function(){setTimeout(function(){l.forEach(function(b,k){if(!k){b.__da=true;return}b.loading="eager";if(b.decode)b.decode().then(function(){b.__da=true},function(){})})},1500)});
l[0].__da=true;
window.__spiegel=function(){return{stelle:stelle,ziel:ziel,zieht:!!zug,laeuft:!!raf}};
})();
