// ===== 九剑 NEUN KLINGEN · Figuren nach LORE.md (Stil „Blut & Tusche“) =====
let T=0;
const GOLD='205,165,80',BRASS='176,132,60',SKIN='214,196,172',PAPERY='222,196,120';
function gradFill(c,x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([o,col])=>g.addColorStop(o,col));return g}
function glow(c,x,y,r,col,a){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
function strands(c,pts0,n,spread,w,col,a,seed,t,amp=1){for(let k=0;k<n;k++){const pts=pts0.map(([x,y],i)=>{const v=i/(pts0.length-1);return[x+(k-n/2)*spread*(.4+v)+Math.sin(t*3+v*4+k*.7)*amp*v*spread*3,y+Math.cos(t*2.3+k)*v*spread*.6]});
 brush(c,SP(pts,5),{w:w*(.6+hash(k+seed)*.8),col,a:a*(.55+hash(k*3+seed)*.45),dry:.55,seed:seed+k,tin:.05,tout:.85,nb:4})}}
// Talismanzettel (gelb, Zinnober-Schrift)
function talisman(c,x,y,w,h,rot,A=1,txt='敕令',burn=0){c.save();c.translate(x,y);c.rotate(rot);
 const g=c.createLinearGradient(-w/2,-h/2,w/2,h/2);g.addColorStop(0,`rgba(232,206,130,${A})`);g.addColorStop(1,`rgba(170,140,70,${A})`);c.fillStyle=g;
 c.beginPath();c.moveTo(-w/2,-h/2);c.lineTo(w/2,-h/2);for(let k=0;k<=6;k++)c.lineTo(w/2-k*w/6,h/2+(k%2?-w*.06:0)*(1+burn*3));c.closePath();c.fill();
 c.strokeStyle=`rgba(120,90,40,${.5*A})`;c.lineWidth=Math.max(.6,w*.02);c.strokeRect(-w*.42,-h*.45,w*.84,h*.9);
 c.fillStyle=`rgba(170,16,20,${.95*A})`;if(w>26){c.font=`900 ${w*.55}px NotoSC`;c.textAlign='center';c.textBaseline='middle';[...txt].forEach((ch,i)=>c.fillText(ch,0,-h*.28+i*w*.6))}
 else{for(let k=0;k<4;k++)c.fillRect(-w*.25,-h*.35+k*h*.18,w*.5,Math.max(1,h*.05))}
 if(burn>0){c.globalCompositeOperation='lighter';const gb=c.createLinearGradient(0,h/2,0,h/2-h*burn);gb.addColorStop(0,`rgba(255,120,40,${A})`);gb.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gb;c.fillRect(-w/2,h/2-h*burn,w,h*burn)}
 c.restore()}
// Bambushut (Douli) mit Flechtwerk und Randlicht
function douli(c,x,y,r,f,A=1,tilt=0){c.save();c.translate(x,y);c.rotate(tilt);const g=gradFill(c,-r,-r*.4,r,r*.2,[[0,`rgba(70,58,40,${A})`],[.5,`rgba(30,25,19,${A})`],[1,`rgba(8,7,6,${A})`]]);c.fillStyle=g;
 c.beginPath();c.moveTo(-r,r*.12);c.quadraticCurveTo(-r*.3,-r*.18,0,-r*.42);c.quadraticCurveTo(r*.3,-r*.18,r,r*.12);c.quadraticCurveTo(0,r*.22,-r,r*.12);c.fill();
 c.strokeStyle=`rgba(150,128,90,${.3*A})`;c.lineWidth=Math.max(.6,r*.008);for(let k=0;k<14;k++){const u=k/13;c.beginPath();c.moveTo(0,-r*.42);c.lineTo(-r+u*2*r,r*.12+Math.sin(u*Math.PI)*r*.1);c.stroke()}
 for(let k=1;k<6;k++){const v=k/6;c.beginPath();c.moveTo(-r*v,r*.12-(1-v)*r*.5*.8+r*.0);c.quadraticCurveTo(0,-r*.42+v*r*.6,r*v,r*.12-(1-v)*r*.5*.8);c.stroke()}
 c.strokeStyle=`rgba(${PALE},${.45*A})`;c.lineWidth=Math.max(1,r*.014);c.beginPath();c.moveTo(r*.05,-r*.4);c.quadraticCurveTo(r*.35,-r*.15,r,r*.1);c.stroke();
 // Fransen
 for(let k=0;k<16;k++){const u=k/15,xx=-r+u*2*r,yy=r*.12+Math.sin(u*Math.PI)*r*.1;c.strokeStyle=`rgba(40,32,22,${.8*A})`;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+Math.sin(T*5+k)*r*.01,yy+r*(.04+hash(k)*.04));c.stroke()}
 c.restore()}

// ---------- SHEN YE 沈夜: Held (Talisman-Mantel, Messing-Pfirsichholz-Arm, zehnte Klinge mit roter Schärpe) ----------
function shenYe(c,J,t,o={}){hero(c,J,t,o);const K=pullHead(J,.55),h=J.h,f=J.f,A=o.a==null?1:o.a,ad=(p,dx,dy)=>[p[0]+f*dx*h,p[1]+dy*h];if(h<140||o.col)return;c.save();
 // Talisman-Flicken auf dem Mantel
 const R=rng(31);for(let k=0;k<11;k++){const u=R(),v=R();const p=[lerp(K.chest[0],K.hip[0],u)-f*h*(.02+v*.12),lerp(K.chest[1],K.hip[1]+h*.18,u)+v*h*.04];
  talisman(c,p[0],p[1],h*.024,h*.05,(R()-.5)*.5+Math.sin(t*4+k)*.06,A*.32,'敕')}
 // Nähte zwischen den Flicken
 c.strokeStyle=`rgba(${BL},${.35*A})`;c.lineWidth=Math.max(.6,h*.0016);for(let k=0;k<6;k++){const p=ad(K.chest,-.12+k*.02,.05+k*.04);c.setLineDash([h*.006,h*.004]);c.beginPath();c.moveTo(...p);c.lineTo(p[0]-f*h*.08,p[1]+h*.09);c.stroke()}c.setLineDash([]);
 // Messing-/Pfirsichholz-Arm (Rückarm)
 for(const[p,q]of[[K.shB,K.elB],[K.elB,K.haB]]){const L=Math.hypot(q[0]-p[0],q[1]-p[1]),an=Math.atan2(q[1]-p[1],q[0]-p[0]);c.save();c.translate(...p);c.rotate(an);
  c.fillStyle=gradFill(c,0,-h*.02,0,h*.02,[[0,`rgba(240,200,120,${.85*A})`],[.35,`rgba(${BRASS},${A})`],[1,`rgba(60,38,14,${A})`]]);c.beginPath();c.roundRect(L*.18,-h*.013,L*.3,h*.026,h*.006);c.fill();
  c.fillStyle=gradFill(c,0,-h*.02,0,h*.02,[[0,`rgba(120,70,46,${A})`],[1,`rgba(40,22,14,${A})`]]);c.beginPath();c.roundRect(L*.5,-h*.011,L*.3,h*.022,h*.005);c.fill();
  c.strokeStyle=`rgba(20,12,8,${.6*A})`;c.lineWidth=Math.max(.5,h*.0012);for(let k=0;k<4;k++){c.beginPath();c.moveTo(L*(.52+k*.07),-h*.01);c.quadraticCurveTo(L*(.55+k*.07),0,L*(.52+k*.07),h*.01);c.stroke()}
  c.restore()}
 const hb=K.haB;c.fillStyle=`rgba(${BRASS},${A})`;for(let k=0;k<4;k++){c.beginPath();c.arc(hb[0]+f*h*(.006+k*.006),hb[1]+h*.008,h*.005,0,7);c.fill()}
 // zehnte Klinge: rote Schärpe um den Griff
 if(o.drawn>0){const hf=K.haF;for(let k=0;k<2;k++){const pts=[];for(let i=0;i<=7;i++){const v=i/7;pts.push([hf[0]-f*v*h*(.25+k*.08),hf[1]+v*h*(.12+k*.05)+Math.sin(t*9-v*5+k)*v*h*.04])}brush(c,SP(pts,4),{w:h*.018,col:BLL,a:.95*A,dry:.45,seed:880+k,tout:.8,nb:6})}}
 c.restore()}
