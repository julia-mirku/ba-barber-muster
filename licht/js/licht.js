/* BA Barber: das Licht. Wabendecke, Wand, Spiegel, Sterne und Boden werden echt berechnet (WebGL2, eigener Code, keine Bibliothek).
   Ein einziger Rechner zeichnet alle Flaechen der Seite. Jede Wabe ist eine Lampe mit eigener Helligkeit. Gezeichnet wird nur, wenn sich etwas aendert. */
(function(){
"use strict";
var VS="#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
var FS=`precision highp float;precision highp int;
out vec4 o;
uniform vec2 uR;uniform float uD,uO; /* uO: so viele Zeilen liegen unter dem Streifen, der gerade gezeichnet wird */
uniform vec4 uK;   /* cx, yh, f, art (0 Raum, 1 Wabenlampe von vorn, 2 Boden) */
uniform vec4 uG;   /* Decke ueber Kamera, Boden unter Kamera, Rueckwand z, Wabenseite */
uniform vec4 uM;   /* Spiegel: Mitte x,y, halbe Breite, Hoehe (m) */
uniform vec4 uMz;  /* Spiegel z, Bandbreite m, Eckradius m, Licht 0..1 */
uniform vec4 uC;   /* Kamera x,y, Funkeln x,y */
uniform vec4 uB;   /* Leuchtrohr an der Kante zur Wand: Halbbreite x, z vorn, z hinten, an */
uniform vec4 uT;   /* frei, Umgebungslicht, Auslauf unten px, Raumhelligkeit */
uniform vec4 uSe;  /* sechste Wabe: i, j, Fuellung, Kontur */
uniform vec4 uW;   /* Satinglanz der Wand, Auslauf oben px, Maske Halbbreite px, Maske Halbhoehe px */
uniform vec4 uZ;   /* Zeiger auf der Lampenebene x,y (m), Kraft, Versatz des sechsten Sterns */
uniform vec4 uE,uE2; /* freie Werte je Flaeche */
uniform vec4 uQ[4];  /* stille Zonen hinter Text: Mitte x,y, halbe Breite, halbe Hoehe (px) */
uniform vec3 uWd,uWs; /* Wandfarbe der Seite: als Licht und als fertige Bildschirmfarbe */
uniform sampler2D uS,uL,uN;
const float S3=1.7320508;
const vec3 GOLD=vec3(1.,.66,.25),KALT=vec3(.90,.93,1.);
const float WT=.021,HT=.05;
#if ART==1
const float G1=46.,G2=15.,S1=.17,S2=.016,A0=.12,A1=1.15;
#else
const float G1=26.,G2=6.5,S1=.15,S2=.026,A0=1.2,A1=3.2;
#endif
/* ---- Waben, Kante waagrecht wie im Studio ---- */
vec4 wabe(vec2 p){vec2 s=vec2(3.,S3);vec2 na=floor(p/s+.5),a=p-na*s;vec2 nb=floor(p/s),b=p-(nb+.5)*s;
  return dot(a,a)<dot(b,b)?vec4(a,na*s):vec4(b,(nb+.5)*s);}
ivec2 idx(vec2 c){float i=floor(c.x/1.5+.5);float u=mod(i,2.);return ivec2(int(i),int(floor(c.y/S3-.5*u+.5)));}
vec4 lampe(vec2 c){ivec2 k=idx(c)+ivec2(16,8);if(k.x<0||k.y<0||k.x>31||k.y>31)return vec4(0);return texelFetch(uS,k,0);}
vec2 ek(int k){float a=float(k)*1.0471976+.5235988;return vec2(cos(a),sin(a));}
/* Kante zwischen zwei Waben. Die freie Wabe (b um .75) bestimmt ihre sechs Rohre allein: sie bleibt weisses Glas, bis sie angeht */
vec2 kante(vec4 A,vec4 B){if(A.b>.5&&A.b<.9)return A.rg;if(B.b>.5&&B.b<.9)return B.rg;return vec2(max(A.r,B.r),A.r>B.r?A.g:B.g);}
/* naechste Kante: Abstand, Staerke, Waerme (R-Einheiten). RN merkt sich ihre Richtung */
vec2 RN=vec2(0.,1.);
vec3 rohr(vec2 p){vec4 w=wabe(p);vec2 q=w.xy;vec4 A=lampe(w.zw);
  if(A.b>.5){float m=-1.;vec2 n=vec2(0);for(int k=0;k<6;k++){vec2 e=ek(k);float d=dot(q,e);if(d>m){m=d;n=e;}}
    vec4 B=lampe(w.zw+n*S3);B*=step(.5,B.b);RN=n;return vec3(.8660254-m,kante(A,B));}
  float md=9.;vec2 r=vec2(0);for(int k=0;k<6;k++){vec2 e=ek(k);float d=dot(q,e);if(d<.38)continue;vec4 B=lampe(w.zw+e*S3);if(B.b<.5)continue;
    float u=max(0.,abs(dot(q,vec2(-e.y,e.x)))-.5),l=length(vec2(.8660254-d,u));if(l<md){md=l;r=B.rg;RN=e;}}
  return vec3(md,r);}
float rahmen(vec2 p){vec2 c=vec2(0.,(uB.y+uB.z)*.5),h=vec2(uB.x,(uB.z-uB.y)*.5);vec2 d=abs(p-c)-h;return abs(length(max(d,0.))+min(max(d.x,d.y),0.));}
vec2 rahmenN(vec2 p){vec2 d=abs(p-vec2(0.,(uB.y+uB.z)*.5))-vec2(uB.x,(uB.z-uB.y)*.5);return d.x>d.y?vec2(1.,0.):vec2(0.,1.);}
/* Breite eines Bildpunkts quer zu einer Kante: ferne Decke ist in der Tiefe gestaucht, dort ist der Bildpunkt viel laenger als breit */
float breite(vec2 n,vec3 q){float z=q.z*(q.y*n.x+n.y);return q.x*sqrt(n.x*n.x+z*z);}
vec3 ton(vec3 c){c*=1.10;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
vec3 lf(float w){return mix(KALT,GOLD,w);}
/* Licht aller Kanten der eigenen Wabe: Streulicht auf der Flaeche (rgb) und Ueberstrahlung der Kamera (a im selben Zug) */
void schein(vec2 p,out vec3 L,out vec3 blo){float R=uG.w;vec4 w=wabe(p/R);vec2 q=w.xy;vec4 A=lampe(w.zw);float h=.030/R;L=vec3(0);blo=vec3(0);
  if(A.b>.5){for(int k=0;k<6;k++){vec2 n=ek(k),t=vec2(-n.y,n.x);vec4 B=lampe(w.zw+n*S3);B*=step(.5,B.b);
      vec2 kk=kante(A,B);float st=kk.x,wa=kk.y;float d=.8660254-dot(q,n),s=dot(q,t),r2=d*d+h*h,x=.5-s,y=-.5-s;
      float v=h*(x/sqrt(r2+x*x)-y/sqrt(r2+y*y))/r2*.5;L+=lf(wa)*v*st;
      float u=max(0.,abs(s)-.5);float l=sqrt(d*d+u*u)*R;blo+=mix(vec3(1.),vec3(1.,.78,.42),wa)*st*(S1*exp(-l*G1)+S2*exp(-l*G2));}}
  else{for(int k=0;k<18;k++){float a,l;if(k<6){a=float(k)*1.0471976+.5235988;l=S3;}else if(k<12){a=float(k)*1.0471976+.5235988;l=2.*S3;}else{a=float(k)*1.0471976;l=3.;}
      vec2 n=vec2(cos(a),sin(a))*l;vec4 B=lampe(w.zw+n);if(B.b<.5)continue;vec2 m=abs(q-n);m-=2.*min(m.y*.5-m.x*.8660254,0.)*vec2(-.8660254,.5);m-=vec2(clamp(m.x,-.5,.5),.8660254);float d=max(0.,length(m)*sign(m.y));
      float aus=1.-smoothstep(A0,A1,d);float v=h/(d*d+h*h)*.62*aus;L+=lf(B.g)*v*B.r;blo+=mix(vec3(1.),vec3(1.,.78,.42),B.g)*B.r*(S1*.9*exp(-d*R*G1)+S2*1.1*exp(-d*R*G2))*aus;}}
  if(uB.w>0.){float d=rahmen(p),e=d/R,r2=e*e+h*h;L+=KALT*h/r2*uB.w*.55;blo+=vec3(1.)*uB.w*(.15*exp(-d*26.)+.026*exp(-d*6.5));}}
/* ---- Stern mit zehn geschliffenen Flaechen ---- */
void sternform(vec2 q,float ro,out float d,out vec2 m2,out float h,out float g){
  float seg=1.25663706,a=atan(q.x,-q.y),s=floor(a/seg+.5);a-=s*seg;float sg=a<0.?-1.:1.;a=abs(a);float r=length(q);vec2 l=r*vec2(sin(a),cos(a));
  vec2 A=vec2(0.,ro),B=ro*.485*vec2(.58778525,.80901699),e=normalize(B-A),m=vec2(-e.y,e.x);
  d=dot(l-A,m);h=clamp(d/dot(-A,m),0.,1.);float ph=s*seg;vec2 T=vec2(sin(ph),-cos(ph)),U=vec2(cos(ph),sin(ph));m2=m.x*sg*U+m.y*T;
  g=min(l.x,l.y*.58778525-l.x*.80901699);}
vec3 goldstern(vec2 q,float ro,vec2 p,float px,float licht,out float deck,out float schatten){
  float d,h,g;vec2 m;sternform(q,ro,d,m,h,g);deck=1.-smoothstep(-px,px,d);schatten=exp(-max(0.,d)/(ro*.16));
  if(deck<=0.)return vec3(0);
  /* satiniertes Messing: flache Facetten, breites weiches Licht, kein Braun im Schatten */
  float fase=1.-smoothstep(ro*.026,ro*.026+px*1.5,-d);
  vec3 n=normalize(vec3(m*mix(.50,1.5,fase),1.));
  vec3 rn=texture(uN,vec2(p.x*1.3,p.y*9.)).rgb-.5;n=normalize(n+vec3(rn.x*.045,rn.y*.02,0.));
  vec3 V=normalize(vec3(-p*.18,1.));
  vec3 L1=normalize(vec3(uZ.xy-p,.40)),L2=normalize(vec3(-.42,-.72,.78)),L3=normalize(vec3(.70,.55,.60));
  float a1=max(0.,dot(n,L1)),a2=max(0.,dot(n,L2)),a3=max(0.,dot(n,L3));
  float s1=pow(max(0.,dot(n,normalize(L1+V))),16.),s2=pow(max(0.,dot(n,normalize(L2+V))),13.);
  vec3 F=vec3(1.,.625,.190);
  float ring=smoothstep(.10,1.,length(q)/ro);
  vec3 c=F*(.250+.62*a2*a2+.12*a3+uZ.z*.38*a1*a1)*(.90+.26*ring);
  c+=vec3(1.,.78,.40)*(s2*.20+s1*uZ.z*.55);
  float gr=1.-smoothstep(0.,ro*.009+px,g);c+=vec3(1.,.84,.52)*gr*(.055+.10*s2+.22*s1*uZ.z);
  c+=vec3(1.,.82,.48)*fase*(.20+.34*a2+.4*a1*uZ.z);
  return c*licht;}
/* ---- Decke mit Rohren, fertige Bildschirmfarbe. Gemischt wird nach der Tonwertkurve, sonst frisst das helle Rohr seine weiche Kante ---- */
vec3 decke(vec2 p0,vec2 p1,vec3 fu,bool sterne,vec3 dazu){
  float px=fu.x;vec2 nb=vec2(0.,1.),nz=nb;
  float R=uG.w;vec3 L,blo;schein(p1,L,blo);
  vec3 n=texture(uN,p1*1.9).rgb-.5,n2=texture(uN,p1*.31+.37).rgb-.5;
  vec3 alb=vec3(.070,.077,.112)*(1.+n2.g*.30);
  vec3 bas=vec3(.55,.62,.95)*uT.y*.34;
  float ao=1.;vec3 st=vec3(0);float sd=0.;
  if(sterne){vec2 pm=mix(p0,p1,.35);vec4 w=wabe(pm/R);vec4 A=lampe(w.zw);vec2 q=w.xy*R;ivec2 k=idx(w.zw);float ro=R*.50,am=A.a;bool se=k==ivec2(int(uSe.x),int(uSe.y));
    if(se){am=uSe.z;q.y-=uZ.w*R;ro=R*.38;}
    if(am>.004&&A.b>.5){float sch;st=goldstern(q/mix(.82,1.,am),ro,pm,px,mix(.35,1.,clamp(A.r*1.3,0.,1.)),sd,sch);sd*=smoothstep(.0,.35,am);
      float d2,h2_,g2;vec2 m2;sternform((q+vec2(0.,-R*.022))/mix(.82,1.,am),ro,d2,m2,h2_,g2);ao=1.-.72*am*exp(-max(0.,d2)/(R*.085));}
    if(se&&uSe.w>.004){float d2,h2_,g2;vec2 m2;sternform(q,ro,d2,m2,h2_,g2);float a2=abs(d2+R*.010),br=R*.0125;float k1=1.-smoothstep(br-px,br+px,a2);
      vec3 lk=mix(vec3(1.),vec3(1.,.80,.46),uSe.z);blo+=lk*uSe.w*(1.-uSe.z*.6)*(.20*exp(-a2/R*22.)+.05*exp(-a2/R*6.));L+=lf(uSe.z)*uSe.w*(1.-uSe.z*.6)*.9*exp(-a2/R*9.);
      blo+=lk*uSe.w*k1*(1.-uSe.z)*2.6;}}
  float pz=sterne?texture(uN,p1*.95).r-texture(uN,p1*.95+vec2(0.,.0055)).r:0.;
  vec3 c=sterne?uWd*(1.+pz*.42)*mix(.55,1.,ao)+vec3(.064,.066,.076)*L*(1.+n.r*.30)*ao:alb*(L*(1.+n.r*.38)*1.05+bas);
  c*=mix(sterne?.80:.55,1.,smoothstep(.0,.05,max(0.,rohr(p1/R).x*R-WT)));
  /* hk: wie hoch der Blick die Seite des Rohrs trifft, zwischen zwei Schritten genau ausgerechnet, sonst wird die Grenze zwischen Glas und Profil stufig */
  float dm=9.,hk=1.,dv=9.;vec3 b=vec3(9,0,0),z=vec3(9,0,0);
  /* so viele Schritte, dass keiner breiter ist als ein Rohr: sonst zerfallen ferne Rohre unter einer niedrigen Decke in Punkte */
  int N=int(clamp(ceil(length(p1-p0)/(WT*1.15)),8.,28.));
  for(int i=0;i<=N;i++){float t=float(i)/float(N);vec2 p=mix(p0,p1,t);vec3 r=rohr(p/R);float d=r.x*R;float dr=uB.w>0.?rahmen(p):9.;if(dr<d){d=dr;r=vec3(dr/R,uB.w,0.);RN=rahmenN(p);}
    if(i==0){b=vec3(d,r.y,r.z);nb=RN;}if(d<dm){if(dm>WT)hk=i>0&&d<WT?t-(WT-d)/max(1e-5,dv-d)/float(N):t;dm=d;z=vec3(d,r.y,r.z);nz=RN;}dv=d;}
  float wz=breite(nz,fu),wb=breite(nb,fu),cs=1.-smoothstep(WT-wz,WT+wz,dm),cb=1.-smoothstep(WT-wb,WT+wb,b.x);
  vec3 lz=lf(z.z),lb=mix(vec3(1.),vec3(1.,.70,.31),b.z);
  float diff=1.-smoothstep(.42,.62,hk);
  vec3 seite=mix(mix(vec3(.30,.31,.38),vec3(.34,.20,.065),z.z)*(.10+.75*z.y)+.02,lz*(.05+2.3*z.y),diff);
  vec3 aus=vec3(.06,.065,.085);
  if(sterne){float ty=b.x/WT;aus=(mix(uWd*6.4,vec3(.62,.64,.70),.55)+vec3(.075,.070,.058)*min(L,vec3(3.)))*mix(1.10,.66,ty*ty);seite=mix(uWd*3.0*(.75+.25*diff),seite,clamp(z.y*1.4,0.,1.));}
  vec3 bl=blo*(1.-sd*.55)+dazu;
  c=mix(ton(mix(c,st,sd)+bl),ton(seite+bl),cs);
  float kern=1.-smoothstep(WT*.25,WT,b.x);
  return mix(c,ton(lb*(b.y*mix(3.2+kern*2.6,1.75+kern*1.5,b.z))+aus*(1.-min(1.,b.y))+dazu),cb);}
/* ---- Wand: seidiger Anstrich im Licht der Decke ---- */
vec3 licht(vec2 w){vec2 u=vec2(w.x/9.+.5,clamp(w.y,0.,1.));return texture(uL,u).rgb;}
float box(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
vec3 spiegelschein(vec3 P){
  float dz=abs(P.z-uMz.x)+.060;vec2 q=P.xy-uM.xy;float d=max(0.,box(q,uM.zw,uMz.z));return vec3(1.,.84,.62)*uMz.w*.20*dz/(dz*dz+d*d*9.0);}
vec3 wand(vec3 P){
  float H=uG.x+uG.y,y=max(0.,uG.x-P.y);
  vec3 n=texture(uN,P.xy*1.35).rgb-.5,m=texture(uN,P.xy*.21+.11).rgb-.5,f=texture(uN,P.xy*4.1+.4).rgb-.5;
  vec3 alb=vec3(.140,.154,.184);
  vec3 L=licht(vec2(P.x,y/H));float rel=1.+n.r*.20+f.r*.11;
  vec3 c=uWd*(1.+m.g*.07)*mix(1.,rel,.6)*mix(.36,1.,uT.w);
  float rl=uB.w>0.?.024/(.022+y*y*2.4)*uB.w:0.;
  c+=alb*((L*.40*exp(-y*1.1)+KALT*rl)*rel+spiegelschein(P));
  c*=mix(.72,1.,smoothstep(.0,.05,y));
  return c;}
/* ---- Spiegel: schwarzer Rand, Glitzerband mit Licht dahinter, Glas mit dem Foto ---- */
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
vec3 kristall(vec2 q,float s,float px){
  float gr=max(.0092,px*1.7);vec2 g=q/gr,i=floor(g),f=fract(g);float a=9.;vec2 id=vec2(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 k=vec2(x,y),r=k+h2(i+k)*.9-f;float d=dot(r,r);if(d<a){a=d;id=i+k;}}
  vec2 u=h2(id+17.),w=h2(id*1.7+3.);
  float led=1.25-.55*s*s;vec3 t=mix(vec3(1.,.72,.40),vec3(1.,.90,.74),w.y);
  float fl=.62+.62*w.x;float z=fract(u.x+dot(uC.zw,(u-.5)*1.1));float bl=smoothstep(.955,1.,z)+smoothstep(.045,.0,z);
  return t*led*fl*(uMz.w*.92+.012)+vec3(1.,.96,.88)*bl*3.6*(uMz.w+.02);}
/* q relativ zur Mitte in m. rgb = Rahmen, a = Deckung; gd = Anteil Glas, gt = Foto (fertige Bildschirmfarbe) */
vec4 spiegel(vec2 q,float px,bool scharf,out float gd,out vec3 gt){
  float d=box(q,uM.zw,uMz.z);float ca=1.-smoothstep(-px,px,d);gd=0.;gt=vec3(0);if(ca<=0.)return vec4(0);
  float rb=.020,lu=.022,kb=uMz.y;
  float d1=d+rb;float dk=box(q,uM.zw-rb-lu-kb*.5,max(.004,uMz.z-rb-lu-kb*.5));float ab=abs(dk)-kb*.5;
  float band=1.-smoothstep(-px,px,ab);float ob=smoothstep(-uM.w,uM.w,q.y);
  vec3 rand=vec3(.010,.011,.014)+vec3(.30,.32,.38)*(1.-smoothstep(.0,.0045,abs(d+.004)))*(.18+.82*ob)*uT.w+vec3(.10,.11,.13)*(1.-smoothstep(.0,.004,abs(d1-.003)))*uT.w;
  /* Das Foto liegt als normales Bild ueber dem Glas, hier ist nur der dunkle Grund mit dem Schein des Bandes */
  float s=dk/(kb*.5);float innen=max(0.,-dk-kb*.5);
  vec3 ph=vec3(.030,.036,.048)+vec3(1.,.80,.52)*uMz.w*.30*exp(-innen*46.);
  vec3 kr=scharf?kristall(q,s,px):vec3(1.,.84,.60)*(.85*uMz.w+.02);
  float gk=1.-smoothstep(-px,px,d1);
  gt=ph;gd=ca*gk*(1.-band)*(1.-smoothstep(-px,px,dk));
  return vec4(mix(rand,kr,band*gk),ca);}
/* ---- Boden: dunkle Dielen, seidig. Hinten spiegelt sich die Wand darin, nach vorn wird er dunkler ---- */
vec3 boden(vec3 P,vec3 dir,float px){
  float pb=.150;float i=floor(P.x/pb),fx=fract(P.x/pb);float off=h2(vec2(i,3.)).x*2.3;float j=floor((P.z+off)/1.9),fz=fract((P.z+off)/1.9);
  vec2 id=h2(vec2(i,j)+5.);vec2 g=vec2(P.x*2.2+id.x*7.,P.z*.13+id.y*5.);
  vec3 a=texture(uN,g).rgb-.5,b=texture(uN,g*vec2(2.7,1.9)+.3).rgb-.5;
  float korn=a.r*.8+b.r*.45;
  vec3 alb=mix(vec3(.030,.026,.028),vec3(.060,.051,.052),clamp(.45+korn*.7+(id.x-.5)*.45,0.,1.));
  float fuge=min(min(fx,1.-fx)*pb,min(fz,1.-fz)*1.9);float fu=smoothstep(.0,.0035+px,fuge);alb*=mix(.30,1.,fu);
  vec3 c=alb*vec3(.60,.62,.72);
  float co=clamp(-dir.y/length(dir),0.,1.);float fr=.045+.955*pow(1.-co,5.);
  float gl=clamp(.86+korn*.8,.4,1.2)*mix(.45,1.,fu);
  /* Glanz: die helle Wand steht hinten im Boden */
  float hinten=clamp((P.z-uE.x)/(uG.z-uE.x),0.,1.);
  return c+uWd*fr*gl*(1.6+5.2*hinten*hinten);}
/* Bild ueber der Wandfarbe in durchsichtige Farbe umrechnen: die Wand der Seite scheint ueberall durch, wo kein Licht ist */
vec4 ueber(vec3 c){vec3 W=uWs,k=max((c-W)/(1.-W),(W-c)/W);float a=clamp(max(k.r,max(k.g,k.b)),0.,1.);return vec4(c-W*(1.-a),a);}
#if ART==4
/* ---- Abglanz: das Licht der Waben liegt weich auf der Wand ---- */
/* Die Wabe setzt sich als weiches Licht auf der Wand fort und verliert sich. uK.xy Mitte einer Wabe, uG.w Seite in px */
vec3 abglanz(vec2 px){
  float R=uG.w;vec2 q=(px-uK.xy)/R+(texture(uN,px*.00019+.2).rg-.5)*.05;vec4 h=wabe(q);float a=h2(vec2(idx(h.zw))+3.).x,I=0.,B=0.;
  for(int k=0;k<6;k++){vec2 n=ek(k),e=vec2(-n.y,n.x);float st=mix(.34,1.,max(a,h2(vec2(idx(h.zw+n*S3))+3.).x));
    float dd=max(0.,.8660254-dot(h.xy,n))*R,u=max(0.,abs(dot(h.xy,e))-.5)*R,d2=dd*dd+u*u;
    float v=st*exp(-d2/uE.x);v*=v;I+=v*v;v=st*exp(-d2/uE.y);v*=v;B+=v*v;}
  float s=.58*pow(I,.25)+.42*pow(B,.25);
  vec2 g=(px-uK.xy)/uE2.zw,z=px-uZ.xy;float m=uE.w*exp(-dot(g,g))+uE.z*uZ.z*exp(-dot(z,z)/52000.);
  float ey=min(px.y,uR.y-px.y);m*=smoothstep(0.,uW.w,ey);
  float st=1.;for(int i=0;i<4;i++){vec2 d=abs(px-uQ[i].xy)-uQ[i].zw;st=min(st,smoothstep(-6.,44.,length(max(d,0.))+min(max(d.x,d.y),0.)));}m*=mix(uE2.y,1.,st);
  return mix(vec3(.80,.89,1.),vec3(1.,.84,.58),uE2.x*exp(-dot(g,g)*1.6))*s*m;}
#endif
#if ART==5
/* ---- Lederplakette: Narbung, gepolsterte Kante, Rinne, Naht aus goldenem Garn. Masse in px ---- */
float narbe(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 k=vec2(x,y),r=k+h2(i+k)*.86+.07-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}
  return smoothstep(.02,.42,sqrt(b)-sqrt(a));}
float hoehe(vec2 p){float d=box(p,uM.zw,uM.x),e=-d;
  float g=texture(uN,p/230.).r-.5;vec2 z=p+vec2(g,texture(uN,p/190.+.3).g-.5)*5.;
  float h=(narbe(z/6.4)*.62+narbe(z/3.1+7.)*.30)*uE2.x;h+=(texture(uN,p/520.).g-.5)*5.5+g*1.1;
  h+=7.5*(1.-exp(-max(e,0.)/6.5));float n=e-uM.y;h-=3.0*exp(-n*n/40.);h+=1.9*smoothstep(3.,30.,n);return h;}
vec4 leder(vec2 px,float w1){
  vec2 p=px-uK.xy;p.y=-p.y;float d=box(p,uM.zw,uM.x);float al=1.-smoothstep(-.6*w1,.6*w1,d);if(al<=0.)return vec4(0);
  float e=.75,h0=hoehe(p);vec3 n=normalize(vec3(h0-hoehe(p+vec2(e,0.)),h0-hoehe(p+vec2(0.,e)),e*1.55));
  vec3 L1=normalize(vec3(-.18,.80,.62)),V=vec3(0.,0.,1.);vec2 zv=uZ.xy*vec2(1.,-1.)+vec2(-uK.x,uK.y)-p;
  vec3 L2=normalize(vec3(zv,150.));float na=uZ.z*exp(-dot(zv,zv)/52000.);
  float a1=max(0.,dot(n,L1)),a2=max(0.,dot(n,L2));
  float s1=pow(max(0.,dot(n,normalize(L1+V))),26.),s2=pow(max(0.,dot(n,normalize(L2+V))),20.);
  float ob=.5+.5*p.y/uM.w;
  vec3 alb=vec3(.034,.038,.052)*(1.+(texture(uN,p/330.+.2).g-.5)*.5);
  vec3 c=alb*(.42+1.25*a1*mix(.80,1.15,ob)+1.5*a2*na)+vec3(.62,.70,.90)*(s1*.115*mix(.55,1.25,ob)+s2*na*.20);
  /* Naht */
  float ri=uM.x-uM.y;vec2 H=uM.zw-uM.y,a=abs(p),r=a-(H-ri);float s,dd;
  float q1=H.x-ri,q2=ri*1.5707963,Q=q1+q2+H.y-ri;
  if(r.x>0.&&r.y>0.){s=q1+atan(r.x,r.y)*ri;dd=length(r)-ri;}else if(r.y-r.x>0.){s=a.x;dd=a.y-H.y;}else{s=q1+q2+(H.y-ri-a.y);dd=a.x-H.x;}
  float N=floor(Q/uE.x+.5),l=Q/N,u=(fract(s/l)-.5)*l,t=dd;float tw=uE.y,hl=l*.40;
  float sl=u*.10;float dq=length(vec2(max(abs(u)-hl+tw,0.),t-sl))-tw;
  float hd=length(vec2(abs(u)-hl-tw*.35,t))-tw*.55;c*=mix(.10,1.,smoothstep(-.6,1.6,hd));
  float sch=length(vec2(max(abs(u)-hl+tw,0.),t-sl))-tw;c*=mix(.42,1.,smoothstep(0.,3.2,sch));
  float k=1.-smoothstep(-.5*w1,.5*w1,dq);
  if(k>0.){float v=clamp((t-sl)/tw,-1.,1.);float zw=sin((u*1.05+(t-sl)*1.25)*2.9);
    /* Richtung quer zum Faden */vec2 qu=r.x>0.&&r.y>0.?normalize(r)*sign(p):(r.y-r.x>0.?vec2(0.,sign(p.y)):vec2(sign(p.x),0.));
    vec3 m=normalize(vec3(qu*v*.95+vec2(zw*.12),sqrt(max(.05,1.-v*v*.8))));
    float b1=max(0.,dot(m,L1)),b2=max(0.,dot(m,L2));float g1=pow(max(0.,dot(m,normalize(L1+V))),12.),g2_=pow(max(0.,dot(m,normalize(L2+V))),10.);
    vec3 F=vec3(.92,.60,.20);vec3 f=F*(.13+.62*b1+.6*b2*na)*(1.+zw*.16)+vec3(1.,.80,.42)*(g1*.34+g2_*na*.5);f*=mix(.62,1.,smoothstep(hl,hl-tw*1.4,abs(u)));
    c=mix(c,f,k);}
  return vec4(ton(c),1.)*al;}
#endif
void main(){
  vec2 fc=gl_FragCoord.xy+vec2(0.,uO),px=vec2(fc.x,uR.y*uD-fc.y)/uD;float korn=(texture(uN,fc/256.).b-.5)*.012;vec3 c=vec3(0);float al=1.;
#if ART==0
  vec3 d=vec3((px.x-uK.x)/uK.z,(uK.y-px.y)/uK.z,1.);vec3 C=vec3(uC.xy,0.);
  float a=uG.x-C.y,tw=uG.z,tc=d.y>0.?a/d.y:1e5;
  vec3 gl=vec3(0),gt=vec3(0);float gd=0.;vec4 s=vec4(0);
  if(uMz.x>0.){vec3 M=C+d*uMz.x;s=spiegel(M.xy-uM.xy,uMz.x/uK.z/uD*.8,true,gd,gt);
    float dd=abs(box(M.xy-uM.xy,uM.zw-.042-uMz.y*.5,.03));gl=vec3(1.,.80,.52)*uMz.w*(.060*exp(-dd*36.)+.010*exp(-dd*13.));}
  /* Decke und Wand treffen sich in einer geraden Kante. Vor der Kopfzeile verlieren sich die Rohre weich im Schatten, statt gerade abzubrechen */
  if(tc<tw)c=mix(vec3(.082,.094,.129),decke((C+d*((a-HT)/d.y)).xz,(C+d*tc).xz,vec3(tc/uK.z/uD*.75,d.x,tc/a),false,gl),smoothstep(-6.,min(58.,uK.y*.17),px.y));
  else{c=ton(wand(C+d*tw)+gl);if(uT.z>0.)c=mix(c,uWs,smoothstep(uR.y-uT.z,uR.y-2.,px.y));}
  c=mix(c,ton(s.rgb+gl),s.a);c=mix(c,gt,gd);
  o=vec4(clamp(c+korn,0.,1.),1.);
#elif ART==1
  vec2 q=(px-uK.xy)/uK.z;vec2 p1=q*(1.+HT/uG.x)+uC.xy*HT/uG.x;c=decke(q,p1,vec3(.8/uK.z/uD,0.,1.),true,vec3(0));
  vec2 e=uW.zw-abs(px-uR*.5);al=smoothstep(0.,max(1.,uT.z),e.x)*smoothstep(0.,40.,e.y);
  o=ueber(clamp(c+korn,0.,1.))*al;
#elif ART==2
  vec3 d=normalize(vec3((px.x-uK.x)/uK.z,(uK.y-px.y)/uK.z,1.));vec3 C=vec3(uC.xy,0.);
  float t=uG.y/max(1e-3,-d.y);vec3 P=C+d*t;P.y=-uG.y;c=ton(boden(P,d,t/uK.z/uD));
  o=vec4(clamp(c+korn,0.,1.),1.);
#elif ART==4
  o=ueber(clamp(ton(uWd+abglanz(px))+korn*.6,0.,1.));
#elif ART==5
  o=leder(px,1./uD);
#endif
}
`;
function rausch(){/* 256er Kachel: R feiner Putz, G weich, B Korn */
  var N=256,o=new Uint8Array(N*N*4),r=function(s){var x=Math.sin(s*12.9898)*43758.5453;return x-Math.floor(x)};
  function okt(n,seed){var g=new Float32Array(n*n);for(var i=0;i<n*n;i++)g[i]=r(i+seed*1000.37);return function(x,y){var u=x/N*n,v=y/N*n,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
    var A=g[(j%n)*n+i%n],B=g[(j%n)*n+(i+1)%n],C=g[((j+1)%n)*n+i%n],D=g[((j+1)%n)*n+(i+1)%n];return A+(B-A)*a+(C-A)*b+(A-B-C+D)*a*b}}
  var a=okt(24,1),b=okt(48,2),c=okt(96,3),d=okt(6,4),e=okt(12,5),f=okt(24,6);
  for(var y=0;y<N;y++)for(var x=0;x<N;x++){var k=(y*N+x)*4;o[k]=255*(a(x,y)*.30+b(x,y)*.38+c(x,y)*.32);o[k+1]=255*(d(x,y)*.5+e(x,y)*.3+f(x,y)*.2);o[k+2]=Math.random()*255;o[k+3]=255}
  return o}
var gl=null,GC=null,PR={},parallel=null,texN,szenen=[],LB=56,LH=24,tot=false;
function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x}
function T(f){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);f();return t}
function par(a,b){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,a);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,b===undefined?gl.LINEAR:b)}
function klemm(){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
var NAMEN=["uR","uD","uO","uK","uG","uM","uMz","uC","uB","uT","uSe","uW","uZ","uE","uE2","uQ","uWd","uWs","uS","uL","uN"];
/* Jede Art Flaeche hat ihr eigenes kleines Programm. Uebersetzt wird nebenher, die Seite wartet nie darauf */
function prog(art){var p=PR[art];if(p)return p;p=PR[art]={ok:false,tot:false,U:{}};var v=sh(gl.VERTEX_SHADER,VS);p.f=sh(gl.FRAGMENT_SHADER,"#version 300 es\n#define ART "+art+"\n"+FS);
  p.pr=gl.createProgram();gl.attachShader(p.pr,v);gl.attachShader(p.pr,p.f);gl.bindAttribLocation(p.pr,0,"p");gl.linkProgram(p.pr);return p}
function fertig(p){if(p.ok)return true;if(p.tot)return false;if(gl.isContextLost())return false;if(parallel&&!gl.getProgramParameter(p.pr,parallel.COMPLETION_STATUS_KHR))return false;
  if(!gl.getProgramParameter(p.pr,gl.LINK_STATUS)){p.tot=true;console.error("Licht: "+(gl.getShaderInfoLog(p.f)||"")+(gl.getProgramInfoLog(p.pr)||""));return false}
  gl.useProgram(p.pr);NAMEN.forEach(function(n){p.U[n]=gl.getUniformLocation(p.pr,n)});gl.uniform1i(p.U.uS,0);gl.uniform1i(p.U.uL,1);gl.uniform1i(p.U.uN,2);p.ok=true;return true}
/* Das allererste Bild eines Programms kostet das Geraet ein Zehntel Sekunde. Darum malt jedes einmal einen Probepunkt, eines nach dem anderen
   und nur, wenn gerade nicht geblaettert wird. Danach wird es ein Fuenftelsekunde in Ruhe gelassen, sonst wartet die ganze Seite mit */
var REIHE=[0,1,4,5,2],frei=false,wartend={},rollt=0,quer=0,folge=[],laeuft=false;
addEventListener("scroll",function(e){rollt=performance.now();if(e.target!==document)quer=rollt},{passive:true,capture:true});
var tastet=0;["touchstart","touchmove"].forEach(function(n){addEventListener(n,function(){tastet=performance.now()},{passive:true,capture:true})});
function steht(){return performance.now()-Math.max(rollt,tastet)>170}
/* Ruhige Flaechen werden nacheinander vorgezeichnet, die naechste zum Blick zuerst, nie waehrend geblaettert wird */
function reihum(f,el){folge.push([f,el]);if(laeuft)return;laeuft=true;(function w(){if(!steht()||besetzt()){setTimeout(w,besetzt()?20:140);return}if(!folge.length){laeuft=false;return}
  var i=0,m=1e9;folge.forEach(function(x,n){var q=x[1]&&x[1].getBoundingClientRect(),d=q?Math.max(0,q.top-innerHeight,-q.bottom):0;if(d<m){m=d;i=n}});folge.splice(i,1)[0][0]();setTimeout(w,besetzt()?20:60)})()}
function freigabe(){if(frei||!gl||gl.isContextLost())return;frei=true;var P=PR;REIHE.forEach(prog);
  (function naechstes(n){if(n>=REIHE.length)return;var a=REIHE[n],p=P[a],mal=0;
    function weiter(k){if(P!==PR)return;p.warm=k===1;var l=wartend[a]||[];wartend[a]=null;l.forEach(function(x){if(x[k-1])x[k-1]()});if(wartet)setTimeout(function(){naechstes(n+1)},50);else naechstes(n+1)}
    (function w(){if(P!==PR)return;if(gl.isContextLost()||!steht()||offen||nach.length){setTimeout(w,offen||nach.length?40:90);return}if(!fertig(p)){if(p.tot)weiter(2);else setTimeout(w,24);return}
      waermt=wartet;gl.useProgram(p.pr);szenen[0].binde();gl.enable(gl.SCISSOR_TEST);gl.viewport(0,0,1,1);gl.scissor(0,0,1,1);gl.drawArrays(gl.TRIANGLES,0,3);var s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
      setTimeout(function z(){if(P!==PR)return;if(s&&!gl.isContextLost()&&gl.getSyncParameter(s,gl.SYNC_STATUS)!==gl.SIGNALED&&mal++<50){setTimeout(z,40);return}if(!a&&!steht()){setTimeout(z,90);return}waermt=false;weiter(1);naechster()},wartet?60:200)})()})(0)}
/* ruft ok, sobald die Art gezeichnet werden kann; sonst fehl */
function wenn(art,ok,fehl){if(!start()){if(fehl)fehl();return}var p=PR[art];if(p&&p.warm)ok();else if(p&&p.tot){if(fehl)fehl()}else(wartend[art]=wartend[art]||[]).push([ok,fehl])}
function bau(){
  PR={};frei=waermt=false;wartend={};offen=null;nach=[];var wer=gl.getExtension("WEBGL_debug_renderer_info");wartet=/swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(wer?wer.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||"");parallel=gl.getExtension("KHR_parallel_shader_compile");
  var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  gl.activeTexture(gl.TEXTURE2);texN=T(function(){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,rausch());gl.generateMipmap(gl.TEXTURE_2D);par(gl.LINEAR_MIPMAP_LINEAR)});
  szenen.forEach(function(s){s._tex()})}
