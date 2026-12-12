// ===== Gemeinsame Mathe-/Zeit-Helfer (kein Zeichenstil!) =====
const W=1080,H=1920,FPS=24,DUR=20;
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const inv=(a,b,x)=>clamp((x-a)/(b-a));
const ss=(a,b,x)=>{const t=inv(a,b,x);return t*t*(3-2*t)};
const E={
 lin:t=>t,
 io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,
 o:t=>1-Math.pow(1-t,3),
 i:t=>t*t*t,
 o5:t=>1-Math.pow(1-t,5),
 back:t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)},
 backIn:t=>{const c1=1.70158,c3=c1+1;return c3*t*t*t-c1*t*t},
 sine:t=>-(Math.cos(Math.PI*t)-1)/2,
 el:t=>t===0?0:t===1?1:Math.pow(2,-9*t)*Math.sin((t*10-0.75)*(2*Math.PI)/3)+1,
};
function hash(n){const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)}
function hash2(x,y){const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
function n1(x,seed=0){const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return lerp(hash(i+seed*57.3),hash(i+1+seed*57.3),u)}
function n2(x,y,seed=0){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);
 const a=hash2(ix+seed,iy),b=hash2(ix+1+seed,iy),c=hash2(ix+seed,iy+1),d=hash2(ix+1+seed,iy+1);return lerp(lerp(a,b,ux),lerp(c,d,ux),uy)}
function fbm(x,y,seed=0,o=4){let v=0,a=.5,f=1;for(let i=0;i<o;i++){v+=a*n2(x*f,y*f,seed+i*19);f*=2;a*=.5}return v}
// Keyframe-Interpolation: keys=[[t,val,easeName?],...]; val Zahl / Array / Objekt
function mix(a,b,t){if(typeof a==='number')return lerp(a,b,t);if(Array.isArray(a))return a.map((v,i)=>mix(v,b[i],t));const o={};for(const k in a)o[k]=(k in b)?mix(a[k],b[k],t):a[k];return o}
function key(t,keys){if(t<=keys[0][0])return keys[0][1];for(let i=0;i<keys.length-1;i++){const[k0,v0]=keys[i],[k1,v1,e]=keys[i+1];if(t<=k1){const u=(t-k0)/(k1-k0||1);return mix(v0,v1,(E[e||'io'])(u))}}return keys[keys.length-1][1]}
// Catmull-Rom-Spline -> dichte Punktliste
function spline(pts,seg=12){const o=[];for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];
 for(let j=0;j<seg;j++){const t=j/seg,t2=t*t,t3=t2*t;o.push([.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
 .5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)])}}o.push(pts[pts.length-1]);return o}
function plen(p){const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return c}
// Teilpfad 0..prog
function sub(p,a,b){const c=plen(p),L=c[c.length-1],A=a*L,B=b*L,o=[];for(let i=0;i<p.length;i++){if(c[i]>=A&&c[i]<=B)o.push(p[i])}
 if(o.length<2&&p.length>1){const i=Math.min(p.length-2,Math.max(0,Math.floor(a*(p.length-1))));return[p[i],p[i+1]]}return o}
// ===== Skelett (Vorwärtskinematik) – nur Gelenkpositionen, jeder Clip zeichnet selbst =====
const D2R=Math.PI/180;
function rigFK(P,h){const f=P.f||1,up=a=>[Math.sin(a*D2R)*f,-Math.cos(a*D2R)],dn=a=>[Math.sin(a*D2R)*f,Math.cos(a*D2R)];
 const add=(p,d,l)=>[p[0]+d[0]*l*h,p[1]+d[1]*l*h];const J={};J.hip=[P.x,P.y];J.chest=add(J.hip,up(P.torso),.29);J.neck=add(J.chest,up(P.torso+P.head*.5),.05);
 J.head=add(J.neck,up(P.torso+P.head),.075);J.shF=add(J.chest,dn(P.torso+90),.035);J.shB=add(J.chest,dn(P.torso-90),.035);
 J.elF=add(J.shF,dn(P.sF),.155);J.haF=add(J.elF,dn(P.sF+P.eF),.15);J.elB=add(J.shB,dn(P.sB),.155);J.haB=add(J.elB,dn(P.sB+P.eB),.15);
 J.hpF=add(J.hip,dn(P.torso+90),.03);J.hpB=add(J.hip,dn(P.torso-90),.03);
 J.knF=add(J.hpF,dn(P.hF),.23);J.ftF=add(J.knF,dn(P.hF+P.kF),.23);J.knB=add(J.hpB,dn(P.hB),.23);J.ftB=add(J.knB,dn(P.hB+P.kB),.23);
 J.a={torso:P.torso,head:P.head,uF:P.sF,lF:P.sF+P.eF,uB:P.sB,lB:P.sB+P.eB,tF:P.hF,cF:P.hF+P.kF,tB:P.hB,cB:P.hB+P.kB,blade:P.blade||0};J.f=f;J.h=h;return J}
const POSE0={x:0,y:0,f:1,torso:0,head:0,sF:10,eF:-10,sB:-8,eB:-10,hF:6,kF:-4,hB:-6,kB:-4,blade:0};
function P(o){return Object.assign({},POSE0,o)}
function shake(t,amp,seed=1){return[(n1(t*28,seed)-.5)*2*amp,(n1(t*28,seed+9)-.5)*2*amp]}
