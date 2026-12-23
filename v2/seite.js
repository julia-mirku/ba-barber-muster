(function(){
"use strict";
var $=function(s,r){return(r||document).querySelector(s)},alle=function(s,r){return[].slice.call((r||document).querySelectorAll(s))},BA=window.BASpiegel,ruhig=BA.ruhig;
/* ---------- Kopf ---------- */
var kopf=$('.kopf'),me=$('.menue'),nav=$('#menue');
if('IntersectionObserver'in window){var w=document.createElement('i');w.style.cssText='position:absolute;top:0;height:30px;width:1px';$('.spiegel').appendChild(w);new IntersectionObserver(function(e){kopf.classList.toggle('fest',!e[0].isIntersecting||nav.classList.contains('auf'))}).observe(w)}
function menue(a){nav.classList.toggle('auf',a);me.setAttribute('aria-expanded',a);if(a)kopf.classList.add('fest');else if(scrollY<30)kopf.classList.remove('fest')}
me.addEventListener('click',function(){menue(!nav.classList.contains('auf'))});nav.addEventListener('click',function(){menue(false)});
document.addEventListener('pointerdown',function(e){if(nav.classList.contains('auf')&&!kopf.contains(e.target))menue(false)});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('auf')){menue(false);me.focus()}});

/* ---------- Schrift im Beschlag ---------- */
function zeile(x,e,r){var c=getComputedStyle(e),b=e.getBoundingClientRect(),f=parseFloat(c.fontSize);x.font=c.fontWeight+' '+f+'px Urb';if('letterSpacing'in x)x.letterSpacing=c.letterSpacing;x.textBaseline='alphabetic';
  var m=x.measureText('H'),hoehe=(m.fontBoundingBoxAscent||f*.95),tief=(m.fontBoundingBoxDescent||f*.25),y=b.top-r.top+(b.height-hoehe-tief)/2+hoehe;x.fillStyle='#f00';x.fillText(e.textContent,b.left-r.left,y);return[b.left-r.left,y,b.width]}
function schutz(x,e,r,p,d,f){f=f||'#0f0';var b=e.getBoundingClientRect(),W=6000;x.save();x.shadowColor=f;x.shadowBlur=(f==='#00f'?60:30)*d;x.shadowOffsetX=W*d;x.fillStyle=f;for(var i=0;i<2;i++)x.fillRect(b.left-r.left-p-W,b.top-r.top-p,b.width+2*p,b.height+2*p);x.restore()}

/* ---------- Erster Spiegel ---------- */
var held=$('.held'),g1=BA.neu($('#glas'),{tropfAb:function(x,y){return schmal.matches?y>g1.H*.5:x>g1.W*.5},auslauf:110,hand:62,verloren:function(){held.classList.remove('an')},wieder:function(){held.classList.add('an')}});
var schmal=matchMedia('(max-width:559px),(max-width:900px) and (min-height:501px),(min-width:901px) and (max-aspect-ratio:1/1)');
function bahnen(){return schmal.matches?
  [[-.10,.70],[.25,.585],[.65,.56],[1.10,.60],[1.12,.72],[.70,.70],[.30,.74],[-.10,.84],[.10,.88],[.55,.82],[1.10,.84],[.9,.76],[.3,.79]]:
  [[.56,.96],[.57,.62],[.66,.36],[.80,.22],[1.08,.18],[1.10,.36],[.90,.42],[.72,.58],[.66,.92],[.80,.92],[.86,.66],[1.10,.58],[1.10,.86],[.92,.90],[.80,.78],[.80,.58],[.98,.50],[1.10,.50]]}
function radius(){return schmal.matches?g1.H*.088:g1.H*.17}
/* Von selbst wird nur die Frisur frei, mit weichem Rand. Decke, Regal und Wand bleiben beschlagen: das ist zum Wischen da. Masse in Anteilen des Fotos */
function form1(){var s=schmal.matches,k=g1.dk,W=g1.W,H=g1.H,F=s?[.45,.82,.45,.185]:[.785,.74,.178,.375];
  var cx=(F[0]-k[2])/k[0]*W,cy=(F[1]-k[3])/k[1]*H,rx=F[2]/k[0]*W,ry=F[3]/k[1]*H,weich=s?44:Math.max(56,Math.min(96,W*.055)),y1=H-Math.min(84,H*.12),R=held.getBoundingClientRect().left,t=0;
  if(!s)alle('h1 span').forEach(function(e){t=Math.max(t,e.getBoundingClientRect().right-R)});
  function sanft(q){q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)}
  g1.formen(function(x,y){var u=(x-cx)/rx,v=Math.min(0,y-cy)/ry,l=Math.sqrt(u*u+v*v),d=(l-1)*Math.min(rx,ry);return sanft(.5-d/weich)*(s?1:sanft((x-t-6)/60)*sanft(.5-(y-y1)/weich))})}
