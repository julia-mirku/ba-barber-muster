/* BA Barber: Auswahl mit Summe, Oeffnungszeiten, Spiegelrahmen, Leder, Abglanz, Boden, Fenster */
(function(){
"use strict";
var L=window.BALicht,$=function(s,w){return(w||document).querySelector(s)},$$=function(s,w){return[].slice.call((w||document).querySelectorAll(s))};
var ruhig=matchMedia("(prefers-reduced-motion:reduce)"),zeigbar=matchMedia("(hover:hover) and (pointer:fine)").matches,rollt=0;
addEventListener("scroll",function(){rollt=performance.now()},{passive:true});
/* der Browser kann mehrere Meldungen zusammen liefern: fuer den Stand zaehlt die letzte, fuer "schon gesehen" irgendeine */
function drin(x){return x.isIntersecting}
function nah(el,f,rand){var o=new IntersectionObserver(function(e){if(e.some(drin)){o.disconnect();f()}},{rootMargin:rand||"700px 0px"});o.observe(el)}
function neuMass(el,f){var z=0,b=el.offsetWidth,h=el.offsetHeight;new ResizeObserver(function(){if(el.offsetWidth===b&&el.offsetHeight===h)return;b=el.offsetWidth;h=el.offsetHeight;clearTimeout(z);z=setTimeout(f,80)}).observe(el)}
var DPR=Math.min(devicePixelRatio||1,3);
/* Ruhige Flaechen werden nacheinander vorgezeichnet, nie waehrend geblaettert wird */
var folge=[],laeuft=false;
function reihum(f){folge.push(f);if(laeuft)return;laeuft=true;(function w(){if(performance.now()-rollt<130){setTimeout(w,140);return}var g=folge.shift();if(!g){laeuft=false;return}g();setTimeout(w,60)})()}

/* ---------- Auswahl: jede Leistung ist eine Lampe, die Summe leuchtet mit ---------- */
var form=$("#wahl"),kaestchen=$$(".wahl input",form),schnitte=$$(".schnitte input",form),summe=0;
function kasten(w){return kaestchen.filter(function(k){return k.value===w})[0]}
var H1=kasten("Haarschnitt"),B1=kasten("Bart trimmen"),HB=kasten("Haare und Bart"),K1=kasten("Kinderhaarschnitt"),vorwahl=true;
/* zu welcher Leistung der gewaehlte Schnitt gehoert */
function traeger(){return[HB,H1,K1].filter(function(k){return k.checked})[0]||null}
function rechne(){
  var an=kaestchen.filter(function(k){return k.checked}),t=an.filter(function(k){return k.name==="termin"}),h=an.filter(function(k){return k.name==="heim"}),s=schnitte.filter(function(k){return k.checked})[0];
  summe=an.reduce(function(a,k){return a+ +k.dataset.chf},0);
  $("#betrag").textContent=summe;
  var namen=t.map(function(k){return k.value+(s&&k===traeger()?" ("+s.value+")":"")}),ware=h.map(function(k){return k.value}).join(" und "),heim=ware?[ware+" für daheim"]:[];
  $("#liste").textContent=namen.concat(heim).join(", ")||"Noch nichts gewählt";
  var text="Grüezi, ich möchte gerne einen Termin"+(namen.length?": "+namen.join(", "):"")+".";
  if(ware)text=namen.length?text+" Ich interessiere mich auch für "+ware+".":"Grüezi, ich interessiere mich für "+ware+".";
  $("#anfrage").href="https://wa.me/41786796747?text="+encodeURIComponent(text);$("#anfrage").textContent=(ware&&!namen.length?"Frage":"Termin")+" per WhatsApp";
  if(window.__preislampe)__preislampe()}
form.addEventListener("change",function(e){var k=e.target;
  /* der Haarschnitt brennt von Anfang an. Erster Tipp auf ihn: er bleibt. Auf Bart oder Kinderschnitt: der ersetzt ihn. Alles andere kommt dazu */
  if(vorwahl){vorwahl=false;if(k===H1)H1.checked=true;else if(k===B1||k===K1)H1.checked=false}
  if(k.name==="schnitt"){if(!traeger()){if(B1.checked){B1.checked=false;HB.checked=true}else H1.checked=true}}
  /* Haarschnitt und Bart zusammen kosten 40 statt 45: die Kombination geht von selbst an */
  else if(k===HB&&k.checked)H1.checked=B1.checked=false;
  else if((k===H1||k===B1)&&k.checked){if(HB.checked)HB.checked=false;else if(H1.checked&&B1.checked){H1.checked=B1.checked=false;HB.checked=true}}
  if(!traeger()&&k.name!=="schnitt")schnitte.forEach(function(s){s.checked=s.__war=false});
  rechne()});
/* ein zweiter Tipp auf denselben Schnitt nimmt ihn wieder weg */
schnitte.forEach(function(s){s.addEventListener("click",function(){if(s.__war){s.checked=false;s.__war=false;rechne()}else{schnitte.forEach(function(x){x.__war=false});s.__war=true}})});
rechne();
if(L){(function(){var cv=$("#preislampe"),b=cv.parentNode,R=L.szene(cv,1);if(!R)return;var W,H,q={i:0,j:0,an:0,warm:0,stern:0},raf=0,letzt=0,sicht=false,da=false,halb=false,t1=0,fest=false,zuSpaet=0;R.Z=[q];R.hell=1;
  function festbild(){if(da)return;fest=true;q.an=ziel();t1=-1e4;b.classList.add("fest")}
  function lage(){W=cv.offsetWidth;H=cv.offsetHeight;R.geo={aus:30,cx:W/2,yh:H/2,f:b.offsetWidth/2/.46,a:2.1,R:.46};R.maske=[W/2,H/2]}
  function ziel(){return summe?Math.min(1.12,.74+summe*.0042):0}
  function bild(now){raf=0;if(L.belegt(now,R)||R.dauer>5&&performance.now()-rollt<130&&(halb=!halb)){an();return}var dt=Math.min(.05,(now-letzt)/1000||.016);letzt=now;var z=ziel(),lebt=false,d=(now-t1)/1000;
    if(!ruhig.matches&&d<.34&&z){q.an=z*(d<.05?.6:d<.11?1.1:d<.17?.35:d<.24?1.05:.8);lebt=true}else{var e=z-q.an;if(Math.abs(e)>.004){q.an+=e*(1-Math.exp(-dt*9));lebt=true}else q.an=z}
    if(R.male(W,H,Math.min(DPR,2)*(lebt?L.guete||1:1))&&fest){fest=false;b.classList.remove("fest")}if(lebt)an()}
  function an(){if(!raf&&sicht&&da)raf=requestAnimationFrame(bild)}
  window.__preislampe=function(){t1=performance.now();an()};R.neu=function(){lage();an()};
  L.wenn(1,function(){clearTimeout(zuSpaet);lage();da=true;if(!sicht)R.male(W,H,Math.min(DPR,2));an()},festbild);new IntersectionObserver(function(e){var v=sicht;sicht=drin(e[e.length-1]);if(sicht&&!v){if(!q.an)t1=performance.now();an();if(!da&&!zuSpaet)zuSpaet=setTimeout(festbild,900)}}).observe(cv);
  neuMass(b,function(){lage();an()})})();

/* ---------- Abglanz: die Waben setzen sich als weiches Licht auf der Wand fort. Der Zeiger macht sie in seiner Naehe heller ---------- */
/* Anker oder Lage von rechts oben, Wabenseite, Reichweite x,y in Wabenseiten, Kraft, Waerme, stille Zonen hinter Text */
var LAGEN={lampe:{an:".lampe",rx:2.1,ry:2.3,k:.21,w:0,f:170,s:["#preise .s-kopf>*",".gruppe,.schnitte",".liste",".betrag small,.betrag b"]},oben:{x:-40,y:92,r:140,rx:3.1,ry:2.7,k:.2,w:0,s:["#preise .s-kopf>*","#preise .g1"]},sterne:{an:".sechs",rx:3.9,ry:2.9,k:.17,w:.55,q:.05,s:["#bewertungen .s-kopf>*","#bilder .s-kopf>*","#bewertungen .sp:first-child>*","#bewertungen .sp:last-child>*"]},rechts:{x:-150,y:40,r:140,rx:4.2,ry:1.7,k:.18,w:0,q:.05,s:["#bilder .s-kopf>*","#bewertungen .stimme"]},ecke:{x:-110,y:64,r:132,rx:2.6,ry:1.25,k:.19,w:0,s:[".offen>div",".zeiten",".ort"]}};
$$(".abglanz").forEach(function(cv){var R=L.szene(cv,4),p=LAGEN[cv.dataset.lage],sek=cv.parentNode;if(!R)return;var W,H,raf=0,warte=0,letzt=0,da=false,gemalt=false,blick=false,sieht=false,schuld=false,zk=0,zi=0,zz=[0,0];
  function zeig(){if(gemalt&&blick)cv.classList.add("da")}
  function zonen(){var c=cv.getBoundingClientRect(),o=[];for(var i=0;i<4;i++){var l=1e9,t=1e9,r=-1e9,b=-1e9;if(p.s[i])$$(p.s[i]).forEach(function(e){var q=e.getBoundingClientRect();if(!q.width)return;l=Math.min(l,q.left);t=Math.min(t,q.top);r=Math.max(r,q.right);b=Math.max(b,q.bottom)});
    if(r>l)o.push((l+r)/2-c.left,(t+b)/2-c.top,(r-l)/2,(b-t)/2);else o.push(-1e4,-1e4,0,0)}return o}
  function lage(){W=cv.offsetWidth;H=cv.offsetHeight;var k=W<700,r,x,y,oben=sek.getBoundingClientRect().top-cv.getBoundingClientRect().top;if(p.an){var a=$(p.an,sek).getBoundingClientRect(),c=cv.getBoundingClientRect();x=a.left-c.left+a.width/2;y=a.top-c.top+a.height/2;r=a.width/2}else{r=p.r*(k?.6:1);x=W+p.x*(k?.4:1);y=p.y*(k?.6:1)+oben}
    R.geo={cx:x,yh:y,f:1,a:1,R:r};var b=r*.052;R.e=[b*b*4,b*b*46,.12,p.k];R.e2=[p.w,p.q||.24,r*p.rx,r*p.ry];R.still=zonen();R.maske=[1,p.f||90]}
  function bild(now){raf=0;if(gemalt&&!sieht){zk=zi=0;schuld=true;return}if(performance.now()-rollt<130){clearTimeout(warte);warte=setTimeout(an,140);return}if(L.belegt(now,R)){an();return}
    schuld=false;var dt=Math.min(.05,(now-letzt)/1000||.016);letzt=now;var d=zi-zk,lebt=false;if(Math.abs(d)>.006){zk+=d*(1-Math.exp(-dt*6));lebt=true}else zk=zi;
    R.zeiger=[zz[0],zz[1],zk];if(R.male(W,H,W<700?1:.8)&&!gemalt){gemalt=true;zeig()}if(lebt)an()}
  function an(){if(!raf&&da)raf=requestAnimationFrame(bild)}
  R.neu=function(){lage();an()};
  L.wenn(4,function(){reihum(function(){lage();da=true;an()})});var o=new IntersectionObserver(function(e){if(e.some(drin)){o.disconnect();blick=true;zeig()}},{rootMargin:"-12% 0px"});o.observe(cv);new IntersectionObserver(function(e){sieht=drin(e[e.length-1]);if(sieht&&schuld)an()}).observe(cv);neuMass(cv,R.neu);
  if(zeigbar){sek.addEventListener("pointermove",function(e){if(e.pointerType==="touch"||performance.now()-rollt<160)return;var r=cv.getBoundingClientRect();zz=[e.clientX-r.left,e.clientY-r.top];zi=1;an()},{passive:true});sek.addEventListener("pointerleave",function(){zi=0;an()})}});

/* ---------- Leder mit goldener Naht ---------- */
(function(){var el=$("#leder"),cv=$("canvas",el),R=L.szene(cv,5);if(!R)return;var W,H,raf=0,warte=0,da=false,zk=0,zi=0,zz=[0,0],letzt=0;
  function lage(){W=el.offsetWidth;H=el.offsetHeight;var k=W<700;R.geo={cx:W/2,yh:H/2,f:1,a:1,R:1,sp:{r:k?24:26,e:k?12:14,w:W/2-1,h:H/2-1}};R.e=[k?11:12,k?1.75:1.95,0,0];R.e2=[1,1,1,1]}
  function bild(now){raf=0;if(performance.now()-rollt<130){clearTimeout(warte);warte=setTimeout(an,140);return}if(L.belegt(now,R)){an();return}var dt=Math.min(.05,(now-letzt)/1000||.016);letzt=now;var d=zi-zk,lebt=false;if(Math.abs(d)>.005){zk+=d*(1-Math.exp(-dt*7));lebt=true}else zk=zi;R.zeiger=[zz[0],zz[1],zk*.7];R.male(W,H,lebt||zi?Math.min(DPR,1.5):Math.min(DPR,2));if(lebt)an()}
  function an(){if(!raf&&da)raf=requestAnimationFrame(bild)}
  R.neu=function(){lage();an()};L.wenn(5,function(){reihum(function(){lage();da=true;an()})},function(){el.classList.add("fest")});neuMass(el,function(){lage();an()});
  if(zeigbar&&!ruhig.matches){el.addEventListener("pointermove",function(e){if(e.pointerType==="touch")return;var r=el.getBoundingClientRect();zz=[e.clientX-r.left,e.clientY-r.top];zi=1;an()},{passive:true});el.addEventListener("pointerleave",function(){zi=0;an()})}})();

/* ---------- Boden: dunkle Dielen bis an die Wand ---------- */
(function(){var cv=$("#boden"),R=L.szene(cv,2);if(!R)return;
  function male(){var W=cv.offsetWidth,H=cv.offsetHeight,f=W<700?430:640,b=1.35,Zb=W<700?3.7:3.9,yh=-(b*f/Zb);R.geo={cx:W/2,yh:yh,f:f,a:1.15,b:b,Zb:Zb,R:.47};R.hell=1;R.e=[b*f/(H-yh),0,0,0];R.male(W,H,Math.min(DPR,2))}
  R.neu=male;L.wenn(2,function(){reihum(male)});neuMass(cv,male)})();
}

/* ---------- Fotos: eines nach dem anderen laden und entpacken, waehrend der Gast den ersten Bildschirm ansieht, nie waehrend geblaettert wird. Sonst entpackt Safari alle auf einmal und das Blaettern stockt ---------- */
(function(){var l=$$(".wand img,.haus img"),an=false,sparen=navigator.connection&&navigator.connection.saveData;
  function vorab(){if(an)return;an=true;(function w(){if(performance.now()-rollt<130){setTimeout(w,140);return}var i=l.shift();if(!i)return;function weiter(){setTimeout(w,40)}i.loading="eager";if(i.decode)i.decode().then(weiter,weiter);else weiter()})()}
  if(!sparen){if(document.readyState==="complete")setTimeout(vorab,1200);else addEventListener("load",function(){setTimeout(vorab,1200)})}
  nah($(".wand"),vorab,"1400px 0px")})();
/* die Lichtrohre gehen nacheinander an, sobald man sie sieht */
$$(".wand .bild").forEach(function(b,n){b.style.setProperty("--n",n);var o=new IntersectionObserver(function(e){if(e.some(drin)){o.disconnect();b.classList.add("an")}},{threshold:.1});o.observe(b)});

/* ---------- Kopfzeile: beim Blaettern nach oben wieder da ---------- */
(function(){var k=$(".kopf"),y0=scrollY,weg=0,hoch=1e9,da=false;function kopf(v){if(v!==da){da=v;k.classList.toggle("da",v)}}new ResizeObserver(function(){hoch=document.documentElement.scrollHeight}).observe(document.body);
  addEventListener("scroll",function(){var y=Math.max(0,scrollY),d=y-y0;y0=y;if(y<2){weg=0;kopf(false);return}
    if(!d||y+innerHeight>hoch-3)return;weg=d>0===weg>0?weg+d:d;if(weg>8)kopf(false);else if(weg<-12&&y>90)kopf(true)},{passive:true});
  /* Sprung nach oben: die Kopfzeile ist dann da, der Titel braucht Platz darunter. Nach unten: genau an den Abschnitt */
  $$('a[href^="#"]').forEach(function(a){a.addEventListener("click",function(){var z=$(a.getAttribute("href"));if(!z||z.id==="top")return;z.style.scrollMarginTop=z.getBoundingClientRect().top<-4?Math.max(0,k.offsetHeight+20-parseFloat(getComputedStyle(z).paddingTop))+"px":""})})})();

/* ---------- Fenster Impressum und Datenschutz ---------- */
$$("[data-dlg]").forEach(function(b){b.addEventListener("click",function(){var d=document.getElementById(b.dataset.dlg);d.showModal();$("h2",d).focus();d.scrollTop=0})});
$$("dialog").forEach(function(d){d.addEventListener("click",function(e){var r=d.getBoundingClientRect(),aus=e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);if(aus||e.target.closest("[data-zu]"))d.close()})});

/* ---------- Zeiten: Schweizer Uhr, Feiertage ---------- */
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
  else if(u<o[0])t="Heute ab "+zwei(o[0])+" geöffnet";
  else if(u<o[1]){t="Jetzt geöffnet bis "+zwei(o[1]);offen=true}
  else t="Geschlossen, "+naechster();
  var neu=+j+t;if(neu===alt)return;alt=neu;
  $("#heute").textContent=t;$("#stand").textContent=t;$("#offen").classList.toggle("zu",!offen);
  $$(".zeiten div").forEach(function(r){if(r.classList.contains("fest"))r.remove();else r.classList.toggle("jetzt",!a&&r.dataset.t.split(" ").indexOf(""+d)>-1||a===1&&d===0&&r.dataset.t==="0")});
  /* Feiertage der naechsten Tage stehen mit Datum dabei, gleiche zusammen in einer Zeile */
  [2,1].forEach(function(b){var T=[],heute=false;for(var n=0;n<11;n++){var x=plus(j,n);if(!x.getDay()||art(x)!==b)continue;if(!n)heute=true;var m=("0"+(x.getMonth()+1)).slice(-2)+".",l=T[T.length-1];if(l&&l.m===m&&l.n===n-1){l.t.push(("0"+x.getDate()).slice(-2)+".");l.n=n}else T.push({m:m,n:n,t:[("0"+x.getDate()).slice(-2)+"."]})}
    if(!T.length)return;var r=document.createElement("div");r.className="fest"+(heute?" jetzt":"");r.innerHTML="<dt></dt><dd></dd>";r.firstChild.textContent=T.map(function(g){return g.t.join("/").replace(/\.\//g,"./")+g.m}).join(" und ");r.lastChild.textContent=b===2?"auf Anfrage":"geschlossen";$(".zeiten").appendChild(r)})}
stand();setInterval(stand,30000);document.addEventListener("visibilitychange",function(){if(!document.hidden)stand()});
})();
