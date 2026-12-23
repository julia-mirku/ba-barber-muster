/* Der Handspiegel in Form einer Deckenwabe: vorne Schnitte aus dem Studio, hinten das Leuchtschild. three.js r160 (MIT) */
(function(){
"use strict";
var ORT=document.currentScript.src.replace(/js\/[^\/]*$/,"");
var box=document.getElementById("spiegel"),cv=document.getElementById("spiegel-c");
if(!box||!cv)return;
var knopf=[].slice.call(document.querySelectorAll("[data-kopf]")),titel=document.getElementById("sp-titel"),zahl=document.getElementById("sp-zahl");
var NAMEN=knopf.map(function(b){return b.textContent.trim()}),N=NAMEN.length;
var ruhig=matchMedia("(prefers-reduced-motion: reduce)").matches;
var gewaehlt=0,PI=Math.PI,TAU=PI*2,W=42*PI/180;
function melde(i){gewaehlt=i;knopf.forEach(function(b,k){b.setAttribute("aria-pressed",k===i?"true":"false")});if(titel)titel.textContent=NAMEN[i];if(zahl)zahl.textContent=(i+1)+" / "+N}
melde(0);
var ersatz=document.getElementById("spiegel-foto");
function ohne3d(){box.classList.add("flach");ersatz.src=ORT+"img/k1.webp";
  function geh(i){melde((i+N)%N);ersatz.src=ORT+"img/k"+(gewaehlt+1)+".webp"}
  verbinde(function(i){geh(i)},function(r){geh(gewaehlt+r)})}
function verbinde(wahl,schritt){
  knopf.forEach(function(b,k){b.addEventListener("click",function(){wahl(k)})});
  document.getElementById("sp-vor").addEventListener("click",function(){schritt(1)});
  document.getElementById("sp-zur").addEventListener("click",function(){schritt(-1)})}
var T=window.THREE,R;
try{if(!T)throw 0;R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:"low-power"})}catch(e){ohne3d();return}
R.setClearColor(0,0);R.toneMapping=T.NoToneMapping;

/* Masse: Kasten = 1 x 1, Scheibe Mitte .36/.36, Radius .33 */
var CX=.38,CY=.375,RAD=.33,D=9,RAND=1.3,H=RAND/RAD;
var S=new T.Scene(),K=new T.PerspectiveCamera(2*Math.atan(H/2/D)*180/PI,1,.1,40);K.position.z=D;
var wurzel=new T.Group();wurzel.position.set((CX-.5)/RAD,(.5-CY)/RAD,0);S.add(wurzel);
var neig=new T.Group();wurzel.add(neig);var achse=new T.Group();achse.rotation.z=-W;neig.add(achse);
var dreh=new T.Group();achse.add(dreh);

/* Umgebung fuers Metall: Studio mit Lichtlinien an der Decke, helles Fenster */
function umgebung(){var c=document.createElement("canvas");c.width=1024;c.height=512;var g=c.getContext("2d");
  g.fillStyle="#5b5e6b";g.fillRect(0,0,1024,512);g.fillStyle="#2c3040";g.fillRect(0,0,1024,190);g.fillStyle="#2b2624";g.fillRect(0,360,1024,152);
  g.strokeStyle="#fff";g.lineWidth=13;for(var y=0;y<3;y++)for(var x=0;x<9;x++){var px=x*130+(y%2)*65,py=24+y*62,r=58;g.beginPath();for(var k=0;k<6;k++)g.lineTo(px+Math.cos(k*PI/3)*r,py+Math.sin(k*PI/3)*r*.55);g.closePath();g.stroke()}
  g.fillStyle="#fff4dd";g.fillRect(600,205,210,110);g.fillStyle="#ffd68a";g.fillRect(120,200,46,130);g.fillStyle="#e9ecf5";g.fillRect(330,215,70,150);
  var t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;var p=new T.PMREMGenerator(R);S.environment=p.fromEquirectangular(t).texture;p.dispose();t.dispose()}
umgebung();
var licht=new T.DirectionalLight(0xffffff,1.5);licht.position.set(-3,5,6);S.add(licht);

