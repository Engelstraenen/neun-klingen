// ===== 九剑 NEUN KLINGEN · Intro 16:9 · 30 s (Takt: Musik 676, ~146 BPM) =====
const SH=[0,2.15,3.06,4.3,5.38,6.6,8.55,9.22,11.17,12.62,14.89,17.79,20.28,23.34,25.2,30];
function camT(c,cx,cy,s,r=0,ox=0,oy=0){c.translate(W/2+ox,H/2+oy);c.rotate(r);c.scale(s,s);c.translate(-cx,-cy)}
const LPM=[1500,170];
const WARM=[[960,300,500,.3],[1500,600,950,.9],[1400,320,900,.6],[1350,330,1000,.7],[960,720,1250,.8],[960,420,1100,.55],[960,540,800,.2],[1500,380,950,.6],[960,820,1400,1],[420,480,1000,.9],[960,540,900,.7],[960,640,1200,.7],[960,320,1200,.5],[1100,600,1100,.8],[960,540,1000,.7]];
// ---------- Kulissen ----------
function nightSky(c,top='#0e0909',bot='#020202'){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bot);c.fillStyle=g;c.fillRect(0,0,W,H);c.globalAlpha=.5;c.drawImage(DARK,0,0,W,H);c.globalAlpha=1}
function ridge(c,off,base,amp,seed,col,a=1,freq=.0024,sharp=0){c.fillStyle=`rgba(${col},${a})`;c.beginPath();c.moveTo(-10,H+10);for(let x=-10;x<=W+10;x+=8){const u=(x+off)*freq;let v=fbm(u,0,seed,5);if(sharp)v=1-Math.abs(v-.5)*2;c.lineTo(x,base-v*amp)}c.lineTo(W+10,H+10);c.fill()}
function mist(c,y,h,a,col='40,30,30',t=0,sp=20){const g=c.createLinearGradient(0,y-h,0,y+h);g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(.5,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(0,y-h,W,h*2);
 c.save();c.globalAlpha=a*.8;const off=((t*sp)%W+W)%W;c.drawImage(FOG1,off-W,y-h*1.2,W,h*2.4);c.drawImage(FOG1,off,y-h*1.2,W,h*2.4);c.restore()}
function deadTree(c,x,gy,s,seed,col='10,8,7'){brush(c,SP([[x,gy],[x+s*.05,gy-s*.5],[x-s*.08,gy-s]],5),{w:s*.07,col,a:1,dry:.35,seed,tin:.02,tout:.6,nb:12});const R=rng(seed);for(let k=0;k<6;k++){const y=gy-s*(.4+R()*.55),d=R()<.5?-1:1;brush(c,SP([[x,y],[x+d*s*.2,y-s*.12],[x+d*s*.4,y-s*.1+R()*s*.1]],4),{w:s*.025,col,a:1,dry:.4,seed:seed+k+1,tout:.95,nb:5})}}
function rainA(c,dens,ang,len,seed){const R=rng(seed+(window.RS||0));c.save();c.lineCap='round';for(let i=0;i<600*dens;i++){const x=R()*2300-200,y=R()*1240-80,l=len*(.5+R()),z=R();c.strokeStyle=`rgba(${PALE},${.04+z*.2})`;c.lineWidth=.6+z*1.8;c.beginPath();c.moveTo(x,y);c.lineTo(x-l*ang,y+l);c.stroke()}c.restore()}
function embers(c,n,seed,t,col='255,90,50',a=1,x0=0,x1=W){const R=rng(seed);c.save();c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const sp=40+R()*120,ph=R(),x=lerp(x0,x1,R())+Math.sin(t*1.5+i)*30,y=H+40-((t*sp+ph*1300)%1300),r=1+R()*3;c.fillStyle=`rgba(${col},${a*(.4+R()*.6)})`;c.beginPath();c.arc(x,y,r,0,7);c.fill()}c.restore()}
function sparks(c,x,y,n,age,seed,spd=900){if(age<0||age>.9)return;const R=rng(seed);c.save();c.globalCompositeOperation='lighter';c.lineCap='round';for(let i=0;i<n;i++){const an=R()*Math.PI*2,v=spd*(.3+R()),d=v*age,g=age*age*700;const px=x+Math.cos(an)*d,py=y+Math.sin(an)*d+g,l=.03*v;
 c.strokeStyle=`rgba(255,${180+R()*70|0},${100+R()*100|0},${(1-age/.9)})`;c.lineWidth=1+R()*2.5;c.beginPath();c.moveTo(px,py);c.lineTo(px-Math.cos(an)*l,py-Math.sin(an)*l-age*l*.8);c.stroke()}c.restore()}
