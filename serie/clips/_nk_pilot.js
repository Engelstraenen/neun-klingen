// ===== Pilotfilm-Engine: Shots mit gecachtem Hintergrund, animierten Figuren, Kamera, Wetter =====
const PS=[];function S(o){PS.push(o);return o}
let SHT=null,BGC=null,BGI=-1;
function shotTimes(){let t=0;SHT=PS.map((s,i)=>{const d=(window.PDUR&&PDUR[i])||s.d;const r={t0:t,d};t+=d;return r});return t}
window.PTOTAL=0;
const _initP=init;init=function(){_initP();BGC=mk(W,H);window.PTOTAL=shotTimes()};
// --- Animation-Helfer ---
const sm=u=>u<0?0:u>1?1:u*u*(3-2*u),seg=(u,a,b)=>sm((u-a)/(b-a)),LR=(a,b,u)=>a+(b-a)*u;
function PB(a,b,u){const A=PO[a],B=PO[b],r={};for(const k in A)r[k]=LR(A[k],B[k]==null?A[k]:B[k],u);for(const k in B)if(r[k]==null)r[k]=B[k];return r}
function walkEx(ph,run=0){const a=Math.sin(ph),b=Math.cos(ph),m=1+run*.8;return{torso:6+run*18,head:-4,sF:(-18*a+10)*m,eF:-25-run*50,sB:(18*a-8)*m,eB:-20-run*40,hF:4+20*a*m,kF:-6-25*m*Math.max(0,-b),hB:4-20*a*m,kB:-6-25*m*Math.max(0,b)}}
function heroW(c,x,y,s,f,ph,o={},run=0){heroAt(c,x,y-Math.abs(Math.cos(ph))*s*.012,s,'walk',f,o,walkEx(ph,run))}
function heroP(c,x,y,s,a,b,u,f=1,o={},ex={}){heroAt(c,x,y,s,a,f,o,Object.assign(PB(a,b,u),ex))}
function asnP(c,x,y,s,a,b,u,f=1,o={}){asn(c,rigFK(pose(a,x,y-.46*s,f,PB(a,b,u)),s),T0,Object.assign({ph:x*.01},o))}
function maoA(c,x,gy,s,ph,f=1,o={}){fig(c,a=>mao(a,x,gy,s,T,Object.assign({ph,f},o)),{lp:LP(),rimCol:LK.rim})}
function jsA(c,x,gy,s,ph,o={}){fig(c,a=>jiangshi(a,x,gy,s,T,Object.assign({ph},o)),{lp:LP(),rimCol:LK.rim})}
function F_(c,fn){fig(c,fn,{lp:LP(),rimCol:LK.rim,rimA:.35})}
function breathe(lt,a=.006){return 1+Math.sin(lt*2.2)*a}
function slashArc(c,x,y,r,a0,a1,u,col='255,255,255',w=18){if(u<=0||u>=1.4)return;const al=u<1?1:1-(u-1)/.4;c.save();c.globalCompositeOperation='lighter';c.lineCap='round';for(let k=0;k<4;k++){c.strokeStyle=`rgba(${col},${al*(.9-k*.2)})`;c.lineWidth=w*(1-k*.22);c.beginPath();c.arc(x,y,r-k*6,a0,a0+(a1-a0)*Math.min(1,u));c.stroke()}c.restore()}
function flash(c,a,col='255,255,255'){if(a<=0)return;c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle=`rgba(${col},${a})`;c.fillRect(0,0,W,H);c.restore()}
function inkRain(c,lt,dens=1){const R=rng(Math.floor(lt*24));c.save();for(let i=0;i<160*dens;i++){const x=R()*W,y=R()*H;c.strokeStyle=`rgba(10,10,14,${.25+R()*.4})`;c.lineWidth=1.5+R()*2;c.beginPath();c.moveTo(x,y);c.lineTo(x-6,y+40+R()*30);c.stroke()}c.restore()}
function snowFall(c,lt,n=260){const R=rng(9);c.save();for(let i=0;i<n;i++){const z=R(),sp=30+z*90,x=(R()*W+Math.sin(lt*.8+i)*30+lt*12*z)%W,y=(R()*H+lt*sp)%H;c.fillStyle=`rgba(240,244,255,${.3+z*.6})`;c.beginPath();c.arc(x,y,1+z*3,0,7);c.fill()}c.restore()}
function fliesA(c,lt,n=60,col='200,255,160',seed=3){const R=rng(seed);c.save();c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const x=R()*W+Math.sin(lt*.6+i)*40,y=R()*H*.9+Math.cos(lt*.7+i*1.3)*30,a=.3+.7*Math.max(0,Math.sin(lt*2+i));const g=c.createRadialGradient(x,y,0,x,y,10);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(x-10,y-10,20,20)}c.restore()}
function fogDrift(c,lt,a=.25,col='200,206,200',y=780){c.save();for(let k=0;k<4;k++){const x=((lt*(14+k*6)+k*530)%(W+900))-450;wash(c,x,y+k*60,520,90,a,k+11,col)}c.restore()}
function crowsFly(c,lt,x0,y0,n=6,sp=120,col='20,18,18'){for(let i=0;i<n;i++){const x=x0+lt*sp+i*70+Math.sin(i*3)*40,y=y0-lt*20+Math.sin(i*2+lt)*20-i*8;crow(c,x,y,13+i%3*3,lt*9+i,col)}}
function talFly(c,x,y,rot,a=1){talisman(c,x,y,46,100,rot,a,'敕令')}
function bell(c,x,y,s,lt){c.save();c.translate(x,y);c.rotate(Math.sin(lt*7)*.4);c.strokeStyle='rgb(60,40,20)';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(0,s*.5);c.stroke();c.fillStyle='rgb(200,160,60)';c.beginPath();c.moveTo(-s*.3,s*1.2);c.quadraticCurveTo(-s*.3,s*.5,0,s*.5);c.quadraticCurveTo(s*.3,s*.5,s*.3,s*1.2);c.fill();c.restore()}
function subtitleCard(c,big,small,a=1,col='230,220,200'){c.save();c.globalAlpha=a;c.textAlign='center';c.fillStyle=`rgb(${col})`;c.font=`400 120px Zhi`;c.fillText(big,W/2,H/2-10);c.font='700 40px NotoSC';c.fillStyle='rgba(200,40,40,.95)';c.fillText(small,W/2,H/2+80);c.restore()}
// --- Zeichnen ---
drawScene=function(c,t){if(!SHT)window.PTOTAL=shotTimes();let i=0;while(i<SHT.length-1&&t>=SHT[i+1].t0)i++;const s=PS[i],lt=t-SHT[i].t0,d=SHT[i].d,u=Math.min(1,lt/d);
 T=t;T0=t;window.RS=Math.floor(t*24);MOONS=[];
 if(BGI!==i){BGI=i;const b=BGC.getContext('2d');b.setTransform(1,0,0,1,0,0);b.globalAlpha=1;b.globalCompositeOperation='source-over';b.filter='none';b.fillStyle='#000';b.fillRect(0,0,W,H);look(s.look||{});if(s.bg)s.bg(b)}
 look(s.look||{});
 const cm=s.cam||[1,1.05,0,0,0,0],e=s.ease===false?u:sm(u),z=LR(cm[0],cm[1],e);let dx=LR(cm[2],cm[3],e),dy=LR(cm[4],cm[5],e);
 if(s.shake){const k=typeof s.shake==='function'?s.shake(lt,u):s.shake;dx+=Math.sin(t*61)*k*14;dy+=Math.cos(t*47)*k*10}
 c.save();c.translate(W/2,H/2);c.scale(z,z);c.translate(-W/2+dx,-H/2+dy);c.drawImage(BGC,0,0);if(s.a)s.a(c,u,lt,d);c.restore();
 if(s.fx)s.fx(c,u,lt,d);
 const fi=s.tr==='fade'?Math.max(0,1-lt/.6):s.tr==='slow'?Math.max(0,1-lt/1.6):0,fo=s.out==='fade'?Math.max(0,1-(d-lt)/.6):s.out==='slow'?Math.max(0,1-(d-lt)/1.6):0;window.FADE=Math.max(fi,fo,s.black?1:0)};
const _pfxP=window.postFX;window.postFX=function(c,t){if(!(window.FADE>=1))_pfxP(c,t);flash(c,window.FADE||0,'0,0,0');const s=PS[BGI];if(s&&s.card)s.card(c,t-SHT[BGI].t0,SHT[BGI].d)};
