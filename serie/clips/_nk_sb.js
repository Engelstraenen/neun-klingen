// ===== Storyboard auf NEUN KLINGEN umstellen: neue Figuren + Figuren-Pass =====
window.MOTHER0=mother;
const LPS=()=>MOONS.length?[MOONS[0][0],MOONS[0][1]]:[W*.8,0];
const _heroFaceOld=heroFaceL;heroFaceL=function(c,x,y,s,o={}){if(o.noMask)return _heroFaceOld(c,x,y,s,o);shenFace(c,x,y+20*s,s*280,T,{})};
heroAt=function(c,x,y,s,pn,f=1,o={},ex={}){fig(c,a=>shenYe(a,rigFK(pose(pn,x,y-.46*s,f,ex),s),T,Object.assign({glow:1,drawn:/slash|crouch|guard|attack/.test(pn)?1:0},o)),{lp:LPS(),rimA:o.col?0:.55})};
asnAt=function(c,x,y,s,pn,f=1,o={}){fig(c,a=>asn(a,rigFK(pose(pn,x,y-.46*s,f),s),T,Object.assign({ph:x*.01,stitch:1},o)),{lp:LPS(),rimA:o.col?0:.55})};
ghost=function(c,x,y,s,o={}){fig(c,a=>{if(o.lantern)lantern(a,x+s*.26,y-s*.38,s*.06,1);ghostGown(a,x,y,s,T);ghostHead(a,x,y,s,T,o)},{lp:LPS(),rimA:.3,shade:.3,tex:.12,a:(o.a==null?1:o.a)*(1-(o.fade||0)*.6)})};
yan=function(c,x,y,s,o={}){fig(c,a=>mao(a,x,y,s*1.05,T,{f:o.f||1,ph:1}),{lp:LPS()});if(o.patch){c.fillStyle='#000';c.fillRect(x-s*.04,y-s*.93,s*.08,s*.012)}};
ning=function(c,x,y,s,o={}){fig(c,a=>huJiuwei(a,x,y,s,T,{fan:.75,f:o.f||1}),{lp:LPS(),rimA:.5,rimCol:'255,180,160'})};
mother=function(c,x,y,s,o={}){fig(c,a=>weide(a,x,y,s,T,o),{lp:LPS(),rimA:.45,rimCol:'255,150,130',shade:.45})};
FRM.register=function(c){c.fillStyle='#d7cbb4';c.fillRect(0,0,W,H);c.fillStyle='#1a1410';c.font='400 64px Brush';['九剑录','壹 沈夜','貳 沈夜','參 沈夜','肆 沈夜','伍 沈夜','陸 沈夜','柒 沈夜','捌 沈夜'].forEach((t,k)=>{[...t].forEach((ch,j)=>c.fillText(ch,1700-k*190,140+j*72))});
 c.save();c.strokeStyle=`rgba(${BL},1)`;c.lineWidth=10;c.beginPath();c.ellipse(1135,560,560,70,0,0,7);c.stroke();c.restore();bigText(c,'NEUN LEBEN · EIN NAME: SHEN YE',700,900,56,'180,20,24',0,'NotoSC','900')};
FRM.whisper=function(c){c.fillStyle='#050404';c.fillRect(0,0,W,H);shenFace(c,960,600,380,T,{});bigText(c,'„YE…“',1500,300,90,'230,210,200',0,'Zhi','400')};
FRM.city=function(c){nightSky(c,'#100a0a','#030303');moon(c,0,80,1560,200,.9);ridge(c,0,560,260,3,'26,20,20',1,.0016);ridge(c,200,700,240,7,'16,12,12',1,.0022,1);c.fillStyle='#050404';c.fillRect(0,900,W,H);
 heroAt(c,330,905,520,'walk',1);[1060,840,620].forEach((x,i)=>fig(c,a=>jiangshi(a,x,905,470,T,{ph:i*.9,noTal:i===1,eyes:i===1?1:0}),{lp:[1560,200]}));fig(c,a=>mao(a,1370,905,560,T,{ph:1}),{lp:[1560,200]});talisman(c,1200,300,60,130,.6,1,'敕令');groundFog(c,950,.55,'22,18,18');rainL(c)};
FRM.temple=function(c){nightSky(c,'#0b0909','#020202');moon(c,0,140,1400,230,.7);for(let k=0;k<9;k++)bamboo(c,80+k*230+(k%2)*60,18,'20,18,16',300+k,T,.7);c.fillStyle='#0a0808';c.fillRect(560,380,40,560);c.fillRect(1320,380,40,560);roofline(c,960,400,1100,240,'10,8,8',1,61);willowStrands(c,300,1600,-40,60,520,T,3100,.95);
 fig(c,a=>xiaoLing(a,960,960,640,T,{sleeves:1,open:1,eyes:.4}),{lp:[1400,230],rimA:.35,shade:.3,tex:.12});heroAt(c,1580,1000,420,'stand',-1);for(let k=0;k<4;k++)bamboo(c,-60+k*640,46,'4,4,4',400+k,T,1);rainL(c,.6)};
const _drawSB=drawScene;drawScene=function(c,t){T=2.5;_drawSB(c,t)};