function shock(c,x,y,age,r,col='255,230,210',sx=1,sy=.35){if(age<0||age>.6)return;const u=E.o(age/.6);c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(${col},${.7*(1-u)})`;c.lineWidth=30*(1-u)+2;c.beginPath();c.ellipse(x,y,r*u*sx,r*u*sy,0,0,7);c.stroke();c.restore()}
function flash(c,a,col='236,228,214'){if(a<=0)return;c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle=`rgba(${col},${a})`;c.fillRect(0,0,W,H);c.restore()}
function speedH(c,n,seed,a,ang=0,col=PALE){const R=rng(seed+(window.RS||0));c.save();c.lineCap='round';for(let i=0;i<n;i++){const x=R()*W,y=R()*H,l=200+R()*600;c.strokeStyle=`rgba(${col},${a*R()})`;c.lineWidth=1+R()*3;c.beginPath();c.moveTo(x,y);c.lineTo(x-Math.cos(ang)*l,y-Math.sin(ang)*l);c.stroke()}c.restore()}
// Messingkloster-Dächer mit Kesseln, Rohren, Dampf
function brassRoofs(c,off,t){const col='14,11,10';for(let k=-1;k<5;k++){const x=k*520-((off%520)+520)%520+200,y=760+(k%2)*40;c.fillStyle=`rgb(${col})`;c.fillRect(x-170,y-40,340,H);roofline(c,x,y-40,520,220,col,1,k+40);
  c.fillStyle='#1c1612';c.fillRect(x+90,y-260,40,220);c.fillStyle=gradFill(c,x+60,0,x+160,0,[[0,'rgb(40,28,16)'],[.4,'rgb(140,100,50)'],[1,'rgb(30,20,10)']]);c.beginPath();c.ellipse(x+110,y-140,70,90,0,0,7);c.fill();
  c.strokeStyle='rgba(200,160,90,.35)';c.lineWidth=3;for(let j=0;j<4;j++){c.beginPath();c.ellipse(x+110,y-200+j*40,70,8,0,0,Math.PI);c.stroke()}
  c.strokeStyle='#120e0c';c.lineWidth=14;c.beginPath();c.moveTo(x+180,y-140);c.lineTo(x+260,y-140);c.lineTo(x+260,y-40);c.stroke();
  glow(c,x+110,y-120,60,'255,120,50',.25+.1*Math.sin(t*7+k));
  for(let j=0;j<4;j++){const u=((t*.6+j*.25+k*.13)%1);wash(c,x+110+Math.sin(t+j)*30*u,y-270-u*300,40+u*120,30+u*80,.22*(1-u),2500+k*7+j,'170,160,150')}}}
// Bambus
function bamboo(c,x,w,col,seed,t,a=1){const sw=Math.sin(t*.8+seed)*6;c.fillStyle=`rgba(${col},${a})`;c.beginPath();c.moveTo(x-w/2,H+10);c.quadraticCurveTo(x-w/2+sw,H*.4,x-w/2+sw*2,-20);c.lineTo(x+w/2+sw*2,-20);c.quadraticCurveTo(x+w/2+sw,H*.4,x+w/2,H+10);c.fill();
 c.strokeStyle=`rgba(0,0,0,${.6*a})`;c.lineWidth=Math.max(1,w*.12);const R=rng(seed);for(let y=H-R()*120;y>-20;y-=120+R()*80){const xo=sw*(1-y/H)*2;c.beginPath();c.moveTo(x-w/2+xo,y);c.lineTo(x+w/2+xo,y);c.stroke()}
 for(let k=0;k<5;k++){const y=R()*H*.7,d=R()<.5?-1:1;brush(c,SP([[x,y],[x+d*w*2,y+w*.6],[x+d*w*4,y+w*1.8]],3),{w:w*.7,col,a:a*.9,dry:.3,seed:seed*9+k,tin:.1,tout:.9,nb:4})}}
// Gerade Schwertklinge (Jian)
function jian(c,hx,hy,ang,L,o={}){const A=o.a==null?1:o.a,w=L*.04;c.save();c.translate(hx,hy);c.rotate(ang);
 if(o.glow){c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(-w*5,0,w*5,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,`rgba(255,50,30,${.4*o.glow*A})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-w*5,-L*.2,w*10,L*1.25);c.restore()}
 c.fillStyle=gradFill(c,-w,0,w,0,[[0,`rgba(26,26,30,${A})`],[.46,`rgba(200,198,194,${A})`],[.54,`rgba(80,80,86,${A})`],[1,`rgba(14,14,16,${A})`]]);c.beginPath();c.moveTo(-w,0);c.lineTo(-w*.8,L*.9);c.lineTo(0,L);c.lineTo(w*.8,L*.9);c.lineTo(w,0);c.closePath();c.fill();
 c.strokeStyle=`rgba(255,244,236,${.55*A})`;c.lineWidth=Math.max(1,w*.12);c.beginPath();c.moveTo(-w*.06,L*.02);c.lineTo(-w*.06,L*.93);c.stroke();
 if(o.runes){c.fillStyle=`rgba(255,60,40,${o.runes*A})`;c.font=`900 ${w*1.2}px NotoSC`;c.textAlign='center';for(let k=0;k<3;k++)c.fillText('封印剑'[k],0,L*(.18+k*.13))}
 if(o.crack){c.strokeStyle=`rgba(255,200,180,${A})`;c.lineWidth=Math.max(1,w*.15);c.beginPath();c.moveTo(-w,L*.3);c.lineTo(w*.2,L*.38);c.lineTo(-w*.3,L*.5);c.lineTo(w,L*.56);c.stroke();glow(c,0,L*.45,w*6*o.crack,'255,60,40',.8*o.crack)}
 c.fillStyle=`rgba(16,14,13,${A})`;c.beginPath();c.moveTo(-w*3,-w*.2);c.quadraticCurveTo(0,w*1.2,w*3,-w*.2);c.lineTo(w*2.4,-w*1.1);c.quadraticCurveTo(0,-w*.2,-w*2.4,-w*1.1);c.closePath();c.fill();c.strokeStyle=`rgba(${GOLD},${.75*A})`;c.lineWidth=Math.max(1,w*.15);c.stroke();
 c.fillStyle=`rgba(12,10,10,${A})`;c.fillRect(-w*.7,-L*.22,w*1.4,L*.21);c.strokeStyle=`rgba(${BL},${.85*A})`;c.lineWidth=Math.max(1,w*.25);for(let k=0;k<6;k++){c.beginPath();c.moveTo(-w*.7,-L*.2+k*L*.034);c.lineTo(w*.7,-L*.19+k*L*.034+L*.015);c.stroke()}
 c.fillStyle=`rgba(${GOLD},${.85*A})`;c.beginPath();c.arc(0,-L*.235,w*.9,0,7);c.fill();
 if(o.tassel!==false){const ph=o.ph||0;brush(c,SP([[0,-L*.24],[Math.sin(T*6+ph)*w*3,-L*.3],[Math.sin(T*6+ph+1)*w*5-w*3,-L*.42]],4),{w:w*1.3,col:BL,a:A,dry:.4,seed:77+((ph*10)|0),tout:.8,nb:6})}c.restore()}
// ---------- kinetische Typo: Namenskarte ----------
function nameK(c,t0,t1,zh,name,role,x=130,y=720,al='left'){const u=T-t0;if(u<0||T>t1)return;const out=1-ss(t1-.18,t1,T);c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=out;
 const bar=E.o5(clamp(u/.25));c.fillStyle=`rgba(${BLL},.95)`;c.fillRect(x-30,y-170,10,250*bar);
 c.font='400 128px Brush';c.textBaseline='alphabetic';[...zh].forEach((ch,i)=>{const d=clamp((u-i*.06)/.16);if(d<=0)return;const sc=lerp(1.8,1,E.o5(d));c.save();c.translate(x+i*120+50,y-40);c.scale(sc,sc);c.globalAlpha=out*E.o(d);
  if(d<1){c.fillStyle=`rgba(255,40,40,.6)`;c.fillText(ch,-50+6,10)}c.shadowColor='rgba(0,0,0,.95)';c.shadowBlur=24;c.fillStyle='rgb(236,228,214)';c.fillText(ch,-50,10);c.restore()});
 const d2=clamp((u-.18)/.35);c.globalAlpha=out*E.o(d2);c.font='900 54px NotoSC';c.letterSpacing=`${lerp(40,10,E.o5(d2))}px`;c.fillStyle='rgb(236,228,214)';c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=14;c.fillText(name,x,y+40);
 c.font='700 28px NotoSC';c.letterSpacing='5px';c.fillStyle='rgb(240,70,60)';const d3=clamp((u-.3)/.3);c.globalAlpha=out*d3;c.fillText(role,x+(1-E.o(d3))*-40,y+84);c.letterSpacing='0px';c.restore()}
function subT(c,txt,a){if(a<=0)return;c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=a;c.font='500 30px NotoSC';c.textAlign='center';c.letterSpacing='3px';c.fillStyle='rgb(220,210,196)';c.shadowColor='#000';c.shadowBlur=12;c.fillText(txt,W/2,H-110);c.letterSpacing='0px';c.restore()}

// ================= Einstellungen =================
function s0(c){const t=T;c.fillStyle='#020202';c.fillRect(0,0,W,H);rainA(c,.25*ss(.3,1.6,t),.08,60,5);
 // Klingen-Glanz zieht durch das Dunkel
 const g=clamp((t-.7)/.9);if(g>0&&g<1){const x=lerp(-300,W+300,E.io(g));c.save();c.globalCompositeOperation='lighter';const gr=c.createLinearGradient(x-260,0,x+260,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,'rgba(255,240,230,.9)');gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(x-260,538,520,3);glow(c,x,540,120,'255,80,60',.3);c.restore()}
 const y=lerp(-80,560,E.i(clamp((t-.4)/1.75)));c.fillStyle=`rgb(${BLL})`;c.beginPath();c.moveTo(960,y-60);c.quadraticCurveTo(936,y-6,960,y+16);c.quadraticCurveTo(984,y-6,960,y-60);c.fill();glow(c,960,y,60,'255,40,30',.25)}