function shenAt(c,x,gy,s,pn,f=1,o={},ex={}){shenYe(c,rigFK(pose(pn,x,gy-.46*s,f,ex),s),T,Object.assign({glow:1,drawn:/slash|crouch|guard|attack/.test(pn)?1:0},o))}
function runP(ph,x,y,f,s){const a=Math.sin(ph),b=Math.cos(ph);return P({x,y:y-Math.abs(b)*s*.025,f,torso:26,head:-18,sF:-45*a+25,eF:-80,sB:45*a-15,eB:-70,hF:20+55*a,kF:-15-85*Math.max(0,-b),hB:20-55*a,kB:-15-85*Math.max(0,b)})}
function walkP(ph,x,y,f,s,ex={}){const a=Math.sin(ph),b=Math.cos(ph);return P(Object.assign({x,y:y-Math.abs(b)*s*.01,f,torso:6,head:-4,sF:-18*a+10,eF:-25,sB:18*a-8,eB:-20,hF:4+20*a,kF:-6-25*Math.max(0,-b),hB:4-20*a,kB:-6-25*Math.max(0,b)},ex))}

// ---------- LEHRER MAO 毛师傅: alter Leichentreiber ----------
function mao(c,x,gy,s,t,o={}){const ph=o.ph||0,f=o.f||1;const J=rigFK(walkP(ph,x,gy-.45*s,f,s,{torso:12,head:-2,sF:70,eF:-80,sB:-25,eB:-35}),s);const h=s,A=o.a==null?1:o.a,ad=(p,dx,dy)=>[p[0]+f*dx*h,p[1]+dy*h];c.save();
 // Laternenstab (hinter dem Körper beginnend)
 const hf=J.haF,top=ad(hf,.22,-.38);c.strokeStyle='#2a1d12';c.lineWidth=h*.012;c.lineCap='round';c.beginPath();c.moveTo(...ad(hf,-.05,.08));c.lineTo(...top);c.stroke();
 c.strokeStyle=`rgba(${PALE},.25)`;c.lineWidth=h*.003;c.beginPath();c.moveTo(...ad(hf,-.04,.07));c.lineTo(...ad(top,0,-.005));c.stroke();
 const sw=Math.sin(t*2.6+ph)*h*.02,lx=top[0]+f*h*.02+sw,ly=top[1]+h*.13;c.strokeStyle='#120d0a';c.lineWidth=h*.003;c.beginPath();c.moveTo(...top);c.lineTo(lx,ly-h*.05);c.stroke();
 glow(c,lx,ly,h*.32,'255,190,120',.22);c.fillStyle=gradFill(c,lx-h*.04,ly,lx+h*.04,ly,[[0,'rgb(170,140,100)'],[.5,'rgb(250,232,190)'],[1,'rgb(150,120,84)']]);c.beginPath();c.ellipse(lx,ly,h*.04,h*.052,0,0,7);c.fill();
 c.fillStyle='#120d0a';c.fillRect(lx-h*.022,ly-h*.058,h*.044,h*.01);c.fillRect(lx-h*.022,ly+h*.05,h*.044,h*.01);c.fillStyle=`rgba(${BL},.95)`;c.font=`900 ${h*.04}px NotoSC`;c.textAlign='center';c.textBaseline='middle';c.fillText('引',lx,ly+h*.002);
 // Beine
 c.fillStyle='#0c0a09';tLimb(c,J.hpB,J.knB,h*.06,h*.045);tLimb(c,J.knB,J.ftB,h*.045,h*.028);tLimb(c,J.hpF,J.knF,h*.062,h*.046);tLimb(c,J.knF,J.ftF,h*.045,h*.028);
 for(const[k,ft]of[[J.knB,J.ftB],[J.knF,J.ftF]])for(let i=1;i<5;i++){const p=mid(k,ft,i/5);c.strokeStyle='rgba(150,130,100,.28)';c.lineWidth=h*.003;c.beginPath();c.moveTo(p[0]-h*.03,p[1]);c.lineTo(p[0]+h*.03,p[1]-h*.01);c.stroke()}
 // Robe: ockerbraun, Pinselmasse
 const hemY=Math.max(J.knF[1],J.knB[1])+h*.06,sway=Math.sin(t*3+ph)*h*.02,col='36,27,19';
 brush(c,SP([ad(J.neck,0,0),J.chest,J.hip,[J.hip[0]-f*h*.02+sway,hemY]],8),{w:h*.3,col,a:1,dry:.15,seed:1500,tin:.02,tout:.03,wet:.95,nb:30,press:u=>.55+.6*u,blunt:.9});
 brush(c,SP([ad(J.chest,-.1,0),ad(J.hip,-.16,.05),[J.hip[0]-f*h*.24+sway,hemY]],6),{w:h*.1,col,a:1,dry:.25,seed:1502,tin:.05,tout:.2,nb:14});
 for(let k=0;k<7;k++)brush(c,SP([ad(J.hip,-.1+k*.035,-.04),[J.hip[0]+f*h*(-.2+k*.06)+sway,hemY-h*.01]],3),{w:h*.01,col:'8,6,4',a:.7,dry:.6,seed:1503+k,tin:.2,tout:.3,nb:4});
 for(let k=0;k<6;k++){const x0=J.hip[0]+f*h*(-.2+k*.07)+sway,l=h*(.02+hash(k)*.04);brush(c,SP([[x0,hemY-h*.01],[x0+sway*.5,hemY+l]],2),{w:h*.02,col,a:1,dry:.5,seed:1510+k,tout:.9,nb:4})}
 // Kragen über Kreuz + Strickgürtel mit Talismanbündel und Glöckchen
 c.strokeStyle='rgba(120,100,70,.6)';c.lineWidth=h*.006;c.beginPath();c.moveTo(...ad(J.neck,-.05,0));c.lineTo(...ad(J.chest,.05,.08));c.moveTo(...ad(J.neck,.05,0));c.lineTo(...ad(J.chest,-.02,.06));c.stroke();
 c.strokeStyle='rgba(150,120,80,.9)';c.lineWidth=h*.012;c.beginPath();c.moveTo(...ad(J.hip,-.15,-.05));c.quadraticCurveTo(...ad(J.hip,0,-.03),...ad(J.hip,.13,-.06));c.stroke();
 for(let k=0;k<5;k++)talisman(c,...ad(J.hip,-.1+k*.02,.04),h*.025,h*.06,(k-2)*.15+Math.sin(t*3+k)*.08,.9,'敕');
 // Ärmel + Arme
 brush(c,SP([J.shB,J.elB,J.haB],5),{w:h*.1,col:'30,23,16',a:1,dry:.45,seed:1530,tin:.05,tout:.1,nb:14});brush(c,SP([ad(J.elB,0,.02),[J.haB[0]-f*h*.03,J.haB[1]+h*.07]],3),{w:h*.07,col:'26,20,14',a:1,dry:.55,seed:1531,tout:.5,nb:10});
 const bel=ad(J.haB,.0,.08+Math.abs(Math.sin(t*7))*0),bs=Math.sin(t*9+ph)*.35;c.strokeStyle='#120d0a';c.lineWidth=h*.003;c.beginPath();c.moveTo(...J.haB);c.lineTo(bel[0]+Math.sin(bs)*h*.05,bel[1]);c.stroke();
 c.save();c.translate(bel[0]+Math.sin(bs)*h*.05,bel[1]);c.rotate(-bs);c.fillStyle=gradFill(c,-h*.02,0,h*.02,0,[[0,'rgb(90,60,20)'],[.4,'rgb(230,190,110)'],[1,'rgb(70,46,14)']]);c.beginPath();c.moveTo(-h*.008,0);c.quadraticCurveTo(-h*.02,h*.02,-h*.024,h*.04);c.lineTo(h*.024,h*.04);c.quadraticCurveTo(h*.02,h*.02,h*.008,0);c.fill();c.restore();
 if(o.ring>0){c.strokeStyle=`rgba(${PALE},${.35*o.ring})`;c.lineWidth=h*.003;for(let k=0;k<3;k++){c.beginPath();c.arc(bel[0],bel[1]+h*.03,h*(.04+k*.03)*(1.5-o.ring),0,7);c.stroke()}}
 brush(c,SP([J.shF,J.elF,J.haF],5),{w:h*.1,col:'40,31,21',a:1,dry:.45,seed:1532,tin:.05,tout:.1,nb:14});brush(c,SP([ad(J.elF,0,.03),ad(J.elF,-.04,.12)],3),{w:h*.06,col:'34,26,18',a:1,dry:.55,seed:1533,tout:.6,nb:10});c.fillStyle='rgb(120,96,74)';c.beginPath();c.arc(J.haF[0],J.haF[1],h*.018,0,7);c.fill();
 // Kopf: Gesicht, Altersfalten, weißer Bart, Brauen
 const K=pullHead(J,.6),hd=K.head;c.fillStyle=gradFill(c,hd[0]-h*.05,0,hd[0]+h*.05,0,[[0,'rgb(60,46,36)'],[1,'rgb(150,120,96)']]);c.beginPath();c.ellipse(hd[0]+f*h*.008,hd[1],h*.04,h*.05,0,0,7);c.fill();
 c.strokeStyle='rgba(30,20,14,.8)';c.lineWidth=h*.0025;for(let k=0;k<3;k++){c.beginPath();c.moveTo(...ad(hd,.0,-.02+k*.006));c.lineTo(...ad(hd,.035,-.022+k*.006));c.stroke()}
 c.fillStyle='rgba(10,8,6,1)';c.beginPath();c.ellipse(...ad(hd,.022,-.004),h*.008,h*.003,0,0,7);c.fill();
 strands(c,[ad(hd,.015,.02),ad(hd,.03,.08),ad(hd,.025,.15)],9,h*.004,h*.01,'225,220,210',.9,1520,t,.6);
 strands(c,[ad(hd,.0,-.012),ad(hd,.045,-.006),ad(hd,.07,.02)],4,h*.002,h*.006,'230,226,218',.9,1540,t,.4);
 douli(c,...ad(hd,.0,-.04),h*.17,f,A,f*.05)
 c.restore();return J}

