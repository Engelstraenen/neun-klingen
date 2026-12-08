// RYU · Hybrid-Pilot — Motion Comic im Code.
// Panels sind Standbilder (aus dem Hybrid-Pilot-Storyboard erzeugt); alles, was sich bewegt, ist Code:
// Kamera, Parallaxe aus Tiefenkarten, Wind, Nebel, Wasserfälle, Laternen, Regen, Funken, Blüten,
// Blut-Tusche, Panel-Rahmen, Sprechblasen, Panel-Bruch, Tusche-Modus, Titel. Jede Größe ist eine Funktion der Zeit t.
import * as THREE from 'three';

const LEN = 33;
const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const cam = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10);
const rt = new THREE.WebGLRenderTarget(16, 16, { samples: 4, type: THREE.HalfFloatType });
const rtFreeze = new THREE.WebGLRenderTarget(16, 16, { samples: 4, type: THREE.HalfFloatType });

/* ---------- Helfer ---------- */
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const prog = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const sm = (x) => x * x * (3 - 2 * x);
const eo = (x) => 1 - Math.pow(1 - x, 3);
const eio = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const h1 = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
let aspect = 16 / 9;

const GLSL_NOISE = `
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+vec2(17.1,9.2); a*=.5; } return v; }`;

/* ---------- Panels ---------- */
// nur vorhandene Panels laden; fehlende (P06–P11) werden im Zeitplan aus vorhandenen gebaut
const IDS = ['P01', 'P02', 'P03', 'P04', 'P05', 'P06', 'P07', 'P08', 'P09', 'P10', 'P11'];
const tl = new THREE.TextureLoader();
const loadTex = (u, srgb) => new Promise((res) => tl.load(u, (t) => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; res(t); }, undefined, () => res(null)));
const small = Math.min(innerWidth, innerHeight) < 700;
const TEX = {};
const texReady = window.NK_PAINT ? Promise.resolve().then(() => window.NK_PAINT(THREE, IDS, (id, v) => { TEX[id] = v; })).then((r) => Object.assign(TEX, r)) : Promise.all(IDS.map(async (id) => {
  const [img, dep] = await Promise.all([loadTex(`assets/${id.toLowerCase()}${small ? '-m' : ''}.webp?v=1`, true), loadTex(`assets/${id.toLowerCase()}-d.webp?v=1`, false)]);
  TEX[id] = { img, dep };
}));

const panelVS = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const panelFS = `
uniform sampler2D tImg, tDep, tPart; uniform float uHasPart, uImgA, uBoxA, uZoom, uT, uWind, uMist, uBright, uAlpha, uFlow, uFlicker, uBorder, uDesat;
uniform vec2 uC, uPar, uBoxPx; varying vec2 vUv;
${GLSL_NOISE}
void main(){
  vec2 q = vUv - .5;
  vec2 s = uBoxA > uImgA ? vec2(1., uImgA/uBoxA) : vec2(uBoxA/uImgA, 1.);
  vec2 uv = uC + q*s/uZoom;
  float boil = floor(uT*12.);
  uv += (vec2(hash(vec2(boil,1.)), hash(vec2(boil,7.)))-.5)*.0007;           // gezeichnetes "Kochen" wie im Anime
  float d = texture2D(tDep, uv).r;
  uv += uPar*(d-.42)*.03; d = texture2D(tDep, uv).r; uv += uPar*(d-.42)*.008;  // Parallaxe aus der Tiefenkarte
  float near = smoothstep(.5, .92, d);
  // Einzelteile: G = Figur (atmet, wiegt), B = Silhouettenrand (Mantelsaum, Haar, Schärpe), R = Stoff/Banner/Blüten
  vec3 pt = uHasPart > 0. ? texture2D(tPart, uv).rgb : vec3(0.);
  float br = sin(uT*1.75), sw = sin(uT*.83 + 1.3);
  uv.y -= pt.g*(uv.y - .08)*.011*br;                                         // Atmen: Brustkorb hebt und senkt sich
  uv.x -= pt.g*(uv.y - .08)*.007*sw;                                        // Gewicht verlagert sich
  vec2 fl = vec2(noise(uv*vec2(14.,9.) + vec2(uT*2.6, uT*1.1)), noise(uv*vec2(9.,16.) - vec2(uT*1.9, uT*2.3))) - .5;
  uv += fl*.018*pt.b*uWind;                                                  // Saum und Haar wehen
  uv.y += sin(uv.x*48. - uT*7.5 + uv.y*12.)*.0065*pt.r*uWind;               // Banner und Schärpen schlagen Wellen
  uv.x += sin(uv.y*36. - uT*5.2)*.0038*pt.r*uWind;
  vec2 w = vec2(noise(uv*vec2(5.,8.)+vec2(uT*.9,uT*1.7)), noise(uv*vec2(7.,5.)-vec2(uT*1.3,uT*.6))) - .5;
  uv += w*.009*uWind*near;                                                     // Wind in Haar, Stoff, Blüten
  uv = clamp(uv, .001, .999);
  // Tiefenschärfe: Ferne weich wie eine Kameralinse, Nähe scharf (nimmt der Vektor-Tusche die harten Stufen)
  float rad = mix(.0013, .00035, smoothstep(.2, .55, d)) / uZoom;
  vec3 c = texture2D(tImg, uv).rgb * .2;
  for (int i = 0; i < 8; i++) { float a = float(i)*.785 + .39; c += texture2D(tImg, uv + vec2(cos(a), sin(a)*1.78)*rad).rgb * .1; }
  float L = dot(c, vec3(.299,.587,.114));
  float red = smoothstep(.08,.25, c.r - max(c.g,c.b));
  // Wasserfälle/helle Flächen im Hintergrund fließen
  float fall = smoothstep(.55,.85,L)*(1.-red)*(1.-near)*uFlow;
  float st = noise(vec2(uv.x*260., uv.y*18. - uT*9.)); c += fall*(st-.45)*.22;
  // Laternen und rote Banner flackern
  c *= 1. + red*uFlicker*(.12*sin(uT*9.+uv.x*30.)*sin(uT*3.7+uv.y*20.) + .05);
  // Nebel zieht durch die Ferne
  float m = fbm(uv*vec2(2.2,3.6)+vec2(uT*.045, -uT*.012));
  float m2 = fbm(uv*vec2(4.5,7.)-vec2(uT*.08, 0.));
  c = mix(c, vec3(.66,.78,.94), clamp((m*.55+m2*.35-.25)*uMist*(1.-d)*1.4, 0., .6));
  c = mix(c, vec3(dot(c, vec3(.33))), uDesat);
  // Licht: kühles Mondlicht in den Schatten, warme Spitzen, etwas mehr Kontrast und Farbe
  float lum = dot(c, vec3(.299,.587,.114));
  c = mix(c, c*vec3(.78,.98,1.22), (1.-smoothstep(.0,.5,lum))*.75);        // Mondlicht: Schatten blaugrün
  c = mix(c, c*vec3(1.2,1.02,.78), smoothstep(.45,1.,lum)*.7);              // Laternenlicht: Spitzen bernstein
  c = mix(c, c*vec3(1.35,.82,.8), red*.8);                                   // Rot (Banner, Blut, Laternen) satt
  float sat = max(c.r,max(c.g,c.b)) - min(c.r,min(c.g,c.b));
  c = mix(c, c*vec3(.72,.92,1.3), (1.-d)*(1.-red)*.42);                     // Ferne: Mondblau, Nähe bleibt warm
  c = mix(c, c*vec3(1.12,.98,.86), near*(1.-red)*.3);
  c = mix(vec3(lum), c, 1.55 + (1.-smoothstep(.0,.35,sat))*.5);             // Farbe: blasse Töne stärker anheben
  c = (c - .5)*1.08 + .5;
  c *= uBright;
  // Comic-Rahmen
  vec2 e = min(vUv, 1.-vUv)*uBoxPx;
  float ed = min(e.x, e.y);
  if (uBorder > 0.) { c = mix(c, vec3(.92,.9,.86), step(ed, uBorder)); c = mix(c, vec3(.03), step(ed, uBorder*.42)); }
  gl_FragColor = vec4(c, uAlpha);
}`;