function s1(c){const lt=T-2.15,X=lt*70;nightSky(c,'#100a0a','#030303');moon(c,T,80,1560,200,.9);
 ridge(c,X*.1,560,260,3,'26,20,20',1,.0016);mist(c,560,90,.5,'34,26,26',T,10);ridge(c,X*.25,700,240,7,'16,12,12',1,.0022,1);mist(c,700,70,.45,'30,22,22',T,16);
 ridge(c,X*.5,880,150,11,'10,8,8',1,.003);for(const[x0,s,sd]of[[300,420,5],[1500,520,9]]){deadTree(c,((x0-X*.5)%2400+2400)%2400-200,900,s,sd)}
 c.fillStyle='#050404';c.fillRect(0,900,W,H);for(let k=0;k<30;k++){const x=((k*97-X)%2100+2100)%2100-90;c.fillStyle='rgba(30,26,24,.9)';c.beginPath();c.ellipse(x,915+(k%3)*12,30+(k%4)*10,8,0,0,7);c.fill()}
 const ph=lt*5.2,lp=LPM;fig(c,a=>{const R=a;shenYe(R,rigFK(walkP(ph+1,330,900-.46*520,1,520),520),T,{glow:1,drawn:0})},{lp,fog:.05});
 [1060,840,620].forEach((x,i)=>fig(c,a=>jiangshi(a,x,905,470,T,{ph:i*.9}),{lp,fog:.04}));
 fig(c,a=>mao(a,1370,905,560,T,{ph,ring:Math.abs(Math.sin(lt*5))}),{lp,fog:.03});
 groundFog(c,950,.55,'22,18,18');rainA(c,1,.18,70,9);nameK(c,2.3,3.06,'毛师傅','LEHRER MAO','DER LEICHENTREIBER · ZIEHVATER',130,780)}
function s2(c){const lt=T-3.06;nightSky(c,'#0c0808','#020202');c.save();const sc=lerp(3.6,4.0,lt/1.24);const sh=shake(T,lt<.25?10:2,3);camT(c,962,405,sc,lerp(-.03,.02,lt),sh[0],sh[1]);
 ridge(c,0,520,200,7,'20,15,15',1,.002,1);mist(c,560,100,.5,'30,22,22',T,30);
 fig(c,a=>jiangshi(a,960,1010,700,T,{still:1,noTal:1,eyes:ss(.55,.75,lt),head:Math.sin(lt*3)*3}),{lp:LPM,rimA:.6});c.restore();
 // Talisman reißt ab und fliegt in die Kamera
 const u=clamp((lt-.15)/1.05);const tx=lerp(965,1700,E.i(u))+Math.sin(lt*14)*30,ty=lerp(400,120,E.io(u)),ts=lerp(2.6,7,E.i(u));c.save();c.translate(W/2,H/2);
 if(lt<.15){c.restore();c.save();camT(c,960,400,sc,lerp(-.03,.02,lt),sh[0],sh[1]);talisman(c,970,394,35,77,Math.sin(T*30)*.2,1,'敕令');c.restore()}
 else{c.restore();talisman(c,tx,ty,26*ts,58*ts,lt*7,1,'敕令',ss(.6,1.1,lt))}
 speedH(c,40,7,.25*(1-u),-.3);rainA(c,.8,.45,90,11);if(lt<.12)flash(c,.5*(1-lt/.12),'255,240,230')}
function s3(c){const lt=T-4.3;c.fillStyle='#050404';c.fillRect(0,0,W,H);moon(c,T,300,1500,380,.55);rainA(c,.7,.1,90,13);
 c.save();const sc=lerp(1.05,1.14,E.o(lt/1.08));camT(c,1060,560,sc);shenFace(c,1060,640,430,T,{tilt:.03});
 // Regenwasser tropft vom Hutrand
 const R=rng(17);for(let k=0;k<14;k++){const x=1060-470+k*70+R()*20,y=420+((lt*900+R()*300)%500);c.strokeStyle='rgba(220,210,200,.5)';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+30);c.stroke()}c.restore();
 const u=clamp(lt/.6);if(u<1)talisman(c,lerp(-300,2300,E.io(u)),lerp(700,300,u),120,270,u*9,1,'敕令',.4);
 nameK(c,4.42,5.38,'沈夜','SHEN YE','DIE SINKENDE NACHT · TRÄGER DER ZEHNTEN KLINGE',110,760)}
function s4(c){const lt=T-5.38;nightSky(c,'#120909','#030202');moon(c,T,260,1180,300,1);c.save();const sc=lerp(1.0,1.08,lt/1.22);camT(c,960,540,sc,0,lerp(30,-30,lt/1.22));
 brassRoofs(c,lt*40,T);c.fillStyle='#070505';c.beginPath();c.moveTo(900,720);c.lineTo(W+100,640);c.lineTo(W+100,H);c.lineTo(900,H);c.fill();brush(c,SP([[900,722],[1400,690],[W+100,640]],5),{w:26,a:1,dry:.4,seed:2601});
 const lp=[1180,300];[[1180,5.38,-1],[1470,5.62,-1],[1740,5.86,-1]].forEach(([x,t0,f],i)=>{const u=clamp((T-t0)/.3);const y=lerp(-200,700-(x-900)*.16+10,E.i(u));const pn=u<1?'leap':'crouch';fig(c,a=>asn(a,rigFK(pose(pn,x,y-.46*300,f),300),T,{stitch:1,ph:i}),{lp,rimA:.7});if(u>=1)shock(c,x,700-(x-900)*.16+10,T-t0-.3,180)});
 fig(c,a=>shenYe(a,rigFK(pose('guard',420,1180-.46*900,1),900),T,{glow:1,drawn:1}),{lp,rimA:.6});c.restore();rainA(c,1,.15,80,15);
 nameK(c,5.5,6.6,'三缝','DIE DREI NÄHTE','VOLLSTRECKER DES ORDENS · MUND MIT ROTEM FADEN VERNÄHT',130,200)}
