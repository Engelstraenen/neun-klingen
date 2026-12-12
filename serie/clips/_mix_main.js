// ================= CLIP 4: 血墨 · BLUT & TUSCHE (Mix Sumi-e + Seinen-Manga, einzige Farbe: Blutrot) =================
window.SHUTTER=0.9;
const BL='150,8,14',BLL='210,26,30';
let DARK,GRAVE,LIVE2;
function camWrap(c,s,cx,cy,r,fn){c.save();c.translate(540,960);c.rotate(r||0);c.scale(s,s);c.translate(-cx,-cy);fn();c.restore()}
// ---------- Dunkles Papier ----------
function makeDark(){DARK=mk();const c=DARK.getContext('2d');const g=c.createRadialGradient(540,900,80,540,960,1250);g.addColorStop(0,'#24201c');g.addColorStop(.6,'#12100e');g.addColorStop(1,'#040404');c.fillStyle=g;c.fillRect(0,0,W,H);
 const sm=mk(270,480),sx=sm.getContext('2d'),id=sx.createImageData(270,480);for(let y=0;y<480;y++)for(let x=0;x<270;x++){const v=fbm(x/30,y/30,7,5),i=(y*270+x)*4;id.data[i]=id.data[i+1]=id.data[i+2]=v>.5?200:0;id.data[i+3]=Math.abs(v-.5)*70}
 sx.putImageData(id,0,0);c.globalAlpha=.5;c.drawImage(sm,0,0,W,H);c.globalAlpha=1;const R=rng(17);
 for(let i=0;i<3500;i++){const x=R()*W,y=R()*H,l=8+R()*36,a=R()*6;c.strokeStyle=R()<.5?`rgba(200,185,160,${.015+R()*.03})`:`rgba(0,0,0,${.05+R()*.06})`;c.lineWidth=.5+R();c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l*.5+R()*5,y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}}
// ---------- Regen ----------
const RN=(()=>{const R=rng(8),a=[];for(let i=0;i<320;i++)a.push({x:R()*1500-250,y:R()*2400,v:1700+R()*1500,l:40+R()*90,w:.6+R()*1.6,a:.07+R()*.22,z:R()});return a})();
function rainAt(c,T,dens=1,col=PALE,big=0,freeze=false){c.save();c.lineCap='round';for(let i=0;i<RN.length*dens;i++){const r=RN[i];const y=((r.y+T*r.v)%2400)-220,x=r.x+y*.2;const sc=1+r.z*big*2.4;
 c.strokeStyle=`rgba(${col},${r.a*(big?1.3:1)})`;c.lineWidth=r.w*sc;c.beginPath();c.moveTo(x,y);c.lineTo(x+r.l*.2*sc*(freeze?.15:1),y+r.l*sc*(freeze?.15:1));c.stroke()}c.restore()}
function rainT(t){return t<8.4?t:t<9.4?8.4+(t-8.4)*.03:8.43+(t-9.4)}
// ---------- Friedhof der Schwerter (gecacht, 1.5x) ----------
const GND=1470;
function makeGrave(){GRAVE=mk(1620,2880);const c=GRAVE.getContext('2d');c.scale(1.5,1.5);const R=rng(23);
 // Nebelbänder hinten
 for(let k=0;k<4;k++){const g=c.createLinearGradient(0,1180+k*60,0,1420+k*60);g.addColorStop(0,`rgba(${PALE},0)`);g.addColorStop(.5,`rgba(${PALE},${.05+k*.015})`);g.addColorStop(1,`rgba(${PALE},0)`);c.fillStyle=g;c.fillRect(0,1180+k*60,W,260)}
 // ferne Stelen
 for(let i=0;i<9;i++){const x=40+i*120+R()*50,hh=120+R()*200,ww=40+R()*40,y=GND-30-R()*50;c.fillStyle=`rgba(${INK},${.45+R()*.3})`;c.beginPath();c.moveTo(x-ww/2,y);c.lineTo(x-ww/2,y-hh);c.quadraticCurveTo(x,y-hh-ww*.4,x+ww/2,y-hh);c.lineTo(x+ww/2,y);c.fill();
  brush(c,SP([[x-ww/2,y],[x-ww/2,y-hh]],3),{w:6,a:.7,dry:.6,seed:i*3,nb:3});brush(c,SP([[x+ww/2,y-hh],[x+ww/2,y]],3),{w:5,col:PALE,a:.12,dry:.7,seed:i*3+1,nb:3})}
 // Boden
 const gg=c.createLinearGradient(0,GND-40,0,H);gg.addColorStop(0,'rgba(5,5,5,.0)');gg.addColorStop(.15,'rgba(5,5,5,.92)');gg.addColorStop(1,'rgba(2,2,2,1)');c.fillStyle=gg;c.fillRect(0,GND-40,W,H);
 brush(c,SP([[-60,GND+8],[300,GND-6],[700,GND+10],[1160,GND-4]],8),{w:46,a:.95,dry:.55,seed:61,tin:.02,tout:.3});
 // Schwerter im Boden
 const sw=[];for(let i=0;i<46;i++)sw.push({d:R(),x:R()*1160-40,a:(R()-.5)*.7,L:180+R()*260,cl:R()<.35,s:R()*99|0});sw.sort((a,b)=>a.d-b.d);
 for(const s of sw){const sc=.45+s.d*.85,gy=GND-30+s.d*260,L=s.L*sc;const tip=[s.x,gy],top=[s.x+Math.sin(s.a)*L,gy-Math.cos(s.a)*L];const alpha=.55+s.d*.45;
  pen(c,[tip,top],7*sc,.05,.0,`rgba(${INK},${alpha})`);c.strokeStyle=`rgba(${PALE},${.12+s.d*.1})`;c.lineWidth=1.2*sc;c.beginPath();c.moveTo(tip[0]+2*sc,tip[1]);c.lineTo(top[0]+2*sc,top[1]);c.stroke();
  const nx=Math.cos(s.a),ny=Math.sin(s.a);pen(c,[[top[0]-nx*16*sc,top[1]-ny*16*sc],[top[0]+nx*16*sc,top[1]+ny*16*sc]],6*sc,0,0,`rgba(${INK},${alpha})`);
  const ht=[top[0]+Math.sin(s.a)*60*sc,top[1]-Math.cos(s.a)*60*sc];pen(c,[top,ht],10*sc,0,.1,`rgba(${INK},${alpha})`);
  if(s.cl){const pts=[];for(let k=0;k<6;k++)pts.push([ht[0]+k*9*sc+Math.sin(k*1.3+s.s)*8*sc,ht[1]+k*22*sc]);brush(c,SP(pts,4),{w:14*sc,a:alpha*.85,dry:.65,seed:s.s,tout:.7,nb:5})}}
 // toter Baum links
 const tr=[[-60,GND+40],[40,1200],[20,900],[90,620],[60,380]];brush(c,SP(tr,8),{w:70,a:.97,dry:.5,seed:71,tin:.02,tout:.4});
 for(let k=0;k<7;k++){const b=SP(tr,8),p=b[8+k*4]||b[b.length-1];const ex=p[0]+120+R()*260,ey=p[1]-60-R()*200;brush(c,SP([p,[lerp(p[0],ex,.5),lerp(p[1],ey,.5)+30],[ex,ey]],6),{w:22-k*2,a:.95,dry:.5,seed:80+k,tin:.02,tout:.8});
  for(let j=0;j<3;j++){const q=[lerp(p[0],ex,.5+j*.15),lerp(p[1],ey,.5+j*.15)];brush(c,SP([q,[q[0]+40+R()*60,q[1]-30-R()*60]],3),{w:6,a:.9,dry:.5,seed:90+k*3+j,tout:.8,nb:3})}}
 // Seil mit Fetzen am Ast
 brush(c,SP([[230,520],[236,640],[228,760]],5),{w:5,a:.9,dry:.4,seed:99,nb:3});brush(c,SP([[228,760],[220,800],[240,850]],4),{w:26,a:.85,dry:.7,seed:98,tout:.8})}