// ---------- JIANGSHI 僵尸: hüpfende Tote im Qing-Beamtengewand ----------
function jiangshi(c,x,gy,s,t,o={}){const ph=o.ph||0,f=o.f||1,hop=Math.abs(Math.sin(t*Math.PI*1.4+ph));const lift=o.still?0:hop*s*.1;
 const J=rigFK(P({x,y:gy-.47*s-lift,f,torso:0,head:o.head||0,sF:86,eF:2,sB:84,eB:2,hF:2,kF:0,hB:-2,kB:0}),s);const h=s,ad=(p,dx,dy)=>[p[0]+f*dx*h,p[1]+dy*h];c.save();
 // Schatten
 c.fillStyle=`rgba(0,0,0,${.5-hop*.3})`;c.beginPath();c.ellipse(x,gy,h*.12*(1-hop*.3),h*.02,0,0,7);c.fill();
 // Robe (blau-schwarz) als Pinselmasse, Goldborte, Rangabzeichen
 const hemY=J.ftF[1]-h*.04,hc=[J.hip[0],hemY];const col='16,19,26';
 brush(c,SP([ad(J.neck,0,0),J.chest,J.hip,hc],8),{w:h*.26,col,a:1,dry:.12,seed:1601,tin:.02,tout:.02,wet:.95,nb:30,press:u=>.62+.5*u,blunt:.9});
 for(const d of[-1,1])brush(c,SP([ad(J.chest,d*.09,0),ad(J.hip,d*.12,0),[J.hip[0]+f*d*h*.15,hemY]],6),{w:h*.08,col,a:1,dry:.2,seed:1602+d,tin:.05,tout:.05,nb:14,blunt:.8});
 for(let k=0;k<6;k++)brush(c,SP([ad(J.hip,-.1+k*.04,-.02),[J.hip[0]+f*h*(-.13+k*.052),hemY-h*.01]],3),{w:h*.012,col:'4,5,7',a:.7,dry:.6,seed:1610+k,tin:.2,tout:.3,nb:4});
 brush(c,SP([[J.hip[0]-f*h*.16,hemY-h*.025],[J.hip[0]+f*h*.16,hemY-h*.03]],3),{w:h*.014,col:GOLD,a:.55,dry:.6,seed:1620,tin:.05,tout:.05,nb:6});
 c.strokeStyle=`rgba(${GOLD},.3)`;c.lineWidth=h*.0025;for(let k=0;k<11;k++){const xx=J.hip[0]+f*h*(-.14+k*.028);c.beginPath();c.arc(xx,hemY-h*.05,h*.008,Math.PI,0);c.stroke()}
 const bz=ad(J.chest,.0,.07);c.fillStyle='rgba(44,38,30,.9)';c.fillRect(bz[0]-h*.045,bz[1]-h*.045,h*.09,h*.09);c.strokeStyle=`rgba(${GOLD},.55)`;c.lineWidth=h*.003;c.strokeRect(bz[0]-h*.04,bz[1]-h*.04,h*.08,h*.08);
 c.beginPath();c.arc(bz[0],bz[1]+h*.008,h*.022,Math.PI*1.1,Math.PI*1.9);c.moveTo(bz[0]-h*.022,bz[1]+h*.022);c.quadraticCurveTo(bz[0],bz[1]-h*.008,bz[0]+h*.026,bz[1]+h*.022);c.stroke();
 // Füße (Stiefel)
 c.fillStyle='#050506';for(const ft of[J.ftF,J.ftB]){c.beginPath();c.ellipse(ft[0]+f*h*.02,ft[1]-h*.01,h*.04,h*.018,0,0,7);c.fill()}
 // Arme waagrecht, weite Ärmel hängen
 for(const[sh,el,ha,sd]of[[J.shB,J.elB,J.haB,1630],[J.shF,J.elF,J.haF,1640]]){brush(c,SP([sh,el,ad(ha,-.02,0)],5),{w:h*.08,col:'20,23,30',a:1,dry:.35,seed:sd,tin:.05,tout:.05,nb:14,blunt:.8});
  const sw=Math.sin(t*5+ph)*h*.012;brush(c,SP([ad(el,0,.02),ad(el,.03,.08),[ha[0]-f*h*.04+sw,ha[1]+h*.12]],4),{w:h*.07,col:'14,16,22',a:.95,dry:.5,seed:sd+1,tin:.1,tout:.4,nb:12});
  brush(c,SP([ad(ha,-.03,-.03),[ha[0]-f*h*.035+sw,ha[1]+h*.1]],3),{w:h*.008,col:GOLD,a:.45,dry:.5,seed:sd+2,nb:3});
  c.fillStyle='rgb(120,128,112)';c.beginPath();c.ellipse(ha[0]+f*h*.015,ha[1]+h*.01,h*.02,h*.013,0,0,7);c.fill();c.strokeStyle='rgb(30,30,26)';c.lineWidth=h*.003;for(let k=0;k<4;k++){c.beginPath();c.moveTo(ha[0]+f*h*.03,ha[1]+h*(.0+k*.007));c.lineTo(ha[0]+f*h*.068,ha[1]+h*(.012+k*.011));c.stroke()}}
 // Kopf: fahlgrün, eingefallen
 const K=pullHead(J,.62),hd=K.head;c.fillStyle=gradFill(c,hd[0]-h*.05,hd[1]-h*.05,hd[0]+h*.05,hd[1]+h*.05,[[0,'rgb(170,178,160)'],[.6,'rgb(110,118,104)'],[1,'rgb(50,56,48)']]);c.beginPath();c.ellipse(hd[0],hd[1],h*.042,h*.052,0,0,7);c.fill();
 c.fillStyle='rgba(20,24,20,.75)';for(const d of[-1,1]){c.beginPath();c.ellipse(hd[0]+d*h*.016+f*h*.005,hd[1]-h*.004,h*.011,h*.008,0,0,7);c.fill()}
 if(o.eyes){glow(c,hd[0]+f*h*.005,hd[1]-h*.004,h*.06,'255,40,30',.7*o.eyes);c.fillStyle=`rgba(255,80,60,${o.eyes})`;for(const d of[-1,1]){c.beginPath();c.arc(hd[0]+d*h*.016+f*h*.005,hd[1]-h*.004,h*.004,0,7);c.fill()}}
 c.strokeStyle='rgba(20,20,18,.9)';c.lineWidth=h*.003;c.beginPath();c.moveTo(hd[0]-h*.015,hd[1]+h*.03);c.lineTo(hd[0]+h*.015,hd[1]+h*.03);c.stroke();c.fillStyle='rgb(230,226,210)';for(const d of[-1,1]){c.beginPath();c.moveTo(hd[0]+d*h*.008,hd[1]+h*.03);c.lineTo(hd[0]+d*h*.011,hd[1]+h*.04);c.lineTo(hd[0]+d*h*.005,hd[1]+h*.03);c.fill()}
 // Beamtenhut mit roter Quaste + Perle
 c.fillStyle=gradFill(c,hd[0]-h*.06,0,hd[0]+h*.06,0,[[0,'rgb(6,6,8)'],[1,'rgb(40,40,46)']]);c.beginPath();c.ellipse(hd[0],hd[1]-h*.045,h*.066,h*.018,0,0,7);c.fill();c.beginPath();c.ellipse(hd[0],hd[1]-h*.06,h*.045,h*.03,0,Math.PI,0);c.fill();
 c.fillStyle=`rgba(${BL},.95)`;for(let k=0;k<9;k++){c.beginPath();c.moveTo(hd[0],hd[1]-h*.088);c.lineTo(hd[0]-h*.045+k*h*.011,hd[1]-h*.055);c.lineTo(hd[0]-h*.04+k*h*.011,hd[1]-h*.055);c.fill()}
 c.fillStyle=gradFill(c,hd[0]-h*.01,0,hd[0]+h*.01,0,[[0,'rgb(120,20,20)'],[1,'rgb(240,90,80)']]);c.beginPath();c.arc(hd[0],hd[1]-h*.094,h*.01,0,7);c.fill();
 // Talisman auf der Stirn
 if(!o.noTal){const fl=Math.sin(t*8+ph)*.12+(o.wind||0);talisman(c,hd[0]+f*h*.01,hd[1]+h*.02,h*.05,h*.11,fl*.6,1,'敕令')}
 c.restore();return J}

