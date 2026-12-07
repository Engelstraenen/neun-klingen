/* NEUN KLINGEN – Anime-Stile in 3D
   Eine durchgehend animierte Szene (Three.js), fünf Looks über Materialien + Post-Shader,
   beim Höhepunkt kippt jeder Look in den Tusche-Modus (墨). Alles im Code, keine Bilder. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const { lerp, prog, ease, hash, noise, pose, keys } = window.NK;
const L = 12, INK_A = 7.1, INK_B = 9.0; // Tusche-Fenster
const PX = 0.0105; // 2D-Rig-Pixel → Meter

/* ---------------- Stile ---------------- */
const STYLES = [
  { cn: '写实', name: 'Dunkler Realismus', sub: 'Spielfilm-Look · Bloom · Korn', mode: 0, toon: false, outline: false, bloom: 0.55, hold: 0,
    text: 'Stilisierter Realismus: echte Lichter, nasser Stein, Volumenlicht, entsättigt mit Filmkorn.' },
  { cn: '赛璐', name: 'Cel-Anime', sub: 'harte Schatten · Konturen', mode: 1, toon: 3, outline: true, bloom: 0.35, hold: 0,
    text: 'Klassischer Anime: zwei bis drei harte Schattenstufen, schwarze Konturen, klare Farben.' },
  { cn: '彩绘', name: 'Painterly', sub: 'gemalte Flächen · Papier', mode: 2, toon: 5, outline: false, bloom: 0.5, hold: 0,
    text: 'Wie bewegte Concept-Art: Pinselflächen (Kuwahara-Filter), weiche Stufen, Papierstruktur.' },
  { cn: '九零', name: 'Seinen 90er', sub: '12 B/s · Korn · Farbsaum', mode: 3, toon: 2, outline: true, bloom: 0.25, hold: 12,
    text: 'Rauer Zeichentrick der 90er: Bewegung auf Zweien, Filmkorn, Farbsäume, warme Nacht.' },
  { cn: '哥特', name: 'Gothic Schwarz-Rot', sub: 'Schwarz · Knochenweiß · Rot', mode: 4, toon: false, outline: true, bloom: 0.4, hold: 0,
    text: 'Düsteres Gothic: nur Schwarz, Knochenweiß und Blutrot, harte Kontraste.' },
];

/* ---------------- Renderer ---------------- */
const canvas = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0c1016');
scene.fog = new THREE.FogExp2('#18202a', 0.042);
const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 120);

/* ---------------- Texturen aus Code ---------------- */
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); }
  t.anisotropy = 4;
  return t;
}
const stoneTex = canvasTex(512, 512, (c, w, h) => {
  c.fillStyle = '#3a3c40'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) {
    const ox = (y % 2) * 42, g = 48 + hash(x * 7 + y * 13) * 26 | 0;
    c.fillStyle = `rgb(${g},${g + 2},${g + 6})`;
    c.fillRect(x * 86 + ox + 3, y * 64 + 3, 80, 58);
  }
  for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
}, 7);
const robeTex = canvasTex(256, 256, (c, w, h) => { // Mantel aus vernähten Talismanen
  c.fillStyle = '#26221d'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) {
    const x = i * 29 + (i % 2) * 6;
    c.fillStyle = `rgba(${150 + hash(i) * 40 | 0},${120 + hash(i) * 30 | 0},70,0.28)`; c.fillRect(x, 0, 22, h);
    c.strokeStyle = 'rgba(150,30,25,0.35)'; c.lineWidth = 2;
    for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(x + 4, 20 + k * 40); c.lineTo(x + 18, 30 + k * 40); c.stroke(); }
  }
});
const paperTex = canvasTex(512, 512, (c, w, h) => {
  c.fillStyle = '#e9e0cb'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) { c.strokeStyle = `rgba(110,85,50,${Math.random() * 0.08})`; c.lineWidth = Math.random(); const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 6.3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30); c.stroke(); }
});
paperTex.wrapS = paperTex.wrapT = THREE.RepeatWrapping;

