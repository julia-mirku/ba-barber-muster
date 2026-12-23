(function(){
"use strict";
var ORT=document.currentScript.src.replace(/js\/[^\/]*$/,"");
document.querySelectorAll("[data-dlg]").forEach(function(b){b.addEventListener("click",function(){document.getElementById(b.dataset.dlg).showModal()})});
document.querySelectorAll("dialog").forEach(function(d){d.addEventListener("click",function(e){var r=d.getBoundingClientRect(),aus=e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);if(aus||e.target.closest("[data-zu]"))d.close()})});
var menu=document.querySelector(".menu");menu.addEventListener("click",function(e){if(e.target.closest("a"))menu.open=false});
document.addEventListener("pointerdown",function(e){if(!menu.contains(e.target))menu.open=false});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&menu.open){menu.open=false;menu.querySelector("summary").focus()}});
/* Kam ein Skript des Spiegels nicht an, noch zweimal versuchen */
function hol(u){return new Promise(function(f){var e=document.createElement("script");e.src=u+"?r="+Date.now();e.onload=e.onerror=f;document.head.appendChild(e)})}
addEventListener("load",function(){var n=0;(function pruef(){if(window.__spiegel||document.querySelector(".spiegel.flach")||n++>1)return;
  setTimeout(function(){(window.THREE?Promise.resolve():hol(ORT+"js/three-r160.min.js")).then(function(){return window.__spiegel||document.querySelector(".spiegel.flach")?0:hol(ORT+"js/spiegel.js")}).then(pruef)},900*n)})()});
/* Zeiten: Schweizer Uhr, Feiertage */
var DN=["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"],H={1:[9,19],2:[9,19],3:[9,19],4:[9,19],5:[9,19],6:[8.5,17]};
function zh(){var r={};new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Zurich",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",hourCycle:"h23"}).formatToParts(window.__jetzt?new Date(window.__jetzt):new Date()).forEach(function(x){r[x.type]=+x.value});return r}
function ostern(y){var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);return new Date(y,Math.floor((h+l-7*m+114)/31)-1,(h+l-7*m+114)%31+1)}
function plus(x,n){return new Date(x.getFullYear(),x.getMonth(),x.getDate()+n)}
function zwei(x){var h=Math.floor(x),m=Math.round((x-h)*60);return(h<10?"0":"")+h+"."+(m<10?"0":"")+m}
/* 0 normal, 1 geschlossen, 2 auf Anfrage */
function art(x){var k=x.getMonth()+1+"-"+x.getDate();if(!x.getDay())return 1;if(["1-1","1-2","12-25","12-26"].indexOf(k)>-1)return 2;if(k==="8-1"||k==="11-1")return 1;
  var o=ostern(x.getFullYear());return[-2,1,39,50].some(function(n){return+plus(o,n)===+x})?1:0}
var alt="";
function stand(){var z=zh(),j=new Date(z.year,z.month-1,z.day),d=j.getDay(),u=z.hour+z.minute/60,o=H[d],a=art(j),t,offen=false;
  function naechster(){for(var n=1;n<12;n++){var x=plus(j,n),b=art(x);if(b===1)continue;var w=n===1?"morgen":DN[x.getDay()];return b===2?w+" Zeiten auf Anfrage":w+" ab "+zwei(H[x.getDay()][0])}return""}
  if(a===2)t="Heute Zeiten auf Anfrage";
  else if(a===1)t="Heute geschlossen, "+naechster();
  else if(u<o[0]){t="Heute ab "+zwei(o[0])+" geöffnet"}
  else if(u<o[1]){t="Jetzt geöffnet bis "+zwei(o[1]);offen=true}
  else t="Geschlossen, "+naechster();
  var neu=+j+t;if(neu===alt)return;alt=neu;
  var h=document.getElementById("heute");h.textContent=t;h.parentNode.classList.toggle("offen",offen);h.parentNode.classList.toggle("zu",!offen&&!/^Heute ab/.test(t));document.getElementById("stand2").textContent=t;
  for(var n=0;n<7;n++){var x=plus(j,n),w=x.getDay(),b=art(x),/* Die Wabe zeigt immer die ueblichen Zeiten; an einem Feiertag der naechsten 7 Tage steht er mit Datum dabei */
    p=!w?["geschlossen","",""]:b?[zwei(H[w][0])+"–"+zwei(H[w][1]),n?"am "+("0"+x.getDate()).slice(-2)+"."+("0"+(x.getMonth()+1)).slice(-2)+".":"heute",b===2?"auf Anfrage":"geschlossen"]:[zwei(H[w][0]),"bis "+zwei(H[w][1]),""];
    document.querySelectorAll('.wabe[data-d="'+w+'"]').forEach(function(g){g.querySelector(".z1").textContent=p[0];g.querySelector(".z2").textContent=p[1];g.querySelector(".z3").textContent=p[2];g.classList.toggle("fest",!!p[2]);g.classList.toggle("an",!n)})}}
stand();setInterval(stand,30000);document.addEventListener("visibilitychange",function(){if(!document.hidden)stand()});
})();
