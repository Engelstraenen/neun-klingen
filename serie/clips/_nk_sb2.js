// ===== Storyboard 2: viele Orte, eigene Farbwelten, mehr Figuren =====
// ---------- Licht/Look je Bild ----------
let LK={};
function look(o){LK=Object.assign({lp:[W*.8,0],rim:'255,200,170',mul:'255,228,200',ma:.18,glow:null,vig:'6,3,2',va:.55},o)}
const LP=()=>LK.lp;
heroAt=function(c,x,y,s,pn,f=1,o={},ex={}){fig(c,a=>shenYe(a,rigFK(pose(pn,x,y-.46*s,f,ex),s),T,Object.assign({glow:1,drawn:/slash|crouch|guard|attack/.test(pn)?1:0},o)),{lp:LP(),rimA:o.col?0:.6,rimCol:LK.rim})};
asnAt=function(c,x,y,s,pn,f=1,o={}){fig(c,a=>asn(a,rigFK(pose(pn,x,y-.46*s,f),s),T,Object.assign({ph:x*.01,stitch:1},o)),{lp:LP(),rimA:o.col?0:.55,rimCol:LK.rim})};
ghost=function(c,x,y,s,o={}){fig(c,a=>{if(o.lantern)lampC(a,x+s*.26,y-s*.38,s*.06,'255,236,200');ghostGown(a,x,y,s,T);ghostHead(a,x,y,s,T,o)},{lp:LP(),rimA:.35,rimCol:LK.rim,shade:.3,tex:.12,a:(o.a==null?1:o.a)*(1-(o.fade||0)*.6)})};
yan=function(c,x,y,s,o={}){fig(c,a=>mao(a,x,y,s*1.05,T,{f:o.f||1,ph:1}),{lp:LP(),rimCol:LK.rim});if(o.patch){c.fillStyle='#000';c.fillRect(x-s*.04,y-s*.93,s*.08,s*.012)}};
ning=function(c,x,y,s,o={}){fig(c,a=>huJiuwei(a,x,y,s,T,{fan:.75,f:o.f||1}),{lp:LP(),rimA:.5,rimCol:LK.rim})};
mother=function(c,x,y,s,o={}){fig(c,a=>weide(a,x,y,s,T,o),{lp:LP(),rimA:.45,rimCol:LK.rim,shade:.45})};
const P_=(o,k)=>`rgba(${o},${k})`;

// ---------- Kulissen-Bausteine ----------
function skyG(c,st){const g=c.createLinearGradient(0,0,0,H);st.forEach(([p,col])=>g.addColorStop(p,col));c.fillStyle=g;c.fillRect(0,0,W,H)}
function orb(c,x,y,r,core,halo,a=1,crater=1){c.save();c.globalCompositeOperation='lighter';const h=c.createRadialGradient(x,y,r*.6,x,y,r*3.2);h.addColorStop(0,P_(halo,.5*a));h.addColorStop(.35,P_(halo,.16*a));h.addColorStop(1,P_(halo,0));c.fillStyle=h;c.fillRect(x-r*3.3,y-r*3.3,r*6.6,r*6.6);c.restore();
 const g=c.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);g.addColorStop(0,P_(core,a));g.addColorStop(1,P_(halo,a));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();
 if(crater){c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();const R=rng(77);for(let k=0;k<9;k++)wash(c,x+(R()-.5)*r*1.4,y+(R()-.5)*r*1.4,r*(.12+R()*.22),r*(.1+R()*.18),.12*a,700+k,'90,90,110');c.restore()}}
function stars(c,n,seed,a=.8,y1=H*.6){const R=rng(seed);for(let i=0;i<n;i++){const s=R();c.fillStyle=`rgba(240,240,255,${a*(.2+s*.8)})`;c.beginPath();c.arc(R()*W,R()*y1,.6+s*1.6,0,7);c.fill()}}
function karst(c,base,seed,col,a,sc=1,n=9){const R=rng(seed);c.fillStyle=P_(col,a);for(let i=0;i<n;i++){const x=R()*W*1.1-80,w=(90+R()*160)*sc,h=(220+R()*420)*sc;c.beginPath();c.moveTo(x-w*.6,base+10);c.bezierCurveTo(x-w*.62,base-h*.6,x-w*.45,base-h*1.02,x,base-h);c.bezierCurveTo(x+w*.45,base-h*1.02,x+w*.62,base-h*.6,x+w*.6,base+10);c.fill();
  for(let k=0;k<8;k++){const u=R();c.beginPath();c.arc(x+(R()-.5)*w*.8,base-h*(.55+u*.45),w*(.06+R()*.08),0,7);c.fill()}}}
function water(c,y0,top,bot){const g=c.createLinearGradient(0,y0,0,H);g.addColorStop(0,top);g.addColorStop(1,bot);c.fillStyle=g;c.fillRect(0,y0,W,H-y0);const R=rng(5);c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=2;for(let i=0;i<70;i++){const y=y0+Math.pow(R(),1.6)*(H-y0),x=R()*W,l=30+R()*160;c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y);c.stroke()}}
function reflect(c,x,y0,len,col,a=.5,w=30){c.save();c.globalCompositeOperation='lighter';const R=rng(x|0);for(let i=0;i<22;i++){const v=i/22,yy=y0+v*len,ww=w*(1+v*1.5)*(.5+R());c.fillStyle=P_(col,a*(1-v)*(.4+R()*.6));c.fillRect(x-ww/2+(R()-.5)*w,yy,ww,len/30)}c.restore()}
function lampC(c,x,y,s,col,a=1,glowA=1){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,s*5);g.addColorStop(0,P_(col,.5*a*glowA));g.addColorStop(1,P_(col,0));c.fillStyle=g;c.fillRect(x-s*5,y-s*5,s*10,s*10);c.restore();
 c.strokeStyle=`rgba(10,8,8,${a})`;c.lineWidth=Math.max(1,s*.05);c.beginPath();c.moveTo(x,y-s*2.4);c.lineTo(x,y-s*1.05);c.stroke();
 const b=c.createRadialGradient(x-s*.2,y-s*.25,s*.1,x,y,s);b.addColorStop(0,`rgba(255,250,235,${a})`);b.addColorStop(.45,P_(col,a));b.addColorStop(1,`rgba(${col.split(',').map(v=>v*.35|0).join(',')},${a})`);c.fillStyle=b;c.beginPath();c.ellipse(x,y,s*.82,s,0,0,7);c.fill();
 c.strokeStyle=`rgba(0,0,0,${.25*a})`;c.lineWidth=Math.max(.5,s*.03);for(let k=-2;k<=2;k++){c.beginPath();c.ellipse(x,y,s*.82*Math.abs(Math.cos(k*.55)),s,0,0,7);c.stroke()}
 c.fillStyle=`rgba(20,12,10,${a})`;c.fillRect(x-s*.36,y-s*1.08,s*.72,s*.15);c.fillRect(x-s*.36,y+s*.93,s*.72,s*.15);c.strokeStyle=P_(col,.8*a);c.lineWidth=Math.max(1,s*.04);for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(x+k*s*.12,y+s*1.08);c.lineTo(x+k*s*.14,y+s*1.6);c.stroke()}}
function lampRow(c,x0,x1,y,n,s,cols,seed,sag=40){const R=rng(seed);c.strokeStyle='rgba(10,8,8,.8)';c.lineWidth=2;c.beginPath();c.moveTo(x0,y-s*2.4);c.quadraticCurveTo((x0+x1)/2,y-s*2.4+sag*2,x1,y-s*2.4);c.stroke();for(let i=0;i<n;i++){const u=(i+.5)/n,x=lerp(x0,x1,u),yy=y+Math.sin(u*Math.PI)*sag;lampC(c,x,yy,s*(.85+R()*.3),cols[i%cols.length])}}
function fireflies(c,n,seed,col,x0=0,x1=W,y0=0,y1=H){const R=rng(seed);c.save();c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const x=lerp(x0,x1,R()),y=lerp(y0,y1,R()),r=2+R()*4;const g=c.createRadialGradient(x,y,0,x,y,r*5);g.addColorStop(0,P_(col,.9));g.addColorStop(1,P_(col,0));c.fillStyle=g;c.fillRect(x-r*5,y-r*5,r*10,r*10)}c.restore()}
function snow(c,n,seed,a=.8,col='240,244,255'){const R=rng(seed);for(let i=0;i<n;i++){const z=R();c.fillStyle=P_(col,a*(.2+z*.8));c.beginPath();c.arc(R()*W,R()*H,.8+z*3.2,0,7);c.fill()}}
function lilies(c,y0,y1,n,seed,col='200,20,30'){const R=rng(seed);for(let i=0;i<n;i++){const v=R(),y=lerp(y0,y1,v*v),x=R()*W,s=(10+v*v*36);c.strokeStyle='rgba(30,50,30,.8)';c.lineWidth=Math.max(1,s*.08);c.beginPath();c.moveTo(x,y+s*2);c.quadraticCurveTo(x+s*.2,y+s,x,y);c.stroke();
  c.strokeStyle=P_(col,.95);c.lineWidth=Math.max(1,s*.07);for(let k=0;k<7;k++){const an=-Math.PI/2+(k-3)*.42+(R()-.5)*.2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(an)*s*.9,y+Math.sin(an)*s*.6,x+Math.cos(an)*s*1.1,y+Math.sin(an)*s*1.0+s*.3);c.stroke()}
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=P_(col,.18);c.beginPath();c.arc(x,y,s*1.2,0,7);c.fill();c.restore()}}
function houses(c,base,seed,col,win,n=7,sc=1,a=1){const R=rng(seed);for(let i=0;i<n;i++){const w=(160+R()*140)*sc,h=(90+R()*80)*sc,x=(i+.5)/n*W+(R()-.5)*80;c.fillStyle=P_(col,a);c.fillRect(x-w*.42,base-h,w*.84,h+4);roofline(c,x,base-h,w*1.05,h*.9,col,a,seed+i);
  if(win){for(let j=0;j<2;j++)if(R()<.75){c.save();c.globalCompositeOperation='lighter';const wx=x-w*.25+j*w*.32,wy=base-h*.62,g=c.createRadialGradient(wx+w*.07,wy+h*.12,0,wx+w*.07,wy+h*.12,w*.35);g.addColorStop(0,P_(win,.35*a));g.addColorStop(1,P_(win,0));c.fillStyle=g;c.fillRect(wx-w*.3,wy-h*.4,w*.7,h);c.restore();c.fillStyle=P_(win,.9*a);c.fillRect(wx,wy,w*.14,h*.26);c.fillStyle=P_(col,a);c.fillRect(wx+w*.065,wy,w*.01,h*.26)}}}}