// ---------- DIE DREI NÄHTE: Porzellanmaske mit rot vernähtem Mund ----------
const _asnNK=asn;asn=function(c,J0,t,o={}){_asnNK(c,J0,t,o);if(!o.stitch||o.noMask||o.split>0)return;const J=pullHead(J0,.62),h=J.h,f=J.f,A=o.a==null?1:o.a;if(h<120)return;
 const mx=J.head[0]+f*h*.018,my=J.head[1]+h*.008,r=h*.041;c.save();c.translate(mx,my);c.scale(f,1);c.strokeStyle=`rgba(180,14,18,${A})`;c.lineWidth=Math.max(1,r*.06);
 c.beginPath();c.moveTo(-r*.42,r*.6);c.quadraticCurveTo(0,r*.68,r*.42,r*.6);c.stroke();for(let k=0;k<7;k++){const xx=-r*.36+k*r*.12;c.beginPath();c.moveTo(xx-r*.03,r*.48);c.lineTo(xx+r*.03,r*.76);c.stroke()}
 c.fillStyle=`rgba(${BL},${.7*A})`;c.beginPath();c.moveTo(r*.1,r*.75);c.quadraticCurveTo(r*.12,r*1.1,r*.09,r*1.3);c.lineTo(r*.07,r*.75);c.fill();c.restore()};

// ---------- XIAO LING 小玲: Geisterfrau mit wehenden Wasserärmeln ----------
function waterSleeve(c,x,y,s,d,t,len,ph){const pts=[];for(let i=0;i<=14;i++){const v=i/14;pts.push([x+d*v*s*len*(.9+.1*Math.sin(t*2+ph)),y-s*.05+v*s*.1+Math.sin(t*3.2-v*5+ph)*v*s*.16-v*v*s*.1*Math.cos(t*1.7+ph)])}
 brush(c,SP(pts,4),{w:s*.12,col:'232,228,218',a:.6,dry:.12,wet:.9,seed:1700+(d>0?1:0),tin:.03,tout:.5,wet:.6,nb:22,press:u=>1-.5*u});
 brush(c,SP(pts.slice(0,11),4),{w:s*.05,col:'255,252,246',a:.45,dry:.6,seed:1710+(d>0?1:0),tout:.6,nb:8})}
function xiaoLing(c,x,y,s,t,o={}){const fy=y+Math.sin(t*1.8)*s*.015;const sl=o.sleeves==null?1:o.sleeves;
 if(sl>0){c.save();c.globalAlpha=sl;waterSleeve(c,x-s*.1,fy-s*.62,s,-1,t,.55+sl*.35,0);waterSleeve(c,x+s*.1,fy-s*.62,s,1,t,.5+sl*.35,2);c.restore()}
 strands(c,[[x-s*.02,fy-s*.9],[x-s*.08,fy-s*.6],[x-s*.18,fy-s*.3]],14,s*.006,s*.016,'6,5,5',.9,1730,t,1.2);
 ghostGown(c,x,fy,s,t);ghostHead(c,x,fy,s,t,o);
 if(o.eyes>0){const ex=x,ey=fy-s*.84;glow(c,ex,ey,s*.08,'255,50,40',.5*o.eyes);c.fillStyle=`rgba(255,90,70,${o.eyes})`;for(const d of[-1,1]){c.beginPath();c.ellipse(ex+d*s*.017,ey,s*.006,s*.003,0,0,7);c.fill()}}}

// ---------- HU JIUWEI 胡九尾: neunschwänzige Füchsin ----------
function foxTail(c,x,y,s,ang,len,t,k,A){const N=26,pts=[],sd=Math.sign(Math.cos(ang))||((k%2)?1:-1);
 for(let i=0;i<=N;i++){const v=i/N,a=ang+Math.sin(t*1.8-v*2.6+k*.9)*.32*v+v*v*.9*sd;pts.push([x+Math.cos(a)*v*len*s,y+Math.sin(a)*v*len*s])}
 const W=v=>s*.1*Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(v,.8))),.75)*(.4+v*.7)+s*.006,L=[],R=[];
 for(let i=0;i<=N;i++){const p=pts[i],q=pts[Math.min(N,i+1)],o=pts[Math.max(0,i-1)],dx=q[0]-o[0],dy=q[1]-o[1],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,w=W(i/N);L.push([p[0]+nx*w,p[1]+ny*w]);R.push([p[0]-nx*w,p[1]-ny*w])}
 const e=pts[N],g=c.createLinearGradient(x,y,e[0],e[1]);g.addColorStop(0,`rgba(16,4,6,${A})`);g.addColorStop(.45,`rgba(96,16,18,${A})`);g.addColorStop(.8,`rgba(150,44,34,${A})`);g.addColorStop(1,`rgba(232,220,206,${A})`);
 c.fillStyle=g;c.beginPath();c.moveTo(...L[0]);for(const p of L)c.lineTo(...p);for(let i=R.length-1;i>=0;i--)c.lineTo(...R[i]);c.closePath();c.fill();
 // Fell: viele feine Haare, zur Spitze gekämmt, an beiden Rändern ausfransend
 const Rn=rng(1900+k*13);c.lineCap='round';
 for(let j=0;j<220;j++){const v=Math.pow(Rn(),.8)*.98,i=Math.floor(v*N),p=pts[i],q=pts[Math.min(N,i+2)],dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,side=Rn()*2-1,w=W(v)*side*1.05,ox=p[0]-uy*w,oy=p[1]+ux*w,ln=s*(.03+Rn()*.05),sp=side*.5,
  ex=ox+(ux*Math.cos(sp)-uy*Math.sin(sp))*ln,ey=oy+(uy*Math.cos(sp)+ux*Math.sin(sp))*ln,tip=v>.82;
  c.strokeStyle=tip?`rgba(240,232,220,${.5*A})`:(Rn()<.5?`rgba(14,4,6,${.55*A})`:`rgba(${170+Rn()*50|0},${50+Rn()*30|0},${36+Rn()*20|0},${.35*A})`);c.lineWidth=s*(.0015+Rn()*.002);c.beginPath();c.moveTo(ox,oy);c.quadraticCurveTo(ox+ux*ln*.5+Math.sin(t*3+j)*s*.004,oy+uy*ln*.5,ex,ey);c.stroke()}
 glow(c,e[0],e[1],s*.1,'255,226,200',.35*A)}