function makePanel() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const m = new THREE.ShaderMaterial({ vertexShader: panelVS, fragmentShader: panelFS, transparent: true, depthTest: false, depthWrite: false,
    uniforms: { tImg: { value: null }, tDep: { value: null }, tPart: { value: null }, uHasPart: { value: 0 }, uImgA: { value: 16 / 9 }, uBoxA: { value: 16 / 9 }, uZoom: { value: 1 }, uT: { value: 0 }, uWind: { value: 1 }, uMist: { value: 1 }, uBright: { value: 1 }, uAlpha: { value: 1 }, uFlow: { value: 0 }, uFlicker: { value: 1 }, uBorder: { value: 0 }, uDesat: { value: 0 }, uC: { value: new THREE.Vector2(0.5, 0.5) }, uPar: { value: new THREE.Vector2() }, uBoxPx: { value: new THREE.Vector2(1920, 1080) } } });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
  return mesh;
}
const slots = Array.from({ length: 4 }, makePanel);

// Ecken: [BL, BR, TR, TL] in Bildschirm-Koordinaten 0..1
const FULL = [[0, 0], [1, 0], [1, 1], [0, 1]];
function inset(q, mx, my = mx * aspect) { return [[q[0][0] + mx, q[0][1] + my], [q[1][0] - mx, q[1][1] + my], [q[2][0] - mx, q[2][1] - my], [q[3][0] + mx, q[3][1] - my]]; }
function lerpQ(a, b, k) { return a.map((p, i) => [lerp(p[0], b[i][0], k), lerp(p[1], b[i][1], k)]); }
function offQ(q, dx, dy) { return q.map((p) => [p[0] + dx, p[1] + dy]); }

function drawPanel(slot, o) {
  const mesh = slots[slot], m = mesh.material.uniforms, T = TEX[o.id];
  if (!T || !T.img) { mesh.visible = false; return; }
  const q = o.q, p = mesh.geometry.attributes.position;
  q.forEach((c, i) => p.setXYZ(i, c[0], c[1], slot * 0.01));
  p.needsUpdate = true;
  const W = renderer.domElement.width, H = renderer.domElement.height;
  const bw = (Math.max(q[1][0], q[2][0]) - Math.min(q[0][0], q[3][0])) * W, bh = (Math.max(q[2][1], q[3][1]) - Math.min(q[0][1], q[1][1])) * H;
  m.tImg.value = T.img; m.tDep.value = T.dep || T.img; m.tPart.value = T.part || T.img; m.uHasPart.value = T.part ? 1 : 0; m.uImgA.value = T.img.image.width / T.img.image.height;
  m.uBoxA.value = bw / bh; m.uBoxPx.value.set(bw, bh);
  // Handkamera: langsames Schweben, leichter Atem-Zoom, Parallaxe kräftiger (mehr Raum)
  const tt = o.t, z = o.zoom ?? 1, hk = 0.0055 / z;
  const hx = (Math.sin(tt * 0.61 + slot) * 0.6 + Math.sin(tt * 1.37 + 2.1) * 0.4) * hk, hy = (Math.sin(tt * 0.47 + 1.3) * 0.6 + Math.sin(tt * 1.13 + 0.4) * 0.4) * hk;
  m.uZoom.value = z * (1.012 + Math.sin(tt * 0.39) * 0.008); m.uC.value.set((o.cx ?? 0.5) + hx, (o.cy ?? 0.5) + hy); m.uPar.value.set((o.px ?? 0) * 1.6, (o.py ?? 0) * 1.6 + Math.sin(tt * 0.5) * 0.25);
  m.uWind.value = o.wind ?? 1; m.uMist.value = o.mist ?? 1; m.uBright.value = o.bright ?? 1; m.uAlpha.value = o.alpha ?? 1;
  m.uFlow.value = o.flow ?? 0; m.uFlicker.value = o.flicker ?? 1; m.uBorder.value = (o.border ?? 0) * (H / 1080); m.uDesat.value = o.desat ?? 0;
  m.uT.value = o.t; mesh.renderOrder = slot; mesh.visible = true;
}