/* ---------------- Materialien: jeder Teil hat Standard + Toon ---------------- */
const gradients = {};
function gradientMap(n) {
  if (gradients[n]) return gradients[n];
  const d = new Uint8Array(n); for (let i = 0; i < n; i++) d[i] = Math.round((i / (n - 1)) ** 0.9 * 255);
  const t = new THREE.DataTexture(d, n, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  return (gradients[n] = t);
}
const MATS = [];
function mat(o) {
  const std = new THREE.MeshStandardMaterial(o);
  const toon = new THREE.MeshToonMaterial({ color: o.color, map: o.map || null, emissive: o.emissive || 0x000000, emissiveIntensity: o.emissiveIntensity ?? 1, transparent: !!o.transparent, opacity: o.opacity ?? 1, side: o.side || THREE.FrontSide });
  const m = { std, toon, list: [] };
  MATS.push(m);
  return m;
}
const OUTLINES = [];
const outlineMat = new THREE.MeshBasicMaterial({ color: 0x0a0807, side: THREE.BackSide });
function mesh(geo, m, parent, outline = true) {
  const me = new THREE.Mesh(geo, m.std);
  me.castShadow = true; me.receiveShadow = true;
  m.list.push(me); parent.add(me);
  if (outline) { const o = new THREE.Mesh(geo, outlineMat); o.scale.setScalar(1.06); o.visible = false; me.add(o); OUTLINES.push(o); }
  return me;
}

/* ---------------- Umgebung ---------------- */
const M = {
  stone: mat({ map: stoneTex, color: 0xffffff, roughness: 0.22, metalness: 0.15 }),
  wall: mat({ color: 0x3b3936, roughness: 0.9 }),
  pillar: mat({ color: 0x6e1a14, roughness: 0.6 }),
  roof: mat({ color: 0x1b1d20, roughness: 0.7 }),
  trunk: mat({ color: 0x2a2018, roughness: 1 }),
  lantern: mat({ color: 0xb3221a, emissive: 0xff3a1c, emissiveIntensity: 1.6, roughness: 0.5 }),
  robe: mat({ map: robeTex, color: 0xffffff, roughness: 0.85 }),
  skin: mat({ color: 0xc8a183, roughness: 0.65 }),
  hat: mat({ color: 0x6d5a3a, roughness: 0.95, side: THREE.DoubleSide }),
  brass: mat({ color: 0x9a7438, roughness: 0.32, metalness: 0.85 }),
  sash: mat({ color: 0xa3161a, roughness: 0.55, side: THREE.DoubleSide }),
  blade: mat({ color: 0xd9dde2, roughness: 0.12, metalness: 1 }),
  dark: mat({ color: 0x141312, roughness: 0.8 }),
  ghost: mat({ color: 0xf2efe8, emissive: 0x9fb6c8, emissiveIntensity: 0.6, roughness: 0.6, transparent: true, opacity: 0.9, side: THREE.DoubleSide }),
  hair: mat({ color: 0x0b0a0a, roughness: 0.5, side: THREE.DoubleSide }),
};
const ground = mesh(new THREE.PlaneGeometry(60, 60), M.stone, scene, false);
ground.rotation.x = -Math.PI / 2;

// Tempelhalle im Hintergrund
const temple = new THREE.Group(); temple.position.set(0, 0, -9); scene.add(temple);
mesh(new THREE.BoxGeometry(14, 0.6, 5), M.wall, temple, false).position.y = 0.3;
for (let i = 0; i < 6; i++) mesh(new THREE.CylinderGeometry(0.22, 0.25, 4.2, 14), M.pillar, temple, false).position.set(-5.5 + i * 2.2, 2.7, 1.8);
mesh(new THREE.BoxGeometry(13, 3.4, 0.4), M.wall, temple, false).position.set(0, 2.4, -1.5);
const roof = mesh(new THREE.ConeGeometry(9.6, 2.6, 4, 1, true), M.roof, temple, false);
roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.42); roof.position.y = 6.0;
// Seitenmauern
for (const s of [-1, 1]) { const w = mesh(new THREE.BoxGeometry(0.5, 2.6, 16), M.wall, scene, false); w.position.set(s * 8.5, 1.3, -1); }

// Alte Weide mit hängenden Zweigen
const willow = new THREE.Group(); willow.position.set(-5.2, 0, -3.2); scene.add(willow);
const trunkCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.4, 1.6, 0.1), new THREE.Vector3(-0.2, 3.2, 0), new THREE.Vector3(0.6, 4.6, 0.3)]);
mesh(new THREE.TubeGeometry(trunkCurve, 24, 0.32, 10), M.trunk, willow, false);
const STRANDS = 46, SEG = 12;
const strandGeo = new THREE.BufferGeometry();
strandGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(STRANDS * (SEG - 1) * 2 * 3), 3));
const strands = new THREE.LineSegments(strandGeo, new THREE.LineBasicMaterial({ color: 0x2c3a26 }));
willow.add(strands);

// Laternen
const lanterns = [];
for (let i = 0; i < 6; i++) {
  const g = new THREE.Group(); g.position.set(-6 + i * 2.4, 4.4, -6.6 + (i % 2) * 0.4); scene.add(g);
  const body = mesh(new THREE.SphereGeometry(0.28, 16, 12), M.lantern, g, false); body.scale.y = 1.25; body.position.y = -0.9;
  if (i % 2 === 0) { const pl = new THREE.PointLight(0xff4a22, 6, 9, 2); pl.position.y = -0.9; g.add(pl); }
  lanterns.push(g);
}