function s5(c){const lt=T-6.6,slow=lt<1.6?lt*.35:.56+(lt-1.6)*1.8;const ramp=clamp((lt-1.6)/.35);
 nightSky(c,'#170909','#040202');c.save();camT(c,960,560,lerp(1.0,1.12,E.io(clamp(lt/1.95))),lerp(-.05,.06,lt/1.95));moon(c,T,430,960,520,1);
 brush(c,SP([[-200,1120],[700,1010],[1300,1030],[2200,1120]],6),{w:160,col:'6,5,5',a:1,dry:.2,seed:2701,tin:.01,tout:.01,nb:20});
 const hy=lerp(980,540,E.o(clamp(slow/1.2))),rot=slow*2.4;c.save();c.translate(960,hy);c.rotate(ramp>0?rot*1.8:rot*.15);c.translate(-960,-hy);
 fig(c,a=>shenYe(a,rigFK(pose(ramp>.5?'slash':'leap',960,hy,1),520),T,{glow:1,drawn:1}),{lp:[960,520],dir:[0,1],rimA:.9,rimCol:'255,120,100'});c.restore();
 [[-1,200,180],[1,1760,200],[-1,330,980],[1,1620,940]].forEach(([f,x0,y0],i)=>{const u=clamp(slow/1.25);const x=lerp(x0,960-f*-1*(i<2?-260:-300)*1,E.o(u)),y=lerp(y0,hy+(i<2?-120:140),E.o(u));fig(c,a=>asn(a,rigFK(pose('leap',x,y,x<960?1:-1),380),T,{stitch:1,ph:i}),{lp:[960,520],dir:[0,1],rimA:.8,rimCol:'255,90,80'})});
 c.restore();rainA(c,.9,.05,lt<1.6?18:90,17);speedR(c,960,hy,320,30,21,.25+ramp*.4)}
function s6(c){const lt=T-8.55;const imp=lt<.13;
 if(imp){c.fillStyle='rgb(222,212,196)';c.fillRect(0,0,W,H);c.save();const sh=shake(T,24,5);c.translate(sh[0],sh[1]);
  shenYe(c,rigFK(pose('slash',960,560,1),560),T,{col:'6,5,5',glow:0,drawn:1});[[620,330,1],[1300,330,-1],[600,820,1],[1330,820,-1]].forEach(([x,y,f],i)=>asn(c,rigFK(pose('leap',x,y,f),380),T,{col:'6,5,5',noMask:true}));
  const circ=[];for(let i=0;i<=60;i++){const a=-2+i/60*Math.PI*2.1;circ.push([960+Math.cos(a)*620,560+Math.sin(a)*380])}brush(c,circ,{w:90,col:BL,a:.95,dry:.55,seed:2801,tin:.03,tout:.4,nb:26});c.restore();return}
 nightSky(c,'#1a0606','#030202');moon(c,T,430,960,520,.8);c.save();const sh=shake(T,10*(1-clamp(lt/.6)),6);c.translate(sh[0],sh[1]);
 const circ=[];for(let i=0;i<=60;i++){const a=-2+i/60*Math.PI*2.1;circ.push([960+Math.cos(a)*620,560+Math.sin(a)*380])}c.save();c.globalCompositeOperation='lighter';brush(c,circ,{w:70*(1-lt),col:'255,120,90',a:.6*(1-lt/.67),dry:.6,seed:2802,tin:.03,tout:.4,nb:20});c.restore();
 fig(c,a=>shenYe(a,rigFK(pose('slash',960,560+lt*30,1),560),T,{glow:1,drawn:1,bloody:1}),{lp:[960,520],dir:[0,1],rimA:.9,rimCol:'255,120,100'});
 [[620,330,1,-1,-1],[1300,330,-1,1,-1],[600,820,1,-1,1],[1330,820,-1,1,1]].forEach(([x,y,f,dx,dy],i)=>{for(const hs of[0,1]){c.save();const off=lt*(hs?1:-1)*120;c.beginPath();if(hs)c.rect(x-400,y-400+0,800,400);else c.rect(x-400,y,800,400);c.clip();c.translate(dx*lt*260+off*.3,dy*lt*200+(hs?-off:off)*.5+lt*lt*600);
   fig(c,a=>asn(a,rigFK(pose('leap',x,y,f),380),T,{stitch:1,ph:i}),{lp:[960,520],dir:[0,1],rimA:.6,rimCol:'255,90,80'});c.restore()}
  bloodArc(c,SP([[x-120,y],[x,y-40+lt*80],[x+140,y+20+lt*160]],5),clamp(lt*4),26,2810+i);bsplat(c,x,y,24,160*clamp(lt*3),2820+i,1)});
 const R=rng(2830);for(let k=0;k<26;k++){const an=R()*7,v=300+R()*900;c.save();c.translate(960+Math.cos(an)*v*lt*1.2,560+Math.sin(an)*v*lt+lt*lt*800);c.rotate(lt*R()*20);c.fillStyle='rgba(236,230,220,.95)';c.beginPath();c.moveTo(0,0);c.lineTo(12+R()*20,4);c.lineTo(6,14+R()*14);c.fill();c.restore()}
 c.restore();rainA(c,.9,.08,90,19);flash(c,.6*(1-clamp(lt/.15)),'255,60,40')}
function s7(c){const lt=T-9.22;nightSky(c,'#0b0909','#020202');c.save();camT(c,960,560,lerp(1.0,1.12,E.io(clamp(lt/1.95))),0,lerp(40,-20,lt/1.95));
 moon(c,T,140,1400,230,.7);for(let k=0;k<9;k++)bamboo(c,80+k*230+(k%2)*60,18,'20,18,16',300+k,T,.7);mist(c,640,140,.6,'34,28,28',T,12);
 // Tempelruine mit Tor
 c.fillStyle='#0a0808';c.fillRect(560,380,40,560);c.fillRect(1320,380,40,560);roofline(c,960,400,1100,240,'10,8,8',1,61);c.fillStyle='rgba(90,10,14,.8)';c.fillRect(880,440,160,60);c.fillStyle='rgba(220,200,170,.7)';c.font='700 44px NotoSC';c.textAlign='center';c.fillText('柳寺',960,486);
 willowStrands(c,300,1600,-40,60,520,T,3100,.95);
 const op=ss(.7,1.2,lt),sl=E.back(clamp((lt-.6)/.45));fig(c,a=>xiaoLing(a,960,960+Math.sin(T*1.5)*10,640,T,{sleeves:sl,open:op,eyes:ss(1.2,1.5,lt)*.6,tear:lt>1.3}),{lp:[1400,230],rimA:.35,shade:.3,tex:.12,rimCol:'255,240,230'});
 c.restore();for(let k=0;k<30;k++){const R=rng(3200+k),x=R()*W+Math.sin(T+k)*40,y=R()*H-((T*20*R())%200);glow(c,x,y,10+R()*14,'255,240,210',.35*(.5+.5*Math.sin(T*3+k)))}
 for(let k=0;k<5;k++)bamboo(c,-60+k*560+(k%2)*180,46,'4,4,4',400+k,T,1);rainA(c,.5,.06,70,21);
 nameK(c,9.4,11.17,'小玲','XIAO LING','AN DIE WEIDE GEBUNDEN · WILL VERGESSEN DÜRFEN',1180,760)}
