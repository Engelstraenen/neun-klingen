// ===== Storyboard 3: jede Folge eine eigene Welt =====
// S1E1 Nebelfriedhof · E2 Bambustempel · E3 Geistermarkt · E4 Messingkloster · E5 Schneestadt · E6 Dorf in der Sonne
// E7 Sturm am See · E8 Feuernacht · E9 See im Sonnenaufgang · E10 Schneesturm im Westgebirge
// S2/S3: jede Folge ein eigener Ort (goldener Fluss, Geisterstadt, Gericht, Nebelbrücke, Papiergipfel, Palast, Pfirsichhain, Tuschewelt, Lilienbrücke, Gletschernacht …)
function tomb(c,x,gy,s,col,rot=0){c.save();c.translate(x,gy);c.rotate(rot);c.fillStyle=`rgb(${col})`;c.beginPath();c.moveTo(-s*.3,0);c.lineTo(-s*.3,-s*.75);c.quadraticCurveTo(0,-s*1.05,s*.3,-s*.75);c.lineTo(s*.3,0);c.fill();
 c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-s*.3,-s*.75,s*.08,s*.75);c.fillStyle='rgba(40,40,40,.6)';c.font=`900 ${s*.2}px NotoSC`;c.textAlign='center';c.fillText('之',0,-s*.45);c.fillText('墓',0,-s*.2);c.restore()}
function banners(c,x,gy,h,col){c.strokeStyle='rgba(40,34,30,.9)';c.lineWidth=4;c.beginPath();c.moveTo(x,gy);c.lineTo(x,gy-h);c.stroke();c.fillStyle=`rgba(${col},.9)`;c.beginPath();c.moveTo(x,gy-h);c.quadraticCurveTo(x+30,gy-h*.6,x+10,gy-h*.25);c.lineTo(x+40,gy-h*.3);c.quadraticCurveTo(x+60,gy-h*.65,x+44,gy-h);c.fill()}
function paperMoney(c,n,seed,col='230,220,190'){const R=rng(seed);for(let i=0;i<n;i++){c.save();c.translate(R()*W,R()*H);c.rotate(R()*7);c.fillStyle=`rgba(${col},${.5+R()*.4})`;c.fillRect(-12,-12,24,24);c.strokeStyle='rgba(120,90,40,.6)';c.lineWidth=1.5;c.beginPath();c.arc(0,0,6,0,7);c.stroke();c.restore()}}
function blossoms(c,n,seed,col='255,190,210'){const R=rng(seed);for(let i=0;i<n;i++){const x=R()*W,y=R()*H,s=3+R()*7;c.fillStyle=`rgba(${col},${.5+R()*.5})`;for(let k=0;k<5;k++){c.beginPath();c.ellipse(x+Math.cos(k*1.26)*s,y+Math.sin(k*1.26)*s,s*.8,s*.5,k*1.26,0,7);c.fill()}}}
function blossomTree(c,x,gy,s,seed){c.strokeStyle='rgb(50,30,30)';c.lineCap='round';const R=rng(seed);const br=(x0,y0,a,l,w,d)=>{const x1=x0+Math.cos(a)*l,y1=y0+Math.sin(a)*l;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2+(R()-.5)*l*.3,(y0+y1)/2,x1,y1);c.stroke();if(d>0){br(x1,y1,a-.5-R()*.3,l*.7,w*.65,d-1);br(x1,y1,a+.4+R()*.3,l*.7,w*.65,d-1)}else for(let k=0;k<5;k++)wash(c,x1+(R()-.5)*70,y1+(R()-.5)*60,36+R()*30,30+R()*24,.6,seed*7+k+d,R()<.5?'255,190,210':'255,225,235')};br(x,gy,-Math.PI/2,s*.32,s*.05,4)}
function dunes(c,base,seed,col,a=1,amp=80){ridge(c,0,base,amp,seed,col,a,.0012)}
function blizzard(c,a=1){const R=rng(31);c.save();c.lineCap='round';for(let i=0;i<700;i++){const x=R()*2200-100,y=R()*1200-60,l=10+R()*40,z=R();c.strokeStyle=`rgba(240,245,255,${(.1+z*.5)*a})`;c.lineWidth=1+z*3;c.beginPath();c.moveTo(x,y);c.lineTo(x-l,y+l*.25);c.stroke()}c.restore()}
function bokeh(c,n,seed,cols,r0=20,r1=70,a=.35){const R=rng(seed);c.save();c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const x=R()*W,y=R()*H,r=lerp(r0,r1,R()),col=cols[i%cols.length];const g=c.createRadialGradient(x,y,r*.6,x,y,r);g.addColorStop(0,P_(col,a));g.addColorStop(.9,P_(col,a*.8));g.addColorStop(1,P_(col,0));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}c.restore()}