function steam(c,x,y,n,seed,col='230,225,215',a=.25,sp=1){const R=rng(seed);for(let i=0;i<n;i++){const u=R();wash(c,x+(R()-.5)*60*sp+u*40,y-u*260*sp,40*sp*(1+u*2),30*sp*(1+u*2),a*(1-u*.7),seed+i,col)}}
function gear(c,x,y,r,col,teeth=12,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=col;c.beginPath();for(let i=0;i<teeth*2;i++){const a=i/(teeth*2)*Math.PI*2,rr=i%2?r:r*1.14;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}c.closePath();c.fill();c.globalCompositeOperation='destination-out';c.beginPath();c.arc(0,0,r*.35,0,7);c.fill();c.restore()}
function pillar(c,x,y0,y1,w,col,hi){c.fillStyle=gradFill(c,x-w/2,0,x+w/2,0,[[0,col],[.35,hi],[1,col]]);c.fillRect(x-w/2,y0,w,y1-y0)}
function screens(c,x,y,w,h,lit,frame='40,26,18'){c.fillStyle=`rgba(${lit},1)`;c.fillRect(x,y,w,h);c.strokeStyle=`rgba(${frame},1)`;c.lineWidth=6;c.strokeRect(x,y,w,h);c.lineWidth=3;for(let i=1;i<6;i++){c.beginPath();c.moveTo(x+i*w/6,y);c.lineTo(x+i*w/6,y+h);c.stroke()}for(let j=1;j<8;j++){c.beginPath();c.moveTo(x,y+j*h/8);c.lineTo(x+w,y+j*h/8);c.stroke()}}
function lightCone(c,x,y,x2,y2,w,col,a){c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(x,y,x2,y2);g.addColorStop(0,P_(col,a));g.addColorStop(1,P_(col,0));c.fillStyle=g;c.beginPath();c.moveTo(x-10,y);c.lineTo(x+10,y);c.lineTo(x2+w,y2);c.lineTo(x2-w,y2);c.fill();c.restore()}
function maple(c,x,gy,s,seed,leaf){c.strokeStyle='rgba(30,16,10,1)';c.lineCap='round';const R=rng(seed);const br=(x0,y0,a,l,w,d)=>{const x1=x0+Math.cos(a)*l,y1=y0+Math.sin(a)*l;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();if(d>0){br(x1,y1,a-.4-R()*.3,l*.72,w*.65,d-1);br(x1,y1,a+.35+R()*.3,l*.7,w*.65,d-1)}else for(let k=0;k<6;k++)wash(c,x1+(R()-.5)*60,y1+(R()-.5)*50,30+R()*30,24+R()*24,.55,seed*9+k+d,leaf)};br(x,gy,-Math.PI/2,s*.35,s*.05,4)}
function bambooG(c,n,seed,col,a,w0,w1){const R=rng(seed);for(let k=0;k<n;k++){const x=R()*W*1.1-60,w=lerp(w0,w1,R());bamboo(c,x,w,col,seed+k,T,a);c.fillStyle=P_(col,a);for(let j=0;j<5;j++){const y=R()*H*.8;for(let q=0;q<4;q++){c.save();c.translate(x,y);c.rotate((R()-.5)*1.6+(R()<.5?Math.PI:0));c.beginPath();c.ellipse(w*2.6,0,w*2.6,w*.45,0,0,7);c.fill();c.restore()}}}}
function snowPeaks(c,base,seed,col,snowCol,amp,a=1,sc=1){const R=rng(seed);for(let i=0;i<6;i++){const x=R()*W*1.2-100,w=(380+R()*420)*sc,h=amp*(.5+R()*.6);c.fillStyle=P_(col,a);c.beginPath();c.moveTo(x-w/2,base);c.lineTo(x-w*.08,base-h*.92);c.lineTo(x,base-h);c.lineTo(x+w*.1,base-h*.9);c.lineTo(x+w/2,base);c.fill();
  c.fillStyle=P_(snowCol,a);c.beginPath();c.moveTo(x-w*.17,base-h*.62);c.lineTo(x-w*.08,base-h*.92);c.lineTo(x,base-h);c.lineTo(x+w*.1,base-h*.9);c.lineTo(x+w*.19,base-h*.6);for(let k=0;k<6;k++)c.lineTo(x+w*.19-k*w*.072,base-h*(.6-(k%2)*.08));c.fill()}}

// ---------- neue Figuren ----------
// generische Figur im Gewand: o={f,robe:[dunkel,hell],trim,sash,skin,hair,hat,beard,bend,arms,bald,face}
function robeFig(c,x,gy,s,o={}){const f=o.f||1,b=o.bend||0,hx=x+f*b*s*.1,hy=gy-s*(.9-b*.08),hr=s*.068,robe=o.robe||['30,26,24','80,70,60'],trim=o.trim||'150,120,70';
 const shY=gy-s*.79+b*s*.05,sx=x+f*b*s*.05;
 // Gewand
 c.fillStyle=gradFill(c,x-s*.25,0,x+s*.25,0,[[0,`rgb(${robe[0]})`],[.65,`rgb(${robe[1]})`],[1,`rgb(${robe[0]})`]]);c.beginPath();c.moveTo(sx-s*.13,shY);c.quadraticCurveTo(sx-s*.16,gy-s*.5,x-s*(.24+(o.wide||0)),gy);c.lineTo(x+s*(.24+(o.wide||0)),gy);c.quadraticCurveTo(sx+s*.16,gy-s*.5,sx+s*.13,shY);c.quadraticCurveTo(sx,shY-s*.035,sx-s*.13,shY);c.fill();
 c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=s*.004;for(let k=0;k<7;k++){const u=(k-3)/3;c.beginPath();c.moveTo(sx+u*s*.06,gy-s*.48);c.quadraticCurveTo(x+u*s*.12,gy-s*.25,x+u*s*.2,gy);c.stroke()}
 c.strokeStyle=`rgba(${trim},.9)`;c.lineWidth=s*.012;c.beginPath();c.moveTo(x-s*(.24+(o.wide||0)),gy-s*.01);c.lineTo(x+s*(.24+(o.wide||0)),gy-s*.01);c.stroke();c.beginPath();c.moveTo(sx-s*.05,shY);c.lineTo(sx+f*s*.03,gy-s*.55);c.lineTo(sx+s*.06,shY);c.stroke();
 if(o.sash){c.fillStyle=`rgb(${o.sash})`;c.fillRect(sx-s*.14,gy-s*.56,s*.28,s*.045);c.fillRect(sx+f*s*.02,gy-s*.54,s*.035,s*.16)}
 // Ärmel
 const hand=[sx+f*s*.09,gy-s*.55];const sl=(x0,x1,dy)=>{c.beginPath();c.moveTo(x0,shY+s*.01);c.quadraticCurveTo(x0+(x1-x0)*.2,gy-s*.6,x1-s*.04,gy-s*.45+dy);c.lineTo(x1+s*.06,gy-s*.5+dy);c.quadraticCurveTo(x1,gy-s*.66,x0+(x1-x0)*.5,shY+s*.03);c.fill()};
 c.fillStyle=`rgb(${robe[0]})`;sl(sx-f*s*.12,sx-f*s*.05,0);c.fillStyle=gradFill(c,sx,0,sx+f*s*.2,0,[[0,`rgb(${robe[1]})`],[1,`rgb(${robe[0]})`]]);sl(sx+f*s*.12,sx+f*s*.12,o.arms==='low'?s*.12:0);
 const sk=o.skin||'214,190,166';c.fillStyle=`rgb(${sk})`;c.beginPath();c.ellipse(hand[0]+f*s*.03,hand[1]+(o.arms==='low'?s*.12:0),s*.022,s*.016,0,0,7);c.fill();
 if(o.hold)o.hold(c,hand[0]+f*s*.04,hand[1]+(o.arms==='low'?s*.12:0),f);
 // Kopf
 c.fillStyle=`rgb(${sk})`;c.fillRect(hx-s*.022,hy+hr*.6,s*.044,s*.05);
 const fg=c.createRadialGradient(hx+f*hr*.3,hy-hr*.3,hr*.1,hx,hy,hr*1.1);fg.addColorStop(0,`rgb(${sk})`);fg.addColorStop(1,`rgb(${sk.split(',').map(v=>v*.6|0).join(',')})`);c.fillStyle=fg;c.beginPath();c.ellipse(hx,hy,hr*.86,hr,0,0,7);c.fill();
 if(o.face!==false){c.fillStyle='rgba(20,12,10,.9)';for(const d of[-1,1]){c.beginPath();c.ellipse(hx+f*hr*.25+d*hr*.32,hy-hr*.05,hr*.12,hr*(o.eyeOpen==null?.05:o.eyeOpen*.1),0,0,7);c.fill();c.fillRect(hx+f*hr*.25+d*hr*.32-hr*.16,hy-hr*.25,hr*.32,hr*.05)}
  c.strokeStyle='rgba(90,40,30,.8)';c.lineWidth=hr*.06;c.beginPath();c.moveTo(hx+f*hr*.15,hy+hr*.45);c.quadraticCurveTo(hx+f*hr*.25,hy+hr*(.5+(o.smile||0)*.12),hx+f*hr*.38,hy+hr*.45);c.stroke();
  if(o.blush){c.fillStyle='rgba(230,110,110,.3)';for(const d of[-1,1]){c.beginPath();c.arc(hx+f*hr*.25+d*hr*.42,hy+hr*.2,hr*.16,0,7);c.fill()}}
  if(o.wrinkle){c.strokeStyle='rgba(60,40,30,.5)';c.lineWidth=hr*.03;for(let k=0;k<3;k++){c.beginPath();c.moveTo(hx-hr*.4,hy-hr*.55+k*hr*.08);c.quadraticCurveTo(hx,hy-hr*.62+k*hr*.08,hx+hr*.4,hy-hr*.55+k*hr*.08);c.stroke()}}}
 if(o.eyeGlow){glow(c,hx+f*hr*.25-hr*.32,hy-hr*.05,hr*.5,o.eyeGlow,.8);glow(c,hx+f*hr*.25+hr*.32,hy-hr*.05,hr*.5,o.eyeGlow,.8)}
 if(o.beard){c.fillStyle=`rgb(${o.beard})`;c.beginPath();c.moveTo(hx-hr*.5,hy+hr*.35);c.quadraticCurveTo(hx+f*hr*.2,hy+hr*2.4,hx+f*hr*.3,hy+hr*2.6);c.quadraticCurveTo(hx+f*hr*.4,hy+hr*1.6,hx+hr*.6,hy+hr*.35);c.fill()}
 const hc=o.hairCol||'14,10,10';
 if(o.hair==='bun'){c.fillStyle=`rgb(${hc})`;c.beginPath();c.ellipse(hx,hy-hr*.45,hr*.92,hr*.62,0,Math.PI,0);c.fill();c.beginPath();c.arc(hx-f*hr*.2,hy-hr*1.15,hr*.45,0,7);c.fill();if(o.pin){c.strokeStyle=`rgb(${o.pin})`;c.lineWidth=hr*.1;c.beginPath();c.moveTo(hx-f*hr*.8,hy-hr*1.4);c.lineTo(hx+f*hr*.5,hy-hr*.9);c.stroke()}}
 if(o.hair==='buns2'){c.fillStyle=`rgb(${hc})`;c.beginPath();c.ellipse(hx,hy-hr*.45,hr*.92,hr*.62,0,Math.PI,0);c.fill();for(const d of[-1,1]){c.beginPath();c.arc(hx+d*hr*.7,hy-hr*.95,hr*.36,0,7);c.fill()}c.strokeStyle=`rgb(${o.ribbon||'220,80,90'})`;c.lineWidth=hr*.12;for(const d of[-1,1]){c.beginPath();c.moveTo(hx+d*hr*.7,hy-hr*.7);c.lineTo(hx+d*hr*1.1,hy-hr*.2);c.stroke()}}
 if(o.hair==='long'){c.fillStyle=`rgb(${hc})`;c.beginPath();c.moveTo(hx-hr*.95,hy-hr*.2);c.quadraticCurveTo(hx-hr,hy-hr*1.2,hx,hy-hr*1.1);c.quadraticCurveTo(hx+hr,hy-hr*1.2,hx+hr*.95,hy-hr*.2);c.lineTo(hx+hr*.7,gy-s*.45);c.lineTo(hx-hr*1.1,gy-s*.45);c.fill();c.fillStyle=fg;c.beginPath();c.ellipse(hx+f*hr*.08,hy+hr*.05,hr*.7,hr*.88,0,0,7);c.fill()}
 if(o.hat==='douli')douli(c,hx,hy-hr*.55,hr*2.6,f,1,0);
 if(o.hat==='official'){c.fillStyle='#0c0a0a';c.fillRect(hx-hr*.9,hy-hr*1.6,hr*1.8,hr*1.0);c.beginPath();c.ellipse(hx,hy-hr*1.6,hr*.9,hr*.3,0,0,7);c.fill();for(const d of[-1,1]){c.save();c.translate(hx+d*hr*.9,hy-hr*1.25);c.rotate(d*.15);c.fillRect(d<0?-hr*1.8:0,-hr*.12,hr*1.8,hr*.24);c.restore()}}
 if(o.hat==='scholar'){c.fillStyle='#14100e';c.beginPath();c.moveTo(hx-hr*.9,hy-hr*.5);c.lineTo(hx-hr*.7,hy-hr*1.6);c.lineTo(hx+hr*.7,hy-hr*1.6);c.lineTo(hx+hr*.9,hy-hr*.5);c.fill()}
 if(o.bald){c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.ellipse(hx+f*hr*.2,hy-hr*.6,hr*.4,hr*.2,0,0,7);c.fill();c.fillStyle='rgba(150,30,30,.7)';for(let k=0;k<3;k++){c.beginPath();c.arc(hx-hr*.3+k*hr*.3,hy-hr*.8,hr*.06,0,7);c.fill()}}
 if(o.extra)o.extra(c,hx,hy,hr,f);
 return{hx,hy,hr,hand}}
