// ================= FX-Ebene: Realismus, Licht, Atmosphäre =================
let MOONTEX,FOG1,FOG2,GRAINS=[],SMALL,MOONS=[],PAPER;
function bakeMoon(){const S=900;MOONTEX=mk(S,S);const c=MOONTEX.getContext('2d');const im=c.createImageData(S,S),d=im.data;const R=rng(77);
 const cr=[];for(let i=0;i<55;i++){const r=Math.pow(R(),2.5)*.12+.012;cr.push([R()*2-1,R()*2-1,r,R()])}
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const nx=x/S*2-1,ny=y/S*2-1,rr=nx*nx+ny*ny;const i=(y*S+x)*4;if(rr>1){d[i+3]=0;continue}
  const nz=Math.sqrt(1-rr);let v=.62+.38*fbm(nx*2.2+3,ny*2.2+7,5)*1.0;const mar=fbm(nx*1.3+11,ny*1.3+2,4);v-=ss(.42,.66,mar)*.38;v+=(fbm(nx*9,ny*9,4)-.5)*.2+(fbm(nx*40,ny*40,2)-.5)*.06;
  for(const[cx,cy,r,s]of cr){const dx=nx-cx,dy=ny-cy,dd=Math.sqrt(dx*dx+dy*dy)/r;if(dd<1.35){if(dd<1){v-=.07*(1-dd*dd)*(dx*-.7+dy*-.7>0?1.4:.5);if(dd>.82)v+=.06*(dx*-.7+dy*-.7<0?1:.2)}else v+=.03*(1.35-dd)/.35*s}}
  const lit=clamp(.25+.75*(nz*.75+(-nx*.35-ny*.35)*.5+.25));const limb=Math.pow(nz,.35);v=clamp(v*lit*limb);
  d[i]=40+v*215;d[i+1]=v*v*70+4;d[i+2]=v*v*55+6;d[i+3]=255*clamp((1-Math.sqrt(rr))*90)}
 c.putImageData(im,0,0)}
function bakeFog(seed){const w=540,h=960,cv=mk(w,h),c=cv.getContext('2d'),im=c.createImageData(w,h),d=im.data;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w,v=y/h;// horizontal kachelbar
  const a1=fbm(u*4+seed,v*7,5),a2=fbm(u*4+4+seed,v*7,5);const f=lerp(a1,a2,u);const den=clamp((f-.38)*2.2);const i=(y*w+x)*4;d[i]=46;d[i+1]=30;d[i+2]=30;d[i+3]=255*den}
 c.putImageData(im,0,0);return cv}
function bakeGrain(){for(let k=0;k<4;k++){const g=mk(540,960),c=g.getContext('2d'),im=c.createImageData(540,960),d=im.data;const R=rng(900+k);for(let i=0;i<d.length;i+=4){const v=128+(R()+R()+R()-1.5)*90;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}c.putImageData(im,0,0);GRAINS.push(g)}
 PAPER=mk(540,960);const c=PAPER.getContext('2d'),im=c.createImageData(540,960),d=im.data;for(let y=0;y<960;y++)for(let x=0;x<540;x++){const v=128+(fbm(x*.02,y*.004,4)-.5)*60+(fbm(x*.15,y*.15,2)-.5)*30;const i=(y*540+x)*4;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}c.putImageData(im,0,0)}
