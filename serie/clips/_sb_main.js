// ================= Storyboard-Renderer 16:9 =================
const PO={
 stand:{torso:2,head:-4,sF:14,eF:-30,sB:-10,eB:-15,hF:6,kF:-4,hB:-6,kB:-3},
 walk:{torso:4,head:-2,sF:-20,eF:-20,sB:20,eB:-15,hF:22,kF:-10,hB:-18,kB:-30},
 crouch:{torso:26,head:-14,sF:40,eF:-60,sB:-40,eB:-30,hF:70,kF:-110,hB:-40,kB:-80,blade:40},
 slash:{torso:32,head:-16,sF:118,eF:4,sB:-62,eB:-20,hF:78,kF:-98,hB:-66,kB:-10,blade:112},
 guard:{torso:10,head:-6,sF:70,eF:-70,sB:-30,eB:-40,hF:30,kF:-30,hB:-24,kB:-12,blade:20},
 leap:{torso:40,head:-10,sF:100,eF:-10,sB:-110,eB:-30,hF:80,kF:-110,hB:-50,kB:-40},
 attack:{torso:20,head:-10,sF:150,eF:-60,sB:-60,eB:-20,hF:40,kF:-60,hB:-80,kB:-20},
 kneel:{torso:30,head:20,sF:-10,eF:-20,sB:10,eB:-10,hF:85,kF:-95,hB:-10,kB:-150},
 fall:{torso:-60,head:-30,sF:150,eF:30,sB:120,eB:20,hF:-30,kF:-40,hB:20,kB:-60},
 scream:{torso:-12,head:-35,sF:-150,eF:-20,sB:150,eB:20,hF:10,kF:-6,hB:-10,kB:-4},
 reach:{torso:6,head:4,sF:80,eF:-10,sB:-10,eB:-10,hF:6,kF:-4,hB:-6,kB:-3}};
function pose(n,x,y,f=1,extra={}){return P(Object.assign({x,y,f},PO[n],extra))}
function heroAt(c,x,y,s,pn,f=1,o={},ex={}){hero(c,rigFK(pose(pn,x,y-.46*s,f,ex),s),T0,Object.assign({glow:1,drawn:/slash|crouch|guard|attack/.test(pn)?1:0},o))}
function asnAt(c,x,y,s,pn,f=1,o={}){asn(c,rigFK(pose(pn,x,y-.46*s,f),s),T0,Object.assign({ph:x*.01},o))}
let T0=0;
// ---------- Kulissen ----------
function sky(c,top='#1a1311',bot='#050404'){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bot);c.fillStyle=g;c.fillRect(0,0,W,H);c.globalAlpha=.6;c.drawImage(DARK,0,0,W,H);c.globalAlpha=1}
function rainL(c,dens=1,col=PALE,seed=3,ang=.12){const R=rng(seed+(window.RS||0));c.save();c.lineCap='round';for(let i=0;i<520*dens;i++){const x=R()*2200-140,y=R()*1200-60,l=30+R()*70,z=R();c.strokeStyle=`rgba(${col},${.05+z*.22})`;c.lineWidth=.6+z*1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x-l*ang,y+l);c.stroke()}c.restore()}
function groundFog(c,y0,a=.6,col='30,22,22'){const g=c.createLinearGradient(0,y0-160,0,H);g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(.5,`rgba(${col},${a*.6})`);g.addColorStop(1,`rgba(${col},${a})`);c.fillStyle=g;c.fillRect(0,y0-160,W,H)}
function roofline(c,x,y,w,h,col,a=1,seed=1){const R=rng(seed);c.fillStyle=`rgba(${col},${a})`;c.beginPath();c.moveTo(x-w*.62,y);c.quadraticCurveTo(x-w*.45,y-h*.05,x-w*.3,y-h*.35);c.lineTo(x+w*.3,y-h*.35);c.quadraticCurveTo(x+w*.45,y-h*.05,x+w*.62,y);c.quadraticCurveTo(x+w*.55,y+h*.03,x+w*.42,y+h*.02);c.lineTo(x-w*.42,y+h*.02);c.quadraticCurveTo(x-w*.55,y+h*.03,x-w*.62,y);c.fill()}
function pagoda(c,x,y,w,levels,col,a=1,lit=0,seed=1){let yy=y,ww=w;c.fillStyle=`rgba(${col},${a})`;for(let k=0;k<levels;k++){c.fillRect(x-ww*.32,yy-ww*.45,ww*.64,ww*.45);if(lit){const R=rng(seed+k);for(let j=0;j<3;j++)if(R()<.6){c.fillStyle=`rgba(${BLL},${.5*a})`;c.fillRect(x-ww*.25+j*ww*.2,yy-ww*.32,ww*.08,ww*.12);c.fillStyle=`rgba(${col},${a})`}}
  roofline(c,x,yy-ww*.42,ww,ww*.5,col,a,seed+k);yy-=ww*.6;ww*=.82}c.fillRect(x-2,yy-ww*.4,4,ww*.6)}