function s8(c){const lt=T-11.17;nightSky(c,'#120909','#030202');c.save();camT(c,960,540,lerp(1.08,1.0,E.o(clamp(lt/1.45))),0);
 skyline(c,560,51,'18,12,12',1,1,1);for(let k=0;k<14;k++)lantern(c,60+k*140,520+Math.sin(k)*30,12,.9);
 c.fillStyle='#050404';c.fillRect(0,600,W,H);
 // Flussspiegelung + treibende Laternen
 const wave=clamp((lt-.82)/.5);for(let k=0;k<40;k++){const R=rng(3300+k),x=((R()*W+T*30*(R()+.3))%(W+100))-50,y=620+R()*440,s=4+((y-600)/440)*18;const white=x/W<wave*1.3;
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=white?'rgba(230,240,255,.12)':'rgba(255,60,40,.12)';c.fillRect(x-s*.5,y+s,s,60+s*3);c.restore();
  if(white){glow(c,x,y,s*3,'210,230,255',.5);c.fillStyle='rgba(240,248,255,.95)';c.beginPath();c.ellipse(x,y,s*.5,s*.7,0,0,7);c.fill()}else lantern(c,x,y,s,1,1)}
 c.fillStyle='#090707';c.beginPath();c.moveTo(560,1000);c.quadraticCurveTo(960,1060,1360,1000);c.lineTo(1300,1040);c.lineTo(620,1040);c.fill();
 const fan=E.back(clamp(lt/.4));fig(c,a=>huJiuwei(a,960,1130,860,T,{fan:Math.max(.05,fan)}),{lp:[1500,150],rimA:.55,rimCol:'255,180,160'});
 c.restore();rainA(c,.4,.06,60,23);nameK(c,11.3,12.62,'胡九尾','HU JIUWEI','HERRIN DES GEISTERMARKTS · HANDELT MIT ERINNERUNGEN',120,760)}
function s9(c){const lt=T-12.62;c.fillStyle='#070505';c.fillRect(0,0,W,H);
 if(lt<1.18){c.save();camT(c,965,232,lerp(4.4,4.9,lt/1.18));candle(c,300,760,2);glow(c,300,700,700,'255,150,80',.18);skinCanvas(c,960,520,820,clamp(lt/1.05),T);
  const pp=clamp(lt/1.05),hx=960+lerp(-60,30,pp)+Math.sin(lt*20)*5,hy=lerp(160,330,pp);
  for(const[px,py]of[[740,80],[1180,90],[700,330],[1220,340],[960,0]]){c.strokeStyle='rgba(200,190,170,.8)';c.lineWidth=3;c.beginPath();c.moveTo(px,py);c.lineTo(px+(px-960)*.15,py-20);c.stroke();c.fillStyle='rgb(30,26,22)';c.beginPath();c.arc(px+(px-960)*.15,py-20,6,0,7);c.fill()}
  c.restore();const dg=c.createLinearGradient(0,0,W,0);dg.addColorStop(0,'rgba(0,0,0,.05)');dg.addColorStop(.55,'rgba(0,0,0,.45)');dg.addColorStop(1,'rgba(0,0,0,.92)');c.fillStyle=dg;c.fillRect(0,0,W,H);glow(c,200,800,900,'255,140,70',.12);
  c.save();camT(c,965,232,lerp(4.4,4.9,lt/1.18));malerinHand(c,hx*.4+960*.6+40,hy*.35+232*.65+30,110,-.25);c.restore()}
 else{const u=lt-1.18;c.save();camT(c,960,560,lerp(1.0,1.1,u/1.09));candle(c,300,860,1.6);glow(c,300,800,700,'255,150,80',.15);
  for(let k=0;k<7;k++){const x=150+k*280,sw=Math.sin(T*.8+k)*8;c.fillStyle=k%2?'rgba(60,10,14,.5)':'rgba(30,24,22,.6)';c.beginPath();c.moveTo(x-60,0);c.lineTo(x+60,0);c.lineTo(x+50+sw,H);c.lineTo(x-50+sw,H);c.fill()}c.fillStyle='rgba(0,0,0,.5)';c.fillRect(0,0,W,H);
  fig(c,a=>malerinFace(a,960,560,760,E.io(clamp((u-.25)/.6))*.7,T),{lp:[300,800],rimA:.5,rimCol:'255,170,110',tex:.2,shade:.4});c.restore()}
 nameK(c,12.75,14.89,'画皮','DIE MALERIN','HOFMALERIN DES ORDENS · MALT SICH JEDE NACHT EINE NEUE HAUT',120,800)}
function s10(c){const lt=T-14.89;const lp=[960,330];
 if(lt<.42||(lt>=1.66&&lt<2.39)){const dash=lt<.42,u=dash?clamp(lt/.42):clamp((lt-1.66)/.73);nightSky(c,'#170808','#030202');c.save();const sh=shake(T,dash?3:8,7);camT(c,960,560,dash?lerp(1.2,1.0,u):1.0,0,sh[0],sh[1]);moon(c,T,380,960,380,1);
  brush(c,SP([[-200,860],[960,820],[2200,860]],6),{w:120,a:1,dry:.2,seed:2901,col:'6,5,5'});
  const xh=dash?lerp(-100,820,E.i(u)):lerp(820,420,E.o(u)),xb=dash?lerp(2020,1100,E.i(u)):lerp(1100,1500,E.o(u));
  if(dash){for(let k=1;k<5;k++){c.globalAlpha=.12;shenYe(c,rigFK(pose('attack',xh-k*60,800-.46*500,1),500),T,{col:'90,10,14',drawn:1});bai(c,xb+k*60,800,500,'attack',-1,{});c.globalAlpha=1}}
  fig(c,a=>shenYe(a,rigFK(pose(dash?'attack':'guard',xh,800-.46*500,1),500),T,{glow:1,drawn:1}),{lp,rimA:.8,rimCol:'255,120,100'});fig(c,a=>bai(a,xb,800,500,dash?'attack':'guard',-1,{stitch:1}),{lp,rimA:.8,rimCol:'255,120,100'});
  c.restore();rainA(c,1,.12,80,25);speedH(c,dash?60:20,27,.4,0)}
 else if(lt<1.66){const u=lt-.42;c.fillStyle='#050303';c.fillRect(0,0,W,H);c.save();const sh=shake(T,u<.2?18:5,8);camT(c,960,540,lerp(1.15,1.05,E.o(clamp(u/1.2))),0,sh[0],sh[1]);
  c.save();c.beginPath();c.rect(0,0,W/2,H);c.clip();shenFace(c,520,600,380,T,{tilt:-.05});c.restore();
  c.save();c.beginPath();c.rect(W/2,0,W/2,H);c.clip();c.fillStyle='#0a0808';c.fillRect(W/2,0,W/2,H);strands(c,[[1450,250],[1520,560],[1560,1000]],22,12,26,PALE,.6,2950,T,1);maskHD(c,1420,560,250,-1,1,T,0);
  c.save();c.translate(1420,560);c.scale(-1,1);const r=250;c.strokeStyle='rgb(180,14,18)';c.lineWidth=r*.05;c.beginPath();c.moveTo(-r*.42,r*.6);c.quadraticCurveTo(0,r*.68,r*.42,r*.6);c.stroke();for(let k=0;k<7;k++){const xx=-r*.36+k*r*.12;c.beginPath();c.moveTo(xx-r*.03,r*.48);c.lineTo(xx+r*.03,r*.76);c.stroke()}c.restore();c.restore();
  // gekreuzte Klingen
  const pr=Math.sin(u*40)*4;jian(c,300,1000+pr,-2.3,1100,{glow:.5,tassel:false});c.save();c.translate(1650,1050-pr);c.rotate(2.25);c.fillStyle=gradFill(c,-20,0,20,0,[[0,'#202024'],[.5,'#dcdad6'],[1,'#141416']]);c.fillRect(-18,0,36,1200);c.restore();
  sparks(c,960,520,60,(u%.3),2960+Math.floor(u/.3),800);glow(c,960,520,260,'255,160,90',.5+.3*Math.sin(u*50));c.restore();
  nameK(c,15.4,16.55,'一缝','DIE ERSTE NAHT','KLINGE DES ORDENS · TRÄGT DIE ERSTE MASKE',1010,240)}
 else{const u=lt-2.39;c.fillStyle='rgb(222,212,196)';c.fillRect(0,0,W,H);if(u>.12){nightSky(c,'#1a0606','#030202');moon(c,T,380,960,420,1)}
  const col=u<=.12?'6,5,5':null;c.save();const sh=shake(T,u<.15?26:6,9);c.translate(sh[0],sh[1]);
  const fn1=a=>shenYe(a,rigFK(pose('slash',880,430,1),560),T,{col,glow:col?0:1,drawn:1});const fn2=a=>bai(a,1060,690,560,'slash',-1,col?{col}:{});
  if(col){fn1(c);fn2(c)}else{fig(c,fn1,{lp:[960,420],dir:[0,1],rimA:.9,rimCol:'255,110,90'});fig(c,fn2,{lp:[960,420],dir:[0,1],rimA:.9,rimCol:'255,110,90'})}
  brush(c,SP([[200,800],[960,520],[1720,300]],6),{w:50,col:BL,a:.9,dry:.5,seed:2970,tin:.03,tout:.5,prog:clamp(u/.12)});sparks(c,960,540,80,u,2971,1200);shock(c,960,540,u,900,'255,200,180',1,.5);c.restore()}}
