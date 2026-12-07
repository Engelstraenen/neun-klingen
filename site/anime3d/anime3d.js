/* NEUN KLINGEN · 九剑 — 14-Sekunden-Kungfupunk-Anime komplett im Code (three.js, keine Bild- oder Modelldateien).
   Machart wie die Code-Anime-Reels (eine HTML-Datei, three.js, Licht, Nebel, Tausende Teilchen), Inhalt dunkles Wuxia.
   1  0.0–4.5  Kranfahrt durch den Regen in den Tempelhof: Mond, Lichtstrahlen, Laternen, Zahnrad-Turm, Dampf
   2  4.5–8.2  unten vor Shen Ye: Hutschatten, rote Augen glühen, Messing-Arm, Klinge wird gezogen (Funken)
   3  8.2–11.6 Hieb: Blitz, 2.000 Talismane brechen aus dem Siegelkreis, Zeitlupe, Tusche-Modus, sie formen einen Geisterdrachen
   4 11.6–14.0 Titel 九剑 · NEUN KLINGEN vor dem Drachen
   Alles ist eine reine Funktion der Zeit t (NKfilm(t) rendert jedes Bild deterministisch). */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';

const LEN = 14;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const sm = (t) => t * t * (3 - 2 * t);
const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eo = (t) => 1 - Math.pow(1 - t, 3);
const h1 = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const warp = (t) => (t < 8.6 ? t : t < 9.6 ? 8.6 + (t - 8.6) * 0.25 : 8.85 + (t - 9.6)); // Zeitlupe 8.6–9.6

/* ---------- Renderer, Szene ---------- */
const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1226);
scene.fog = new THREE.FogExp2(0x1d2a48, 0.022);
{ const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'varying vec3 vP; float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); } void main(){ float y=clamp(vP.y,0.,1.); vec3 c=mix(vec3(.16,.24,.42), vec3(.03,.05,.13), pow(y,.55)); vec3 q=floor(vP*420.); float st=step(.9975,h(q))*smoothstep(.05,.4,y); gl_FragColor=vec4(c+st*.9,1.); }' }));
  scene.add(sky); scene.userData.sky = sky; }
const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 500);
scene.add(camera);