// --- realistischer Blutmond (ersetzt den alten) ---
const _moonOld=moon;
moon=function(c,t,r,cx=540,cy=930,a=1){if(r<=0)return;c.save();c.globalAlpha=a;
 const m=c.getTransform();MOONS.push([m.a*cx+m.c*cy+m.e,m.b*cx+m.d*cy+m.f,r*Math.hypot(m.a,m.b),a]);
 for(const[k,al]of[[3.2,.10],[2.0,.18],[1.35,.32]]){const g=c.createRadialGradient(cx,cy,r*.9,cx,cy,r*k);g.addColorStop(0,`rgba(170,18,20,${al})`);g.addColorStop(1,'rgba(90,0,6,0)');c.fillStyle=g;c.fillRect(cx-r*k,cy-r*k,r*2*k,r*2*k)}
 c.drawImage(MOONTEX,cx-r,cy-r,r*2,r*2);
 // Wolkenbänder aus Tusche, halbtransparent davor
 for(let k=0;k<4;k++){const x=((t*18+k*410)%1800)-450,y=cy-r*.6+k*r*.42+Math.sin(k*2.3)*20;c.globalAlpha=a*(.55+k*.1);
  brush(c,SP([[x-380,y+18],[x-80,y-4],[x+150,y+8],[x+380,y+2]],6),{w:16+k*10,a:.9,dry:.7,seed:300+k,tin:.2,tout:.6,wet:.55,nb:18})}
 c.restore()};
// --- Kopf näher an den Körper ---
function lerp2(a,b,u){return[lerp(a[0],b[0],u),lerp(a[1],b[1],u)]}
function pullHead(J,u){const K=Object.assign({},J);K.head=lerp2(J.neck,J.head,u);K.neck=lerp2(J.chest,J.neck,.7);return K}
// --- Assassinen: Detailebene ---
const _asnOld=asn;
asn=function(c,J0,t,o={}){const J=pullHead(J0,.6);const h=J.h,f=J.f,A=o.a==null?1:o.a,ad=(P,dx,dy)=>[P[0]+f*dx*h,P[1]+dy*h];
 _asnOld(c,J,t,Object.assign({},o,{noMask:true}));if(A<=0)return;const lw=Math.max(.8,h*.0028);c.save();c.lineCap='round';
 // Kapuze/Kragen schließt den Hals
 brush(c,SP([J.chest,lerp2(J.chest,J.head,.75)],3),{w:h*.08,col:o.col||INK,a:A,dry:.2,seed:640,nb:6});
 if(h>=120){
 // Armwickel (helle Bandagen)
 for(const[p,q]of[[J.elF,J.haF],[J.elB,J.haB]])for(let k=1;k<5;k++){const u=k/5,x=lerp(p[0],q[0],u),y=lerp(p[1],q[1],u),an=Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2;
  c.strokeStyle=`rgba(${PALE},${.22*A})`;c.lineWidth=lw;c.beginPath();c.moveTo(x-Math.cos(an)*h*.028,y-Math.sin(an)*h*.028+h*.006);c.lineTo(x+Math.cos(an)*h*.028,y+Math.sin(an)*h*.028-h*.006);c.stroke()}
 // Schärpe mit Knoten und flatternden Enden
 const hp=J.hip;c.strokeStyle=`rgba(70,10,12,${.9*A})`;c.lineWidth=h*.022;c.beginPath();c.moveTo(...ad(hp,-.07,-.03));c.lineTo(...ad(hp,.07,-.04));c.stroke();
 for(let k=0;k<2;k++){const sw=Math.sin(t*8+k*2+(o.ph||0))*h*.02;brush(c,SP([ad(hp,-.05,-.03),[hp[0]-f*h*(.12+k*.04)+sw,hp[1]+h*(.05+k*.05)]],3),{w:h*.014,col:'70,10,12',a:A,dry:.4,seed:650+k,tout:.8,nb:4})}
 // Gürtel mit Wurfmessern
 for(let k=0;k<3;k++){const p=ad(hp,-.05+k*.04,-.01);c.fillStyle=`rgba(${PALE},${.45*A})`;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]+lw,p[1]+h*.035);c.lineTo(p[0]-lw,p[1]+h*.035);c.fill()}
 // Randlicht Rücken/Kapuze
 brush(c,SP([ad(J.head,-.06,-.04),ad(J.neck,-.06,0),ad(J.chest,-.09,.02),ad(J.hip,-.09,0)],5),{w:h*.008,col:PALE,a:.35*A,dry:.5,seed:660,nb:3,tout:.6})}
 // Kapuzenspitze
 const hd=J.head;c.fillStyle=`rgba(${o.col||INK},${A})`;c.beginPath();c.moveTo(...ad(hd,-.06,-.03));c.quadraticCurveTo(...ad(hd,-.02,-.13),...ad(hd,.03,-.1));c.lineTo(...ad(hd,.06,-.02));c.fill();
 if(!o.noMask)maskSmall(c,hd[0]+f*h*.016,hd[1]+h*.01,h*.04,f,A,o.split||0);
 // Maskendetail: Schnitzlinien + rote Augenpunkte
 if(!o.noMask&&!(o.split>0)&&h>=120){const x=hd[0]+f*h*.016,y=hd[1]+h*.01,r=h*.04;c.strokeStyle=`rgba(${INK},${.35*A})`;c.lineWidth=lw*.8;c.beginPath();c.moveTo(x,y-r*1.2);c.lineTo(x,y-r*.5);c.moveTo(x-f*r*.7,y+r*.55);c.quadraticCurveTo(x,y+r*.8,x+f*r*.7,y+r*.55);c.stroke();
  c.fillStyle=`rgba(255,40,30,${.8*A})`;for(const ex of[-.42,.48]){c.beginPath();c.arc(x+f*r*(ex*.9),y-r*.18,r*.06,0,7);c.fill()}}
 c.restore()};
