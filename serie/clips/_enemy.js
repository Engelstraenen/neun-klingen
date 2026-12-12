// ================= Gegner neu: anatomische Assassinen der „Hundert Masken" =================
function tLimb(c,a,b,w0,w1){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;c.beginPath();c.moveTo(a[0]+nx*w0,a[1]+ny*w0);c.lineTo(b[0]+nx*w1,b[1]+ny*w1);c.lineTo(b[0]-nx*w1,b[1]-ny*w1);c.lineTo(a[0]-nx*w0,a[1]-ny*w0);c.closePath();c.fill();c.beginPath();c.arc(a[0],a[1],w0,0,7);c.fill();c.beginPath();c.arc(b[0],b[1],w1,0,7);c.fill()}
function rimLimb(c,a,b,w0,w1,side,col,al,lw){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L*side,ny=dx/L*side;c.strokeStyle=`rgba(${col},${al})`;c.lineWidth=lw;c.beginPath();c.moveTo(a[0]+nx*w0*.9,a[1]+ny*w0*.9);c.lineTo(b[0]+nx*w1*.9,b[1]+ny*w1*.9);c.stroke()}
function mid(a,b,u=.5){return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]}
asn=function(c,J0,t,o={}){const J=pullHead(J0,.62);const h=J.h,f=J.f,A=o.a==null?1:o.a;if(A<=0)return;const col=o.col||'12,11,10',ad=(P,dx,dy)=>[P[0]+f*dx*h,P[1]+dy*h];
 const lw=Math.max(.8,h*.0028),rimC=o.rimCol||PALE,rs=o.rim==null?.55:o.rim,hiDet=h>=110;const ph=o.ph||0;
 c.save();c.lineCap='round';c.lineJoin='round';const F=`rgba(${col},${A})`,F2=`rgba(${col.split(',').map(v=>Math.min(255,+v+16)).join(',')},${A})`;
 // --- Umhang hinten: zerrissene Bahnen im Wind
 const back=o.back||[-f,0],fl=Math.sin(t*7+ph)*h*.05;c.fillStyle=F;
 c.beginPath();c.moveTo(...ad(J.neck,-.06,0));c.lineTo(...ad(J.neck,.05,0));const tips=6;for(let k=0;k<=tips;k++){const u=k/tips,len=h*(.42+hash(k+ph*7)*.18),sw=Math.sin(t*8+k*1.3+ph)*h*.03;
  const px=J.hip[0]+back[0]*len*(.7+u*.3)+fl+sw+(u-.5)*h*.12*f,py=J.hip[1]+back[1]*len*.6+h*(.04+u*.1);c.quadraticCurveTo(px-back[0]*h*.04,py-h*.05,px,py+((k%2)?-h*.02:0))}c.closePath();c.fill();
 // --- hinteres Bein + Arm (dunkler)
 c.fillStyle=F2;tLimb(c,J.hpB,J.knB,h*.05,h*.036);tLimb(c,J.knB,J.ftB,h*.034,h*.022);tLimb(c,J.shB,J.elB,h*.034,h*.027);tLimb(c,J.elB,J.haB,h*.027,h*.019);
 c.beginPath();c.ellipse(J.ftB[0]+f*h*.025,J.ftB[1],h*.04,h*.016,0,0,7);c.fill();
 // --- Torso: Schultern breit, Taille schmal
 const sh0=ad(J.chest,-.07,-.02),sh1=ad(J.chest,.07,-.02),w0=ad(J.hip,-.045,0),w1=ad(J.hip,.045,0);c.fillStyle=F;c.beginPath();c.moveTo(...ad(J.neck,-.03,0));c.quadraticCurveTo(...ad(J.chest,-.09,-.05),...sh0);
 c.quadraticCurveTo(...ad(mid(J.chest,J.hip),-.05,0),...w0);c.lineTo(...ad(J.hip,-.055,.06));c.lineTo(...ad(J.hip,.055,.06));c.lineTo(...w1);c.quadraticCurveTo(...ad(mid(J.chest,J.hip),.055,0),...sh1);c.quadraticCurveTo(...ad(J.chest,.08,-.05),...ad(J.neck,.03,0));c.fill();
 // Hüftschurz in Streifen
 for(let k=0;k<4;k++){const x0=-.05+k*.033;const sw=Math.sin(t*9+k+ph)*h*.012;c.beginPath();c.moveTo(...ad(J.hip,x0,.03));c.lineTo(...ad(J.hip,x0+.03,.03));c.lineTo(J.hip[0]+f*h*(x0+.035)+sw,J.hip[1]+h*(.1+hash(k)*.03));c.lineTo(J.hip[0]+f*h*(x0+.005)+sw,J.hip[1]+h*(.11+hash(k)*.03));c.closePath();c.fill()}
 // --- vorderes Bein
 tLimb(c,J.hpF,J.knF,h*.055,h*.038);tLimb(c,J.knF,J.ftF,h*.036,h*.022);c.beginPath();c.ellipse(J.ftF[0]+f*h*.025,J.ftF[1],h*.042,h*.017,0,0,7);c.fill();
 // --- vorderer Arm
 tLimb(c,J.shF,J.elF,h*.036,h*.028);tLimb(c,J.elF,J.haF,h*.028,h*.02);c.beginPath();c.arc(J.haF[0],J.haF[1],h*.022,0,7);c.fill();
 // --- Kopf mit Kapuze (Spitze nach hinten)
 const hd=J.head;c.beginPath();c.ellipse(hd[0],hd[1],h*.048,h*.056,0,0,7);c.fill();c.beginPath();c.moveTo(...ad(hd,-.05,-.02));c.quadraticCurveTo(...ad(hd,-.03,-.1),...ad(hd,.02,-.075));c.lineTo(...ad(hd,-.1,-.1+Math.sin(t*6+ph)*.01));c.closePath();c.fill();
 if(hiDet){
  // Randlicht an Rücken, Arm, Bein
  const rl=Math.max(1,h*.004);rimLimb(c,J.hpF,J.knF,h*.055,h*.038,-f,rimC,.5*rs*A,rl);rimLimb(c,J.knF,J.ftF,h*.036,h*.022,-f,rimC,.45*rs*A,rl);rimLimb(c,J.shF,J.elF,h*.036,h*.028,-f,rimC,.5*rs*A,rl);rimLimb(c,J.elF,J.haF,h*.028,h*.02,-f,rimC,.45*rs*A,rl);
  c.strokeStyle=`rgba(${rimC},${.5*rs*A})`;c.lineWidth=rl;c.beginPath();c.moveTo(...ad(hd,-.045,-.03));c.quadraticCurveTo(...ad(J.neck,-.07,0),...ad(J.chest,-.085,-.03));c.quadraticCurveTo(...ad(mid(J.chest,J.hip),-.055,0),...ad(J.hip,-.05,0));c.stroke();
  // Schulterpanzer (lackiert, Kante)
  c.fillStyle=`rgba(30,28,27,${A})`;c.beginPath();c.moveTo(...ad(J.shF,-.045,-.02));c.quadraticCurveTo(...ad(J.shF,.01,-.06),...ad(J.shF,.055,-.005));c.lineTo(...ad(J.shF,.04,.05));c.quadraticCurveTo(...ad(J.shF,0,.03),...ad(J.shF,-.04,.045));c.fill();
  c.strokeStyle=`rgba(${rimC},${.35*A})`;c.lineWidth=lw;c.stroke();for(let k=1;k<3;k++){c.beginPath();c.moveTo(...ad(J.shF,-.04,-.01+k*.018));c.quadraticCurveTo(...ad(J.shF,.005,-.045+k*.018),...ad(J.shF,.048,0+k*.018));c.stroke()}
  // Brustgurt diagonal mit Nieten
  c.strokeStyle=`rgba(58,14,16,${.95*A})`;c.lineWidth=h*.014;c.beginPath();c.moveTo(...ad(J.chest,-.06,-.035));c.lineTo(...ad(J.hip,.045,-.02));c.stroke();c.fillStyle=`rgba(180,170,150,${.6*A})`;for(let k=1;k<4;k++){const p=mid(ad(J.chest,-.06,-.035),ad(J.hip,.045,-.02),k/4);c.beginPath();c.arc(p[0],p[1],h*.0035,0,7);c.fill()}
  // Schärpe + Knoten + Enden
  c.strokeStyle=`rgba(96,12,16,${A})`;c.lineWidth=h*.02;c.beginPath();c.moveTo(...ad(J.hip,-.05,-.01));c.lineTo(...ad(J.hip,.05,-.015));c.stroke();
  for(let k=0;k<2;k++){const sw=Math.sin(t*8+k*2+ph)*h*.02;brush(c,SP([ad(J.hip,-.04,-.01),[J.hip[0]-f*h*(.11+k*.05)+sw,J.hip[1]+h*(.06+k*.05)]],3),{w:h*.013,col:'96,12,16',a:A,dry:.35,seed:650+k,tout:.85,nb:4})}
  // Unterarmschienen mit Wickeln
  for(const[p,q,w]of[[J.elF,J.haF,.03],[J.elB,J.haB,.028]]){const an=Math.atan2(q[1]-p[1],q[0]-p[0]);for(let k=1;k<6;k++){const m=mid(p,q,.15+k*.13),nx=-Math.sin(an),ny=Math.cos(an);c.strokeStyle=`rgba(${PALE},${.2*A})`;c.lineWidth=lw;c.beginPath();c.moveTo(m[0]+nx*h*w-Math.cos(an)*h*.006,m[1]+ny*h*w-Math.sin(an)*h*.006);c.lineTo(m[0]-nx*h*w+Math.cos(an)*h*.006,m[1]-ny*h*w+Math.sin(an)*h*.006);c.stroke()}}
  // Schienbein-Wickel
  for(const[p,q]of[[J.knF,J.ftF]]){for(let k=1;k<5;k++){const m=mid(p,q,.15+k*.15);c.strokeStyle=`rgba(${PALE},${.14*A})`;c.lineWidth=lw;c.beginPath();c.moveTo(m[0]-h*.03,m[1]-h*.008);c.lineTo(m[0]+h*.03,m[1]+h*.008);c.stroke()}}
  // Wurfmesser am Gürtel
  for(let k=0;k<3;k++){const p=ad(J.hip,.0+k*.022,.0);c.fillStyle=`rgba(200,196,186,${.55*A})`;c.beginPath();c.moveTo(p[0],p[1]-h*.01);c.lineTo(p[0]+lw*1.5,p[1]+h*.035);c.lineTo(p[0]-lw*1.5,p[1]+h*.035);c.fill()}
  // Stoff-Falten am Torso
  c.strokeStyle=`rgba(${PALE},${.08*A})`;c.lineWidth=lw;for(let k=0;k<5;k++){const a=ad(mid(J.chest,J.hip,.3+k*.12),-.04,0),b=ad(mid(J.chest,J.hip,.38+k*.12),.03,0);c.beginPath();c.moveTo(...a);c.quadraticCurveTo(...ad(mid(a,b),0,.012),...b);c.stroke()}
 }
 // --- Waffe: Tanto mit Glanz
 if(o.blade!==false){const bt=ad(J.haF,.24,-.07);c.strokeStyle=`rgba(30,28,26,${A})`;c.lineWidth=Math.max(2,h*.012);c.beginPath();c.moveTo(...ad(J.haF,-.04,.012));c.lineTo(...J.haF);c.stroke();
  const g=c.createLinearGradient(...J.haF,...bt);g.addColorStop(0,`rgba(140,136,130,${A})`);g.addColorStop(.6,`rgba(235,230,220,${A})`);g.addColorStop(1,`rgba(255,255,255,${A})`);c.strokeStyle=g;c.lineWidth=Math.max(1.4,h*.008);c.beginPath();c.moveTo(...J.haF);c.lineTo(...bt);c.stroke()}
 c.restore();
 // --- Porzellanmaske
 if(!o.noMask){const mx=hd[0]+f*h*.018,my=hd[1]+h*.008,r=h*.041;
  if(o.split>0||!hiDet)maskSmall(c,mx,my,r,f,A,o.split||0);else maskHD(c,mx,my,r,f,A,t,ph)}}