// Licht
const moon = new THREE.DirectionalLight(0xa9c2e6, 2.8);
moon.position.set(6, 12, 8); moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
scene.add(moon, new THREE.HemisphereLight(0x6a7c96, 0x2a2018, 1.0));
const warm = new THREE.PointLight(0xff7a3a, 9, 10, 1.6); warm.position.set(0.5, 2.6, 2.2); scene.add(warm);
const rim = new THREE.SpotLight(0xd6e4ff, 30, 25, 0.5, 0.6, 1.5); rim.position.set(-4, 6, -6); rim.target.position.set(1.5, 1, 0); scene.add(rim, rim.target);

// Regen
const DROPS = 1500;
const rainGeo = new THREE.BufferGeometry();
const rainPos = new Float32Array(DROPS * 6), rainSeed = new Float32Array(DROPS * 3);
for (let i = 0; i < DROPS; i++) { rainSeed[i * 3] = (Math.random() - 0.5) * 30; rainSeed[i * 3 + 1] = Math.random() * 12; rainSeed[i * 3 + 2] = (Math.random() - 0.5) * 24; }
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0x9fb2c8, transparent: true, opacity: 0.2 }));
scene.add(rain);

/* ---------------- Seil-Physik in 3D (Schärpe, Ärmel, Haare) ---------------- */
class Rope3 {
  constructor(n, len) { this.n = n; this.len = len; this.p = []; this.o = []; this.ok = false; }
  step(a, dt, f) {
    if (!this.ok) { for (let i = 0; i < this.n; i++) { this.p.push(a.clone().add(new THREE.Vector3(0, -i * this.len, 0))); this.o.push(this.p[i].clone()); } this.ok = true; }
    const sub = Math.max(1, Math.ceil(dt / (1 / 120))), h = Math.min(dt, 0.1) / sub;
    for (let k = 0; k < sub; k++) {
      this.p[0].copy(a);
      for (let i = 1; i < this.n; i++) {
        const q = this.p[i], o = this.o[i], vx = (q.x - o.x) * 0.96, vy = (q.y - o.y) * 0.96, vz = (q.z - o.z) * 0.96;
        o.copy(q); q.x += vx + f.x * h * h; q.y += vy + f.y * h * h; q.z += vz + f.z * h * h;
        if (q.y < 0.02) q.y = 0.02;
      }
      for (let it = 0; it < 4; it++) for (let i = 1; i < this.n; i++) {
        const A = this.p[i - 1], B = this.p[i], d = B.clone().sub(A), l = d.length() || 1e-4, df = (l - this.len) / l;
        if (i === 1) B.addScaledVector(d, -df); else { A.addScaledVector(d, df * 0.5); B.addScaledVector(d, -df * 0.5); }
      }
      this.p[0].copy(a);
    }
  }
}
function ribbonMesh(n, m, parent) {
  const g = new THREE.PlaneGeometry(1, 1, 1, n - 1);
  const me = mesh(g, m, parent, false); me.frustumCulled = false; me.castShadow = true;
  return me;
}
function updateRibbon(me, rope, width, axis) {
  const pos = me.geometry.attributes.position;
  for (let i = 0; i < rope.n; i++) {
    const w = width(i / (rope.n - 1)), p = rope.p[i];
    pos.setXYZ(i * 2, p.x + axis.x * w, p.y + axis.y * w, p.z + axis.z * w);
    pos.setXYZ(i * 2 + 1, p.x - axis.x * w, p.y - axis.y * w, p.z - axis.z * w);
  }
  pos.needsUpdate = true; me.geometry.computeVertexNormals(); me.geometry.computeBoundingSphere();
}