const bowl=col=>(c,x,y,f)=>{c.fillStyle='#3a2a20';c.beginPath();c.ellipse(x,y-6,34,12,0,0,7);c.fill();c.fillStyle=`rgb(${col})`;c.beginPath();c.ellipse(x,y-10,30,8,0,0,7);c.fill();c.fillStyle='#2a1c14';c.beginPath();c.moveTo(x-34,y-6);c.quadraticCurveTo(x,y+30,x+34,y-6);c.fill();steam(c,x,y-20,5,91,'240,230,220',.12,.35)};
function mengPo(c,x,gy,s,o={}){fig(c,a=>robeFig(a,x,gy,s,{f:o.f||1,bend:1,robe:['46,24,40','110,64,90'],trim:'200,170,120',sash:'90,30,50',skin:'205,180,160',hair:'bun',hairCol:'210,206,200',pin:'200,170,90',wrinkle:1,smile:1,hold:bowl('170,190,160'),eyeOpen:.4}),{lp:LP(),rimCol:LK.rim,rimA:.5})}
function abbot(c,x,gy,s,o={}){fig(c,a=>{const R=robeFig(a,x,gy,s,{f:o.f||1,robe:['70,36,14','176,104,40'],trim:'230,180,80',sash:'120,50,20',skin:'190,160,130',bald:1,eyeGlow:'255,200,80',wide:.05,
  extra:(cc,hx,hy,hr,f)=>{// Messingarme
   for(let k=0;k<4;k++){const d=k<2?-1:1,ly=gy-s*(.72-(k%2)*.1),ex=x+d*s*(.3+(k%2)*.08),ey=ly-s*(.12-(k%2)*.2);cc.strokeStyle='rgb(150,110,40)';cc.lineWidth=s*.022;cc.lineCap='round';cc.beginPath();cc.moveTo(x+d*s*.1,ly);cc.lineTo(x+d*s*.2,ly-s*.04);cc.lineTo(ex,ey);cc.stroke();cc.strokeStyle='rgba(255,220,140,.7)';cc.lineWidth=s*.006;cc.stroke();
    cc.fillStyle='rgb(200,150,60)';cc.beginPath();cc.arc(x+d*s*.2,ly-s*.04,s*.018,0,7);cc.fill();for(let q=0;q<3;q++){cc.strokeStyle='rgb(120,86,30)';cc.lineWidth=s*.008;cc.beginPath();cc.moveTo(ex,ey);cc.lineTo(ex+d*s*.04*Math.cos(q-1),ey-s*.04+q*s*.02);cc.stroke()}}
   cc.fillStyle='rgb(160,120,50)';cc.fillRect(hx-hr*.6,hy+hr*.4,hr*1.2,hr*.5);for(let k=0;k<4;k++){cc.fillStyle='rgba(40,20,10,.8)';cc.fillRect(hx-hr*.45+k*hr*.3,hy+hr*.5,hr*.08,hr*.3)}
   cc.strokeStyle='rgb(230,190,90)';cc.lineWidth=hr*.15;cc.beginPath();cc.arc(hx,hy+hr*1.5,hr*1.1,.4,Math.PI-.4);cc.stroke();for(let k=0;k<9;k++){cc.fillStyle='rgb(120,40,20)';cc.beginPath();cc.arc(hx+Math.cos(.4+k*.29)*hr*1.1,hy+hr*1.5+Math.sin(.4+k*.29)*hr*1.1,hr*.14,0,7);cc.fill()}}});
  steam(a,x+s*.15,gy-s*.75,4,33,'240,230,210',.18,.5)},{lp:LP(),rimCol:LK.rim,rimA:.6})}
function brassMonk(c,x,gy,s,o={}){fig(c,a=>robeFig(a,x,gy,s,{f:o.f||1,robe:['40,30,24','104,84,64'],trim:'190,150,70',sash:'150,110,40',skin:'180,150,120',bald:1,eyeGlow:o.glow?'255,190,80':null,
  hold:(cc,hx,hy,f)=>{cc.strokeStyle='rgb(180,140,60)';cc.lineWidth=s*.014;cc.beginPath();cc.moveTo(hx,hy-s*.5);cc.lineTo(hx,gy);cc.stroke();for(let k=0;k<6;k++){cc.strokeStyle='rgb(210,170,80)';cc.lineWidth=s*.004;cc.beginPath();cc.arc(hx+Math.cos(k)*s*.03,hy-s*.52,s*.02,0,7);cc.stroke()}},
  extra:(cc,hx,hy,hr)=>{cc.fillStyle='rgb(150,116,50)';cc.beginPath();cc.moveTo(hx-hr*.7,hy+hr*.3);cc.lineTo(hx+hr*.7,hy+hr*.3);cc.lineTo(hx+hr*.5,hy+hr*1);cc.lineTo(hx-hr*.5,hy+hr*1);cc.fill()}}),{lp:LP(),rimCol:LK.rim,rimA:.5})}
function villager(c,x,gy,s,o={}){fig(c,a=>robeFig(a,x,gy,s,Object.assign({robe:o.robe||['50,44,36','120,104,80'],trim:'160,140,110',skin:o.skin||'200,170,140',hat:o.hat||null,hair:o.hair||(o.hat?null:'bun'),arms:'low',smile:o.smile||0},o)),{lp:LP(),rimCol:LK.rim,rimA:.4})}
function ferryman(c,x,gy,s,o={}){fig(c,a=>{robeFig(a,x,gy,s,{f:o.f||1,robe:['28,26,24','70,64,54'],trim:'110,100,80',skin:'150,150,140',hat:'douli',face:false,
  hold:(cc,hx,hy,f)=>{cc.strokeStyle='rgb(70,54,36)';cc.lineWidth=s*.012;cc.beginPath();cc.moveTo(hx-f*s*.3,hy-s*.6);cc.lineTo(hx+f*s*.25,gy+s*.35);cc.stroke()}});
  const R=rng(41);a.strokeStyle='rgba(120,104,70,.9)';a.lineWidth=s*.004;for(let k=0;k<90;k++){const u=R(),xx=x+(R()-.5)*s*.34;a.beginPath();a.moveTo(xx,gy-s*.8+u*s*.1);a.lineTo(xx+(R()-.5)*s*.04,gy-s*.5+u*s*.12);a.stroke()}
  glow(a,x+s*.02,gy-s*.88,s*.03,'150,255,200',.6)},{lp:LP(),rimCol:LK.rim,rimA:.5})}
function judgePan(c,x,y,s){fig(c,a=>{a.fillStyle='#1b0f0c';a.fillRect(x-s*.7,y-s*.05,s*1.4,s*.5);a.fillStyle='rgb(120,24,20)';a.fillRect(x-s*.72,y-s*.06,s*1.44,s*.06);
  robeFig(a,x,y,s*1.1,{robe:['90,12,14','170,40,30'],trim:'230,180,70',sash:'230,180,70',skin:'160,50,40',hat:'official',beard:'14,10,10',eyeOpen:1.2,wide:.15,
   hold:(cc,hx,hy)=>{cc.strokeStyle='#1a1410';cc.lineWidth=s*.012;cc.beginPath();cc.moveTo(hx,hy);cc.lineTo(hx+s*.08,hy-s*.12);cc.stroke();cc.fillStyle='#0a0808';cc.beginPath();cc.arc(hx+s*.085,hy-s*.13,s*.012,0,7);cc.fill()}});
  a.fillStyle='#120a08';a.fillRect(x-s*.7,y,s*1.4,s*.6);a.fillStyle='rgba(230,180,70,.9)';a.font=`900 ${s*.12}px NotoSC`;a.textAlign='center';a.fillText('判官',x,y+s*.25)},{lp:LP(),rimCol:LK.rim,rimA:.5})}
function hungryGhost(c,x,gy,s,seed){const R=rng(seed);c.save();c.globalAlpha=.85;const col='120,150,130';c.fillStyle=gradFill(c,x-s*.15,0,x+s*.15,0,[[0,'rgba(30,40,36,.9)'],[.6,'rgba(110,140,120,.9)'],[1,'rgba(30,40,36,.9)']]);
 c.beginPath();c.ellipse(x,gy-s*.32,s*.13,s*.15,0,0,7);c.fill();c.beginPath();c.moveTo(x-s*.03,gy-s*.45);c.quadraticCurveTo(x+(R()-.5)*s*.1,gy-s*.7,x+s*.01,gy-s*.9);c.lineTo(x+s*.03,gy-s*.9);c.quadraticCurveTo(x+s*.02,gy-s*.7,x+s*.03,gy-s*.45);c.fill();
 c.beginPath();c.ellipse(x+s*.02,gy-s*.95,s*.06,s*.07,0,0,7);c.fill();c.strokeStyle='rgba(40,50,46,.9)';c.lineWidth=s*.02;for(const d of[-1,1]){c.beginPath();c.moveTo(x+d*s*.06,gy-s*.2);c.lineTo(x+d*s*.08,gy);c.stroke();c.beginPath();c.moveTo(x+d*s*.1,gy-s*.4);c.lineTo(x+d*s*.22,gy-s*.55-R()*s*.1);c.stroke()}
 glow(c,x,gy-s*.96,s*.05,'180,255,200',.5);c.fillStyle='rgba(200,255,220,.9)';for(const d of[-1,1]){c.beginPath();c.arc(x+s*.02+d*s*.022,gy-s*.96,s*.008,0,7);c.fill()}c.restore()}