function start(){if(gl||tot)return !!gl;GC=document.createElement("canvas");GC.width=GC.height=16;
  gl=GC.getContext("webgl2",{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:"high-performance"});if(!gl){tot=true;return false}
  try{bau()}catch(e){console.error("Licht: "+(e.message||e));gl=null;tot=true;return false}
  GC.addEventListener("webglcontextlost",function(e){e.preventDefault()});
  GC.addEventListener("webglcontextrestored",function(){bau();szenen.forEach(function(s){if(s.neu)wenn(s.art,s.neu)});freigabe()});
  setTimeout(freigabe,0);return true}
/* Das Zeichenblatt ist nur so gross, wie gerade gebraucht wird: Safari kopiert beim Uebertragen immer das ganze Blatt */
var blattZeit=0;
function blatt(a,b){var t=performance.now(),kurz=t-blattZeit<500,W0=GC.width,H0=GC.height;
  if(W0<a||H0<b){W0=kurz?Math.max(W0,a):a;H0=kurz?Math.max(H0,b):b}else if(!kurz&&W0*H0>a*b*1.6){W0=a;H0=b}
  if(GC.width!==W0)GC.width=W0;if(GC.height!==H0)GC.height=H0;if(a*b>W0*H0*.5)blattZeit=t}
/* Je Bild nur eine Flaeche, sobald das Zeichnen Zeit kostet. Wer warten musste, ist im naechsten Bild zuerst dran */
var bildZ=0,kosten=0,dran=null,naechste=null;
function zaehle(now){if(now!==bildZ){bildZ=now;kosten=0;dran=naechste;naechste=null}}
function belegt(now,s){zaehle(now);if(besetzt()&&!s.blendet()){if(!naechste)naechste=s;return true}if(dran&&dran!==s)return true;if(kosten>5){if(!naechste)naechste=s;return true}return false}
/* ---- Grosse Bilder entstehen in Streifen ----
   Kostet ein Bild auf diesem Geraet mehr Zeit, als zwischen zwei Bildwechseln frei ist, wird je Bildwechsel nur ein Streifen gerechnet, hinter den Kulissen gesammelt und erst das
   fertige Bild gezeigt. So wartet die Seite beim Blaettern nie auf das Licht. Schnelle Geraete rechnen wie immer alles auf einmal.
   tempo: Tausendstel je Million Punkte der Decke, einmal echt gemessen. ANTEIL: wie teuer die anderen Arten im Vergleich dazu sind.
   wartet: Rechner ohne eigene Grafikkarte, dort steht die Seite, solange gezeichnet wird. Dann wird jeder Streifen nachgemessen und das Ergebnis fuer das naechste Bild gemerkt (gelernt) */