var metall=new T.MeshStandardMaterial({color:0xa98f63,metalness:1,roughness:.25,envMapIntensity:1.6});
var korpus=new T.MeshStandardMaterial({color:0xffffff,metalness:0,roughness:.47,envMapIntensity:.62});
/* Wabe mit runden Ecken */
function wabe(R,e,P){var p=P||new T.Path(),k,q=[];for(k=0;k<6;k++)q.push([Math.cos(k*PI/3)*R,Math.sin(k*PI/3)*R]);
  for(k=0;k<6;k++){var v=q[k],a=q[(k+5)%6],b=q[(k+1)%6],f=e/R;p[k?"lineTo":"moveTo"](v[0]+(a[0]-v[0])*f,v[1]+(a[1]-v[1])*f);p.quadraticCurveTo(v[0],v[1],v[0]+(b[0]-v[0])*f,v[1]+(b[1]-v[1])*f)}
  p.closePath();return p}
/* Koerper aus einem Stueck: die Wabe laeuft in den flachen Griff aus */
function umriss(p){var R=1.07,c=Math.cos(PI/3)*R,h=Math.sin(PI/3)*R,e=.2,x=e*.5,y=e*.866;
  p.moveTo(c+x,h-y);p.lineTo(1.0-.09,.155+.145);p.bezierCurveTo(1.0,.15,1.08,.118,1.22,.118);p.bezierCurveTo(1.5,.118,1.75,.172,2.05,.172);p.bezierCurveTo(2.32,.172,2.32,-.172,2.05,-.172);p.bezierCurveTo(1.75,-.172,1.5,-.118,1.22,-.118);p.bezierCurveTo(1.08,-.118,1.0,-.15,.91,-.30);
  p.lineTo(c+x,-h+y);p.quadraticCurveTo(c,-h,c-e,-h);p.lineTo(-c+e,-h);p.quadraticCurveTo(-c,-h,-c-x,-h+y);p.lineTo(-R+x,-y);p.quadraticCurveTo(-R,0,-R+x,y);p.lineTo(-c-x,h-y);p.quadraticCurveTo(-c,h,-c+e,h);p.lineTo(c-e,h);p.quadraticCurveTo(c,h,c+x,h-y);p.closePath();return p}
/* Leder mit Naht: Bild ueber die ganze Form, Naht folgt dem Umriss */
var lc=document.createElement("canvas");lc.width=2048;lc.height=1280;var lt0=new T.CanvasTexture(lc);lt0.colorSpace=T.SRGBColorSpace;lt0.anisotropy=8;
lt0.repeat.set(1/3.68,1/2.3);lt0.offset.set(1.2/3.68,.5);korpus.map=lt0;
function ledere(im){var g=lc.getContext("2d"),f=2048/3.68,k;g.fillStyle="#3b3945";g.fillRect(0,0,2048,1280);
  if(im)for(var y=0;y<1280;y+=360)for(var x=0;x<2048;x+=360)g.drawImage(im,x,y,360,360);
  g.fillStyle="rgba(20,19,30,.28)";g.fillRect(0,0,2048,1280);
  g.setTransform(f,0,0,-f,1.2*f,640);var P=new T.Path();umriss(P);var q=P.getSpacedPoints(420),n=q.length-1,o=[],DR=T.ShapeUtils.area(q)>0?-1:1;
  for(k=0;k<n;k++){var a=q[(k+n-1)%n],b=q[(k+1)%n],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;o.push([q[k].x+dy/l*.036*DR,q[k].y-dx/l*.036*DR])}
  function zug(w,c,d,vx,vy){g.lineWidth=w;g.strokeStyle=c;g.setLineDash(d);g.lineCap="round";g.beginPath();o.forEach(function(p,i){g[i?"lineTo":"moveTo"](p[0]+vx,p[1]+vy)});g.closePath();g.stroke()}
  zug(.026,"rgba(8,8,14,.55)",[],0,0);zug(.0135,"#d8c9a6",[.034,.03],0,.002);g.setTransform(1,0,0,1,0,0);lt0.needsUpdate=true}
var seite=new T.MeshStandardMaterial({color:0x34323d,roughness:.42,envMapIntensity:.8});
var form=umriss(new T.Shape()),loch=new T.Path();loch.absarc(2.07,0,.062,0,TAU,true);form.holes.push(loch);
var kg=new T.ExtrudeGeometry(form,{depth:.07,bevelEnabled:true,bevelThickness:.045,bevelSize:.04,bevelSegments:7,curveSegments:28});kg.translate(0,0,-.035);
dreh.add(new T.Mesh(kg,[korpus,seite]));
[1,-1].forEach(function(z){var o=new T.Mesh(new T.TorusGeometry(.078,.02,14,48),metall);o.position.set(2.07,0,z*.078);dreh.add(o)});
/* Messingrand ums Glas */
var ring=wabe(.951,.16,new T.Shape());ring.holes.push(wabe(.934,.155));
var rg=new T.ExtrudeGeometry(ring,{depth:.002,bevelEnabled:true,bevelThickness:.028,bevelSize:.022,bevelSegments:9,curveSegments:16});rg.translate(0,0,.078);dreh.add(new T.Mesh(rg,metall));