function lampGhost(c,x,gy,s,col,seed){fig(c,a=>{robeFig(a,x,gy,s,{robe:['30,28,34','80,76,90'],trim:'180,170,160',face:false,skin:'200,200,210',arms:'low',
  extra:(cc,hx,hy,hr)=>{cc.fillStyle='#0c0a0a';cc.fillRect(hx-hr*.9,hy-hr*.9,hr*1.8,hr*1.9)}});lampC(a,x,gy-s*.9,s*.085,col,1,.8)},{lp:LP(),rimCol:LK.rim,rimA:.4})}
function whiteSnake(c,x,gy,s,o={}){fig(c,a=>{// Schlangenleib
  const pts=[];for(let i=0;i<=40;i++){const v=i/40;pts.push([x+Math.sin(v*9+1)*s*.22*(1-v*.4)+v*s*.5*(o.f||1),gy-s*.45+v*s*.42+Math.cos(v*9)*s*.04])}
  for(let i=pts.length-1;i>0;i--){const p=pts[i],w=s*(.11-i/40*.09);a.fillStyle=`rgb(${200-i},${210-i},${200-i*2})`;a.beginPath();a.arc(p[0],p[1],w,0,7);a.fill();a.strokeStyle='rgba(80,110,90,.35)';a.lineWidth=1;a.beginPath();a.arc(p[0],p[1],w*.7,Math.PI*.2,Math.PI*.8);a.stroke()}
  robeFig(a,x,gy-s*.38,s*.62,{robe:['200,206,200','250,250,246'],trim:'90,160,120',sash:'60,140,100',skin:'236,226,214',hair:'long',hairCol:'10,10,12',blush:1,smile:.6,eyeOpen:.6,
   extra:(cc,hx,hy,hr)=>{glow(cc,hx,hy-hr*1.4,hr*.6,'140,255,200',.6);cc.fillStyle='rgb(60,160,110)';cc.beginPath();cc.arc(hx,hy-hr*1.15,hr*.18,0,7);cc.fill()}})},{lp:LP(),rimCol:LK.rim,rimA:.5,shade:.25})}
function malerin(c,x,gy,s,o={}){fig(c,a=>robeFig(a,x,gy,s,{f:o.f||1,robe:['10,30,26','40,96,80'],trim:'200,170,100',sash:'170,30,40',skin:'238,226,212',hair:'long',hairCol:'8,8,8',blush:1,eyeOpen:.5,smile:.2,
  hold:(cc,hx,hy,f)=>{cc.strokeStyle='#2a1c12';cc.lineWidth=s*.008;cc.beginPath();cc.moveTo(hx,hy);cc.lineTo(hx+f*s*.12,hy-s*.16);cc.stroke();cc.fillStyle='rgb(170,20,30)';cc.beginPath();cc.ellipse(hx+f*s*.125,hy-s*.17,s*.01,s*.02,f*.6,0,7);cc.fill()},
  extra:(cc,hx,hy,hr)=>{cc.fillStyle='rgba(170,20,30,.85)';cc.beginPath();cc.arc(hx,hy-hr*.5,hr*.08,0,7);cc.fill();cc.strokeStyle='rgba(0,0,0,.25)';cc.lineWidth=hr*.03;cc.beginPath();cc.moveTo(hx-hr*.8,hy+hr*.1);cc.quadraticCurveTo(hx-hr*.2,hy+hr*.9,hx+hr*.7,hy+hr*.2);cc.stroke()}}),{lp:LP(),rimCol:LK.rim,rimA:.5,shade:.3})}
function lingAlive(c,x,gy,s,o={}){fig(c,a=>robeFig(a,x,gy,s,{f:o.f||1,robe:['170,80,90','250,170,170'],trim:'250,230,200',sash:'200,40,50',skin:'240,214,190',hair:o.child?'buns2':'bun',pin:'230,190,90',blush:1,smile:1,eyeOpen:.7,arms:o.arms}),{lp:LP(),rimCol:LK.rim,rimA:.45})}
function emperor(c,x,y,s){fig(c,a=>{a.fillStyle='#2a1608';a.fillRect(x-s*.8,y,s*1.6,s*.12);robeFig(a,x,y,s,{robe:['150,100,10','240,190,60'],trim:'200,40,30',sash:'200,40,30',skin:'170,170,160',face:false,hat:'official',wide:.2,arms:'low'});
  a.fillStyle='rgba(225,220,210,1)';a.beginPath();a.ellipse(x,y-s*.9,s*.058,s*.068,0,0,7);a.fill()},{lp:LP(),rimCol:LK.rim,rimA:.5})}
function avatar(c,x,gy,s){c.save();const g=c.createLinearGradient(0,gy-s,0,gy);g.addColorStop(0,'rgba(10,6,14,.95)');g.addColorStop(1,'rgba(30,10,20,.9)');c.fillStyle=g;c.beginPath();c.moveTo(x-s*.5,gy);c.bezierCurveTo(x-s*.6,gy-s*.6,x-s*.3,gy-s*1.05,x,gy-s);c.bezierCurveTo(x+s*.3,gy-s*1.05,x+s*.6,gy-s*.6,x+s*.5,gy);c.fill();
 for(let k=0;k<14;k++)brush(c,SP([[x+(k-7)*s*.07,gy-s*.6],[x+(k-7)*s*.11,gy-s*.3+hash(k)*s*.1],[x+(k-7)*s*.13,gy]],4),{w:s*.02,col:'5,3,6',a:.8,dry:.4,seed:5100+k});
 glow(c,x,gy-s*.8,s*.12,'255,200,60',.9);c.fillStyle='rgb(255,210,90)';c.beginPath();c.ellipse(x,gy-s*.8,s*.08,s*.035,0,0,7);c.fill();c.fillStyle='#000';c.beginPath();c.ellipse(x,gy-s*.8,s*.012,s*.03,0,0,7);c.fill();c.restore()}