function s11(c){const lt=T-17.79;nightSky(c,'#140707','#030202');c.save();const ty=lerp(820,520,E.io(clamp(lt/2.2)));const sh=shake(T,lt>1.24&&lt<1.6?14:2,11);camT(c,960,ty,lerp(1.05,.95,lt/2.5),0,sh[0],sh[1]);
 moon(c,T,300,1400,-60,.9);ridge(c,0,760,200,13,'14,10,10',1,.002,1);mist(c,760,120,.5,'40,24,24',T,14);
 for(let k=0;k<12;k++){const x=160+k*145,R=rng(3400+k);fig(c,a=>{a.fillStyle='#0a0808';a.beginPath();a.ellipse(x,1190,40,22,0,0,7);a.fill();a.beginPath();a.ellipse(x+10,1150,22,26,0,0,7);a.fill()},{lp:[960,400],rim:4,rimA:.4})}
 const whip=ss(1.2,1.4,lt);fig(c,a=>weide(a,960,1260,980,T,{eyesGlow:ss(1.22,1.3,lt),whip}),{lp:[1400,-60],rimA:.5,rimCol:'255,150,130',shade:.45});
 const R=rng(3500);for(let k=0;k<26;k++){const x=R()*W,sp=300+R()*400,y=-200+((lt*sp+R()*900)%1500)+ty-540;c.save();c.translate(x,y);c.rotate(lt*(R()-.5)*6+R()*6);maskHD(c,0,0,18+R()*26,R()<.5?1:-1,.9,T,0);c.restore()}
 c.restore();if(lt>1.24)flash(c,.45*(1-clamp((lt-1.24)/.25)),'255,40,30');rainA(c,.7,.08,80,29);
 nameK(c,17.95,20.28,'柳婆婆','GROSSMUTTER WEIDE','TAUSENDJÄHRIGER BAUMDÄMON · FRISST DIE ERINNERUNGEN DER PILGER',120,840)}
const PEAKS=[[220,700],[420,620],[610,560],[790,500],[960,470],[1130,500],[1310,560],[1500,620],[1700,700]];
const BT=[20.28,20.62,20.96,21.3,21.51,21.92,22.33,22.74,23.0];
function s12(c){const lt=T-20.28;nightSky(c,'#1a0707','#020101');c.save();const hit=BT.reduce((m,b)=>T>=b&&T-b<.2?T-b:m,-1);const sh=shake(T,hit>=0?12*(1-hit/.2):1.5,13);camT(c,960,560,lerp(1.0,1.1,lt/3.06),0,sh[0],sh[1]);
 // Riss im Himmel: das Geistertor
 const op=.3+ss(22.9,23.3,T)*.7;c.save();c.globalCompositeOperation='lighter';const R=rng(3600);c.beginPath();c.moveTo(960,-40);let yy=-40;const pts=[];while(yy<430){yy+=40+R()*40;pts.push([960+(R()-.5)*60*op*2,yy])}
 for(const k of[3,1.6,1]){c.strokeStyle=k===1?`rgba(255,230,220,${.9*op})`:`rgba(255,40,30,${.25*op})`;c.lineWidth=k*14*op+2;c.beginPath();c.moveTo(960,-40);pts.forEach(p=>c.lineTo(...p));c.stroke()}glow(c,960,200,500*op,'255,40,30',.35*op);c.restore();
 // Nähte über dem Riss
 pts.forEach((p,i)=>{if(i%2)return;c.strokeStyle=`rgba(${BL},.9)`;c.lineWidth=5;c.beginPath();c.moveTo(p[0]-40,p[1]-10);c.lineTo(p[0]+40,p[1]+10);c.stroke()});
 ridge(c,0,640,220,19,'22,14,14',1,.002,1);mist(c,640,80,.5,'50,26,26',T,10);
 PEAKS.forEach(([x,y],i)=>{const R=rng(3650+i);c.fillStyle='#080606';c.beginPath();c.moveTo(x-260,H);c.lineTo(x-140,y+200);for(let k=0;k<6;k++)c.lineTo(x-140+k*24+R()*20,y+200-k*36-R()*20);c.lineTo(x,y);for(let k=0;k<6;k++)c.lineTo(x+k*26+R()*16,y+36+k*34+R()*20);c.lineTo(x+150,y+220);c.lineTo(x+270,H);c.fill();
  for(let k=0;k<5;k++)brush(c,SP([[x+(R()-.3)*30,y+10+k*30],[x+40+R()*60,y+80+k*40],[x+70+R()*80,y+180+k*30]],4),{w:5+R()*10,col:'120,80,70',a:.25,dry:.6,seed:3660+i*9+k,tout:.8,nb:4});
  brush(c,SP([[x,y],[x-60,y+90],[x-130,y+210]],4),{w:14,col:'4,3,3',a:.9,dry:.4,seed:3680+i,nb:6})});
 mist(c,820,120,.6,'40,20,20',T,18);
 PEAKS.forEach(([x,y],i)=>{brush(c,SP([[x,y],[x+60,y+120]],3),{w:8,col:PALE,a:.25,dry:.5,seed:3700+i,nb:3});const b=BT[i],u=clamp((T-b+.18)/.18);if(T<b-.18)return;
  const L=330,by=lerp(-600,y-L*.45,E.i(u)),broken=i===4&&T>22.9;if(broken){const v=T-22.9;for(let k=0;k<8;k++){const Q=rng(3800+k);c.save();c.translate(x+(Q()-.5)*v*900,by+L*.3+(Q()-.5)*v*600+v*v*500);c.rotate(v*Q()*10);c.fillStyle='rgba(210,206,200,.9)';c.fillRect(-6,-30,12,40+Q()*40);c.restore()}glow(c,x,y-60,300*(1-v/.5),'255,60,40',.6);return}
  jian(c,x,by,0,L,{glow:u>=1?.8:1.4,runes:u>=1?.8:0,ph:i,crack:i===4?ss(22.33,22.9,T):0});if(u>=1){shock(c,x,y,T-b,260);sparks(c,x,y,30,T-b,3900+i,500);
   const ag=T-b;if(ag<.35){c.save();c.globalAlpha=(1-ag/.35)*.9;c.font='400 200px Brush';c.textAlign='center';c.fillStyle=`rgb(${BLL})`;c.shadowColor='#000';c.shadowBlur=20;c.fillText('一二三四五六七八九'[i],x,y-300-ag*60);c.restore()}}});
 c.restore();embers(c,60,41,T,'255,80,50',.8);rainA(c,.5,.1,80,31);
 subT(c,'NEUN KLINGEN · NEUN GIPFEL · EIN TOR',ss(20.5,20.9,T)*(1-ss(22.6,22.9,T)));if(T>22.9)flash(c,.55*(1-clamp((T-22.9)/.3)),'255,60,40')}
