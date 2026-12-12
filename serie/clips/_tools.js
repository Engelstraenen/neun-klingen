// ===== gemeinsame Werkzeuge aus Clip 1 (Pinsel) und Clip 2 (Raster/Feder) =====
const INK='8,7,6',PALE='222,214,196',RED='160,16,20';const K='#070606',WH='#e8e0cf';const TONES={};
const mk=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// ---------- Pinsel-Engine: Borsten, Druck, Trockenpinsel ----------
function ribbon(c,PT,NM,HW,off,sc,a,b){if(b-a<1)return;c.beginPath();for(let i=a;i<=b;i++){const o=off*HW[i]+HW[i]*sc;c.lineTo(PT[i][0]+NM[i][0]*o,PT[i][1]+NM[i][1]*o)}
 for(let i=b;i>=a;i--){const o=off*HW[i]-HW[i]*sc;c.lineTo(PT[i][0]+NM[i][0]*o,PT[i][1]+NM[i][1]*o)}c.closePath();c.fill()}
function resamp(p,st){const o=[p[0]];let acc=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];const d=Math.hypot(b[0]-a[0],b[1]-a[1]);let u=st-acc;while(u<=d){o.push([lerp(a[0],b[0],u/d),lerp(a[1],b[1],u/d)]);u+=st}acc=d-(u-st)}o.push(p[p.length-1]);return o}
function brush(c,pts,o){const prog=o.prog==null?1:o.prog;if(prog<=0.001||pts.length<2)return;pts=resamp(pts,Math.max(3,Math.min(9,o.w*.25)));const cum=plen(pts),L=cum[cum.length-1];if(L<1)return;const end=prog*L;
 const w=o.w,col=o.col||INK,A=o.a==null?.9:o.a,dry=o.dry==null?.3:o.dry,seed=o.seed||1,tin=o.tin==null?.1:o.tin,tout=o.tout==null?.3:o.tout;
 const PT=[],NM=[],HW=[],S=[];
 for(let i=0;i<pts.length;i++){let p=pts[i],ci=cum[i];if(ci>end){if(i===0)break;const f=(end-cum[i-1])/(ci-cum[i-1]||1);p=[lerp(pts[i-1][0],p[0],f),lerp(pts[i-1][1],p[1],f)];ci=end}
  const i0=Math.max(0,i-1),i1=Math.min(pts.length-1,i+1);let dx=pts[i1][0]-pts[i0][0],dy=pts[i1][1]-pts[i0][1];const d=Math.hypot(dx,dy)||1;
  const s=ci/L;let pr=Math.pow(Math.min(1,s/tin),.55)*Math.pow(Math.min(1,(1-s)/tout),.75);if(o.blunt)pr=lerp(o.blunt,1,pr);if(o.press)pr*=o.press(s);pr*=.82+.36*n1(ci*.018,seed);
  PT.push(p);NM.push([-dy/d,dx/d]);HW.push(w*.5*Math.max(pr,.05));S.push(s);if(ci>=end)break}
 const n=PT.length-1;if(n<1)return;
 c.fillStyle=`rgba(${col},${A*(o.wet==null?.5:o.wet)})`;ribbon(c,PT,NM,HW,0,.8,0,n);
 const nb=o.nb||Math.max(6,Math.min(30,Math.round(w/2)));const gf=o.gf||.11;
 for(let b=0;b<nb;b++){let off=-1+2*(b+.5)/nb+(hash(b*7.3+seed)-.5)*1.2/nb;const bw=1.35/nb,fr=1+hash(b*3.1+seed)*1.5,ba=A*(.35+.45*hash(b*5.7+seed*2));
  c.fillStyle=`rgba(${col},${ba})`;let st=-1;
  for(let i=0;i<=n;i++){const gap=n1(cum[Math.min(i,cum.length-1)]*gf*fr/(1+w*.004)+b*3.7,seed+b)<dry*(o.even?.8:(.15+.95*S[i]))*(.55+Math.abs(off)*.8);
   if(!gap&&st<0)st=i;if((gap||i===n)&&st>=0){ribbon(c,PT,NM,HW,off,bw,st,gap?i-1:i);st=-1}}}
 if(prog<1&&o.tip!==false){const p=PT[n];c.fillStyle=`rgba(${col},${A*.5})`;c.beginPath();c.arc(p[0],p[1],HW[n]*.9+1,0,7);c.fill()}}
const SP=(pts,seg)=>spline(pts,seg||10);
function wash(c,x,y,rx,ry,a,seed,col=INK,rot=0){c.save();c.translate(x,y);c.rotate(rot);for(let k=0;k<3;k++){const g=c.createRadialGradient(0,0,0,0,0,1);
 c.beginPath();for(let i=0;i<=40;i++){const th=i/40*Math.PI*2,r=1+.32*(n1(th*1.7+k*3,seed)-.5)*2+.1*(n1(th*5,seed+3)-.5);c.lineTo(Math.cos(th)*rx*r*(1+k*.06),Math.sin(th)*ry*r*(1+k*.06))}
 c.closePath();c.fillStyle=`rgba(${col},${a*[.55,.3,.18][k]})`;c.fill();if(k===0){c.strokeStyle=`rgba(${col},${a*.35})`;c.lineWidth=2.5;c.stroke()}}c.restore()}
function splat(c,x,y,n,r,seed,a=.9,dx=0,dy=0){const R=rng(seed);for(let i=0;i<n;i++){const ang=R()*7,d=Math.pow(R(),.6)*r,s=(1-d/r)*9*R()+1.2;
 c.fillStyle=`rgba(${INK},${a})`;c.beginPath();c.ellipse(x+Math.cos(ang)*d+dx*R(),y+Math.sin(ang)*d*.6+dy*R(),s,s*(.6+R()*.5),ang,0,7);c.fill()}}