// ---------- Orte ----------
const LOC={
 xiangxi(c){skyG(c,[[0,'#1b2a44'],[.45,'#4a5a78'],[.62,'#c88a5a'],[.7,'#3a3a4c'],[1,'#0c0f16']]);orb(c,1480,300,60,'255,236,210','255,170,110',.9,0);
  karst(c,700,11,'60,72,96',.75,1.1,10);mist(c,640,90,.5,'150,140,160');karst(c,820,21,'34,40,58',.95,1.3,8);mist(c,800,90,.45,'90,90,110');karst(c,980,31,'16,18,28',1,1.6,5);
  c.fillStyle='#14161c';c.beginPath();c.moveTo(0,1080);c.lineTo(0,930);c.quadraticCurveTo(900,880,1920,940);c.lineTo(1920,1080);c.fill();
  c.fillStyle='rgba(120,110,100,.3)';for(let k=0;k<16;k++){c.fillRect(80+k*120,915-k*1.2+(k%2)*6,80,10)}},
 bamboo(c){skyG(c,[[0,'#06140e'],[.5,'#0d2a1c'],[1,'#030805']]);orb(c,1380,220,110,'240,255,240','140,220,180',.7);for(let i=0;i<6;i++)lightCone(c,1380-i*60,240,900-i*220,1080,60,'170,255,200',.05);
  bambooG(c,16,301,'28,70,44',.55,14,24);mist(c,760,160,.35,'90,140,110');bambooG(c,10,401,'10,30,18',.95,22,40);fireflies(c,60,5,'210,255,150')},
 willowCourt(c){skyG(c,[[0,'#151a2a'],[.55,'#2b3346'],[1,'#07080c']]);stars(c,160,3,.7);orb(c,960,330,250,'250,250,255','170,190,230',.95);
  ridge(c,0,760,140,3,'34,40,56',1,.0018);roofline(c,960,640,1500,320,'12,13,18',1,61);c.fillStyle='#0c0d12';c.fillRect(380,640,1160,440);for(const x of[520,860,1060,1400])pillar(c,x,640,1000,40,'#140e0c','#3a2a20');
  screens(c,560,700,280,240,'255,190,120');screens(c,1080,700,280,240,'255,190,120');willowStrands(c,-60,700,-40,40,640,T,3100,.9);c.fillStyle='#0b0c10';c.fillRect(0,1000,W,80)},
 templeIn(c){skyG(c,[[0,'#1c0e06'],[1,'#080403']]);screens(c,120,140,520,600,'120,64,30');screens(c,1280,140,520,600,'120,64,30');for(const x of[100,660,1260,1820])pillar(c,x,0,1080,70,'#1a0d06','#4a2a16');
  c.fillStyle='#2a1508';c.fillRect(0,880,W,200);c.fillStyle='rgba(255,170,90,.08)';for(let k=0;k<12;k++)c.fillRect(0,890+k*16,W,3);
  c.fillStyle='#120804';c.beginPath();c.ellipse(960,520,170,260,0,0,7);c.fill();glow(c,960,420,200,'255,170,80',.25)},
 market(c){skyG(c,[[0,'#090a1c'],[.5,'#1a1438'],[.72,'#3a1a40'],[1,'#05040c']]);stars(c,80,9,.5,500);
  for(let i=0;i<5;i++){const x=150+i*420;pagoda(c,x,700-(i%2)*40,260,3,'14,12,24',1,1,70+i)}
  water(c,780,'#1a1440','#04030a');const cols=['255,140,60','80,220,255','255,90,170','255,210,90','140,255,170'];
  for(let r=0;r<3;r++)lampRow(c,-40,1960,300+r*140,10+r*2,16+r*6,cols.slice(r).concat(cols),40+r,40);
  const R=rng(9);for(let i=0;i<40;i++){const x=R()*W,y=800+R()*260,col=cols[i%5];lampC(c,x,y,6+R()*8,col,.9);reflect(c,x,y+20,140,col,.35,14)}
  for(let i=0;i<4;i++){const x=200+i*480,y=900+(i%2)*60;c.fillStyle='#0b0a12';c.beginPath();c.moveTo(x-150,y);c.quadraticCurveTo(x,y+60,x+150,y);c.lineTo(x+120,y-10);c.lineTo(x-120,y-10);c.fill()}},
 brass(c){skyG(c,[[0,'#3a2a14'],[.5,'#8a6a34'],[.75,'#c89a50'],[1,'#2a1a08']]);for(let i=0;i<5;i++)lightCone(c,300+i*360,0,200+i*380,1080,90,'255,220,150',.06);
  for(let i=0;i<4;i++){gear(c,180+i*520,300+(i%2)*90,90+i*14,'rgba(70,46,18,.7)',14,i)}
  for(let i=0;i<6;i++){const x=i*380+60;c.fillStyle='rgb(60,40,18)';c.fillRect(x-90,560,180,520);roofline(c,x,560,380,200,'110,76,30',1,90+i);c.fillStyle='rgba(255,200,110,.5)';c.fillRect(x-30,660,60,90)}
  steam(c,500,700,8,5,'250,240,220',.25,1.2);steam(c,1500,680,8,6,'250,240,220',.25,1.2);c.fillStyle='#24160a';c.fillRect(0,930,W,150);for(let k=0;k<20;k++){c.fillStyle='rgba(200,150,70,.15)';c.fillRect(k*100,930,4,150)}},
 peaks(c,snowy=1){skyG(c,[[0,'#3a5a8a'],[.5,'#a8b8d0'],[.72,'#f0d8c8'],[1,'#e8e0d8']]);orb(c,1500,260,70,'255,250,240','255,210,170',.8,0);
  snowPeaks(c,760,5,'120,134,160','236,240,248',420,.6,1);mist(c,720,80,.5,'230,230,240');snowPeaks(c,900,15,'70,80,104','245,247,252',520,1,1.2);mist(c,880,90,.6,'240,240,248');
  c.fillStyle='#dfe4ec';c.beginPath();c.moveTo(0,1080);c.lineTo(0,960);c.quadraticCurveTo(960,900,1920,970);c.lineTo(1920,1080);c.fill();if(snowy)snow(c,160,7,.7)},
 under(c){skyG(c,[[0,'#120a24'],[.5,'#2a1650'],[.7,'#4a2a6a'],[1,'#06040e']]);orb(c,960,260,90,'255,240,190','255,200,90',.6,0);
  ridge(c,0,640,160,5,'30,18,52',1,.0018,1);mist(c,640,90,.5,'120,90,160');water(c,700,'#5a4a20','#100a14');
  c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(0,700,0,860);g.addColorStop(0,'rgba(255,210,90,.35)');g.addColorStop(1,'rgba(255,210,90,0)');c.fillStyle=g;c.fillRect(0,700,W,160);c.restore();lilies(c,820,1080,170,8)},
 village(c){skyG(c,[[0,'#5a9ad0'],[.55,'#b8d4e8'],[.7,'#f0e4c0'],[1,'#d8c08a']]);orb(c,1500,220,80,'255,255,240','255,230,160',.9,0);
  for(let k=0;k<5;k++)wash(c,200+k*380,160+(k%2)*50,180,40,.5,600+k,'255,255,255');ridge(c,0,620,120,3,'110,140,120',1,.0018);ridge(c,0,700,90,9,'90,120,70',1,.0025);
  c.fillStyle='#c8a860';c.fillRect(0,720,W,360);for(let k=0;k<40;k++){c.strokeStyle='rgba(120,100,40,.4)';c.lineWidth=2;c.beginPath();c.moveTo(0,740+k*9);c.lineTo(W,730+k*9.5);c.stroke()}
  houses(c,800,3,'90,64,44',null,6,1)},
 atelier(c){skyG(c,[[0,'#06120f'],[1,'#020605']]);for(let i=0;i<5;i++){const x=200+i*380;c.strokeStyle='rgba(60,40,24,1)';c.lineWidth=6;c.strokeRect(x-110,140,220,560);c.fillStyle=`rgba(${200-i*6},${180-i*6},${150},.85)`;c.fillRect(x-100,150,200,540);
   c.fillStyle='rgba(60,30,30,.5)';c.beginPath();c.ellipse(x,300,50,64,0,0,7);c.fill();c.fillStyle='rgba(20,10,10,.8)';for(const d of[-1,1]){c.beginPath();c.ellipse(x+d*20,296,10,5,0,0,7);c.fill()}c.fillStyle='rgba(170,30,40,.7)';c.beginPath();c.ellipse(x,330,10,4,0,0,7);c.fill()}
  for(const[x,y]of[[300,800],[1650,780],[960,820]])lampC(c,x,y,26,'120,255,190',1);c.fillStyle='#0a1410';c.fillRect(0,900,W,180)},
 lake(c){skyG(c,[[0,'#0a1a1c'],[.5,'#1c3a3a'],[.66,'#4a6a60'],[1,'#030808']]);orb(c,560,240,70,'230,255,240','120,200,180',.6);ridge(c,0,640,90,4,'18,34,34',1,.002);
  water(c,660,'#1c3a38','#020606');mist(c,680,120,.5,'120,160,150');reflect(c,560,660,300,'200,255,240',.4,60)},
 autumn(c){skyG(c,[[0,'#3a1a30'],[.5,'#c8603a'],[.75,'#f0a050'],[1,'#3a1808']]);orb(c,960,560,160,'255,240,200','255,150,60',.9,0);ridge(c,0,760,120,5,'90,40,30',1,.002);
  for(let i=0;i<7;i++)maple(c,100+i*300,1000,560+(i%3)*120,40+i,i%2?'220,70,30':'250,140,40');const R=rng(4);for(let i=0;i<120;i++){c.fillStyle=`rgba(${230},${80+R()*80|0},40,.8)`;c.beginPath();c.ellipse(R()*W,R()*H,6,3,R()*3,0,7);c.fill()}c.fillStyle='#2a1208';c.fillRect(0,1000,W,80)},
 snowTown(c){skyG(c,[[0,'#0a1426'],[.6,'#1c2c4a'],[1,'#0c1220']]);stars(c,120,5,.6,400);ridge(c,0,700,150,3,'36,50,78',1,.0018);houses(c,880,5,'24,30,46','255,180,90',7,1.1);
  c.fillStyle='#cdd6e6';for(let i=0;i<7;i++){const x=(i+.5)/7*W;c.beginPath();c.ellipse(x,800,150,22,0,0,7);c.fill()}c.fillStyle='#d8e0ee';c.fillRect(0,880,W,200);snow(c,300,9,.8)},
 storm(c){skyG(c,[[0,'#0e1420'],[.6,'#263248'],[1,'#06080c']]);for(let k=0;k<6;k++)wash(c,k*380,200+(k%2)*80,300,120,.6,800+k,'10,14,22');
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(200,220,255,.9)';c.lineWidth=4;let x=1300,y=0;c.beginPath();c.moveTo(x,y);const R=rng(3);while(y<700){x+=(R()-.5)*90;y+=40+R()*40;c.lineTo(x,y)}c.stroke();c.lineWidth=14;c.strokeStyle='rgba(150,180,255,.2)';c.stroke();c.restore();
  c.fillStyle='#05070a';c.fillRect(0,960,W,120)},
 palace(c){skyG(c,[[0,'#2a0806'],[1,'#120404']]);for(const x of[160,520,1400,1760])pillar(c,x,0,1080,90,'#6a0e0a','#c83a20');
  c.fillStyle='rgba(230,180,60,.9)';for(const x of[160,520,1400,1760]){c.fillRect(x-50,120,100,16);c.fillRect(x-50,900,100,16)}c.fillStyle='#3a0c06';c.fillRect(0,880,W,200);for(let k=0;k<10;k++){c.fillStyle='rgba(230,180,60,.25)';c.fillRect(0,890+k*18,W,2)}
  for(let i=0;i<9;i++){const x=200+i*190;glow(c,x,80,60,'255,200,120',.3);c.fillStyle='rgba(255,220,150,.9)';c.fillRect(x-10,60,20,40)}},
 court(c){skyG(c,[[0,'#04141a'],[1,'#010507']]);for(const x of[260,700,1220,1660])pillar(c,x,0,1080,80,'#06222a','#1a5a60');c.fillStyle='#03191e';c.fillRect(0,860,W,220);
  for(let i=0;i<10;i++)lampC(c,120+i*190,140+(i%2)*40,22,'120,255,220',.9);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(0,0,W,H)},
 lanternSky(c){skyG(c,[[0,'#050a1e'],[.6,'#14204a'],[1,'#1a1020']]);stars(c,200,11,.6);const R=rng(21);for(let i=0;i<90;i++){const z=R(),x=R()*W,y=R()*780;const s=4+z*z*30;lampC(c,x,y,s,'255,170,80',.6+z*.4,.7)}ridge(c,0,900,120,5,'10,10,20',1,.002)}
};

