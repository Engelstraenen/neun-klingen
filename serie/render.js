// node render.js <clip> mp4 [startFrame endFrame]   |  node render.js <clip> stills t1,t2,...
const {chromium}=require('playwright');const {spawn}=require('child_process');const fs=require('fs');const path=require('path');
const D=__dirname;const clip=process.argv[2],mode=process.argv[3];const LAND=!!process.env.LAND;const CW=LAND?1920:1080,CH=LAND?1080:1920;const LIB=LAND?'lib16.js':'lib.js';
const fonts=[['Brush','MaShanZheng-Regular.ttf'],['Bangers','Bangers-Regular.ttf'],['NotoSC','NotoSansSC[wght].ttf'],['Kuaile','ZCOOLKuaiLe-Regular.ttf'],['Zhi','ZhiMangXing-Regular.ttf']];
const html=`<!doctype html><html><head><meta charset="utf-8"><style>${fonts.map(([n,f])=>`@font-face{font-family:'${n}';src:url('file://${D}/fonts/${f}');}`).join('')}body{margin:0;background:#000}</style></head><body>
<canvas id=c width=${CW} height=${CH}></canvas><script charset="utf-8" src="file://${D}/${LIB}"></script><script charset="utf-8" src="file://${D}/clips/${clip}.js"></script><script>
const cv=document.getElementById('c'),cx=cv.getContext('2d');const buf=document.createElement('canvas');buf.width=${CW};buf.height=${CH};const bx=buf.getContext('2d');
window.frameAt=function(t){const n=(window.blurSamples?blurSamples(t):1);if(n<=1){cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.globalCompositeOperation='source-over';cx.filter='none';drawScene(cx,t);if(window.postFX)postFX(cx,t);return}
 const sh=(window.SHUTTER||0.6)/24;for(let k=0;k<n;k++){const tk=t+(k/(n-1)-.5)*sh;bx.setTransform(1,0,0,1,0,0);bx.globalAlpha=1;bx.globalCompositeOperation='source-over';bx.filter='none';drawScene(bx,tk);
 cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation='source-over';cx.filter='none';cx.globalAlpha=1/(k+1);cx.drawImage(buf,0,0)}cx.globalAlpha=1;if(window.postFX)postFX(cx,t)};
</script></body></html>`;
(async()=>{const tmp=path.join(D,`_${clip}.html`);fs.writeFileSync(tmp,html);
 const b=await chromium.launch({args:['--allow-file-access-from-files','--disable-web-security']});const pg=await b.newPage({viewport:{width:CW,height:CH}});
 pg.on('console',m=>console.log('[page]',m.text()));pg.on('pageerror',e=>console.log('[err]',e.message));
 await pg.goto('file://'+tmp);await pg.evaluate(async(f)=>{for(const[n]of f){await document.fonts.load(`40px '${n}'`,'墨雨暗巷侠刃屋上ダッ ABC')}if(window.init)await init()},fonts);
 const grab=async t=>{const d=await pg.evaluate(t=>{frameAt(t);return document.getElementById('c').toDataURL('image/jpeg',0.96)},t);return Buffer.from(d.split(',')[1],'base64')};
 if(mode==='stills'){for(const s of process.argv[4].split(',')){const t=+s;fs.writeFileSync(path.join(D,'stills',`${clip}_${s}.jpg`),await grab(t));}console.log('stills done');}
 else{const s=+(process.argv[4]||0),e=+(process.argv[5]||480);const out=path.join(D,'out',`${clip}_${s}_${e}.mp4`);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','24','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','slow','-crf','16','-pix_fmt','yuv420p','-r','24','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
  const t0=Date.now();for(let f=s;f<e;f++){const j=await grab(f/24);if(!ff.stdin.write(j))await new Promise(r=>ff.stdin.once('drain',r));if(f%24===0)console.log(clip,'frame',f,((Date.now()-t0)/1000).toFixed(0)+'s')}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('done',out)}
 await b.close()})();