// --- Held: Detailebene ---
const _heroOld=hero;
hero=function(c,J0,t,o={}){const J=pullHead(J0,.55);_heroOld(c,J,t,o);{const h=J.h,A=o.a==null?1:o.a;brush(c,SP([J.chest,J.neck,lerp2(J.neck,J.head,.7)],4),{w:h*.085,col:o.col||INK,a:A,dry:.15,seed:599,tin:.1,tout:.05,nb:8})}const h=J.h,f=J.f,A=o.a==null?1:o.a,ad=(P,dx,dy)=>[P[0]+f*dx*h,P[1]+dy*h];if(h<150)return;const lw=Math.max(.8,h*.0022);c.save();c.lineCap='round';
 // Mecha-Arm: Panzerplatten, Kolben, Bolzen
 const s=J.shB,e=J.elB,w=J.haB;for(const[p,q,sd]of[[s,e,1],[e,w,2]]){const L=Math.hypot(q[0]-p[0],q[1]-p[1]),ang=Math.atan2(q[1]-p[1],q[0]-p[0]);c.save();c.translate(p[0],p[1]);c.rotate(ang);
  const g=c.createLinearGradient(0,-h*.03,0,h*.03);g.addColorStop(0,`rgba(110,104,96,${.5*A})`);g.addColorStop(.3,`rgba(26,25,24,${A})`);g.addColorStop(1,`rgba(6,6,6,${A})`);c.fillStyle=g;
  c.beginPath();c.roundRect(L*.1,-h*.016,L*.78,h*.032,h*.01);c.fill();c.strokeStyle=`rgba(${PALE},${.28*A})`;c.lineWidth=lw;for(let k=1;k<4;k++){c.beginPath();c.moveTo(L*(.1+k*.2),-h*.014);c.lineTo(L*(.1+k*.2),h*.012);c.stroke()}
  c.strokeStyle=`rgba(170,170,165,${.4*A})`;c.lineWidth=lw;c.beginPath();c.moveTo(L*.15,h*.021);c.lineTo(L*.75,h*.021);c.stroke();
  c.fillStyle=`rgba(200,160,80,${.7*A})`;for(const u of[.14,.82]){c.beginPath();c.arc(L*u,-h*.006,h*.0028,0,7);c.fill()}c.restore()}
 c.fillStyle=`rgba(${BLL},${.9*A})`;c.beginPath();c.arc(e[0],e[1],h*.008,0,7);c.fill();c.save();c.globalCompositeOperation='lighter';const eg=c.createRadialGradient(e[0],e[1],0,e[0],e[1],h*.03);eg.addColorStop(0,`rgba(255,40,30,${.5*A})`);eg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=eg;c.fillRect(e[0]-h*.03,e[1]-h*.03,h*.06,h*.06);c.restore();
 // Mantel: Schraffur-Falten (Seinen-Strich) im Randlicht
 c.strokeStyle=`rgba(${PALE},${.08*A})`;c.lineWidth=lw;const R=rng(7);for(let k=0;k<26;k++){const u=k/26;const p=[lerp(J.chest[0],J.hip[0],u)-f*h*(.07+R()*.04),lerp(J.chest[1],J.hip[1],u)+u*h*.08];c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]-f*h*(.03+R()*.03),p[1]+h*(.04+R()*.05));c.stroke()}
 // Stoff-Fetzen am Saum
 const hem=[(J.knF[0]+J.knB[0])/2,Math.max(J.knF[1],J.knB[1])+h*.08];for(let k=0;k<9;k++){const x0=hem[0]-f*h*(.02+k*.035),y0=hem[1]-h*.02+hash(k)*h*.03,l=h*(.05+hash(k*3)*.08),sw=Math.sin(t*6+k)*h*.012;
  brush(c,SP([[x0,y0],[x0-f*h*.03+sw,y0+l*.5],[x0-f*h*.05+sw*2,y0+l]],3),{w:h*.012,col:INK,a:A,dry:.4,seed:800+k,tin:.02,tout:.9,nb:4})}
 // Maske: Goldkante + Atemfilter
 const hd=J.head,mx=hd[0]+f*h*.02,my=hd[1]+h*.022;c.strokeStyle=`rgba(205,165,80,${.85*A})`;c.lineWidth=lw*1.3;c.beginPath();c.ellipse(mx,my-h*.004,h*.036,h*.02,0,Math.PI*1.02,Math.PI*1.98);c.stroke();
 
 // Hutgeflecht-Ring
 const hb=ad(hd,0,-.045);c.strokeStyle=`rgba(${PALE},${.12*A})`;c.lineWidth=lw;for(let k=1;k<5;k++){c.beginPath();c.moveTo(...ad(hb,-.24*k/5,-.1+.15*k/5));c.quadraticCurveTo(...ad(hb,0,-.1+.17*k/5),...ad(hb,.24*k/5,-.1+.145*k/5));c.stroke()}
 c.restore()};