function wipe(c,t,t0){const u=(t-t0)/.5;if(u<=0||u>=1)return;const pts=SP([[-500,2300],[200,1300],[800,700],[1600,-400]],10);const a=E.io(Math.min(1,u*2)),b=E.io(Math.max(0,u*2-1));
 c.save();c.setTransform(1,0,0,1,0,0);const s=sub(pts,b,a);if(s.length>1)brush(c,s,{w:1900,a:1,dry:.12,seed:500+t0*10|0,tin:.01,tout:.02,wet:.9,nb:22,tip:false});c.restore()}
function makeTone(r,sp=10,ang=45){const s=Math.ceil(sp*Math.SQRT2*2);const cv=mk(sp,sp),c=cv.getContext('2d');c.fillStyle=K;c.beginPath();c.arc(sp/2,sp/2,r,0,7);c.fill();
 if(r>sp*.5){c.beginPath();for(const[x,y]of[[0,0],[sp,0],[0,sp],[sp,sp]])c.arc(x,y,r*.35,0,7);c.fill()}return cv}
function tone(c,lvl){const p=c.createPattern(TONES[lvl],'repeat');const m=new DOMMatrix();m.rotateSelf(45);p.setTransform(m);return p}
// Verlaufsraster: Punktgröße folgt Funktion
function gtone(c,x0,y0,x1,y1,fn,sp=10,col=K){c.fillStyle=col;c.beginPath();for(let y=y0;y<y1;y+=sp*.7071){const row=Math.round((y-y0)/(sp*.7071));for(let x=x0+(row%2)*sp*.5;x<x1;x+=sp){const v=fn(x,y);if(v<=.02)continue;const r=Math.sqrt(v)*sp*.62;c.moveTo(x+r,y);c.arc(x,y,r,0,7)}}c.fill()}
// G-Feder: spitz zulaufender Strich als Fläche
function pen(c,pts,w,ti=.3,to=.3,col=K){if(pts.length<2)return;const cum=plen(pts),L=cum[cum.length-1]||1;const Lf=[],Rt=[];
 for(let i=0;i<pts.length;i++){const s=cum[i]/L;const i0=Math.max(0,i-1),i1=Math.min(pts.length-1,i+1);let dx=pts[i1][0]-pts[i0][0],dy=pts[i1][1]-pts[i0][1];const d=Math.hypot(dx,dy)||1;
  const hw=w*.5*Math.min(1,ti>0?s/ti:1,to>0?(1-s)/to:1)+.25;Lf.push([pts[i][0]-dy/d*hw,pts[i][1]+dx/d*hw]);Rt.push([pts[i][0]+dy/d*hw,pts[i][1]-dx/d*hw])}
 c.fillStyle=col;c.beginPath();Lf.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));for(let i=Rt.length-1;i>=0;i--)c.lineTo(...Rt[i]);c.closePath();c.fill()}

function poly(c,pts,fill,stroke,lw){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.lineJoin='round';c.stroke()}}
function capsule(c,A,B,ra,rb,fill,sep){const a=Math.atan2(B[1]-A[1],B[0]-A[0]);c.beginPath();c.arc(A[0],A[1],ra,a+Math.PI/2,a-Math.PI/2);c.arc(B[0],B[1],rb,a-Math.PI/2,a+Math.PI/2);c.closePath();
 if(sep){c.strokeStyle=WH;c.lineWidth=sep;c.stroke()}c.fillStyle=fill;c.fill()}
// Speedlines
function radial(c,cx,cy,r0,r1,n,seed,wmax=10,inner=null){const R=rng(seed);for(let i=0;i<n;i++){const a=R()*Math.PI*2,ra=r0*(.7+R()*.6),rb=r1;const w=1+R()*wmax;
 const x0=cx+Math.cos(a)*ra,y0=cy+Math.sin(a)*ra,x1=cx+Math.cos(a)*rb,y1=cy+Math.sin(a)*rb;const nx=-Math.sin(a)*w,ny=Math.cos(a)*w;c.fillStyle=K;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1+nx,y1+ny);c.lineTo(x1-nx,y1-ny);c.fill()}}
function parallel(c,x0,y0,x1,y1,ang,n,seed,wmax=6){const R=rng(seed);const dx=Math.cos(ang),dy=Math.sin(ang);for(let i=0;i<n;i++){const x=lerp(x0,x1,R()),y=lerp(y0,y1,R());const L=80+R()*420,w=.6+R()*wmax;
 c.fillStyle=K;c.beginPath();c.moveTo(x,y);c.lineTo(x+dx*L*.5-dy*w,y+dy*L*.5+dx*w);c.lineTo(x+dx*L,y+dy*L);c.lineTo(x+dx*L*.5+dy*w*.3,y+dy*L*.5-dx*w*.3);c.fill()}}
// Lautwort
function sfx(c,txt,x,y,size,rot,prog,font='Bangers',skew=0){if(prog<=0)return;const s=E.back(clamp(prog*1.4))*1;c.save();c.translate(x,y);c.rotate(rot);c.transform(1,0,skew,1,0,0);c.scale(s,s);
 c.font=`${size}px ${font}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=K;c.lineWidth=size*.2;c.strokeText(txt,0,0);c.fillStyle=WH;c.fillText(txt,0,0);c.lineWidth=size*.035;c.strokeText(txt,0,0);c.restore()}