/* ---------- Texturen aus Code ---------- */
function ctex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
const stoneTex = ctex(512, 512, (g, w, h) => {
  g.fillStyle = '#2a2b2e'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = 34 + h1(x * 9 + y) * 22; g.fillStyle = `rgb(${v},${v},${v + 3})`; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); }
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(0,0,0,${h1(i) * 0.25})`; g.fillRect(h1(i + 1) * w, h1(i + 2) * h, 2, 2); }
}, [14, 14]);
const roughTex = ctex(512, 512, (g, w, h) => { g.fillStyle = '#555'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { const r = 20 + h1(i) * 70, x = h1(i + 3) * w, y = h1(i + 4) * h, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, '#111'); gr.addColorStop(1, 'rgba(85,85,85,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } }, [6, 6]);
roughTex.colorSpace = THREE.NoColorSpace;
const woodTex = ctex(256, 256, (g, w, h) => { g.fillStyle = '#3a1612'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(0,0,0,${0.1 + h1(i) * 0.25})`; g.fillRect(h1(i + 7) * w, 0, 1 + h1(i) * 3, h); } }, [2, 1]);
const tileTex = ctex(256, 256, (g, w, h) => { g.fillStyle = '#1d1f23'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { g.fillStyle = '#2c2f35'; g.fillRect(x, 0, 6, h); g.fillStyle = '#0c0d0f'; g.fillRect(x + 12, 0, 3, h); } }, [6, 6]);
const paperTex = ctex(96, 256, (g, w, h) => {
  g.fillStyle = '#e2cf98'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#9e1a17'; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
  g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2, 24); g.lineTo(w / 2, h - 30);
  for (let k = 0; k < 6; k++) { const y = 40 + k * 32; g.moveTo(22, y); g.lineTo(w - 22, y + 6); }
  g.moveTo(24, h - 60); g.quadraticCurveTo(w / 2, h - 20, w - 24, h - 64); g.stroke();
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(90,60,20,${h1(i) * 0.12})`; g.fillRect(h1(i + 5) * w, h1(i + 6) * h, 2, 2); }
});
const softTex = ctex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });

/* ---------- Licht ---------- */
scene.add(new THREE.HemisphereLight(0x3a4a68, 0x0a0a0c, 0.9));
const moonL = new THREE.DirectionalLight(0xa9bde0, 2.2); moonL.position.set(-14, 26, -40); moonL.target.position.set(0, 0, 0); scene.add(moonL, moonL.target);
moonL.castShadow = true; moonL.shadow.mapSize.set(2048, 2048); Object.assign(moonL.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 10, far: 90 }); moonL.shadow.bias = -0.0004; moonL.shadow.normalBias = 0.02;
const rim = new THREE.SpotLight(0xff3a28, 40, 30, 0.5, 0.6, 1.6); rim.position.set(3.5, 3.2, 4.5); rim.target.position.set(0, 1.4, 0); scene.add(rim, rim.target);
const lampLights = [[-6, 4, 2], [6, 4, 2], [-5, 4, -7], [5, 4, -7]].map((p) => { const l = new THREE.PointLight(0xff5a2a, 22, 16, 1.8); l.position.set(...p); scene.add(l); return l; });
const flashL = new THREE.PointLight(0xdfe8ff, 0, 40, 1.5); flashL.position.set(0, 2, -1); scene.add(flashL);

/* ---------- Materialien ---------- */
const grad = (() => { const d = new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (o) => new THREE.MeshToonMaterial(Object.assign({ gradientMap: grad }, o));
const M = {
  ground: toon({ map: stoneTex, color: 0x9aa3b8 }),
  wood: toon({ map: woodTex, color: 0xd07060 }),
  roof: toon({ map: tileTex, color: 0x8a96b8, side: THREE.DoubleSide }),
  stone: toon({ color: 0x5a6078 }),
  brass: toon({ color: 0xe0a85a, emissive: 0x2a1500 }),
  darkBrass: toon({ color: 0x8a6436 }),
  window: new THREE.MeshBasicMaterial({ color: 0xffb066 }),
  lantern: toon({ color: 0xc81e14, emissive: 0xff4a20, emissiveIntensity: 1.1 }),
  black: toon({ color: 0x1a1a22 }),
  cloth: toon({ color: 0x1c1d26, side: THREE.DoubleSide }),
  cloth2: toon({ color: 0x2a2c38, side: THREE.DoubleSide }),
  red: toon({ color: 0xc0141a, side: THREE.DoubleSide, emissive: 0x300000 }),
  hat: toon({ color: 0x6a5434, side: THREE.DoubleSide }),
  skin: toon({ color: 0x6a5446 }),
  hair: toon({ color: 0x050506, side: THREE.DoubleSide }),
  steel: toon({ color: 0xe8eef6, emissive: 0x223044 }),
  eye: new THREE.MeshBasicMaterial({ color: 0xff2a1a }),
};

/* ---------- Bausteine ---------- */
function add(geo, mat, parent = scene, pos, shadow = false) { const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); if (shadow) { m.castShadow = true; m.receiveShadow = true; } parent.add(m); return m; }
function roofGeo(w, d, h, lift) { // Walmdach mit geschwungenen Flächen und hochgezogenen Ecken
  const g = new THREE.PlaneGeometry(w, d, 36, 36); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const mx = Math.abs(p.getX(i)) / (w / 2), mz = Math.abs(p.getZ(i)) / (d / 2), m = Math.max(mx, mz); p.setY(i, h * Math.pow(1 - m, 1.8) + lift * Math.pow(Math.min(mx, mz), 5) * Math.pow(m, 6)); }
  g.computeVertexNormals(); return g;
}
function hall(x, z, w, d, tiers, rotY, s = 1) { // Pagode/Halle mit Säulen, Fensterlicht und Dächern
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(s); scene.add(g);
  add(new THREE.BoxGeometry(w + 1.2, 0.6, d + 1.2), M.stone, g, [0, 0.3, 0]);
  let y = 0.6;
  for (let k = 0; k < tiers; k++) {
    const ww = w * (1 - k * 0.18), dd = d * (1 - k * 0.18), hh = k ? 2.2 : 3.4;
    add(new THREE.BoxGeometry(ww, hh, dd), M.wood, g, [0, y + hh / 2, 0]);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.CylinderGeometry(0.16, 0.18, hh, 10), M.wood, g, [sx * ww / 2, y + hh / 2, sz * dd / 2]);
    const win = add(new THREE.PlaneGeometry(ww * 0.6, hh * 0.18), M.window, g, [0, y + hh * 0.55, dd / 2 + 0.02]);
    const win2 = win.clone(); win2.position.z = -dd / 2 - 0.02; win2.rotation.y = Math.PI; g.add(win2);
    y += hh;
    const r = add(roofGeo(ww * 1.55, dd * 1.55, 1.6 - k * 0.2, 0.9), M.roof, g, [0, y - 0.1, 0]); r.receiveShadow = true;
    y += 0.5;
  }
  add(new THREE.CylinderGeometry(0.04, 0.12, 2.2, 8), M.darkBrass, g, [0, y + 1, 0]);
  return g;
}

/* ---------- Welt: Tempelhof ---------- */
const ground = add(new THREE.PlaneGeometry(220, 220), M.ground); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
hall(0, -19, 14, 8, 3, 0);          // Haupthalle
hall(-15, -5, 10, 6, 1, Math.PI / 2); hall(15, -5, 10, 6, 1, -Math.PI / 2); // Seitenhallen
hall(-34, -46, 7, 7, 5, 0.3, 1.2); hall(30, -52, 7, 7, 4, -0.2, 1.1); hall(-22, 20, 9, 6, 2, Math.PI, 1); hall(22, 22, 9, 6, 2, Math.PI, 1);
// Tor (Paifang) hinter der Kamera der Nahaufnahme
{ const g = new THREE.Group(); g.position.set(0, 0, 15); scene.add(g); for (const sx of [-1, 1]) add(new THREE.CylinderGeometry(0.35, 0.4, 7, 12), M.wood, g, [sx * 4, 3.5, 0]); add(new THREE.BoxGeometry(10, 0.7, 0.8), M.wood, g, [0, 6.2, 0]); add(roofGeo(11.5, 2.2, 0.8, 0.6), M.roof, g, [0, 6.6, 0]); }
// Zahnrad-Turm (Kungfupunk)
const gearG = new THREE.Group(); gearG.position.set(13, 11, -24); scene.add(gearG);
add(new THREE.BoxGeometry(3, 22, 3), M.stone, scene, [13, 0, -26.5]).position.y = 11;
{ const ring = add(new THREE.TorusGeometry(3.2, 0.45, 12, 48), M.brass, gearG); for (let i = 0; i < 18; i++) { const tb = add(new THREE.BoxGeometry(0.7, 0.8, 0.6), M.brass, gearG); const a = i / 18 * Math.PI * 2; tb.position.set(Math.cos(a) * 3.75, Math.sin(a) * 3.75, 0); tb.rotation.z = a; } for (let i = 0; i < 6; i++) { const sp = add(new THREE.BoxGeometry(0.25, 6.2, 0.3), M.darkBrass, gearG); sp.rotation.z = i / 6 * Math.PI; } add(new THREE.CylinderGeometry(0.7, 0.7, 0.8, 16), M.brass, gearG).rotation.x = Math.PI / 2; void ring; }
const gear2 = gearG.clone(); gear2.scale.setScalar(0.5); gear2.position.set(16.6, 7.8, -24); scene.add(gear2);
// Messingrohre mit Ventilen an den Seitenhallen
const vents = [];
for (const sx of [-1, 1]) { const px = sx * 11.6; add(new THREE.CylinderGeometry(0.22, 0.22, 10, 12), M.brass, scene, [px, 1.4, -5]).rotation.x = Math.PI / 2; for (let k = 0; k < 3; k++) { add(new THREE.CylinderGeometry(0.32, 0.32, 0.3, 12), M.darkBrass, scene, [px, 1.4, -8.5 + k * 3.5]).rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.1, 0.1, 1.4, 8), M.brass, scene, [px, 2.1, -8.5 + k * 3.5]); vents.push(V(px, 2.8, -8.5 + k * 3.5)); } }
vents.push(V(13, 22.4, -26.5), V(-6, 9.5, -19));
// Mond
const moon = add(new THREE.CircleGeometry(9, 48), new THREE.MeshBasicMaterial({ color: 0xf4f0e6, fog: false }), scene, [-40, 70, -190]); moon.lookAt(0, 0, 0);
const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0x9fb2d6, transparent: true, opacity: 0.55, fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); moonGlow.position.copy(moon.position); moonGlow.scale.set(90, 90, 1); scene.add(moonGlow);

const cloudTex = ctex(512, 256, (g, w, h) => { for (let i = 0; i < 26; i++) { const x = 60 + h1(i + 900) * 390, y = 150 - Math.sin((x - 60) / 390 * Math.PI) * 70 + h1(i + 901) * 30, r = 34 + h1(i + 902) * 46; const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); gr.addColorStop(0, '#c9d6f2'); gr.addColorStop(0.45, '#56658f'); gr.addColorStop(1, '#2a3558'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
const clouds = []; for (let i = 0; i < 16; i++) { const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.85, fog: false, depthWrite: false })); const sc = 40 + h1(i + 910) * 50; c.scale.set(sc * 2, sc, 1); c.userData = { x: (h1(i + 911) - 0.5) * 360, y: 45 + h1(i + 912) * 60, z: -170 - h1(i + 913) * 60 }; scene.add(c); clouds.push(c); }
/* ---------- Volumenlicht ---------- */
const shaftMat = (col, op) => new THREE.ShaderMaterial({
  uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(col) }, uO: { value: op } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: 'uniform float uT; uniform vec3 uC; uniform float uO; varying vec3 vN; varying vec3 vV; varying vec2 vUv; varying vec3 vW; void main(){ float f=pow(abs(dot(vN,vV)),2.5); float l=smoothstep(0.,0.4,vUv.y)*smoothstep(1.,0.85,vUv.y); float d=0.75+0.25*sin(vW.y*2.1+vW.x*1.3+uT*0.8)*sin(vW.z*1.7-uT*0.6); gl_FragColor=vec4(uC, f*l*d*uO); }',
});
const shafts = [];
for (let i = 0; i < 5; i++) { const m = shaftMat(0xaabbdd, 0.16); const s = add(new THREE.CylinderGeometry(0.6 + i * 0.3, 3.2 + h1(i) * 2, 46, 32, 1, true), m); s.position.set(-6 + i * 3.4, 18, -16 + i * 1.5); s.lookAt(-40, 70, -190); s.rotateX(Math.PI / 2); s.position.add(V(0, 0, 0)); shafts.push(m); }
for (const l of lampLights) { const m = shaftMat(0xff4a22, 0.22); const s = add(new THREE.CylinderGeometry(0.15, 1.8, 4, 24, 1, true), m); s.position.set(l.position.x, l.position.y - 2, l.position.z); shafts.push(m); }

/* ---------- Laternen ---------- */
const lanterns = [];
[[-12, 5.2, 2, 12, 5.2, 2], [-11, 5.4, -7, 11, 5.4, -7], [-10, 6, 9, 10, 6, 9]].forEach(([x0, y0, z0, x1, y1, z1], si) => {
  const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(V(lerp(x0, x1, u), lerp(y0, y1, u) - Math.sin(u * Math.PI) * 1.1, lerp(z0, z1, u))); }
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x050505 })));
  for (let k = 1; k < 7; k++) { const u = k / 7, p = pts[Math.round(u * 20)]; const piv = new THREE.Group(); piv.position.copy(p); scene.add(piv);
    const body = add(new THREE.SphereGeometry(0.34, 16, 12), M.lantern, piv, [0, -0.6, 0]); body.scale.y = 1.3;
    add(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12), M.black, piv, [0, -0.15, 0]); add(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12), M.black, piv, [0, -1.05, 0]);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0xff3a1c, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending })); glow.position.y = -0.6; glow.scale.set(2.4, 2.4, 1); piv.add(glow);
    const refl = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0xff3018, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending })); refl.position.set(p.x, 0.05, p.z); refl.scale.set(0.7, 4.5, 1); scene.add(refl); // Spiegelung auf nassem Stein
    lanterns.push({ piv, ph: si * 3 + k }); }
});

/* ---------- Partikel-Shader (Regen, Dampf, Funken, Spritzer) ---------- */
const N_RAIN = 9000;
const rain = (() => {
  const pos = new Float32Array(N_RAIN * 6), seed = new Float32Array(N_RAIN * 6), end = new Float32Array(N_RAIN * 2);
  for (let i = 0; i < N_RAIN; i++) for (let e = 0; e < 2; e++) { seed.set([h1(i * 3 + 1), h1(i * 3 + 2), h1(i * 3 + 3)], (i * 2 + e) * 3); end[i * 2 + e] = e; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3)); g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uCam: { value: V(0, 0, 0) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'uniform float uT; uniform vec3 uCam; attribute vec3 aSeed; attribute float aEnd; varying float vA; void main(){ vec3 box=vec3(44.,26.,44.); vec3 p=uCam+mod(aSeed*box-vec3(uT*3.,uT*26.,0.)-uCam,box)-box*.5; p.y=max(p.y,0.); p+=aEnd*vec3(.12,.95,0.)*(0.5+aSeed.x*.5); vA=(1.-aEnd)*.55+.1; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }',
    fragmentShader: 'varying float vA; void main(){ gl_FragColor=vec4(.72,.78,.88,vA*.42); }' });
  const l = new THREE.LineSegments(g, m); l.frustumCulled = false; scene.add(l); return m;
})();
function points(n, vs, fs, uni, blending = THREE.AdditiveBlending) {
  const pos = new Float32Array(n * 3), seed = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) seed.set([h1(i * 4 + 11), h1(i * 4 + 12), h1(i * 4 + 13), h1(i * 4 + 14)], i * 4);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.BufferAttribute(seed, 4));
  const m = new THREE.ShaderMaterial({ uniforms: Object.assign({ uT: { value: 0 }, uPR: { value: 1 }, uTex: { value: softTex } }, uni), vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, blending });
  const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p); return m;
}
const steamM = points(900,
  `uniform float uT; uniform float uPR; uniform vec3 uV[8]; attribute vec4 aS; varying float vA; void main(){ int vi=int(aS.w*8.); vec3 o=uV[0]; for(int i=0;i<8;i++){ if(i==vi) o=uV[i]; } float k=fract(aS.x+uT*.22); vec3 p=o+vec3(sin(k*5.+aS.y*9.)*.6+k*2.2, k*6.5, cos(k*4.+aS.z*9.)*.6); vec4 mv=modelViewMatrix*vec4(p,1.); vA=sin(k*3.14159)*.22; gl_PointSize=(80.+k*420.)*uPR/-mv.z; gl_Position=projectionMatrix*mv; }`,
  'uniform sampler2D uTex; varying float vA; void main(){ float a=texture2D(uTex,gl_PointCoord).a; gl_FragColor=vec4(.62,.66,.72,a*vA); }',
  { uV: { value: vents.slice(0, 8) } }, THREE.NormalBlending);
const splashM = points(1400,
  'uniform float uT; uniform float uPR; uniform vec3 uCam; attribute vec4 aS; varying float vK; void main(){ float k=fract(aS.z+uT*1.7); vec3 p=vec3(uCam.x+(aS.x-.5)*36., .03, uCam.z+(aS.y-.5)*36.); vec4 mv=modelViewMatrix*vec4(p,1.); vK=k; gl_PointSize=(4.+k*40.)*uPR/-mv.z*6.; gl_Position=projectionMatrix*mv; }',
  'varying float vK; void main(){ vec2 c=gl_PointCoord-.5; float r=length(c); float ring=smoothstep(.5,.42,r)*smoothstep(.3,.42,r); gl_FragColor=vec4(.7,.76,.86,ring*(1.-vK)*.35); }',
  { uCam: { value: V(0, 0, 0) } });
function sparkSys(n) { // Funken: Ursprung, Startzeit, Richtung, Streuung; reine Funktion der Zeit
  return points(n,
    'uniform float uT; uniform float uPR; uniform vec3 uO; uniform vec3 uDir; uniform float uStart; uniform float uSpread; uniform float uSpeed; uniform float uEmit; uniform float uRep; attribute vec4 aS; varying float vF; void main(){ float tt=uT-uStart; if(uRep>0.) tt=mod(tt,uRep); float age=tt-aS.w*uEmit; float life=.35+aS.z*.6; vF=0.; vec3 p=uO; if(age>0.&&age<life&&uT>uStart){ vec3 r=normalize(vec3(aS.x-.5,aS.y-.5,aS.z-.5)+1e-3); vec3 v=normalize(uDir+r*uSpread)*uSpeed*(.4+aS.x*.9); p=uO+v*age+vec3(0.,-4.9,0.)*age*age; vF=1.-age/life; } vec4 mv=modelViewMatrix*vec4(p,1.); gl_PointSize=(vF>0.?(10.+vF*30.):0.)*uPR/-mv.z*4.; gl_Position=projectionMatrix*mv; }',
    'varying float vF; void main(){ float r=length(gl_PointCoord-.5); float a=smoothstep(.5,0.,r); gl_FragColor=vec4(1.,.55+vF*.4,.18+vF*.4,a*vF*1.6); }',
    { uO: { value: V(0, 0, 0) }, uDir: { value: V(0, 1, 0) }, uStart: { value: 0 }, uSpread: { value: 1 }, uSpeed: { value: 4 }, uEmit: { value: 0.3 }, uRep: { value: 0 } });
}
const sparkArm = sparkSys(160), sparkDraw = sparkSys(260), sparkSlash = sparkSys(380), sparkGear = sparkSys(200);
Object.assign(sparkGear.uniforms, { uO: { value: V(13, 7.5, -23.5) }, uDir: { value: V(0.3, 0.6, 1) }, uSpread: { value: 0.8 }, uSpeed: { value: 5 }, uEmit: { value: 1.6 }, uRep: { value: 1.8 } });

/* ---------- Nebelbänke ---------- */
const fogs = [];
for (let i = 0; i < 46; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0x8a96aa, transparent: true, opacity: 0.07 + h1(i) * 0.08, depthWrite: false })); const sc = 8 + h1(i + 1) * 14; s.scale.set(sc * 1.8, sc * 0.6, 1); s.userData = { x: (h1(i + 2) - 0.5) * 70, y: 0.5 + h1(i + 3) * 4, z: -40 + h1(i + 4) * 60, sp: 0.3 + h1(i + 5) * 0.6 }; scene.add(s); fogs.push(s); }

/* ---------- Shen Ye ---------- */
const hero = new THREE.Group(); scene.add(hero); hero.rotation.y = Math.PI; // schaut zur Haupthalle (-z)
M.cloth.visible = false; M.hair.visible = false;
const body = new THREE.Group(); hero.add(body);
const torso = add(new THREE.CylinderGeometry(0.21, 0.27, 0.72, 16), M.cloth2, body, [0, 1.28, 0], true);
add(new THREE.CylinderGeometry(0.26, 0.24, 0.18, 16), M.darkBrass, body, [0, 0.95, 0], true); // Gürtel
{ const sh = add(new THREE.SphereGeometry(0.33, 20, 12), M.cloth2, body, [0, 1.58, 0], true); sh.scale.set(1, 0.32, 0.6); const la = add(new THREE.CylinderGeometry(0.075, 0.06, 0.66, 10), M.cloth2, body, [0.31, 1.22, 0.02], true); la.rotation.z = 0.12; add(new THREE.SphereGeometry(0.055, 10, 8), M.skin, body, [0.35, 0.86, 0.04], true); }
for (const sx of [-1, 1]) add(new THREE.CylinderGeometry(0.08, 0.07, 0.9, 10), M.black, body, [sx * 0.11, 0.45, 0], true);
const skirtGeo = new THREE.CylinderGeometry(0.27, 0.5, 0.95, 28, 8, true); const skirtBase = skirtGeo.attributes.position.array.slice();
add(skirtGeo, M.cloth, body, [0, 0.52, 0], true);
add(new THREE.CylinderGeometry(0.11, 0.14, 0.22, 14), M.cloth2, body, [0, 1.72, 0], true); // Stehkragen
const head = add(new THREE.SphereGeometry(0.15, 20, 16), M.skin, body, [0, 1.9, 0.02], true); head.scale.set(0.9, 1.1, 1);
const eyes = [-0.05, 0.05].map((x) => { const e = add(new THREE.SphereGeometry(0.013, 8, 6), M.eye.clone(), body, [x, 1.92, 0.135]); e.material.transparent = true; return e; });
const eyeGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: 0xff2014, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); eyeGlow.position.set(0, 1.92, 0.16); eyeGlow.scale.set(0.35, 0.16, 1); body.add(eyeGlow);
const hatPts = [V(0, 0.36, 0), V(0.12, 0.3, 0), V(0.34, 0.17, 0), V(0.6, 0.06, 0), V(0.74, 0.0, 0), V(0.75, -0.02, 0)].map((p) => new THREE.Vector2(p.x, p.y));
const hat = add(new THREE.LatheGeometry(hatPts, 48), M.hat, body, [0, 2.0, 0], true); hat.rotation.x = 0.12;
const plate = add(new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2.2), M.brass, body, [-0.27, 1.56, 0], true); plate.rotation.z = 0.7; // Schulterplatte
function ribbon(len, w, segs, mat) { const g = new THREE.PlaneGeometry(w, len, 1, segs); const m = add(g, mat, scene); m.castShadow = true; m.frustumCulled = false; return { g, n: segs }; }
function setRibbon(r, f) { // f(u) → [center Vector3, side Vector3]
  const p = r.g.attributes.position;
  for (let i = 0; i <= r.n; i++) { const u = i / r.n, [c, s] = f(u); p.setXYZ(i * 2, c.x - s.x, c.y - s.y, c.z - s.z); p.setXYZ(i * 2 + 1, c.x + s.x, c.y + s.y, c.z + s.z); }
  p.needsUpdate = true; r.g.computeVertexNormals();
}
const cape = []; for (let k = 0; k < 7; k++) cape.push(ribbon(1.55, 0.2, 14, M.cloth));
const hairs = []; for (let k = 0; k < 6; k++) hairs.push(ribbon(0.9 + k * 0.06, 0.07, 12, M.hair));
const scarf = ribbon(2.4, 0.16, 24, M.red), scarf2 = ribbon(1.6, 0.11, 18, M.red);
// Messing-Arm (rechts) und Schwert
const arm = { up: add(new THREE.CylinderGeometry(0.06, 0.055, 1, 10), M.brass, scene), lo: add(new THREE.CylinderGeometry(0.055, 0.05, 1, 10), M.darkBrass, scene), el: add(new THREE.SphereGeometry(0.075, 12, 10), M.brass, scene), hand: add(new THREE.BoxGeometry(0.1, 0.12, 0.09), M.brass, scene), pist: add(new THREE.CylinderGeometry(0.018, 0.018, 1, 6), M.steel, scene) };
Object.values(arm).forEach((m) => { m.castShadow = true; m.visible = false; });
const sword = new THREE.Group(); scene.add(sword);
add(new THREE.BoxGeometry(0.035, 1.05, 0.008), M.steel, sword, [0, 0.55, 0], true);
add(new THREE.BoxGeometry(0.16, 0.025, 0.06), M.brass, sword, [0, 0.02, 0], true);
add(new THREE.CylinderGeometry(0.02, 0.022, 0.26, 8), M.black, sword, [0, -0.13, 0], true);
const tassel = ribbon(0.35, 0.03, 6, M.red);
const scabbard = add(new THREE.CylinderGeometry(0.035, 0.03, 1.08, 10), M.black, scene); scabbard.castShadow = true;
const slashArc = (() => { const m = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.9, 64, 1, 0, Math.PI * 1.15), new THREE.ShaderMaterial({ uniforms: { uP: { value: 0 }, uA: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: 'varying vec2 vUv; varying vec3 vP; void main(){ vUv=uv; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform float uP; uniform float uA; varying vec3 vP; void main(){ float ang=atan(vP.y,vP.x)/(3.14159*1.15); float r=length(vP.xy); float edge=smoothstep(1.2,1.75,r)*smoothstep(1.92,1.8,r); float head=smoothstep(uP-.5,uP,ang)*step(ang,uP); gl_FragColor=vec4(.92,.96,1.,edge*head*uA); }' })); scene.add(m); return m; })();

/* ---------- Anime-Figur (VRoid, CC0) ---------- */
let vrm = null, headB = null, lastSim = -1;
const loader = new GLTFLoader(); loader.register((pr) => new VRMLoaderPlugin(pr));
const vrmReady = loader.loadAsync('assets/shen-ye-test.vrm').then((gltf) => {
  vrm = gltf.userData.vrm; VRMUtils.rotateVRM0(vrm); VRMUtils.removeUnnecessaryVertices(gltf.scene); VRMUtils.combineSkeletons(gltf.scene);
  hero.add(vrm.scene); vrm.scene.updateMatrixWorld(true);
  const neck = vrm.humanoid.getNormalizedBoneNode('neck'), np = new THREE.Vector3(); neck.getWorldPosition(np);
  vrm.scene.scale.setScalar(1.7 / np.y); vrm.scene.updateMatrixWorld(true);
  vrm.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; [].concat(o.material).forEach((m) => {
    const n = m.name || '';
    if (/Tops|Bottoms/.test(n)) { m.color?.setHex(n.includes('Tops') ? 0x30323e : 0x22232c); m.shadeColorFactor?.setHex(0x0b0c16); }
    if (/Shoes/.test(n)) { m.color?.setHex(0x1a1a20); m.shadeColorFactor?.setHex(0x060608); }
    if (/HAIR/.test(n)) { m.color?.setHex(0x2a2c3a); m.shadeColorFactor?.setHex(0x07070e); }
    if (/EyeIris/.test(n)) { m.color?.setHex(0xff5a4a); }
  }); } });
  headB = vrm.humanoid.getNormalizedBoneNode('head');
  headB.add(hat); hat.position.set(0, 0.12, 0.01); hat.rotation.set(0.12, 0, 0); hat.scale.setScalar(0.55); body.visible = false; hat.material.userData.outlineParameters = { thickness: 0.004 };
  headB.add(eyeGlow); eyeGlow.position.set(0, 0.06, 0.09); eyeGlow.scale.set(0.22, 0.08, 1);
  vrm.lookAt.target = camera;
});
function poseVRM(t, tw) {
  const h = vrm.humanoid, b = (n) => h.getNormalizedBoneNode(n);
  const slash = eo(prog(t, 8.42, 8.58)), ready = sm(prog(t, 7.0, 7.6));
  b('leftUpperArm').rotation.set(0, 0, 1.35 - ready * 0.1); b('leftLowerArm').rotation.set(0, -0.3 * ready, 0);
  b('rightUpperArm').rotation.set(-slash * 0.3, -slash * 1.0, -1.35 + ready * 0.25 + slash * 1.5); b('rightLowerArm').rotation.set(0, 0.4 * ready, 0);
  b('spine').rotation.set(Math.sin(tw * 2.1) * 0.015, slash * 0.35, 0); b('chest').rotation.x = Math.sin(tw * 2.1 + 0.5) * 0.02;
  const look = sm(prog(t, 5.6, 6.3)); b('neck').rotation.set(lerp(0.32, 0.0, look), 0, 0);
  const blink = (t > 4.9 && t < 5.05) || (t > 6.9 && t < 7.02) ? 1 : 0;
  vrm.expressionManager.setValue('blink', blink); vrm.expressionManager.setValue('angry', look * 0.55);
  vrm.lookAt.autoUpdate = t > 4.5 && t < 8.2;
  vrm.springBoneManager?.joints.forEach((j) => { j.settings.gravityDir.set(-0.9, -0.2, 0.3).normalize(); j.settings.gravityPower = 0.35 + 0.25 * Math.sin(tw * 3 + j.bone.id * 0.3); });
  if (t < lastSim || lastSim < 0) { vrm.springBoneManager?.reset(); lastSim = Math.max(0, t - 1.5); }
  while (lastSim < t) { const dt = Math.min(1 / 60, t - lastSim); vrm.update(dt); lastSim += dt; }
}
/* ---------- 2.000 Talismane ---------- */
const NT = 2000;
const talis = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.42), new THREE.MeshStandardMaterial({ map: paperTex, side: THREE.DoubleSide, roughness: 0.75, emissive: 0xffe2a0, emissiveMap: paperTex, emissiveIntensity: 0.55 }), NT);
talis.castShadow = false; talis.frustumCulled = false; scene.add(talis);
const RINGS = [[2.2, 60], [2.9, 90], [3.6, 120]]; const TD = []; for (let i = 0; i < NT; i++) { let ri = -1, acc = 0; for (let k = 0; k < RINGS.length; k++) { if (i < acc + RINGS[k][1]) { ri = k; break; } acc += RINGS[k][1]; } const onRing = ri >= 0, a = onRing ? (i - acc) / RINGS[ri][1] * Math.PI * 2 : h1(i + 3000) * Math.PI * 2, r = onRing ? RINGS[ri][0] : 1.2 + h1(i + 3001) * 2; TD.push({ hid: !onRing, gx: Math.cos(a) * r, gz: Math.sin(a) * r, ga: onRing ? -a : h1(i + 3002) * 6.28, vx: Math.cos(a) * (1.5 + h1(i + 3003) * 4.5), vy: 3 + h1(i + 3004) * 9, vz: Math.sin(a) * (1.5 + h1(i + 3003) * 4.5), sp: V(h1(i + 3006) * 14 - 7, h1(i + 3007) * 14 - 7, h1(i + 3008) * 14 - 7), s: i / NT, o: V(h1(i + 3009) - 0.5, h1(i + 3010) - 0.5, h1(i + 3011) - 0.5) }); }
const dummy = new THREE.Object3D();
function dragon(s, tw) { // Körperlinie des Geisterdrachen: steigt in einer Spirale über die Haupthalle
  const a = s * 7.5 - tw * 0.7, r = lerp(8, 3, s) + Math.sin(s * 16 - tw * 3) * 0.8;
  return V(Math.cos(a) * r, 3 + s * 13 + Math.sin(s * 12 - tw * 2.5) * 1.3, -6 + Math.sin(a) * r * 0.8);
}
function updateTalismans(t, tw) {
  const B = 8.42, S0 = 9.75, S1 = 11.2;
  for (let i = 0; i < NT; i++) {
    const d = TD[i]; let p, rx, ry, rz;
    if (tw < B) { p = V(d.gx, d.hid ? -5 : 0.012, d.gz); rx = -Math.PI / 2; ry = 0; rz = d.ga; } // Siegelkreis auf dem nassen Stein
    else {
      const age = Math.max(0, tw - B - (d.hid ? 0.45 + d.s * 0.5 : 0)); if (d.hid && age <= 0) { dummy.position.set(0, -5, 0); dummy.updateMatrix(); talis.setMatrixAt(i, dummy.matrix); continue; }
      const a0 = Math.atan2(d.gz, d.gx) + age * (2.2 + d.s), rr = Math.hypot(d.gx, d.gz) + age * (0.6 + h1(i + 3020) * 1.4), hy = (d.hid ? 0.1 : 0.02) + d.vy * age * 1.1 + age * 1.5;
      const bp = V(Math.cos(a0) * rr, hy, Math.sin(a0) * rr);
      const sw = sm(prog(t, S0 + d.s * 0.6, S1 + d.s * 0.4));
      const dp = dragon(d.s, tw).add(d.o.clone().multiplyScalar((d.s > 0.93 ? 2.6 : lerp(1.6, 0.9, d.s)) * (1 + 0.3 * Math.sin(tw * 3 + i))));
      p = bp.lerp(dp, sw);
      rx = d.sp.x * age; ry = d.sp.y * age; rz = d.sp.z * age;
    }
    dummy.position.copy(p); dummy.rotation.set(rx, ry, rz); dummy.scale.setScalar(tw < B ? 1 : 1 + (1 - d.s) * 0.6); dummy.updateMatrix(); talis.setMatrixAt(i, dummy.matrix);
  }
  talis.instanceMatrix.needsUpdate = true;
}

/* ---------- Titel (aus Code gezeichnet) ---------- */
const titleTex = ctex(2048, 1024, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  for (let b = 0; b < 70; b++) { g.strokeStyle = `rgba(158,18,25,${0.5 + h1(b) * 0.5})`; g.lineWidth = 3 + h1(b + 1) * 6; g.beginPath(); const off = (h1(b + 2) - 0.5) * 150; for (let x = 360; x < 1700 - h1(b + 3) * 260; x += 20) { const y = 470 + off * Math.pow(Math.sin(Math.PI * (x - 360) / 1340), 0.4) + Math.sin(x * 0.01) * 12; x === 360 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  g.textAlign = 'center'; g.fillStyle = '#c9c2b2'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 30;
  g.font = '700 330px "Songti SC","STSong","Noto Serif SC",serif'; g.fillText('九剑', w / 2, 590);
  g.font = '600 72px Georgia, serif'; g.letterSpacing = '30px'; g.fillText('NEUN KLINGEN', w / 2 + 15, 760); g.letterSpacing = '0px';
  g.font = 'italic 48px Georgia, serif'; g.fillStyle = '#b8b0a2'; g.fillText('Wer zieht, vergisst ein Leben.', w / 2, 860);
});
titleTex.colorSpace = THREE.SRGBColorSpace;
const title = new THREE.Mesh(new THREE.PlaneGeometry(2, 1), new THREE.MeshBasicMaterial({ map: titleTex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, toneMapped: false }));
title.renderOrder = 10; const titleScene = new THREE.Scene(); titleScene.add(title); title.material.userData.outlineParameters = { visible: false };

/* ---------- Post: Bloom, Farbstimmung, Tusche-Modus ---------- */
const composer = new EffectComposer(renderer);
const outline = new OutlineEffect(renderer, { defaultThickness: 0.0028, defaultColor: [0.02, 0.02, 0.05] });
const rp = new RenderPass(scene, camera);
rp.render = function (r, writeBuffer, readBuffer) { r.setRenderTarget(this.renderToScreen ? null : readBuffer); r.setClearColor(0x000000, 1); r.clear(); outline.render(scene, camera); if (title.material.opacity > 0.001) { const ac = r.autoClear; r.autoClear = false; r.clearDepth(); r.render(titleScene, camera); r.autoClear = ac; } };
composer.addPass(rp);
const bloom = new UnrealBloomPass(new THREE.Vector2(960, 540), 0.6, 0.5, 0.86); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uInk: { value: 0 }, uT: { value: 0 }, uRes: { value: new THREE.Vector2(1920, 1080) }, uFlash: { value: 0 }, uFade: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uInk, uT, uFlash, uFade; uniform vec2 uRes; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    float lum(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
    void main(){
      vec3 c=texture2D(tDiffuse,vUv).rgb; float L=lum(c);
      vec3 g=mix(vec3(L),c,.95);                              // entsättigt
      g=mix(g*vec3(.86,.95,1.12), g*vec3(1.08,1.0,.9), smoothstep(.15,.7,L)); // kühle Schatten, warme Lichter
      g=smoothstep(0.0,1.04,g);                              // Kontrast
      if(uInk>0.){                                            // Tusche-Modus: Kanten + Lavierung, Rot bleibt nur fürs Blut/Siegel
        vec2 px=1./uRes; float e=0.;
        float tl=lum(texture2D(tDiffuse,vUv+px*vec2(-1.5,1.5)).rgb), tr=lum(texture2D(tDiffuse,vUv+px*vec2(1.5,1.5)).rgb), bl=lum(texture2D(tDiffuse,vUv+px*vec2(-1.5,-1.5)).rgb), br=lum(texture2D(tDiffuse,vUv+px*vec2(1.5,-1.5)).rgb);
        e=abs(tl-br)+abs(tr-bl);
        float wash=smoothstep(.04,.5,L); vec3 paper=vec3(.91,.87,.79)*(.94+.06*h(floor(vUv*uRes/3.)));
        vec3 ink=mix(vec3(.05), paper, pow(wash,.75)); ink=mix(ink, vec3(.03), smoothstep(.05,.18,e));
        
        g=mix(g, ink, uInk);
      }
      vec2 q=vUv-.5; g*=1.-dot(q,q)*1.15;                    // Vignette
      g+=(h(vUv*uRes+fract(uT*7.)*91.)-.5)*.045;             // Filmkorn
      g=mix(g, vec3(1.), uFlash); g=mix(g, vec3(0.), uFade);
      gl_FragColor=vec4(g,1.);
    }`,
});
composer.addPass(grade);