function s13(c){const lt=T-23.34;nightSky(c,'#100606','#020101');c.save();const land=clamp(lt/.3);const sh=shake(T,lt>.3&&lt<.6?20:2,15);camT(c,960,lerp(520,470,E.io(clamp((lt-.5)/1.3))),lerp(1.0,1.35,E.io(clamp((lt-.5)/1.3))),0,sh[0],sh[1]);
 moon(c,T,360,960,330,.9);PEAKS.forEach(([x,y],i)=>{if(i!==4)jian(c,x,y-100+260,0,110,{glow:.6,tassel:false})});c.fillStyle='#050303';c.fillRect(0,900,W,H);
 const R=rng(4000);for(let k=0;k<14;k++){const an=R()*Math.PI;c.strokeStyle='rgba(255,70,40,.5)';c.lineWidth=3;c.beginPath();c.moveTo(960,905);c.lineTo(960+Math.cos(an)*600*clamp((lt-.3)*3),905+Math.sin(an)*60*clamp((lt-.3)*3));c.stroke()}
 const draw=clamp((lt-.6)/.9),pn=lt<.3?'leap':lt<.7?'crouch':(T>24.82?'slash':'guard');const hy=lt<.3?lerp(-300,905,E.i(land)):905;
 fig(c,a=>shenYe(a,rigFK(pose(pn,960,hy-.46*600,1),600),T,{glow:1+ss(24.2,24.5,T)*2,drawn:pn==='slash'?1:Math.max(.05,draw),bladeCol:`rgba(255,${200-draw*120|0},${190-draw*140|0},.95)`}),{lp:[960,330],rimA:.8,rimCol:'255,130,110'});
 if(lt>.3)shock(c,960,905,lt-.3,700);if(lt>.3&&lt<1)for(let k=0;k<10;k++)wash(c,960+(k-5)*120*(lt-.3)*3,880,120,40,.3*(1-(lt-.3)/.7),4100+k,'60,40,36');
 // Erinnerung: Gesicht der Mutter löst sich in Tusche auf und fließt in die Klinge
 const m=clamp((lt-.9)/.6);if(m>0&&T<24.82){{const g=c.createRadialGradient(1260,520,0,1260,520,520);g.addColorStop(0,`rgba(255,180,100,${.55*(1-m)})`);g.addColorStop(1,'rgba(255,120,60,0)');c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(700,0,1220,1080);c.restore();
  const o=FB2.getContext('2d');o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation='source-over';o.globalAlpha=1;o.clearRect(0,0,W,H);o.setTransform(c.getTransform());ghostHead(o,1330,470+3000*.84,3000,T,{open:.85});o.setTransform(1,0,0,1,0,0);o.globalCompositeOperation='source-atop';o.fillStyle='rgba(255,170,95,.5)';o.fillRect(0,0,W,H);o.globalCompositeOperation='source-over';
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=(1-m)*.9;c.drawImage(FB2,0,0);c.restore()}const Q=rng(4200);c.save();c.globalCompositeOperation='lighter';for(let k=0;k<50;k++){const v=clamp(m*1.3-Q()*.4);const px=lerp(1240+(Q()-.5)*120,1000,E.i(v)),py=lerp(500+(Q()-.5)*120,640,E.i(v));c.fillStyle=`rgba(255,190,110,${.8*(1-v)})`;c.beginPath();c.arc(px,py,2+Q()*4,0,7);c.fill()}c.restore()}
 c.restore();subT(c,'JEDER ZUG KOSTET EINE ERINNERUNG.',ss(23.9,24.1,T)*(1-ss(24.6,24.8,T)));
 if(T>24.82){const u=clamp((T-24.82)/.2);c.save();c.globalCompositeOperation='lighter';brush(c,SP([[-100,760],[700,540],[1300,470],[2100,330]],8),{w:70,col:'255,230,220',a:.95,dry:.3,seed:4300,tin:.02,tout:.3,prog:E.o(u)});c.restore();flash(c,.7*u*(1-clamp((T-25.0)/.2)))}rainA(c,.7,.1,80,33)}