function grund(){g1.bahn(bahnen(),0,1,radius());form1();g1.kappe(1);g1.merke()}
function passt(){var h=$('h1');h.style.fontSize='';var c=getComputedStyle(held),p=held.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight),b=Math.max.apply(0,alle('h1 span').map(function(e){return e.offsetWidth}));if(b>p+1)h.style.fontSize=Math.floor(parseFloat(getComputedStyle(h).fontSize)*p/b*10)/10+'px'}
function text1(){passt();var r=held.getBoundingClientRect();g1.linien=[];
  g1.schrift(function(x,d){if(!schmal.matches)schutz(x,kopf,r,-14,d);alle('h1 span').forEach(function(e){g1.linien.push(zeile(x,e,r))});schutz(x,$('.fakten'),r,10,d);alle('h1 span').forEach(function(e){schutz(x,e,r,4,d,'#00f')});if(schmal.matches)schutz(x,$('.held .tun'),r,8,d)})}
function start1(){if(!g1)return;
  var n=schmal.matches?'hoch':'breit';
  function paar(n){return Promise.all([BA.bild('img/salon_'+n+'.webp'),BA.bild('img/salon_'+n+'_b.webp')])}
  function foto(q){g1.foto(q[0],q[1],n==='hoch'?.5:1,n==='hoch'?1:.5)}
  Promise.all([paar(n),BA.bild('img/perlen.webp'),document.fonts.load('800 60px Urb')]).then(function(b){
    g1.mass();foto(b[0]);g1.lade('P',b[1]);text1();
    var p=bahnen(),r=radius();
    if(ruhig.matches){grund();g1.male();held.classList.add('an');return}
    form1();g1.male();held.classList.add('an');
    var t=-.15,alt=0;g1.film=function(dt){t+=dt/1.9;if(t<=0)return true;var e=Math.min(1,t);e=e*e*(3-2*e);if(e>alt){g1.bahn(p,alt,e,r);g1.kappe(Math.max(0,(e-.55)/.45));alt=e}
      if(t>=1){g1.merke();(schmal.matches?[[.62,.66],[.46,.64]]:[[.76,.47],[.86,.53]]).forEach(function(q){g1.tropf(q[0]*g1.W,q[1]*g1.H,3+Math.random()*2.500,60+Math.random()*90)});return false}return true};
    g1.los();
    var zeit=0;new ResizeObserver(function(){clearTimeout(zeit);zeit=setTimeout(function(){
      function neu(){held.classList.remove('gewischt');g1.film=null;text1();g1.leer();grund();g1.male()}
      if(g1.mass())neu();
      /* Telefon gedreht: das andere Foto holen, ohne die Seite neu zu laden */
      var a=schmal.matches?'hoch':'breit';if(a!==n){n=a;paar(a).then(function(q){if(a!==n)return;foto(q);neu()}).catch(function(){})}},80)}).observe(held);
  }).catch(function(e){if(window.console)console.warn('Spiegel ohne Nebel',e)})}
function wischbar(el,s,klasse){var r=null;function neu(){r=el.getBoundingClientRect()}
  addEventListener('scroll',function(){r=null},{passive:true});addEventListener('resize',function(){r=null});
  function zieh(e){if(!s.bw||s.film)return;if(!r)neu();s.wische(e.clientX-r.left,e.clientY-r.top);
    /* der Hinweis geht, sobald wirklich Nebel weggewischt ist */
    if(klasse&&s.frei>7000)el.classList.add(klasse)}
  el.addEventListener('pointermove',zieh,{passive:true});el.addEventListener('pointerdown',function(e){s.ende();zieh(e)},{passive:true});
  ['pointerleave','pointerup','pointercancel'].forEach(function(n){el.addEventListener(n,function(){s.ende()})})}