/* ---------- Kamera ---------- */
function camAt(t) {
  if (t < 4.5) { const k = eio(t / 4.5); return [V(lerp(7, 1.6, k), lerp(17, 2.2, k), lerp(24, 6.2, k)), V(lerp(0, 0, k), lerp(5, 2.4, k), lerp(-12, -6, k))]; }
  if (t < 8.2) { const u = t - 4.5, k = sm(u / 3.7), back = sm(prog(u, 2.4, 3.4)); return [V(lerp(0.35, -0.25, k), lerp(1.72, 1.8, k) - back * 0.4, lerp(-1.5, -1.3, k) - back * 2.0), V(0, lerp(1.82, 1.84, k) - back * 0.45, 0)]; }
  if (t < 11.6) { const u = t - 8.2, k = eio(prog(u, 1.6, 3.4)); const sh = u > 0.2 && u < 0.6 ? (h1(Math.floor(t * 60)) - 0.5) * 0.12 : 0; return [V(lerp(-3.4, 0, k) + sh, lerp(0.7, 2.2, k) + sh, lerp(-4.0, 0.6, k)), V(0, lerp(2.0, 9.5, k), lerp(0, -6, k))]; }
  const u = t - 11.6; return [V(0, 2.2 + u * 0.1, 0.6 - u * 0.3), V(0, 9.5 + u * 0.2, -6)];
}