function huJiuwei(c,x,y,s,t,o={}){const fan=o.fan==null?1:o.fan;for(let k=0;k<9;k++){const ang=-Math.PI/2+(k-4)*.26*fan+Math.PI*(1-fan)*.0;foxTail(c,x-s*.02,y-s*.3,s,-Math.PI/2+(k-4)*.24*fan,.42+fan*.22+(k%3)*.04,t,k,1)}
 const J=rigFK(P({x,y:y-.46*s,f:o.f||1,torso:-4,head:8,sF:30,eF:-90,sB:-40,eB:-60,hF:8,kF:-4,hB:-8,kB:-3}),s),h=s,f=J.f,ad=(p,dx,dy)=>[p[0]+f*dx*h,p[1]+dy*h];
 // Gewand: Karmin und Schwarz, Schleppe
 c.fillStyle=gradFill(c,x-h*.2,0,x+h*.2,0,[[0,'rgb(20,4,6)'],[.6,'rgb(90,10,16)'],[1,'rgb(150,30,30)']]);c.beginPath();c.moveTo(...ad(J.neck,-.05,0));c.quadraticCurveTo(...ad(J.chest,-.12,.05),...ad(J.hip,-.1,0));c.quadraticCurveTo(x-h*.3,y,x-h*.42,y+h*.03);c.lineTo(x+h*.25,y+h*.02);c.quadraticCurveTo(...ad(J.hip,.12,.1),...ad(J.chest,.1,.04));c.lineTo(...ad(J.neck,.05,0));c.fill();
 c.strokeStyle=`rgba(${GOLD},.6)`;c.lineWidth=h*.004;c.beginPath();c.moveTo(...ad(J.neck,-.04,0));c.lineTo(...ad(J.hip,.05,0));c.lineTo(x+h*.1,y);c.stroke();
 for(let k=0;k<8;k++){c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=h*.004;c.beginPath();c.moveTo(...ad(J.hip,-.06+k*.02,.02));c.quadraticCurveTo(x-h*(.1-k*.04),y-h*.15,x-h*(.35-k*.07),y+h*.02);c.stroke()}
 c.fillStyle='#120406';c.fillRect(...ad(J.hip,-.09,-.05),h*.18,h*.035);
 // Ärmel + Hände (lange Nägel)
 c.fillStyle='rgb(46,6,10)';tLimb(c,J.shB,J.elB,h*.03,h*.038);tLimb(c,J.elB,J.haB,h*.038,h*.06);c.fillStyle='rgb(84,10,14)';tLimb(c,J.shF,J.elF,h*.03,h*.038);tLimb(c,J.elF,J.haF,h*.038,h*.06);
 c.fillStyle='rgb(226,214,200)';c.beginPath();c.ellipse(J.haF[0],J.haF[1],h*.018,h*.012,0,0,7);c.fill();c.strokeStyle='rgb(20,10,10)';c.lineWidth=h*.003;for(let k=0;k<4;k++){c.beginPath();c.moveTo(J.haF[0]+f*h*.012,J.haF[1]-h*.006+k*h*.004);c.lineTo(J.haF[0]+f*h*.05,J.haF[1]-h*.02+k*h*.01);c.stroke()}
 // Pfeife mit Geisterrauch
 const pp=ad(J.haF,.05,-.02);c.strokeStyle='#2a1810';c.lineWidth=h*.006;c.beginPath();c.moveTo(...J.haF);c.lineTo(...pp);c.stroke();for(let k=0;k<4;k++){const u=((t*.5+k*.25)%1);wash(c,pp[0]+Math.sin(t+k)*h*.04*u,pp[1]-u*h*.3,h*.03*(1+u*2),h*.02*(1+u*2),.18*(1-u),1860+k,'200,200,196')}
 // Kopf: Porzellanhaut, rotes Augen-Make-up, Fuchsohren, halbe Fuchsmaske
 const K=pullHead(J,.6),hd=K.head;strands(c,[ad(hd,-.02,-.05),ad(hd,-.1,.05),ad(hd,-.14,.25)],16,h*.005,h*.014,'8,5,5',.95,1870,t,.8);
 for(const d of[-1,1]){c.fillStyle='#0c0606';c.beginPath();c.moveTo(...ad(hd,d*.035-.005,-.04));c.lineTo(...ad(hd,d*.065,-.12));c.lineTo(...ad(hd,d*.015,-.05));c.fill();c.fillStyle='rgba(140,30,30,.8)';c.beginPath();c.moveTo(...ad(hd,d*.038,-.05));c.lineTo(...ad(hd,d*.058,-.1));c.lineTo(...ad(hd,d*.025,-.055));c.fill()}
 c.fillStyle=gradFill(c,hd[0]-h*.04,hd[1]-h*.05,hd[0]+h*.04,hd[1]+h*.05,[[0,'rgb(248,240,230)'],[1,'rgb(170,156,144)']]);c.beginPath();c.ellipse(hd[0],hd[1],h*.036,h*.048,0,0,7);c.fill();
 for(const d of[-1,1]){c.fillStyle='rgba(170,20,30,.7)';c.beginPath();c.ellipse(hd[0]+d*h*.015,hd[1]-h*.006,h*.014,h*.006,d*.3,0,7);c.fill();c.fillStyle='#0a0606';c.beginPath();c.ellipse(hd[0]+d*h*.014,hd[1]-h*.006,h*.008,h*.0025,d*.25,0,7);c.fill();
  c.fillStyle='rgb(255,200,120)';c.beginPath();c.arc(hd[0]+d*h*.014,hd[1]-h*.006,h*.0018,0,7);c.fill()}
 c.fillStyle=`rgba(${BL},1)`;c.beginPath();c.ellipse(hd[0],hd[1]+h*.026,h*.007,h*.003,0,0,7);c.fill();
 c.save();c.translate(...ad(hd,-.03,-.03));c.rotate(-.5*f);c.fillStyle='rgba(236,230,220,.95)';c.beginPath();c.moveTo(0,-h*.03);c.lineTo(h*.02,h*.01);c.lineTo(-h*.025,h*.025);c.closePath();c.fill();c.fillStyle=`rgba(${BL},.9)`;c.fillRect(-h*.004,-h*.012,h*.008,h*.008);c.restore();
 // Haarnadeln
 c.strokeStyle=`rgba(${GOLD},.9)`;c.lineWidth=h*.003;c.beginPath();c.moveTo(...ad(hd,-.01,-.05));c.lineTo(...ad(hd,-.08,-.09));c.stroke();c.fillStyle=`rgba(${BLL},1)`;c.beginPath();c.arc(...ad(hd,-.08,-.09),h*.006,0,7);c.fill();
 return J}

// ---------- DIE MALERIN 画皮: Hautmalerin ----------
function skinCanvas(c,x,y,s,prog,t){c.save();c.translate(x,y);// Rahmen
 c.strokeStyle='#1a1410';c.lineWidth=s*.03;c.strokeRect(-s*.5,-s*.62,s,s*1.24);for(let k=0;k<10;k++){c.strokeStyle='rgba(60,44,30,.9)';c.lineWidth=s*.004;const yy=-s*.55+k*s*.12;c.beginPath();c.moveTo(-s*.5,yy);c.lineTo(-s*.36,yy+s*.02);c.moveTo(s*.5,yy);c.lineTo(s*.36,yy+s*.02);c.stroke()}
 // Haut: ausgebreitet wie ein Fell, fahl, Falten
 c.fillStyle=gradFill(c,-s*.4,-s*.5,s*.4,s*.6,[[0,'rgb(214,196,176)'],[.5,'rgb(176,150,128)'],[1,'rgb(96,74,60)']]);c.beginPath();
 c.moveTo(0,-s*.55);c.bezierCurveTo(s*.2,-s*.55,s*.24,-s*.32,s*.15,-s*.2);c.quadraticCurveTo(s*.3,-s*.18,s*.46,-s*.1);c.lineTo(s*.5,-s*.02);c.quadraticCurveTo(s*.3,-s*.04,s*.18,s*.02);c.lineTo(s*.2,s*.3);c.lineTo(s*.28,s*.6);c.lineTo(s*.16,s*.62);c.lineTo(s*.05,s*.34);c.lineTo(-s*.05,s*.34);c.lineTo(-s*.16,s*.62);c.lineTo(-s*.28,s*.6);c.lineTo(-s*.2,s*.3);c.lineTo(-s*.18,s*.02);c.quadraticCurveTo(-s*.3,-s*.04,-s*.5,-s*.02);c.lineTo(-s*.46,-s*.1);c.quadraticCurveTo(-s*.3,-s*.18,-s*.15,-s*.2);c.bezierCurveTo(-s*.24,-s*.32,-s*.2,-s*.55,0,-s*.55);c.fill();
 c.strokeStyle='rgba(60,40,30,.5)';c.lineWidth=s*.003;for(let k=0;k<14;k++){const yy=-s*.15+k*s*.035;c.beginPath();c.moveTo(-s*.17,yy);c.quadraticCurveTo(0,yy+s*.02+Math.sin(k)*s*.01,s*.17,yy);c.stroke()}
 c.strokeStyle='rgba(30,20,16,.9)';c.lineWidth=s*.004;for(const[px,py]of[[s*.5,-s*.06],[-s*.5,-s*.06],[s*.22,s*.61],[-s*.22,s*.61],[0,-s*.55]]){c.beginPath();c.moveTo(px,py);c.lineTo(px*1.2,py*1.15-s*.02);c.stroke()}
 const vg=c.createRadialGradient(0,-s*.1,s*.1,0,0,s*.7);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=vg;c.fillRect(-s*.6,-s*.7,s*1.2,s*1.4);
 const R=rng(4);c.fillStyle='rgba(120,90,70,.18)';for(let k=0;k<160;k++){c.beginPath();c.arc((R()-.5)*s*.6,(R()-.5)*s*.9,R()*s*.004+.5,0,7);c.fill()}
 c.strokeStyle='rgba(110,70,60,.25)';c.lineWidth=s*.002;for(let k=0;k<12;k++){c.beginPath();c.moveTo((R()-.5)*s*.5,(R()-.5)*s*.8);c.lineTo((R()-.5)*s*.5,(R()-.5)*s*.8);c.stroke()}
 // gemaltes Gesicht, schrittweise
 c.save();c.translate(0,-s*.36);c.scale(.55,.55);const p=k=>clamp(prog*6-k);
 for(const d of[-1,1]){brush(c,SP([[d*s*.04,-s*.12],[d*s*.11,-s*.16],[d*s*.18,-s*.13]],4),{w:s*.02,prog:p(0),a:.95,dry:.4,seed:1900+d,tin:.2,tout:.5,nb:8});
  brush(c,SP([[d*s*.05,-s*.06],[d*s*.11,-s*.08],[d*s*.17,-s*.06],[d*s*.11,-s*.045],[d*s*.05,-s*.06]],4),{w:s*.012,prog:p(1),a:.95,dry:.3,seed:1910+d,tin:.1,tout:.1,nb:6});
  c.fillStyle='rgba(8,4,4,.95)';c.beginPath();c.ellipse(d*s*.11,-s*.062,s*.05,s*.022*(1-p(1)*.5),0,0,7);c.fill();if(p(2)>0){c.fillStyle=`rgba(150,14,20,${p(2)})`;c.beginPath();c.arc(d*s*.11,-s*.062,s*.014,0,7);c.fill()}}
 brush(c,SP([[0,-s*.04],[-s*.01,s*.06],[s*.02,s*.08]],4),{w:s*.008,prog:p(3),a:.7,dry:.3,seed:1920,nb:4});
 brush(c,SP([[-s*.06,s*.16],[0,s*.15],[s*.06,s*.16],[0,s*.19],[-s*.06,s*.16]],4),{w:s*.018,col:'170,16,24',prog:p(4),a:.95,dry:.3,seed:1930,tin:.1,tout:.1,nb:8});
 if(p(5)>0){c.fillStyle=`rgba(170,16,24,${.35*p(5)})`;for(const d of[-1,1]){c.beginPath();c.ellipse(d*s*.14,s*.04,s*.05,s*.03,0,0,7);c.fill()}}
 c.restore();c.restore()}