/* ---------- Funken, Blüten (Punkte) ---------- */
function burst(n, color, size) {
  const g = new THREE.BufferGeometry(); const seed = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { seed[i * 3] = h1(i * 3.1 + size); seed[i * 3 + 1] = h1(i * 7.7 + 1.3); seed[i * 3 + 2] = h1(i * 1.9 + 4.1); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uO: { value: new THREE.Vector2(0.5, 0.5) }, uDir: { value: new THREE.Vector2(0, 1) }, uSpread: { value: 1 }, uSpeed: { value: 0.5 }, uLife: { value: 0.7 }, uAsp: { value: 1.77 }, uSize: { value: size }, uCol: { value: new THREE.Color(color) }, uPR: { value: 1 }, uOn: { value: 0 } },
    vertexShader: `attribute vec3 seed; uniform float uT, uSpread, uSpeed, uLife, uAsp, uSize, uPR, uOn; uniform vec2 uO, uDir; varying float vA; varying vec2 vV;
      void main(){ float life = uLife*(.45+.55*seed.z); float k = uT/life; vA = (k>0. && k<1.) ? (1.-k)*uOn : 0.;
        float a = atan(uDir.y, uDir.x) + (seed.x-.5)*uSpread*3.14159; float sp = uSpeed*(.35+.9*seed.y);
        vec2 v = vec2(cos(a), sin(a))*sp; vec2 p = uO + vec2(v.x/uAsp, v.y)*uT - vec2(0., .55*uT*uT);
        vV = normalize(vec2(v.x, v.y - 1.1*uT)+1e-4);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p, .5, 1.); gl_PointSize = uSize*uPR*(.5+seed.z); }`,
    fragmentShader: `uniform vec3 uCol; varying float vA; varying vec2 vV;
      void main(){ vec2 c = gl_PointCoord-.5; vec2 dir = vec2(vV.x, -vV.y); float along = dot(c, dir), side = dot(c, vec2(-dir.y, dir.x));
        float s = exp(-side*side*260.)*smoothstep(.5,.0,abs(along)); gl_FragColor = vec4(mix(uCol, vec3(1.), s*.6)*s*vA*1.6, 1.); }` });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 20; scene.add(p); return m;
}
const sparkA = burst(160, 0xffb070, 22), sparkB = burst(220, 0xffc890, 26), sparkC = burst(90, 0xff9a60, 18);
function fireBurst(m, t, t0, o, dir, spread, speed, life) {
  const u = m.uniforms, lt = t - t0; u.uT.value = Math.max(0, lt); u.uOn.value = lt > 0 && lt < life * 1.2 ? 1 : 0;
  u.uO.value.set(o[0], o[1]); u.uDir.value.set(dir[0], dir[1]); u.uSpread.value = spread; u.uSpeed.value = speed; u.uLife.value = life; u.uAsp.value = aspect;
}
// Blütenblätter (rot, im Wind)
const petals = (() => {
  const n = 70, g = new THREE.BufferGeometry(), seed = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { seed[i * 3] = h1(i * 5.3); seed[i * 3 + 1] = h1(i * 2.9 + 8.); seed[i * 3 + 2] = h1(i * 9.1 + 2.); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false,
    uniforms: { uT: { value: 0 }, uOn: { value: 0 }, uPR: { value: 1 }, uWind: { value: 1 } },
    vertexShader: `attribute vec3 seed; uniform float uT, uOn, uPR, uWind; varying float vA, vR;
      void main(){ float sp = .06+.08*seed.y; float x = fract(seed.x + uT*sp*uWind*1.4); float y = fract(seed.y*1.7 - uT*(.05+.05*seed.z)) ;
        x += .02*sin(uT*2.+seed.z*20.); vR = uT*(1.+seed.z*3.)+seed.x*6.; vA = uOn*(.55+.45*seed.z);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(x, y, .6, 1.); gl_PointSize = (9.+14.*seed.z)*uPR; }`,
    fragmentShader: `varying float vA, vR; void main(){ vec2 c = gl_PointCoord-.5; float s=sin(vR), co=cos(vR); c = mat2(co,-s,s,co)*c; c.y *= 2.2+1.2*sin(vR*1.7);
      float d = length(c); float a = smoothstep(.5,.3,d)*vA; gl_FragColor = vec4(vec3(.478,.122,.141)*(.8+.3*c.x), a); }` });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 21; scene.add(p); return m;
})();

/* ---------- Tusche-Elemente aus Canvas (Blut, Schnitt-Strich, Sprechblasen, Titel) ---------- */
function ctex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function brushStroke(g, pts, wid, col, rough = 1, seedN = 1) { // Pinselstrich mit trockenen Borsten
  g.fillStyle = col;
  for (let b = 0; b < 60; b++) {
    const off = (h1(b + seedN) - 0.5) * 2, w = wid * (0.08 + h1(b * 3 + seedN) * 0.12);
    g.globalAlpha = 0.25 + h1(b * 5 + seedN) * 0.6; g.beginPath();
    for (let i = 0; i < pts.length; i++) { const [x, y, k] = pts[i]; const nx = pts[Math.min(i + 1, pts.length - 1)][0] - pts[Math.max(i - 1, 0)][0], ny = pts[Math.min(i + 1, pts.length - 1)][1] - pts[Math.max(i - 1, 0)][1], l = Math.hypot(nx, ny) || 1;
      const px = -ny / l, py = nx / l, gap = h1(b * 11 + i * 0.37 + seedN) < 0.06 * rough * (1 - k);
      if (gap) { g.moveTo(x + px * off * wid * k, y + py * off * wid * k); continue; }
      g.lineTo(x + px * off * wid * k * 0.5, y + py * off * wid * k * 0.5); }
    g.lineWidth = w; g.strokeStyle = col; g.stroke();
  }
  g.globalAlpha = 1;
  g.beginPath(); pts.forEach(([x, y, k], i) => { const r = wid * 0.32 * k; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.lineWidth = wid * 0.45; g.lineCap = 'round'; g.strokeStyle = col; g.stroke();
}
function curve(x0, y0, x1, y1, bend, n = 40, taper = true) { const pts = []; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) - Math.sin(Math.PI * u) * bend; pts.push([x, y, taper ? Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 0.5) : 1]); } return pts; }
const slashTex = ctex(2048, 1024, (g, w, h) => { brushStroke(g, curve(80, 820, 1980, 180, 120), 120, '#9e1219', 1, 3); brushStroke(g, curve(300, 900, 1900, 330, 60), 46, '#6e0c11', 1.4, 9); });
const bloodTex = ctex(2048, 1024, (g, w, h) => {
  brushStroke(g, curve(260, 640, 1800, 300, 260), 90, '#7d0d13', 1.2, 5);
  for (let i = 0; i < 260; i++) { const u = h1(i * 3.3), x = lerp(260, 1850, u) + (h1(i) - 0.5) * 200, y = lerp(640, 300, u) - Math.sin(Math.PI * u) * 260 + (h1(i * 7) - 0.5) * 260 * (0.3 + u), r = 2 + Math.pow(h1(i * 9.1), 3) * 22;
    g.globalAlpha = 0.6 + h1(i * 2) * 0.4; g.fillStyle = h1(i * 4) > 0.5 ? '#8a0f15' : '#5e090d'; g.beginPath(); g.ellipse(x, y, r * (1 + u * 1.5), r, -0.5, 0, Math.PI * 2); g.fill(); }
  g.globalAlpha = 1;
});
const revealVS = panelVS;
const revealFS = `uniform sampler2D tMap; uniform float uP, uA, uT; varying vec2 vUv; ${GLSL_NOISE}
  void main(){ vec4 c = texture2D(tMap, vUv); float edge = uP*1.25 - vUv.x - (noise(vUv*vec2(9.,30.))-.5)*.18; float a = smoothstep(0., .06, edge);
    gl_FragColor = vec4(c.rgb, c.a*a*uA); }`;
function revealQuad(tex, order) {
  const m = new THREE.ShaderMaterial({ vertexShader: revealVS, fragmentShader: revealFS, transparent: true, depthTest: false, depthWrite: false, uniforms: { tMap: { value: tex }, uP: { value: 0 }, uA: { value: 0 }, uT: { value: 0 } } });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); mesh.renderOrder = order; mesh.visible = false; scene.add(mesh); return mesh;
}
const slashQ = revealQuad(slashTex, 30), bloodQ = revealQuad(bloodTex, 25);