function maskHD(c,x,y,r,f,A,t,ph){c.save();c.translate(x,y);c.scale(f,1);
 const g=c.createLinearGradient(-r,-r,r*.6,r);g.addColorStop(0,`rgba(246,240,228,${A})`);g.addColorStop(.6,`rgba(214,206,190,${A})`);g.addColorStop(1,`rgba(140,132,120,${A})`);c.fillStyle=g;
 c.beginPath();c.moveTo(0,-r*1.35);c.bezierCurveTo(r*1.05,-r*1.3,r*1.1,r*.2,r*.55,r*1.1);c.quadraticCurveTo(0,r*1.45,-r*.55,r*1.1);c.bezierCurveTo(-r*1.1,r*.2,-r*1.05,-r*1.3,0,-r*1.35);c.fill();
 c.strokeStyle=`rgba(60,56,50,${.5*A})`;c.lineWidth=Math.max(.8,r*.04);c.stroke();
 // geschnitzte Brauen + Augenschlitze
 c.fillStyle=`rgba(8,7,6,${A})`;for(const s of[-1,1]){c.beginPath();c.moveTo(s*r*.12,-r*.12);c.quadraticCurveTo(s*r*.45,-r*.42,s*r*.78,-r*.38);c.quadraticCurveTo(s*r*.5,-r*.18,s*r*.18,-r*.02);c.fill()}
 c.fillStyle=`rgba(255,40,30,${.85*A})`;for(const s of[-1,1]){c.beginPath();c.arc(s*r*.42,-r*.22,r*.05,0,7);c.fill()}
 // Nasenrücken, Mund-Schnitzung
 c.strokeStyle=`rgba(90,84,74,${.55*A})`;c.lineWidth=Math.max(.8,r*.035);c.beginPath();c.moveTo(0,-r*.9);c.lineTo(0,r*.25);c.moveTo(-r*.4,r*.62);c.quadraticCurveTo(0,r*.5,r*.4,r*.62);c.stroke();
 // rote Tränenlinie + Riss
 c.strokeStyle=`rgba(${BLL},${.9*A})`;c.lineWidth=Math.max(1,r*.06);c.beginPath();c.moveTo(r*.42,-r*.12);c.lineTo(r*.38,r*.25);c.lineTo(r*.44,r*.55);c.lineTo(r*.4,r*.95);c.stroke();
 c.strokeStyle=`rgba(40,36,32,${.6*A})`;c.lineWidth=Math.max(.6,r*.025);c.beginPath();c.moveTo(-r*.3,-r*1.2);c.lineTo(-r*.22,-r*.8);c.lineTo(-r*.35,-r*.55);c.stroke();
 // Glanzlicht
 c.fillStyle=`rgba(255,255,255,${.35*A})`;c.beginPath();c.ellipse(-r*.45,-r*.75,r*.16,r*.06,-.6,0,7);c.fill();
 // Nummer der Maske (Siegel auf der Stirn)
 c.fillStyle=`rgba(${BL},${.85*A})`;c.fillRect(-r*.1,-r*1.05,r*.2,r*.2);c.restore()}