/* ---------------- Figur: Gelenk-Hierarchie, Posen aus dem 2D-Rig ---------------- */
function fighter() {
  const F = { root: new THREE.Group() }; scene.add(F.root);
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 12);
  F.hip = new THREE.Group(); F.root.add(F.hip);
  mesh(cap(0.16, 0.12), M.dark, F.hip).rotation.x = Math.PI / 2;
  // Mantel-Rock (Lathe) am Becken
  const skirt = [];
  for (let i = 0; i <= 10; i++) { const u = i / 10; skirt.push(new THREE.Vector2(0.19 + u * u * 0.26 + u * 0.05, -u * 0.74)); }
  F.skirt = mesh(new THREE.LatheGeometry(skirt, 28), Object.assign(M.robe, {}), F.hip);
  M.robe.std.side = M.robe.toon.side = THREE.DoubleSide;
  F.chest = new THREE.Group(); F.hip.add(F.chest);
  mesh(cap(0.19, 0.36), M.robe, F.chest).position.y = 0.33;
  mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.09, 20), M.sash, F.chest).position.y = 0.06;
  F.neck = new THREE.Group(); F.neck.position.y = 0.66; F.chest.add(F.neck);
  mesh(cap(0.05, 0.06), M.skin, F.neck).position.y = 0.05;
  F.headG = new THREE.Group(); F.headG.position.y = 0.11; F.neck.add(F.headG);
  mesh(new THREE.SphereGeometry(0.12, 20, 16), M.skin, F.headG).position.y = 0.1;
  const hat = mesh(new THREE.ConeGeometry(0.4, 0.17, 32, 1, true), M.hat, F.headG); hat.position.y = 0.26;
  mesh(new THREE.TorusGeometry(0.39, 0.012, 6, 40), M.hat, F.headG).rotation.x = Math.PI / 2;
  F.headG.children[F.headG.children.length - 1].position.y = 0.165;
  const limb = (parent, z, r, m) => {
    const sh = new THREE.Group(); sh.position.set(0, 0, z); parent.add(sh);
    mesh(cap(r, 0.24), m, sh).position.y = -0.16;
    const el = new THREE.Group(); el.position.y = -0.33; sh.add(el);
    mesh(cap(r * 0.85, 0.22), m, el).position.y = -0.15;
    const end = new THREE.Group(); end.position.y = -0.3; el.add(end);
    return { sh, el, end };
  };
  F.armL = limb(F.chest, 0.22, 0.06, M.robe); F.armL.sh.position.y = 0.6;
  F.armR = limb(F.chest, -0.22, 0.055, M.brass); F.armR.sh.position.y = 0.6;
  mesh(new THREE.SphereGeometry(0.05, 10, 8), M.skin, F.armL.end);
  mesh(new THREE.SphereGeometry(0.055, 10, 8), M.brass, F.armR.end);
  const leg = (z) => { const l = limb(F.hip, z, 0.075, M.dark); l.el.position.y = -0.42; l.el.children[0].scale.y = 1.3; mesh(new THREE.BoxGeometry(0.22, 0.07, 0.1), M.dark, l.end).position.set(0.06, -0.12, 0); l.end.position.y = -0.4; return l; };
  F.legL = leg(-0.1); F.legR = leg(0.1);
  // Schwert: Klinge in der Hand, Scheide an der Hüfte
  F.swordHand = new THREE.Group(); F.armR.end.add(F.swordHand);
  const blade = mesh(new THREE.BoxGeometry(0.035, 0.95, 0.008), M.blade, F.swordHand); blade.position.y = -0.52;
  mesh(new THREE.BoxGeometry(0.16, 0.025, 0.04), M.brass, F.swordHand).position.y = -0.04;
  F.scabbard = new THREE.Group(); F.hip.add(F.scabbard); F.scabbard.position.set(-0.05, 0, 0.21); F.scabbard.rotation.z = 2.1;
  mesh(new THREE.BoxGeometry(0.05, 1.0, 0.03), M.dark, F.scabbard).position.y = -0.5;
  // Schärpe
  F.sash = new Rope3(10, 0.085); F.sashMesh = ribbonMesh(10, M.sash, scene);
  return F;
}
function applyPose(F, p, x, z, faceY) {
  F.root.position.set(x, 0, z); F.root.rotation.y = faceY;
  F.hip.position.y = 0.92 + (560 - p.y) * PX; // Pose-y relativ zur Grundhöhe
  F.chest.rotation.z = -p.lean;
  F.headG.rotation.z = -p.head;
  F.armL.sh.rotation.z = p.shL; F.armL.el.rotation.z = p.elL;
  F.armR.sh.rotation.z = p.shR; F.armR.el.rotation.z = p.elR;
  F.legL.sh.rotation.z = p.hipL; F.legL.el.rotation.z = p.knL; F.legL.end.rotation.z = -(p.hipL + p.knL);
  F.legR.sh.rotation.z = p.hipR; F.legR.el.rotation.z = p.knR; F.legR.end.rotation.z = -(p.hipR + p.knR);
  F.swordHand.rotation.z = p.sw - (p.shR + p.elR) + p.lean;
  F.swordHand.visible = !!p.drawn; F.scabbard.children[0].scale.y = p.drawn ? 0.98 : 1;
  F.skirt.rotation.z = (p.hipR + p.hipL) * 0.25;
}

/* Geist */
function ghostFig() {
  const G = { root: new THREE.Group() }; scene.add(G.root);
  const prof = []; for (let i = 0; i <= 18; i++) { const u = i / 18; prof.push(new THREE.Vector2(0.11 + u * 0.07 + u ** 3 * 0.2 + (u < 0.08 ? (0.08 - u) * 0.6 : 0), 1.58 - u * 1.62)); }
  prof.unshift(new THREE.Vector2(0.001, 1.6));
  G.body = mesh(new THREE.LatheGeometry(prof, 32), M.ghost, G.root, false);
  G.head = mesh(new THREE.SphereGeometry(0.1, 20, 16), M.ghost, G.root, false); G.head.position.y = 1.74; G.head.scale.set(0.9, 1.15, 0.9);
  G.hairCap = mesh(new THREE.SphereGeometry(0.108, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), M.hair, G.root, false); G.hairCap.position.y = 1.76; G.hairCap.scale.set(0.95, 1.15, 0.95);
  G.sleeves = [new Rope3(12, 0.11), new Rope3(12, 0.11)]; G.sleeveMesh = G.sleeves.map(() => ribbonMesh(12, M.ghost, scene));
  G.hair = [0, 1, 2, 3, 4].map(() => new Rope3(13, 0.1)); G.hairMesh = G.hair.map(() => ribbonMesh(13, M.hair, scene));
  return G;
}