/* Glas: vorne das Foto, bei starker Neigung spiegelt es den Raum */
/* Kommt ein Foto nicht an, wird es noch viermal geholt und bei jedem neuen Klick wieder. Bis dahin zeigt das Glas den Raum */
var tex=[];
/* Safari meldet onload, bevor das Bild entpackt ist, und zeichnet dann nichts. Darum erst decode() abwarten, hoechstens 2,5 s */
function entpackt(i,weiter){var f=0,ok=function(){if(!f){f=1;weiter()}};i.decode?(i.decode().then(ok,ok),setTimeout(ok,2500)):ok()}
function lade(u){var t=new T.Texture(),n=0,uhr=0;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=8;t.da=0;
  function v(){uhr=0;var i=new Image();i.decoding="async";i.onload=function(){entpackt(i,function(){t.image=i;t.needsUpdate=true;t.fertig=1;R.initTexture(t);wach()})};i.onerror=function(){if(n<5)uhr=setTimeout(v,[0,700,2200,6000,15000][n]);else t.aus=1};i.src=u+(n?"?r="+n:"");n++}
  t.nochmal=function(){if(!t.fertig&&(t.aus||uhr)){clearTimeout(uhr);t.aus=0;n=Math.min(n,3);v()}};v();return t}
function hole(i){if(tex[i])tex[i].nochmal();else tex[i]=lade(ORT+"img/k"+(i+1)+".webp");return tex[i]}
addEventListener("online",function(){tex.concat(raum).forEach(function(t){if(t)t.nochmal()})});
var raum=lade(ORT+"img/raum.webp");
var glas=new T.ShaderMaterial({uniforms:{b:{value:null},m:{value:raum},v:{value:new T.Vector2()},t:{value:new T.Vector2()},g:{value:0},w:{value:0},da:{value:0},rd:{value:0}},
 vertexShader:"varying vec2 l;void main(){l=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:["uniform sampler2D b,m;uniform vec2 v,t;uniform float g,w,da,rd;varying vec2 l;",
 "vec2 dr(vec2 a){return vec2(a.x*.7431+a.y*.6691,-a.x*.6691+a.y*.7431);}vec2 zr(vec2 a){return vec2(a.x*.7431-a.y*.6691,a.x*.6691+a.y*.7431);}",
 "vec3 hx(vec2 q){vec2 n0=vec2(.866,.5),n1=vec2(0.,1.),n2=vec2(-.866,.5);float d0=dot(q,n0),d1=dot(q,n1),d2=dot(q,n2),d=abs(d0);vec2 n=n0*sign(d0);if(abs(d1)>d){d=abs(d1);n=n1*sign(d1);}if(abs(d2)>d){d=abs(d2);n=n2*sign(d2);}return vec3(n,d/.797);}",
 "void main(){vec3 h=hx(l);float d=h.z,k=smoothstep(.905,.914,d);vec2 p=dr(l),e=dr(h.xy);vec2 q=p/1.86-e*k*.012;",
 "vec3 lee=mix(vec3(.60,.64,.68)-.16*p.y,texture2D(m,q*.72+vec2(.5,.62)+v*.28,3.).rgb,rd);vec3 c=mix(lee,texture2D(b,q+.5+v,-.7).rgb,da);vec2 o=abs(q+v)-.5;float aw=abs(w),fe=.17*smoothstep(.08,.5,aw);float a=smoothstep(-.012-fe,.012+fe*.2,max(o.x,o.y));vec3 z=texture2D(m,q*.72+vec2(.5,.62)+v*.28,4.5*(1.-smoothstep(.65,1.15,aw))).rgb;z=mix(vec3(.60,.64,.68),z,rd);c=mix(c,z*1.05,a);",
 /* Schliff: jede Facette faengt das Licht anders, beim Drehen wandert es */
 "float r=w*1.7+t.x*.7-t.y*.4;vec2 L=vec2(-.55*cos(r)-.835*sin(r),.835*cos(r)-.55*sin(r));float f=dot(e,L);",
 "c=mix(c,c*(.93+.24*f)+.05,k);c+=k*pow(max(f,0.),7.)*.42;",
 "float ln=smoothstep(.901,.907,d)*(1.-smoothstep(.910,.917,d));c+=ln*(.16+.34*max(f,0.));",
 /* Schatten der Fassung auf dem Glas */
 "float s2=hx(l+zr(vec2(-.034,.046))).z;c*=1.-.42*smoothstep(.945,1.03,s2);c*=1.-.30*smoothstep(.975,1.,d);",
 /* Lichtstreifen */
 "float s=dot(p,vec2(.743,-.669))*.5-g;float str=smoothstep(.05,.0,abs(s))*.17+smoothstep(.012,.002,abs(s-.07))*.15;c+=str*(1.-.4*k)*(1.-c*.55);",
 "gl_FragColor=vec4(c,1.);}"].join("\n")});