// --- Augen-Glühen & Klingen-Funkeln: Blutspritzer auf der Linse realistischer ---
lensBlood=function(c,t){if(t<9.42||t>11.6)return;const T=t-9.42;const R=rng(1300);const a=Math.min(1,T*12)*(1-ss(11.0,11.6,t));c.save();
 for(let i=0;i<11;i++){const x=R()*1080,y=R()*1500+100,r=10+R()*40,sp=.5+R(),seed=1300+i;const run=Math.min(700,T*T*110*sp);
  // Rinnspur, nach unten dünner
  if(run>4){const g=c.createLinearGradient(0,y,0,y+run);g.addColorStop(0,`rgba(${BL},${.8*a})`);g.addColorStop(1,`rgba(90,0,6,${.55*a})`);c.fillStyle=g;c.beginPath();c.moveTo(x-r*.22,y);c.quadraticCurveTo(x-r*.12+Math.sin(i)*6,y+run*.6,x-r*.05,y+run);c.lineTo(x+r*.05,y+run);c.quadraticCurveTo(x+r*.1,y+run*.6,x+r*.22,y);c.fill();c.beginPath();c.ellipse(x,y+run,r*.13,r*.17,0,0,7);c.fill()}
  // unregelmäßiger Fleck
  const Q=rng(seed);c.fillStyle=`rgba(${BL},${.82*a})`;c.beginPath();for(let k=0;k<=18;k++){const an=k/18*Math.PI*2,rr=r*(.75+Q()*.45);const px=x+Math.cos(an)*rr,py=y+Math.sin(an)*rr*.85;k?c.lineTo(px,py):c.moveTo(px,py)}c.fill();
  for(let k=0;k<7;k++){const an=Q()*7,dd=r*(1.1+Q()*1.6);c.beginPath();c.arc(x+Math.cos(an)*dd,y+Math.sin(an)*dd,1+Q()*r*.12,0,7);c.fill()}
  c.fillStyle=`rgba(60,0,4,${.45*a})`;c.beginPath();c.ellipse(x+r*.15,y+r*.2,r*.55,r*.45,0,0,7);c.fill();
  c.fillStyle=`rgba(255,190,180,${.35*a})`;c.beginPath();c.ellipse(x-r*.3,y-r*.32,r*.16,r*.07,-.6,0,7);c.fill()}
 c.restore()};