function moon(c,t,r,cx=540,cy=930,a=1){if(r<=0)return;c.save();c.globalAlpha=a;
 const hg=c.createRadialGradient(cx,cy,r*.8,cx,cy,r*2.2);hg.addColorStop(0,`rgba(${BL},.28)`);hg.addColorStop(1,`rgba(${BL},0)`);c.fillStyle=hg;c.fillRect(cx-r*2.3,cy-r*2.3,r*4.6,r*4.6);
 const g=c.createRadialGradient(cx-r*.25,cy-r*.25,r*.1,cx,cy,r);g.addColorStop(0,'rgb(176,22,24)');g.addColorStop(.7,'rgb(120,8,12)');g.addColorStop(1,'rgb(70,2,6)');c.fillStyle=g;c.beginPath();c.arc(cx,cy,r,0,7);c.fill();
 c.save();c.beginPath();c.arc(cx,cy,r,0,7);c.clip();for(let k=0;k<7;k++){const yy=cy-r+k*r*.3+hash(k)*20;brush(c,SP([[cx-r,yy],[cx,yy+hash(k*3)*30-15],[cx+r,yy+10]],5),{w:r*(.12+hash(k*5)*.1),col:'60,0,4',a:.35,dry:.7,seed:1800+k,tin:.2,tout:.4,nb:8})}
 for(let k=0;k<5;k++){wash(c,cx+(hash(k*7)-.5)*r*1.2,cy+(hash(k*9)-.5)*r*1.2,r*(.12+hash(k)*.15),r*(.1+hash(k*2)*.1),.35,1810+k,'50,0,4')}c.restore();
 c.strokeStyle=`rgba(${BLL},.35)`;c.lineWidth=3;c.beginPath();c.arc(cx,cy,r-2,Math.PI*1.05,Math.PI*1.6);c.stroke();
 for(let k=0;k<4;k++){const x=((t*22+k*390)%1700)-350,y=cy-r*.55+k*r*.42;brush(c,SP([[x-340,y+16],[x,y-6],[x+340,y+12]],6),{w:22+k*9,a:.85,dry:.6,seed:300+k,tin:.15,tout:.5,wet:.6})}c.restore()}