function malerinHand(c,x,y,s,ang){c.save();c.translate(x,y);c.rotate(ang);
 c.fillStyle=gradFill(c,0,-s*.2,0,s*.2,[[0,'rgb(30,26,22)'],[1,'rgb(6,5,5)']]);c.beginPath();c.moveTo(s*.8,-s*.25);c.quadraticCurveTo(s*.35,-s*.22,s*.1,-s*.08);c.lineTo(s*.1,s*.1);c.quadraticCurveTo(s*.4,s*.25,s*.8,s*.3);c.fill();
 c.fillStyle=gradFill(c,-s*.1,-s*.1,s*.1,s*.1,[[0,'rgb(210,196,180)'],[1,'rgb(110,96,84)']]);c.beginPath();c.ellipse(0,0,s*.13,s*.09,0,0,7);c.fill();
 for(let k=0;k<4;k++){c.beginPath();c.ellipse(-s*.13-k*s*.01,-s*.05+k*s*.03,s*.07,s*.018,-.3+k*.1,0,7);c.fill()}
 c.strokeStyle='#3a2414';c.lineWidth=s*.022;c.beginPath();c.moveTo(s*.05,-s*.02);c.lineTo(-s*.42,-s*.15);c.stroke();c.fillStyle='#0a0606';c.beginPath();c.ellipse(-s*.47,-s*.165,s*.06,s*.016,.3,0,7);c.fill();c.restore()}
function malerinFace(c,x,y,s,lift,t){c.save();c.translate(x,y);
 // Haar, Haarschmuck
 c.fillStyle='#070505';c.beginPath();c.ellipse(0,-s*.05,s*.42,s*.5,0,0,7);c.fill();strands(c,[[-s*.3,-s*.2],[-s*.4,s*.3],[-s*.45,s*.8]],10,s*.02,s*.04,'6,4,4',.9,1950,t,.5);strands(c,[[s*.3,-s*.2],[s*.4,s*.3],[s*.45,s*.8]],10,s*.02,s*.04,'6,4,4',.9,1960,t,.5);
 c.fillStyle='#050404';c.beginPath();c.ellipse(0,-s*.42,s*.28,s*.16,0,0,7);c.fill();c.strokeStyle=`rgba(${GOLD},.8)`;c.lineWidth=s*.012;c.beginPath();c.moveTo(-s*.35,-s*.5);c.lineTo(s*.15,-s*.36);c.stroke();for(let k=0;k<5;k++){c.fillStyle=`rgba(${GOLD},.9)`;c.beginPath();c.arc(-s*.35+k*.012*s,-s*.5+k*s*.03,s*.008,0,7);c.fill();c.strokeStyle=`rgba(${GOLD},.6)`;c.lineWidth=s*.003;c.beginPath();c.moveTo(-s*.33,-s*.48);c.lineTo(-s*.38+k*s*.01,-s*.3+k*s*.04);c.stroke()}
 // Dämonengesicht darunter
 c.fillStyle=gradFill(c,-s*.2,-s*.3,s*.2,s*.3,[[0,'rgb(40,60,48)'],[1,'rgb(8,14,10)']]);c.beginPath();c.ellipse(0,0,s*.24,s*.31,0,0,7);c.fill();
 c.fillStyle='rgba(0,0,0,.8)';for(const d of[-1,1]){c.beginPath();c.ellipse(d*s*.09,-s*.05,s*.06,s*.04,0,0,7);c.fill()}glow(c,0,-s*.05,s*.25,'255,30,20',.45);c.fillStyle='rgb(255,60,40)';for(const d of[-1,1]){c.beginPath();c.arc(d*s*.09,-s*.05,s*.014,0,7);c.fill()}
 c.fillStyle='#000';c.beginPath();c.ellipse(0,s*.17,s*.12,s*.05,0,0,7);c.fill();c.fillStyle='rgb(220,214,196)';for(let k=0;k<9;k++){const xx=-s*.1+k*s*.025;c.beginPath();c.moveTo(xx,s*.13);c.lineTo(xx+s*.008,s*.18+hash(k)*s*.02);c.lineTo(xx+s*.016,s*.13);c.fill()}
 for(let k=0;k<8;k++){c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=s*.004;c.beginPath();c.moveTo(-s*.2+k*s*.05,-s*.28);c.quadraticCurveTo(-s*.18+k*s*.05,0,-s*.2+k*s*.055,s*.25);c.stroke()}
 // gemalte Menschenhaut, an der rechten Kante abgezogen
 c.save();c.beginPath();c.rect(-s*.5,-s*.6,s*(.5+(1-lift)*.5)+s*.02,s*1.2);c.clip();
 c.fillStyle=gradFill(c,-s*.2,-s*.3,s*.2,s*.3,[[0,'rgb(246,234,220)'],[.7,'rgb(214,192,172)'],[1,'rgb(150,124,104)']]);c.beginPath();c.ellipse(0,0,s*.245,s*.315,0,0,7);c.fill();
 for(const d of[-1,1]){brush(c,SP([[d*s*.04,-s*.12],[d*s*.11,-s*.15],[d*s*.18,-s*.12]],4),{w:s*.018,a:.95,dry:.4,seed:1970+d,tin:.2,tout:.5,nb:8});c.fillStyle='#0a0606';c.beginPath();c.ellipse(d*s*.1,-s*.05,s*.05,s*.016,d*.1,0,7);c.fill();c.fillStyle='rgba(180,20,30,.5)';c.beginPath();c.ellipse(d*s*.12,-s*.07,s*.05,s*.02,d*.2,0,7);c.fill();c.fillStyle='rgb(240,220,200)';c.beginPath();c.arc(d*s*.095,-s*.055,s*.005,0,7);c.fill()}
 c.fillStyle='rgba(160,16,24,1)';c.beginPath();c.moveTo(-s*.06,s*.17);c.quadraticCurveTo(0,s*.14,s*.06,s*.17);c.quadraticCurveTo(0,s*.205,-s*.06,s*.17);c.fill();c.fillStyle=`rgba(${BL},1)`;c.beginPath();c.ellipse(0,-s*.2,s*.012,s*.02,0,0,7);c.fill();
 c.strokeStyle='rgba(120,90,70,.5)';c.lineWidth=s*.004;c.beginPath();c.moveTo(-s*.01,-s*.02);c.quadraticCurveTo(-s*.03,s*.06,s*.01,s*.08);c.stroke();c.restore();
 if(lift>0){const ex=-s*.5+s*(.5+(1-lift)*.5)+s*.02;c.fillStyle='rgba(210,190,170,.95)';c.beginPath();c.moveTo(ex,-s*.3);c.quadraticCurveTo(ex+s*.12*lift,0,ex,s*.3);c.quadraticCurveTo(ex+s*.04,0,ex,-s*.3);c.fill();c.strokeStyle='rgba(120,20,20,.7)';c.lineWidth=s*.004;c.beginPath();c.moveTo(ex,-s*.28);c.quadraticCurveTo(ex+s*.1*lift,0,ex,s*.28);c.stroke()}
 c.restore()}