// Sprechblasen
function bubbleTex(lines, kind) {
  return ctex(1024, 640, (g, w, h) => {
    g.font = '700 italic 76px Lettering, "Comic Sans MS", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lw = Math.max(...lines.map((l) => g.measureText(l).width)), bw = Math.min(w - 60, lw + 150), bh = lines.length * 86 + 120;
    const cx = w / 2, cy = h / 2 - 20;
    g.lineWidth = 7; g.strokeStyle = '#0a0a0a'; g.fillStyle = '#efe9dc';
    if (kind === 'box') { g.fillStyle = '#efe9dc'; g.beginPath(); g.rect(cx - bw / 2, cy - bh / 2, bw, bh); g.fill(); g.stroke(); }
    else {
      g.beginPath(); g.ellipse(cx, cy, bw / 2 + 20, bh / 2 + 10, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(cx + (kind === 'r' ? 60 : -60), cy + bh / 2 - 4); g.lineTo(cx + (kind === 'r' ? 170 : -170), cy + bh / 2 + 80); g.lineTo(cx + (kind === 'r' ? 130 : -130), cy + bh / 2 - 10); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#efe9dc'; g.beginPath(); g.ellipse(cx, cy, bw / 2 + 16, bh / 2 + 6, 0, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#111'; lines.forEach((l, i) => g.fillText(l, cx, cy + (i - (lines.length - 1) / 2) * 86));
  });
}
function bubbleMesh(tex) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false })); m.renderOrder = 40; m.visible = false; scene.add(m); return m; }
let bubbles = null;
function makeBubbles() {
  bubbles = {
    mei: bubbleMesh(bubbleTex(['DU BIST', 'ZU SPÄT, RYU.'], 'l')),
    mask: bubbleMesh(bubbleTex(['DANN BEENDEN', 'WIR ES HIER.'], 'r')),
    war: bubbleMesh(bubbleTex(['… DER KRIEG', 'HAT ERST', 'BEGONNEN.'], 'box')),
  };
}
function placeBubble(m, t, t0, cx, cy, wFrac) {
  const k = prog(t, t0, t0 + 0.35); if (k <= 0) { m.visible = false; return; }
  const s = back(k), w = wFrac * (aspect < 1 ? 1.7 : 1), hh = w * aspect * 0.625;
  m.visible = true; m.position.set(cx, cy, 0.9); m.scale.set(w * s, hh * s, 1); m.material.opacity = Math.min(1, k * 2);
  m.rotation.z = Math.sin(t * 1.3) * 0.006;
}

// Titel
const titleTex = ctex(2048, 1152, (g, w, h) => {
  // roter Pinselschwung hinter dem Namen
  brushStroke(g, curve(260, 560, 1820, 520, 30, 50, true), 260, '#7e1016', 1.4, 21);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = 'italic 700 420px "Times New Roman", Georgia, serif'; g.fillStyle = '#ece6da'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; g.fillText('RYU', w / 2, 640); g.shadowBlur = 0;
  // trockene Pinselspuren in die Buchstaben schneiden
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 520; i++) { const y = 300 + h1(i) * 380, x = 520 + h1(i * 3) * 1000, l = 40 + h1(i * 5) * 260; g.globalAlpha = 0.25 + h1(i * 7) * 0.6; g.fillRect(x, y, l, 1 + h1(i * 9) * 3); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.font = '600 64px Georgia, serif'; g.letterSpacing = '26px'; g.fillStyle = '#d9d2c4'; g.fillText('DARK WUXIA SERIES', w / 2 + 13, 800);
  g.letterSpacing = '6px'; g.font = '500 46px Georgia, serif'; g.fillStyle = '#a49c8e'; g.fillText('EPISODE 01  —  DER VERBANNTE', w / 2 + 3, 900); g.letterSpacing = '0px';
  // Siegel
  g.fillStyle = '#9e1219'; g.fillRect(1640, 300, 150, 190); g.fillStyle = '#efe6d6'; g.font = '700 74px "Songti SC","STSong","Noto Serif SC",serif'; g.fillText('九', 1715, 380); g.fillText('剑', 1715, 465);
});
const titleQ = (() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ vertexShader: panelVS, transparent: true, depthTest: false, depthWrite: false, uniforms: { tMap: { value: titleTex }, uP: { value: 0 }, uA: { value: 0 } },
  fragmentShader: `uniform sampler2D tMap; uniform float uP, uA; varying vec2 vUv; ${GLSL_NOISE} void main(){ vec4 c = texture2D(tMap, vUv); float e = uP*1.3 - vUv.x - (noise(vUv*vec2(12.,40.))-.5)*.25; gl_FragColor = vec4(c.rgb, c.a*smoothstep(0.,.08,e)*uA); }` })); m.renderOrder = 50; m.visible = false; scene.add(m); return m; })();