var vorn=new T.Mesh(new T.ShapeGeometry(wabe(.925,.15,new T.Shape()),20),glas);vorn.position.z=.084;dreh.add(vorn);

/* Rueckseite: das runde Leuchtschild */
var hinten=new T.Group();hinten.rotation.x=PI;dreh.add(hinten);
var sc=document.createElement("canvas");sc.width=sc.height=1024;var st=new T.CanvasTexture(sc);st.colorSpace=T.SRGBColorSpace;st.anisotropy=8;
var schild=new T.Mesh(new T.CircleGeometry(.76,120),new T.MeshBasicMaterial({map:st}));schild.position.z=.084;schild.rotation.z=W;hinten.add(schild);
function male(a,b){var g=sc.getContext("2d"),r;g.fillStyle="#15161c";g.fillRect(0,0,1024,1024);
  r=g.createRadialGradient(512,512,400,512,512,512);r.addColorStop(0,"rgba(248,206,120,0)");r.addColorStop(.5,"rgba(248,206,120,.16)");r.addColorStop(.72,"rgba(250,214,138,.75)");r.addColorStop(.8,"#fff3cf");r.addColorStop(.9,"#fff3cf");r.addColorStop(1,"#f2c469");g.fillStyle=r;g.fillRect(0,0,1024,1024);
  if(a){var w=430,h=w*a.height/a.width;g.drawImage(a,512-w/2,232,w,h)}
  if(b){var w2=520,h2=w2*b.height/b.width;g.drawImage(b,512-w2/2,692,w2,h2)}
  st.needsUpdate=true}
male();

/* Schatten und warmer Schein auf der Wand */
function wandbild(f,w,h){var c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);var t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
var stex=wandbild(function(g){g.translate(200,200);g.scale(128,128);var P=new T.Path();umriss(P);var q=P.getPoints(18);g.shadowColor="rgba(20,28,40,1)";g.shadowBlur=40;g.shadowOffsetX=2000;g.beginPath();q.forEach(function(o,k){g[k?"lineTo":"moveTo"](o.x-2000/128,o.y)});g.closePath();g.fill()},640,400);
var schatten=new T.Mesh(new T.PlaneGeometry(640/128,400/128),new T.MeshBasicMaterial({map:stex,transparent:true,opacity:.5,depthWrite:false}));
var sg=new T.Group();sg.position.set(.13,-.24,-1);sg.add(schatten);schatten.position.x=(320-200)/128;var sr=new T.Group();sr.rotation.z=-W;sr.add(sg);wurzel.add(sr);
sg.position.set(.13*Math.cos(W)+.24*Math.sin(W),.13*Math.sin(W)-.24*Math.cos(W),-1);
/* Der Schein wird direkt gerechnet: Aus einer 2D-Flaeche kippt in WebKit beim Hochladen das Rot (256 wird 0), das gab gruene Koerner */
var htex=(function(){var n=512,d=new Uint8Array(n*n*4),P=[[0,255,208,112,1],[.4,255,216,135,.5],[.7,255,222,150,.1],[1,255,222,150,0]];
  for(var y=0;y<n;y++)for(var x=0;x<n;x++){var u=x+.5-256,v=y+.5-256,t=Math.max(0,Math.min(1,(Math.sqrt(u*u+v*v)-120)/136)),k=t<.4?0:t<.7?1:2,A=P[k],B=P[k+1],f=(t-A[0])/(B[0]-A[0]),i=(y*n+x)*4;
    for(var q=0;q<4;q++)d[i+q]=Math.round((A[q+1]+(B[q+1]-A[q+1])*f)*(q===3?255:1))}
  var t2=new T.DataTexture(d,n,n);t2.colorSpace=T.SRGBColorSpace;t2.magFilter=T.LinearFilter;t2.minFilter=T.LinearMipmapLinearFilter;t2.generateMipmaps=true;t2.needsUpdate=true;return t2})();