// ---------- Bilder ----------
const F2={
coldopen(c){look({lp:[960,300],rim:'255,120,100',mul:'255,220,210',ma:.12,glow:[960,300,700,'255,80,60',.25]});FRM._coldopen(c)},
dying(c){look({lp:[1500,200],rim:'170,200,255',mul:'190,210,255',ma:.38,glow:[1500,200,700,'160,190,255',.2],vig:'2,4,10'});skyG(c,[[0,'#0c1626'],[1,'#020406']]);orb(c,1500,200,120,'230,240,255','140,170,230',.8);ridge(c,0,760,140,8,'16,22,34',1,.002);
 graveyard(c,820);c.fillStyle='#04060a';c.fillRect(0,820,W,260);heroAt(c,1250,880,640,'stand',-1,{drawn:1,bloody:1},{blade:150,sF:-30,eF:-20});asnAt(c,620,900,560,'kneel',1,{split:0});maskHD(c,640,720,60,1,1,0,0);bsplat(c,620,860,12,40,9,1);bigText(c,'…兄?',700,300,80,'230,220,210',0,'Zhi','400');rainL(c,.8,'200,215,240')},
city(c){look({lp:[1480,300],rim:'255,190,140',mul:'215,225,255',ma:.18,glow:[1480,300,800,'255,170,110',.3],vig:'2,4,12'});LOC.xiangxi(c);
 heroAt(c,330,935,500,'walk',1);[1060,840,620].forEach((x,i)=>fig(c,a=>jiangshi(a,x,935,450,T,{ph:i*.9,noTal:i===1,eyes:i===1?1:0}),{lp:LP(),rimCol:LK.rim}));fig(c,a=>mao(a,1370,935,540,T,{ph:1}),{lp:LP(),rimCol:LK.rim});lampC(c,1470,560,22,'255,190,100');
 talisman(c,1180,280,60,130,.6,1,'敕令');villager(c,1760,960,300,{f:-1,hat:'douli',robe:['40,46,60','90,100,120']});mist(c,960,100,.35,'120,130,160');rainL(c,.5,'200,210,235')},
temple(c){look({lp:[1380,220],rim:'190,255,220',mul:'200,240,215',ma:.3,glow:[1380,220,800,'160,255,200',.25],vig:'1,6,3'});LOC.bamboo(c);
 c.fillStyle='#0a120d';c.fillRect(560,380,40,620);c.fillRect(1320,380,40,620);roofline(c,960,400,1100,240,'8,16,11',1,61);willowStrands(c,300,1600,-40,60,520,T,3100,.9);
 fig(c,a=>xiaoLing(a,960,980,640,T,{sleeves:1,open:1,eyes:.4}),{lp:LP(),rimA:.4,rimCol:LK.rim,shade:.3,tex:.12});heroAt(c,1600,1010,420,'stand',-1);fireflies(c,30,77,'210,255,150',600,1400,500,1000)},
seal(c){look({lp:[960,200],rim:'255,210,140',mul:'255,225,170',ma:.2,glow:[960,300,900,'255,190,90',.3],vig:'10,6,0'});LOC.brass(c);
 abbot(c,960,1000,620);[[380,1],[620,1],[1300,-1],[1540,-1]].forEach(([x,f],i)=>brassMonk(c,x,1010,380+(i%2)*30,{f,glow:1}));c.drawImage(SEAL2,1640,90,200,200);bigText(c,'„ER IST ZURÜCK.“',960,1030,50,'255,220,150',0,'NotoSC','700')},
ghostning(c){look({lp:[400,720],rim:'255,190,120',mul:'255,214,170',ma:.22,glow:[400,720,900,'255,160,80',.35]});LOC.templeIn(c);candle(c,400,760,1.3);candle(c,1500,780,1);
 fig(c,a=>{a.fillStyle='#3a2414';a.fillRect(560,880,560,40)},{lp:LP()});fig(c,a=>mao(a,820,1000,440,T,{ph:1}),{lp:LP(),rimCol:LK.rim,a:.95});ghost(c,1200,900,580,{tear:1,lantern:true})},
beams(c){look({lp:[960,900],rim:'255,160,60',mul:'255,200,150',ma:.2,glow:[960,1000,1100,'255,120,40',.5],vig:'14,4,0'});skyG(c,[[0,'#1a0804'],[.6,'#5a1a06'],[1,'#c84a10']]);
 for(let i=0;i<40;i++){const R=rng(i);wash(c,R()*W,700+R()*400,80+R()*120,140+R()*160,.35,900+i,i%2?'255,140,40':'255,200,80')}temple(c,960,1300,1.6,1);c.fillStyle='#120604';c.fillRect(0,540,W,40);
 yan(c,560,560,420,{pose:'attack',f:1});heroAt(c,1360,560,420,'guard',-1);embers(c,90,3,T,'255,170,60',1)},
truce(c){look({lp:[960,760],rim:'255,190,120',mul:'255,214,170',ma:.2,glow:[960,780,800,'255,170,90',.4]});LOC.templeIn(c);candle(c,960,780,1.4);
 fig(c,a=>{a.fillStyle='#3a2010';a.fillRect(700,830,520,30);a.fillStyle='#5a3418';[820,1100].forEach(x=>{a.beginPath();a.ellipse(x,800,30,36,0,0,7);a.fill()})},{lp:LP()});
 yan(c,640,980,520,{pose:'stand',f:1});heroAt(c,1300,980,520,'stand',-1,{drawn:0});villager(c,1640,990,320,{f:-1,robe:['60,40,30','140,100,70'],smile:1,hair:'bun'});bigText(c,'干杯',960,200,90,'255,220,170')},
moonfull(c){look({lp:[960,330],rim:'210,225,255',mul:'215,225,255',ma:.22,glow:[960,330,900,'200,215,255',.3],vig:'2,3,8'});LOC.willowCourt(c);
 ghost(c,640,980,440,{});heroAt(c,1260,1000,440,'stand',-1);bigText(c,'„HIER IST IMMER VOLLMOND.“',960,1040,44,'225,230,245',0,'NotoSC','700')},
market(c){look({lp:[960,300],rim:'120,230,255',mul:'230,215,255',ma:.12,glow:[960,600,1200,'255,120,180',.2],vig:'4,2,10'});LOC.market(c);
 [[260,'255,140,60'],[520,'80,220,255'],[1500,'255,90,170'],[1720,'255,210,90']].forEach(([x,col],i)=>lampGhost(c,x,960,300+i*20,col,i));whiteSnake(c,1260,980,420,{f:-1});heroAt(c,900,1000,460,'walk',1);ning(c,620,1000,300,{f:1})},
chains(c){look({lp:[1300,200],rim:'120,230,255',mul:'220,220,255',ma:.12,glow:[600,500,900,'80,220,255',.25],vig:'2,2,10'});LOC.market(c);FRM._chainsFig(c)},
armopen(c){look({lp:[960,560],rim:'255,190,120',mul:'255,220,180',ma:.15,glow:[960,560,800,'255,150,70',.35]});FRM._armopen(c)},
whisper(c){look({lp:[1500,200],rim:'160,190,255',mul:'190,205,255',ma:.35,glow:[1500,200,900,'120,150,255',.25],vig:'0,2,10'});skyG(c,[[0,'#0a1430'],[1,'#02040c']]);snow(c,60,3,.3);shenFace(c,960,600,380,T,{});bigText(c,'„YE…“',1500,300,90,'220,230,255',0,'Zhi','400')},
hack(c){look({lp:[700,500],rim:'120,255,220',mul:'255,225,170',ma:.15,glow:[700,560,700,'90,255,200',.4],vig:'8,4,0'});LOC.brass(c);c.fillStyle='rgba(40,24,8,.6)';c.fillRect(0,0,W,H);
 c.fillStyle='#6a4a1a';c.fillRect(1100,240,540,640);for(let k=0;k<6;k++){c.strokeStyle='rgba(255,210,120,.55)';c.lineWidth=5;c.beginPath();c.arc(1370,560,60+k*40,k,k+4);c.stroke()}gear(c,1370,560,70,'rgb(150,110,40)',16,.3);
 ning(c,640,1000,620,{pose:'reach',f:1});fireflies(c,40,9,'90,255,200',820,1300,380,720);bigText(c,'狐火',1600,150,80,'120,255,220')},
archive(c){look({lp:[960,780],rim:'140,255,200',mul:'200,240,220',ma:.25,glow:[960,800,900,'100,255,180',.3],vig:'0,6,4'});LOC.atelier(c);malerin(c,1180,1010,520,{f:-1});fig(c,a=>huJiuwei(a,640,1010,360,T,{fan:.5,f:1}),{lp:LP(),rimCol:LK.rim})},
mirror(c){look({lp:[1300,300],rim:'150,230,230',mul:'200,230,235',ma:.3,glow:[1300,500,700,'150,230,230',.25],vig:'0,4,6'});FRM._mirror(c)},
bai(c){look({lp:[1400,600],rim:'255,170,200',mul:'240,215,240',ma:.15,glow:[1400,700,1000,'255,150,180',.35],vig:'6,2,8'});skyG(c,[[0,'#1c1a40'],[.5,'#8a5a9a'],[.72,'#f0a0a0'],[1,'#2a1428']]);orb(c,1400,700,90,'255,245,230','255,170,160',.9,0);
 houses(c,1000,7,'30,20,40',null,8,1.2);roofline(c,960,830,1700,160,'20,14,28',1,9);bai(c,960,820,520,'guard',1)},
soulgive(c){look({lp:[1150,500],rim:'200,225,255',mul:'210,225,255',ma:.3,glow:[1150,600,700,'220,235,255',.35],vig:'2,4,10'});LOC.snowTown(c);heroAt(c,820,1000,520,'kneel',1);ghost(c,1150,940,560,{fade:.6,lantern:false,tear:1});
 c.save();c.globalCompositeOperation='lighter';for(let k=0;k<40;k++){const R=rng(70+k);c.fillStyle='rgba(200,225,255,.5)';c.beginPath();c.arc(1100+(R()-.5)*300,600+(R()-.5)*400,2+R()*5,0,7);c.fill()}c.restore()},
past(c){look({lp:[1500,220],rim:'255,230,180',mul:'255,240,215',ma:.1,glow:[1500,220,1100,'255,230,160',.35],vig:'40,24,8',va:.35});LOC.village(c);
 const cols=['255,90,70','255,190,70','90,200,255','255,120,180'];lampRow(c,300,1600,420,9,26,cols,3,30);
 c.fillStyle='rgb(110,74,44)';c.fillRect(260,560,560,300);roofline(c,540,560,700,220,'80,50,30',1,4);c.fillStyle='rgb(230,200,140)';c.fillRect(320,620,440,200);for(let i=0;i<5;i++)lampC(c,360+i*90,700,22,cols[i%4]);
 kid(c,1000,1000,300,{col:'#3a5a7a'});fig(c,a=>robeFig(a,1220,1000,300,{robe:['170,80,90','250,170,170'],trim:'250,230,200',sash:'200,40,50',skin:'240,214,190',hair:'buns2',blush:1,smile:1,eyeOpen:.7,f:-1}),{lp:LP(),rimCol:LK.rim});
 fig(c,a=>mao(a,700,1000,500,T,{ph:1}),{lp:LP(),rimCol:LK.rim});villager(c,1600,1000,360,{f:-1,robe:['70,90,60','150,170,110'],hat:'douli'});villager(c,1780,1010,300,{f:-1,robe:['120,60,40','200,120,80'],hair:'bun',smile:1})},
gate(c){look({lp:[960,400],rim:'255,140,130',mul:'235,235,250',ma:.1,glow:[960,400,800,'255,80,70',.3],vig:'10,10,20',va:.4});LOC.peaks(c);
 // Riss im Himmel: gezackter Spalt, glühend, mit roten Nähten
 {const pts=[];const R=rng(12);for(let i=0;i<=16;i++){pts.push([960+(R()-.5)*70*(1-Math.abs(i-8)/9),90+i*36])}
  c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(960,380,10,960,380,380);g.addColorStop(0,'rgba(255,80,60,.55)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(560,0,800,800);c.restore();
  c.fillStyle='rgba(20,4,10,.95)';c.beginPath();pts.forEach(([x,y],i)=>{const w=26*Math.sin(i/16*Math.PI);i?c.lineTo(x-w,y):c.moveTo(x,y)});for(let i=pts.length-1;i>=0;i--){const[x,y]=pts[i],w=26*Math.sin(i/16*Math.PI);c.lineTo(x+w,y)}c.fill();
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(255,120,90,.9)';c.lineWidth=3;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.restore();
  for(let i=2;i<15;i+=1){const[x,y]=pts[i],w=26*Math.sin(i/16*Math.PI)+14;c.strokeStyle='rgba(200,16,28,.95)';c.lineWidth=5;c.beginPath();c.moveTo(x-w,y-6);c.lineTo(x+w,y+6);c.stroke()}}
 PEAKS.forEach(([x,y],i)=>jian(c,x,y+260,0,170,{glow:.6,tassel:true}))},
forge(c){look({lp:[960,760],rim:'255,170,90',mul:'255,210,170',ma:.15,glow:[960,780,900,'255,130,40',.45],vig:'12,4,0'});FRM._forge(c)},
break(c){look({lp:[1300,100],rim:'200,220,255',mul:'200,215,240',ma:.3,glow:[1300,300,900,'170,200,255',.25],vig:'2,4,8'});LOC.storm(c);heroAt(c,960,1000,620,'scream',1,{glow:1});rainL(c,1.3,'200,215,240');bigText(c,'ア゙ア゙ア゙ッ',960,170,120,'230,236,250')},
forgive(c){look({lp:[960,620],rim:'255,200,180',mul:'255,226,220',ma:.12,glow:[960,640,1000,'255,170,150',.35],vig:'20,8,10',va:.4});skyG(c,[[0,'#3a3a6a'],[.5,'#c88a9a'],[.66,'#ffd0a8'],[1,'#3a2a3a']]);orb(c,960,640,110,'255,250,230','255,190,160',.9,0);
 ridge(c,0,680,90,3,'70,60,90',1,.002);water(c,700,'#8a6a80','#1a1424');reflect(c,960,700,330,'255,210,170',.6,80);heroAt(c,880,1000,600,'kneel',1);ghost(c,1080,960,580,{tear:1,lantern:false})},
confess(c){look({lp:[960,760],rim:'255,190,120',mul:'255,214,170',ma:.22,glow:[960,780,800,'255,160,80',.4]});LOC.templeIn(c);candle(c,960,760,1.2);for(let k=0;k<5;k++){fig(c,a=>{a.fillStyle='#4a2c14';a.beginPath();a.ellipse(300+k*60,880,26,34,0,0,7);a.fill()},{lp:LP()})}
 yan(c,960,1040,640,{pose:'kneel'});bigText(c,'„ICH HABE IHN GEMACHT.“',960,180,56,'255,225,190',0,'NotoSC','700')},
spy(c){look({lp:[560,240],rim:'170,255,230',mul:'200,235,230',ma:.25,glow:[560,240,900,'150,255,220',.25],vig:'0,6,6'});LOC.lake(c);mother(c,1300,1120,760,{eyesGlow:1});ning(c,520,1040,420,{f:1});
 c.fillStyle='rgba(240,236,220,1)';c.beginPath();c.moveTo(700,700);c.lineTo(760,680);c.lineTo(740,720);c.lineTo(780,740);c.lineTo(720,736);c.fill()},
burn(c){look({lp:[960,700],rim:'255,170,70',mul:'255,205,160',ma:.15,glow:[960,800,1200,'255,120,40',.5],vig:'14,4,0'});skyG(c,[[0,'#1a0804'],[.6,'#6a2008'],[1,'#d0581a']]);temple(c,960,GY+80,1,1);
 for(let i=0;i<30;i++){const R=rng(50+i);wash(c,300+R()*1300,500+R()*400,60+R()*80,120+R()*120,.45,950+i,i%2?'255,150,40':'255,210,90')}[[400,1],[700,-1],[1250,1],[1550,-1]].forEach(([x,f])=>asnAt(c,x,GY+60,340,'attack',f));embers(c,120,5,T,'255,180,70',1)},
bigtal(c){look({lp:[960,430],rim:'120,255,240',mul:'210,240,255',ma:.18,glow:[960,430,1000,'90,255,230',.45],vig:'0,6,10'});skyG(c,[[0,'#04101c'],[1,'#020608']]);stars(c,140,4,.6);ridge(c,0,920,120,4,'8,20,26',1,.0018);
 c.save();c.translate(960,430);c.globalCompositeOperation='lighter';c.strokeStyle='rgba(120,255,230,.9)';c.lineWidth=10;c.strokeRect(-260,-380,520,760);c.font='900 170px NotoSC';c.textAlign='center';c.fillStyle='rgba(140,255,235,.95)';c.fillText('敕',0,-170);c.fillText('令',0,20);c.fillText('破',0,210);c.restore();
 fireflies(c,120,8,'110,255,230',200,1700,0,900);ning(c,960,1060,360,{f:1})},
eye(c){look({lp:[700,300],rim:'200,215,240',mul:'205,215,235',ma:.3,glow:[700,300,800,'180,200,240',.2],vig:'2,4,8'});LOC.storm(c);c.fillStyle='rgba(0,0,0,.4)';c.fillRect(0,0,W,H);yan(c,700,1100,900,{pose:'scream',patch:1});bloodBurst(c,760,300,220,15);rainL(c,1,'200,215,240');bigText(c,'ぐあっ',1400,300,140,'235,240,250')},
sister(c){look({lp:[960,300],rim:'150,230,230',mul:'200,230,235',ma:.3,vig:'0,4,6'});FRM._sister(c)},
tree(c){look({lp:[560,240],rim:'170,255,230',mul:'205,235,230',ma:.22,glow:[560,240,1000,'150,255,220',.25],vig:'0,6,6'});LOC.lake(c);treeFort(c,1100,900,.9);for(let i=0;i<4;i++){c.fillStyle='#071010';c.beginPath();c.moveTo(150+i*90,1000);c.quadraticCurveTo(200+i*90,980,260+i*90,1000);c.fill()}
 villager(c,300,1000,240,{hat:'douli',robe:['30,50,50','70,100,100']});villager(c,420,1000,220,{hat:'douli',robe:['30,50,50','70,100,100']})},
climb(c){look({lp:[560,240],rim:'170,255,230',mul:'205,235,230',ma:.22,vig:'0,6,6'});LOC.lake(c);treeFort(c,1500,1600,1.8);heroAt(c,800,700,420,'leap',1,{drawn:1});[[500,500,1],[1100,420,-1],[900,980,1]].forEach(([x,y,f])=>asnAt(c,x,y,300,'leap',f))},
duel(c){look({lp:[960,520],rim:'255,200,120',mul:'255,225,190',ma:.12,glow:[960,520,1100,'255,160,70',.4],vig:'20,8,0',va:.45});skyG(c,[[0,'#2a1a40'],[.45,'#c0603a'],[.6,'#ffb060'],[1,'#2a1208']]);orb(c,960,560,170,'255,250,220','255,170,80',1,0);
 ridge(c,0,760,130,6,'70,30,30',1,.002);brush(c,SP([[-100,820],[700,760],[1400,800],[2100,740]],6),{w:70,col:'30,14,10',a:1,dry:.3,seed:7});willowStrands(c,1400,2000,-40,20,500,T,3300,.9);heroAt(c,700,790,520,'slash',1,{drawn:1});bai(c,1240,790,520,'attack',-1);bloodArc(c,SP([[900,500],[960,420],[1040,480]],4),1,20,3)},
reveal(c){look({lp:[960,200],rim:'220,170,255',mul:'225,210,245',ma:.25,glow:[960,300,900,'180,120,255',.3],vig:'4,0,10'});skyG(c,[[0,'#140a24'],[1,'#030208']]);bai(c,960,1200,1100,'stand',-1);bigText(c,'„SIE IST UNSERE MUTTER.“',960,980,58,'235,225,250',0,'NotoSC','700')},
mother(c){look({lp:[960,200],rim:'190,255,210',mul:'210,235,225',ma:.2,glow:[960,300,1100,'140,255,190',.3],vig:'0,6,4'});LOC.lake(c);LOC.storm&&0;mother(c,960,1200,1000,{eyesGlow:1});heroAt(c,300,1060,300,'stand',1);rainL(c,.8,'200,230,220')},
gatecut(c){F2.gate(c);heroAt(c,960,1000,520,'slash',1,{drawn:1});const circ=[];for(let i=0;i<=30;i++){const a=-.4+i/30*1.6;circ.push([960+Math.cos(a)*600,500+Math.sin(a)*300])}brush(c,circ,{w:40,col:'255,250,245',a:.95,dry:.4,seed:3})},
mooneye(c){look({lp:[960,500],rim:'255,210,110',mul:'230,215,250',ma:.15,glow:[960,500,1000,'255,200,80',.4],vig:'4,0,10'});skyG(c,[[0,'#0e0620'],[.6,'#3a1a5a'],[1,'#06030c']]);stars(c,160,6,.6);
 c.fillStyle='#120420';c.beginPath();c.ellipse(960,500,300,110,0,0,7);c.fill();glow(c,960,500,240,'255,200,60',.6);c.fillStyle='rgb(255,200,70)';c.beginPath();c.ellipse(960,500,100,100,0,0,7);c.fill();c.fillStyle='#000';c.beginPath();c.ellipse(960,500,18,90,0,0,7);c.fill();
 for(let k=-6;k<=6;k++){c.strokeStyle='rgba(200,20,40,.9)';c.lineWidth=5;c.beginPath();c.moveTo(960+k*45,380);c.lineTo(960+k*45+10,620);c.stroke()}snowPeaks(c,1000,25,'30,20,50','90,80,120',380,1,1)},
ferry(c){look({lp:[960,260],rim:'255,220,140',mul:'230,215,250',ma:.12,glow:[960,700,1100,'255,200,90',.3],vig:'4,0,10'});LOC.under(c);
 c.fillStyle='#120c10';c.beginPath();c.moveTo(560,880);c.lineTo(1360,880);c.lineTo(1250,950);c.lineTo(680,950);c.fill();heroAt(c,820,885,380,'stand',1);ferryman(c,1180,885,420,{f:-1});lampC(c,950,650,26,'255,220,140')},
hungry(c){look({lp:[960,300],rim:'150,255,190',mul:'210,240,220',ma:.2,glow:[960,500,1100,'120,255,170',.3],vig:'0,6,4'});skyG(c,[[0,'#061a12'],[1,'#020604']]);for(let i=0;i<6;i++){const x=160+i*330;pagoda(c,x,800,300,3,'8,24,16',1,1,30+i)}
 lampRow(c,-40,1960,260,12,18,['120,255,170','200,255,140'],5,40);for(let k=0;k<9;k++)hungryGhost(c,120+k*215,1010,320+hash(k)*160,k);heroAt(c,960,1060,420,'walk',1);lampGhost(c,1500,1000,340,'120,255,170',3)},
judge(c){look({lp:[960,200],rim:'120,255,220',mul:'205,240,235',ma:.2,glow:[960,400,1000,'120,255,220',.25],vig:'0,6,6'});LOC.court(c);judgePan(c,960,780,400);bigText(c,'判',1650,250,220,'230,180,70');heroAt(c,960,1060,300,'kneel',1);mengPo(c,1550,1060,300,{f:-1})},
widow(c){look({lp:[960,260],rim:'255,210,140',mul:'230,215,250',ma:.12,glow:[960,700,1000,'255,200,90',.3],vig:'4,0,10'});LOC.under(c);
 c.fillStyle='#1a0e14';c.beginPath();c.moveTo(200,820);c.quadraticCurveTo(960,620,1720,820);c.lineTo(1720,850);c.quadraticCurveTo(960,660,200,850);c.fill();for(let k=0;k<14;k++){const x=260+k*105,y=820-Math.sin((k+.5)/14*Math.PI)*190;c.fillRect(x,y-60,8,60);lampC(c,x+4,y-70,9,'255,200,120',.9)}
 yan(c,780,860,460,{pose:'kneel'});ghost(c,1150,840,460,{lantern:true})},
paper(c){look({lp:[1500,260],rim:'255,235,210',mul:'245,240,250',ma:.08,vig:'20,24,36',va:.35});LOC.peaks(c);for(let k=0;k<9;k++){const x=180+k*200,y=980-(k%3)*30,s=120+hash(k)*60;c.fillStyle='rgba(250,240,210,.95)';c.beginPath();c.moveTo(x-s*.5,y);c.lineTo(x-s*.2,y-s*.6);c.lineTo(x-s*.3,y-s);c.lineTo(x,y-s*.7);c.lineTo(x+s*.3,y-s);c.lineTo(x+s*.2,y-s*.6);c.lineTo(x+s*.6,y);c.quadraticCurveTo(x+s*.9,y-s*.6,x+s,y-s*.9);c.fill();c.fillStyle='rgba(200,30,30,.9)';c.font=`900 ${s*.25}px NotoSC`;c.textAlign='center';c.fillText('狐',x,y-s*.3)}ning(c,960,1060,420,{f:1})},
qian(c){look({lp:[960,100],rim:'255,210,140',mul:'255,225,190',ma:.1,glow:[960,300,1000,'255,190,90',.35],vig:'20,4,0',va:.45});LOC.palace(c);emperor(c,1200,900,560);malerin(c,700,1000,560,{f:1});
 fig(c,a=>{a.fillStyle='rgb(220,200,170)';a.fillRect(860,560,160,220);a.strokeStyle='#3a2010';a.lineWidth=6;a.strokeRect(860,560,160,220);a.fillStyle='rgba(60,30,20,.6)';a.beginPath();a.ellipse(940,640,40,50,0,0,7);a.fill()},{lp:LP()})},
soup(c){look({lp:[1200,600],rim:'255,210,150',mul:'230,215,245',ma:.12,glow:[1200,640,900,'255,180,100',.4],vig:'4,0,10'});LOC.under(c);
 c.fillStyle='#1c1018';c.fillRect(1000,520,600,400);roofline(c,1300,520,760,240,'24,14,22',1,5);lampC(c,1050,600,22,'255,200,120');lampC(c,1550,600,22,'255,200,120');mengPo(c,1360,960,460,{f:-1});ghost(c,860,960,560,{lantern:false})},
demon(c){look({lp:[960,500],rim:'120,255,140',mul:'210,240,215',ma:.2,glow:[960,520,900,'80,255,120',.35],vig:'0,6,0'});skyG(c,[[0,'#020a04'],[1,'#000000']]);for(let k=0;k<20;k++){const R=rng(k);brush(c,SP([[960,600],[960+(R()-.5)*1600,600+(R()-.5)*900]],4),{w:30+R()*40,col:'4,14,6',a:.9,dry:.4,seed:600+k,tout:.9})}
 bai(c,960,1100,700,'scream',1,{rimCol:'120,255,140'});speedR(c,960,500,300,50,9,.5)},
bridge(c){look({lp:[960,260],rim:'255,200,150',mul:'230,210,245',ma:.12,glow:[960,700,1100,'255,160,120',.3],vig:'6,0,10'});LOC.under(c);
 c.fillStyle='#1a0e14';c.beginPath();c.moveTo(100,860);c.quadraticCurveTo(960,560,1820,860);c.lineTo(1820,890);c.quadraticCurveTo(960,600,100,890);c.fill();
 heroAt(c,760,700,300,'leap',1,{drawn:1});ghost(c,1060,690,300,{lantern:true});for(let k=0;k<12;k++){c.save();c.globalAlpha=.5;hungryGhost(c,1250+k*55,800-k*12,200,k+40);c.restore()}},
eye2(c){look({lp:[1500,260],rim:'255,220,200',mul:'240,240,250',ma:.08,vig:'20,24,36',va:.35});LOC.peaks(c,0);PEAKS.forEach(([x,y],i)=>{if(i!==1)jian(c,x,y+300,0,120,{glow:.4,tassel:true})});
 c.strokeStyle='rgba(200,20,30,.9)';c.lineWidth=6;for(let k=0;k<5;k++){c.beginPath();c.moveTo(PEAKS[1][0],PEAKS[1][1]+300);c.lineTo(PEAKS[1][0]+(k-2)*40,PEAKS[1][1]+200-k*10);c.stroke()}heroAt(c,960,1060,300,'stand',1)},
moonfall(c){look({lp:[960,300],rim:'255,210,150',mul:'250,225,195',ma:.15,glow:[960,300,1100,'255,190,110',.35],vig:'14,6,0'});skyG(c,[[0,'#2a1a20'],[.5,'#8a5a3a'],[1,'#1a0e08']]);orb(c,960,300,160,'255,240,210','240,160,80',.9);
 ridge(c,0,760,160,9,'30,40,16',1,.002);c.fillStyle='#0c1006';c.fillRect(0,900,W,180);for(let k=0;k<12;k++)hungryGhost(c,100+k*160,980,200+hash(k)*80,k+70);fig(c,a=>{a.fillStyle='rgba(120,170,60,.8)';for(let k=0;k<5;k++){a.beginPath();a.ellipse(300+k*330,950,30,14,0,0,7);a.fill();a.fillRect(298+k*330,880,4,70)}},{lp:LP()})},
banner(c){look({lp:[1500,400],rim:'255,210,150',mul:'250,235,220',ma:.08,glow:[1500,400,1100,'255,180,100',.4],vig:'20,10,6',va:.4});skyG(c,[[0,'#3a4a7a'],[.5,'#d89a7a'],[.66,'#ffd8a0'],[1,'#4a3a40']]);orb(c,1500,420,110,'255,250,230','255,190,120',.9,0);
 snowPeaks(c,880,35,'80,70,90','240,236,240',420,1,1.1);c.fillStyle='#2a2028';c.fillRect(0,980,W,100);for(let k=0;k<7;k++)asnAt(c,300+k*220,1000,340,'stand',1,{noMask:k===3});c.fillStyle='rgba(20,10,10,.95)';c.fillRect(940,160,90,520);bigText(c,'百',985,400,90,'255,230,200')},
girl(c){look({lp:[1080,780],rim:'255,200,140',mul:'215,225,250',ma:.2,glow:[1080,780,800,'255,180,100',.4],vig:'2,4,12'});LOC.snowTown(c);lingAlive(c,960,1000,300,{child:1});lampC(c,1080,780,30,'255,190,100');villager(c,1500,1000,380,{f:-1,robe:['40,50,70','90,100,130'],hat:'douli'})},
lastwine(c){look({lp:[960,560],rim:'255,190,110',mul:'255,220,190',ma:.12,glow:[960,560,1200,'255,140,60',.45],vig:'20,6,0'});LOC.autumn(c);avatar(c,1400,1000,900);yan(c,700,1060,560,{pose:'guard',patch:1});
 fig(c,a=>{a.fillStyle='#5a3418';a.beginPath();a.ellipse(560,1030,24,30,0,0,7);a.fill()},{lp:LP()})},
factory(c){look({lp:[960,300],rim:'255,210,140',mul:'255,228,180',ma:.12,glow:[960,600,1100,'255,180,90',.35],vig:'12,6,0'});LOC.brass(c);for(let k=0;k<6;k++){const x=260+k*280;c.fillStyle='rgb(120,84,30)';c.beginPath();c.ellipse(x,820,110,160,0,0,7);c.fill();c.fillStyle='rgba(255,210,120,.4)';c.fillRect(x-80,700,160,10)}
 c.save();c.globalCompositeOperation='lighter';brush(c,SP([[100,900],[600,400],[1100,700],[1700,200]],8),{w:120,col:'140,200,255',a:.55,dry:.4,seed:5});c.restore();brush(c,SP([[100,900],[600,400],[1100,700],[1700,200]],8),{w:60,col:'10,10,20',a:.9,dry:.3,seed:6});
 abbot(c,1600,1020,420,{f:-1});heroAt(c,400,1020,400,'attack',1)},
sun(c){look({lp:[1500,220],rim:'255,240,200',mul:'255,245,225',ma:.06,glow:[1500,220,1200,'255,240,180',.35],vig:'40,30,10',va:.3});LOC.village(c);
 kid(c,700,1000,300,{col:'#3a5a7a'});fig(c,a=>robeFig(a,960,1000,300,{robe:['170,80,90','250,170,170'],trim:'250,230,200',sash:'200,40,50',skin:'240,214,190',hair:'buns2',blush:1,smile:1,eyeOpen:.7}),{lp:LP(),rimCol:LK.rim});kid(c,1220,1000,300,{col:'#ddd',white:1});
 villager(c,300,1000,420,{robe:['70,90,60','150,170,110'],hat:'douli'});villager(c,1600,1000,400,{f:-1,robe:['120,60,40','200,120,80'],hair:'bun',smile:1})},
brother(c){look({lp:[1300,200],rim:'190,210,255',mul:'200,215,245',ma:.3,glow:[1300,200,900,'160,190,255',.25],vig:'2,4,10'});LOC.storm(c);heroAt(c,800,1000,520,'attack',1,{drawn:1});bai(c,1150,1000,520,'fall',-1,{rimCol:'190,210,255'});bloodBurst(c,1050,560,260,21);rainL(c,1,'200,215,240')},
brush(c){look({lp:[960,400],rim:'255,220,200',mul:'250,235,240',ma:.08,glow:[960,400,1100,'255,200,170',.35],vig:'20,16,30',va:.35});skyG(c,[[0,'#6a7ab0'],[.5,'#e8b8c0'],[.7,'#ffe0c0'],[1,'#a89aa8']]);
 snowPeaks(c,920,45,'130,120,150','250,246,250',420,1,1.1);c.save();c.globalCompositeOperation='multiply';brush(c,SP([[200,700],[700,200],[1300,260],[1700,600]],8),{w:90,col:'20,10,30',a:.85,dry:.5,seed:9});c.restore();malerin(c,960,1060,420,{f:1})},
lantern2(c){look({lp:[900,820],rim:'255,200,140',mul:'220,225,250',ma:.15,glow:[900,820,900,'255,170,90',.4],vig:'2,4,14'});LOC.lanternSky(c);lingAlive(c,800,1040,340,{});lampC(c,900,820,40,'255,190,90');heroAt(c,1300,1060,420,'stand',-1)},
end(c){look({lp:[960,380],rim:'255,255,250',mul:'250,248,245',ma:.04,vig:'40,40,46',va:.25});skyG(c,[[0,'#c8d4e6'],[.6,'#f2eee8'],[1,'#e8e2da']]);orb(c,960,380,240,'255,255,255','240,240,250',1,0);snowPeaks(c,880,55,'150,160,180','252,252,255',360,1,1);
 c.fillStyle='#1a1614';c.beginPath();c.moveTo(1400,860);c.quadraticCurveTo(1460,820,1520,860);c.fill();douli(c,1460,850,70,1,1,.1);mengPo(c,600,940,260,{f:1})}
};
// alte Figuren-Bilder für Wiederverwendung sichern, dann ersetzen
FRM._coldopen=FRM.coldopen;FRM._armopen=FRM.armopen;FRM._mirror=FRM.mirror;FRM._forge=FRM.forge;FRM._sister=FRM.sister;
FRM._chainsFig=function(c){asnAt(c,600,950,500,'attack',1);for(let k=0;k<2;k++){c.strokeStyle='rgba(200,220,230,.9)';c.lineWidth=5;c.setLineDash([10,6]);c.beginPath();c.moveTo(700,600);c.quadraticCurveTo(1000+k*80,240+k*120,1350,520+k*60);c.stroke();c.setLineDash([])}heroAt(c,1400,980,480,'guard',-1);sparks(c,1350,520,30,.1,3,900)};
Object.assign(FRM,F2);
const PEAKS2=[[220,560],[420,470],[620,520],[820,430],[960,380],[1100,430],[1300,520],[1500,470],[1700,560]];if(typeof PEAKS==='undefined')window.PEAKS=PEAKS2;
// Look für alle übrigen Bilder neutral-warm
const _drawSB2=drawScene;drawScene=function(c,t){look({});_drawSB2(c,t)};
window.postFX=function(c,t){c.save();c.setTransform(1,0,0,1,0,0);const s=SMALL.getContext('2d');s.globalCompositeOperation='source-over';s.filter='none';s.drawImage(c.canvas,0,0,480,270);s.globalCompositeOperation='multiply';s.drawImage(SMALL,0,0);s.globalCompositeOperation='source-over';
 c.globalCompositeOperation='lighter';c.globalAlpha=.32;c.filter='blur(12px)';c.drawImage(SMALL,0,0,W,H);c.globalAlpha=.2;c.filter='blur(36px)';c.drawImage(SMALL,0,0,W,H);c.filter='none';
 c.globalCompositeOperation='overlay';c.globalAlpha=.08;c.drawImage(PAPER,0,0,W,H);c.globalAlpha=.12;c.drawImage(GRAINS[0],0,0,W,H);c.globalAlpha=1;
 c.globalCompositeOperation='multiply';c.globalAlpha=LK.ma;c.fillStyle=`rgb(${LK.mul})`;c.fillRect(0,0,W,H);c.globalAlpha=1;
 if(LK.glow){const[x,y,r,col,a]=LK.glow;c.globalCompositeOperation='screen';const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(0,0,W,H)}
 c.globalCompositeOperation='source-over';const vg=c.createRadialGradient(W/2,H/2,520,W/2,H/2,1150);vg.addColorStop(0,`rgba(${LK.vig},0)`);vg.addColorStop(1,`rgba(${LK.vig},${LK.va})`);c.fillStyle=vg;c.fillRect(0,0,W,H);c.restore()};