/* ---------- Bild für Zeit t ---------- */
const swK = [ // Schwert-Schlüsselposen (Griffpunkt, Klingenrichtung), lokale Heldenkoordinaten (Held schaut -z → hier +z ist vorne nach Drehung)
  { p: V(-0.24, 1.62, -0.2), d: V(0.45, -0.89, -0.05) }, // in der Scheide auf dem Rücken
  { p: V(-0.24, 1.62, -0.2).add(V(-0.45, 0.89, 0.05).multiplyScalar(1.0)), d: V(0.45, -0.89, -0.05) }, // herausgezogen
  { p: V(-0.32, 2.05, 0.15), d: V(-0.2, 0.9, 0.4) }, // über dem Kopf
  { p: V(-0.42, 1.05, 0.38), d: V(-0.5, -0.55, 0.67) }, // tief, bereit
  { p: V(0.48, 1.25, 0.45), d: V(0.95, -0.05, 0.3) }, // nach dem Hieb
];
const Y = V(0, 1, 0), tmpQ = new THREE.Quaternion(), tmpM = new THREE.Matrix4();
function swordPose(t) {
  let a, b, k;
  return swK[0];
  if (t < 7.18) { a = swK[0]; b = swK[1]; k = sm(prog(t, 7.0, 7.18)); }
  else if (t < 7.35) { a = swK[1]; b = swK[2]; k = sm(prog(t, 7.18, 7.35)); }
  else if (t < 7.75) { a = swK[2]; b = swK[3]; k = eo(prog(t, 7.35, 7.75)); }
  else if (t < 8.42) return swK[3];
  else { a = swK[3]; b = swK[4]; k = eo(prog(t, 8.42, 8.58)); }
  return { p: a.p.clone().lerp(b.p, k), d: a.d.clone().lerp(b.d, k).normalize() };
}
const toW = (v) => hero.localToWorld(v.clone());
function segment(m, a, b) { const d = b.clone().sub(a), l = d.length(); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(Y, d.normalize()); m.scale.set(1, l, 1); }
function frame(t) {
  const tw = warp(t); hero.updateMatrixWorld(true);
  // Licht, Laternen, Zahnräder
  lanterns.forEach((l) => { l.piv.rotation.z = Math.sin(tw * 1.5 + l.ph) * 0.12; l.piv.rotation.x = Math.sin(tw * 1.1 + l.ph * 2) * 0.06; });
  lampLights.forEach((l, i) => { l.intensity = 22 * (0.85 + 0.15 * Math.sin(tw * 9 + i * 2) * Math.sin(tw * 3.3 + i)); });
  gearG.rotation.z = tw * 0.35; gear2.rotation.z = -tw * 0.7 + 0.2;
  shafts.forEach((s) => { s.uniforms.uT.value = tw; });
  clouds.forEach((c) => { const d = c.userData; c.position.set(d.x + tw * 1.5, d.y, d.z); });
  fogs.forEach((s) => { const d = s.userData; s.position.set(((d.x + tw * d.sp + 35) % 70) - 35, d.y, d.z); });
  const lightning = (t > 2.2 && t < 2.3) || (t > 2.42 && t < 2.5) ? 1 : 0;
  moonL.intensity = 2.2 + lightning * 10; scene.fog.color.setHex(lightning ? 0x5a6478 : 0x161b25);
  // Held: Wind an Mantel, Haar, Schal
  const wind = tw * 1.0;
  body.position.y = Math.sin(tw * 2.1) * 0.006;
  const sp = skirtGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) { const x = skirtBase[i * 3], y = skirtBase[i * 3 + 1], z = skirtBase[i * 3 + 2], hgt = clamp((0.475 - y) / 0.95, 0, 1); sp.setXYZ(i, x + Math.sin(wind * 5 + z * 6 + hgt * 3) * 0.05 * hgt + 0.06 * hgt * hgt, y + Math.sin(wind * 4 + x * 7) * 0.02 * hgt, z - Math.max(0, z) * 0.0 + Math.sin(wind * 6 + x * 5) * 0.04 * hgt); }
  sp.needsUpdate = true;
  const W3 = V(1, 0.05, 0.35).normalize();
  cape.forEach((r, k) => { const x0 = (-0.3 + k * 0.1) * 1.0; setRibbon(r, (u) => { const base = V(x0 * (1 + u * 0.5), 1.64 - u * 1.45, -0.2 - u * 0.12); const fl = u * u; base.add(W3.clone().multiplyScalar(fl * (0.5 + 0.25 * Math.sin(wind * 4 + k * 1.3 + u * 6)))); base.z -= fl * 0.35 * (1 + Math.sin(wind * 5 + k + u * 5) * 0.4); return [toW(base), V(0.1, 0, 0).applyQuaternion(hero.quaternion)]; }); });
  hairs.forEach((r, k) => { const y0 = 1.92 - k * 0.025, x0 = -0.08 + k * 0.03; setRibbon(r, (u) => { const b = V(x0, y0 - u * 0.5, -0.12 - u * 0.2); b.add(W3.clone().multiplyScalar(u * (0.45 + 0.12 * Math.sin(wind * 7 + k + u * 8)))); b.y += Math.sin(wind * 6 + k * 2 + u * 7) * 0.05 * u; return [toW(b), V(0, 0.035, 0)]; }); });
  setRibbon(scarf, (u) => { const b = V(0.05, 1.7 - u * 0.15, -0.14 - u * 0.3); b.add(W3.clone().multiplyScalar(u * 2.1)); b.y += Math.sin(wind * 5 - u * 7) * 0.18 * u; b.z += Math.cos(wind * 4 - u * 6) * 0.14 * u; return [toW(b), V(0, 0.08, 0)]; });
  setRibbon(scarf2, (u) => { const b = V(-0.05, 1.68 - u * 0.2, -0.13 - u * 0.25); b.add(W3.clone().multiplyScalar(u * 1.4)); b.y += Math.sin(wind * 6 - u * 8 + 1) * 0.14 * u; return [toW(b), V(0, 0.055, 0)]; });
  // Augen glühen auf
  const glow = sm(prog(t, 5.3, 5.9)) * (0.85 + 0.15 * Math.sin(t * 23)) * (t > 11.4 ? 0 : 1);
  eyes.forEach((e) => { e.material.opacity = glow; e.material.color.setRGB(1 + glow * 4, 0.16, 0.08); });
  eyeGlow.material.opacity = glow * 0.9;
  // Schwert, Scheide, Arm
  const sw = swordPose(t), hp = toW(sw.p), hd = sw.d.clone().applyQuaternion(hero.quaternion);
  sword.position.copy(hp); sword.quaternion.setFromUnitVectors(Y, hd);
  const s0 = swK[0], sd = s0.d.clone().applyQuaternion(hero.quaternion); scabbard.position.copy(toW(s0.p)).add(sd.clone().multiplyScalar(0.56)); scabbard.quaternion.setFromUnitVectors(Y, sd);
  setRibbon(tassel, (u) => [hp.clone().add(hd.clone().multiplyScalar(-0.26)).add(V(Math.sin(tw * 5) * 0.05 * u + u * 0.1, -u * 0.32, Math.cos(tw * 4) * 0.04 * u)), V(0.015, 0, 0)]);
  const S = toW(V(-0.27, 1.55, 0)), rest = toW(V(-0.36, 0.95, 0.05)), reach = sm(prog(t, 6.55, 6.98));
  let T = rest.clone().lerp(hp.clone().add(hd.clone().multiplyScalar(-0.12)), t > 6.98 ? 1 : reach);
  const dST = T.clone().sub(S); if (dST.length() > 0.62) T = S.clone().add(dST.setLength(0.62));
  const mid = S.clone().add(T).multiplyScalar(0.5), half = S.distanceTo(T) / 2, bend = Math.sqrt(Math.max(0, 0.31 * 0.31 - half * half));
  const out = T.clone().sub(S).cross(V(0, 0, 1).applyQuaternion(hero.quaternion)).normalize(); if (out.y > 0) out.negate();
  const E = mid.clone().add(out.multiplyScalar(bend)).add(V(0, 0, 0));
  segment(arm.up, S, E); segment(arm.lo, E, T); arm.el.position.copy(E); arm.hand.position.copy(T); arm.hand.quaternion.copy(sword.quaternion);
  segment(arm.pist, S.clone().lerp(E, 0.2).add(V(0, 0.04, 0)), E.clone().lerp(T, 0.6).add(V(0, 0.04, 0)));
  Object.assign(sparkArm.uniforms, {}); sparkArm.uniforms.uO.value.copy(E); sparkArm.uniforms.uDir.value.set(0, 0.5, 0.6); sparkArm.uniforms.uStart.value = 5.6; sparkArm.uniforms.uSpread.value = 1.1; sparkArm.uniforms.uSpeed.value = 2.6; sparkArm.uniforms.uEmit.value = 0.25; sparkArm.uniforms.uRep.value = 1.4;
  sparkDraw.uniforms.uO.value.copy(toW(s0.p)); sparkDraw.uniforms.uDir.value.copy(sd).negate(); sparkDraw.uniforms.uStart.value = 7.0; sparkDraw.uniforms.uSpread.value = 0.9; sparkDraw.uniforms.uSpeed.value = 5; sparkDraw.uniforms.uEmit.value = 0.2;
  sparkSlash.uniforms.uO.value.copy(toW(V(0, 1.3, 0.9))); sparkSlash.uniforms.uDir.value.set(0, 0.6, 1); sparkSlash.uniforms.uStart.value = 8.45; sparkSlash.uniforms.uSpread.value = 2.2; sparkSlash.uniforms.uSpeed.value = 7; sparkSlash.uniforms.uEmit.value = 0.08;
  // Hieb-Bogen
  slashArc.position.copy(toW(V(0, 1.25, 0.1))); slashArc.quaternion.copy(hero.quaternion); slashArc.rotateX(-Math.PI / 2 + 0.25); slashArc.rotateZ(-0.3);
  slashArc.material.uniforms.uP.value = prog(tw, 8.42, 8.6) * 1.0; slashArc.material.uniforms.uA.value = (tw > 8.42 ? 1 : 0) * (1 - prog(tw, 8.75, 9.1)) * 2.2;
  flashL.intensity = Math.max(0, 1 - Math.abs(t - 8.48) / 0.12) * 400;
  updateTalismans(t, tw);
  if (vrm) poseVRM(t, tw);
  // Partikel-Zeit
  rain.uniforms.uT.value = tw; [steamM, splashM, sparkArm, sparkDraw, sparkSlash, sparkGear].forEach((m) => { m.uniforms.uT.value = tw; });
  // Kamera
  const [cp, ct] = camAt(t); camera.position.copy(cp); camera.lookAt(ct);
  rain.uniforms.uCam.value.copy(cp); splashM.uniforms.uCam.value.copy(cp);
  // Titel
  const ta = sm(prog(t, 11.9, 12.8)); title.material.opacity = ta;
  const dist = 3, vh = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist, vw = vh * camera.aspect, tw2 = Math.min(vw * 0.95, vh * 1.5);
  camera.updateMatrixWorld(true); title.position.copy(camera.localToWorld(V(0, -vh * 0.06, -dist))); title.quaternion.copy(camera.quaternion); title.scale.set(tw2, tw2 / 2, 1);
  // Post
  grade.uniforms.uT.value = t;
  grade.uniforms.uInk.value = sm(prog(t, 8.44, 8.55)) * (1 - sm(prog(t, 9.75, 10.05)));
  grade.uniforms.uFlash.value = Math.max(0, 1 - Math.abs(t - 8.46) / 0.08) + lightning * 0.25;
  grade.uniforms.uFade.value = Math.max(1 - prog(t, 0, 0.5), prog(t, 13.6, 14));
  bloom.strength = 0.6 + glow * 0.1;
  composer.render();
}