var tempo=0,wartet=false,ANTEIL=[1,3.2,.7,0,.6,1.7],gelernt={},offen=null,nach=[],waermt=false,takt=0,SM=null,sm=null,smZeit=0;
function besetzt(){return !!offen||waermt}
/* so viele Tausendstel darf ein Streifen dauern: steht die Seite, etwas mehr */
function frist(){return steht()?wartet?9:10:wartet?6:8}
function streifen(o,y,n,c){var p=PR[o.s.art];blatt(o.a,o.H||n);gl.useProgram(p.pr);o.s.binde();gl.viewport(0,0,o.a,n);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,o.a,n);gl.uniform1f(p.U.uO,o.b-y-n);gl.drawArrays(gl.TRIANGLES,0,3);
  if(c)c.drawImage(GC,0,GC.height-n,o.a,n,0,y,o.a,n)}
function sammel(a,b){if(!SM){SM=document.createElement("canvas");sm=SM.getContext("2d")}clearTimeout(smZeit);if(SM.width!==a||SM.height!==b){SM.width=a;SM.height=b}else sm.clearRect(0,0,a,b);return sm}
function raeum(){clearTimeout(smZeit);smZeit=setTimeout(function(){if(!offen&&SM)SM.width=SM.height=0},3000)}
function schritt(o){var n=Math.min(o.n,o.b-o.y),t=performance.now();if((o.b-o.y-n)&1)n--;/* gerade Zeilen, damit die Punkte genau so liegen wie im Bild am Stueck */
  streifen(o,o.y,n,sm);o.y+=n;if(wartet)o.z=(o.z+(performance.now()-t)/n)/2;o.n=Math.max(8,Math.min(o.H,Math.floor(frist()/o.z)));
  if(o.y<o.b)return;if(wartet)gelernt[o.s.art]=o.z*1e6/o.a;offen=null;o.zeige(SM,0,o.a,o.b,o.k);raeum();if(o.fn)o.fn();naechster()}