var schein=new T.Mesh(new T.PlaneGeometry(3.5,3.5),new T.MeshBasicMaterial({map:htex,transparent:true,depthWrite:false,opacity:0}));schein.position.z=-.9;wurzel.add(schein);

/* Zustand */
var a=ruhig?0:-PI+.001,ziel=a,zug=false,fahrt=null,runde=0,bild=0,naechst=null,mx=0,my=0,nx=0,ny=0,tempo=0,sicht=true,lauft=0,letzt=0;
glas.uniforms.b.value=hole(0);
function zeichne(){
  var r=Math.round(a/TAU);
  if(r!==runde){bild=naechst!==null?naechst:((bild+(r>runde?1:-1))%N+N)%N;naechst=null;runde=r;glas.uniforms.b.value=hole(bild);if(bild!==gewaehlt)melde(bild)}
  var w=a-runde*TAU,c=Math.cos(a);
  var bt=glas.uniforms.b.value;if(bt.fertig&&bt.da<1){bt.da=ruhig||!box.classList.contains("da")?1:Math.min(1,bt.da+.07);if(bt.da<1)wach()}glas.uniforms.da.value=bt.fertig?bt.da:0;glas.uniforms.rd.value=raum.fertig?1:0;
  dreh.rotation.x=a;neig.rotation.y=nx*.17;neig.rotation.x=-ny*.13;
  /* Spiegelbild wandert wie im echten Glas gegen die Drehung */
  var q=w*.2+w*w*w*1.05;
  glas.uniforms.v.value.set(q*Math.sin(W)+nx*.03,q*Math.cos(W)+ny*.03);
  glas.uniforms.w.value=w;glas.uniforms.t.value.set(nx,ny);glas.uniforms.g.value=-.335+w*.85+nx*.17-ny*.06;
  sg.scale.y=.16+.84*Math.abs(c);
  schein.material.opacity=Math.max(0,-c)*.95;schein.scale.y=1;
  R.render(S,K)}