/* ---------- Größe, Abspielen, Render-Haken ---------- */
function resize() {
  const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, w < 800 ? 1.5 : 2);
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false); composer.setPixelRatio(pr); composer.setSize(w, h);
  camera.aspect = w / h; camera.fov = w / h < 1 ? 62 : 38; camera.updateProjectionMatrix();
  grade.uniforms.uRes.value.set(w * pr, h * pr);
  [steamM, splashM, sparkArm, sparkDraw, sparkSlash, sparkGear].forEach((m) => { m.uniforms.uPR.value = h * pr / 1080; });
}
addEventListener('resize', resize); resize();
let t = 0, playing = true, prev = performance.now();
const playB = document.getElementById('play');
playB.addEventListener('click', () => { playing = !playing; playB.textContent = playing ? '❚❚' : '►'; playB.setAttribute('aria-label', playing ? 'Pause' : 'Abspielen'); });
document.getElementById('again').addEventListener('click', () => { t = 0; });
window.NKfilm = (tt) => frame(tt);
const rendering = new URLSearchParams(location.search).has('render');
if (rendering) document.body.classList.add('render');
else { const loop = (now) => { const dt = clamp((now - prev) / 1000, 0, 0.1); prev = now; if (playing) { t += dt; if (t >= LEN) t -= LEN; } frame(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
vrmReady.then(() => { window.NKready = true; }).catch((e) => { console.error(e); window.NKready = true; });