// ---------- GROSSMUTTER WEIDE 柳婆婆: Baumdämonin mit Peitschenwurzeln ----------
function willowStrands(c,x0,x1,y0,n,len,t,seed,a=1){const R=rng(seed);for(let k=0;k<n;k++){const x=lerp(x0,x1,R()),y=y0+R()*60,L=len*(.5+R()*.6),pts=[];for(let i=0;i<=8;i++){const v=i/8;pts.push([x+Math.sin(t*1.4+k+v*3)*v*30+v*v*40*Math.sin(t*.7),y+v*L])}
 brush(c,SP(pts,3),{w:3+R()*6,col:R()<.5?'14,12,10':'26,22,18',a:a*(.6+R()*.4),dry:.5,seed:seed+k,tin:.05,tout:.9,nb:3})}}
function weide(c,x,y,s,t,o={}){const whip=o.whip||0;
 // Peitschenwurzeln
 for(let k=0;k<10;k++){const d=k%2?1:-1,u=k/9,pts=[];for(let i=0;i<=10;i++){const v=i/10,a=(-.3-u*1.0)+Math.sin(t*2.2+k*1.3-v*3)*.4*v+whip*Math.sin(t*9+k)*.3*v;pts.push([x+d*Math.cos(a)*v*s*(.7+u*.5),y-s*.4+Math.sin(a)*v*s*(.7+u*.3)*.9])}
  brush(c,SP(pts,4),{w:s*(.06-u*.02),col:'18,13,11',a:1,dry:.45,seed:2000+k,tin:.04,tout:.95,nb:14});brush(c,SP(pts.slice(0,8),4),{w:s*.008,col:PALE,a:.2,dry:.6,seed:2020+k,tout:.8,nb:3})}
 (window.MOTHER0||mother)(c,x,y,s,o);
 // hängende Weidenzweige aus der Krone
 willowStrands(c,x-s*.5,x+s*.5,y-s*1.05,40,s*.9,t,2100,.9);
 // gestohlene Erinnerungen: Lichtkugeln, die zum Mund gezogen werden
 const R=rng(2200);for(let k=0;k<16;k++){const u=((t*.35+R())%1),sx=x+(R()-.5)*s*2.4,sy=y+s*.1,tx=x,ty=y-s*.7;const px=lerp(sx,tx,E.i(u)),py=lerp(sy,ty,E.i(u))+Math.sin(u*9+k)*s*.03;glow(c,px,py,s*.05,'255,220,190',.5*(1-u));c.fillStyle=`rgba(255,240,220,${.8*(1-u)})`;c.beginPath();c.arc(px,py,s*.006,0,7);c.fill()}}

// ---------- Figuren-Pass: Stofftextur, Lichtabfall, Randlicht, Tiefennebel ----------
let FB1,FB2,CLOTH,SMF;
function bakeCloth(){const w=960,h=540,cv=mk(w,h),x=cv.getContext('2d'),im=x.createImageData(w,h),d=im.data;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=fbm(i*.012,j*.05,41,4)*.6+fbm(i*.08,j*.3,43,3)*.4+(hash2(i,j)-.5)*.25;const k=(j*w+i)*4;d[k]=d[k+1]=d[k+2]=0;d[k+3]=clamp((v-.35)*1.6)*255}
 x.putImageData(im,0,0);CLOTH=mk(W,H);CLOTH.getContext('2d').drawImage(cv,0,0,W,H)}