// --- Init erweitern ---
const _initOld=init;init=function(){_initOld();bakeMoon();FOG1=bakeFog(3);FOG2=bakeFog(19);bakeGrain();SMALL=mk(270,480)};
const _drawOld=drawScene;drawScene=function(c,t){MOONS=[];_drawOld(c,t);
 // Nebel: zwei Schichten, gegeneinander driftend, stärker am Boden
 const fogA=t>=11.6&&t<15.4?.35:.75;c.save();for(const[F,sp,al,y0]of[[FOG1,22,.38,240],[FOG2,-14,.3,0]]){const off=((t*sp)%W+W)%W;c.globalAlpha=al*fogA;c.drawImage(F,off-W,y0,W,H);c.drawImage(F,off,y0,W,H)}c.restore();
 // Lichtstrahlen vom Mond
 for(const[mx,my,mr,ma]of MOONS){c.save();c.globalCompositeOperation='lighter';const R=rng(5);for(let k=0;k<22;k++){const an=R()*Math.PI*2+t*.02,len=mr*(2.2+R()*2.5),wd=.03+R()*.05,al=(.035+R()*.05)*ma*(.7+.3*Math.sin(t*1.3+k));
   const g=c.createRadialGradient(mx,my,mr*.95,mx,my,len);g.addColorStop(0,`rgba(200,40,30,${al})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.moveTo(mx,my);c.arc(mx,my,len,an-wd,an+wd);c.closePath();c.fill()}c.restore()}};
// --- Post: Glühen, Korn, Papier, Vignette, leichte Farbsäume ---
window.postFX=function(c,t){c.save();c.setTransform(1,0,0,1,0,0);
 const s=SMALL.getContext('2d');s.globalCompositeOperation='source-over';s.filter='none';s.drawImage(c.canvas,0,0,270,480);s.globalCompositeOperation='multiply';s.drawImage(SMALL,0,0);s.globalCompositeOperation='source-over';
 c.globalCompositeOperation='lighter';c.globalAlpha=.42;c.filter='blur(14px)';c.drawImage(SMALL,0,0,W,H);c.globalAlpha=.25;c.filter='blur(40px)';c.drawImage(SMALL,0,0,W,H);c.filter='none';
 // Farbsaum: rot nach außen versetzt
 c.globalCompositeOperation='screen';c.globalAlpha=.07;c.drawImage(c.canvas,-4,-3,W+8,H+6);
 c.globalCompositeOperation='overlay';c.globalAlpha=.10;c.drawImage(PAPER,0,0,W,H);c.globalAlpha=.16;c.drawImage(GRAINS[Math.floor(t*24)%4],0,0,W,H);
 c.globalCompositeOperation='source-over';c.globalAlpha=1;const vg=c.createRadialGradient(540,900,500,540,960,1250);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=vg;c.fillRect(0,0,W,H);
 // Letterbox-Flackern minimal
 const fl=1+Math.sin(t*37)*.008+(hash(Math.floor(t*24))-.5)*.02;if(fl<1){c.fillStyle=`rgba(0,0,0,${1-fl})`;c.fillRect(0,0,W,H)}
 c.restore()};