const hero = fighter(), ghost = ghostFig();

/* ---------------- Handlung (12 s) ---------------- */
function heroPose(t) {
  if (t < 3.6) { const w = NK.walk(t * 6.4); return pose({ ...w, y: 560 + w.bob, lean: 0.05, elR: 0.35, elL: 0.35, drawn: false }); }
  const stand = pose({ y: 560, lean: 0.03, head: -0.08, shR: 0.15, elR: 0.5, drawn: false });
  const grip = pose({ y: 566, lean: 0.12, head: -0.15, shR: 0.9, elR: 1.6, shL: -0.2, elL: 0.6, hipR: 0.3, knR: -0.4, hipL: -0.3, knL: -0.3, drawn: false });
  const draw = pose({ y: 576, lean: 0.25, shR: -2.3, elR: -0.3, sw: -2.7, hipR: 0.6, knR: -0.8, hipL: -0.5, knL: -0.4, shL: 0.7, elL: 0.6, drawn: true });
  const dash = pose({ y: 578, lean: 0.5, head: -0.3, shR: -1.1, elR: 0.2, sw: -1.6, shL: -1.3, elL: 0.3, hipR: 1.1, knR: -0.6, hipL: -1.0, knL: -0.9, drawn: true });
  const cut = pose({ y: 582, lean: 0.55, shR: 1.95, elR: 0.12, sw: 1.55, shL: -0.9, elL: 0.3, hipR: 0.95, knR: -0.95, hipL: -0.8, knL: -0.12, drawn: true });
  const rise = pose({ y: 562, lean: 0.06, head: 0.1, shR: 0.4, elR: 0.2, sw: 0.4, drawn: true });
  return keys(t, [[3.6, stand], [5.9, stand], [6.6, grip], [7.2, draw, ease.outBack], [7.55, dash], [7.9, cut, ease.expoOut], [9.6, cut], [10.8, rise]]);
}
function heroX(t) {
  if (t < 3.6) return lerp(6.5, 2.4, t / 3.6);
  if (t < 7.5) return 2.4;
  if (t < 7.95) return lerp(2.4, -3.6, ease.in(prog(t, 7.5, 7.95)));
  return -3.6;
}
const tmpV = new THREE.Vector3();
function simulate(t, dt) {
  const p = heroPose(t);
  applyPose(hero, p, heroX(t), 0.2, Math.PI);
  hero.root.updateMatrixWorld(true);
  // Schärpe an der Hüfte
  hero.chest.localToWorld(tmpV.set(-0.15, 0.06, 0));
  const dashW = t > 7.4 && t < 8.4 ? 26 : 0;
  hero.sash.step(tmpV.clone(), dt, new THREE.Vector3(3 + dashW, -9, -1.2 + Math.sin(t * 2) * 1.5));
  updateRibbon(hero.sashMesh, hero.sash, (u) => 0.05 * (1 - u * 0.5), new THREE.Vector3(0, 0, 1));
  // Geist schwebt näher, Ärmel heben sich, nach dem Schnitt zerfällt er
  const gx = lerp(-3.6, -1.9, ease.out(prog(t, 2.5, 6.5))), gy = 0.18 + Math.sin(t * 1.9) * 0.06;
  ghost.root.position.set(gx, gy, 0.1); ghost.root.rotation.y = Math.sin(t * 0.7) * 0.15;
  const cutDone = t > 7.9, fade = ease.in(prog(t, 8.1, 9.8));
  ghost.root.scale.set(1 + fade * 0.25, 1 + fade * 0.12, 1 + fade * 0.25); ghost.root.position.y += fade * 0.4;
  for (const m of [M.ghost.std, M.ghost.toon]) { m.opacity = 0.9 * (1 - fade); }
  const lift = prog(t, 4.8, 6.4);
  ghost.sleeves.forEach((r, i) => {
    tmpV.set(gx + 0.02, gy + 1.5, 0.1 + (i ? 0.16 : -0.16));
    const f = new THREE.Vector3(6 + lift * 22 + (cutDone ? -30 : 0) + noise(t * 2 + i * 5) * 8, -5 + lift * 7 + noise(t * 3 + i) * 4, (i ? 1 : -1) * (2 + Math.sin(t * 1.4 + i) * 2));
    r.step(tmpV.clone(), dt, f);
    const n = cutDone ? 0.5 : 1;
    updateRibbon(ghost.sleeveMesh[i], r, (u) => (u > n ? 0 : 0.05 + 0.07 * Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) * (1 - u * 0.3)), new THREE.Vector3(0, 0.25, 1).normalize());
  });
  ghost.hair.forEach((r, i) => {
    tmpV.set(gx - 0.07, gy + 1.8, 0.1 + (i - 2) * 0.04);
    r.step(tmpV.clone(), dt, new THREE.Vector3(-7 + Math.sin(t * 2 + i) * 2, -6, Math.sin(t + i) * 1.5));
    updateRibbon(ghost.hairMesh[i], r, (u) => 0.03 * (1 - u * 0.5), new THREE.Vector3(0, 0, 1));
  });
  // Weidenzweige und Laternen pendeln
  const pos = strandGeo.attributes.position; let k = 0;
  for (let s = 0; s < STRANDS; s++) {
    const a = (s / STRANDS) * Math.PI * 2, r = 1.2 + hash(s) * 1.6, bx = 0.6 + Math.cos(a) * r, bz = 0.3 + Math.sin(a) * r * 0.7, top = 4.4 + hash(s + 3) * 0.6;
    let px = bx, py = top, pz = bz;
    for (let j = 1; j < SEG; j++) {
      const sw = Math.sin(t * 1.3 + s * 0.4 + j * 0.25) * 0.05 * j + (j * j) * 0.002;
      const nx = bx + sw, ny = top - j * (0.28 + hash(s + 9) * 0.06), nz = bz + Math.cos(t * 1.1 + s) * 0.02 * j;
      pos.setXYZ(k++, px, py, pz); pos.setXYZ(k++, nx, ny, nz); px = nx; py = ny; pz = nz;
    }
  }
  pos.needsUpdate = true;
  lanterns.forEach((g, i) => { g.rotation.z = Math.sin(t * 1.6 + i) * 0.12; g.rotation.x = Math.cos(t * 1.2 + i) * 0.06; });
  // Regen (in der Zeitlupe gebremst)
  const slow = t > INK_A && t < INK_B ? 0.12 : 1;
  for (let i = 0; i < DROPS; i++) {
    const x = rainSeed[i * 3], z = rainSeed[i * 3 + 2];
    const y = 12 - ((rainSeed[i * 3 + 1] + rainT(t) * 14) % 12);
    rainPos.set([x, y, z, x - 0.02, y - 0.3 * slow - 0.02, z], i * 6);
  }
  rainGeo.attributes.position.needsUpdate = true;
}

