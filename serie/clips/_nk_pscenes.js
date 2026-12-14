// ===== Pilot-Schauplätze (statische Hintergründe, werden pro Shot gecacht) =====
const LK_G={lp:[1500,300],rim:'240,240,230',mul:'232,238,230',ma:.1,vig:'20,24,20',va:.4};
const LK_F={lp:[1300,120],rim:'240,250,230',mul:'235,240,230',ma:.1,vig:'10,14,10',va:.4};
const LK_V={lp:[1500,260],rim:'255,200,140',mul:'240,228,215',ma:.12,glow:[1300,600,900,'255,170,90',.25],vig:'14,10,8',va:.45};
const LK_N={lp:[1400,200],rim:'200,220,255',mul:'210,220,240',ma:.15,glow:[1400,200,800,'200,220,255',.2],vig:'2,4,10',va:.5};
const LK_I={lp:[960,620],rim:'255,190,120',mul:'255,225,190',ma:.12,glow:[960,640,900,'255,170,90',.4],vig:'14,6,0',va:.5};
const LK_B={lp:[1500,160],rim:'200,255,210',mul:'215,235,220',ma:.15,glow:[1500,180,900,'200,230,255',.22],vig:'2,8,6',va:.5};
const LK_M={lp:[960,400],rim:'255,210,140',mul:'255,228,180',ma:.12,glow:[960,400,1000,'255,190,90',.3],vig:'10,6,0'};
const SC={
 black(c){c.fillStyle='#000';c.fillRect(0,0,W,H)},
 grave(c){LOC.graveyard(c)},
 graveClose(c){skyG(c,[[0,'#8a948c'],[.6,'#c0c4b8'],[1,'#3a3e38']]);mist(c,560,160,.6,'210,214,206');for(let i=0;i<5;i++)tomb(c,200+i*400,1000-(i%2)*40,260+(i%3)*60,'86,92,86',(i-2)*.04);banners(c,1700,1000,420,'240,238,230');deadTree(c,240,880,520,4,'50,52,48');mist(c,980,120,.5,'200,204,196')},
 forest(c){LOC.forest(c)},
 forestClose(c){skyG(c,[[0,'#7a8c84'],[1,'#3c4a38']]);for(let i=0;i<7;i++)leafTree(c,i*320-60,1060,1100+(i%3)*160,90+i,[60+(i%3)*8,98,54]);mist(c,700,200,.4,'190,200,190');c.fillStyle='#4a5a3a';c.fillRect(0,980,W,100);grass(c,0,W,1000,240,4,'70,100,56')},
 forestEdge(c){LOC.forest(c);c.save();c.globalAlpha=.85;skyG(c,[[0,'rgba(60,50,60,.0)'],[1,'rgba(0,0,0,0)']]);c.restore();houses(c,880,7,'70,64,60','255,190,110',6,.9,.9);for(let k=0;k<6;k++)lampC(c,300+k*280,800,10,'255,190,110',.8);mist(c,860,80,.4,'170,170,170')},
 // Dorf in der Abenddämmerung nach dem Regen (Gasthaus ohne Klinke)
 village(c,v=0){skyG(c,[[0,'#3a4458'],[.5,'#8a7a78'],[.7,'#c89a70'],[1,'#3a3430']]);karst(c,540,6,'80,84,96',.8);mist(c,600,90,.4,'170,160,160');
  const off=[0,-500,-900,-300][v];c.save();c.translate(off,0);
  for(let i=0;i<7;i++){const x=i*420+120,w=380,y=560+(i%2)*30;c.fillStyle=gradFill(c,x-w/2,0,x+w/2,0,[[0,'rgb(70,60,52)'],[.5,'rgb(110,96,80)'],[1,'rgb(70,60,52)']]);c.fillRect(x-w/2,y,w,880-y);roofline(c,x,y,w*1.22,170,'40,38,44',1,i+2);
   c.fillStyle='rgba(255,200,120,.9)';c.fillRect(x-60,y+90,120,90);c.strokeStyle='rgb(40,28,18)';c.lineWidth=6;c.strokeRect(x-60,y+90,120,90);c.beginPath();c.moveTo(x,y+90);c.lineTo(x,y+180);c.moveTo(x-60,y+135);c.lineTo(x+60,y+135);c.stroke();glow(c,x,y+135,160,'255,170,80',.35);
   lampC(c,x+w/2-30,y+30,14,'255,150,70');}
  c.restore();
  if(v===0||v===1){c.fillStyle='rgb(60,40,30)';c.fillRect(1360,520,40,500);c.fillRect(1760,520,40,500);c.fillRect(1330,500,500,40);roofline(c,1580,500,620,110,'40,30,30',1,9);c.fillStyle='rgb(200,170,90)';c.fillRect(1480,560,200,60);c.fillStyle='rgb(40,20,10)';c.font='900 44px NotoSC';c.textAlign='center';c.fillText('义 庄 村',1580,605);flagPole(c,1300,1000,380)}
  if(v===2){forgeFire(c,560,960,360,0);anvil(c,820,1000,230);weaponRack(c,1060,960,260);for(let k=0;k<5;k++)barrel(c,1500+k*70,1000,110)}
  if(v===3){c.fillStyle='rgb(80,60,40)';c.fillRect(300,560,1300,440);roofline(c,950,560,1500,160,'50,40,34',1,4);c.fillStyle='rgb(30,22,16)';c.fillRect(380,640,1140,360);for(let k=0;k<8;k++){c.fillStyle='rgb(110,80,50)';c.fillRect(380+k*160,640,14,360)}c.fillStyle='rgb(170,150,90)';c.fillRect(380,900,1140,100)}
  c.fillStyle=gradFill(c,0,880,0,H,[[0,'rgb(90,76,60)'],[1,'rgb(50,42,34)']]);c.fillRect(0,880,W,200);c.fillStyle='rgba(180,190,200,.25)';for(let k=0;k<8;k++){c.beginPath();c.ellipse(200+k*240,960+(k%3)*30,90,10,0,0,7);c.fill()}
  poster(c,v===1?600:1250,700,90);laundry(c,100,500,620,5,3);grass(c,0,W,1075,140,8,'70,80,50')},
 village0(c){SC.village(c,0)},village1(c){SC.village(c,1)},village2(c){SC.village(c,2)},village3(c){SC.village(c,3)},
 inn(c){c.fillStyle=gradFill(c,0,0,0,H,[[0,'#2a1a10'],[1,'#120a06']]);c.fillRect(0,0,W,H);for(let k=0;k<12;k++){c.fillStyle=`rgb(${60+k%3*6},${40+k%2*4},24)`;c.fillRect(k*170,0,150,860)}c.fillStyle='rgba(20,10,4,.5)';c.fillRect(0,0,W,H);
  for(const x of[120,960,1800])pillar(c,x,0,880,50,'#2a1a0c','#5a3a1c');c.fillStyle='rgb(150,190,200)';c.fillRect(1300,180,380,300);c.strokeStyle='#2a1a0c';c.lineWidth=12;c.strokeRect(1300,180,380,300);c.beginPath();c.moveTo(1490,180);c.lineTo(1490,480);c.moveTo(1300,330);c.lineTo(1680,330);c.stroke();
  c.fillStyle='rgb(60,36,20)';c.fillRect(0,860,W,220);c.fillStyle='rgb(90,56,30)';c.fillRect(560,760,800,26);c.fillRect(600,786,26,120);c.fillRect(1300,786,26,120);
  for(let k=0;k<4;k++)jar(c,200+k*60,880,100,'90,60,40');lampC(c,400,260,22,'255,170,90');lampC(c,1100,240,22,'255,170,90');c.fillStyle='rgba(200,40,30,.8)';c.fillRect(60,200,40,140);c.fillRect(1820,200,40,140)},
 bambooNight(c){skyG(c,[[0,'#06120e'],[.6,'#0e2a1e'],[1,'#030806']]);orb(c,1500,180,70,'230,245,255','160,200,230',.8,1);bambooG(c,16,77,'30,70,46',.7,10,18);bambooG(c,12,78,'20,50,30',.9,18,30);mist(c,760,160,.35,'120,170,140');c.fillStyle='#0c1a10';c.fillRect(0,960,W,120);grass(c,0,W,1000,200,6,'40,80,50')},
 temple(c){skyG(c,[[0,'#0a1420'],[.6,'#1a2c3a'],[1,'#05080c']]);orb(c,1500,220,110,'235,240,255','170,200,240',.85,1);stars(c,120,5,.6);bambooG(c,10,90,'20,50,36',.8,12,22);
  c.fillStyle='#141a1e';c.fillRect(200,600,700,380);roofline(c,550,600,900,200,'20,24,30',1,3);c.fillStyle='#0a0e10';c.fillRect(470,720,160,260);for(let k=0;k<5;k++){c.fillStyle='#22282c';c.fillRect(260+k*130,650,26,330)}
  c.save();c.translate(560,780);c.rotate(-.15);c.fillStyle='#2a2e30';c.fillRect(-60,0,120,40);c.restore();
  // die Hängende Weide
  c.fillStyle='rgb(44,40,36)';c.beginPath();c.moveTo(1180,1000);c.bezierCurveTo(1220,800,1150,620,1240,420);c.lineTo(1340,420);c.bezierCurveTo(1380,620,1330,820,1420,1000);c.fill();
  for(let k=0;k<70;k++){const R=rng(k+400);const x=1000+R()*700,y0=300+R()*200,len=300+R()*450;c.strokeStyle=`rgba(${70+R()*30|0},${100+R()*30|0},${70},${.5+R()*.4})`;c.lineWidth=2+R()*3;c.beginPath();c.moveTo(x,y0);c.quadraticCurveTo(x+(R()-.5)*40,y0+len*.5,x+(R()-.5)*60,y0+len);c.stroke()}
  for(let k=0;k<12;k++)wash(c,1100+hash(k)*500,280+hash(k+9)*200,140,70,.5,500+k,'50,80,56');
  c.fillStyle='#10161a';c.fillRect(0,980,W,100);for(let k=0;k<8;k++){c.strokeStyle='rgb(40,36,30)';c.lineWidth=14-k;c.beginPath();c.moveTo(1300,990);c.quadraticCurveTo(1300+(k-4)*120,1030,1300+(k-4)*260,1060+k*3);c.stroke()}
  mist(c,900,140,.35,'140,160,190')},
 templeClose(c){skyG(c,[[0,'#0a1420'],[1,'#05080c']]);orb(c,1600,200,90,'235,240,255','170,200,240',.8,1);for(let k=0;k<90;k++){const R=rng(k+600);const x=R()*W,y0=-20,len=500+R()*600;c.strokeStyle=`rgba(${60+R()*30|0},${90+R()*30|0},${64},${.4+R()*.4})`;c.lineWidth=3+R()*4;c.beginPath();c.moveTo(x,y0);c.quadraticCurveTo(x+(R()-.5)*60,len*.5,x+(R()-.5)*80,len);c.stroke()}mist(c,900,200,.45,'130,150,180');c.fillStyle='#0c1014';c.fillRect(0,1000,W,80)},
 roots(c){SC.temple(c);c.fillStyle='rgba(10,8,10,.35)';c.fillRect(0,0,W,H)},
 memory(c){skyG(c,[[0,'#6a3a14'],[.6,'#c8843a'],[1,'#4a2a10']]);c.fillStyle='rgba(255,220,160,.25)';c.fillRect(200,150,500,380);c.fillStyle='rgb(90,50,24)';c.fillRect(0,860,W,220);c.fillStyle='rgb(70,40,20)';c.fillRect(1200,600,500,280);glow(c,1450,700,380,'255,170,80',.7);c.fillStyle='rgba(255,200,100,.9)';c.beginPath();c.ellipse(1450,760,120,40,0,0,7);c.fill();steam(c,1450,640,5,4,'255,240,220',.3,1);for(let k=0;k<5;k++)jar(c,300+k*70,880,100,'120,80,40')},
 brass(c){LOC.brassHall(c)},
 brassMirror(c){LOC.brassHall(c);c.fillStyle='rgba(20,10,4,.45)';c.fillRect(0,0,W,H);c.fillStyle='rgb(150,110,40)';c.beginPath();c.ellipse(960,500,330,420,0,0,7);c.fill();c.fillStyle=gradFill(c,660,0,1260,0,[[0,'rgb(190,160,100)'],[.5,'rgb(250,230,180)'],[1,'rgb(150,110,60)']]);c.beginPath();c.ellipse(960,500,290,380,0,0,7);c.fill()}
};