/* ---------- Panel-Bruch (15–17 s): Scherben aus dem eingefrorenen Bild ---------- */
const shards = (() => {
  const cols = 9, rows = 6, pos = [], ctr = [], rnd = [];
  const P = (i, j) => [i / cols + (i > 0 && i < cols ? (h1(i * 13 + j * 7) - 0.5) * 0.7 / cols : 0), j / rows + (j > 0 && j < rows ? (h1(i * 3 + j * 17) - 0.5) * 0.7 / rows : 0)];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
    for (const tri of (h1(i + j * 9) > 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]])) {
      const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3, r = h1(cx * 91 + cy * 37);
      tri.forEach((v) => { pos.push(v[0], v[1], 0.95); ctr.push(cx, cy); rnd.push(r, h1(r * 17)); });
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('ctr', new THREE.Float32BufferAttribute(ctr, 2)); g.setAttribute('rnd', new THREE.Float32BufferAttribute(rnd, 2));
  const bary = []; for (let i = 0; i < pos.length / 9; i++) bary.push(1, 0, 0, 0, 1, 0, 0, 0, 1); g.setAttribute('bary', new THREE.Float32BufferAttribute(bary, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { tMap: { value: rtFreeze.texture }, uP: { value: 0 }, uCrack: { value: 0 }, uAsp: { value: 1.77 }, uHit: { value: new THREE.Vector2(0.55, 0.5) } },
    vertexShader: `attribute vec2 ctr, rnd; attribute vec3 bary; uniform float uP, uAsp; uniform vec2 uHit; varying vec2 vS; varying vec3 vB; varying float vF;
      void main(){ vS = position.xy; vB = bary; vec2 dir = ctr - uHit; float dist = length(dir*vec2(uAsp,1.)); dir = normalize(dir+1e-4);
        float k = clamp(uP*1.6 - dist*.9 - rnd.x*.25, 0., 1.); k = k*k;
        float ang = k*(rnd.y-.5)*7.; vec2 p = position.xy - ctr; p.x *= uAsp; p = mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*p; p.x /= uAsp; p *= 1. - k*.35;
        p += ctr + dir*k*(.6+rnd.x*.8) + vec2(0., -k*k*.4); vF = k;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p, .95, 1.); }`,
    fragmentShader: `uniform sampler2D tMap; uniform float uCrack; varying vec2 vS; varying vec3 vB; varying float vF;
      void main(){ vec3 c = texture2D(tMap, vS).rgb; float e = min(min(vB.x,vB.y),vB.z); float line = smoothstep(.035,.0,e)*uCrack;
        c = mix(c, vec3(.95,.93,.9), line); c *= 1. - vF*.35; gl_FragColor = vec4(c, 1.-smoothstep(.75,1.,vF)); }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 35; mesh.visible = false; scene.add(mesh); return mesh;
})();

/* ---------- Post: Regen, Speed-Lines, Tusche-Modus, Korn, Blitz ---------- */
// Farbwelten (Gradient-Map auf Helligkeit, Rot wird Akzent). ?farbe=1..3 oder window.NK_GRADE
const GRADES = {
  1: { sh: [0.035, 0.05, 0.10], mid: [0.25, 0.32, 0.42], hi: [0.93, 0.88, 0.78], ac: [0.86, 0.20, 0.10], amt: 0.85 },   // Mondtusche: Indigo, Schiefer, Knochenpapier, Zinnober
  2: { sh: [0.02, 0.06, 0.05], mid: [0.17, 0.34, 0.31], hi: [0.92, 0.85, 0.66], ac: [0.72, 0.06, 0.10], amt: 0.85 },   // Jade-Nacht: Jade, Pergament, Lackrot
  3: { sh: [0.07, 0.035, 0.03], mid: [0.40, 0.27, 0.21], hi: [0.97, 0.80, 0.55], ac: [0.90, 0.27, 0.08], amt: 0.8 },   // Laternenglut: Umbra, Bernstein, Glutorange
};
const qFarbe = new URLSearchParams(location.search).get('farbe');
const GRADE = GRADES[qFarbe] || null;   // Standard: keine Umfärbung, Farben kommen aus der Referenzpalette
const post = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  uniforms: { tScene: { value: rt.texture }, uT: { value: 0 }, uRT: { value: 0 }, uRain: { value: 1 }, uRes: { value: new THREE.Vector2(1920, 1080) }, uFlash: { value: 0 }, uFade: { value: 0 }, uInk: { value: 0 }, uShake: { value: new THREE.Vector2() }, uSpeed: { value: 0 }, uSpeedC: { value: new THREE.Vector2(0.5, 0.5) }, uBlack: { value: 0 }, uGSh: { value: new THREE.Vector3(...(GRADE ? GRADE.sh : [0,0,0])) }, uGMid: { value: new THREE.Vector3(...(GRADE ? GRADE.mid : [.5,.5,.5])) }, uGHi: { value: new THREE.Vector3(...(GRADE ? GRADE.hi : [1,1,1])) }, uGAc: { value: new THREE.Vector3(...(GRADE ? GRADE.ac : [1,0,0])) }, uGAmt: { value: GRADE ? GRADE.amt : 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `uniform sampler2D tScene; uniform float uT, uRT, uRain, uFlash, uFade, uInk, uSpeed, uBlack; uniform vec2 uRes, uShake, uSpeedC; uniform vec3 uGSh, uGMid, uGHi, uGAc; uniform float uGAmt; varying vec2 vUv;
  ${GLSL_NOISE}
  float rainL(vec2 p, float t, float sc, float spd, float th){ p.x += p.y*.22; vec2 g = vec2(p.x*sc, p.y*sc*.11 + t*spd); vec2 id = floor(g), f = fract(g);
    float h = hash(id); float x = .15+.7*fract(h*17.31); float w = smoothstep(.055, 0., abs(f.x - x)); float len = smoothstep(.0,.25,f.y)*smoothstep(.95,.55,f.y);
    return w*len*step(th, h); }
  void main(){
    vec2 uv = vUv + uShake;
    vec3 c = texture2D(tScene, uv).rgb;
    // Leuchten: Laternen, Glut, Mond, Funken strahlen in Regen und Nebel aus
    vec3 glow = vec3(0.);
    for (int i = 0; i < 12; i++) { float a = float(i)*.5236; for (int r = 1; r <= 2; r++) {
      vec3 s = texture2D(tScene, uv + vec2(cos(a)/uRes.x*uRes.y, sin(a))*.012*float(r)).rgb;
      float w = clamp((s.r - s.b)*4., 0., 1.); glow += s * max(max(s.r,max(s.g,s.b)) - .55, 0.) * (.15 + w) * (1.0/float(r)); } }
    c += glow * .22;
    if (uGAmt > 0.) {   // Farbgrading: Helligkeit -> Schatten/Mitte/Licht, Rot -> Akzent
      float gL = dot(c, vec3(.299,.587,.114)); float gR = smoothstep(.06,.22, c.r - max(c.g,c.b));
      float k = pow(clamp(gL*1.15, 0., 1.), .75);
      vec3 gm = k < .45 ? mix(uGSh, uGMid, k/.45) : mix(uGMid, uGHi, (k-.45)/.55);
      gm = mix(gm, uGAc*(.35+.9*gL), gR);
      c = mix(c, gm, uGAmt);
    }
    float asp = uRes.x/uRes.y; vec2 p = vec2(uv.x*asp, uv.y);
    float r = rainL(p, uRT, 120., 2.6, .5)*.16 + rainL(p+3.1, uRT, 60., 2.0, .58)*.24 + rainL(p+7.7, uRT, 26., 1.4, .8)*.34;
    c += vec3(.86,.88,.92)*r*uRain;
    
    // Speed-Lines
    vec2 d = (uv - uSpeedC)*vec2(asp,1.); float ang = atan(d.y, d.x); float rad = length(d);
    float sl = step(.86, hash(vec2(floor(ang*90.), floor(uT*24.)))) * smoothstep(.25, .9, rad);
    c = mix(c, vec3(.95), sl*uSpeed*.7);
    // Tusche-Modus: harte Tusche auf Papier, Rot bleibt
    float L = dot(c, vec3(.299,.587,.114)); float red = smoothstep(.06,.2, c.r - max(c.g,c.b));
    vec3 paper = vec3(.859,.824,.784)*(.94+.06*noise(uv*vec2(asp,1.)*90.));
    vec3 ink = mix(vec3(.051,.051,.063), paper, smoothstep(.3, .52, L + (noise(uv*300.)-.5)*.06));
    ink = mix(ink, vec3(.478,.122,.141), red);
    c = mix(c, ink, uInk);
    // Korn, Vignette, Blitz, Blende
    float gr = hash(uv*uRes + floor(uT*12.)*13.) - .5; c += gr*.045;
    vec2 v = vUv - .5; c *= 1. - dot(v,v)*.32;
    c = mix(c, vec3(1.), uFlash); c = mix(c, vec3(0.), max(uFade, uBlack));
    gl_FragColor = vec4(c, 1.);
  }`, depthTest: false, depthWrite: false }));
post.frustumCulled = false;
const postScene = new THREE.Scene(); postScene.add(post);
const postCam = new THREE.Camera();

/* ---------- Zeitplan (Hybrid-Pilot, Panels 01–12) ---------- */
// Regen-Zeit läuft in der Zeitlupe (P09) langsamer
const SLOW_A = 23.15, SLOW_B = 25.7, SLOW_K = 0.12;
const rainTime = (t) => (t < SLOW_A ? t : t < SLOW_B ? SLOW_A + (t - SLOW_A) * SLOW_K : SLOW_A + (SLOW_B - SLOW_A) * SLOW_K + (t - SLOW_B));
const portrait = () => aspect < 1;

const H = (id) => !!(TEX[id] && TEX[id].img);
function shots(t) {
  const D = [];
  const P = (id, o) => D.push(Object.assign({ id, q: FULL, t }, o));
  if (t < 3) { // 01 Establishing – Tempelstadt im Regen (Motion Comic)
    const k = t / 3; P('P01', { zoom: lerp(1.0, 1.16, eio(k)), cx: lerp(0.5, 0.42, k), cy: lerp(0.5, 0.46, k), px: lerp(-1, 1, k), flow: 1, alpha: 1 });
  } else if (t < 6) { // 02 Ryu erreicht sein Ziel – Panel schiebt sich schräg ins Bild
    const k = (t - 3) / 3, e = eo(prog(t, 3, 3.45));
    P('P01', { zoom: 1.16 + k * 0.05, cx: 0.42, cy: 0.46, px: 1, flow: 1, bright: lerp(1, 0.55, e) });
    const q = portrait() ? [[0, 0.02], [1, 0.02], [1, 0.7], [0, 0.78]] : [[0.3, 0.03], [0.985, 0.03], [0.985, 0.97], [0.38, 0.97]];
    P('P02', { q: offQ(q, portrait() ? 0 : (1 - e) * 0.8, portrait() ? -(1 - e) * 0.9 : 0), zoom: lerp(1.04, 1.14, k), cx: lerp(0.56, 0.6, k), cy: 0.56, px: lerp(0.6, -0.6, k), border: 9 });
  } else if (t < 9) { // 03 Im Inneren wartet jemand
    const k = (t - 6) / 3; P('P03', { zoom: lerp(1.0, 1.18, eio(k)), cx: lerp(0.45, 0.52, k), cy: 0.5, px: lerp(-0.8, 0.8, k), flow: 0.3 });
  } else if (t < 12) { // 04 Mei stellt ihn zur Rede – Seite teilt sich
    const k = (t - 9) / 3, e = eo(prog(t, 9, 9.5));
    const qa = portrait() ? lerpQ(FULL, [[0, 0.52], [1, 0.48], [1, 1], [0, 1]], e) : lerpQ(FULL, [[0, 0], [0.47, 0], [0.53, 1], [0, 1]], e);
    const qb = portrait() ? [[0, 0], [1, 0], [1, 0.46], [0, 0.5]] : [[0.49, 0], [1, 0], [1, 1], [0.55, 1]];
    P('P03', { q: qa, zoom: 1.18 + k * 0.04, cx: 0.52, cy: 0.5, px: 0.8, border: 9 * e });
    P('P04', { q: offQ(inset(qb, 0.006), portrait() ? 0 : (1 - e) * 0.6, portrait() ? -(1 - e) * 0.6 : 0), zoom: lerp(1.0, 1.1, k), cx: lerp(0.5, 0.54, k), cy: 0.55, px: lerp(0.7, -0.5, k), border: 9 });
  } else if (t < 15.05) { // 05 Die wahren Gegner treten hervor
    const k = (t - 12) / 3; P('P05', { zoom: lerp(1.12, 1.0, eo(k)), cy: lerp(0.47, 0.5, k), px: lerp(0.0, 0.9, k), py: lerp(-0.5, 0.2, k) });
  } else if (t < 17) { // 06 Übergang – Panels zerbrechen, Auge + Klinge
    const k = (t - 15) / 2;
    if (H('P06')) P('P06', { zoom: lerp(1.22, 1.06, eo(k)), cx: 0.5, cy: 0.5, px: lerp(-0.5, 0.5, k), wind: 1.4 });
    else if (t < 16.05) P('P02', { zoom: lerp(3.4, 3.0, eo(k * 2)), cx: 0.53, cy: 0.645, px: lerp(-0.5, 0.3, k), wind: 1.4 }); // Auge
    else P('P02', { zoom: lerp(2.9, 2.5, eo(prog(t, 16.05, 17))), cx: 0.6, cy: lerp(0.25, 0.3, prog(t, 16.05, 17)), px: lerp(0.6, -0.6, k), wind: 1.6 }); // Klinge wird gezogen
  } else if (t < 20) { // 07 Ryu kontert (Voll-Animation)
    const k = (t - 17) / 3;
    if (H('P07')) P('P07', { zoom: lerp(1.32, 1.06, eo(prog(t, 17, 17.7))) + k * 0.05, cx: 0.5, cy: 0.5, px: lerp(1.2, -0.6, eo(k)), wind: 1.8 });
    else P('P03', { zoom: lerp(3.0, 2.1, eo(prog(t, 17, 17.6))) + k * 0.15, cx: lerp(0.34, 0.31, k), cy: 0.47, px: lerp(1.2, -0.8, eo(k)), wind: 2.2 });
  } else if (t < 23.15) { // 08 Schlagabtausch
    const k = (t - 20) / 3.15; const hit = Math.max(0, 1 - Math.abs(t - 20.55) / 0.25);
    if (H('P08')) P('P08', { zoom: 1.08 + hit * 0.05 + k * 0.06, cx: 0.5, cy: 0.5, px: lerp(-0.9, 0.9, k), wind: 1.8 });
    else if (t < 21.0) P('P05', { zoom: 2.1 + hit * 0.25, cx: 0.52, cy: 0.73, px: lerp(-0.9, 0.2, k * 3), wind: 2 });           // Maske greift an
    else if (t < 21.6) P('P02', { zoom: 2.3 + (t - 21) * 0.4, cx: 0.5, cy: 0.6, px: 0.8, wind: 2.2 });                          // Ryu weicht aus
    else P('P05', { zoom: lerp(2.2, 1.8, eo(prog(t, 21.6, 23.15))), cx: 0.72, cy: 0.56, px: lerp(0.9, -0.4, prog(t, 21.6, 23.15)), wind: 2 }); // zweiter Gegner
  } else if (t < 26) { // 09 Der Anführer fällt – Zeitlupe
    const k = (t - 23.15) / 2.85;
    if (H('P09')) P('P09', { zoom: lerp(1.0, 1.08, k), cx: 0.47, cy: 0.56, px: lerp(-0.4, 0.4, k), wind: 0.25 });
    else P('P05', { zoom: lerp(1.7, 2.05, k), cx: 0.52, cy: lerp(0.7, 0.66, k), px: lerp(-0.4, 0.4, k), wind: 0.25 });
  } else if (t < 28) { // 10 Ryu erkennt die größere Bedrohung
    const k = (t - 26) / 2;
    if (H('P10')) P('P10', { zoom: lerp(1.02, 1.14, eio(k)), cx: 0.5, cy: lerp(0.52, 0.56, k), px: 0, py: lerp(-0.5, 0.5, k), wind: 1 });
    else P('P02', { zoom: lerp(2.0, 2.9, eio(k)), cx: 0.53, cy: lerp(0.6, 0.64, k), px: 0, py: lerp(-0.5, 0.5, k), wind: 1 });
  } else if (t < 30.6) { // 11 Teaser – der wahre Krieg (Motion Comic, gerahmt)
    const k = (t - 28) / 2.6, e = eo(prog(t, 28, 28.5));
    if (H('P11')) P('P11', { q: inset(FULL, lerp(0, 0.035, e)), zoom: lerp(1.1, 1.02, k), cx: 0.5, cy: 0.5, px: lerp(-0.8, 0.8, k), flow: 1, border: 10 * e });
    else P('P01', { q: inset(FULL, lerp(0, 0.035, e)), zoom: lerp(1.6, 1.15, eo(k)), cx: lerp(0.62, 0.6, k), cy: 0.56, px: lerp(-0.8, 0.8, k), flow: 1, border: 10 * e, bright: 0.85 });
  }
  return D;
}

/* ---------- Bild für Zeit t ---------- */
function frame(t) {
  const W = renderer.domElement.width, H = renderer.domElement.height;
  slots.forEach((s) => (s.visible = false));
  const D = shots(t);
  D.forEach((o, i) => drawPanel(i, o));

  // Funken
  [sparkA, sparkB, sparkC].forEach((m) => { m.uniforms.uOn.value = 0; m.uniforms.uPR.value = H / 1080; });
  if (t > 17 && t < 20) { fireBurst(sparkA, t, 17.15, [0.78, 0.55], [0.4, 1], 0.8, 0.9, 0.8); fireBurst(sparkC, t, 18.4, [0.8, 0.56], [1, 0.6], 0.7, 0.7, 0.7); }
  if (t > 20 && t < 23.15) { fireBurst(sparkB, t, 20.5, [0.63, 0.52], [0, 1], 2.0, 1.1, 0.9); fireBurst(sparkA, t, 21.6, [0.63, 0.52], [0.2, 1], 1.4, 0.9, 0.8); }
  if (t > 23.15 && t < 26) { const st = rainTime(t); fireBurst(sparkC, st, rainTime(23.3), [0.45, 0.6], [1, 0.3], 0.6, 0.6, 0.9); }
  // Blüten
  const pet = (t < 3 ? 0.9 : 0) + (t > 20 && t < 23.15 ? 1 : 0) + (t > 28 && t < 30.6 ? 0.6 : 0);
  petals.uniforms.uOn.value = pet; petals.uniforms.uT.value = rainTime(t); petals.uniforms.uPR.value = H / 1080; petals.uniforms.uWind.value = t > 20 ? 2.2 : 1;

  // Blut-Tusche (P09) und Schnitt-Strich (P06)
  const bk = prog(rainTime(t), rainTime(23.25), rainTime(25.2));
  bloodQ.visible = t > 23.2 && t < 26; bloodQ.material.uniforms.uP.value = eo(bk); bloodQ.material.uniforms.uA.value = 1 - prog(t, 25.7, 26);
  bloodQ.position.set(0.42, 0.6, 0.85); bloodQ.scale.set(portrait() ? 1.5 : 0.85, (portrait() ? 1.5 : 0.85) * aspect * 0.5, 1); bloodQ.rotation.z = -0.05;
  slashQ.visible = t > 15.55 && t < 17.2; slashQ.material.uniforms.uP.value = eo(prog(t, 15.6, 15.95)); slashQ.material.uniforms.uA.value = 1 - prog(t, 16.6, 17.1);
  slashQ.position.set(0.5, 0.42, 0.97); slashQ.scale.set(1.25, 1.25 * aspect * 0.5, 1); slashQ.rotation.z = 0.05;

  // Sprechblasen
  if (bubbles) {
    placeBubble(bubbles.mei, t, 10.0, portrait() ? 0.76 : 0.885, portrait() ? 0.9 : 0.84, 0.21);
    if (t >= 12) bubbles.mei.visible = false;
    placeBubble(bubbles.mask, t, 12.7, portrait() ? 0.38 : 0.2, portrait() ? 0.22 : 0.25, 0.22);
    if (t >= 15.05) bubbles.mask.visible = false;
    placeBubble(bubbles.war, t, 28.7, portrait() ? 0.5 : 0.8, portrait() ? 0.8 : 0.72, 0.19);
    if (t >= 30.6) bubbles.war.visible = false;
  }
  // Titel
  const tk = prog(t, 30.9, 31.9); titleQ.visible = t > 30.6; titleQ.material.uniforms.uP.value = eo(tk); titleQ.material.uniforms.uA.value = 1;
  const tw = portrait() ? 0.98 : 0.72; titleQ.position.set(0.5, 0.52, 0.99); titleQ.scale.set(tw * (1 + (t - 30.6) * 0.012), tw * aspect * 0.5625 * (1 + (t - 30.6) * 0.012), 1);

  // Panel-Bruch: P05 bei 15,0 s einfrieren, Scherben fliegen
  const shatter = t >= 15.0 && t < 16.4;
  if (shatter) {
    const keep = [shards.visible, slashQ.visible, titleQ.visible];
    shards.visible = false; slashQ.visible = false; petals.uniforms.uOn.value = 0;
    slots.forEach((s) => (s.visible = false)); shots(15.0).forEach((o, i) => drawPanel(i, o));
    if (bubbles) placeBubble(bubbles.mask, 15.0, 12.7, portrait() ? 0.38 : 0.2, portrait() ? 0.22 : 0.25, 0.22);
    renderer.setRenderTarget(rtFreeze); renderer.render(scene, cam);
    if (bubbles) bubbles.mask.visible = false;
    slots.forEach((s) => (s.visible = false)); D.forEach((o, i) => drawPanel(i, o));
    slashQ.visible = keep[1]; petals.uniforms.uOn.value = pet;
    shards.visible = true; shards.material.uniforms.uCrack.value = sm(prog(t, 15.0, 15.25)) * (1 - prog(t, 15.5, 15.8));
    shards.material.uniforms.uP.value = prog(t, 15.22, 16.3); shards.material.uniforms.uAsp.value = aspect;
  } else shards.visible = false;

  renderer.setRenderTarget(rt); renderer.setClearColor(0x0c0c0e, 1); renderer.clear(); renderer.render(scene, cam);

  // Post
  const u = post.material.uniforms;
  u.uT.value = t; u.uRT.value = rainTime(t); u.uRes.value.set(W, H);
  u.uRain.value = (t < 30.6 ? 1 : 1 - prog(t, 30.6, 31.2)) * (t > 15 && t < 15.5 ? 0.5 : 1);
  const light = (t > 13.45 && t < 13.55) || (t > 13.68 && t < 13.74) ? 0.55 : 0;
  const clash = Math.max(0, 1 - Math.abs(t - 20.52) / 0.07) * 0.8 + Math.max(0, 1 - Math.abs(t - 17.12) / 0.06) * 0.5 + Math.max(0, 1 - Math.abs(t - 15.02) / 0.05) * 0.6;
  u.uFlash.value = light + clash;
  const shakeA = Math.max(0, 1 - (t - 17.05) / 0.4) * (t > 17.05 ? 1 : 0) + Math.max(0, 1 - (t - 20.5) / 0.5) * (t > 20.5 ? 1.3 : 0) + Math.max(0, 1 - (t - 15.0) / 0.3) * (t > 15 ? 0.8 : 0);
  const fr = Math.floor(t * 30); u.uShake.value.set((h1(fr) - 0.5) * 0.02 * shakeA, (h1(fr + 99) - 0.5) * 0.02 * shakeA);
  u.uSpeed.value = (t > 17 && t < 17.7 ? 1 - prog(t, 17.2, 17.7) : 0) + (t > 20.45 && t < 21 ? 1 - prog(t, 20.6, 21) : 0);
  u.uSpeedC.value.set(0.52, 0.5);
  u.uInk.value = sm(prog(t, 15.0, 15.08)) * (1 - sm(prog(t, 16.2, 16.6))) + sm(prog(t, 23.2, 23.35)) * (1 - sm(prog(t, 24.9, 25.5))) * 0.55;
  u.uFade.value = Math.max(1 - prog(t, 0, 0.6), prog(t, 32.3, 33));
  u.uBlack.value = t > 30.6 ? 1 - 0.0 : 0; // Titel auf Schwarz: Szene dunkel, Titel liegt in rt → s. u.
  u.uBlack.value = 0;
  renderer.setRenderTarget(null); renderer.render(postScene, postCam);
}

/* ---------- Größe, Abspielen, Render-Haken ---------- */
function resize() {
  const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, w < 800 ? 2 : 1.5);
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false); aspect = w / h;
  rt.setSize(Math.round(w * pr), Math.round(h * pr)); rtFreeze.setSize(Math.round(w * pr), Math.round(h * pr));
}
addEventListener('resize', resize); resize();
let t = 0, playing = true, prev = performance.now();
const playB = document.getElementById('play');
// Tonspur: von tools/ton.py im Code synthetisiert (onetake-Tonpalette + Wuxia-Materialien + lokale Stimmen)
const TON = new URL('./ton.m4a?v=4', import.meta.url).href;
const snd = (() => { const a = new Audio(); a.preload = 'auto'; a.src = TON; return {
  start(t) { a.currentTime = Math.min(t, LEN - 0.05); a.play().catch(() => {}); }, stop() { a.pause(); }, loop() { a.currentTime = 0; a.play().catch(() => {}); },
  drift(t) { if (!a.paused && Math.abs(a.currentTime - t) > 0.12) a.currentTime = t; } }; })(), sndOn = { v: false };
const sndB = document.createElement('button'); sndB.type = 'button'; sndB.className = 'snd'; sndB.textContent = '♪ Ton an'; sndB.setAttribute('aria-pressed', 'false');
playB.parentNode.insertBefore(sndB, playB);
sndB.addEventListener('click', () => { sndOn.v = !sndOn.v; sndB.textContent = sndOn.v ? '♪ Ton aus' : '♪ Ton an'; sndB.setAttribute('aria-pressed', String(sndOn.v)); if (sndOn.v && playing) snd.start(t); else snd.stop(); });
playB.addEventListener('click', () => { playing = !playing; playB.textContent = playing ? '❚❚' : '►'; playB.setAttribute('aria-label', playing ? 'Pause' : 'Abspielen'); if (sndOn.v) { if (playing) snd.start(t); else snd.stop(); } });
document.getElementById('again').addEventListener('click', () => { t = 0; if (sndOn.v && playing) snd.start(0); });
window.NKfilm = (tt) => frame(tt);
// Ereignisse für den Ton (tools/ton.py liest sie aus, damit Bild und Ton dieselben Zeiten haben).
// pan: -1 links … 1 rechts (Bildposition), v: Stärke
window.__events = () => ({ T: LEN, events: [
  { t: 3.0, kind: 'cut', pan: 0.3, v: 0.6 }, { t: 9.0, kind: 'cut', pan: 0.2, v: 0.5 }, { t: 12.0, kind: 'cut', pan: -0.2, v: 0.7 },
  { t: 10.05, kind: 'bubble', pan: 0.6, v: 0.4, line: 'mei' }, { t: 12.75, kind: 'bubble', pan: -0.5, v: 0.4, line: 'maske' }, { t: 28.75, kind: 'bubble', pan: 0.5, v: 0.4, line: 'krieg' },
  { t: 13.45, kind: 'thunder', pan: 0, v: 1 },
  { t: 15.0, kind: 'shatter', pan: 0.1, v: 1 }, { t: 15.55, kind: 'slash', pan: -0.3, v: 0.8, pan_to: 0.4 },
  { t: 16.05, kind: 'draw', pan: 0.2, v: 0.7 },
  { t: 16.9, kind: 'swing', pan: -0.5, v: 0.7, pan_to: 0.5 }, { t: 17.12, kind: 'clash', pan: 0.56, v: 0.75 }, { t: 18.4, kind: 'clash', pan: 0.6, v: 0.5 },
  { t: 20.3, kind: 'swing', pan: 0.5, v: 0.8, pan_to: -0.1 }, { t: 20.52, kind: 'clash', pan: 0.26, v: 1 }, { t: 21.0, kind: 'swing', pan: -0.3, v: 0.6, pan_to: 0.3 }, { t: 21.6, kind: 'clash', pan: 0.26, v: 0.65 },
  { t: 23.1, kind: 'swing', pan: -0.4, v: 0.8, pan_to: 0.2 }, { t: 23.3, kind: 'cut_flesh', pan: -0.1, v: 0.9 },
  { t: 26.0, kind: 'cut', pan: 0, v: 0.4 }, { t: 28.0, kind: 'cut', pan: -0.2, v: 0.5 },
  { t: 30.9, kind: 'title', pan: 0, v: 1 },
], scenes: [[0, 6, 'aussen'], [6, 12, 'innen'], [12, 15, 'aussen'], [15, 23.15, 'kampf'], [23.15, 25.6, 'zeitlupe'], [25.6, 30.6, 'aussen'], [30.6, 33, 'titel']] });
const rendering = new URLSearchParams(location.search).has('render');
if (rendering) document.body.classList.add('render');
Promise.all([texReady, document.fonts.load('700 italic 76px Lettering').catch(() => {})]).then(() => {
  makeBubbles(); document.body.classList.add('ready'); window.NKready = true;
  if (!rendering) { prev = performance.now(); const loop = (now) => { const dt = clamp((now - prev) / 1000, 0, 0.1); prev = now; if (playing) { t += dt; if (t >= LEN) { t -= LEN; if (sndOn.v) snd.loop(); } else if (sndOn.v) snd.drift(t); } frame(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
});