var stufe=0,gesetzt=0,langsam=0,folge=false,fein=0;
function rechne(n){gesetzt=n;R.setPixelRatio(Math.min(2.5,Math.max(2,window.devicePixelRatio||1))*[1,.55,.36][n]);var b=Math.round(box.clientWidth*RAND);R.setSize(b,b,false)}
function weich(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function takt(t){lauft=0;var roh=t-letzt;if(folge&&roh<1500){if(roh<=45)langsam=0;else if(++langsam>2&&stufe<2){stufe++;langsam=0}}var dt=Math.min(.05,(t-letzt)/1000||.016);letzt=t;var mehr=false;
  if(fahrt){var p=Math.min(1,(t-fahrt.t)/fahrt.d);if(p<0)p=0;a=fahrt.v+(fahrt.z-fahrt.v)*fahrt.f(p);if(p>=1)fahrt=null;else mehr=true}
  var k=1-Math.exp(-dt*7);nx+=(mx-nx)*k;ny+=(my-ny)*k;if(Math.abs(mx-nx)+Math.abs(my-ny)>.002)mehr=true;else{nx=mx;ny=my}
  folge=!!fahrt;if(stufe&&stufe!==gesetzt&&(mehr||zug))rechne(stufe);
  if(sicht)zeichne();if(mehr&&sicht)wach();
  if(gesetzt&&!mehr&&!zug){clearTimeout(fein);fein=setTimeout(function(){if(gesetzt&&!zug&&!fahrt&&!lauft){rechne(0);zeichne()}},160)}}
function wach(){if(!lauft&&sicht){lauft=1;requestAnimationFrame(takt)}}
function fahre(z,d,f){if(ruhig){a=z;fahrt=null;wach();return}fahrt={v:a,z:z,d:d,t:performance.now(),f:f||weich};letzt=performance.now();wach()}
function wahl(i){if(i===gewaehlt&&!fahrt){return}
  hole(i);if(i===bild&&fahrt){naechst=null;fahre(runde*TAU,900);melde(i);return}
  var vorw=((i-bild+N)%N)<=N/2;melde(i);naechst=i;
  if(ruhig){bild=i;naechst=null;glas.uniforms.b.value=hole(i);wach();return}
  fahre((runde+(vorw?1:-1))*TAU,1500)}
function schritt(r){var i=((gewaehlt+r)%N+N)%N;melde(i);hole(i);
  if(ruhig){bild=i;glas.uniforms.b.value=hole(i);wach();return}
  naechst=i;fahre((runde+r)*TAU,1500)}
verbinde(wahl,schritt);

/* Maus: Glas neigt sich leicht. Ziehen: Spiegel dreht um den Griff */
var lx=0,ly=0,lt=0,a0=0,r0=0;
box.addEventListener("pointermove",function(e){
  if(zug){var dx=e.clientX-lx,dy=e.clientY-ly,rp=RAD*box.clientWidth,da=-(dx*.9-dy*(e.pointerType==="touch"?0:.743))/rp;lx=e.clientX;ly=e.clientY;a+=da;var n=performance.now(),z=Math.max(1,n-lt);lt=n;tempo=tempo*.6+da/z*.4;wach();return}
  if(e.pointerType==="mouse"&&!ruhig){var b=box.getBoundingClientRect();mx=Math.max(-1,Math.min(1,((e.clientX-b.left)/b.width-CX)/.4));my=Math.max(-1,Math.min(1,-((e.clientY-b.top)/b.height-CY)/.4));wach()}});
box.addEventListener("pointerleave",function(){if(!zug){mx=my=0;wach()}});
cv.addEventListener("pointerdown",function(e){if(e.button)return;zug=true;naechst=null;fahrt=null;a0=a;r0=Math.round(a/TAU);lx=e.clientX;ly=e.clientY;lt=performance.now();tempo=0;try{cv.setPointerCapture(e.pointerId)}catch(x){}box.classList.add("zieht");hole((bild+1)%N);hole((bild+N-1)%N)});
function los(){if(!zug)return;zug=false;box.classList.remove("zieht");if(performance.now()-lt>90)tempo=0;
  var w=a-a0+Math.max(-4.2,Math.min(4.2,tempo*330)),z=(Math.abs(w)<.55?r0:r0+(w>0?1:-1)*Math.max(1,Math.round(Math.abs(w)/TAU)))*TAU;fahre(z,Math.max(520,Math.min(1500,Math.abs(z-a)*420)),function(t){return 1-Math.pow(1-t,3)})}
cv.addEventListener("pointerup",los);cv.addEventListener("pointercancel",los);cv.addEventListener("lostpointercapture",los);
cv.addEventListener("webglcontextlost",function(e){e.preventDefault()});cv.addEventListener("webglcontextrestored",function(){umgebung();wach()});

function mass(){rechne(gesetzt);wach()}
new ResizeObserver(mass).observe(box);
new IntersectionObserver(function(e){sicht=e[0].isIntersecting;if(sicht){letzt=performance.now();wach()}}).observe(box);
function img(u,n){return new Promise(function(f){var i=new Image();i.onload=function(){entpackt(i,function(){f(i)})};i.onerror=function(){if(n>1)f(null);else setTimeout(function(){img(u,(n||0)+1).then(f)},n?1500:500)};i.src=u+(n?"?r="+n:"")})}
Promise.all([img(ORT+"img/ba_silber.png"),img(ORT+"img/studio_silber.png"),img(ORT+"img/leder.webp"),new Promise(function(f){(function w(n){tex[0].fertig||n>60?f():setTimeout(w,50,n+1)})(0)})]).then(function(x){
  male(x[0],x[1]);ledere(x[2]);mass();zeichne();box.classList.add("da");
  if(!ruhig&&!/halt/.test(location.hash))setTimeout(function(){if(!zug&&!fahrt&&runde===0&&a<-3)fahre(0,1900)},650);
  setTimeout(function(){for(var i=1;i<N;i++)hole(i)},2600)});
window.__spiegel={bild:function(w){a=w;zeichne();return cv.toDataURL("image/webp",.92)},stand:function(){return {a:a,bild:bild,fahrt:!!fahrt}}};
})();