const rainT = (t) => t - Math.max(0, Math.min(t, INK_B) - INK_A) * 0.88;
/* ---------------- Kamera-Einstellungen ---------------- */
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
function shot(t) {
  const hx = heroX(t);
  let fov = 38, shake = 0;
  if (t < 3.6) { const u = ease.inOut(t / 3.6); camPos.set(lerp(2.0, 4.2, u), lerp(3.6, 1.5, u), lerp(10, 4.6, u)); camLook.set(lerp(1.5, 2.6, u), lerp(1.3, 1.25, u), 0); }
  else if (t < 6.0) { const u = prog(t, 3.6, 6.0); camPos.set(hx + 1.3, 1.85, 1.6 - u * 0.3); camLook.set(-2.2, 1.4, 0); fov = 34; }
  else if (t < 7.1) { const u = prog(t, 6.0, 7.1); camPos.set(hx - 2.3 + u * 0.4, 1.4, 1.9 - u * 0.3); camLook.set(hx, 1.25 - u * 0.15, 0.2); fov = 30; }
  else if (t < 9.2) { const u = ease.inOut(prog(t, 7.1, 9.2)), a = lerp(0.9, -1.6, u); const cx = lerp(1.6, -2.4, ease.inOut(prog(t, 7.3, 8.6))); camPos.set(cx + Math.sin(a) * 4.0, lerp(1.2, 1.9, u), 0.2 + Math.cos(a) * 4.0); camLook.set(cx, 1.1, 0.2); fov = 42; shake = t > 7.85 && t < 8.15 ? 0.06 : 0; }
  else { const u = ease.inOut(prog(t, 9.2, 12)); camPos.set(lerp(0.5, 2.5, u), lerp(1.6, 3.2, u), lerp(5.5, 9.5, u)); camLook.set(-2.4, 1.2, 0); }
  if (shake) camPos.add(new THREE.Vector3(noise(t * 60) * shake, noise(t * 60 + 9) * shake, 0));
  camera.position.copy(camPos); camera.lookAt(camLook); camera.fov = fov; camera.updateProjectionMatrix();
}