// ---------- Held als Tusche-Silhouette mit Randlicht ----------
function hero(c,J,t,o={}){const h=J.h,f=J.f,ad=(P,dx,dy)=>[P[0]+f*dx*h,P[1]+dy*h],wind=o.wind==null?1:o.wind,A=o.a==null?1:o.a,col=o.col||INK,rim=o.rim==null?.5:o.rim;
 // roter Schal
 const nk=J.neck;for(const[k0,wd]of[[0,.065],[1,.045]]){const pts=[];for(let i=0;i<=9;i++){const u=i/9;pts.push([nk[0]-f*u*h*(.75+k0*.15)*wind,nk[1]+u*h*(.05+k0*.08)+Math.sin(t*6.5-u*5+k0*2)*u*h*.07])}
  brush(c,SP(pts,4),{w:h*wd,col:BL,a:.95*A,dry:.55,seed:500+k0,tin:.03,tout:.6,wet:.7});brush(c,SP(pts.slice(0,7),4),{w:h*wd*.5,col:BLL,a:.35*A,dry:.7,seed:510+k0,tout:.6})}
 // Mechanik-Arm (hinten)
 const mA=[J.shB,J.elB,J.haB];brush(c,SP(mA,4),{w:h*.06,col,a:A,dry:.25,seed:520,tin:.02,tout:.05,wet:.9});
 c.strokeStyle=`rgba(${PALE},${.35*rim*A})`;c.lineWidth=Math.max(1,h*.003);c.beginPath();c.moveTo(...ad(mA[0],-.01,-.02));c.lineTo(...ad(mA[1],-.01,-.02));c.lineTo(...ad(mA[2],-.01,-.015));c.stroke();
 c.fillStyle=`rgba(${BLL},${.8*A})`;c.beginPath();c.arc(mA[1][0],mA[1][1],h*.006,0,7);c.fill();
 // Beine (weite Hakama, Wickelbänder)
 for(const[hp,kn,ft,sd]of[[J.hpB,J.knB,J.ftB,530],[J.hpF,J.knF,J.ftF,531]]){brush(c,SP([hp,kn,ad(ft,0,-.02)],6),{w:h*.11,col,a:A,dry:.3,seed:sd,tin:.05,tout:.12,wet:.9});
  brush(c,SP([ad(ft,-.03,-.01),ad(ft,.06,0)],3),{w:h*.035,col,a:A,dry:.15,seed:sd+5,nb:6})}
 // Mantel: Hauptmasse + Flatterschoß + Fetzen
 const hem=[(J.knF[0]+J.knB[0])/2,Math.max(J.knF[1],J.knB[1])+h*.1],fl=Math.sin(t*4.3)*h*.04*wind;
 brush(c,SP([ad(J.shB,-.02,0),ad(J.hip,-.11,0),[hem[0]-f*h*.3*wind+fl,hem[1]-h*.05+fl*.5]],8),{w:h*.2,col,a:A,dry:.5,seed:540,tin:.05,tout:.4,wet:.85,press:u=>.5+.8*u});
 for(let k=0;k<4;k++)brush(c,SP([ad(J.hip,-.1,.05+k*.02),[hem[0]-f*h*(.32+k*.05)*wind+fl*1.3,hem[1]+h*(-.02+k*.03)+fl]],4),{w:h*.03,col,a:A*.9,dry:.6,seed:545+k,tin:.1,tout:.8,nb:5});
 brush(c,SP([ad(J.neck,0,.01),J.chest,J.hip,hem],10),{w:h*.22,col,a:A,dry:.35,seed:541,tin:.03,tout:.15,wet:.92,press:u=>.6+.55*u});
 // Saya + Klinge
 const kd=o.drawn||0;const hilt=ad(J.hip,.06,-.03),se=[hilt[0]-f*h*.47,hilt[1]+h*.15];brush(c,SP([hilt,se],3),{w:h*.026,col,a:A,dry:.1,seed:550,tin:.01,tout:.03,nb:5});
 // vorderer Arm / Ärmel
 brush(c,SP([J.shF,ad(J.elF,0,.02),J.haF],6),{w:h*.1,col,a:A,dry:.4,seed:560,tin:.08,tout:.2,wet:.85});brush(c,SP([ad(J.elF,-.01,.04),ad(J.elF,-.06,.14+Math.sin(t*5)*.02)],4),{w:h*.06,col,a:A*.9,dry:.6,seed:561,tout:.7});
 if(kd>0){const ba=J.a.blade,L=h*.62*kd,dx=Math.sin(ba*D2R)*f,dy=Math.cos(ba*D2R);const tip=[J.haF[0]+dx*L,J.haF[1]+dy*L];brush(c,SP([[J.haF[0]-dx*h*.1,J.haF[1]-dy*h*.1],J.haF],2),{w:h*.026,col,a:A,dry:.1,seed:562,nb:4});
  c.strokeStyle=o.bladeCol||`rgba(${PALE},${.9*A})`;c.lineWidth=Math.max(1.5,h*.009);c.lineCap='round';c.beginPath();c.moveTo(...J.haF);c.lineTo(...tip);c.stroke();
  if(o.bloody){c.strokeStyle=`rgba(${BLL},${.85*A})`;c.lineWidth=Math.max(1,h*.006);c.beginPath();c.moveTo(lerp(J.haF[0],tip[0],.3),lerp(J.haF[1],tip[1],.3));c.lineTo(lerp(J.haF[0],tip[0],.95),lerp(J.haF[1],tip[1],.95));c.stroke()}}
 else brush(c,SP([ad(hilt,-.01,0),ad(hilt,.1,-.035)],2),{w:h*.028,col,a:A,dry:.15,seed:563,nb:4});
 // Kopf: weiße Haare, Maske, Augen, Hut
 const hd=J.head;for(let k=0;k<10;k++){const pts=[];for(let m=0;m<=6;m++){const v=m/6;pts.push([hd[0]-f*(h*.01+v*h*(.17+k*.012))*wind,hd[1]-h*.02+k*h*.006+v*h*(.03+k*.01)+Math.sin(t*7-v*4+k)*v*h*.02])}
  brush(c,SP(pts,4),{w:h*(.012+hash(k)*.01),col:PALE,a:(.5+hash(k*3)*.35)*A,dry:.55,seed:570+k,tin:.05,tout:.7,nb:4})}
 c.fillStyle=`rgba(${col},${A})`;c.beginPath();c.ellipse(hd[0]+f*h*.01,hd[1],h*.045,h*.055,0,0,7);c.fill();
 const eg=(o.glow==null?1:o.glow)*A;if(eg>0){c.save();c.globalCompositeOperation='lighter';const ex=hd[0]+f*h*.03,ey=hd[1]-h*.018;const g=c.createRadialGradient(ex,ey,0,ex,ey,h*.06);g.addColorStop(0,`rgba(255,60,50,${.9*eg})`);g.addColorStop(.3,`rgba(${BLL},${.35*eg})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(ex-h*.06,ey-h*.06,h*.12,h*.12);
  c.fillStyle=`rgba(255,120,100,${eg})`;c.beginPath();c.ellipse(ex,ey,h*.012,h*.0035,0,0,7);c.fill();c.restore()}
 c.strokeStyle=`rgba(${PALE},${.4*A*rim})`;c.lineWidth=Math.max(1,h*.003);c.beginPath();c.moveTo(...ad(hd,-.025,-.004));c.lineTo(...ad(hd,.05,-.008));c.stroke();
 const hb=ad(hd,0,-.045);c.fillStyle=`rgba(${col},${A})`;c.beginPath();c.moveTo(...ad(hb,-.24,.05));c.quadraticCurveTo(...ad(hb,-.05,-.03),...ad(hb,0,-.1));c.quadraticCurveTo(...ad(hb,.05,-.03),...ad(hb,.24,.045));c.quadraticCurveTo(...ad(hb,0,.075),...ad(hb,-.24,.05));c.fill();
 brush(c,SP([ad(hb,-.25,.05),ad(hb,-.05,.0),ad(hb,.12,.0),ad(hb,.25,.045)],6),{w:h*.022,col,a:A,dry:.6,seed:580,tin:.05,tout:.3});
 c.strokeStyle=`rgba(${PALE},${.28*A*rim})`;c.lineWidth=Math.max(1,h*.0025);for(let k=0;k<7;k++){const u=k/6;c.beginPath();c.moveTo(...ad(hb,0,-.095));c.lineTo(...ad(hb,-.22+u*.44,.045));c.stroke()}
 // Randlicht Schulter/Rücken
 brush(c,SP([ad(J.neck,-.05,.01),ad(J.chest,-.1,.02),ad(J.hip,-.12,.02)],5),{w:h*.008,col:PALE,a:.45*A*rim,dry:.5,seed:590,nb:3,tout:.6})}
// ---------- Assassine ----------
function asn(c,J,t,o={}){const h=J.h,f=J.f,ad=(P,dx,dy)=>[P[0]+f*dx*h,P[1]+dy*h],A=o.a==null?1:o.a,col=o.col||INK;
 for(const[hp,kn,ft,sd]of[[J.hpB,J.knB,J.ftB,600],[J.hpF,J.knF,J.ftF,601]])brush(c,SP([hp,kn,ft],5),{w:h*.07,col,a:A,dry:.3,seed:sd,tin:.05,tout:.15,wet:.9});
 const fl=Math.sin(t*7+(o.ph||0))*h*.05;const back=o.back||[-f,0];
 for(let k=0;k<5;k++)brush(c,SP([ad(J.chest,-.02,0),[J.hip[0]+back[0]*h*(.25+k*.07)+fl,J.hip[1]+back[1]*h*.3+h*(.02+k*.05)+fl*.5]],5),{w:h*(.12-k*.015),col,a:A,dry:.6,seed:610+k,tin:.05,tout:.7,wet:.8});
 brush(c,SP([J.neck,J.chest,J.hip,ad(J.hip,0,.12)],8),{w:h*.17,col,a:A,dry:.35,seed:620,tin:.04,tout:.3,wet:.9});
 brush(c,SP([J.shB,J.elB,J.haB],5),{w:h*.06,col,a:A,dry:.4,seed:621});brush(c,SP([J.shF,J.elF,J.haF],5),{w:h*.065,col,a:A,dry:.4,seed:622});
 if(o.blade!==false){const bt=ad(J.haF,.22,-.06);c.strokeStyle=`rgba(${PALE},${.85*A})`;c.lineWidth=Math.max(1.2,h*.008);c.beginPath();c.moveTo(...J.haF);c.lineTo(...bt);c.stroke()}
 const hd=J.head;brush(c,SP([ad(hd,-.07,.07),ad(hd,-.07,-.05),ad(hd,0,-.09),ad(hd,.065,-.04),ad(hd,.065,.05)],6),{w:h*.07,col,a:A,dry:.3,seed:630,tin:.05,tout:.3,wet:.9});
 if(!o.noMask)maskSmall(c,hd[0]+f*h*.012,hd[1]+h*.004,h*.042,f,A,o.split||0)}
function maskSmall(c,x,y,r,f,A,split){for(const sd of(split>0?[-1,1]:[0])){c.save();if(sd){c.beginPath();c.rect(x+(sd<0?-r*3:0),y-r*3,r*3,r*6);c.clip();c.translate(sd*split*r*1.6,split*split*r*3);c.translate(x,y);c.rotate(sd*split*.9);c.translate(-x,-y)}
 c.fillStyle=`rgba(${PALE},${.92*A})`;c.beginPath();c.ellipse(x,y,r,r*1.3,f*.12,0,7);c.fill();c.fillStyle=`rgba(${INK},${.25*A})`;c.beginPath();c.ellipse(x+f*r*.35,y+r*.2,r*.55,r*1.05,f*.12,-1.2,1.7);c.fill();
 c.fillStyle=`rgba(${INK},${A})`;for(const ex of[-.42,.48]){const g=Math.sign(ex);c.beginPath();c.moveTo(x+f*r*(ex+g*.33),y-r*.34);c.lineTo(x+f*r*(ex-g*.24),y-r*.08);c.lineTo(x+f*r*(ex-g*.2),y+r*.04);c.lineTo(x+f*r*(ex+g*.33),y-r*.2);c.fill()}
 c.strokeStyle=`rgba(${BLL},${.8*A})`;c.lineWidth=Math.max(1,r*.07);c.beginPath();c.moveTo(x+f*r*.45,y-r*.02);c.lineTo(x+f*r*.42,y+r*.7);c.stroke();c.restore()}
 if(split>0){c.save();c.globalAlpha=A;splat(c,x,y,10,r*2.5*Math.min(1,split*3),77,.9);c.restore()}}
// ---------- Blut ----------
function bloodArc(c,pts,prog,w,seed,a=1){brush(c,pts,{w,prog,col:BL,a:.95*a,dry:.55,seed,tin:.05,tout:.6,wet:.8});brush(c,pts,{w:w*.45,prog:prog*.95,col:BLL,a:.6*a,dry:.6,seed:seed+1,tout:.7})}
function bsplat(c,x,y,n,r,seed,prog,dx=0,dy=0,a=1){const R=rng(seed);for(let i=0;i<n;i++){const ang=R()*7,d=Math.pow(R(),.6)*r*prog,s=(1-d/(r+1))*10*R()+1.5;c.fillStyle=`rgba(${R()<.6?BL:BLL},${.9*a})`;c.beginPath();c.ellipse(x+Math.cos(ang)*d+dx*R()*prog,y+Math.sin(ang)*d*.7+dy*R()*prog,s,s*(.5+R()*.5),ang,0,7);c.fill()}}
// ---------- Pinsel-Panelrahmen ----------
function brushFrame(c,x,y,w,h,p,seed){const sides=[[[x,y],[x+w,y]],[[x+w,y],[x+w,y+h]],[[x+w,y+h],[x,y+h]],[[x,y+h],[x,y]]];sides.forEach((s,i)=>{const q=clamp(p*4-i);if(q>0)brush(c,SP([[s[0][0]+(hash(seed+i)-.5)*10,s[0][1]+(hash(seed+i*2)-.5)*10],s[1]],3),{w:9,prog:q,col:PALE,a:.85,dry:.45,seed:seed+i,tin:.02,tout:.1,nb:6})})}
// ---------- Panel A: Auge mit Narbe ----------
function eyeP(c,ox,oy,t){const T=t;c.save();c.translate(ox,oy);
 c.fillStyle='#2c2723';c.fillRect(0,0,960,520);gtone(c,0,0,960,520,(x,y)=>clamp(.15+Math.abs(x-430)/960*.9+(y<200?.4:0)),9,'#0b0a09');
 const g=c.createLinearGradient(0,0,0,260);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.45,'rgba(0,0,0,.92)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,960,260);
 brush(c,SP([[-40,95],[300,70],[700,60],[1000,85]],6),{w:70,a:1,dry:.45,seed:700,tin:.02,tout:.1});for(let k=0;k<20;k++)brush(c,SP([[k*52,10],[k*52+20,95]],2),{w:3,col:PALE,a:.12,dry:.6,seed:710+k,nb:2});
 for(let k=0;k<5;k++){const x0=620+k*70;const pts=[];for(let m=0;m<=5;m++){const v=m/5;pts.push([x0+v*(160+k*30)+Math.sin(T*2+k+v*3)*12,80+v*(200+hash(k)*160)])}brush(c,SP(pts,4),{w:9+hash(k*2)*7,col:PALE,a:.5,dry:.65,seed:720+k,tin:.05,tout:.85,nb:5})}
 brush(c,SP([[200,215],[330,175],[480,182],[650,205]],6),{w:40,a:1,dry:.45,seed:730,tin:.04,tout:.5});
 const op=key(T,[[3.2,.55],[3.55,.55],[3.75,1.05,'back'],[4.1,1]]);const ex=440,ey=300;
 c.save();c.beginPath();c.moveTo(250,ey+8);c.quadraticCurveTo(ex,ey-115*op,650,ey-10);c.quadraticCurveTo(ex,ey+55*op,250,ey+8);c.closePath();c.fillStyle=`rgba(${PALE},.5)`;c.fill();c.clip();
 const ig=ss(3.6,3.85,T);const ir=62;const rg=c.createRadialGradient(ex,ey-6,0,ex,ey-6,ir);rg.addColorStop(0,ig>0?`rgba(255,${130+90*ig},${90*ig},1)`:'#1a1414');rg.addColorStop(.35,ig>0?`rgba(${BLL},1)`:'#140d0d');rg.addColorStop(.85,`rgba(${BL},${.4+.6*ig})`);rg.addColorStop(1,'#050303');c.fillStyle=rg;c.beginPath();c.arc(ex,ey-6,ir,0,7);c.fill();
 c.strokeStyle=`rgba(0,0,0,.5)`;c.lineWidth=1.5;for(let k=0;k<24;k++){const a=k/24*7;c.beginPath();c.moveTo(ex+Math.cos(a)*18,ey-6+Math.sin(a)*18);c.lineTo(ex+Math.cos(a)*ir*.9,ey-6+Math.sin(a)*ir*.9);c.stroke()}
 c.fillStyle='#000';c.beginPath();c.ellipse(ex,ey-6,8,40,0,0,7);c.fill();c.fillStyle=`rgba(${PALE},.95)`;c.beginPath();c.ellipse(ex-24,ey-30,11,7,-.4,0,7);c.fill();
 const sh=c.createLinearGradient(0,ey-110,0,ey-20);sh.addColorStop(0,'rgba(0,0,0,.85)');sh.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=sh;c.fillRect(200,ey-120,500,100);c.restore();
 if(ig>0){c.save();c.globalCompositeOperation='lighter';const gg=c.createRadialGradient(ex,ey,0,ex,ey,260);gg.addColorStop(0,`rgba(255,40,30,${.55*ig})`);gg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gg;c.fillRect(ex-260,ey-260,520,520);c.restore()}
 brush(c,SP([[236,ey+14],[330,ey-95*op],[520,ey-105*op],[668,ey-8]],8),{w:30,a:1,dry:.3,seed:740,tin:.04,tout:.3});for(let k=0;k<7;k++){const u=.2+k*.1;brush(c,SP([[lerp(300,640,u),ey-100*op*Math.sin(u*3.1)-4],[lerp(300,640,u)+18,ey-118*op*Math.sin(u*3.1)-14]],2),{w:5,a:1,dry:.2,seed:745+k,nb:2,tout:.8})}
 brush(c,SP([[300,ey+30*op],[440,ey+50*op],[620,ey+15]],5),{w:7,a:.85,dry:.5,seed:750,nb:4});brush(c,SP([[280,ey-130],[450,ey-150],[630,ey-110]],5),{w:5,a:.6,dry:.6,seed:751,nb:3});
 // Narbe quer über Braue und Lid
 const sc=SP([[560,110],[575,230],[590,330],[610,470]],8);brush(c,sc,{w:12,col:PALE,a:.55,dry:.4,seed:760,tin:.1,tout:.2,nb:4});for(let k=0;k<6;k++){const p=sc[4+k*5]||sc[sc.length-1];brush(c,SP([[p[0]-16,p[1]-4],[p[0]+16,p[1]+4]],2),{w:4,col:PALE,a:.45,dry:.3,seed:770+k,nb:2})}
 // Maskenrand unten
 brush(c,SP([[-30,500],[400,470],[1000,480]],6),{w:110,a:1,dry:.3,seed:780,tin:.02,tout:.05});c.strokeStyle=`rgba(${PALE},.5)`;c.lineWidth=3;c.beginPath();c.moveTo(0,452);c.quadraticCurveTo(400,425,960,436);c.stroke();
 for(let k=0;k<6;k++){const ph=(T*.7+hash(k*3))%1;const x=180+hash(k)*640,y=200+ph*300;c.strokeStyle=`rgba(${PALE},${.5*(1-ph)})`;c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(x+2,y+24);c.stroke();c.fillStyle=`rgba(${PALE},${.7*(1-ph)})`;c.beginPath();c.arc(x+2,y+26,4,0,7);c.fill()}
 c.restore()}
// ---------- Panel B: Mechanik-Hand am Griff ----------
function handP(c,ox,oy,t){const T=t;c.save();c.translate(ox,oy);c.fillStyle='#0d0c0b';c.fillRect(0,0,960,620);gtone(c,0,0,960,620,(x,y)=>.0+.18*Math.max(0,1-Math.hypot(x-560,y-300)/500),9,`rgba(${PALE},.35)`);
 const ax=[[-60,560],[590,250]],hx=[[590,250],[1020,70]];const dir=[(ax[1][0]-ax[0][0]),(ax[1][1]-ax[0][1])];const dl=Math.hypot(...dir),ux=dir[0]/dl,uy=dir[1]/dl,nx=-uy,ny=ux;
 const gap=E.o(ss(4.55,4.8,T))*30;
 // Saya
 brush(c,SP([ax[0],[ax[1][0]-ux*gap,ax[1][1]-uy*gap]],3),{w:96,a:1,dry:.15,seed:800,tin:.0,tout:.0,nb:24,blunt:1});c.strokeStyle=`rgba(${PALE},.35)`;c.lineWidth=4;c.beginPath();c.moveTo(ax[0][0]+nx*-34,ax[0][1]+ny*-34);c.lineTo(ax[1][0]-ux*gap+nx*-34,ax[1][1]-uy*gap+ny*-34);c.stroke();
 c.strokeStyle=`rgba(${PALE},.15)`;c.lineWidth=12;c.beginPath();c.moveTo(ax[0][0]+nx*-20,ax[0][1]+ny*-20);c.lineTo(ax[1][0]-ux*gap+nx*-20,ax[1][1]-uy*gap+ny*-20);c.stroke();
 // Stahl im Spalt
 if(gap>1){const p0=[ax[1][0]-ux*gap,ax[1][1]-uy*gap];c.fillStyle=`rgba(${PALE},.95)`;c.beginPath();c.moveTo(p0[0]+nx*30,p0[1]+ny*30);c.lineTo(ax[1][0]+nx*30,ax[1][1]+ny*30);c.lineTo(ax[1][0]-nx*20,ax[1][1]-ny*20);c.lineTo(p0[0]-nx*20,p0[1]-ny*20);c.fill();
  const gl=ss(4.7,4.85,T)*(1-ss(4.9,5.2,T));if(gl>0){c.save();c.globalCompositeOperation='lighter';c.translate(ax[1][0]-ux*gap*.5+nx*-12,ax[1][1]-uy*gap*.5+ny*-12);c.fillStyle=`rgba(255,250,235,${gl})`;for(let k=0;k<4;k++){c.rotate(Math.PI/2+(k===0?.3:0));c.beginPath();c.moveTo(0,-5);c.lineTo(110*gl,0);c.lineTo(0,5);c.fill()}c.restore()}}
 // Tsuba
 c.save();c.translate(...ax[1]);c.rotate(Math.atan2(uy,ux));c.fillStyle='#050505';c.beginPath();c.ellipse(0,0,26,120,0,0,7);c.fill();c.strokeStyle=`rgba(${PALE},.55)`;c.lineWidth=3;c.stroke();
 c.fillStyle=`rgba(${PALE},.2)`;for(const yy of[-70,70]){c.beginPath();c.ellipse(0,yy,8,22,0,0,7);c.fill()}c.restore();
 // Griff mit Wicklung
 brush(c,SP(hx,3),{w:84,a:1,dry:.1,seed:810,tin:0,tout:0,nb:20,blunt:1});const hl=Math.hypot(hx[1][0]-hx[0][0],hx[1][1]-hx[0][1]);
 for(let s=40;s<hl-10;s+=46){const px=hx[0][0]+ux*s,py=hx[0][1]+uy*s;c.fillStyle=`rgba(${PALE},.55)`;c.beginPath();c.moveTo(px-ux*14,py-uy*14);c.lineTo(px+nx*24,py+ny*24);c.lineTo(px+ux*14,py+uy*14);c.lineTo(px-nx*24,py-ny*24);c.fill();c.fillStyle='#070606';c.beginPath();c.moveTo(px-ux*7,py-uy*7);c.lineTo(px+nx*12,py+ny*12);c.lineTo(px+ux*7,py+uy*7);c.lineTo(px-nx*12,py-ny*12);c.fill()}
 // Mechanik-Finger um den Griff
 const grip=key(T,[[4.2,0],[4.5,1,'o']]);for(let k=0;k<4;k++){const s=70+k*62;const bx=hx[0][0]+ux*s,by=hx[0][1]+uy*s;const segs=[[bx-nx*70,by-ny*70],[bx-nx*20,by-ny*20],[bx+nx*30,by+ny*30],[bx+nx*58-ux*12*grip,by+ny*58-uy*12*grip]];
  for(let j=0;j<3;j++){const a=segs[j],b=segs[j+1];c.save();c.translate((a[0]+b[0])/2,(a[1]+b[1])/2);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
   const g=c.createLinearGradient(0,-26,0,26);g.addColorStop(0,'#5a5650');g.addColorStop(.4,'#2a2826');g.addColorStop(1,'#0a0909');c.fillStyle=g;c.beginPath();c.roundRect(-L/2-6,-25,L+12,50,10);c.fill();c.strokeStyle='#000';c.lineWidth=3;c.stroke();
   c.strokeStyle=`rgba(${PALE},.55)`;c.lineWidth=2;c.beginPath();c.moveTo(-L/2,-19);c.lineTo(L/2,-19);c.stroke();c.strokeStyle='rgba(0,0,0,.8)';c.lineWidth=1;for(let q=0;q<5;q++){c.beginPath();c.moveTo(-L/2+q*L/5,6);c.lineTo(-L/2+q*L/5+8,22);c.stroke()}
   c.fillStyle='#0a0a0a';c.beginPath();c.arc(L/2+4,0,9,0,7);c.fill();c.fillStyle=`rgba(${PALE},.5)`;c.beginPath();c.arc(L/2+4,0,3,0,7);c.fill();c.restore()}}
 // Handrücken + Daumen auf der Tsuba
 c.save();const hb=[hx[0][0]+ux*160-nx*120,hx[0][1]+uy*160-ny*120];c.translate(...hb);c.rotate(Math.atan2(uy,ux));const g2=c.createLinearGradient(0,-60,0,60);g2.addColorStop(0,'#4a4640');g2.addColorStop(1,'#0b0a09');c.fillStyle=g2;c.beginPath();c.roundRect(-140,-60,280,120,26);c.fill();c.strokeStyle='#000';c.lineWidth=4;c.stroke();
 c.strokeStyle=`rgba(${PALE},.35)`;c.lineWidth=2;for(let k=0;k<4;k++){c.beginPath();c.moveTo(-110+k*62,-50);c.lineTo(-100+k*62,40);c.stroke()}c.fillStyle=`rgba(${BLL},${.6+.3*Math.sin(T*5)})`;c.beginPath();c.arc(-120,0,8,0,7);c.fill();c.restore();
 const th=E.o(ss(4.5,4.75,T));const tb=[ax[1][0]-nx*60+ux*40,ax[1][1]-ny*60+uy*40];brush(c,SP([[tb[0]+ux*60,tb[1]+uy*60],[tb[0]-ux*(10+th*18)+nx*10,tb[1]-uy*(10+th*18)+ny*10]],3),{w:46,a:1,dry:.1,seed:830,nb:8,blunt:.9});
 c.strokeStyle=`rgba(${PALE},.4)`;c.lineWidth=2;c.beginPath();c.moveTo(tb[0]+ux*55+nx*-18,tb[1]+uy*55+ny*-18);c.lineTo(tb[0]-ux*(10+th*18)+nx*-8,tb[1]-uy*(10+th*18)+ny*-8);c.stroke();
 // Regenperlen
 for(let k=0;k<16;k++){const x=hash(k*3)*960,y=hash(k*7)*620;c.fillStyle=`rgba(${PALE},.55)`;c.beginPath();c.arc(x,y,2+hash(k)*3,0,7);c.fill()}
 c.restore();sfxP(c,'チャキ',ox+800,oy+530,90,-.12,inv(4.6,4.8,T))}
function sfxP(c,txt,x,y,size,rot,prog,col=PALE){if(prog<=0)return;const s=E.back(clamp(prog*1.4));c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.font=`900 ${size}px NotoSC`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 c.strokeStyle='#000';c.lineWidth=size*.22;c.strokeText(txt,0,0);c.fillStyle=`rgb(${col})`;c.fillText(txt,0,0);c.restore()}
// ---------- Panel C: Masken in der Dunkelheit ----------
function masksP(c,ox,oy,t){const T=t;c.save();c.translate(ox,oy);c.fillStyle='#050505';c.fillRect(0,0,960,540);
 for(let k=0;k<4;k++){const x=((T*30+k*300)%1300)-200;wash(c,x,280+k*40,300,60,.0,k);const g=c.createRadialGradient(x,300,0,x,300,320);g.addColorStop(0,`rgba(${PALE},.06)`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-320,0,640,540)}
 const M=[[480,250,70],[220,300,52],[740,290,56],[90,380,34],[870,400,38],[360,420,30],[610,430,32]];
 M.forEach(([x,y,r],i)=>{const a=ss(5.2+i*.1,5.5+i*.1,T);if(a<=0)return;const yy=y+(1-a)*20;c.save();c.globalAlpha=a;brush(c,SP([[x-r*1.7,yy+r*1.8],[x-r*1.6,yy-r*1.1],[x,yy-r*1.9],[x+r*1.6,yy-r*1.1],[x+r*1.7,yy+r*1.8]],6),{w:r*.9,a:1,dry:.3,seed:900+i,tin:.05,tout:.2});
  maskSmall(c,x,yy,r,i%2?1:-1,1,0);c.restore()});
 c.restore()}
// ---------- Hiebkreis / Szene-Komposition ----------
const AS=[[-150,1],[-95,.8],[-35,1.05],[30,.85],[95,1],[150,.9]];
function asPos(i,u){const[ang,s]=AS[i];const a=(ang-90)*D2R;const r=lerp(1150,500,u);return[540+Math.cos(a)*r*1.05,1150+Math.sin(a)*r*.9,s]}
function rushScene(c,t,inv_,frz){// t: lokale Zeit
 const u=frz?1:E.o(ss(6.5,8.4,t));
 AS.forEach((_,i)=>{let[x,y,s]=asPos(i,u);let J;const f=x<540?1:-1;const T2=frz?8.4:t;
  if(frz==='fall'){const T=Math.max(0,t-9.9);y+=T*T*900+T*120;x+=f*-T*80}
  const v=[[40,100,-110,80,-110,-50,-40],[20,150,-60,40,-60,-80,-20],[55,80,-140,100,-130,-20,-70],[10,170,-30,60,-90,-40,-60],[35,120,-90,90,-40,-70,-30],[25,60,-160,30,-80,-90,-50]][i];J=rigFK(P({f,x,y,torso:v[0],head:-10,sF:v[1],eF:-15,sB:v[2],eB:-30,hF:v[3],kF:v[4],hB:v[5],kB:v[6]}),500*s);
  const dir=[540-x,1150-y];const dl=Math.hypot(...dir);
  asn(c,J,T2,{ph:i,back:[-dir[0]/dl*1.2,-dir[1]/dl*.6],split:frz?ss(9.4,10.2,t):0,col:inv_?INK:'14,12,11',noMask:false})})}
function heroCenter(c,t,phase){let pose;if(phase==='crouch')pose=P({x:540,y:1290,torso:26,head:-14,sF:40,eF:-88,sB:-30,eB:-35,hF:58,kF:-84,hB:-44,kB:-44});
 else pose=key(t,[[8.4,P({x:500,y:1330,torso:32,head:-16,sF:118,eF:4,sB:-62,eB:-20,hF:78,kF:-98,hB:-66,kB:-10,blade:112})],[11.6,P({x:504,y:1325,torso:28,head:-14,sF:112,eF:4,sB:-60,eB:-20,hF:76,kF:-96,hB:-64,kB:-12,blade:106})]]);
 hero(c,rigFK(pose,phase==='crouch'?1000:900),t,{drawn:phase==='crouch'?0:1,glow:1,col:INK,bloody:phase!=='crouch'&&t>9.4})}
// ---------- Klinge in Nahaufnahme mit Blut im Regen ----------
function bladeClose(c,t){const T=t-11.6;c.drawImage(DARK,0,0);const pan=E.io(clamp(T/1.8))*-320;c.save();c.translate(540,960);c.rotate(-.62);c.scale(1.75,1.75);c.translate(-540+pan*.6,-900);
 const y0=900;// Klinge von x=-200..1500
 const g=c.createLinearGradient(0,y0-70,0,y0+70);g.addColorStop(0,'#16151a');g.addColorStop(.25,'#5c5a5a');g.addColorStop(.48,'#2b2a2c');g.addColorStop(.52,'#8a8682');g.addColorStop(.8,'#c9c3b8');g.addColorStop(1,'#efe9dc');
 c.fillStyle=g;c.beginPath();c.moveTo(-200,y0-70);c.lineTo(1300,y0-62);c.quadraticCurveTo(1460,y0-40,1500,y0+40);c.lineTo(1300,y0+70);c.lineTo(-200,y0+72);c.closePath();c.fill();
 c.strokeStyle='#020202';c.lineWidth=5;c.stroke();
 // Hamon (wellige Härtelinie)
 c.strokeStyle=`rgba(${PALE},.55)`;c.lineWidth=3;c.beginPath();for(let x=-200;x<=1380;x+=6){const y=y0+28+Math.sin(x*.035)*9+Math.sin(x*.011)*6;x===-200?c.moveTo(x,y):c.lineTo(x,y)}c.stroke();
 c.fillStyle=`rgba(${PALE},.12)`;for(let k=0;k<40;k++){const x=hash(k)*1500-200;c.beginPath();c.ellipse(x,y0+40+Math.sin(x*.035)*9,14,4,0,0,7);c.fill()}
 c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=2;c.beginPath();c.moveTo(-200,y0-22);c.lineTo(1320,y0-18);c.stroke();
 // Spiegelung des roten Auges
 c.save();c.globalCompositeOperation='lighter';const rg=c.createRadialGradient(560,y0-10,0,560,y0-10,140);rg.addColorStop(0,`rgba(255,40,30,${.45+.15*Math.sin(T*6)})`);rg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=rg;c.beginPath();c.ellipse(560,y0-10,140,50,0,0,7);c.fill();c.restore();
 // Blut: Bahnen, die vom Regen verdünnt werden
 const wash_=clamp(T/1.8);for(let k=0;k<9;k++){const x0=80+k*140+hash(k)*60,L=120+hash(k*3)*240;const a=(1-wash_*.75)*(.6+hash(k*5)*.4);
  brush(c,SP([[x0,y0-50+hash(k*2)*30],[x0+L*.5,y0-10+hash(k)*20],[x0+L,y0+30+hash(k*4)*30]],6),{w:22+hash(k*6)*26,col:BL,a,dry:.5,seed:1000+k,tin:.1,tout:.6,wet:.8});
  brush(c,SP([[x0+10,y0-40],[x0+L*.4,y0]],3),{w:8,col:BLL,a:a*.7,dry:.5,seed:1010+k,nb:3})}
 // Tropfen an der Schneide sammeln sich und fallen
 for(let k=0;k<7;k++){const x=140+k*170+hash(k)*50;const ph=((T*.9+hash(k*9)*3)%1.2);const grow=Math.min(1,ph/.6);const yb=y0+72;
  if(ph<.6){c.fillStyle=`rgba(${BL},.95)`;c.beginPath();c.ellipse(x,yb+4*grow,5+5*grow,4+10*grow,0,0,7);c.fill()}
  else{const fy=Math.pow(ph-.6,2)*3200;c.fillStyle=`rgba(${BL},.95)`;c.beginPath();c.ellipse(x,yb+16+fy,7,14,0,0,7);c.fill();c.strokeStyle=`rgba(${BL},.4)`;c.lineWidth=3;c.beginPath();c.moveTo(x,yb);c.lineTo(x,yb+16+fy*.6);c.stroke()}}
 // Regentropfen schlagen auf
 for(let k=0;k<14;k++){const ph=((T*2.2+hash(k*13))%1);const x=hash(k*17)*1500-150,y=y0-40+hash(k*19)*90;if(ph<.25){const r=ph*120;c.strokeStyle=`rgba(${PALE},${.6*(1-ph*4)})`;c.lineWidth=2;c.beginPath();c.ellipse(x,y,r,r*.25,0,0,7);c.stroke();
  bsplat(c,x,y,4,30*ph*4,k*7+1,1,0,-20,.25)}}
 // Habaki + Tsuba links
 c.fillStyle='#0a0908';c.fillRect(-260,y0-90,80,180);c.strokeStyle=`rgba(${PALE},.4)`;c.lineWidth=3;c.strokeRect(-260,y0-90,80,180);c.restore();
 rainAt(c,rainT(t),.7,PALE,1)}
// ---------- Gebrochene Maske in der Pfütze ----------
function maskPuddle(c,t){const T=t-13.4;c.fillStyle='#050505';c.fillRect(0,0,W,H);const sc=key(T,[[0,1.08],[2,1.0,'o']]);c.save();c.translate(540,1000);c.scale(sc,sc);c.translate(-540,-1000);
 // Wasser: dunkle Spiegelung + Ringe
 const wg=c.createLinearGradient(0,0,0,H);wg.addColorStop(0,'#0a0909');wg.addColorStop(1,'#151210');c.fillStyle=wg;c.fillRect(-100,-100,W+200,H+200);
 const rg2=c.createRadialGradient(560,1000,100,560,1000,900);rg2.addColorStop(0,`rgba(${BL},.18)`);rg2.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=rg2;c.fillRect(-100,-100,W+200,H+200);
 for(let k=0;k<26;k++){const ph=((T*1.6+hash(k*7))%1);const x=hash(k*11)*1080,y=hash(k*13)*1920;const r=ph*90;c.strokeStyle=`rgba(${PALE},${.3*(1-ph)})`;c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,r,r*.45,0,0,7);c.stroke()}
 // Blut breitet sich im Wasser aus
 const sp=E.o(clamp(T/1.9));for(let k=0;k<6;k++){wash(c,560+(hash(k)-.5)*160+sp*(hash(k*3)-.5)*260,1090+(hash(k*5)-.5)*120+sp*hash(k*2)*160,60+sp*(150+k*30),30+sp*(70+k*12),.55,1100+k,k%2?BL:'110,6,10',hash(k)*3)}
 // Maske (zwei Hälften, leicht verschoben, halb im Wasser)
 for(const sd of[-1,1]){c.save();c.translate(540+sd*(22+sp*6),1000+sd*12);c.rotate(-.35+sd*.06);c.beginPath();c.rect(sd<0?-400:0,-500,400,1000);c.clip();
  c.fillStyle=`rgba(${PALE},.95)`;c.beginPath();c.ellipse(0,0,250,330,0,0,7);c.fill();gtone(c,-260,-340,260,340,(x,y)=>clamp((x+y*.3)/400-.1),9,'rgba(20,18,16,.9)');
  c.fillStyle='#000';for(const g of[-1,1]){c.beginPath();c.moveTo(g*190,-120);c.lineTo(g*45,-60);c.lineTo(g*40,-35);c.lineTo(g*185,-80);c.fill()}
  c.strokeStyle='#000';c.lineWidth=6;c.beginPath();c.moveTo(-60,170);c.lineTo(60,170);c.stroke();
  c.strokeStyle=`rgba(${BLL},.9)`;c.lineWidth=9;c.beginPath();c.moveTo(120,-40);c.lineTo(112,150);c.stroke();
  c.strokeStyle='#000';c.lineWidth=5;c.beginPath();c.ellipse(0,0,250,330,0,0,7);c.stroke();
  // Wasserlinie: untere Hälfte abgedunkelt
  const wl=c.createLinearGradient(0,60,0,330);wl.addColorStop(0,'rgba(10,9,8,0)');wl.addColorStop(.3,'rgba(10,9,8,.75)');wl.addColorStop(1,'rgba(10,9,8,.95)');c.fillStyle=wl;c.fillRect(-300,60,600,300);c.restore()}
 // Bruchkante mit Splittern
 c.strokeStyle='#000';c.lineWidth=7;c.beginPath();let px=540,py=600;c.moveTo(px,py);for(let k=0;k<9;k++){px+=(hash(k*3)-.5)*60;py+=90;c.lineTo(px,py)}c.stroke();
 bsplat(c,560,980,18,120,1200,1,0,0,.8);c.restore();rainAt(c,t,.8,PALE,1)}
// ---------- Kalligraphie + Siegel ----------
let SEAL2;function makeSeal2(){SEAL2=mk(220,220);const c=SEAL2.getContext('2d');c.fillStyle=`rgb(${RED})`;c.beginPath();c.roundRect(10,10,200,200,10);c.fill();c.globalCompositeOperation='destination-out';c.lineWidth=7;c.strokeStyle='#000';c.strokeRect(26,26,168,168);
 c.font="140px Brush";c.textAlign='center';c.textBaseline='middle';c.fillStyle='#000';c.fillText('斬',110,118);const R=rng(5);for(let i=0;i<600;i++){c.globalAlpha=R()*.6;c.beginPath();c.arc(R()*220,R()*220,R()*3.4,0,7);c.fill()}c.globalCompositeOperation='source-over'}
function calli2(c,t){const u=inv(16.8,18.4,t);if(u<=0)return;c.save();c.font="330px Brush";c.textAlign='center';c.textBaseline='middle';['血','墨'].forEach((ch,i)=>{const v=clamp(u*2-i);if(v<=0)return;const y=470+i*340;c.save();c.beginPath();c.rect(0,y-190,W,380*E.o(v)+1);c.clip();
 c.fillStyle=i===0?`rgba(${BL},.96)`:`rgba(${PALE},.85)`;c.fillText(ch,860,y);c.globalAlpha=.35;c.fillText(ch,864,y+4);c.restore();if(v<1)(i===0?bsplat:(cc,x,y,n,r,s)=>splat(cc,x,y,n,r,s,.8))(c,860+(hash(i)-.5)*80,y-190+380*v,6,40,i+90,1)});
 c.font="44px Brush";c.fillStyle=`rgba(${PALE},${.7*ss(18.2,18.9,t)})`;['雨','洗','刃'].forEach((ch,i)=>c.fillText(ch,690,430+i*58));c.restore();
 const su=inv(18.6,18.9,t);if(su>0){const s=lerp(1.5,1,E.o5(su));c.save();c.translate(860,1380);c.scale(s,s);c.rotate(.04);c.globalAlpha=Math.min(1,su*3)*.95;c.drawImage(SEAL2,-85,-85,170,170);c.restore()}}
// ---------- Bildschirm-Spritzer (Blut auf der „Linse“) ----------
function lensBlood(c,t){if(t<9.42||t>11.6)return;const T=t-9.42;const R=rng(1300);for(let i=0;i<9;i++){const x=R()*1080,y=R()*1500+100,r=14+R()*46;const a=Math.min(1,T*12)*(1-ss(11.0,11.6,t));
 c.fillStyle=`rgba(${BL},${.85*a})`;c.beginPath();c.ellipse(x,y,r,r*(.7+R()*.4),R()*3,0,7);c.fill();const run=Math.min(500,T*T*120*(.5+R()));c.fillRect(x-r*.18,y,r*.36,run);c.beginPath();c.arc(x,y+run,r*.24,0,7);c.fill();
 c.fillStyle=`rgba(${BLL},${.4*a})`;c.beginPath();c.ellipse(x-r*.25,y-r*.25,r*.3,r*.2,0,0,7);c.fill()}}
// ---------- Init / Zeitplan ----------
function init(){makeDark();makeGrave();TONES.l=makeTone(2,9);makeSeal2();LIVE2=mk()}
function blurSamples(t){if(t>8.38&&t<8.8)return 6;if(t>6.4&&t<6.6)return 3;if(t>9.38&&t<9.7)return 5;if(t>9.9&&t<10.6)return 3;if(t>5.85&&t<6.45)return 3;return 1}
function walkAway(t,x,y){const ph=t*5.2;return P({f:1,x,y:y-Math.abs(Math.cos(ph))*4,torso:4,head:-2,sF:-Math.sin(ph)*16+10,eF:-30,sB:Math.sin(ph)*16,eB:-20,hF:Math.sin(ph)*22,kF:-6-Math.max(0,Math.sin(ph+1.7))*38,hB:-Math.sin(ph)*22,kB:-6-Math.max(0,-Math.sin(ph+1.7))*38})}
function graveScene(c,t,heroFn,alpha=1,camS=1,camX=540,camY=960){c.drawImage(DARK,0,0);camWrap(c,camS,camX,camY,0,()=>{c.globalAlpha=alpha;moon(c,t,300,540,880);c.drawImage(GRAVE,0,0,W,H);heroFn&&heroFn();c.globalAlpha=1})}
function drawScene(c,t){
 if(t<3.2){// S1: Blutstropfen -> Blutmond -> Friedhof der Schwerter
  c.drawImage(DARK,0,0);c.fillStyle='rgba(0,0,0,.55)';c.fillRect(0,0,W,H);const s=key(t,[[0,1.25],[1.1,1.25],[3.2,1.0,'io']]);
  camWrap(c,s,540,900,0,()=>{const ga=ss(1.1,2.3,t);if(t>=.55){const br=E.o(clamp((t-.55)/1.4))*300;moon(c,t,br,540,880)}
   if(t<.6){const y=lerp(-80,900,E.i(clamp(t/.55)));c.fillStyle=`rgb(${BL})`;c.beginPath();c.moveTo(540,y-46);c.quadraticCurveTo(522,y-6,540,y+12);c.quadraticCurveTo(558,y-6,540,y-46);c.fill();c.fillStyle=`rgba(${BLL},.7)`;c.beginPath();c.arc(534,y-6,4,0,7);c.fill()}
   if(t>.55&&t<1.6){const T=t-.55;const R=rng(44);for(let i=0;i<16;i++){const a=-Math.PI*(.1+R()*.8),v=200+R()*500;const x=540+Math.cos(a)*v*T,y=900+Math.sin(a)*v*T+900*T*T;c.fillStyle=`rgba(${BL},${1-T})`;c.beginPath();c.arc(x,y,3+R()*6,0,7);c.fill()}}
   c.globalAlpha=ga;c.drawImage(GRAVE,0,0,W,H);hero(c,rigFK(P({f:1,x:560,y:1268,torso:2,head:-6,sF:18,eF:-40,sB:-10,eB:-15,hF:8,kF:-4,hB:-8,kB:-3}),440),t,{a:ga,glow:ss(2.2,2.8,t)});c.globalAlpha=1});
  rainAt(c,rainT(t),ss(.8,2,t),PALE);if(t<.4){c.fillStyle=`rgba(0,0,0,${1-t/.4})`;c.fillRect(0,0,W,H)}}
 else if(t<6.4){// S2: Manga-Seite in Schwarz mit drei Panels
  const cm=key(t,[[3.2,[540,350,1.45]],[4.05,[540,350,1.5],'lin'],[4.35,[540,960,1.38]],[5.05,[540,960,1.42],'lin'],[5.35,[540,1570,1.45]],[5.85,[540,1570,1.5],'lin'],[6.4,[540,960,1.0]]]);
  c.fillStyle='#030303';c.fillRect(0,0,W,H);camWrap(c,cm[2],cm[0],cm[1],0,()=>{c.drawImage(DARK,0,0);c.fillStyle='rgba(0,0,0,.7)';c.fillRect(0,0,W,H);
   const PNL=[[60,90,960,520,3.2,eyeP],[60,650,960,620,4.2,handP],[60,1310,960,540,5.2,masksP]];
   for(const[x,y,w,h,st,fn]of PNL){const p=t-st;if(p<=-.05)continue;c.save();c.beginPath();const wv=E.o(clamp(p/.35));c.rect(x,y,w*wv+2,h);c.clip();fn(c,x,y,t);c.restore();brushFrame(c,x,y,w,h,clamp((p+.05)/.3),st*10|0)}});
  rainAt(c,rainT(t),.35,PALE,1)}
 else if(t<8.4){// S3: Ansturm
  c.drawImage(DARK,0,0);const z=key(t,[[6.4,1.0],[8.4,1.14,'i']]);const sh=shake(t,4+ss(7.4,8.4,t)*22);camWrap(c,z,540+sh[0],1100+sh[1],0,()=>{
   c.save();c.globalAlpha=.9;moon(c,t,420,540,1100);c.restore();const R=rng(Math.floor(t*10));
   for(let i=0;i<46;i++){const a=R()*7,r0=380+R()*200,r1=1400;brush(c,SP([[540+Math.cos(a)*r1,1100+Math.sin(a)*r1],[540+Math.cos(a)*r0,1100+Math.sin(a)*r0]],3),{w:8+R()*22,a:.85,dry:.55,seed:i+Math.floor(t*10)*50,tin:.2,tout:.9,nb:5})}
   gtone(c,-300,-300,1400,2300,(x,y)=>clamp((Math.hypot(x-540,y-1100)-600)/900),10,'rgba(0,0,0,.85)');
   rushScene(c,t,false,false);heroCenter(c,t,'crouch')});
  sfxP(c,'ザッ',300,330,190,-.15,inv(6.55,6.8,t),PALE);sfxP(c,'ザッ',820,1600,120,.1,inv(7.3,7.5,t),PALE);rainAt(c,rainT(t),1,PALE)}
 else if(t<11.6){// S4: Der Kreis-Hieb – Negativbild, Stillstand, Blut
  const invP=t<9.9?1:1-ss(9.9,10.3,t);const z=key(t,[[8.4,1.14],[9.4,1.2,'lin'],[9.6,1.1,'o'],[11.6,1.0,'io']]);const sh=t>9.4&&t<10.2?shake(t,30*(1-inv(9.4,10.2,t))):[0,0];
  c.drawImage(DARK,0,0);if(invP>0){c.fillStyle=`rgba(214,204,186,${invP})`;c.fillRect(0,0,W,H);gtone(c,0,0,W,H,(x,y)=>clamp(Math.hypot(x-540,y-1000)/1400-.25)*invP,10,'rgba(20,18,16,.6)')}
  camWrap(c,z,540+sh[0],1100+sh[1],0,()=>{if(invP<1){c.save();c.globalAlpha=1-invP;moon(c,t,420,540,1100);c.restore()}
   const fall=t>9.9;rushScene(c,t,invP>.5,fall?'fall':true);
   // der Kreis
   const cp=E.o(clamp((t-8.4)/.35));const circ=[];for(let i=0;i<=60;i++){const a=-2.2+i/60*Math.PI*2.05;circ.push([540+Math.cos(a)*560,1100+Math.sin(a)*470])}
   const ca=1-ss(10.6,11.4,t);brush(c,circ,{w:120,prog:cp,col:invP>.5?INK:INK,a:.95*ca,dry:.62,seed:1400,tin:.03,tout:.5,nb:26});brush(c,circ,{w:30,prog:cp,col:PALE,a:(invP>.5?.0:.5)*ca,dry:.55,seed:1401,tout:.6,nb:6});
   // Blut: Bögen entlang des Kreises + Spritzer an jedem Gegner
   const bp=E.o(clamp((t-9.4)/.35));if(bp>0)AS.forEach((_,i)=>{const[x,y]=asPos(i,1);const a=Math.atan2((y-1130)/470,(x-540)/560);const arc=[];for(let k=0;k<=10;k++){const aa=a-.25+k*.05;const rr=1+k*.03;arc.push([540+Math.cos(aa)*560*rr,1130+Math.sin(aa)*470*rr-k*k*2])}
    bloodArc(c,arc,bp,46,1500+i*3,1-ss(11,11.6,t));bsplat(c,x,y-20,26,220,1600+i,bp,(x-540)*.4,-80+(t-9.4)*300,1-ss(11,11.6,t))});
   heroCenter(c,t,'cut')});
  const fl=ss(9.38,9.42,t)*(1-ss(9.42,9.7,t));if(fl>0){c.fillStyle=`rgba(${BLL},${fl*.35})`;c.fillRect(0,0,W,H)}
  rainAt(c,rainT(t),1,invP>.5?'20,18,16':PALE,0,t<9.4);lensBlood(c,t);if(t>8.95&&t<9.4){c.save();c.globalAlpha=ss(8.95,9.1,t)*(1-ss(9.3,9.4,t));sfxP(c,'…',540,300,120,0,1,'20,18,16');c.restore()}
  if(t>9.42)sfxP(c,'斬',820,420,260,.08,inv(9.42,9.6,t)*(1-ss(10.8,11.4,t)),BLL)}
 else if(t<13.4)bladeClose(c,t);
 else if(t<15.4)maskPuddle(c,t);
 else{// S6: Er geht in den Blutmond
  const u=clamp((t-15.4)/4.6);const hs=lerp(560,330,E.o(u)),hy=lerp(1470,1395,E.o(u)),hx=lerp(420,560,u);graveScene(c,t,()=>{
   // Gefallene
   for(const[x,s]of[[250,1],[820,.9],[680,.6]]){brush(c,SP([[x-90*s,1480],[x,1462],[x+110*s,1478]],5),{w:40*s,a:.95,dry:.4,seed:1700+x});maskSmall(c,x+120*s,1468,16*s,1,1,.4);wash(c,x,1490,120*s,14*s,.5,x,BL)}
   hero(c,rigFK(walkAway(t,hx,hy-.46*hs),hs),t,{glow:.6})},1,lerp(1.06,1.0,u),540,lerp(1000,930,u));
  calli2(c,t);rainAt(c,rainT(t),1,PALE)}
 wipe(c,t,11.35);wipe(c,t,13.15);wipe(c,t,15.15);
 if(t>19.3){c.fillStyle=`rgba(0,0,0,${ss(19.3,20,t)})`;c.fillRect(0,0,W,H)}
 const vg=c.createRadialGradient(540,950,420,540,960,1200);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.7)');c.fillStyle=vg;c.fillRect(0,0,W,H)}