if(g1){wischbar(held,g1,'gewischt');start1()}
else{held.classList.add('ohne');var er=$('.held .ersatz');er.parentNode.querySelector('source').srcset='img/salon_hoch.webp';er.src='img/salon_breit.webp';document.fonts.ready.then(passt)}

/* ---------- Preisspiegel: beschlaegt, zeigt danach das naechste Bild ---------- */
var box=$('#spiegel2'),g2=BA.neu($('canvas',box),{hand:44,zu:1,verloren:function(){box.classList.remove('an')},wieder:function(){box.classList.add('an')}}),B={},wahl=null;
var LAGE={g6:[.5,.55],g4:[.5,.6],g1:[.5,.3],stuhl:[.5,.75],stuhl_spiegel:[.5,.7],s2:[.5,.85],platz:[.5,.5],decke:[.5,.4]};
function hol(n){return B[n]||(B[n]=Promise.all([BA.bild('img/s_'+n+'.webp'),BA.bild('img/s_'+n+'_b.webp')]).catch(function(e){delete B[n];throw e}))}
function preis(b){return(b.dataset.je?'je ':'')+'CHF '+b.dataset.p}
function text2(){var r=box.getBoundingClientRect();g2.schrift(function(x,d){zeile(x,$('#betrag'),r);schutz(x,$('#betrag'),r,2,d,'#0ff')})}
function frei2(){g2.leer();g2.tropfen=[];g2.bahn([[-.05,.10],[1.05,.08],[1.05,.28],[-.05,.32],[-.05,.48],[1.05,.44],[1.05,.60],[.8,.655],[.55,.64],[.3,.67],[.12,.655],[-.05,.69]],0,1,g2.H*.15);g2.merke();g2.weg=0}
/* Knopf: mit Namen, wenn er hineinpasst */
function wort(){var a=$('#wa2'),k=document.createRange();a.textContent=wahl.dataset.n+' per WhatsApp anfragen';k.selectNodeContents(a);if(wahl.dataset.n.length>19||k.getBoundingClientRect().width>a.clientWidth-14)a.textContent='Per WhatsApp anfragen'}
var zeigt=null,dran=0,bereit=null;
function zeig(b){wahl=b;alle('.pz').forEach(function(q){q.setAttribute('aria-pressed',q===b)});
  var t=b.dataset.je?'Grüezi, ich interessiere mich für '+b.dataset.n+'.':'Grüezi, ich möchte gerne einen Termin: '+b.dataset.n+'.';
  $('#wa2').href='https://wa.me/41786796747?text='+encodeURIComponent(t);wort();
  $('.betrag .sr').textContent=b.dataset.n+' ';
  if(!g2||!box.classList.contains('an')){$('#betrag').textContent=preis(b);$('img',box).src='img/s_'+b.dataset.b+'.webp';zeigt=b;if(bereit&&bereit.war)bereit();return}
  /* Das Glas beschlaegt, der neue Preis steht sofort darin. Klar wird es, sobald das Foto da ist; kommt es nicht, bleibt der richtige Preis auf dem beschlagenen Glas */
  var lauf=++dran,p=null,da=0,n=b.dataset.b;zeigt=null;
  function klar(){if(lauf!==dran||!p||!da)return;zeigt=b;g2.foto(p[0],p[1],LAGE[n][0],LAGE[n][1]);text2();frei2();g2.uz=0;if(ruhig.matches){g2.U=0;g2.male()}else g2.los()}
  function um(){if(lauf!==dran)return;da=1;$('#betrag').textContent=preis(b);text2();klar()}
  if(ruhig.matches||!g2.sicht||document.hidden){g2.voll=null;g2.U=g2.uz=1;um();g2.male()}
  else{g2.voll=um;g2.uz=1;if(g2.U===1){g2.voll=null;um()}g2.los()}
  hol(n).then(function(q){p=q;klar()},function(){})}
/* Telefon: ist der Spiegel beim Antippen einer Zeile zu mehr als einem Drittel aus dem Bild, rollt die Seite gerade so weit, dass er ganz zu sehen ist. Die Zeile bleibt im Bild */
var hoch=matchMedia('(max-width:559px),(max-width:699px) and (min-height:501px)');
function her(b){if(!hoch.matches)return;var r=box.getBoundingClientRect(),z=b.getBoundingClientRect(),o=kopf.getBoundingClientRect().bottom+14,u=innerHeight-14,d=0;
  if(Math.max(0,o-r.top)+Math.max(0,r.bottom-u)<r.height/3)return;
  d=r.top<o?Math.max(r.top-o,Math.min(0,z.bottom-u)):Math.min(r.bottom-u,Math.max(0,z.top-o));if(d)scrollBy(0,d)}
