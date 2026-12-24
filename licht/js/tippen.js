/* tippen_v4: Listen und Bilder zucken beim Scrollen nicht mehr. Die Wirkung beginnt erst, wenn der Finger 0,16 s ruht oder ohne Bewegung losgelassen wurde. (wie v3 und v2, dazu: nach dem Tippen bleibt :hover nicht kleben, auch beim Samsung mit S Pen): Auf dem Handy wirkt eine Berührung wie das Überfahren mit der Maus. Scrollen löst nichts aus. */
/* keinblau: mehrfach geklickt wird nichts blau markiert, auch das Foto nicht. Gilt auch am Computer, darum vor der Abfrage auf Touch (Jack 24.12) */
(function(){
  if(document.getElementById('keinblau'))return;
  var t=document.createElement('style');t.id='keinblau';t.textContent='img,svg,canvas,button,figure{-webkit-user-select:none;user-select:none}';document.head.appendChild(t);
  document.addEventListener('mousedown',function(e){if(e.detail>1&&!(e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]')))e.preventDefault()});
})();
(function(){
  if(!(navigator.maxTouchPoints>0||'ontouchstart' in window))return; /* auch Samsung mit S Pen und Tablets */
  var K='jr-beruehrt',F='jr-finger',H=document.documentElement,MIN=450,WEG=8,css='',alt=null,zeit=0,x0=0,y0=0,ab=null,warte=null,ziel=null,rollt=0,sy=0,WARTEN=160;
  function regeln(liste){
    for(var i=0;i<liste.length;i++){var r=liste[i];
      if(r.selectorText){
        if(r.selectorText.indexOf(':hover')<0||!r.style||!r.style.cssText)continue;
        var s=r.selectorText.split(/,(?![^(]*\))/).filter(function(t){return t.indexOf(':hover')>=0}).map(function(t){return t.replace(/:hover/g,'.'+K)}).join(',');
        css+=s+'{'+r.style.cssText+'}\n';
        if(r.selectorText.indexOf(F)<0)try{r.selectorText=r.selectorText.replace(/:hover/g,':hover:where(html:not(.'+F+') *)')}catch(e){} /* gilt nur, solange kein Finger im Spiel ist */
      }else if(r.cssRules){
        var m=r.media&&r.media.mediaText;
        if(m&&/hover|pointer/.test(m)){ /* Maus-Block: nur die Breite weiter beachten */
          var b=(m.match(/\((?:min|max)-(?:width|height)[^)]*\)|\((?:width|height)\s*[<>][^)]*\)/g)||[]).join(' and ');
          if(b&&!matchMedia(b).matches)continue; if(/prefers-reduced-motion:\s*reduce/.test(m))continue;
          regeln(r.cssRules);
        }else if(m){var v=css;css='';regeln(r.cssRules);css=v+(css?'@media '+m+'{'+css+'}\n':'')}
        else regeln(r.cssRules);
      }
    }
  }
  function bauen(){css='';[].forEach.call(document.styleSheets,function(s){try{regeln(s.cssRules)}catch(e){}});
    var t=document.createElement('style');t.textContent=css;document.head.appendChild(t)}
  function weg(){clearTimeout(ab);clearTimeout(warte);ziel=null;if(alt){alt.forEach(function(e){e.classList.remove(K)});alt=null}}
  function an(e){if(e.touches.length>1)return weg();
    weg();H.classList.add(F);if(Date.now()-rollt<90)return;sy=scrollY; /* der Finger hält eine noch rollende Seite an: nichts zeigen (24.12.) */var p=e.touches[0];x0=p.clientX;y0=p.clientY;zeit=Date.now();ziel=e.target;warte=setTimeout(zeigen,WARTEN)}
  function zeigen(){clearTimeout(warte);if(alt||!ziel)return;if(Math.abs(scrollY-sy)>2){ziel=null;return}for(var q=ziel;q&&q.nodeType===1&&q!==document.body;q=q.parentElement)if(q.scrollWidth>q.clientWidth+8&&/^(x|both|inline)/.test(getComputedStyle(q).scrollSnapType)){ziel=null;return} /* Karten in einer Leiste mit scroll-snap bekommen nichts, sonst springt sie zurueck (Holly 23.12) */zeit=Date.now();alt=[];
    for(var n=ziel;n&&n.nodeType===1&&n!==document.body;n=n.parentElement){n.classList.add(K);alt.push(n)}}
  function los(){zeigen();if(!alt)return;clearTimeout(ab);ab=setTimeout(weg,Math.max(120,MIN-(Date.now()-zeit)))}
  function start(){bauen();var o={passive:true,capture:true};
    addEventListener('touchstart',an,o);
    addEventListener('touchmove',function(e){var p=e.touches[0];if((alt||ziel)&&Math.abs(p.clientX-x0)+Math.abs(p.clientY-y0)>WEG)weg()},o);
    addEventListener('scroll',function(e){if(e.target!==document)return;rollt=Date.now();if(ziel&&!alt&&Math.abs(scrollY-sy)>2){clearTimeout(warte);ziel=null}},o);
    addEventListener('touchend',los,o);addEventListener('touchcancel',weg,o);
    addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){if(Date.now()-zeit>1200)H.classList.remove(F);return}
      if(ziel&&!alt&&Math.max(Math.abs(e.clientX-x0),Math.abs(e.clientY-y0))>3)clearTimeout(warte)},o)} /* sehr langsames Blättern: Chrome schickt die ersten 15 Punkte kein touchmove, pointermove schon. ziel bleibt, damit kurzes Tippen antwortet (BA Barber 24.12) */ /* echte Maus: wieder wie am Computer */
  if(document.readyState==='complete')start();else addEventListener('load',start);
})();