function fortsetzen(now){takt=0;if(!offen)return;if(gl.isContextLost()||offen.P!==PR){offen=null;naechster();return}
  if(performance.now()-quer>130){zaehle(now);var t=performance.now();schritt(offen);kosten+=performance.now()-t}
  if(offen&&!takt)takt=requestAnimationFrame(fortsetzen)}
function naechster(){while(nach.length&&!besetzt()){var x=nach.shift();x[0].male(x[1],x[2],x[3],x[4])}}
/* war die Seite im Hintergrund, kann der Browser Bilder verworfen haben: beim naechsten Blick wird alles neu gezeichnet */
document.addEventListener("visibilitychange",function(){if(!document.hidden)szenen.forEach(function(s){s.key=""})});
/* eine Flaeche der Seite */
function Szene(cv,art){if(!start())return null;
  var c2=cv.getContext("2d"),self={cv:cv,art:art,e:[0,0,0,0],e2:[0,0,0,0],Z:[],cam:[0,0],fk:[0,0],spLicht:0,umg:1,hell:0,deck:1,davor:null,satin:1,se:[99,99,0,0],zeiger:[0,-.3,0],still:null,versatz:0,maske:[1,1],oben:0,key:""},M=null,karteZu="",ZW=[],tS,tL,lager=null;
  self._tex=function(){
    tS=T(function(){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,32,32,0,gl.RGBA,gl.UNSIGNED_BYTE,null);par(gl.NEAREST,gl.NEAREST);klemm()});
    tL=T(function(){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,LB,LH,0,gl.RGBA,gl.FLOAT,null);par(gl.LINEAR);klemm()})};
  /* Lichtkarte der Rueckwand: Beitrag jeder Wabe einmal ausrechnen */
  self.karte=function(){var g=self.geo;ZW=self.Z;var n=ZW.length,ks=[g.a,g.b,g.R,g.Zb,g.norm].concat(ZW.map(function(z){return z.x+"/"+z.z})).join();if(ks===karteZu)return;karteZu=ks;M=new Float32Array(LB*LH*n);var H=g.a+g.b;ZW.forEach(function(z,q){for(var k=0;k<6;k++){var w0=k*Math.PI/3,w1=w0+Math.PI/3;for(var s=0;s<2;s++){var t=(s+.5)/2,X=z.x+g.R*(Math.cos(w0)*(1-t)+Math.cos(w1)*t),Zz=z.z+g.R*(Math.sin(w0)*(1-t)+Math.sin(w1)*t),dz=g.Zb-Zz;if(dz<.02)continue;
    for(var j=0;j<LH;j++){var y=(j+.5)/LH*H+.03;for(var i=0;i<LB;i++){var dx=((i+.5)/LB-.5)*9-X,r2=dx*dx+y*y+dz*dz;M[(j*LB+i)*n+q]+=dz*(y+.35*Math.sqrt(r2))/(r2*r2)}}}}});
    var m=0,zahl=0,ym=g.norm||1.1;var jm=Math.min(LH-1,Math.max(0,Math.round(ym/H*LH-.5)));for(var i=LB*.40|0;i<LB*.60;i++){for(var k=0;k<n;k++)m+=M[(jm*LB+i)*n+k];zahl++}self.norm=zahl&&m?zahl/m:1};
  var St=new Uint8Array(32*32*4),Li=new Float32Array(LB*LH*4);
  function lampen(){St.fill(0);self.Z.forEach(function(z){var a=z.i+16,b=z.j+8;if(a<0||b<0||a>31||b>31)return;var k=(b*32+a)*4;St[k]=Math.max(0,Math.min(255,z.an*150));St[k+1]=255*z.warm;St[k+2]=z.frei?190:255;St[k+3]=255*(z.stern||0)});
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tS);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,32,32,gl.RGBA,gl.UNSIGNED_BYTE,St);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tL);
    if(M&&art===0){var n=ZW.length,s=(self.geo.wl||.40)*self.norm;for(var p=0;p<LB*LH;p++){var a=0,b=0,q=p*n;for(var i=0;i<n;i++){var v=M[q+i]*ZW[i].an;a+=v*(1-ZW[i].warm);b+=v*ZW[i].warm}
      Li[p*4]=s*(a*.90+b*1.);Li[p*4+1]=s*(a*.93+b*.72);Li[p*4+2]=s*(a+b*.34);Li[p*4+3]=1}
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,LB,LH,gl.RGBA,gl.FLOAT,Li)}}
  self.dauer=0;
  /* alles, was das Bild bestimmt. Gleich geblieben heisst: es steht schon da und wird nicht noch einmal gerechnet */
  function zustand(a,b,d){var g=self.geo,q=[a,b,d,self.hell,self.umg,self.satin,self.oben,self.versatz].concat(self.e,self.e2,self.cam,self.fk,self.se,self.zeiger,self.maske,self.still||[]);
    [g,g.sp||{}].forEach(function(o){for(var n in o)if(typeof o[n]==="number")q.push(o[n])});self.Z.forEach(function(z){q.push(z.i,z.j,z.an,z.warm,z.stern||0)});return q.join()}
  self.binde=function(){[tS,tL,texN].forEach(function(x,i){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x)})};
  self.blendet=function(){return !!lager};
  function stelle(a,b,d){var g=self.geo,p=PR[art],U=p.U;gl.useProgram(p.pr);lampen();
    gl.uniform2f(U.uR,a/d,b/d);gl.uniform1f(U.uD,d);gl.uniform4f(U.uK,g.cx,g.yh,g.f,0);gl.uniform4fv(U.uE,self.e);gl.uniform4fv(U.uE2,self.e2);if(self.still)gl.uniform4fv(U.uQ,self.still);gl.uniform4f(U.uG,g.a,g.b||0,g.Zb||1,g.R);
    var m=g.sp;if(art===5){gl.uniform4f(U.uM,m.r,m.e,m.w,m.h)}else if(m){gl.uniform4f(U.uM,m.x,m.y,m.w,m.h);gl.uniform4f(U.uMz,-1,0,0,0);}else gl.uniform4f(U.uMz,-1,0,0,0);
    gl.uniform4f(U.uC,self.cam[0],self.cam[1],self.fk[0],self.fk[1]);gl.uniform4f(U.uB,g.rx||0,g.rz0||0,g.rz1||0,g.rahmen||0);
    gl.uniform4f(U.uT,0,self.umg,g.aus||0,self.hell);gl.uniform4f(U.uSe,self.se[0],self.se[1],self.se[2],self.se[3]);gl.uniform4f(U.uW,self.satin,self.oben,self.maske[0],self.maske[1]);gl.uniform4f(U.uZ,self.zeiger[0],self.zeiger[1],self.zeiger[2],self.versatz);gl.uniform3fv(U.uWd,WD);gl.uniform3fv(U.uWs,art===0?wandton(self.hell):WS)}
  /* das fertige Bild auf die Seite. deck unter 1: es kommt weich ueber das, was schon da steht (davor malt es); dafuer wird es einmal aufgehoben und nicht jedes Mal neu gerechnet */
  function zeige(q,y,a,b,k){var weich=self.deck<1&&self.davor;
    if((weich||lager)&&q!==lager){if(q===SM&&SM){lager=SM;SM=sm=null}else{lager=lager||document.createElement("canvas");if(lager.width!==a||lager.height!==b){lager.width=a;lager.height=b}var l=lager.getContext("2d");l.globalCompositeOperation="copy";l.drawImage(q,0,y,a,b,0,0,a,b);l.globalCompositeOperation="source-over"}q=lager;y=0}
    if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}
    if(weich){self.davor(c2,a,b);c2.globalCompositeOperation="source-over";c2.globalAlpha=self.deck}else c2.globalCompositeOperation="copy";
    c2.drawImage(q,0,y,a,b,0,0,a,b);c2.globalAlpha=1;if(!weich&&lager){lager.width=lager.height=0;lager=null}self.key=k}
  /* zeichnen. fn laeuft, sobald das Bild wirklich zu sehen ist: gleich, oder nach dem letzten Streifen. true heisst: es steht schon da */
  self.male=function(w,h,d,fn){var g=self.geo,p=PR[art],t0=performance.now();if(!g||!w||!h||gl.isContextLost()||!p||!fertig(p))return false;
    var a=Math.round(w*d),b=Math.round(h*d),k=zustand(a,b,d),da=cv.width===a&&cv.height===b;
    if(da&&k===self.key){if(lager){zeige(lager,0,a,b,k);kosten+=performance.now()-t0}if(fn)fn();return true}
    if(besetzt()){if(lager&&da)zeige(lager,0,a,b,self.key);nach=nach.filter(function(x){return x[0]!==self});nach.push([self,w,h,d,fn]);return false}
    var ms=(gelernt[art]||tempo*ANTEIL[art])*a*b/1e6,o={s:self,P:PR,a:a,b:b,y:0,k:k,fn:fn,zeige:zeige};stelle(a,b,d);
    if(ms>(wartet||!steht()?12:18)){o.z=ms/b;o.n=Math.max(8,Math.floor(frist()/o.z));o.H=Math.min(b,Math.ceil(o.n*1.5/32)*32);if(wartet)o.n=Math.max(8,Math.min(o.n,o.H>>1,art===1?32:64));var frisch=!SM||SM.width!==a||SM.height!==b;sammel(a,b);offen=o;if(!frisch&&art)schritt(o);if(offen&&!takt)takt=requestAnimationFrame(fortsetzen);kosten+=performance.now()-t0;self.dauer=0;return !offen}
    streifen(o,0,b);zeige(GC,GC.height-b,a,b,k);
    t0=performance.now()-t0;kosten+=t0;if(wartet)gelernt[art]=t0*1e6/(a*b);self.dauer=self.dauer*.7+t0*.3;if(fn)fn();return true};
  /* wie lange braucht der Rechner fuer ein Bild? Mit Grafikkarte wie bisher am ganzen Bild gemessen, das erste zaehlt nicht. War er dabei abgelenkt, zaehlt der bessere von zwei Versuchen,
     sonst waere das Licht den ganzen Besuch lang groeber als noetig. Ohne Grafikkarte genuegen zwei schmale Streifen */
  self.messen=function(w,h,d){var a=Math.round(w*d),b=Math.round(h*d),p=PR[art],n=Math.max(8,b>>5),o={s:self,a:a,b:b,H:n},x=new Uint8Array(4),l,q,z;if(!self.geo||!w||!h||gl.isContextLost()||!p||!fertig(p))return 0;
    var c=sammel(a,b);stelle(a,b,d);
    function lauf(y,n){var t=performance.now(),m;streifen(o,y,n,c);m=performance.now()-t;gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,x);return[performance.now()-t,m]}
    lauf(0,2);l=lauf(0,2)[0];
    l=Math.min(l,lauf(0,2)[0]);/* unter 30 Tausendstel je Million Punkte rechnet kein Prozessor, dann war die Messung gestoert */
    if(wartet)q=[Math.max(a*b*3e-5,(lauf(b>>3,n)[0]+lauf(Math.round(b*.6),n)[0]-2*l)*b/n/2)+l];
    else{o.H=0;lauf(0,b);q=lauf(0,b);if(q[0]>9){z=lauf(0,b);if(z[0]<q[0])q=z}wartet=q[0]>20&&q[1]>.6*q[0]}raeum();
    tempo=Math.max(q[0]*.3,q[0]-l)*1e6/(a*b)/ANTEIL[art];return q[0]};
  /* nimmt der Browser auch der sichtbaren Flaeche den Speicher, wird sie danach neu gezeichnet */
  cv.addEventListener("contextrestored",function(){self.key="";if(self.neu)wenn(art,self.neu)});
  self._tex();szenen.push(self);return self}
