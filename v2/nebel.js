/* Beschlagener Spiegel. Eigener Code (WebGL 1, ohne Bibliothek), 23.12.2026, Fassung 2.
   Zwei kleine Zahlenfelder steuern alles (keine Kopie aus 2D-Flaechen, sonst raeumt WebKit staendig Speicher auf): M = wo das Glas frei gewischt ist, D = laufende Tropfen.
   Gerechnet wird nur, solange sich etwas bewegt und der Spiegel zu sehen ist. */
(function(){
"use strict";
var VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}';
var FS=[
'precision highp float;varying vec2 v;',
'uniform sampler2D F,B,P,M,D,T;uniform vec2 G,S,O;uniform float U,N,E,K,L;',
'vec3 foto(vec2 q){return texture2D(F,clamp(O+q*S,.002,.998)).rgb;}',
'vec3 blur(vec2 q){return texture2D(B,clamp(O+q*S,.01,.99)).rgb;}',
'void main(){',
' vec2 px=v*G;',
' vec4 t=texture2D(T,v);float letter=t.r;',
/* wo kleine Schrift steht, haengen keine Perlen */
' vec3 b=mix(texture2D(P,px/K).rgb,vec3(.502,.502,0.),min(1.,t.g*1.1));vec2 n=b.rg*2.-1.;float h=b.b;',
' float m=texture2D(M,v).r*(1.-U)*(1.-t.g);',
' float fade=E>0.?smoothstep(0.,E,G.y-px.y):1.;',
' m*=smoothstep(.25,1.,fade);',
' vec2 ra=min(v,1.-v)*G;m*=mix(1.,smoothstep(0.,min(150.,G.x*.12),min(v.x*4.,1.-v.x)*G.x+7.*sin(px.y*.017)-4.),E>0.?1.:0.);',
/* Rand der Wischspur loest sich in Perlen auf */
' float c=smoothstep(.16,.80,m+(.4-h)*.20*step(.02,m));',
/* hinter der grossen Schrift wird das Glas nur halb frei: die Buchstaben bleiben immer ganz dunkel */
' c*=1.-.66*t.b;',
' float see=mix(c,1.,letter);',
' float rim=c*(1.-c)*4.;',
/* Nebel: weiches Bild dahinter, Licht darin */
' vec3 w=blur(v);float lw=dot(w,vec3(.3,.55,.15));',
' vec3 fog=mix(vec3(.555,.625,.685),vec3(.905,.94,.955),smoothstep(.18,.92,lw));',
' fog=mix(fog,vec3(lw)*.5+w*.55+.15,.18);',
' float vx=abs(v.x*2.-1.);fog*=1.-.13*vx*vx*vx*N;',
' fog=mix(vec3(.89,.92,.935),fog,E>0.?1.:.5);',
' float li=clamp(n.y*.8+n.x*.3,-1.,1.);',
' fog+=li*(li>0.?.22:.16)*smoothstep(.02,.5,h);',
/* L = schwaches Geraet in Bewegung: nur die Lichtbrechung in den Perlen faellt weg */
' if(L<.5){vec3 lens=foto(v-n*vec2(.17,.30));fog=mix(fog,mix(lens,blur(v-n*vec2(.17,.30)),.45)*.85+.10,smoothstep(.25,.95,h)*.62);}',
' float sp=smoothstep(.55,.9,-n.y*.75-n.x*.62)*smoothstep(.25,.6,h);fog+=sp*.5;',
' vec3 s=foto(v);',
/* einzelne Perlen bleiben auf dem freien Glas stehen */
/* auf Haut nie: dort saehen sie wie Muttermale aus. Haut ist im weichen Bild die einzige warme Farbe */
' float haut=smoothstep(-.02,.045,w.r-w.b);',
' float keep=smoothstep(.80,.95,h)*N*(1.-haut);',
' s=mix(s,foto(v-n*vec2(.05,.07))*1.05+max(li,0.)*.25,keep*.75);',
' s*=1.-.16*rim;',
' vec3 schrift=mix(s*.42,vec3(.05,.075,.14),.5);',
' float ku=texture2D(T,v-vec2(1.2,1.6)/G).r-texture2D(T,v+vec2(1.2,1.6)/G).r;schrift+=max(-ku,0.)*.02;',
' vec3 klar=mix(s,schrift,letter);',
' vec3 col=mix(fog,klar,see);',
' col+=(max(ku,0.)*.20-max(-ku,0.)*.10)*(1.-c)*(1.-letter);',
' vec4 d=texture2D(D,v);',
' if(d.a>.02){vec2 k=(d.rg/d.a)*2.-1.;float a=smoothstep(.35,.7,d.a)*(1.-haut);',
'  vec3 r=blur(v-k*vec2(.16,.24))*.92;float hl=smoothstep(.45,.95,-k.x*.6-k.y*.75);',
'  r+=hl*.5+smoothstep(.2,.9,k.y)*.22;r*=1.-.5*smoothstep(.55,1.,length(k))*smoothstep(.3,-.6,k.y);col=mix(col,r,a*(1.-t.g));}',
' col=clamp(col,0.,1.);gl_FragColor=vec4(col*fade,fade);}'].join('\n');
var ruhig=matchMedia('(prefers-reduced-motion:reduce)');
function flaeche(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
/* ein Bild, das nicht ankommt, wird noch dreimal geholt */
function bild(u,z){return new Promise(function(ok,no){var i=new Image;i.decoding='async';i.onload=function(){(i.decode?i.decode():Promise.resolve()).then(function(){ok(i)},function(){ok(i)})};i.onerror=function(){var n=(z||0)+1;if(n>3)return no(Error('Bild fehlt '+u));setTimeout(function(){bild(u,n).then(ok,no)},[0,600,2200,6000][n])};i.src=u+(z?'?r='+z:'')})}
/* weiche Kurve durch die Punkte (Catmull-Rom) */
function kurve(p){if(p.weich)return p.weich;var o=[],n=p.length;for(var i=0;i<n-1;i++){var a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(n-1,i+2)];for(var j=0;j<10;j++){var t=j/10,u=t*t,w=u*t;o.push([0,1].map(function(q){return .5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*u+(3*b[q]-a[q]-3*c[q]+d[q])*w)}))}}o.push(p[n-1]);p.weich=o;return o}
/* weicher Pinsel, nachgeschlagen ueber den quadrierten Abstand */
var PINSEL=(function(){var t=new Float32Array(257);for(var i=0;i<256;i++){var d=Math.sqrt(i/256);t[i]=d<.62?1-d/.62*.15:.85*(1-(d-.62)/.38)}return t})();
/* Tuch: Mitte wischt satt, die Raender nur in Streifen (Lage quer, Breite, Kraft) */
var FASER=[[-1.02,.10,.16],[-.90,.13,.34],[-.74,.20,.30],[-.52,.34,.85],[-.05,.62,1],[.42,.40,.95],[.70,.22,.36],[.84,.12,.42],[.99,.12,.15],[1.12,.07,.12]];
function Spiegel(cv,opt){
  var z=this;z.cv=cv;z.o=opt;z.tropfen=[];z.U=opt.zu?1:0;z.uz=z.U;z.sicht=true;z.zuletzt=0;z.weg=0;z.linie=null;
  var gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
  if(!gl)return;z.gl=gl;
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o}
  function bau(){var p=z.p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  var a=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  z.u={};['F','B','P','M','D','T','G','S','O','U','N','E','K','L'].forEach(function(n){z.u[n]=gl.getUniformLocation(p,n)});
  z.t={};['F','B','P','M','D','T'].forEach(function(n,i){var t=z.t[n]=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
    var r=n==='P'?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,r);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,r);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.uniform1i(z.u[n],i)});gl.pixelStorei(gl.UNPACK_ALIGNMENT,1)}
  z.q0={};bau();
  z.T=flaeche(8,8);z.basis=null;
  cv.addEventListener('webglcontextlost',function(e){e.preventDefault();z.tot=1;if(opt.verloren)opt.verloren()});
  cv.addEventListener('webglcontextrestored',function(){z.tot=0;bau();if(!z.W||!z.bw)return;gl.viewport(0,0,cv.width,cv.height);z.felder();['F','B','P'].forEach(function(n){if(z.q0[n])z.lade(n,z.q0[n])});z.deck();z.male();if(opt.wieder)opt.wieder();z.los()});
  if('IntersectionObserver'in window)new IntersectionObserver(function(e){z.sicht=e[0].isIntersecting;if(z.sicht)z.los()},{rootMargin:'60px'}).observe(cv);
}
Spiegel.prototype={
  lade:function(n,q){this.q0[n]=q;var g=this.gl;g.activeTexture(g.TEXTURE0+'FBPMDT'.indexOf(n));g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,q)},
  foto:function(f,b,fx,fy){this.bw=f.naturalWidth;this.bh=f.naturalHeight;this.fx=fx==null?.5:fx;this.fy=fy==null?.5:fy;this.lade('F',f);this.lade('B',b);
    var c=flaeche(this.hw=80,this.hh=Math.max(1,Math.round(80*b.naturalHeight/b.naturalWidth))),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0,this.hw,this.hh);this.hd=x.getImageData(0,0,this.hw,this.hh).data;this.deck()},
  /* Haut im Foto an dieser Stelle (CSS-Pixel)? */
  haut:function(x,y){if(!this.hd||!this.dk)return false;var k=this.dk,i=Math.max(0,Math.min(this.hw-1,Math.floor((k[2]+x/this.W*k[0])*this.hw))),j=Math.max(0,Math.min(this.hh-1,Math.floor((k[3]+y/this.H*k[1])*this.hh))),q=(j*this.hw+i)*4;return this.hd[q]-this.hd[q+2]>-4},
  deck:function(){if(!this.bw||!this.W)return;var g=this.gl,r=(this.W/this.H)/(this.bw/this.bh),sx=Math.min(1,r),sy=Math.min(1,1/r);this.dk=[sx,sy,(1-sx)*this.fx,(1-sy)*this.fy];g.uniform2f(this.u.S,sx,sy);g.uniform2f(this.u.O,(1-sx)*this.fx,(1-sy)*this.fy)},
  mass:function(){var w=this.cv.clientWidth,h=this.cv.clientHeight;if(!w||(w===this.W&&h===this.H))return false;
    var alt=this.W;this.W=w;this.H=h;var d=Math.min(window.devicePixelRatio||1,w>1100?1.25:1.75);this.d=d;this.leicht=0;this.zahl=0;this.traege=0;
    this.cv.width=Math.round(w*d);this.cv.height=Math.round(h*d);this.gl.viewport(0,0,this.cv.width,this.cv.height);
    this.k=w>700?.4:.6;this.mw=Math.ceil(w*this.k);this.mh=Math.ceil(h*this.k);this.m=new Float32Array(this.mw*this.mh);this.mb=new Uint8Array(this.mw*this.mh);this.my0=0;this.my1=this.mh;
    this.q=.6;this.dw=Math.ceil(w*this.q);this.dh=Math.ceil(h*this.q);this.db=new Uint8Array(this.dw*this.dh*4);this.dy0=this.dh;this.dy1=0;this.T.width=this.cv.width;this.T.height=this.cv.height;
    var R={willReadFrequently:true};this.tx=this.T.getContext('2d',R);
    this.basis=null;this.form=null;this.tropfen=[];
    this.felder();this.deck();return true},
  felder:function(){var g=this.gl,w=this.W,h=this.H;this.my0=0;this.my1=this.mh;g.uniform2f(this.u.G,w,h);g.uniform1f(this.u.N,1);g.uniform1f(this.u.E,this.o.auslauf||0);g.uniform1f(this.u.K,w>700?1024:760);
    this.feld('M',this.mw,this.mh,g.LUMINANCE,this.mb);this.feld('D',this.dw,this.dh,g.RGBA,this.db);this.lade('T',this.T)},
  feld:function(n,w,h,f,b){var g=this.gl;g.activeTexture(g.TEXTURE0+'FBPMDT'.indexOf(n));g.texImage2D(g.TEXTURE_2D,0,f,w,h,0,f,g.UNSIGNED_BYTE,b)},
  leer:function(){this.m.fill(0);this.my0=0;this.my1=this.mh},
  /* Schrift und Schutzfelder: f(ctx) zeichnet in CSS-Pixeln, Rot = Schrift, Gruen = hier bleibt der Nebel stehen */
  schrift:function(f){var x=this.tx,d=this.d;x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.fillStyle='#000';x.fillRect(0,0,this.T.width,this.T.height);x.setTransform(d,0,0,d,0,0);x.globalCompositeOperation='lighter';f(x,d);this.lade('T',this.T)},
  strich:function(x0,y0,x1,y1,r,st){var k=this.k,dx=x1-x0,dy=y1-y0,l=Math.sqrt(dx*dx+dy*dy),F=FASER;
    if(l<.01){dx=1;dy=0;l=1}var qx=-dy/l,qy=dx/l;
    for(var j=0;j<F.length;j++){var f=F[j],s=Math.max(1.8,r*k*f[1]),o=r*k*f[0],m=Math.max(1,Math.ceil(l*k/Math.max(1,s*.28))),a=1-Math.pow(1-st*f[2],.55);
      for(var i=1;i<=m;i++)this.stempel((x0+dx*i/m)*k+qx*o,(y0+dy*i/m)*k+qy*o,s,a)}},
  stempel:function(x,y,s,a){var M=this.m,w=this.mw,ya=Math.max(0,Math.ceil(y-s-.5)),yb=Math.min(this.mh-1,Math.floor(y+s-.5)),xa=Math.max(0,Math.ceil(x-s-.5)),xb=Math.min(w-1,Math.floor(x+s-.5)),q=256/(s*s);if(ya>yb||xa>xb)return;
    var neu=0,al;if(ya<this.my0)this.my0=ya;if(yb+1>this.my1)this.my1=yb+1;
    for(var j=ya;j<=yb;j++){var v=j+.5-y,z=j*w;for(var i=xa;i<=xb;i++){var u=i+.5-x,d=(u*u+v*v)*q|0;if(d<256){al=M[z+i];neu+=al=(255-al)*a*PINSEL[d];M[z+i]+=al}}}this.frei=(this.frei||0)+neu/255/(this.k*this.k)},
  tropf:function(x,y,r,weit){
    /* Tropfen halten ueber der Haut an und entstehen nie darauf */
    for(var s=0;s<=weit+2*r;s+=6)if(this.haut(x,y+s)||this.haut(x-12,y+s)||this.haut(x+12,y+s)){weit=s-6-2*r;break}if(weit<14)return;
    if(this.tropfen.length<18)this.tropfen.push({x:x,y:y,r:r,v:0,y0:y,ziel:y+weit,ph:Math.random()*6,halt:Math.random()*.35,s:1})},
  wische:function(x,y){var l=this.linie,r=this.o.hand||58;if(!this.weg)this.frei=0;this.zuletzt=performance.now();this.weg=1;
    if(!l){this.strich(x,y,x,y,r,.7);this.linie=[x,y,0];this.los();return}
    var d=Math.hypot(x-l[0],y-l[1]);if(d<2)return;this.strich(l[0],l[1],x,y,r,.75);l[0]=x;l[1]=y;l[2]+=d;
    if(l[2]>150){l[2]=0;if(!this.leicht&&y<this.H-120&&(!this.o.tropfAb||this.o.tropfAb(x,y))&&!ruhig.matches)this.tropf(x+(Math.random()-.5)*r,y+r*.55,3+Math.random()*3.4,50+Math.random()*170)}
    this.los()},
  ende:function(){this.linie=null},
  /* Bahn einer Hand als Punkte (Anteile), t 0..1 */
  bahn:function(p,t0,t1,r){p=kurve(p);var n=p.length-1,s=0,L=[],i;for(i=0;i<n;i++){var q=Math.hypot((p[i+1][0]-p[i][0])*this.W,(p[i+1][1]-p[i][1])*this.H);L.push(q);s+=q}
    var z=this;function o(t){var u=t*s,i=0;while(i<n-1&&u>L[i]){u-=L[i];i++}var e=L[i]?u/L[i]:0;return[(p[i][0]+(p[i+1][0]-p[i][0])*e)*z.W,(p[i][1]+(p[i+1][1]-p[i][1])*e)*z.H]}
    var a=o(t0),st=Math.max(1,Math.ceil((t1-t0)*s/14));for(i=1;i<=st;i++){var b=o(t0+(t1-t0)*i/st);this.strich(a[0],a[1],b[0],b[1],r,.8);a=b}return a},
  /* Form der freien Flaeche mit weichem Rand: f(x,y) in CSS-Pixeln, 0..1. kappe(k) haelt die Hand darin und fuellt sie bis k auf */
  formen:function(f){var F=this.form=new Float32Array(this.m.length),w=this.mw,k=this.k;for(var j=0,i=0;j<this.mh;j++)for(var x=0;x<w;x++,i++)F[i]=255*f((x+.5)/k,(j+.5)/k)},
  kappe:function(k){var M=this.m,F=this.form;if(!F)return;for(var i=0,n=M.length;i<n;i++){var f=F[i];if(M[i]>f)M[i]=f;if(M[i]<f*k)M[i]=f*k}this.my0=0;this.my1=this.mh},
  merke:function(){this.basis=new Float32Array(this.m)},
  schritt:function(dt,jetzt){var an=0,i,z=this;
    if(this.film){an=1;if(this.film(dt)===false)this.film=null}
    if(this.U!==this.uz){an=1;var v=dt/(this.uz?.30:.75);this.U=this.uz?Math.min(1,this.U+v):Math.max(0,this.U-v);if(this.U===1&&this.voll){var f=this.voll;this.voll=null;f()}}
    if(this.tropfen.length){an=1;this.tropfen=this.tropfen.filter(function(t){
      if(t.halt>0){t.halt-=dt;return true}
      if(t.y<t.ziel){t.v=Math.min(260,t.v+dt*(150+190*Math.sin(t.ph+t.y*.045)));t.v=Math.max(14,t.v);var y=t.y,x=t.x;t.y+=t.v*dt;t.x+=Math.sin(t.y*.05+t.ph)*t.v*dt*.09;z.strich(x,y,t.x,t.y,t.r*1.25,.62)}
      else t.s-=dt*.55;
      return t.s>0&&t.y<z.H-40})}
    /* Glas beschlaegt langsam wieder */
    if(this.weg&&this.basis&&!this.film){an=1;if(jetzt-this.zuletzt>4500&&!this.tropfen.length){this.takt=(this.takt||0)+dt;this.dauer=(this.dauer||0)+dt;
        if(this.takt>.09){this.takt=0;this.zurueck(.035)}
        if(this.dauer>11){this.zurueck(1);this.dauer=0;this.weg=0}}else this.dauer=0}
    return an},
  zurueck:function(a){var M=this.m,B=this.basis;for(var i=0,n=M.length;i<n;i++)M[i]+=(B[i]-M[i])*a;this.my0=0;this.my1=this.mh;this.nass=1},
  /* Sehr traege (unter 20 Bilder je Sekunde): nur Nebel und Tropfen werden einfacher, die Flaeche behaelt alle Punkte, Schrift und Foto bleiben scharf. 30 Bilder (Stromsparen am iPhone) zaehlen nicht als traege. Sobald nichts mehr laeuft, kommt das volle Bild zurueck */
  sparen:function(ms){if(this.leicht)return;this.traege=(this.traege||0)*.9+ms*.1;this.zahl=(this.zahl||0)+1;if(this.zahl>25&&this.traege>50)this.leicht=1},
  voll1:function(){if(this.leicht){this.leicht=0;this.male()}this.zahl=0;this.traege=0},
  male:function(){if(this.tot||!this.bw||!this.W)return;var g=this.gl;
    if(this.my1>this.my0){var w=this.mw,a=this.my0*w,e=this.my1*w,M=this.m,b=this.mb;for(var i=a;i<e;i++)b[i]=M[i]+.5;
      g.activeTexture(g.TEXTURE3);g.texSubImage2D(g.TEXTURE_2D,0,0,this.my0,w,this.my1-this.my0,g.LUMINANCE,g.UNSIGNED_BYTE,b.subarray(a,e));this.my0=this.mh;this.my1=0}
    if(this.tropfen.length||this.hatte)this.perlen();
    g.uniform1f(this.u.L,this.leicht?1:0);g.uniform1f(this.u.U,this.U*this.U*(3-2*this.U));g.drawArrays(g.TRIANGLES,0,3)},
  /* laufende Tropfen als kleine Normalenkarte (vormultipliziert) */
  perlen:function(){var g=this.gl,q=this.q,w=this.dw,h=this.dh,b=this.db,o0=this.dy0,o1=this.dy1,n0=h,n1=0;if(o1>o0)b.fill(0,o0*w*4,o1*w*4);
    for(var n=0;n<this.tropfen.length;n++){var t=this.tropfen[n],r=t.r*(.6+.4*t.s)*1.25*q,ry=r*(1+Math.min(.5,t.v/420))*1.1,A=Math.min(1,t.s*1.6),x=t.x*q,y=t.y*q;
      for(var j=Math.max(0,Math.floor(y-ry));j<=Math.min(h-1,Math.ceil(y+ry));j++){var v=(j+.5-y)/ry,p=v<0?1-v*.55:1;if(v<-1||v>1)continue;if(j<n0)n0=j;if(j+1>n1)n1=j+1;
        for(var i=Math.max(0,Math.floor(x-r));i<=Math.min(w-1,Math.ceil(x+r));i++){var u=(i+.5-x)/r,a=Math.max(0,Math.min(1,(1-Math.sqrt(u*u*p*p+v*v))*Math.max(1.6,r)))*A;if(a<=0)continue;
          var k=(j*w+i)*4,z=1-a;b[k]=b[k]*z+Math.max(0,Math.min(1,u*.5+.5))*255*a;b[k+1]=b[k+1]*z+(v*.5+.5)*255*a;b[k+2]=b[k+2]*z+128*a;b[k+3]=b[k+3]*z+255*a}}}
    var a0=Math.min(o0,n0),a1=Math.max(o1,n1);if(a1>a0){g.activeTexture(g.TEXTURE4);g.texSubImage2D(g.TEXTURE_2D,0,0,a0,w,a1-a0,g.RGBA,g.UNSIGNED_BYTE,b.subarray(a0*w*4,a1*w*4))}
    this.dy0=n0;this.dy1=n1;this.hatte=this.tropfen.length},
  los:function(){if(this.lauf||this.tot||!this.gl)return;var z=this,alt=0;this.lauf=1;
    requestAnimationFrame(function f(t){if(!z.sicht||document.hidden){z.lauf=0;return}
      var dt=alt?Math.min(.05,(t-alt)/1000):.016;;var ms=alt?t-alt:0;alt=t;
      /* wartet der Nebel nur, wird nicht gemalt */
      var ruht=z.weg&&!z.film&&!z.tropfen.length&&z.U===z.uz&&t-z.zuletzt>120&&z.gemalt;z.nass=0;
      var an=z.schritt(dt,t);if(!ruht||z.nass||z.tropfen.length){if(ms)z.sparen(Math.min(80,ms));z.male();z.gemalt=1}else z.voll1();
      if(an)requestAnimationFrame(f);else{z.voll1();z.lauf=0}})}
};
window.BASpiegel={neu:function(c,o){try{var s=new Spiegel(c,o);return s.gl?s:null}catch(e){if(window.console)console.warn(e);return null}},bild:bild,ruhig:ruhig};
})();