alle('.pz').forEach(function(b){b.addEventListener('click',function(){if(b!==wahl||zeigt!==b)zeig(b);her(b)});b.addEventListener('pointerenter',function(){hol(b.dataset.b).catch(function(){})})});
addEventListener('online',function(){if(g2&&zeigt!==wahl)zeig(wahl)});
document.fonts.ready.then(wort);new ResizeObserver(function(){wort()}).observe($('.wand'));
wahl=zeigt=$('.pz');
if(g2){wischbar(box,g2);
  bereit=function(){var w0=wahl;bereit.war=0;Promise.all([hol(w0.dataset.b),BA.bild('img/perlen.webp'),document.fonts.load('800 60px Urb')]).then(function(p){
    var n=w0.dataset.b;g2.mass();g2.lade('P',p[1]);g2.foto(p[0][0],p[0][1],LAGE[n][0],LAGE[n][1]);$('#betrag').textContent=preis(wahl);text2();frei2();
    if(ruhig.matches)g2.U=g2.uz=0;g2.male();box.classList.add('an');if(wahl!==w0)zeig(wahl);
    if(!ruhig.matches)new IntersectionObserver(function(e,o){if(e[0].isIntersecting){o.disconnect();g2.uz=0;g2.los()}},{threshold:.4}).observe(box);
    var z=0;new ResizeObserver(function(){clearTimeout(z);z=setTimeout(function(){if(g2.mass()){text2();frei2();g2.male()}},80)}).observe(box)}).catch(function(e){bereit.war=1;if(window.console)console.warn(e)})};
  new IntersectionObserver(function(e,o){if(e[0].isIntersecting){o.disconnect();bereit()}},{rootMargin:'700px'}).observe(box)}

/* ---------- Bilder werden klar, sobald sie da sind ---------- */
var fo=$('.fotos');if(!ruhig.matches){fo.classList.add('dampf');new IntersectionObserver(function(e,o){if(e[0].isIntersecting){o.disconnect();fo.classList.add('klar')}},{threshold:.3}).observe(fo)}

/* ---------- Reihen: ein Klick, ein Schritt ---------- */
alle('.pfeile').forEach(function(p){var l=$('#'+p.dataset.fuer),a=p.children[0],b=p.children[1],z=0,ziel=null,zt=0;
  function weite(){var k=l.children;return k[1].offsetLeft-k[0].offsetLeft}
  function stand(){z=0;a.disabled=l.scrollLeft<8;b.disabled=l.scrollLeft>l.scrollWidth-l.clientWidth-8}
  function geh(d){var w=weite(),m=l.scrollWidth-l.clientWidth;ziel=Math.max(0,Math.min(Math.ceil(m/w-.02),(ziel===null?Math.round(l.scrollLeft/w):ziel)+d));l.scrollTo({left:ziel*w,behavior:ruhig.matches?'auto':'smooth'});clearTimeout(zt);zt=setTimeout(function(){ziel=null},700)}
  a.addEventListener('click',function(){geh(-1)});b.addEventListener('click',function(){geh(1)});
  l.addEventListener('scroll',function(){if(!z)z=requestAnimationFrame(stand)},{passive:true});
  l.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();geh(1)}else if(e.key==='ArrowLeft'){e.preventDefault();geh(-1)}});
  new ResizeObserver(stand).observe(l);stand()});

/* ---------- Zeiten, Kalender und Uhr von Zuerich ---------- */
function ostern(y){var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,n=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*n+114)/31),t=(h+l-7*n+114)%31+1;return Date.UTC(y,mo-1,t)}
function tag(u){var d=new Date(u),k=d.getUTCDate()+'.'+(d.getUTCMonth()+1),r=(u-ostern(d.getUTCFullYear()))/864e5,w=d.getUTCDay();
  if(w===0)return null;if(k==='25.12'||k==='26.12'||k==='1.1'||k==='2.1')return'anfrage';
  if(k==='1.8'||k==='1.11'||r===-2||r===1||r===39||r===50)return null;
  return w===6?[510,1020]:[540,1140]}