/* ---------------- Post: Stil-Shader + Tusche-Modus ---------------- */
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, tPaper: { value: paperTex }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1280, 720) }, uMode: { value: 0 }, uInk: { value: 0 }, uSlash: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse, tPaper; uniform float uTime, uInk, uSlash; uniform vec2 uRes; uniform int uMode; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    float lum(vec3 c){ return dot(c, vec3(0.299,0.587,0.114)); }
    vec3 kuwahara(vec2 uv){ // gemalte Flächen
      vec2 px = 1.0/uRes; vec3 best = vec3(0); float bv = 1e9;
      for(int q=0;q<4;q++){ vec2 dir = vec2(q==1||q==3?1.:-1., q>1?1.:-1.); vec3 m=vec3(0), s=vec3(0);
        for(int j=0;j<4;j++) for(int i=0;i<4;i++){ vec3 c = texture2D(tDiffuse, uv + dir*vec2(float(i),float(j))*px*1.6).rgb; m+=c; s+=c*c; }
        m/=16.; s=abs(s/16.-m*m); float v=s.r+s.g+s.b; if(v<bv){bv=v;best=m;} }
      return best; }
    float edge(vec2 uv){ vec2 px = 1.5/uRes; float tl=lum(texture2D(tDiffuse,uv+px*vec2(-1,1)).rgb), t=lum(texture2D(tDiffuse,uv+px*vec2(0,1)).rgb), tr=lum(texture2D(tDiffuse,uv+px*vec2(1,1)).rgb),
      l=lum(texture2D(tDiffuse,uv+px*vec2(-1,0)).rgb), r=lum(texture2D(tDiffuse,uv+px*vec2(1,0)).rgb), bl=lum(texture2D(tDiffuse,uv+px*vec2(-1,-1)).rgb), b=lum(texture2D(tDiffuse,uv+px*vec2(0,-1)).rgb), br=lum(texture2D(tDiffuse,uv+px*vec2(1,-1)).rgb);
      float gx = -tl-2.*l-bl+tr+2.*r+br, gy = -tl-2.*t-tr+bl+2.*b+br; return sqrt(gx*gx+gy*gy); }
    void main(){
      vec2 uv = vUv; vec3 c;
      if(uMode==3){ c.r = texture2D(tDiffuse, uv+vec2(0.0018,0)).r; c.g = texture2D(tDiffuse, uv).g; c.b = texture2D(tDiffuse, uv-vec2(0.0018,0)).b; }
      else if(uMode==2) c = kuwahara(uv);
      else c = texture2D(tDiffuse, uv).rgb;
      float L0 = lum(c);
      if(uMode==0){ c = mix(vec3(L0), c, 0.68); c = mix(c*vec3(0.86,0.95,1.06), c*vec3(1.08,0.98,0.88), smoothstep(0.2,0.8,L0)); c = pow(c, vec3(1.08)); }
      if(uMode==1){ c = mix(vec3(L0), c, 1.18); c = c*1.06; }
      if(uMode==2){ c = mix(vec3(L0), c, 1.05) * mix(vec3(1.0), texture2D(tPaper, uv*2.0).rgb*1.08, 0.35); }
      if(uMode==3){ c = mix(vec3(L0), c, 0.9) * vec3(1.06,0.98,0.86); }
      if(uMode==4){ float red = smoothstep(0.08,0.22, c.r - max(c.g,c.b)) * step(0.08,c.r); float p = L0<0.12?0.03:(L0<0.32?0.42:0.9); vec3 bw = vec3(p)*vec3(1.0,0.97,0.9); c = mix(bw, vec3(0.78,0.06,0.07), red); }
      float gr = (uMode==0?0.06:(uMode==3?0.12:(uMode==2?0.03:0.0)));
      c += (h(uv*uRes + fract(uTime*7.)*91.) - 0.5) * gr;
      float vig = smoothstep(1.15, 0.35, length(uv-0.5)*1.25); c *= mix(0.55, 1.0, vig);
      // ---- 墨 Tusche-Modus: Tusche frisst sich vom Bildzentrum aus ins Bild ----
      if(uInk > 0.001){
        vec3 src = texture2D(tDiffuse, uv).rgb; float l = lum(src);
        float red = smoothstep(0.06,0.2, src.r - max(src.g,src.b)) * step(0.1, src.r);
        float e = smoothstep(0.08, 0.32, edge(uv));
        vec3 paper = texture2D(tPaper, uv*1.5).rgb;
        float wash = smoothstep(0.62, 0.08, l + (n2(uv*9.)-0.5)*0.18);  // lavierte Flächen
        float tone = floor(wash*4.0)/4.0;
        vec3 ink = mix(paper, vec3(0.07,0.06,0.055), clamp(tone*0.85 + e, 0.0, 1.0));
        ink = mix(ink, vec3(0.75,0.06,0.06), red);
        // Pinselschnitt quer durchs Bild
        float d = abs((uv.y-0.5) + (uv.x-0.5)*0.55 + 0.02*sin(uv.x*30.));
        float stroke = smoothstep(0.035, 0.0, d - n2(uv*40.)*0.02) * step(uv.x, uSlash*1.2);
        ink = mix(ink, vec3(0.04), stroke);
        float r = length((uv-0.5)*vec2(uRes.x/uRes.y,1.0));
        float m = smoothstep(uInk*1.4, uInk*1.4-0.25, r + (n2(uv*6.)-0.5)*0.35);
        c = mix(c, ink, m);
      }
      gl_FragColor = vec4(c, 1.0);
    }`,
};
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1280, 720), 0.5, 0.5, 0.82); composer.addPass(bloom);
composer.addPass(new OutputPass());
const grade = new ShaderPass(GradeShader); composer.addPass(grade);

/* ---------------- Stil anwenden ---------------- */
let si = 0, inkOn = true;
function applyStyle(i) {
  si = i; const S = STYLES[i];
  for (const m of MATS) {
    const useToon = !!S.toon;
    if (useToon) m.toon.gradientMap = gradientMap(S.toon);
    m.list.forEach((me) => (me.material = useToon ? m.toon : m.std));
  }
  OUTLINES.forEach((o) => (o.visible = S.outline));
  bloom.strength = S.bloom;
  grade.uniforms.uMode.value = S.mode;
  scene.fog.density = S.mode === 4 ? 0.07 : 0.055;
}

/* ---------------- Ablauf ---------------- */
let t = 0, playing = true, prev = performance.now(), lastSim = -1;
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  grade.uniforms.uRes.value.set(w * renderer.getPixelRatio(), h * renderer.getPixelRatio());
  camera.filmOffset = 0;
}
function frame(tt, dt) {
  const S = STYLES[si];
  const ts = S.hold ? Math.floor(tt * S.hold) / S.hold : tt;
  if (ts !== lastSim) { simulate(ts, lastSim < 0 ? 1 / 30 : Math.max(1 / 120, ts - lastSim)); lastSim = ts; }
  shot(ts);
  // Hochformat: Brennweite weiter, damit beide Figuren im Bild bleiben
  if (camera.aspect < 1) { camera.fov = Math.min(75, camera.fov * 1.75); camera.updateProjectionMatrix(); }
  const ink = inkOn ? ease.out(prog(ts, INK_A, INK_A + 0.45)) * (1 - ease.inOut(prog(ts, INK_B - 0.5, INK_B))) : 0;
  grade.uniforms.uInk.value = ink;
  grade.uniforms.uSlash.value = prog(ts, 7.8, 8.05);
  grade.uniforms.uTime.value = ts;
  composer.render();
}
function reset() { lastSim = -1; [hero.sash, ...ghost.sleeves, ...ghost.hair].forEach((r) => { r.ok = false; r.p = []; r.o = []; }); }

/* ---------------- Oberfläche ---------------- */
const nav = document.getElementById('styles'), cap = document.getElementById('caption');
const playB = document.getElementById('play'), inkB = document.getElementById('ink'), bar = document.getElementById('bar'), fill = document.getElementById('fill'), time = document.getElementById('time');
function select(i) {
  applyStyle(i); t = 0; reset();
  [...nav.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
  cap.textContent = STYLES[i].text;
  if (!document.body.classList.contains('render')) history.replaceState(null, '', '?stil=' + (i + 1));
}
STYLES.forEach((s, i) => {
  const b = document.createElement('button'); b.className = 'style-btn'; b.type = 'button';
  b.innerHTML = `<span class="num">0${i + 1}</span><span class="cn">${s.cn}</span><span class="nm">${s.name}</span><span class="fps">${s.sub}</span>`;
  b.addEventListener('click', () => select(i)); nav.appendChild(b);
});
playB.addEventListener('click', () => { playing = !playing; playB.textContent = playing ? '❚❚' : '►'; playB.setAttribute('aria-label', playing ? 'Pause' : 'Abspielen'); });
inkB.addEventListener('click', () => { inkOn = !inkOn; inkB.setAttribute('aria-pressed', String(inkOn)); });
function scrub(e) { const r = bar.getBoundingClientRect(); const nt = NK.clamp((e.clientX - r.left) / r.width, 0, 0.999) * L; if (nt < t) reset(); t = nt; }
bar.addEventListener('pointerdown', (e) => { scrub(e); bar.setPointerCapture(e.pointerId); bar.onpointermove = scrub; });
bar.addEventListener('pointerup', () => (bar.onpointermove = null));
window.addEventListener('keydown', (e) => { if (e.key >= '1' && e.key <= '5') select(+e.key - 1); else if (e.key === ' ') { e.preventDefault(); playB.click(); } else if (e.key === 't') inkB.click(); });
window.addEventListener('resize', resize);

function loop(now) {
  const dt = NK.clamp((now - prev) / 1000, 0, 0.1); prev = now;
  if (playing) { t += dt; if (t >= L) { t -= L; reset(); } }
  frame(t, dt);
  fill.style.width = (t / L) * 100 + '%'; time.textContent = t.toFixed(1) + ' s';
  requestAnimationFrame(loop);
}
window.NKrender = (i, tt) => { if (i !== si) select(i); if (tt === 0) reset(); t = tt; frame(tt, 1 / 30); };

const qs = new URLSearchParams(location.search), q = +qs.get('stil'), rendering = qs.has('render');
if (rendering) document.body.classList.add('render');
resize();
select(q >= 1 && q <= 5 ? q - 1 : 0);
if (!rendering) requestAnimationFrame(loop);
window.NKready = true;