function fig(c,fn,o={}){const a=FB1.getContext('2d'),b=FB2.getContext('2d');a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='source-over';a.globalAlpha=1;a.clearRect(0,0,W,H);
 a.setTransform(c.getTransform());fn(a);a.setTransform(1,0,0,1,0,0);
 a.globalCompositeOperation='source-atop';a.globalAlpha=o.tex==null?.45:o.tex;a.drawImage(CLOTH,0,0);a.globalAlpha=1;
 const lp=o.lp||[W*.8,0];const g=a.createRadialGradient(lp[0],lp[1],o.l0||200,lp[0],lp[1],o.l1||1700);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${o.shade==null?.6:o.shade})`);a.fillStyle=g;a.fillRect(0,0,W,H);
 if(o.fog){a.fillStyle=`rgba(${o.fogCol||'26,20,20'},${o.fog})`;a.fillRect(0,0,W,H)}
 const rim=o.rim==null?6:o.rim;if(rim>0){const cx0=W/2,cy0=H/2;let dx=o.dir?o.dir[0]:lp[0]-cx0,dy=o.dir?o.dir[1]:lp[1]-cy0;const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;
  const sm=SMF.getContext('2d');sm.globalCompositeOperation='source-over';sm.clearRect(0,0,480,270);sm.drawImage(FB1,0,0,480,270);sm.drawImage(SMF,0,0);
  for(const[k,al]of[[rim,o.rimA==null?.55:o.rimA],[rim*2.6,(o.rimA==null?.55:o.rimA)*.22]]){b.setTransform(1,0,0,1,0,0);b.globalCompositeOperation='source-over';b.clearRect(0,0,W,H);b.drawImage(SMF,0,0,W,H);b.globalCompositeOperation='source-in';b.fillStyle=`rgb(${o.rimCol||'232,210,196'})`;b.fillRect(0,0,W,H);
   b.globalCompositeOperation='destination-out';b.drawImage(SMF,-dx*k,-dy*k,W,H);b.globalCompositeOperation='destination-in';b.drawImage(FB1,0,0);a.globalCompositeOperation='lighter';a.globalAlpha=al;a.drawImage(FB2,0,0);a.globalAlpha=1}}
 a.globalCompositeOperation='source-over';c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=o.a==null?1:o.a;c.drawImage(FB1,0,0);c.restore()}
const _initNK=init;init=function(){_initNK();SMALL=mk(480,270);FB1=mk();FB2=mk();SMF=mk(480,270);bakeCloth()};

function ghostGown(c,x,y,s,t){for(let L=0;L<4;L++){const sw=Math.sin(t*1.5+L)*s*.04,sp=1+L*.18,al=[.55,.3,.2,.12][L];
  const g=c.createLinearGradient(0,y-s*.75,0,y+s*.08);g.addColorStop(0,`rgba(240,236,228,${al+.3})`);g.addColorStop(.55,`rgba(214,208,198,${al})`);g.addColorStop(1,'rgba(200,196,188,0)');c.fillStyle=g;
  c.beginPath();c.moveTo(x-s*.05,y-s*.78);c.bezierCurveTo(x-s*.15,y-s*.6,x-s*.12*sp,y-s*.4,x-s*.2*sp+sw,y-s*.2);c.bezierCurveTo(x-s*.3*sp+sw,y-s*.05,x-s*.45*sp+sw*2,y+s*.02,x-s*.5*sp+sw*2,y+s*.06);
  for(let k=0;k<=8;k++){const u=k/8;c.lineTo(lerp(x-s*.5*sp,x+s*.38*sp,u)+sw*2*(1-u)+Math.sin(t*2+k*1.7+L)*s*.03,y+s*(.04+.03*Math.sin(k*2.1+t*1.3+L)))}
  c.bezierCurveTo(x+s*.25*sp+sw,y-s*.1,x+s*.13*sp,y-s*.4,x+s*.1,y-s*.55);c.quadraticCurveTo(x+s*.12,y-s*.72,x+s*.05,y-s*.78);c.closePath();c.fill()}
 c.strokeStyle='rgba(110,104,96,.4)';c.lineWidth=Math.max(1,s*.0022);for(let k=0;k<11;k++){c.beginPath();c.moveTo(x-s*.05+k*s*.01,y-s*.56);c.bezierCurveTo(x-s*.08+k*s*.02,y-s*.4,x-s*.15+k*s*.04+Math.sin(t+k)*s*.02,y-s*.2,x-s*.4+k*s*.075+Math.sin(t*1.3+k)*s*.03,y+s*.03);c.stroke()}
 c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=Math.max(1,s*.003);c.beginPath();c.moveTo(x+s*.06,y-s*.7);c.bezierCurveTo(x+s*.12,y-s*.5,x+s*.14,y-s*.3,x+s*.3,y-s*.05);c.stroke();
 c.fillStyle=`rgba(${BL},.95)`;c.fillRect(x-s*.09,y-s*.53,s*.18,s*.025);brush(c,SP([[x+s*.05,y-s*.5],[x+s*.2,y-s*.33+Math.sin(t*2)*s*.03],[x+s*.42,y-s*.36],[x+s*.6,y-s*.24+Math.sin(t*2.4)*s*.05]],5),{w:s*.016,col:BL,a:.95,dry:.3,seed:1770,tout:.8,nb:5});
 for(let k=0;k<5;k++)wash(c,x+(k-2)*s*.15,y+s*.02,s*.2,s*.05,.12,1780+k,'200,196,188')}
function ghostHead(c,x,y,s,t,o){const fx=x,fy=y-s*.84;strands(c,[[fx,fy-s*.06],[fx-s*.06,fy+s*.1],[fx-s*.08,fy+s*.35]],10,s*.006,s*.016,'5,4,4',.95,1790,t,.6);
 c.fillStyle=gradFill(c,fx-s*.04,fy-s*.05,fx+s*.04,fy+s*.06,[[0,'rgb(246,242,234)'],[.7,'rgb(206,198,186)'],[1,'rgb(140,132,122)']]);c.beginPath();c.ellipse(fx,fy,s*.04,s*.053,0,0,7);c.fill();
 c.fillStyle='#060505';c.beginPath();c.moveTo(fx-s*.05,fy+s*.0);c.quadraticCurveTo(fx-s*.045,fy-s*.08,fx,fy-s*.072);c.quadraticCurveTo(fx+s*.05,fy-s*.08,fx+s*.048,fy+s*.0);c.quadraticCurveTo(fx+s*.03,fy-s*.05,fx+s*.005,fy-s*.05);c.quadraticCurveTo(fx-s*.03,fy-s*.055,fx-s*.05,fy+s*.0);c.fill();
 const op=o.open==null?1:o.open;for(const d of[-1,1]){c.fillStyle='#0a0808';c.beginPath();c.ellipse(fx+d*s*.016,fy,s*.01,s*.0035*(.3+op),d*.15,0,7);c.fill();c.strokeStyle='rgba(30,20,20,.6)';c.lineWidth=Math.max(.6,s*.0015);c.beginPath();c.moveTo(fx+d*s*.008,fy-s*.012);c.quadraticCurveTo(fx+d*s*.018,fy-s*.017,fx+d*s*.028,fy-s*.012);c.stroke()}
 c.fillStyle=`rgba(${BL},1)`;c.beginPath();c.ellipse(fx,fy+s*.03,s*.008,s*.0035,0,0,7);c.fill();c.fillStyle='rgba(180,40,40,.25)';for(const d of[-1,1]){c.beginPath();c.ellipse(fx+d*s*.02,fy+s*.015,s*.01,s*.006,0,0,7);c.fill()}
 if(o.tear){c.strokeStyle=`rgba(${BLL},.9)`;c.lineWidth=Math.max(1,s*.0025);c.beginPath();c.moveTo(fx-s*.016,fy+s*.004);c.quadraticCurveTo(fx-s*.019,fy+s*.03,fx-s*.017,fy+s*.05);c.stroke()}
 strands(c,[[fx+s*.03,fy-s*.05],[fx+s*.05,fy+s*.05],[fx+s*.04,fy+s*.2]],4,s*.004,s*.01,'5,4,4',1,1795,t,.3);strands(c,[[fx-s*.03,fy-s*.05],[fx-s*.05,fy+s*.05],[fx-s*.04,fy+s*.2]],4,s*.004,s*.01,'5,4,4',1,1798,t,.3);
 c.strokeStyle=`rgba(${GOLD},.8)`;c.lineWidth=Math.max(1,s*.002);c.beginPath();c.moveTo(fx-s*.02,fy-s*.07);c.lineTo(fx-s*.07,fy-s*.1);c.stroke();c.fillStyle='rgba(230,226,218,.9)';c.beginPath();c.arc(fx-s*.07,fy-s*.1,s*.005,0,7);c.fill()}

// ---------- Shen Ye: Nahaufnahme Gesicht (Hutschatten, Narbe durchs Auge, Atemmaske) ----------
function shenFace(c,x,y,s,t,o={}){c.save();c.translate(x,y);const S=s;
 // Haar hinten, weht im Wind
 strands(c,[[-S*.05,-S*.6],[-S*.5,-S*.2],[-S*1.0,S*.1]],26,S*.012,S*.035,'200,196,188',.75,5000,t,1.4);
 // Hals + Kragen
 c.fillStyle='#070606';c.beginPath();c.moveTo(-S*.35,S*.4);c.quadraticCurveTo(0,S*.35,S*.35,S*.4);c.lineTo(S*.9,S*1.2);c.lineTo(-S*.9,S*1.2);c.fill();
 // Gesicht: Haut im Mondlicht von rechts
 c.fillStyle=gradFill(c,-S*.4,0,S*.4,0,[[0,'rgb(14,11,10)'],[.55,'rgb(70,56,48)'],[1,'rgb(150,124,108)']]);c.beginPath();c.moveTo(0,-S*.55);c.bezierCurveTo(S*.36,-S*.55,S*.42,-S*.1,S*.34,S*.18);c.quadraticCurveTo(S*.2,S*.5,0,S*.52);c.quadraticCurveTo(-S*.2,S*.5,-S*.34,S*.18);c.bezierCurveTo(-S*.42,-S*.1,-S*.36,-S*.55,0,-S*.55);c.fill();
 c.globalAlpha=.25;c.drawImage(CLOTH,-S*.4,-S*.55,S*.8,S*1.1);c.globalAlpha=1;
 // Augen: scharf, rote Iris, Narbe durchs rechte Auge
 for(const d of[-1,1]){const ex=d*S*.15,ey=-S*.05;c.fillStyle='rgba(6,4,4,.9)';c.beginPath();c.moveTo(ex-S*.1,ey+S*.01);c.quadraticCurveTo(ex,ey-S*.06,ex+S*.1,ey-S*.005);c.quadraticCurveTo(ex,ey+S*.035,ex-S*.1,ey+S*.01);c.fill();
  c.fillStyle='rgb(230,40,36)';c.beginPath();c.arc(ex+d*S*.005,ey,S*.026,0,7);c.fill();c.fillStyle='#000';c.beginPath();c.ellipse(ex+d*S*.005,ey,S*.007,S*.022,0,0,7);c.fill();c.fillStyle='rgba(255,230,220,.9)';c.beginPath();c.arc(ex+d*S*.005+S*.01,ey-S*.01,S*.006,0,7);c.fill();
  glow(c,ex,ey,S*.18,'255,40,30',.35*(o.glow==null?1:o.glow));brush(c,SP([[ex-d*S*.12,ey-S*.09],[ex,ey-S*.11],[ex+d*S*.12,ey-S*.06]],4),{w:S*.03,col:'200,196,188',a:.9,dry:.4,seed:5010+d,tin:.1,tout:.5,nb:6})}
 c.strokeStyle='rgba(120,30,30,.85)';c.lineWidth=S*.012;c.beginPath();c.moveTo(S*.1,-S*.24);c.lineTo(S*.17,-S*.02);c.lineTo(S*.21,S*.14);c.stroke();c.strokeStyle='rgba(255,200,190,.35)';c.lineWidth=S*.004;c.stroke();
 // Atemmaske: schwarzes Leder, Goldkante, Lüftungsschlitze
 c.fillStyle=gradFill(c,-S*.4,0,S*.4,0,[[0,'#050404'],[.7,'#1a1716'],[1,'#3a3430']]);c.beginPath();c.moveTo(-S*.37,S*.08);c.quadraticCurveTo(0,S*.04,S*.37,S*.08);c.lineTo(S*.3,S*.38);c.quadraticCurveTo(0,S*.56,-S*.3,S*.38);c.closePath();c.fill();
 c.strokeStyle=`rgba(${GOLD},.95)`;c.lineWidth=S*.012;c.stroke();for(let k=-3;k<=3;k++){c.strokeStyle=`rgba(${GOLD},.45)`;c.lineWidth=S*.006;c.beginPath();c.moveTo(k*S*.05,S*.18);c.lineTo(k*S*.045,S*.36);c.stroke()}
 c.fillStyle=`rgba(${GOLD},.9)`;for(const d of[-1,1]){c.beginPath();c.arc(d*S*.31,S*.12,S*.018,0,7);c.fill()}
 // Haar vorne in Strähnen übers Gesicht
 for(let k=0;k<6;k++){const xx=-S*.28+k*S*.1;brush(c,SP([[xx,-S*.58],[xx-S*.08+Math.sin(t*2+k)*S*.03,-S*.32],[xx-S*.2+Math.sin(t*2.6+k)*S*.05,-S*.12+hash(k)*S*.12]],4),{w:S*.022,col:'190,184,176',a:.55,dry:.3,seed:5020+k,tin:.05,tout:.85,nb:8})}
 // Hutschatten
 const hs=c.createLinearGradient(0,-S*.6,0,-S*.05);hs.addColorStop(0,'rgba(0,0,0,.9)');hs.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=hs;c.fillRect(-S*.6,-S*.7,S*1.2,S*.7);
 c.restore();douli(c,x,y-S*.6,S*.82,1,1,o.tilt||0)}