function uhr(n){return('0'+Math.floor(n/60)).slice(-2)+'.'+('0'+n%60).slice(-2)}
var TAGE=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
/* Leuchtziffern wie an der Uhr im Studio */
var SEG=['M7 2H33L28 8H12Z','M36 5V36L30 32V11Z','M36 42V73L30 67V46Z','M7 76H33L28 70H12Z','M4 42V73L10 67V46Z','M4 5V36L10 32V11Z','M8 39L13 35.500H27L32 39L27 42.500H13Z'],
    ZI=['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011'];
function ziffern(h,m){var s=('0'+h).slice(-2)+('0'+m).slice(-2),o='',X=[0,52,130,182];
  for(var i=0;i<4;i++)for(var j=0;j<7;j++)o+='<path transform="translate('+X[i]+' 0)" d="'+SEG[j]+'" fill="'+(ZI[+s[i]][j]==='1'?'#f4f7ff':'#1b2130')+'"/>';
  $('#ziffern').innerHTML=o+'<circle cx="111" cy="27" r="4.500" fill="#f4f7ff"/><circle cx="111" cy="51" r="4.500" fill="#f4f7ff"/>';$('#ziffern').setAttribute('aria-label','Uhrzeit '+uhr(h*60+m))}
function stand(){var t={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Zurich',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(p){t[p.type]=+p.value});
  var u=Date.UTC(t.year,t.month-1,t.day),n=t.hour*60+t.minute,h=tag(u),wt=new Date(u).getUTCDay(),s,auf=0;
  if(h==='anfrage')s='Zeiten auf Anfrage';
  else if(h&&n>=h[0]&&n<h[1]){s='Jetzt geöffnet bis '+uhr(h[1]);auf=1}
  else if(h&&n<h[0])s='Öffnet heute um '+uhr(h[0]);
  else{s='Jetzt geschlossen';for(var i=1;i<9;i++){var q=tag(u+i*864e5);if(!q)continue;var wann=i===1?'morgen':TAGE[new Date(u+i*864e5).getUTCDay()];s=q==='anfrage'?'Geschlossen, '+wann+' Zeiten auf Anfrage':'Öffnet '+wann+' um '+uhr(q[0]);break}}
  var e=$('#stand');$('span',e).textContent=s;e.classList.toggle('offen',!!auf);
  $('#uhrtext span').textContent=s.replace(/ /g,'\u00a0').replace(',\u00a0',', ');$('#uhrtext small').textContent=TAGE[wt]+', '+('0'+t.day).slice(-2)+'.'+('0'+t.month).slice(-2)+'.'+t.year;ziffern(t.hour,t.minute);
  var an=h==='anfrage',fe=!h&&wt,k=t.day+'.'+t.month;
  /* Festtage stehen vom 1.12. bis 2.1. in der Tabelle */
  alle('.zeiten li').forEach(function(l){if(l.dataset.f){var T=l.dataset.f.split(' ').map(function(x){x=x.split('.');return Date.UTC(t.year+(t.month===12&&x[1]==='1'?1:t.month===1&&x[1]==='12'?-1:0),x[1]-1,x[0])}).filter(function(x){return new Date(x).getUTCDay()});l.hidden=!(t.month===12||(t.month===1&&t.day<3))||!T.length||T[T.length-1]<u;
      $('b',l).textContent=T.map(function(x,i){x=new Date(x);return('0'+x.getUTCDate()).slice(-2)+'.'+(i===T.length-1?('0'+(x.getUTCMonth()+1)).slice(-2)+'.':'')}).join(' und ');l.classList.toggle('an',an&&l.dataset.f.split(' ').indexOf(k)>-1)}
    else l.classList.toggle('an',l.className.indexOf('feier')>-1?!!fe:!an&&!fe&&l.dataset.t.split(' ').indexOf(''+wt)>-1)});$('.zeiten .feier span').textContent='geschlossen'}
stand();setInterval(function(){if(!document.hidden)stand()},10000);document.addEventListener('visibilitychange',function(){if(!document.hidden)stand()});

alle('[data-dlg]').forEach(function(b){b.addEventListener('click',function(){$('#'+b.dataset.dlg).showModal()})});
alle('dialog').forEach(function(d){d.addEventListener('click',function(e){var b=d.getBoundingClientRect();if(e.target.closest('[data-zu]')||e.target===d&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))d.close()})});
})();
