const fs=require('fs');const PS=[];const S=o=>PS.push(o);const P=new Proxy({},{get:()=>(()=>0)});
global.SC=P;['LK_G','LK_F','LK_V','LK_N','LK_I','LK_B','LK_M'].forEach(k=>global[k]={});global.W=1920;global.H=1080;
const src=fs.readFileSync(__dirname+'/clips/_nk_pshots.js','utf8');
new Function('S','SC','LK_G','LK_F','LK_V','LK_N','LK_I','LK_B','LK_M',src)(S,P,{},{},{},{},{},{},{});
fs.writeFileSync(__dirname+'/../vo/pilot_lines.json',JSON.stringify(PS.map((s,i)=>({i,d:s.d,say:s.say||[],sfx:s.sfx||[],intro:!!s.intro}))));
console.log(PS.length,PS.reduce((a,s)=>a+(s.say||[]).length,0));