function s14(c){const lt=T-25.2;c.fillStyle='#030202';c.fillRect(0,0,W,H);
 // geteiltes Bild gleitet auseinander
 if(lt<.4){const u=E.o(clamp(lt/.4));c.save();c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,330);c.lineTo(0,760);c.clip();c.translate(-u*200,-u*300);c.fillStyle='#1a0808';c.fillRect(0,0,W,H);moon(c,T,360,960,330,.9);c.restore();
  c.save();c.beginPath();c.moveTo(0,760);c.lineTo(W,330);c.lineTo(W,H);c.lineTo(0,H);c.clip();c.translate(u*200,u*300);c.fillStyle='#0a0505';c.fillRect(0,0,W,H);c.restore()}
 c.save();const sc=lerp(1.06,1.0,E.o(clamp(lt/4)));camT(c,960,500,sc);moon(c,T,300,960,470,ss(25.4,26.4,T)*.75);
 // neun Klingen fächern sich hinter dem Titel auf
 for(let i=0;i<9;i++){const u=E.back(clamp((lt-.25-i*.05)/.35));if(u<=0)continue;const an=(i-4)*.17;jian(c,960+Math.sin(an)*60,700-Math.cos(an)*40,Math.PI+an,lerp(200,560,u),{glow:.5,runes:.5,ph:i,a:.85})}
 c.fillStyle='rgba(3,2,2,.55)';c.fillRect(0,0,W,H);
 brush(c,SP([[440,520],[800,480],[1150,510],[1500,470]],6),{w:280,prog:E.o(clamp((lt-.2)/.45)),a:.9,dry:.55,seed:4400,tin:.05,tout:.3,nb:40,col:'10,4,4'});
 c.save();c.font='400 340px Brush';c.textAlign='center';c.textBaseline='middle';c.shadowColor='rgba(0,0,0,.95)';c.shadowBlur=30;
 const g1=clamp((lt-.3)/.25),g2=clamp((lt-.55)/.25);if(g1>0){c.save();c.globalAlpha=g1;c.translate(800,480);c.scale(lerp(1.5,1,E.o5(g1)),lerp(1.5,1,E.o5(g1)));c.fillStyle=`rgb(${BLL})`;c.fillText('九',0,0);c.restore()}
 if(g2>0){c.save();c.globalAlpha=g2;c.translate(1120,480);c.scale(lerp(1.5,1,E.o5(g2)),lerp(1.5,1,E.o5(g2)));c.fillStyle='rgb(236,228,214)';c.fillText('剑',0,0);c.restore()}c.restore();
 // Klingenschnitt durch den Titel
 const cut=clamp((lt-.85)/.12);if(cut>0&&lt<1.6){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,240,230,${1-clamp((lt-1.0)/.6)})`;c.lineWidth=4;c.beginPath();c.moveTo(400,560);c.lineTo(lerp(400,1520,E.o(cut)),400);c.stroke();c.restore()}
 const v=E.o(clamp((lt-.9)/.5));c.save();c.globalAlpha=v;c.textAlign='center';c.font='900 108px NotoSC';c.letterSpacing=`${lerp(70,26,v)}px`;c.fillStyle='rgb(236,228,214)';c.shadowColor='rgba(0,0,0,.9)';c.shadowBlur=18;c.fillText('NEUN KLINGEN',960+13,770);
 c.fillStyle=`rgb(${BL})`;c.fillRect(960-420*v,808,840*v,5);c.font='600 30px NotoSC';c.letterSpacing='10px';c.fillStyle='rgb(190,180,168)';c.globalAlpha=v*ss(26.6,27.2,T);c.fillText('EINE KUNGFUPUNK-GEISTERGESCHICHTE',960+5,866);c.letterSpacing='0px';c.restore();
 // Siegel
 const sd=clamp((T-26.6)/.16);if(T>26.45){const s=lerp(2.4,1,E.o(sd));c.save();c.translate(1500,330);c.rotate(.08);c.scale(s,s);c.globalAlpha=clamp((T-26.45)/.15);c.drawImage(SEAL2,-85,-85,170,170);c.restore();if(sd>=1&&T<27)bsplat(c,1500,330,26,150,77,clamp((T-26.76)*6))}
 c.restore();embers(c,70,43,T,'255,90,50',.7);rainA(c,.45,.08,70,35);if(lt<.12)flash(c,.8*(1-lt/.12))}
const SCN=[s0,s1,s2,s3,s4,s5,s6,s7,s8,s9,s10,s11,s12,s13,s14];
blurSamples=function(t){if((t>2.15&&t<3.06)||(t>5.38&&t<6.0)||(t>8.1&&t<9.2)||(t>14.89&&t<15.35)||(t>16.5&&t<17.4)||(t>20.2&&t<23.4)||(t>23.3&&t<23.7))return 3;return 1};
drawScene=function(c,t){T=t;T0=t;window.RS=Math.floor(t*24)*7;MOONS=[];c.save();let i=0;while(i<SCN.length-1&&t>=SH[i+1])i++;SCN[i](c);c.restore();
 if(i!==2&&i!==3&&i!==6&&i!==9&&i!==14){c.save();for(const[F,sp,al,y0]of[[FOG1,22,.16,220],[FOG2,-14,.12,0]]){const off=((t*sp)%W+W)%W;c.globalAlpha=al;c.drawImage(F,off-W,y0,W,H);c.drawImage(F,off,y0,W,H)}c.restore()}
 for(const[mx,my,mr,ma]of MOONS){c.save();c.globalCompositeOperation='lighter';const R=rng(5);for(let q=0;q<20;q++){const an=R()*Math.PI*2+t*.02,len=mr*(2.2+R()*2.5),wd=.03+R()*.05,al=(.03+R()*.045)*ma;const g=c.createRadialGradient(mx,my,mr*.95,mx,my,len);g.addColorStop(0,`rgba(200,40,30,${al})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.moveTo(mx,my);c.arc(mx,my,len,an-wd,an+wd);c.closePath();c.fill()}c.restore()}
 // harte Schnitte: ein Bild Schwarz vor jedem Schnitt auf dem Schlag
 lb(c);if(t>28.6){c.fillStyle=`rgba(0,0,0,${ss(28.6,30,t)})`;c.fillRect(0,0,W,H)}};
// dunkleres Post-FX für das Intro
window.postFX=function(c,t){c.save();c.setTransform(1,0,0,1,0,0);const s=SMALL.getContext('2d');s.globalCompositeOperation='source-over';s.filter='none';s.drawImage(c.canvas,0,0,480,270);s.globalCompositeOperation='multiply';s.drawImage(SMALL,0,0);s.drawImage(SMALL,0,0);s.globalCompositeOperation='source-over';
 c.globalCompositeOperation='lighter';c.globalAlpha=.42;c.filter='blur(10px)';c.drawImage(SMALL,0,0,W,H);c.globalAlpha=.26;c.filter='blur(34px)';c.drawImage(SMALL,0,0,W,H);c.filter='none';
 c.globalCompositeOperation='screen';c.globalAlpha=.05;c.drawImage(c.canvas,-5,-3,W+10,H+6);
 c.globalCompositeOperation='overlay';c.globalAlpha=.09;c.drawImage(PAPER,0,0,W,H);c.globalAlpha=.18;c.drawImage(GRAINS[Math.floor(t*24)%4],0,0,W,H);c.globalCompositeOperation='source-over';c.globalAlpha=1;
 // Warme Lichtführung: Laternen-/Kerzen-/Feuerlicht je Einstellung, Schatten ins Braune statt ins Graue
 {let si=0;while(si<SH.length-2&&t>=SH[si+1])si++;const L=WARM[si]||[960,540,1000,.5];
  c.globalCompositeOperation='multiply';c.globalAlpha=1;c.fillStyle='rgba(255,205,150,1)';c.globalAlpha=.36;c.fillRect(0,0,W,H);
  c.globalAlpha=1;c.globalCompositeOperation='screen';const wg=c.createRadialGradient(L[0],L[1],0,L[0],L[1],L[2]);wg.addColorStop(0,`rgba(255,150,70,${.42*L[3]})`);wg.addColorStop(.45,`rgba(200,90,40,${.2*L[3]})`);wg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=wg;c.fillRect(0,0,W,H);
  c.globalCompositeOperation='soft-light';c.fillStyle='rgba(255,160,90,.3)';c.fillRect(0,0,W,H);
  c.globalCompositeOperation='lighter';c.fillStyle='rgb(6,2,0)';c.fillRect(0,0,W,H);c.globalCompositeOperation='source-over'}
 const vg=c.createRadialGradient(W/2,H/2,420,W/2,H/2,1150);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(12,4,0,.66)');c.fillStyle=vg;c.fillRect(0,0,W,H);
 const fl=(hash(Math.floor(t*24))-.5)*.03;if(fl<0){c.fillStyle=`rgba(0,0,0,${-fl})`;c.fillRect(0,0,W,H)}c.restore()};