/* Wandfarbe der Seite in Licht umrechnen (Umkehrung der Tonkurve) */
var WS=[.2,.22,.28],WD=[.03,.04,.06];
/* fertige Farbe der Wand, wenn das Licht erst zum Teil an ist (h 0..1) */
function wandton(h){return h>=1?WS:WD.map(function(v){var c=v*(.36+.64*h)*1.10;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return Math.pow(Math.min(1,c),1/2.2)})}
function wandfarbe(hex){var n=parseInt(hex.slice(1),16);WS=[n>>16&255,n>>8&255,n&255].map(function(v){return v/255});
  WD=WS.map(function(z){var a=0,b=4;for(var i=0;i<40;i++){var m=(a+b)/2,c=m*1.10;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);if(Math.pow(Math.min(1,c),1/2.2)<z)a=m;else b=m}return a})}
/* Finger: wirkt wie die Maus darueber, aber erst, wenn er 0,16 s ruht oder ohne Bewegung losgelassen wird. Beim Blaettern aendert sich nichts.
   Beginnt er auf einer Leiste, die seitlich laeuft, bleibt auch die Wand ruhig: gemalt wird nie, waehrend jemand wischt */
function finger(el,hell,aus){var x=0,y=0,z=0,da=false,an=false,t=0,f={passive:true};
  function weg(){clearTimeout(z);da=false;if(an){an=false;aus()}}
  function los(){clearTimeout(z);if(!da||an)return;an=true;t=performance.now();hell(x,y)}
  el.addEventListener("touchstart",function(e){weg();if(e.touches.length>1||performance.now()-rollt<90)return;var l=e.target.closest&&e.target.closest(".stimmen,.wand");if(l&&l.scrollWidth>l.clientWidth+8)return;da=true;x=e.touches[0].clientX;y=e.touches[0].clientY;z=setTimeout(los,160)},f);
  el.addEventListener("touchmove",function(e){if(da&&Math.abs(e.touches[0].clientX-x)+Math.abs(e.touches[0].clientY-y)>8)weg()},f);
  /* sehr langsames Blaettern: die ersten 15 Punkte meldet Chrome nur als pointermove */
  el.addEventListener("pointermove",function(e){if(da&&!an&&e.pointerType!=="mouse"&&Math.max(Math.abs(e.clientX-x),Math.abs(e.clientY-y))>3)clearTimeout(z)},f);
  el.addEventListener("touchend",function(){if(!da)return;los();da=false;clearTimeout(z);z=setTimeout(weg,Math.max(150,900-(performance.now()-t)))},f);el.addEventListener("touchcancel",weg,f)}
window.BALicht={finger:finger,szene:Szene,geht:start,wandfarbe:wandfarbe,wandton:wandton,wenn:wenn,reihum:reihum,belegt:belegt};
})();