function skyline(c,base,seed,col,a,scale=1,lit=0){const R=rng(seed);let x=-80;while(x<W+100){const w=(90+R()*160)*scale,lv=1+Math.floor(R()*(R()<.2?5:2));pagoda(c,x,base,w,lv,col,a,lit,seed+x|0);x+=w*(.7+R()*.5)}c.fillStyle=`rgba(${col},${a})`;c.fillRect(0,base,W,H-base)}
function lantern(c,x,y,s,a=1,on=1){c.save();if(on){c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,s*4);g.addColorStop(0,`rgba(255,60,40,${.45*a*on})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-s*4,y-s*4,s*8,s*8);c.globalCompositeOperation='source-over'}
 c.strokeStyle=`rgba(10,8,8,${a})`;c.lineWidth=Math.max(1,s*.06);c.beginPath();c.moveTo(x,y-s*3);c.lineTo(x,y-s*1.1);c.stroke();const g2=c.createRadialGradient(x-s*.2,y-s*.2,s*.1,x,y,s);g2.addColorStop(0,`rgba(255,120,90,${a})`);g2.addColorStop(.6,`rgba(190,24,26,${a})`);g2.addColorStop(1,`rgba(70,4,8,${a})`);c.fillStyle=g2;c.beginPath();c.ellipse(x,y,s*.8,s,0,0,7);c.fill();
 c.strokeStyle=`rgba(60,4,6,${.6*a})`;c.lineWidth=Math.max(.6,s*.03);for(let k=-2;k<=2;k++){c.beginPath();c.ellipse(x,y,s*.8*Math.abs(Math.cos(k*.5)),s,0,0,7);c.stroke()}c.fillStyle=`rgba(15,10,10,${a})`;c.fillRect(x-s*.35,y-s*1.08,s*.7,s*.14);c.fillRect(x-s*.35,y+s*.94,s*.7,s*.14);c.restore()}
function graveyard(c,gy){const R=rng(31);for(let i=0;i<70;i++){const x=R()*W,d=R(),y=gy+d*140,l=60+R()*90*(1-d*.5),a=(R()-.5)*.5;c.strokeStyle=`rgba(${d<.4?'40,32,30':'10,9,8'},1)`;c.lineWidth=3+d*3;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(a)*l,y-Math.cos(a)*l);c.stroke();c.lineWidth=2+d*3;c.beginPath();c.moveTo(x+Math.sin(a)*l*.78-10,y-Math.cos(a)*l*.78);c.lineTo(x+Math.sin(a)*l*.78+10,y-Math.cos(a)*l*.78);c.stroke()}
 c.fillStyle='#070606';c.fillRect(0,gy+80,W,H)}
function temple(c,cx,gy,s=1,burn=0){const col='12,10,9';c.fillStyle=`rgba(${col},1)`;for(const dx of[-460,-250,250,460])c.fillRect(cx+dx*s-18*s,gy-520*s,36*s,520*s);
 c.fillRect(cx-560*s,gy-560*s,1120*s,50*s);roofline(c,cx,gy-560*s,1350*s,420*s,col,1,9);roofline(c,cx,gy-760*s,800*s,260*s,col,1,10);
 // Loch im Dach + Balken
 c.fillStyle='rgba(60,30,28,.6)';c.beginPath();c.moveTo(cx+120*s,gy-700*s);c.lineTo(cx+300*s,gy-640*s);c.lineTo(cx+200*s,gy-600*s);c.fill();
 // Buddha-Kopf im Dunkel
 const g=c.createRadialGradient(cx,gy-330*s,10,cx,gy-330*s,220*s);g.addColorStop(0,'rgba(70,40,36,.55)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(cx-240*s,gy-560*s,480*s,480*s);
 c.fillStyle='rgba(30,22,20,1)';c.beginPath();c.ellipse(cx,gy-300*s,110*s,140*s,0,0,7);c.fill();c.beginPath();c.ellipse(cx,gy-420*s,80*s,50*s,0,0,7);c.fill();c.strokeStyle='rgba(120,90,80,.35)';c.lineWidth=3*s;c.beginPath();c.arc(cx,gy-310*s,60*s,.3,2.8);c.stroke();
 // zerrissene Banner
 for(const dx of[-350,350]){c.fillStyle='rgba(90,10,14,.85)';c.beginPath();c.moveTo(cx+dx*s-40*s,gy-500*s);c.lineTo(cx+dx*s+40*s,gy-500*s);c.lineTo(cx+dx*s+30*s,gy-230*s);c.lineTo(cx+dx*s+5*s,gy-260*s);c.lineTo(cx+dx*s-20*s,gy-200*s);c.closePath();c.fill()}
 if(burn){for(let i=0;i<40;i++){const R=rng(400+i),x=cx+(R()-.5)*1300*s,y=gy-R()*700*s,h=60+R()*200;brush(c,SP([[x,y],[x+(R()-.5)*40,y-h*.5],[x+(R()-.5)*60,y-h]],4),{w:20+R()*30,col:R()<.5?'230,60,30':'255,140,60',a:.5*burn,dry:.5,seed:500+i,tin:.1,tout:.9,nb:6})}
  c.save();c.globalCompositeOperation='lighter';const fg=c.createRadialGradient(cx,gy-300,50,cx,gy-300,900);fg.addColorStop(0,`rgba(255,80,30,${.35*burn})`);fg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=fg;c.fillRect(0,0,W,H);c.restore()}
 c.fillStyle='#060505';c.fillRect(0,gy,W,H-gy)}
function market(c){sky(c,'#160d0d','#050404');skyline(c,520,7,'24,16,16',1,.8,1);const R=rng(44);
 for(let i=0;i<9;i++){const x=80+i*230+R()*40,y=540+R()*60;c.fillStyle='#0c0a0a';c.fillRect(x-100,y,200,420);roofline(c,x,y,260,110,'14,10,10',1,i);
  // Leuchtschilder
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=`rgba(255,40,40,.08)`;c.fillRect(x-40,y+20,80,170);c.restore();c.font='bold 40px NotoSC';c.fillStyle=`rgba(255,70,60,.9)`;c.shadowColor='rgba(255,30,30,.9)';c.shadowBlur=18;const ch='墨血魂酒药鬼面刀灯'[i];c.fillText(ch,x-20,y+80);c.fillText('墨魂药刀血灯酒鬼面'[i],x-20,y+140);c.shadowBlur=0;
  // Flaschen mit Seelen
  for(let k=0;k<5;k++){const bx=x-80+k*38,by=y+290;c.fillStyle='rgba(40,30,30,1)';c.fillRect(bx,by,22,50);c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(bx+11,by+30,0,bx+11,by+30,26);g.addColorStop(0,`rgba(255,${R()<.5?60:200},${R()<.5?40:180},.7)`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(bx-20,by,62,70);c.restore()}
  lantern(c,x-90,y-20,18)}
 c.fillStyle='#070505';c.fillRect(0,960,W,120)}
function treeFort(c,cx,gy,s=1){sky(c,'#1e1010','#050404');moon(c,0,170*s,cx+420*s,240*s);skyline(c,gy-20,19,'16,12,12',1,1);
 // See + Spiegelung
 c.fillStyle='#070606';c.fillRect(0,gy,W,H-gy);c.save();c.globalAlpha=.25;c.translate(0,gy*2);c.scale(1,-1);c.drawImage(MOONTEX,cx+250*s,gy*2-410*s,340*s,340*s);c.restore();
 // Stamm + Äste
 const col='38,26,26';brush(c,SP([[cx-60*s,gy+20],[cx-20*s,gy-300*s],[cx+30*s,gy-620*s],[cx-10*s,gy-860*s]],8),{w:200*s,col,a:1,dry:.3,seed:1,tin:.02,tout:.4,wet:.9,nb:30});
 const br=[[-1,-.55],[1,-.62],[-1,-.8],[1,-.84],[-.6,-.95]];br.forEach(([d,u],k)=>{const y0=gy+u*900*s;brush(c,SP([[cx,y0],[cx+d*260*s,y0-60*s],[cx+d*560*s,y0-10*s],[cx+d*720*s,y0+60*s]],6),{w:60*s,col,a:1,dry:.4,seed:10+k,tin:.05,tout:.9,nb:16});
  for(let j=0;j<7;j++){const u2=.2+j*.12,x=cx+d*(u2*700*s),y=y0-30*s+Math.sin(u2*3)*30*s;c.strokeStyle='rgba(20,16,16,1)';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+(40+hash(j+k*7)*60)*s);c.stroke();maskHD(c,x,y+(60+hash(j+k*7)*60)*s,16*s,j%2?1:-1,1,0,0)}});
 // Wurzeln/Ketten im Wasser
 for(let k=0;k<6;k++){brush(c,SP([[cx,gy-40],[cx+(k-2.5)*120*s,gy+20],[cx+(k-2.5)*300*s,gy+90]],4),{w:30*s,col,a:1,dry:.4,seed:30+k,tout:.8})}}
function underworld(c,tint='26,24,22'){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#3a3430');g.addColorStop(.6,'#1a1715');g.addColorStop(1,'#080707');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.fillStyle='rgba(10,9,8,1)';c.fillRect(0,700,W,380);const R=rng(66);for(let i=0;i<40;i++){const x=R()*W,y=720+R()*340,s=6+R()*14*(y-700)/380;lantern(c,x,y,s,.9,.8);c.fillStyle='rgba(255,60,40,.08)';c.fillRect(x-s,y+s,s*2,40)}
 // Brücke
 c.strokeStyle='rgba(14,12,11,1)';c.lineWidth=28;c.beginPath();c.moveTo(-100,760);c.quadraticCurveTo(W*.5,420,W+100,760);c.stroke();c.lineWidth=4;for(let k=0;k<30;k++){const u=k/29,x=-100+u*(W+200),y=760-Math.sin(u*Math.PI)*170;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-40);c.stroke()}}
function interior(c){c.fillStyle='#0d0b0a';c.fillRect(0,0,W,H);for(let x=120;x<W;x+=360){c.fillStyle='rgba(60,46,40,.5)';c.fillRect(x,80,300,760);c.strokeStyle='rgba(12,10,9,1)';c.lineWidth=6;for(let k=1;k<5;k++){c.beginPath();c.moveTo(x+k*60,80);c.lineTo(x+k*60,840);c.stroke()}for(let k=1;k<8;k++){c.beginPath();c.moveTo(x,80+k*95);c.lineTo(x+300,80+k*95);c.stroke()}}
 c.fillStyle='#060505';c.fillRect(0,840,W,240)}
function candle(c,x,y,s=1){c.fillStyle='rgba(200,190,170,1)';c.fillRect(x-6*s,y,12*s,50*s);c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y-8*s,0,x,y-8*s,140*s);g.addColorStop(0,'rgba(255,150,80,.55)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-140*s,y-150*s,280*s,280*s);c.fillStyle='rgba(255,220,160,1)';c.beginPath();c.ellipse(x,y-10*s,4*s,10*s,0,0,7);c.fill();c.restore()}
function sepia(c,a=.55){c.save();c.globalCompositeOperation='color';c.fillStyle=`rgba(150,110,70,${a})`;c.fillRect(0,0,W,H);c.restore();c.save();c.globalCompositeOperation='screen';c.fillStyle=`rgba(60,40,24,${a*.4})`;c.fillRect(0,0,W,H);c.restore()}
// ---------- Figuren ----------
function ghost(c,x,y,s,o={}){const A=o.a==null?1:o.a,fade=o.fade||0;c.save();c.globalAlpha=A*(1-fade*.6);
 // Haar hinten
 for(let k=0;k<14;k++){const pts=[];for(let m=0;m<=6;m++){const v=m/6;pts.push([x-s*.02+(k-7)*s*.008+Math.sin(v*3+k)*s*.03*v-v*s*.12,y-s*.88+v*s*(.5+hash(k)*.3)])}brush(c,SP(pts,4),{w:s*.02,col:'6,5,5',a:.9,dry:.4,seed:900+k,tin:.05,tout:.8,nb:4})}
 // Gewand: Lagen, nach unten in Nebel
 const g=c.createLinearGradient(0,y-s*.75,0,y+s*.05);g.addColorStop(0,'rgba(232,226,214,.97)');g.addColorStop(.7,'rgba(200,192,180,.6)');g.addColorStop(1,'rgba(200,192,180,0)');c.fillStyle=g;
 c.beginPath();c.moveTo(x-s*.05,y-s*.78);c.quadraticCurveTo(x-s*.14,y-s*.6,x-s*.13,y-s*.4);c.quadraticCurveTo(x-s*.3,y-s*.1,x-s*.42,y+s*.04);c.quadraticCurveTo(x,y-s*.02,x+s*.3,y+s*.05);c.quadraticCurveTo(x+s*.16,y-s*.3,x+s*.1,y-s*.5);c.quadraticCurveTo(x+s*.12,y-s*.7,x+s*.05,y-s*.78);c.fill();
 c.strokeStyle='rgba(120,110,100,.45)';c.lineWidth=Math.max(1,s*.003);for(let k=0;k<7;k++){c.beginPath();c.moveTo(x-s*.04+k*s*.012,y-s*.55);c.quadraticCurveTo(x-s*.1+k*s*.03,y-s*.25,x-s*.3+k*s*.08,y);c.stroke()}
 // Ärmel wehend
 for(const d of[-1,1]){c.fillStyle='rgba(225,218,205,.85)';c.beginPath();c.moveTo(x+d*s*.08,y-s*.66);c.quadraticCurveTo(x+d*s*.3,y-s*.55,x+d*s*.38,y-s*.3);c.quadraticCurveTo(x+d*s*.2,y-s*.36,x+d*s*.1,y-s*.45);c.fill()}
 // rote Schärpe + Band
 c.fillStyle=`rgba(${BL},.95)`;c.fillRect(x-s*.12,y-s*.5,s*.24,s*.03);brush(c,SP([[x+s*.05,y-s*.49],[x+s*.25,y-s*.3],[x+s*.5,y-s*.35],[x+s*.7,y-s*.22]],5),{w:s*.018,col:BL,a:.95,dry:.4,seed:950,tout:.8,nb:5});
 // Gesicht
 const fx=x,fy=y-s*.84;c.fillStyle='rgba(236,230,220,1)';c.beginPath();c.ellipse(fx,fy,s*.042,s*.055,0,0,7);c.fill();c.fillStyle='rgba(8,7,6,1)';c.beginPath();c.moveTo(fx-s*.05,fy-s*.01);c.quadraticCurveTo(fx-s*.04,fy-s*.08,fx,fy-s*.075);c.quadraticCurveTo(fx+s*.05,fy-s*.08,fx+s*.05,fy-s*.01);c.quadraticCurveTo(fx+s*.02,fy-s*.06,fx,fy-s*.05);c.quadraticCurveTo(fx-s*.03,fy-s*.06,fx-s*.05,fy-s*.01);c.fill();
 c.fillStyle='rgba(10,8,8,1)';for(const d of[-1,1]){c.beginPath();c.ellipse(fx+d*s*.017,fy+s*.0,s*.011,s*.004,d*.15,0,7);c.fill()}c.fillStyle=`rgba(${BL},1)`;c.beginPath();c.ellipse(fx,fy+s*.03,s*.009,s*.004,0,0,7);c.fill();
 if(o.tear){c.strokeStyle=`rgba(${BLL},.9)`;c.lineWidth=Math.max(1,s*.003);c.beginPath();c.moveTo(fx-s*.017,fy+s*.006);c.lineTo(fx-s*.02,fy+s*.05);c.stroke()}
 // Haar vorne
 for(let k=0;k<6;k++){const d=k<3?-1:1;brush(c,SP([[fx+d*s*.03,fy-s*.05],[fx+d*s*(.05+k%3*.01),fy+s*.04],[fx+d*s*(.04+k%3*.02),fy+s*(.16+k%3*.04)]],4),{w:s*.012,col:'6,5,5',a:1,dry:.3,seed:970+k,tout:.9,nb:4})}
 c.restore();if(o.lantern!==false)lantern(c,x+s*.26,y-s*.38,s*.06,A)}
function yan(c,x,y,s,o={}){const J=rigFK(pose(o.pose||'stand',x,y-.46*s,o.f||1,o.ex||{}),s),h=s,f=J.f,ad=(P,dx,dy)=>[P[0]+f*dx*h,P[1]+dy*h];c.save();const F='#0e0c0b';c.fillStyle=F;
 // Schwertkasten auf dem Rücken
 c.save();c.translate(...ad(J.chest,-.09,-.05));c.rotate(-.25*f);c.fillStyle='#1c1612';c.fillRect(-h*.06,-h*.12,h*.12,h*.42);for(let k=0;k<5;k++){c.fillStyle='rgba(200,190,170,.8)';c.fillRect(-h*.05+k*h*.022,-h*.2,h*.012,h*.09)}c.fillStyle=`rgba(${BL},.9)`;c.fillRect(-h*.04,h*.02,h*.08,h*.1);c.restore();
 tLimb(c,J.hpB,J.knB,h*.07,h*.05);tLimb(c,J.knB,J.ftB,h*.05,h*.035);tLimb(c,J.hpF,J.knF,h*.075,h*.055);tLimb(c,J.knF,J.ftF,h*.05,h*.035);
 c.beginPath();c.moveTo(...ad(J.neck,-.1,.02));c.quadraticCurveTo(...ad(J.chest,-.17,0),...ad(J.hip,-.12,.08));c.lineTo(...ad(J.hip,.13,.08));c.quadraticCurveTo(...ad(J.chest,.17,.02),...ad(J.neck,.1,.02));c.fill();
 tLimb(c,J.shB,J.elB,h*.05,h*.042);tLimb(c,J.elB,J.haB,h*.042,h*.03);tLimb(c,J.shF,J.elF,h*.055,h*.045);tLimb(c,J.elF,J.haF,h*.045,h*.032);
 // Kalebasse
 const hp=ad(J.hip,.1,-.02);c.fillStyle='#5a1410';c.beginPath();c.arc(hp[0],hp[1]+h*.03,h*.03,0,7);c.arc(hp[0],hp[1]-h*.01,h*.02,0,7);c.fill();
 // Sutra-Tattoos
 c.fillStyle='rgba(200,185,160,.35)';c.font=`${Math.max(6,h*.018)}px NotoSC`;for(let k=0;k<4;k++)c.fillText('卍敕令雷'[k],J.elF[0]-h*.008,J.elF[1]+h*(.02+k*.022));
 // Kopf: Glatze, Bart, Augenbinde optional
 const hd=J.head;c.fillStyle='#1a1512';c.beginPath();c.ellipse(hd[0],hd[1],h*.055,h*.062,0,0,7);c.fill();c.strokeStyle=`rgba(${PALE},.45)`;c.lineWidth=Math.max(1,h*.004);c.beginPath();c.arc(hd[0],hd[1],h*.055,-2.6,-1.2);c.stroke();
 for(let k=0;k<7;k++)brush(c,SP([[hd[0]+(k-3)*h*.01,hd[1]+h*.03],[hd[0]+(k-3)*h*.014+f*h*.01,hd[1]+h*.12+hash(k)*h*.04]],3),{w:h*.012,col:'140,130,118',a:.9,dry:.4,seed:1100+k,tout:.8,nb:4});
 c.fillStyle='rgba(240,200,150,.9)';c.beginPath();c.arc(hd[0]+f*h*.025,hd[1]-h*.01,h*.006,0,7);c.fill();if(o.patch){c.fillStyle='#000';c.fillRect(hd[0]-h*.05,hd[1]-h*.02,h*.1,h*.012)}
 // Rand- und Strohumhang
 for(let k=0;k<14;k++){const p=ad(J.neck,-.12+k*.018,.02);c.strokeStyle='rgba(70,58,44,.8)';c.lineWidth=Math.max(1,h*.005);c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[0]+(hash(k)-.5)*h*.02,p[1]+h*(.12+hash(k*2)*.04));c.stroke()}
 c.restore()}
function ning(c,x,y,s,o={}){const J=rigFK(pose(o.pose||'reach',x,y-.46*s,o.f||1,o.ex||{}),s),h=s,f=J.f,ad=(P,dx,dy)=>[P[0]+f*dx*h,P[1]+dy*h];c.save();c.fillStyle='#1d1a18';
 tLimb(c,J.hpB,J.knB,h*.04,h*.03);tLimb(c,J.knB,J.ftB,h*.03,h*.02);tLimb(c,J.hpF,J.knF,h*.042,h*.032);tLimb(c,J.knF,J.ftF,h*.03,h*.02);
 c.fillStyle='#2a2622';c.beginPath();c.moveTo(...ad(J.neck,-.05,0));c.lineTo(...ad(J.hip,-.11,.22));c.lineTo(...ad(J.hip,.11,.22));c.lineTo(...ad(J.neck,.05,0));c.fill();
 c.strokeStyle='rgba(200,190,170,.25)';c.lineWidth=Math.max(1,h*.003);c.beginPath();c.moveTo(...ad(J.neck,0,0));c.lineTo(...ad(J.hip,.02,.2));c.stroke();
 c.fillStyle='#2a2622';tLimb(c,J.shB,J.elB,h*.04,h*.035);tLimb(c,J.elB,J.haB,h*.035,h*.025);tLimb(c,J.shF,J.elF,h*.04,h*.035);tLimb(c,J.elF,J.haF,h*.035,h*.025);
 // Pinsel + Talisman
 const hf=J.haF,tp=ad(hf,.12,-.06);c.strokeStyle='#5a3a20';c.lineWidth=Math.max(2,h*.008);c.beginPath();c.moveTo(...ad(hf,-.03,.015));c.lineTo(...tp);c.stroke();c.fillStyle='#000';c.beginPath();c.ellipse(tp[0],tp[1],h*.01,h*.02,-.9*f,0,7);c.fill();
 if(o.tal!==false){c.save();c.translate(tp[0]+f*h*.13,tp[1]-h*.04);c.rotate(-.1*f);c.fillStyle='rgba(230,200,120,.95)';c.fillRect(-h*.04,-h*.1,h*.08,h*.2);c.fillStyle=`rgba(${BL},1)`;c.font=`bold ${h*.035}px NotoSC`;c.textAlign='center';c.fillText('敕',0,-h*.04);c.fillText('令',0,h*.01);c.fillText('破',0,h*.06);
  c.globalCompositeOperation='lighter';const g=c.createRadialGradient(0,0,0,0,0,h*.25);g.addColorStop(0,'rgba(255,120,60,.35)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-h*.25,-h*.25,h*.5,h*.5);c.restore()}
 const hd=J.head;c.fillStyle='#d9cdb8';c.beginPath();c.ellipse(hd[0],hd[1],h*.04,h*.05,0,0,7);c.fill();c.fillStyle='#0a0908';c.fillRect(hd[0]-h*.045,hd[1]-h*.075,h*.09,h*.04);c.fillRect(hd[0]-f*h*.06,hd[1]-h*.07,h*.03,h*.012);
 c.beginPath();c.ellipse(hd[0]+f*h*.015,hd[1]-h*.005,h*.006,h*.004,0,0,7);c.fill();c.beginPath();c.ellipse(hd[0]-f*h*.012,hd[1]-h*.005,h*.006,h*.004,0,0,7);c.fill();c.restore()}
function bai(c,x,y,s,pn='guard',f=1,o={}){const J=rigFK(pose(pn,x,y-.46*s,f),s);
 // weißes langes Haar
 for(let k=0;k<12;k++){const pts=[];for(let m=0;m<=6;m++){const v=m/6;pts.push([J.head[0]-f*(v*s*(.22+k*.01)),J.head[1]+v*s*(.1+k*.012)+Math.sin(v*4+k)*s*.015])}brush(c,SP(pts,4),{w:s*.014,col:PALE,a:.75,dry:.5,seed:1200+k,tout:.8,nb:4})}
 asn(c,J,T0,Object.assign({col:'22,20,19',rimCol:'220,210,190',noMask:true},o));
 const hd=pullHead(J,.62).head,r=s*.042,mx=hd[0]+f*s*.018,my=hd[1]+s*.008;c.save();c.translate(mx,my);c.scale(f,1);const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'rgb(250,222,150)');g.addColorStop(.6,'rgb(190,150,70)');g.addColorStop(1,'rgb(90,64,24)');c.fillStyle=g;
 c.beginPath();c.ellipse(0,0,r,r*1.3,0,0,7);c.fill();c.fillStyle='#000';for(const d of[-1,1]){c.beginPath();c.ellipse(d*r*.4,-r*.2,r*.26,r*.07,d*.2,0,7);c.fill()}c.restore();
 // zweite Klinge
 const g2=c.createLinearGradient(...J.haB,J.haB[0]-f*s*.3,J.haB[1]+s*.1);g2.addColorStop(0,'rgba(160,156,150,1)');g2.addColorStop(1,'rgba(255,255,255,1)');c.strokeStyle=g2;c.lineWidth=Math.max(1.5,s*.008);c.beginPath();c.moveTo(...J.haB);c.lineTo(J.haB[0]-f*s*.32,J.haB[1]+s*.1);c.stroke()}
function mother(c,x,y,s,o={}){c.save();const col='14,10,10';
 // Äste-Arme
 for(let k=0;k<8;k++){const d=k<4?-1:1,u=(k%4)/3;brush(c,SP([[x,y-s*.5],[x+d*s*(.3+u*.2),y-s*(.6+u*.3)],[x+d*s*(.6+u*.35),y-s*(.45+u*.5)],[x+d*s*(.8+u*.3),y-s*(.2+u*.6)]],6),{w:s*.05,col,a:1,dry:.4,seed:1300+k,tin:.05,tout:.9,nb:12})}
 // Körper: Stamm mit Ketten
 brush(c,SP([[x,y+s*.1],[x-s*.04,y-s*.3],[x,y-s*.62]],6),{w:s*.3,col,a:1,dry:.3,seed:1350,tin:.02,tout:.3,wet:.9,nb:24});
 c.strokeStyle='rgba(120,110,100,.5)';c.lineWidth=Math.max(1,s*.006);for(let k=0;k<5;k++){c.beginPath();c.moveTo(x-s*.15,y-s*(.1+k*.09));c.quadraticCurveTo(x,y-s*(.05+k*.09),x+s*.15,y-s*(.12+k*.09));c.stroke()}
 // Kopf: großes Porzellangesicht, Krone aus Masken
 const hx=x,hy=y-s*.78;for(let k=0;k<9;k++){const a=-Math.PI*(.12+k*.095);maskHD(c,hx+Math.cos(a)*s*.2,hy+Math.sin(a)*s*.2,s*.035,k<4?-1:1,1,0,0)}
 const g=c.createRadialGradient(hx-s*.04,hy-s*.04,s*.02,hx,hy,s*.15);g.addColorStop(0,'rgb(245,238,226)');g.addColorStop(1,'rgb(150,140,128)');c.fillStyle=g;c.beginPath();c.ellipse(hx,hy,s*.11,s*.145,0,0,7);c.fill();
 c.fillStyle='#000';for(const d of[-1,1]){c.beginPath();c.moveTo(hx+d*s*.015,hy-s*.02);c.quadraticCurveTo(hx+d*s*.05,hy-s*.05,hx+d*s*.08,hy-s*.03);c.quadraticCurveTo(hx+d*s*.05,hy-s*.005,hx+d*s*.015,hy-s*.02);c.fill()}
 c.fillStyle=`rgba(${BL},1)`;c.beginPath();c.ellipse(hx,hy+s*.075,s*.022,s*.008,0,0,7);c.fill();c.strokeStyle=`rgba(${BLL},.9)`;c.lineWidth=Math.max(1,s*.004);for(const d of[-1,1]){c.beginPath();c.moveTo(hx+d*s*.05,hy-s*.01);c.lineTo(hx+d*s*.052,hy+s*.1);c.stroke()}
 c.strokeStyle='rgba(30,26,24,.6)';c.lineWidth=Math.max(1,s*.003);c.beginPath();c.moveTo(hx-s*.03,hy-s*.14);c.lineTo(hx-s*.01,hy-s*.06);c.lineTo(hx-s*.04,hy+s*.02);c.stroke();
 if(o.eyesGlow){c.save();c.globalCompositeOperation='lighter';for(const d of[-1,1]){const gg=c.createRadialGradient(hx+d*s*.048,hy-s*.025,0,hx+d*s*.048,hy-s*.025,s*.06);gg.addColorStop(0,'rgba(255,50,40,.9)');gg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gg;c.fillRect(hx+d*s*.048-s*.06,hy-s*.085,s*.12,s*.12)}c.restore()}
 c.restore()}
function kid(c,x,y,s,o={}){const J=rigFK(pose(o.pose||'stand',x,y-.46*s,o.f||1),s);c.save();c.fillStyle=o.col||'#2a221c';tLimb(c,J.hpF,J.ftF,s*.05,s*.03);tLimb(c,J.hpB,J.ftB,s*.05,s*.03);c.beginPath();c.moveTo(...J.neck);c.lineTo(J.hip[0]-s*.1,J.hip[1]+s*.12);c.lineTo(J.hip[0]+s*.1,J.hip[1]+s*.12);c.fill();tLimb(c,J.shF,J.haF,s*.04,s*.03);tLimb(c,J.shB,J.haB,s*.04,s*.03);
 c.fillStyle='#d8c8b0';c.beginPath();c.ellipse(J.head[0],J.head[1],s*.07,s*.08,0,0,7);c.fill();c.fillStyle='#120e0c';c.beginPath();c.ellipse(J.head[0],J.head[1]-s*.04,s*.075,s*.05,0,Math.PI,0);c.fill();if(o.white){c.fillStyle=`rgba(${PALE},.9)`;c.beginPath();c.ellipse(J.head[0],J.head[1]-s*.045,s*.076,s*.05,0,Math.PI,0);c.fill()}c.restore()}
// ---------- Effekte ----------
function bigText(c,txt,x,y,size,col=PALE,rot=0,font='NotoSC',wt='900'){c.save();c.translate(x,y);c.rotate(rot);c.font=`${wt} ${size}px ${font}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle='rgba(0,0,0,.95)';c.lineWidth=size*.12;c.strokeText(txt,0,0);c.fillStyle=`rgb(${col})`;c.fillText(txt,0,0);c.restore()}
function speedR(c,cx,cy,r0,n=60,seed=5,a=.8){const R=rng(seed);for(let i=0;i<n;i++){const an=R()*7,r1=2400;brush(c,SP([[cx+Math.cos(an)*r1,cy+Math.sin(an)*r1],[cx+Math.cos(an)*(r0+R()*200),cy+Math.sin(an)*(r0+R()*200)]],3),{w:6+R()*20,a,dry:.55,seed:i+seed*50,tin:.2,tout:.9,nb:5})}}
function bloodBurst(c,x,y,r,seed=1){bsplat(c,x,y,60,r,seed,1,0,40);for(let k=0;k<4;k++){const a=hash(seed+k)*7;bloodArc(c,SP([[x,y],[x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.4-40],[x+Math.cos(a)*r*1.2,y+Math.sin(a)*r*.7]],4),1,22,seed+k*3)}}
function vignetteRed(c,a=.4){const g=c.createRadialGradient(W/2,H/2,300,W/2,H/2,1150);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(40,0,4,${a})`);c.fillStyle=g;c.fillRect(0,0,W,H)}
function lb(c){c.fillStyle='#000';c.fillRect(0,0,W,70);c.fillRect(0,H-70,W,70)}