Object.assign(LOC,{
 graveyard(c){skyG(c,[[0,'#8a948c'],[.5,'#b8beb2'],[.75,'#cfd0c4'],[1,'#4a4e46']]);orb(c,1500,300,70,'255,250,235','240,230,200',.6,0);
  ridge(c,0,640,120,4,'120,128,120',.8,.0018);deadTree(c,1700,760,520,5,'50,52,48');deadTree(c,180,720,420,8,'70,72,66');mist(c,620,120,.6,'210,214,206');
  const R=rng(17);for(let i=0;i<22;i++){const v=R(),x=R()*W,gy=700+v*v*360,s=60+v*v*150;tomb(c,x,gy,s,`${90+v*-30|0},${96+v*-30|0},${90+v*-30|0}`,(R()-.5)*.25);if(R()<.4)maskHD(c,x+s*.4,gy-s*.1,s*.18,1,1,0,0)}
  for(let i=0;i<6;i++)banners(c,200+i*320,900,260,'240,238,230');mist(c,900,140,.5,'200,204,196');paperMoney(c,50,5)},
 bambooHall(c){skyG(c,[[0,'#0c2016'],[1,'#03080a']]);bambooG(c,14,501,'40,90,56',.6,14,24);c.fillStyle='rgba(10,20,14,.55)';c.fillRect(0,0,W,H);
  for(const x of[120,700,1220,1800])pillar(c,x,0,1080,60,'#1a120a','#4a3420');c.fillStyle='#2a1c10';c.fillRect(0,880,W,200);c.fillStyle='rgba(200,255,200,.06)';for(let k=0;k<10;k++)c.fillRect(0,890+k*18,W,3);
  for(let i=0;i<5;i++)lightCone(c,300+i*330,0,250+i*360,900,80,'190,255,200',.07);fireflies(c,30,12,'200,255,160')},
 marketClose(c){skyG(c,[[0,'#140a24'],[1,'#05030c']]);bokeh(c,70,8,['255,140,60','80,220,255','255,90,170','255,210,90','140,255,170'],20,110,.28)},
 brassHall(c){skyG(c,[[0,'#2a1a08'],[1,'#0e0804']]);for(let r=0;r<4;r++)for(let k=0;k<10;k++){const x=150+k*180,y=150+r*190;c.fillStyle='rgb(130,92,36)';c.fillRect(x-60,y-70,120,150);c.fillStyle='rgb(220,206,180)';c.beginPath();c.ellipse(x,y,40,52,0,0,7);c.fill();c.fillStyle='rgba(20,10,10,.8)';for(const d of[-1,1]){c.beginPath();c.ellipse(x+d*14,y-6,7,3,0,0,7);c.fill()}c.fillStyle='rgba(180,30,40,.8)';c.fillRect(x-6,y+20,12,3)}
  for(let i=0;i<6;i++)lightCone(c,200+i*300,0,240+i*300,1080,70,'255,210,130',.07);c.fillStyle='#1a0e04';c.fillRect(0,920,W,160);steam(c,300,900,6,8,'240,230,210',.2,1);steam(c,1600,900,6,9,'240,230,210',.2,1)},
 snowRoofs(c){skyG(c,[[0,'#6a7ab8'],[.5,'#d8b0c8'],[.7,'#ffd8c0'],[1,'#a0a8c8']]);orb(c,1400,640,90,'255,250,240','255,200,180',.8,0);snowPeaks(c,760,65,'110,110,150','245,245,255',320,.8,1);
  for(let i=0;i<7;i++){const x=i*300+60,y=880-(i%2)*40;c.fillStyle='rgb(60,56,80)';c.fillRect(x-120,y,240,300);roofline(c,x,y,340,180,'50,46,70',1,i+5);c.fillStyle='rgb(240,244,255)';c.beginPath();c.ellipse(x,y-58,150,18,0,0,7);c.fill()}snow(c,180,11,.7)},
 workshop(c){skyG(c,[[0,'#3a2412'],[1,'#120804']]);c.fillStyle='rgb(240,210,150)';c.fillRect(1100,120,620,520);c.fillStyle='#3a2412';c.fillRect(1395,120,30,520);c.fillRect(1100,370,620,24);lightCone(c,1400,380,1000,1080,260,'255,220,150',.18);
  for(let k=0;k<8;k++){c.fillStyle=`rgba(${120+k*10},${80+k*6},40,1)`;c.fillRect(100+k*110,250+(k%3)*40,30,200)}c.fillStyle='#2a1608';c.fillRect(0,900,W,180);glow(c,500,820,200,'255,140,50',.5)},
 lakeStorm(c){skyG(c,[[0,'#0a1a20'],[.6,'#1e3a40'],[1,'#040a0c']]);for(let k=0;k<6;k++)wash(c,k*380,180+(k%2)*80,300,120,.6,820+k,'6,14,18');LOC.storm&&0;
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(200,255,240,.9)';c.lineWidth=4;let x=600,y=0;c.beginPath();c.moveTo(x,y);const R=rng(8);while(y<620){x+=(R()-.5)*90;y+=40+R()*40;c.lineTo(x,y)}c.stroke();c.restore();
  ridge(c,0,640,80,4,'10,24,26',1,.002);water(c,660,'#1a3438','#020606');for(let k=0;k<30;k++){const R=rng(k+90);c.strokeStyle='rgba(200,240,230,.18)';c.lineWidth=3;c.beginPath();c.moveTo(R()*W,680+R()*380);c.quadraticCurveTo(R()*W,680+R()*380,R()*W,680+R()*380);c.stroke()}},
 hut(c){skyG(c,[[0,'#0c1a1c'],[1,'#020606']]);c.fillStyle='#1a2a26';c.fillRect(0,0,W,H);for(let k=0;k<14;k++){c.fillStyle=`rgba(${60+k*2},${50+k},30,1)`;c.fillRect(k*140,0,120,900)}
  c.fillStyle='rgba(10,30,30,.6)';c.fillRect(0,0,W,H);c.fillStyle='rgb(150,190,180)';c.fillRect(1300,200,360,300);c.strokeStyle='#2a1c10';c.lineWidth=10;c.strokeRect(1300,200,360,300);rainL(c,.6,'200,230,220');
  for(let k=0;k<5;k++){c.strokeStyle='rgba(80,60,30,.9)';c.lineWidth=3;c.beginPath();c.moveTo(150+k*100,200);c.quadraticCurveTo(200+k*100,400,150+k*100,600);c.stroke()}c.fillStyle='#24180c';c.fillRect(0,900,W,180)},
 fireNight(c){skyG(c,[[0,'#120402'],[.55,'#4a1206'],[1,'#a0400e']]);for(let i=0;i<40;i++){const R=rng(i+200);wash(c,R()*W,600+R()*480,80+R()*140,140+R()*160,.35,960+i,i%2?'255,140,40':'255,200,80')}embers(c,140,9,T,'255,180,70',1)},
 lakeSun(c){skyG(c,[[0,'#2a3a6a'],[.45,'#e0906a'],[.6,'#ffd090'],[1,'#20302e']]);orb(c,960,600,140,'255,250,220','255,180,100',1,0);ridge(c,0,640,90,4,'60,50,60',1,.002);water(c,660,'#a07060','#0a1414');reflect(c,960,660,380,'255,200,140',.7,90)},
 blizzardPeaks(c){skyG(c,[[0,'#3a4458'],[.6,'#8a94a8'],[1,'#d0d6e0']]);snowPeaks(c,800,75,'70,78,96','220,226,236',460,.8,1.2);mist(c,760,140,.6,'200,206,220');c.fillStyle='#dce2ea';c.fillRect(0,960,W,120);blizzard(c,1)},
 goldRiver(c){skyG(c,[[0,'#2a1c06'],[.5,'#8a6a20'],[.7,'#e0b850'],[1,'#3a2a08']]);mist(c,600,200,.6,'240,210,140');ridge(c,0,620,100,5,'90,64,20',.6,.002);water(c,680,'#e0b040','#4a3008');
  for(let k=0;k<12;k++)lampC(c,120+k*160,760+hash(k)*120,10,'255,250,200',.8);lilies(c,960,1080,40,4,'200,30,30')},
 mistBridge(c){skyG(c,[[0,'#1a2440'],[.6,'#4a5a80'],[1,'#0a1020']]);mist(c,700,200,.7,'160,180,220');water(c,760,'#2a3a60','#060a14');
  c.fillStyle='#141a2a';c.beginPath();c.moveTo(200,820);c.quadraticCurveTo(960,620,1720,820);c.lineTo(1720,850);c.quadraticCurveTo(960,660,200,850);c.fill();for(let k=0;k<14;k++){const x=260+k*105,y=820-Math.sin((k+.5)/14*Math.PI)*190;c.fillRect(x,y-60,8,60);lampC(c,x+4,y-70,10,'240,244,255',.9)}},
 peach(c){skyG(c,[[0,'#3a2050'],[.5,'#c07aa0'],[1,'#401838']]);orb(c,1500,260,70,'255,240,250','255,180,220',.8,0);for(let i=0;i<6;i++)blossomTree(c,100+i*360,1000,600+(i%2)*160,60+i);c.fillStyle='#3a1a30';c.fillRect(0,980,W,100);blossoms(c,160,7)},
 inkWorld(c){skyG(c,[[0,'#e8e2d4'],[1,'#c8c0ae']]);for(let k=0;k<24;k++){const R=rng(k+300);brush(c,SP([[960,600],[960+(R()-.5)*1900,600+(R()-.5)*1100]],4),{w:40+R()*60,col:'10,10,10',a:.9,dry:.5,seed:700+k,tout:.9})}},
 loess(c){skyG(c,[[0,'#8a5a2a'],[.5,'#d0904a'],[1,'#6a3a14']]);orb(c,1400,300,120,'255,230,180','240,150,60',.6,0);for(let i=0;i<4;i++)dunes(c,600+i*110,10+i,`${170-i*30},${110-i*20},${60-i*10}`,1,140-i*20);
  const R=rng(4);c.save();c.lineCap='round';for(let i=0;i<300;i++){c.strokeStyle=`rgba(240,200,140,${.1+R()*.25})`;c.lineWidth=2+R()*5;const x=R()*W,y=R()*H;c.beginPath();c.moveTo(x,y);c.lineTo(x+60+R()*120,y+10);c.stroke()}c.restore()},
 glacier(c){skyG(c,[[0,'#020818'],[.6,'#0c2048'],[1,'#103060']]);stars(c,300,13,.9);c.save();c.globalCompositeOperation='lighter';for(let k=0;k<3;k++){const g=c.createLinearGradient(0,100+k*60,W,300+k*80);g.addColorStop(0,'rgba(60,255,180,0)');g.addColorStop(.5,'rgba(60,255,180,.18)');g.addColorStop(1,'rgba(120,120,255,0)');c.fillStyle=g;c.fillRect(0,80+k*70,W,120)}c.restore();
  snowPeaks(c,860,85,'30,50,90','150,190,240',460,1,1.2);c.fillStyle='#90b0e0';c.fillRect(0,960,W,120)}
});
const F3={
coldopen(c){look({lp:[1500,300],rim:'240,240,230',mul:'235,240,232',ma:.1,vig:'20,24,20',va:.4});LOC.graveyard(c);heroAt(c,960,940,500,'stand',1,{glow:1});[[300,1],[540,.8],[1380,.85],[1640,1]].forEach(([x,s])=>asnAt(c,x,950,340*s,'crouch',x<960?1:-1,{}))},
dying(c){look({lp:[1500,300],rim:'240,240,230',mul:'232,238,230',ma:.12,vig:'20,24,20',va:.45});LOC.graveyard(c);c.fillStyle='rgba(60,64,58,.35)';c.fillRect(0,0,W,H);heroAt(c,1250,960,600,'stand',-1,{drawn:1,bloody:1},{blade:150,sF:-30,eF:-20});asnAt(c,620,980,520,'kneel',1,{split:0});bsplat(c,620,940,12,40,9,1);bigText(c,'…兄?',700,300,80,'40,40,40',0,'Zhi','400')},
ghostning(c){look({lp:[400,720],rim:'210,255,200',mul:'225,245,215',ma:.15,glow:[400,720,800,'255,200,120',.3],vig:'2,8,4'});LOC.bambooHall(c);candle(c,400,760,1.3);fig(c,a=>mao(a,820,1000,440,T,{ph:1}),{lp:LP(),rimCol:LK.rim});ghost(c,1200,920,580,{tear:1,lantern:true})},
beams(c){look({lp:[960,900],rim:'255,200,90',mul:'240,240,200',ma:.12,glow:[960,1000,1100,'255,140,50',.45],vig:'6,10,2'});LOC.bamboo(c);for(let i=0;i<24;i++){const R=rng(i+400);wash(c,R()*W,760+R()*320,80+R()*120,140+R()*160,.4,980+i,i%2?'255,140,40':'255,200,80')}
 c.fillStyle='#0c1408';c.fillRect(0,540,W,40);roofline(c,960,560,1800,140,'14,20,10',1,3);yan(c,560,560,420,{pose:'attack',f:1});heroAt(c,1360,560,420,'guard',-1);embers(c,90,3,T,'255,170,60',1)},
truce(c){look({lp:[960,760],rim:'210,255,200',mul:'230,245,215',ma:.12,glow:[960,780,800,'255,190,110',.35],vig:'2,8,4'});LOC.bambooHall(c);candle(c,960,780,1.4);fig(c,a=>{a.fillStyle='#3a2010';a.fillRect(700,830,520,30);a.fillStyle='#5a3418';[820,1100].forEach(x=>{a.beginPath();a.ellipse(x,800,30,36,0,0,7);a.fill()})},{lp:LP()});
 yan(c,640,980,520,{pose:'stand',f:1});heroAt(c,1300,980,520,'stand',-1,{drawn:0});bigText(c,'干杯',960,200,90,'230,255,210')},
armopen(c){look({lp:[960,560],rim:'255,150,220',mul:'240,220,255',ma:.12,glow:[960,560,800,'255,120,200',.3],vig:'6,2,12'});LOC.marketClose(c);FRM._armopenFig(c)},
whisper(c){look({lp:[1500,200],rim:'120,230,255',mul:'225,215,255',ma:.12,glow:[1500,300,900,'80,220,255',.3],vig:'4,2,12'});LOC.marketClose(c);shenFace(c,960,600,380,T,{});bigText(c,'„YE…“',1500,300,90,'190,240,255',0,'Zhi','400')},
archive(c){look({lp:[960,200],rim:'255,210,140',mul:'255,228,180',ma:.12,glow:[960,400,1000,'255,190,90',.3],vig:'10,6,0'});LOC.brassHall(c);malerin(c,1180,1010,520,{f:-1});fig(c,a=>huJiuwei(a,640,1010,360,T,{fan:.5,f:1}),{lp:LP(),rimCol:LK.rim})},
mirror(c){look({lp:[1300,300],rim:'255,210,140',mul:'255,228,180',ma:.12,glow:[1300,500,700,'255,200,110',.35],vig:'10,6,0'});LOC.brassHall(c);c.fillStyle='rgba(20,10,4,.5)';c.fillRect(0,0,W,H);
 c.fillStyle='rgb(150,110,40)';c.beginPath();c.ellipse(1300,520,340,440,0,0,7);c.fill();c.fillStyle=gradFill(c,1000,0,1600,0,[[0,'rgb(200,170,110)'],[.5,'rgb(250,230,180)'],[1,'rgb(160,120,60)']]);c.beginPath();c.ellipse(1300,520,300,400,0,0,7);c.fill();
 c.save();c.beginPath();c.ellipse(1300,520,300,400,0,0,7);c.clip();maskHD(c,1300,520,150,-1,1,0,0);c.restore();heroAt(c,600,1060,640,'stand',1)},
bai(c){look({lp:[1400,640],rim:'255,190,210',mul:'240,225,245',ma:.1,glow:[1400,700,1000,'255,170,180',.3],vig:'10,8,20',va:.4});LOC.snowRoofs(c);bai(c,960,830,480,'guard',1)},
armbreak(c){look({lp:[960,540],rim:'255,220,150',mul:'245,245,255',ma:.05,vig:'40,40,60',va:.3});skyG(c,[[0,'#e8ecf6'],[1,'#c0c8d8']]);speedR(c,960,540,220,70,3,.5);const R=rng(8);for(let i=0;i<30;i++){c.save();c.translate(960+(R()-.5)*1000,540+(R()-.5)*640);c.rotate(R()*7);c.fillStyle=R()<.5?'rgb(200,150,60)':'rgb(120,80,40)';c.fillRect(-24,-12,48,24);c.restore()}bigText(c,'バキッ',960,540,200,'30,30,40');snow(c,120,4,.6,'255,255,255')},
soulgive(c){look({lp:[1150,500],rim:'255,200,220',mul:'240,228,245',ma:.1,glow:[1150,600,800,'255,200,220',.35],vig:'10,8,20',va:.4});LOC.snowRoofs(c);c.fillStyle='rgba(240,244,255,.9)';c.fillRect(0,960,W,120);heroAt(c,820,1000,520,'kneel',1);ghost(c,1150,940,560,{fade:.6,lantern:false,tear:1})},
unmask(c){look({lp:[960,300],rim:'255,200,220',mul:'240,228,245',ma:.1,vig:'10,8,20',va:.4});LOC.snowRoofs(c);c.fillStyle='rgba(20,18,30,.55)';c.fillRect(0,0,W,H);FRM._unmaskFig(c)},
kill(c){look({lp:[1500,220],rim:'255,230,180',mul:'255,240,215',ma:.08,vig:'40,24,8',va:.35});LOC.village(c);kid(c,700,1000,420,{white:1,pose:'attack'});fig(c,a=>robeFig(a,1180,1000,420,{robe:['170,80,90','250,170,170'],trim:'250,230,200',sash:'200,40,50',skin:'240,214,190',hair:'bun',f:-1,eyeOpen:1.4}),{lp:LP(),rimCol:LK.rim});bloodBurst(c,1080,640,260,11);bigText(c,'命令だ',960,140,90,'60,30,20')},
forge(c){look({lp:[1400,380],rim:'255,220,150',mul:'255,230,190',ma:.1,glow:[500,820,800,'255,140,50',.4],vig:'20,10,0'});LOC.workshop(c);fig(c,a=>mao(a,700,1000,560,T,{ph:1}),{lp:LP(),rimCol:LK.rim});
 c.save();c.translate(1000,880);c.rotate(-.2);c.fillStyle='rgb(190,130,80)';c.fillRect(-160,-26,320,52);c.fillStyle='rgb(200,160,60)';c.fillRect(120,-30,50,60);c.restore();glow(c,1000,880,100,'255,160,200',.6)},
break(c){look({lp:[600,100],rim:'200,255,240',mul:'205,235,232',ma:.2,glow:[600,300,800,'180,255,240',.2],vig:'0,6,6'});LOC.lakeStorm(c);heroAt(c,960,1000,620,'scream',1,{glow:1});rainL(c,1.3,'200,235,230');bigText(c,'ア゙ア゙ア゙ッ',960,170,120,'220,250,245')},
forgive(c){look({lp:[960,600],rim:'255,210,170',mul:'255,232,215',ma:.1,glow:[960,620,1000,'255,180,120',.35],vig:'10,10,10',va:.4});LOC.lakeSun(c);heroAt(c,880,1000,600,'kneel',1);ghost(c,1080,960,580,{tear:1,lantern:false})},
confess(c){look({lp:[1480,350],rim:'200,255,240',mul:'215,240,232',ma:.15,glow:[960,760,800,'255,190,110',.35],vig:'0,6,6'});LOC.hut(c);candle(c,960,800,1.2);yan(c,960,1040,640,{pose:'kneel'});bigText(c,'„ICH HABE IHN GEMACHT.“',960,140,56,'220,250,240',0,'NotoSC','700')},
spy(c){look({lp:[600,100],rim:'200,255,240',mul:'205,235,232',ma:.2,glow:[600,300,800,'180,255,240',.2],vig:'0,6,6'});LOC.lakeStorm(c);mother(c,1300,1120,760,{eyesGlow:1});ning(c,520,1040,420,{f:1});c.fillStyle='rgba(240,236,220,1)';c.beginPath();c.moveTo(700,700);c.lineTo(760,680);c.lineTo(740,720);c.lineTo(780,740);c.lineTo(720,736);c.fill();rainL(c,.8,'200,235,230')},
eye(c){look({lp:[960,900],rim:'255,190,90',mul:'255,214,170',ma:.15,glow:[960,1000,1100,'255,120,40',.45],vig:'14,4,0'});LOC.fireNight(c);yan(c,700,1100,900,{pose:'scream',patch:1});bloodBurst(c,760,300,220,15);bigText(c,'ぐあっ',1400,300,140,'255,230,190')},
sister(c){look({lp:[960,900],rim:'255,190,90',mul:'255,214,170',ma:.15,glow:[960,900,1100,'255,120,40',.4],vig:'14,4,0'});LOC.fireNight(c);c.fillStyle='rgba(20,6,2,.4)';c.fillRect(0,0,W,H);FRM._sisterFig(c)},
bigtal(c){look({lp:[960,430],rim:'120,255,240',mul:'255,225,200',ma:.1,glow:[960,430,1000,'90,255,230',.45],vig:'14,4,0'});LOC.fireNight(c);c.save();c.translate(960,430);c.globalCompositeOperation='lighter';c.strokeStyle='rgba(120,255,230,.9)';c.lineWidth=10;c.strokeRect(-260,-380,520,760);c.font='900 170px NotoSC';c.textAlign='center';c.fillStyle='rgba(140,255,235,.95)';c.fillText('敕',0,-170);c.fillText('令',0,20);c.fillText('破',0,210);c.restore();fireflies(c,120,8,'110,255,230',200,1700,0,900);ning(c,960,1060,360,{f:1})},
climb(c){look({lp:[960,600],rim:'255,210,170',mul:'255,232,215',ma:.1,glow:[960,620,1000,'255,180,120',.3],vig:'10,10,10',va:.45});LOC.lakeSun(c);treeFort(c,1500,1600,1.8);heroAt(c,800,700,420,'leap',1,{drawn:1});[[500,500,1],[1100,420,-1],[900,980,1]].forEach(([x,y,f])=>asnAt(c,x,y,300,'leap',f))},
tree(c){look({lp:[960,600],rim:'255,210,170',mul:'255,232,215',ma:.1,glow:[960,620,1000,'255,180,120',.3],vig:'10,10,10',va:.45});LOC.lakeSun(c);treeFort(c,1100,900,.9);villager(c,300,1000,240,{hat:'douli',robe:['50,50,60','110,100,110']});villager(c,420,1000,220,{hat:'douli',robe:['50,50,60','110,100,110']})},
reveal(c){look({lp:[960,600],rim:'255,210,170',mul:'255,232,215',ma:.1,glow:[960,620,1000,'255,180,120',.3],vig:'10,10,10',va:.45});LOC.lakeSun(c);c.fillStyle='rgba(20,10,10,.35)';c.fillRect(0,0,W,H);bai(c,960,1200,1100,'stand',-1);bigText(c,'„SIE IST UNSERE MUTTER.“',960,980,58,'255,240,220',0,'NotoSC','700')},
mother(c){look({lp:[960,300],rim:'220,235,255',mul:'230,236,250',ma:.1,vig:'20,24,36',va:.4});LOC.blizzardPeaks(c);mother(c,960,1200,1000,{eyesGlow:1});heroAt(c,300,1060,300,'stand',1);blizzard(c,.6)},
lantern(c){look({lp:[960,300],rim:'255,200,160',mul:'230,236,250',ma:.1,vig:'20,24,36',va:.4});LOC.blizzardPeaks(c);const R=rng(3);for(let i=0;i<40;i++){c.save();c.translate(960+(R()-.5)*800,500+(R()-.5)*500);c.rotate(R()*7);c.fillStyle=R()<.5?'rgba(190,24,26,.9)':'rgba(255,180,80,.9)';c.beginPath();c.moveTo(0,0);c.lineTo(40+R()*40,10);c.lineTo(10,30+R()*30);c.fill();c.restore()}ghost(c,960,1040,420,{lantern:false,fade:.3})},
mooneye(c){look({lp:[960,500],rim:'255,210,110',mul:'230,236,250',ma:.1,glow:[960,500,1000,'255,200,80',.35],vig:'20,24,36',va:.4});LOC.blizzardPeaks(c);c.fillStyle='rgba(30,20,50,.9)';c.beginPath();c.ellipse(960,440,300,110,0,0,7);c.fill();glow(c,960,440,240,'255,200,60',.6);c.fillStyle='rgb(255,200,70)';c.beginPath();c.ellipse(960,440,100,100,0,0,7);c.fill();c.fillStyle='#000';c.beginPath();c.ellipse(960,440,18,90,0,0,7);c.fill();
 for(let k=-6;k<=6;k++){c.strokeStyle='rgba(200,20,40,.9)';c.lineWidth=5;c.beginPath();c.moveTo(960+k*45,320);c.lineTo(960+k*45+10,560);c.stroke()}blizzard(c,.5)},
ferry(c){look({lp:[960,300],rim:'255,230,150',mul:'255,240,200',ma:.1,glow:[960,700,1100,'255,210,90',.35],vig:'20,12,0'});LOC.goldRiver(c);c.fillStyle='#2a1a08';c.beginPath();c.moveTo(560,880);c.lineTo(1360,880);c.lineTo(1250,950);c.lineTo(680,950);c.fill();heroAt(c,820,885,380,'stand',1);ferryman(c,1180,885,420,{f:-1})},
widow(c){look({lp:[960,300],rim:'220,230,255',mul:'225,232,255',ma:.15,glow:[960,700,1000,'220,230,255',.25],vig:'2,4,14'});LOC.mistBridge(c);yan(c,780,860,460,{pose:'kneel'});ghost(c,1150,840,460,{lantern:true})},
soup(c){look({lp:[1500,260],rim:'255,200,230',mul:'255,232,245',ma:.1,glow:[1300,640,900,'255,190,220',.35],vig:'20,6,20'});LOC.peach(c);c.fillStyle='#4a2030';c.fillRect(1050,600,560,380);roofline(c,1330,600,720,220,'60,24,40',1,5);lampC(c,1100,660,22,'255,200,150');lampC(c,1560,660,22,'255,200,150');mengPo(c,1360,990,440,{f:-1});ghost(c,820,990,540,{lantern:false})},
demon(c){look({lp:[960,500],rim:'60,60,60',mul:'250,248,240',ma:.05,vig:'60,56,50',va:.3});LOC.inkWorld(c);bai(c,960,1100,700,'scream',1,{col:'10,10,10'});bigText(c,'墨',1650,200,200,'180,20,24')},
paper(c){F2.paper(c)},
eye2(c){look({lp:[960,300],rim:'150,255,220',mul:'210,225,255',ma:.12,glow:[960,300,1000,'80,255,180',.2],vig:'0,2,12'});LOC.glacier(c);PEAKS.forEach(([x,y],i)=>{if(i!==1)jian(c,x,y+260,0,170,{glow:.7,tassel:true})});
 c.strokeStyle='rgba(255,60,60,.95)';c.lineWidth=6;for(let k=0;k<6;k++){c.beginPath();c.moveTo(PEAKS[1][0],PEAKS[1][1]+300);c.lineTo(PEAKS[1][0]+(k-2.5)*50,PEAKS[1][1]+180-k*12);c.stroke()}heroAt(c,960,1060,300,'stand',1)},
brother(c){look({lp:[1400,300],rim:'255,210,150',mul:'255,230,200',ma:.1,glow:[1400,300,1000,'255,180,90',.35],vig:'30,14,0'});LOC.loess(c);heroAt(c,800,1000,520,'attack',1,{drawn:1});bai(c,1150,1000,520,'fall',-1,{rimCol:'255,210,150'});bloodBurst(c,1050,560,260,21)}
};
FRM._armopenFig=function(c){c.save();c.translate(960,560);c.rotate(-.2);c.fillStyle='rgb(150,100,60)';c.fillRect(-700,-120,1400,240);for(let k=0;k<6;k++){c.fillStyle='rgb(200,150,80)';c.fillRect(-640+k*230,-110,200,220);c.strokeStyle='rgba(90,60,30,.8)';c.lineWidth=4;c.strokeRect(-640+k*230,-110,200,220)}
 c.globalCompositeOperation='lighter';const g=c.createRadialGradient(0,0,0,0,0,360);g.addColorStop(0,'rgba(255,240,250,.95)');g.addColorStop(.3,'rgba(255,90,200,.6)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-400,-400,800,800);c.restore()};
FRM._unmaskFig=function(c){heroFaceL(c,600,560,1.2,{noMask:1,hair:PALE});c.save();c.translate(W,0);c.scale(-1,1);heroFaceL(c,600,560,1.2,{noMask:1,hair:PALE});c.restore();c.fillStyle='rgba(255,255,255,.8)';c.fillRect(955,0,10,H);bigText(c,'同じ顔',960,1000,60,'240,230,250')};
FRM._sisterFig=function(c){maskHD(c,700,540,220,1,1,0,0);c.save();c.beginPath();c.rect(960,0,960,H);c.clip();c.fillStyle='#e4d9c6';c.beginPath();c.ellipse(1240,540,170,220,0,0,7);c.fill();c.fillStyle='#0a0808';for(const d of[-1,1]){c.beginPath();c.ellipse(1240+d*60,500,30,10,0,0,7);c.fill()}c.restore();bigText(c,'„…JIE?“',960,980,56,'255,230,200',0,'NotoSC','700')};
Object.assign(FRM,F3);
// Maskenbaum im Sonnenaufgang: Himmel des alten treeFort ausblenden
function treeSun(c,cx,gy,s){const o=[sky,moon,skyline];sky=moon=skyline=()=>{};const fr=c.fillRect.bind(c);c.fillRect=(x,y,w,h)=>{if(c.fillStyle==='#070606')return;fr(x,y,w,h)};try{treeFort(c,cx,gy,s)}finally{[sky,moon,skyline]=o;c.fillRect=fr}}
FRM.climb=function(c){look({lp:[960,600],rim:'255,210,170',mul:'255,232,215',ma:.1,glow:[960,620,1000,'255,180,120',.3],vig:'10,10,10',va:.45});LOC.lakeSun(c);treeSun(c,1500,1600,1.8);heroAt(c,800,700,420,'leap',1,{drawn:1});[[500,500,1],[1100,420,-1],[900,980,1]].forEach(([x,y,f])=>asnAt(c,x,y,300,'leap',f))};
FRM.tree=function(c){look({lp:[960,600],rim:'255,210,170',mul:'255,232,215',ma:.1,glow:[960,620,1000,'255,180,120',.3],vig:'10,10,10',va:.45});LOC.lakeSun(c);treeSun(c,1100,900,.9);villager(c,300,1000,240,{hat:'douli',robe:['50,50,60','110,100,110']});villager(c,420,1000,220,{hat:'douli',robe:['50,50,60','110,100,110']})};

// ===== Grundstimmung pro Staffel =====
// S1: Xiangxi, trist, verregnet: entsättigt, kühles Grau-Grün, Nebel. Orte wechseln, Farben bleiben natürlich.
// S2: Unterwelt: dämmrig, Violett und Jade. S3: Rückkehr ins Licht: warm, golden.
const SEAS=[];STORY.seasons.forEach((S,si)=>S.eps.forEach(e=>e.sh.forEach(()=>SEAS.push(si))));
const GRADE=[{sat:.62,tint:'120,140,135',ta:.34,lift:'150,160,160',la:.07,con:.96},{sat:.58,tint:'100,80,160',ta:.5,lift:'70,50,110',la:.08,con:1},{sat:.8,tint:'255,185,115',ta:.38,lift:'255,215,165',la:.05,con:1.02}];
const _pfx3=window.postFX;window.postFX=function(c,t){_pfx3(c,t);const g=GRADE[SEAS[Math.round(t)]||0];c.save();c.setTransform(1,0,0,1,0,0);
 const tmp=SMALL.getContext('2d');const B=document.createElement('canvas');B.width=W;B.height=H;const b=B.getContext('2d');b.filter=`saturate(${g.sat}) contrast(${g.con})`;b.drawImage(c.canvas,0,0);
 c.globalCompositeOperation='source-over';c.drawImage(B,0,0);c.globalCompositeOperation='soft-light';c.globalAlpha=g.ta;c.fillStyle=`rgb(${g.tint})`;c.fillRect(0,0,W,H);
 c.globalCompositeOperation='screen';c.globalAlpha=g.la;c.fillStyle=`rgb(${g.lift})`;c.fillRect(0,0,W,H);c.restore()};

// ===== Natürlicher grüner Wald (braune Stämme, grünes Laub, Lichtstrahlen) =====
function leafTree(c,x,gy,s,seed,green=[60,96,52]){const R=rng(seed);c.fillStyle='rgb(74,56,40)';c.beginPath();c.moveTo(x-s*.035,gy);c.quadraticCurveTo(x-s*.02,gy-s*.5,x-s*.012,gy-s*.8);c.lineTo(x+s*.012,gy-s*.8);c.quadraticCurveTo(x+s*.02,gy-s*.5,x+s*.035,gy);c.fill();
 for(let k=0;k<26;k++){const a=R()*Math.PI*2,r=R()*s*.28,cx=x+Math.cos(a)*r*1.1,cy=gy-s*.78+Math.sin(a)*r*.75,l=.8+R()*.5;wash(c,cx,cy,s*(.09+R()*.08),s*(.07+R()*.06),.75,seed*31+k,`${green[0]*l|0},${green[1]*l|0},${green[2]*l|0}`)}}
function pine(c,x,gy,s,col='46,70,50'){c.fillStyle='rgb(70,52,38)';c.fillRect(x-s*.015,gy-s*.25,s*.03,s*.25);for(let k=0;k<6;k++){const y=gy-s*.15-k*s*.14,w=s*(.24-k*.035);c.fillStyle=`rgb(${col})`;c.beginPath();c.moveTo(x-w,y);c.lineTo(x,y-s*.22);c.lineTo(x+w,y);c.fill()}}
LOC.forest=function(c){skyG(c,[[0,'#7a8c84'],[.6,'#a6b4a4'],[1,'#3c4a38']]);karst(c,560,5,'110,124,118',.7);mist(c,600,160,.6,'190,200,190');
 for(let i=0;i<14;i++)pine(c,i*150+40,700+(i%3)*20,320+(i%4)*40,'78,98,80');mist(c,720,120,.5,'180,192,180');
 for(let i=0;i<9;i++)leafTree(c,i*240+(i%2)*80,820+(i%2)*30,720+(i%3)*120,70+i,[66+(i%3)*8,104+(i%2)*10,58]);
 c.fillStyle='#4a5a3a';c.fillRect(0,900,W,180);c.fillStyle='#8a7a5a';c.beginPath();c.moveTo(700,1080);c.quadraticCurveTo(900,940,1200,900);c.lineTo(1500,900);c.quadraticCurveTo(1300,960,1400,1080);c.fill();
 for(let i=0;i<5;i++)lightCone(c,500+i*260,0,300+i*300,1080,70,'255,250,220',.08);mist(c,960,140,.3,'200,210,196')};
FRM.city=function(c){look({lp:[1300,120],rim:'240,250,230',mul:'235,240,230',ma:.1,vig:'10,14,10',va:.4});LOC.forest(c);
 heroAt(c,330,960,480,'walk',1);[1060,860,660].forEach((x,i)=>fig(c,a=>jiangshi(a,x,950,430,T,{ph:i*.9,noTal:i===1,eyes:i===1?1:0}),{lp:LP(),rimCol:LK.rim}));fig(c,a=>mao(a,1370,940,520,T,{ph:1}),{lp:LP(),rimCol:LK.rim});lampC(c,1470,580,20,'255,200,120');mist(c,960,200,.25,'200,210,196');rainL(c,.25,'220,228,220')};
// Herbstwald natürlich: braune Stämme
maple=function(c,x,gy,s,seed,leaf){c.strokeStyle='rgb(84,60,42)';c.lineCap='round';const R=rng(seed);const br=(x0,y0,a,l,w,d)=>{const x1=x0+Math.cos(a)*l,y1=y0+Math.sin(a)*l;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();if(d>0){br(x1,y1,a-.4-R()*.3,l*.72,w*.65,d-1);br(x1,y1,a+.35+R()*.3,l*.7,w*.65,d-1)}else for(let k=0;k<8;k++)wash(c,x1+(R()-.5)*70,y1+(R()-.5)*60,34+R()*34,28+R()*26,.7,seed*9+k+d,R()<.5?'220,150,60':'200,110,40')};br(x,gy,-Math.PI/2,s*.35,s*.05,4)};

// ===== Nebenfiguren ausgearbeitet =====
// Dorfbewohner: Kittel mit Kreuzkragen und Gürtel, Hose, Stoffschuhe, Arme, Gesicht, Bambushut oder Haarknoten
function peasant(c,x,gy,s,o={}){const f=o.f||1,rb=o.robe||['50,44,36','120,104,80'],sk=o.skin||'206,172,140',dk=(col,k)=>col.split(',').map(v=>v*k|0).join(',');
 const shY=gy-s*.8,hr=s*.072,hx=x+f*s*.01,hy=gy-s*.9;
 // Beine/Hose
 const pants=o.pants||dk(rb[0],.8);for(const d of[-1,1]){c.fillStyle=gradFill(c,x+d*s*.08,0,x+d*s*.02,0,[[0,`rgb(${dk(pants,.7)})`],[1,`rgb(${pants})`]]);c.beginPath();c.moveTo(x+d*s*.015,gy-s*.42);c.lineTo(x+d*s*.085,gy-s*.42);c.lineTo(x+d*s*.075,gy-s*.07);c.lineTo(x+d*s*.025,gy-s*.07);c.fill();
  c.fillStyle='rgb(200,190,170)';c.fillRect(x+d*s*.08-s*.03,gy-s*.11,s*.055,s*.04);c.fillStyle='rgb(30,24,20)';c.beginPath();c.ellipse(x+d*s*.052+f*s*.012,gy-s*.025,s*.042,s*.022,0,0,7);c.fill()}
 // Kittel
 c.fillStyle=gradFill(c,x-s*.15,0,x+s*.15,0,[[0,`rgb(${rb[0]})`],[.6,`rgb(${rb[1]})`],[1,`rgb(${rb[0]})`]]);c.beginPath();c.moveTo(x-s*.1,shY);c.quadraticCurveTo(x-s*.13,gy-s*.6,x-s*.135,gy-s*.36);c.lineTo(x+s*.135,gy-s*.36);c.quadraticCurveTo(x+s*.13,gy-s*.6,x+s*.1,shY);c.quadraticCurveTo(x,shY-s*.02,x-s*.1,shY);c.fill();
 c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=s*.003;for(let k=0;k<5;k++){c.beginPath();c.moveTo(x+(k-2)*s*.04,gy-s*.55);c.lineTo(x+(k-2)*s*.055,gy-s*.37);c.stroke()}
 c.strokeStyle=`rgba(${o.trim||'200,185,150'},.9)`;c.lineWidth=s*.01;c.beginPath();c.moveTo(x-s*.05,shY+s*.005);c.lineTo(x+f*s*.04,gy-s*.6);c.moveTo(x+s*.05,shY+s*.005);c.lineTo(x-f*s*.01,gy-s*.66);c.stroke();
 c.fillStyle=`rgb(${o.sash||dk(rb[0],.55)})`;c.fillRect(x-s*.125,gy-s*.6,s*.25,s*.035);c.fillRect(x-f*s*.06,gy-s*.6,s*.02,s*.09);
 // Arme
 for(const d of[-1,1]){const ax=x+d*s*.1,dx=d===f?s*.03:0;c.fillStyle=d===f?`rgb(${rb[1]})`:`rgb(${dk(rb[0],.9)})`;c.beginPath();c.moveTo(ax-s*.025,shY+s*.01);c.quadraticCurveTo(ax+d*s*.06,gy-s*.65,ax+d*s*.04+dx,gy-s*.5);c.lineTo(ax+d*s*.0+dx,gy-s*.49);c.quadraticCurveTo(ax+d*s*.01,gy-s*.65,ax-s*.02*d,shY+s*.04);c.fill();
  c.fillStyle=`rgb(${sk})`;c.beginPath();c.ellipse(ax+d*s*.025+dx,gy-s*.475,s*.02,s*.025,0,0,7);c.fill()}
 if(o.hold)o.hold(c,x+f*s*.15,gy-s*.47,f);
 // Hals + Kopf
 c.fillStyle=`rgb(${dk(sk,.85)})`;c.fillRect(hx-s*.02,hy+hr*.5,s*.04,s*.05);
 const fg=c.createRadialGradient(hx+f*hr*.3,hy-hr*.3,hr*.1,hx,hy,hr*1.1);fg.addColorStop(0,`rgb(${sk})`);fg.addColorStop(1,`rgb(${dk(sk,.62)})`);c.fillStyle=fg;c.beginPath();c.ellipse(hx,hy,hr*.82,hr,0,0,7);c.fill();
 c.fillStyle=`rgb(${dk(sk,.8)})`;c.beginPath();c.ellipse(hx-f*hr*.78,hy+hr*.05,hr*.14,hr*.22,0,0,7);c.fill();
 c.fillStyle='rgba(20,12,10,.9)';for(const d of[-1,1]){c.beginPath();c.ellipse(hx+f*hr*.22+d*hr*.3,hy-hr*.02,hr*.11,hr*.06,0,0,7);c.fill();c.fillRect(hx+f*hr*.22+d*hr*.3-hr*.15,hy-hr*.24,hr*.3,hr*.05)}
 c.strokeStyle=`rgba(${dk(sk,.55)},.8)`;c.lineWidth=hr*.06;c.beginPath();c.moveTo(hx+f*hr*.25,hy+hr*.05);c.lineTo(hx+f*hr*.38,hy+hr*.28);c.lineTo(hx+f*hr*.24,hy+hr*.3);c.stroke();
 c.strokeStyle='rgba(90,40,30,.8)';c.beginPath();c.moveTo(hx+f*hr*.1,hy+hr*.5);c.quadraticCurveTo(hx+f*hr*.22,hy+hr*(.55+(o.smile||0)*.12),hx+f*hr*.36,hy+hr*.5);c.stroke();
 if(o.age){c.strokeStyle=`rgba(${dk(sk,.5)},.5)`;c.lineWidth=hr*.03;for(let k=0;k<3;k++){c.beginPath();c.moveTo(hx-hr*.35,hy-hr*.5+k*hr*.08);c.quadraticCurveTo(hx,hy-hr*.56+k*hr*.08,hx+hr*.4,hy-hr*.5+k*hr*.08);c.stroke()}c.fillStyle='rgb(200,196,190)';c.beginPath();c.moveTo(hx-hr*.2,hy+hr*.6);c.quadraticCurveTo(hx+f*hr*.2,hy+hr*1.6,hx+f*hr*.3,hy+hr*1.7);c.quadraticCurveTo(hx+f*hr*.4,hy+hr*1.0,hx+hr*.5,hy+hr*.6);c.fill()}
 const hc=o.hairCol||(o.age?'190,186,180':'18,14,12');c.fillStyle=`rgb(${hc})`;c.beginPath();c.ellipse(hx,hy-hr*.4,hr*.88,hr*.66,0,Math.PI,0);c.fill();c.beginPath();c.moveTo(hx-f*hr*.86,hy-hr*.4);c.quadraticCurveTo(hx-f*hr*.95,hy+hr*.2,hx-f*hr*.7,hy+hr*.35);c.lineTo(hx-f*hr*.6,hy-hr*.3);c.fill();
 if(o.hat==='douli'){c.fillStyle=gradFill(c,hx-hr*2.6,0,hx+hr*2.6,0,[[0,'rgb(120,96,60)'],[.5,'rgb(196,166,110)'],[1,'rgb(110,88,54)']]);c.beginPath();c.moveTo(hx-hr*2.5,hy-hr*.5);c.quadraticCurveTo(hx,hy-hr*.8,hx+hr*2.5,hy-hr*.5);c.lineTo(hx,hy-hr*1.9);c.fill();c.strokeStyle='rgba(80,60,30,.6)';c.lineWidth=hr*.04;for(let k=-4;k<=4;k++){c.beginPath();c.moveTo(hx,hy-hr*1.9);c.lineTo(hx+k*hr*.6,hy-hr*.58);c.stroke()}}
 else if(o.hair!=='short'){c.beginPath();c.arc(hx-f*hr*.1,hy-hr*1.1,hr*.4,0,7);c.fill();c.strokeStyle='rgb(150,110,60)';c.lineWidth=hr*.08;c.beginPath();c.moveTo(hx-hr*.6,hy-hr*1.2);c.lineTo(hx+hr*.5,hy-hr*1.0);c.stroke()}}
villager=function(c,x,gy,s,o={}){fig(c,a=>peasant(a,x,gy,s,o),{lp:LP(),rimCol:LK.rim,rimA:.4})};

// Hungriger Geist (饿鬼): Nadelhals, aufgeblähter Bauch, knochige Glieder, Fetzen, schwebt
hungryGhost=function(c,x,gy,s,seed){const R=rng(seed);c.save();c.globalAlpha=.9;const bone='150,170,155',dark='36,46,42',f=R()<.5?1:-1,sway=(R()-.5)*s*.06;
 // Nebelschweif statt Beinen
 for(let k=0;k<5;k++){const g=c.createLinearGradient(0,gy-s*.3,0,gy);g.addColorStop(0,`rgba(${bone},.5)`);g.addColorStop(1,`rgba(${bone},0)`);c.fillStyle=g;c.beginPath();c.moveTo(x-s*.1+k*s*.04,gy-s*.32);c.quadraticCurveTo(x-s*.12+k*s*.05+(R()-.5)*s*.1,gy-s*.15,x-s*.14+k*s*.07+(R()-.5)*s*.15,gy);c.lineTo(x-s*.11+k*s*.07,gy);c.quadraticCurveTo(x-s*.08+k*s*.05,gy-s*.15,x-s*.06+k*s*.04,gy-s*.32);c.fill()}
 // Bauch
 const bg=c.createRadialGradient(x+f*s*.04,gy-s*.42,s*.02,x,gy-s*.36,s*.17);bg.addColorStop(0,'rgb(190,205,190)');bg.addColorStop(.7,`rgb(${bone})`);bg.addColorStop(1,`rgb(${dark})`);c.fillStyle=bg;c.beginPath();c.ellipse(x,gy-s*.37,s*.14,s*.15,0,0,7);c.fill();
 c.strokeStyle='rgba(40,60,50,.4)';c.lineWidth=s*.004;c.beginPath();c.arc(x,gy-s*.3,s*.01,0,7);c.stroke();
 // Brustkorb
 c.fillStyle=`rgb(${dark})`;c.beginPath();c.moveTo(x-s*.07,gy-s*.5);c.quadraticCurveTo(x,gy-s*.66,x+s*.07,gy-s*.5);c.fill();c.strokeStyle=`rgba(${bone},.9)`;c.lineWidth=s*.008;for(let k=0;k<4;k++){c.beginPath();c.moveTo(x-s*.065+k*s*.004,gy-s*.52-k*s*.025);c.quadraticCurveTo(x,gy-s*.5-k*s*.028,x+s*.065-k*s*.004,gy-s*.52-k*s*.025);c.stroke()}
 // Nadelhals
 const nx=x+sway,ny=gy-s*.82;c.strokeStyle=`rgb(${bone})`;c.lineWidth=s*.016;c.beginPath();c.moveTo(x,gy-s*.6);c.quadraticCurveTo(x+sway*1.6,gy-s*.72,nx,ny);c.stroke();
 // Arme: lang, Knochengelenke, Krallen
 for(const d of[-1,1]){const ex=x+d*s*(.18+R()*.05),ey=gy-s*(.5+R()*.15),hxx=ex+d*s*(.04+R()*.06),hyy=ey+s*(.08+R()*.08);c.strokeStyle=`rgb(${bone})`;c.lineWidth=s*.012;c.beginPath();c.moveTo(x+d*s*.06,gy-s*.56);c.lineTo(ex,ey);c.lineTo(hxx,hyy);c.stroke();c.fillStyle=`rgb(${bone})`;c.beginPath();c.arc(ex,ey,s*.012,0,7);c.fill();c.lineWidth=s*.004;for(let k=0;k<4;k++){c.beginPath();c.moveTo(hxx,hyy);c.lineTo(hxx+d*s*(.01+k*.008),hyy+s*.04);c.stroke()}}
 // Fetzen
 c.fillStyle='rgba(60,70,64,.8)';for(let k=0;k<5;k++){c.beginPath();c.moveTo(x-s*.12+k*s*.06,gy-s*.5);c.lineTo(x-s*.1+k*s*.06,gy-s*.5);c.lineTo(x-s*.11+k*s*.06+(R()-.5)*s*.04,gy-s*(.25+R()*.12));c.fill()}
 // Schädelkopf mit langem Haar
 c.fillStyle='rgba(20,24,22,.9)';for(let k=0;k<9;k++){c.beginPath();c.moveTo(nx-s*.06+k*s*.015,ny-s*.04);c.quadraticCurveTo(nx-s*.08+k*s*.02,ny+s*.08,nx-s*.07+k*s*.018+(R()-.5)*s*.04,ny+s*(.14+R()*.08));c.lineTo(nx-s*.064+k*s*.018,ny+s*.1);c.lineTo(nx-s*.055+k*s*.015,ny-s*.04);c.fill()}
 const hg=c.createRadialGradient(nx+f*s*.015,ny-s*.02,s*.005,nx,ny,s*.07);hg.addColorStop(0,'rgb(210,222,210)');hg.addColorStop(1,`rgb(${bone})`);c.fillStyle=hg;c.beginPath();c.ellipse(nx,ny,s*.055,s*.065,0,0,7);c.fill();
 c.fillStyle='rgb(8,12,10)';for(const d of[-1,1]){c.beginPath();c.ellipse(nx+d*s*.022,ny-s*.008,s*.016,s*.02,0,0,7);c.fill()}c.beginPath();c.arc(nx,ny+s*.04,s*.006,0,7);c.fill();
 glow(c,nx,ny,s*.06,'170,255,200',.35);c.fillStyle='rgba(200,255,220,.95)';for(const d of[-1,1]){c.beginPath();c.arc(nx+d*s*.022,ny-s*.008,s*.005,0,7);c.fill()}c.restore()};

// ===== Tiere: Leben in die Welten =====
function _an(c,x,gy,s,f,fn){c.save();c.translate(x,gy);c.scale(f*s,s);fn(c);c.restore()}
function _g(c,x0,x1,c0,c1){return gradFill(c,x0,0,x1,0,[[0,`rgb(${c0})`],[.55,`rgb(${c1})`],[1,`rgb(${c0})`]])}
// Pferd (Seitenansicht, Höhe Widerrist = s)
function horse(c,x,gy,s,f=1,o={}){const col=o.col||'96,62,40',lt=o.lt||'150,104,70',mane=o.mane||'30,20,14',gz=o.graze?1:0;
 _an(c,x,gy,s,f,a=>{const leg=(x0,ph,back)=>{const kx=x0+(back?-.03:.02)+ph*.04,ky=-.32;a.strokeStyle=`rgb(${back?col.split(',').map(v=>v*.7|0).join(','):col})`;a.lineCap='round';a.lineWidth=.075;a.beginPath();a.moveTo(x0,-.62);a.lineTo(kx,ky);a.stroke();a.lineWidth=.045;a.beginPath();a.moveTo(kx,ky);a.lineTo(kx+ph*.03,-.05);a.stroke();a.fillStyle='rgb(30,24,20)';a.beginPath();a.ellipse(kx+ph*.03+.012,-.025,.035,.028,0,0,7);a.fill()};
  leg(-.42,-.4,1);leg(.3,.3,1);
  // Rumpf
  a.fillStyle=_g(a,-.6,.5,col,lt);a.beginPath();a.moveTo(-.55,-.72);a.bezierCurveTo(-.62,-1.0,-.2,-1.02,.1,-.98);a.bezierCurveTo(.3,-.98,.42,-.95,.48,-.84);a.bezierCurveTo(.52,-.68,.42,-.56,.3,-.55);a.bezierCurveTo(.05,-.5,-.3,-.52,-.45,-.56);a.bezierCurveTo(-.56,-.58,-.58,-.65,-.55,-.72);a.fill();
  // Hals + Kopf
  const hy=gz?.0:-1.45,hx=gz?.82:.78;a.beginPath();a.moveTo(.28,-.95);a.bezierCurveTo(.42,-1.2,.55,hy+.12,hx-.1,hy);a.lineTo(hx+.02,hy+.1);a.bezierCurveTo(.66,hy+.35,.55,-.8,.5,-.72);a.fill();
  a.save();a.translate(hx,hy);a.rotate(gz?1.25:.55);a.beginPath();a.moveTo(-.07,-.06);a.bezierCurveTo(.05,-.1,.25,-.08,.32,-.03);a.bezierCurveTo(.36,.02,.34,.08,.28,.09);a.bezierCurveTo(.15,.1,0,.09,-.08,.08);a.fill();
  a.fillStyle='rgb(20,14,10)';a.beginPath();a.arc(.06,-.03,.018,0,7);a.fill();a.beginPath();a.arc(.3,.04,.012,0,7);a.fill();a.fillStyle=`rgb(${col})`;a.beginPath();a.moveTo(-.04,-.06);a.lineTo(-.02,-.17);a.lineTo(.03,-.07);a.fill();a.restore();
  // Mähne + Schweif
  a.strokeStyle=`rgb(${mane})`;a.lineWidth=.02;for(let k=0;k<12;k++){const u=k/11,px=.3+(hx-.32)*u,py=-.97+(hy+.02+.97)*u;a.beginPath();a.moveTo(px,py);a.quadraticCurveTo(px-.08,py+.05,px-.06-(.04*Math.sin(k)),py+.14);a.stroke()}
  a.lineWidth=.03;for(let k=0;k<7;k++){a.beginPath();a.moveTo(-.56,-.9);a.quadraticCurveTo(-.72,-.75+k*.01,-.66-k*.012,-.35+k*.02);a.stroke()}
  leg(-.36,.3,0);leg(.38,-.3,0);
  if(o.saddle){a.fillStyle='rgb(120,30,30)';a.beginPath();a.moveTo(-.2,-.98);a.quadraticCurveTo(0,-1.06,.18,-.98);a.lineTo(.14,-.76);a.lineTo(-.16,-.76);a.fill();a.fillStyle='rgb(60,40,20)';a.fillRect(-.12,-1.04,.24,.06)}
  if(o.cart){a.strokeStyle='rgb(80,56,34)';a.lineWidth=.035;a.beginPath();a.moveTo(-.2,-.75);a.lineTo(-1.1,-.6);a.stroke();a.fillStyle='rgb(110,80,50)';a.fillRect(-1.75,-.85,.75,.32);a.strokeStyle='rgb(60,40,24)';a.lineWidth=.03;a.beginPath();a.arc(-1.38,-.32,.3,0,7);a.stroke();for(let k=0;k<6;k++){a.beginPath();a.moveTo(-1.38,-.32);a.lineTo(-1.38+Math.cos(k)*.3,-.32+Math.sin(k)*.3);a.stroke()}
   if(o.load){a.fillStyle='rgb(200,170,100)';for(let k=0;k<3;k++){a.beginPath();a.ellipse(-1.6+k*.22,-.92,.12,.1,0,0,7);a.fill()}}}})}
// Wasserbüffel
function buffalo(c,x,gy,s,f=1){_an(c,x,gy,s,f,a=>{const col='70,72,76',lt='120,122,124';a.strokeStyle=`rgb(${col})`;a.lineCap='round';a.lineWidth=.1;for(const[lx,b]of[[-.4,1],[.3,1],[-.32,0],[.38,0]]){a.beginPath();a.moveTo(lx,-.5);a.lineTo(lx+(b?-.02:.02),-.03);a.stroke()}
 a.fillStyle=_g(a,-.6,.5,col,lt);a.beginPath();a.ellipse(-.02,-.66,.58,.26,0,0,7);a.fill();a.beginPath();a.ellipse(.52,-.62,.17,.14,.4,0,7);a.fill();a.beginPath();a.ellipse(.66,-.5,.1,.08,.6,0,7);a.fill();
 a.strokeStyle='rgb(200,190,170)';a.lineWidth=.05;a.beginPath();a.moveTo(.5,-.72);a.quadraticCurveTo(.3,-.98,.12,-.86);a.stroke();a.fillStyle='rgb(15,15,15)';a.beginPath();a.arc(.58,-.66,.02,0,7);a.fill();a.strokeStyle=`rgb(${col})`;a.lineWidth=.025;a.beginPath();a.moveTo(-.58,-.72);a.quadraticCurveTo(-.7,-.5,-.62,-.32);a.stroke()})}
// Hund
function dog(c,x,gy,s,f=1,o={}){const col=o.col||'176,128,72',lt='220,180,120';_an(c,x,gy,s,f,a=>{a.strokeStyle=`rgb(${col})`;a.lineCap='round';a.lineWidth=.12;for(const lx of[-.42,.32]){a.beginPath();a.moveTo(lx,-.5);a.lineTo(lx+(o.sit&&lx<0?.1:0),-.04);a.stroke()}
 a.fillStyle=_g(a,-.6,.5,col,lt);a.beginPath();a.ellipse(-.05,-.62,.5,.2,o.sit?-.5:0,0,7);a.fill();
 a.beginPath();a.ellipse(.45,-.95,.17,.15,0,0,7);a.fill();a.beginPath();a.moveTo(.5,-1.0);a.quadraticCurveTo(.75,-.95,.76,-.88);a.lineTo(.52,-.84);a.fill();a.beginPath();a.moveTo(.35,-1.05);a.lineTo(.4,-1.24);a.lineTo(.5,-1.06);a.fill();a.beginPath();a.moveTo(.3,-.8);a.lineTo(.44,-.95);a.lineTo(.4,-.6);a.fill();
 a.fillStyle='rgb(20,14,10)';a.beginPath();a.arc(.5,-.98,.022,0,7);a.fill();a.beginPath();a.arc(.75,-.9,.025,0,7);a.fill();a.strokeStyle=`rgb(${col})`;a.lineWidth=.07;a.beginPath();a.moveTo(-.52,-.7);a.quadraticCurveTo(-.72,-.95,-.55,-1.05);a.stroke();
 if(o.bark){a.strokeStyle='rgba(255,255,255,.6)';a.lineWidth=.02;for(let k=0;k<3;k++){a.beginPath();a.arc(.78,-.9,.12+k*.08,-.6,.6);a.stroke()}}})}
// Huhn
function chicken(c,x,gy,s,f=1,col='230,220,200'){_an(c,x,gy,s,f,a=>{a.strokeStyle='rgb(220,160,60)';a.lineWidth=.06;for(const lx of[-.08,.08]){a.beginPath();a.moveTo(lx,-.35);a.lineTo(lx+.03,0);a.stroke()}
 a.fillStyle=`rgb(${col})`;a.beginPath();a.ellipse(0,-.5,.32,.22,-.15,0,7);a.fill();a.beginPath();a.moveTo(-.25,-.55);a.quadraticCurveTo(-.5,-.95,-.32,-.85);a.quadraticCurveTo(-.35,-.6,-.15,-.55);a.fill();a.beginPath();a.arc(.26,-.82,.13,0,7);a.fill();a.fillRect(.18,-.78,.12,.25);
 a.fillStyle='rgb(200,30,30)';a.beginPath();a.arc(.26,-.96,.06,0,7);a.arc(.33,-.94,.05,0,7);a.fill();a.beginPath();a.ellipse(.36,-.73,.03,.05,0,0,7);a.fill();a.fillStyle='rgb(230,170,50)';a.beginPath();a.moveTo(.38,-.84);a.lineTo(.48,-.8);a.lineTo(.38,-.77);a.fill();a.fillStyle='#111';a.beginPath();a.arc(.3,-.85,.02,0,7);a.fill()})}
// Katze (sitzend)
function cat(c,x,gy,s,f=1,col='60,52,46'){_an(c,x,gy,s,f,a=>{a.fillStyle=`rgb(${col})`;a.beginPath();a.ellipse(0,-.35,.26,.35,0,0,7);a.fill();a.beginPath();a.arc(.05,-.82,.17,0,7);a.fill();for(const d of[-1,1]){a.beginPath();a.moveTo(.05+d*.15,-.88);a.lineTo(.05+d*.12,-1.08);a.lineTo(.05+d*.02,-.95);a.fill()}
 a.strokeStyle=`rgb(${col})`;a.lineWidth=.07;a.lineCap='round';a.beginPath();a.moveTo(-.2,-.05);a.quadraticCurveTo(-.55,0,-.5,-.3);a.stroke();a.fillStyle='rgb(220,200,90)';for(const d of[-1,1]){a.beginPath();a.ellipse(.05+d*.07,-.84,.035,.025,0,0,7);a.fill()}})}
// Krähe/Vogel
function crow(c,x,y,s,flap=0,col='20,18,18'){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=`rgb(${col})`;if(flap!==null){const w=Math.sin(flap)*.5;c.beginPath();c.moveTo(-1,-.2-w);c.quadraticCurveTo(-.4,-.3,0,0);c.quadraticCurveTo(.4,-.3,1,-.2-w);c.quadraticCurveTo(.4,.05,0,.15);c.quadraticCurveTo(-.4,.05,-1,-.2-w);c.fill()}else{c.beginPath();c.ellipse(0,0,.35,.22,-.3,0,7);c.fill();c.beginPath();c.arc(.3,-.25,.14,0,7);c.fill();c.beginPath();c.moveTo(.4,-.26);c.lineTo(.6,-.2);c.lineTo(.4,-.18);c.fill();c.beginPath();c.moveTo(-.3,.05);c.lineTo(-.7,.2);c.lineTo(-.3,.15);c.fill()}c.restore()}
function flock(c,x,y,n,s,seed,col){const R=rng(seed);for(let i=0;i<n;i++)crow(c,x+(R()-.5)*s*40,y+(R()-.5)*s*14,s*(.7+R()*.6),R()*6,col)}
// Ente auf dem Wasser
function duck(c,x,y,s,f=1){_an(c,x,y,s,f,a=>{a.fillStyle='rgb(120,96,70)';a.beginPath();a.ellipse(0,-.15,.4,.17,0,0,7);a.fill();a.fillStyle='rgb(40,90,60)';a.beginPath();a.arc(.32,-.38,.12,0,7);a.fill();a.fillStyle='rgb(230,170,50)';a.beginPath();a.moveTo(.42,-.38);a.lineTo(.56,-.34);a.lineTo(.42,-.31);a.fill();a.strokeStyle='rgba(255,255,255,.25)';a.lineWidth=.02;a.beginPath();a.ellipse(0,0,.6,.06,0,0,7);a.stroke()})}
// Reh
function deer(c,x,gy,s,f=1){horse(c,x,gy,s,f,{col:'150,100,60',lt:'200,150,100',mane:'150,100,60'});_an(c,x,gy,s,f,a=>{a.strokeStyle='rgb(90,60,40)';a.lineWidth=.025;a.beginPath();a.moveTo(.78,-1.55);a.lineTo(.7,-1.8);a.lineTo(.62,-1.9);a.moveTo(.7,-1.8);a.lineTo(.8,-1.92);a.stroke();a.fillStyle='rgba(240,230,210,.8)';for(let k=0;k<6;k++){a.beginPath();a.arc(-.3+k*.1,-.88+Math.sin(k)*.04,.025,0,7);a.fill()}})}

// ---- Welche Tiere wo ----
const _A=(fn)=>c=>fig(c,fn,{lp:LP(),rimCol:LK.rim,rimA:.35});
const LIFE={
 coldopen:c=>{flock(c,1500,170,6,14,3);[[245,930],[1120,905]].forEach(([x,y])=>crow(c,x,y,26,null))},
 dying:c=>{flock(c,400,180,5,12,8);crow(c,1500,930,24,null)},
 city:c=>{flock(c,1300,200,7,11,4,'30,30,30');_A(a=>deer(a,1720,880,110,-1))(c)},
 market:c=>{_A(a=>{dog(a,170,1010,80,1);cat(a,1830,1000,70,-1,'200,140,70');chicken(a,1700,1010,40,-1);chicken(a,1650,1015,36,1,'150,90,50')})(c)},
 moonfull:c=>{for(let k=0;k<7;k++)crow(c,820+k*55+Math.sin(k)*30,260+Math.cos(k*2)*60,14,k)},
 truce:c=>{_A(a=>cat(a,1000,880,60,1,'230,220,210'))(c)},
 bai:c=>{flock(c,500,250,5,10,6,'60,50,70')},
 soulgive:c=>{_A(a=>cat(a,1700,820,46,-1,'40,36,40'))(c)},
 past:c=>{_A(a=>{buffalo(a,1420,870,110,-1);horse(a,330,1015,240,1,{saddle:1});dog(a,1080,1010,80,1);[1330,1380,1440,1500].forEach((x,i)=>chicken(a,x,1012,38,i%2?1:-1,i==2?'150,90,50':'230,220,200'))})(c);flock(c,1400,200,5,10,9,'60,60,70')},
 kill:c=>{_A(a=>{horse(a,1720,930,200,-1,{});dog(a,1480,1005,90,-1,{bark:1});[300,360,420,470].forEach((x,i)=>chicken(a,x,1010-(i%2)*30,40,-1))})(c)},
 forge:c=>{_A(a=>cat(a,1650,895,64,-1,'200,140,70'))(c)},
 forgive:c=>{[[300,720],[380,735],[1500,760]].forEach(([x,y],i)=>duck(c,x,y,40,i?-1:1));flock(c,700,280,6,12,12,'60,40,40')},
 tree:c=>{[[600,760],[690,775],[1700,780]].forEach(([x,y],i)=>duck(c,x,y,36,i%2?-1:1));flock(c,500,240,8,11,14,'50,36,40')},
 duel:c=>{flock(c,1500,240,6,10,15,'50,30,30')},
 lastwine:c=>{flock(c,600,200,6,12,16);_A(a=>deer(a,250,960,130,1))(c)},
 girl:c=>{_A(a=>dog(a,1500,1000,70,-1,{sit:1,col:'200,180,150'}))(c)},
 sun:c=>{_A(a=>{horse(a,1440,905,130,-1,{graze:1});[480,540,600].forEach((x,i)=>chicken(a,x,1012,40,i%2?1:-1,i==1?'150,90,50':'230,220,200'));dog(a,1660,1008,80,-1);cat(a,980,860,44,1)})(c);flock(c,1300,220,6,10,18,'70,70,80')},
 lantern2:c=>{_A(a=>dog(a,1100,1060,64,-1,{sit:1,col:'200,170,120'}))(c)},
 ferry:c=>{for(let k=0;k<5;k++){c.save();c.globalAlpha=.6;c.fillStyle='rgb(255,200,120)';c.beginPath();c.ellipse(300+k*330,960+(k%2)*40,22,8,0,0,7);c.fill();c.restore()}}
};
for(const k in LIFE){const o=FRM[k];if(o)FRM[k]=function(c){o(c);LIFE[k](c)}}
