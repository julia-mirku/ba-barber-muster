/* Bild-Nachladen 20.12.2026, v3 (v2 + Kurzschreibweise mit var(), genau ein Versuch je Fehler): Foto oder Hintergrund, das beim ersten Mal nicht kam (z. B. GitHub 503),
   wird bis zu 3 Mal neu geholt (nach 1,5 / 4 / 10 s, Adresse mit ?r=N) und noch einmal, wenn das Netz zurueckkommt.
   Sucht alles selbst: alle <img> (auch lazy und spaeter eingefuegte) und alle url(...) in den Stilen der Seite.
   Aendert nichts am Aussehen. Fasst keine data:-Bilder, keine #-Verweise und keine <img> ohne src an. */
(function(){
"use strict";
if(window.__bildNachladen)return;window.__bildNachladen=1;
var WARTE=[1500,4000,10000],MAX=WARTE.length,doc=document;

function mitR(u,n){/* ?r=N setzen, vorhandene Parameter und #Anker bleiben */
  try{var x=new URL(u,doc.baseURI);if(x.protocol!=="http:"&&x.protocol!=="https:")return u;x.searchParams.set("r",n);return x.href}catch(e){return u}}
function ohneR(u){try{var x=new URL(u,doc.baseURI);x.searchParams.delete("r");return x.href}catch(e){return u}}
function brauchbar(u){return !!u&&!/^\s*(data:|blob:|#|about:)/i.test(u)}
function wennOnline(f){if(navigator.onLine!==false)return f();addEventListener("online",function g(){removeEventListener("online",g);f()})}
function srcsetMitR(s,n){return s.split(",").map(function(t){t=t.trim();var i=t.search(/\s/),u=i<0?t:t.slice(0,i),r=i<0?"":t.slice(i);return brauchbar(u)?mitR(u,n)+r:t}).join(", ")}

/* ---------- Fotos <img> ---------- */
var kaputtImg=[];
function imgNeu(img,n){
  var p=img.parentNode;
  if(p&&p.tagName==="PICTURE")[].forEach.call(p.querySelectorAll("source[srcset]"),function(s){s.srcset=srcsetMitR(s.getAttribute("srcset"),n)});
  if(img.getAttribute("srcset"))img.srcset=srcsetMitR(img.getAttribute("srcset"),n);
  img.src=mitR(img.getAttribute("src"),n)}
function imgFehler(img){
  var s=img.getAttribute("src");if(!brauchbar(s))return;
  /* v3: nur ein echter, abgeschlossener Fehler zaehlt. Ein Versuch wartet schon: nichts tun.
     Laedt das Bild gerade neu (z. B. abgebrochener Abruf nach srcset+src): nicht fertig, nichts tun. */
  if(img.__nlWartet||!img.complete||img.naturalWidth>0)return;
  var n=+(img.getAttribute("data-nachladen")||0);
  if(kaputtImg.indexOf(img)<0)kaputtImg.push(img);
  if(n>=MAX)return;/* aufgeben, nur "online" versucht es noch einmal */
  img.setAttribute("data-nachladen",n+1);img.__nlWartet=1;
  setTimeout(function(){wennOnline(function(){img.__nlWartet=0;imgNeu(img,n+1)})},WARTE[n])}
function imgOk(img){var i=kaputtImg.indexOf(img);if(i>=0)kaputtImg.splice(i,1)}
doc.addEventListener("error",function(e){var t=e.target;if(t&&t.tagName==="IMG")imgFehler(t)},true);
doc.addEventListener("load",function(e){var t=e.target;if(t&&t.tagName==="IMG")imgOk(t)},true);
function imgPruefen(){[].forEach.call(doc.images,function(img){
  /* schon vor diesem Skript kaputt: fertig, aber ohne Breite (SVG ohne Groesse auslassen) */
  if(img.complete&&img.naturalWidth===0&&brauchbar(img.getAttribute("src"))&&!/\.svg(\?|#|$)/i.test(img.getAttribute("src"))&&!img.hasAttribute("data-nachladen"))imgFehler(img)})}

/* ---------- Hintergruende aus CSS ---------- */
var URLRE=/url\(\s*(['"]?)([^'")]+)\1\s*\)/g,karte={},stand={},fremd={},maske={},bild={};/* karte: absolute Adresse -> [[Stil, Basisadresse]] */
/* v3: Kurzschreibweisen mit var() zerlegt der Browser nicht, die Einzelwerte sind dann leer: diese auch lesen */
var KURZ=["background","background-image","mask","-webkit-mask","mask-image","-webkit-mask-image","border-image","list-style","content","cursor"];
function namen(st){var n=[].slice.call(st);KURZ.forEach(function(k){if(n.indexOf(k)<0&&st.getPropertyValue(k))n.push(k)});return n}
function sammle(st,basis){if(!st)return;var N=namen(st);for(var i=0;i<N.length;i++){var v=st.getPropertyValue(N[i]);if(v.indexOf("url(")<0)continue;
  v.replace(URLRE,function(m,q,u){if(!brauchbar(u))return m;var a;try{a=ohneR(new URL(u,basis).href)}catch(e){return m}
    var l=karte[a]=karte[a]||[];if(!l.some(function(x){return x[0]===st}))l.push([st,basis]);if(/mask/i.test(N[i]))maske[a]=1;else bild[a]=1;return m})}}
function regeln(rs,basis){if(!rs)return;for(var i=0;i<rs.length;i++){var r=rs[i];
  if(r.type===5)continue;/* @font-face: Schriften nicht */
  if(r.style)sammle(r.style,basis);
  if(r.cssRules)regeln(r.cssRules,basis)}}
function scanne(){karte={};
  [].forEach.call(doc.styleSheets,function(sh){var rs;try{rs=sh.cssRules}catch(e){return}regeln(rs,sh.href||doc.baseURI)});
  [].forEach.call(doc.querySelectorAll("[style*='url(']"),function(el){sammle(el.style,doc.baseURI)})}
function ersetze(a,n){var neu=mitR(a,n);(karte[a]||[]).forEach(function(x){var st=x[0],basis=x[1],N=namen(st);
  /* erst die Einzelwerte; was danach noch die alte Adresse hat (Kurzschreibweise mit var()), dort ersetzen */
  for(var i=0;i<N.length;i++){var p=N[i],v=st.getPropertyValue(p);if(v.indexOf("url(")<0)continue;
    var w=v.replace(URLRE,function(m,q,u){if(!brauchbar(u))return m;try{return ohneR(new URL(u,basis).href)===a?'url("'+neu+'")':m}catch(e){return m}});
    if(w!==v)st.setProperty(p,w,st.getPropertyPriority(p))}})}
function bgVersuch(a){var s=stand[a];if(s.ok||s.n>=MAX)return;var n=++s.n;
  setTimeout(function(){wennOnline(function(){var im=new Image();if(maske[a]&&!bild[a])im.crossOrigin="anonymous";
    im.onload=function(){s.ok=1;ersetze(a,n)};
    im.onerror=function(){bgVersuch(a)};
    im.src=mitR(a,n)})},WARTE[n-1])}
function bgFehler(a){if(!karte[a])return;var s=stand[a]=stand[a]||{n:0,ok:0};if(s.ok||s.lauf)return;s.lauf=1;bgVersuch(a)}
function bgPruefen(a,status){
  if(!karte[a]&&!fremd[a]){scanne();if(!karte[a])fremd[a]=1}if(!karte[a]||stand[a])return;
  if(status>=400){bgFehler(a);return}
  if(status>=200)return;/* Browser meldet Erfolg */
  /* Kein Status (Safari, Netzfehler): mit einem Probebild im Speicher nachsehen.
     v2: Masken laedt der Browser im CORS-Modus, deshalb das Probebild fuer Masken auch so (crossOrigin),
     sonst findet Safari sie nicht im Speicher und holt sie neu (Fehler v1: Logo doppelt, Eleganz).
     Nicht sofort im Speicher: nie sofort als kaputt werten. Kaputt nur, wenn das Probebild nicht laedt,
     oder wenn es laedt, aber dafuer neu aus dem Netz geholt wurde (der erste Abruf kam also nicht an). */
  var im=new Image(),vor=abrufe(a);if(maske[a]&&!bild[a])im.crossOrigin="anonymous";im.src=a;if(im.complete&&im.naturalWidth>0)return;
  im.onerror=function(){bgFehler(a)};
  im.onload=function(){setTimeout(function(){if(abrufe(a)>vor)bgFehler(a)},60)}}
function abrufe(a){try{return performance.getEntriesByName(a).length}catch(e){return 0}}
function eintrag(e){if(/^(img|image)$/.test(e.initiatorType))return;/* <img> laeuft ueber error */
  var a=ohneR(e.name);if(!/^https?:/.test(a))return;
  if(!karte[a]&&!/\.(webp|png|jpe?g|gif|avif|svg)(\?|#|$)/i.test(a))return;
  bgPruefen(a,typeof e.responseStatus==="number"?e.responseStatus:0)}

function start(){scanne();imgPruefen();
  if(window.PerformanceObserver){try{new PerformanceObserver(function(l){l.getEntries().forEach(eintrag)}).observe({type:"resource",buffered:true})}catch(e){performance.getEntriesByType("resource").forEach(eintrag)}}}
addEventListener("online",function(){/* Netz wieder da: alles Kaputte noch einmal */
  kaputtImg.slice().forEach(function(img){imgNeu(img,"o"+Date.now()%1e4)});
  Object.keys(stand).forEach(function(a){var s=stand[a];if(s.ok)return;var im=new Image(),k="o"+Date.now()%1e4;if(maske[a]&&!bild[a])im.crossOrigin="anonymous";im.onload=function(){s.ok=1;ersetze(a,k)};im.src=mitR(a,k)})});
if(doc.readyState==="loading")doc.addEventListener("DOMContentLoaded",start);else start();
})();
