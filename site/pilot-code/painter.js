// RYU · Code-only — malt alle 11 Panels zur Laufzeit im Canvas (keine Bilddateien).
// Jede Form wird doppelt gezeichnet: einmal in Farbe (Tusche), einmal als Grauwert in eine Tiefenkarte,
// damit die Parallaxe, der Wind und der Nebel im Pilot-Shader genauso funktionieren wie mit den Bildern.
const W = 1920, H = 1080;
const INK = '#0d0c0c', INK2 = '#1c1a19', RED = '#9e1418', RED2 = '#c41e22', BONE = '#e8e2d6';

/* ---------- Zufall + Rauschen (deterministisch) ---------- */
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function noise1(seed) {
  const r = rng(seed), v = Array.from({ length: 256 }, r);
  const n = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return v[i & 255] * (1 - u) + v[(i + 1) & 255] * u; };
  return (x, oct = 4) => { let s = 0, a = 0.5, fq = 1; for (let o = 0; o < oct; o++) { s += a * n(x * fq + o * 31.7); a *= 0.5; fq *= 2.07; } return s; };
}

/* ---------- Doppel-Leinwand: Farbe + Tiefe ---------- */
function mk() {
  const a = document.createElement('canvas'), b = document.createElement('canvas');
  a.width = b.width = W; a.height = b.height = H;
  const c = a.getContext('2d'), d = b.getContext('2d');
  d.fillStyle = '#000'; d.fillRect(0, 0, W, H);
  return { a, b, c, d };
}
const gray = (z) => { const g = Math.round(Math.max(0, Math.min(1, z)) * 255); return `rgb(${g},${g},${g})`; };
function fill(P, path, style, z, alpha = 1) {
  P.c.save(); P.c.globalAlpha = alpha; P.c.fillStyle = style; P.c.fill(path); P.c.restore();
  if (z != null) { P.d.save(); P.d.globalAlpha = Math.min(1, alpha * 1.4); P.d.fillStyle = gray(z); P.d.fill(path); P.d.restore(); }
}
function stroke(P, path, style, w, z, alpha = 1, cap = 'round') {
  P.c.save(); P.c.globalAlpha = alpha; P.c.strokeStyle = style; P.c.lineWidth = w; P.c.lineCap = cap; P.c.lineJoin = 'round'; P.c.stroke(path); P.c.restore();
  if (z != null) { P.d.save(); P.d.strokeStyle = gray(z); P.d.lineWidth = w; P.d.lineCap = cap; P.d.stroke(path); P.d.restore(); }
}
const poly = (pts) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };
const lin = (P, x0, y0, x1, y1, stops) => { const g = P.c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };

/* ---------- Himmel, Mond, Berge, Nebel ---------- */
function sky(P, top = '#4a4846', mid = '#9d988f', low = '#3a3836', seed = 1) {
  P.c.fillStyle = lin(P, 0, 0, 0, H, [[0, top], [0.45, mid], [1, low]]); P.c.fillRect(0, 0, W, H);
  // Wolken als weiche Tuschewolken
  const r = rng(seed);
  P.c.save(); P.c.filter = 'blur(28px)';
  for (let i = 0; i < 26; i++) { P.c.globalAlpha = 0.12 + r() * 0.18; P.c.fillStyle = r() < 0.55 ? '#2a2827' : '#c9c3b8'; P.c.beginPath(); P.c.ellipse(r() * W, r() * H * 0.4, 120 + r() * 320, 30 + r() * 70, 0, 0, 7); P.c.fill(); }
  P.c.restore();
}
function moon(P, x, y, r) {
  P.c.save(); P.c.filter = 'blur(26px)'; P.c.fillStyle = 'rgba(232,226,214,.35)'; P.c.beginPath(); P.c.arc(x, y, r * 1.9, 0, 7); P.c.fill(); P.c.restore();
  const g = P.c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, '#f2eee6'); g.addColorStop(1, '#bdb7ac');
  fill(P, (() => { const p = new Path2D(); p.arc(x, y, r, 0, 7); return p; })(), g, 0.02);
  const rr = rng(x | 0); P.c.save(); P.c.globalAlpha = 0.18; P.c.fillStyle = '#6e6a63';
  for (let i = 0; i < 9; i++) { P.c.beginPath(); P.c.arc(x + (rr() - 0.5) * r * 1.2, y + (rr() - 0.5) * r * 1.2, r * (0.08 + rr() * 0.2), 0, 7); P.c.fill(); } P.c.restore();
}
function ridge(P, y0, amp, freq, z, col, seed, fade = '#a8a297', jag = 1) {
  const n = noise1(seed), pts = [[0, H]];
  for (let x = 0; x <= W; x += 6) {
    const k = n(x * freq, 5); let y = y0 - k * amp;
    y -= Math.pow(Math.max(0, n(x * freq * 0.37 + 9, 3) - 0.45), 2) * amp * 3.2 * jag; // Felsnadeln
    pts.push([x, y]);
  }
  pts.push([W, H]);
  const top = y0 - amp * 1.4;
  fill(P, poly(pts), lin(P, 0, top, 0, y0 + amp * 1.3, [[0, col], [0.55, col], [1, fade]]), z);
  // senkrechte Tusche-Striche im Fels
  const r = rng(seed * 7);
  for (let i = 0; i < 160; i++) {
    const x = r() * W, k = n(x * freq, 5), y = y0 - k * amp + 10 + r() * amp * 0.6;
    const p = new Path2D(); p.moveTo(x, y); p.lineTo(x + (r() - 0.5) * 14, y + 30 + r() * amp * 0.8);
    stroke(P, p, r() < 0.7 ? INK : '#d7d1c6', 1 + r() * 3, null, 0.14 + r() * 0.25);
  }
}
function mist(P, y, h, a = 0.55, seed = 3) {
  const r = rng(seed); P.c.save(); P.c.filter = 'blur(34px)';
  for (let i = 0; i < 18; i++) { P.c.globalAlpha = a * (0.4 + r() * 0.6); P.c.fillStyle = '#d8d2c7'; P.c.beginPath(); P.c.ellipse(r() * W, y + (r() - 0.5) * h, 180 + r() * 360, h * (0.25 + r() * 0.3), 0, 0, 7); P.c.fill(); }
  P.c.restore();
}
function waterfall(P, x, y, w, h, z, seed = 5) {
  const r = rng(seed);
  for (let i = 0; i < w / 3; i++) {
    const xx = x + r() * w, p = new Path2D(); p.moveTo(xx, y + r() * 20); p.lineTo(xx + (r() - 0.5) * 6, y + h * (0.7 + r() * 0.3));
    stroke(P, p, r() < 0.85 ? '#ebe6dc' : '#8e8981', 1.5 + r() * 3.5, z, 0.35 + r() * 0.5);
  }
  P.c.save(); P.c.filter = 'blur(18px)'; P.c.globalAlpha = 0.55; P.c.fillStyle = '#e8e2d6'; P.c.beginPath(); P.c.ellipse(x + w / 2, y + h, w * 1.2, 40, 0, 0, 7); P.c.fill(); P.c.restore();
}

function peaks(P, base, n, x0, x1, hMin, hMax, z, col, seed, fade = '#b7b1a6') {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const cx = x0 + (x1 - x0) * (i + r() * 0.8) / n, w = 40 + r() * 110, h = hMin + r() * (hMax - hMin), top = base - h;
    const p = new Path2D(); p.moveTo(cx - w * 0.6, base + 40);
    p.bezierCurveTo(cx - w * 0.55, top + h * 0.4, cx - w * 0.62, top + w * 0.2, cx - w * 0.2, top);
    p.quadraticCurveTo(cx + w * 0.1, top - w * 0.15, cx + w * 0.4, top + w * 0.15);
    p.bezierCurveTo(cx + w * 0.62, top + h * 0.3, cx + w * 0.5, top + h * 0.6, cx + w * 0.62, base + 40); p.closePath();
    fill(P, p, lin(P, 0, top, 0, base + 40, [[0, col], [0.5, col], [1, fade]]), z);
    for (let k = 0; k < 12; k++) { const q = new Path2D(), sx = cx + (r() - 0.5) * w * 0.9, sy = top + r() * h * 0.6; q.moveTo(sx, sy); q.lineTo(sx + (r() - 0.5) * 10, sy + 20 + r() * h * 0.3); stroke(P, q, r() < 0.6 ? INK : '#d9d3c8', 1 + r() * 3, null, 0.25); }
    for (let k = 0; k < 4; k++) { const tx = cx + (r() - 0.5) * w * 0.6, ty = top + r() * h * 0.3, t = new Path2D(); t.moveTo(tx, ty); t.lineTo(tx - 14, ty + 6); t.lineTo(tx + 14, ty + 6); t.closePath(); fill(P, t, INK, z, 0.8); }
  }
}

/* ---------- Architektur ---------- */
function roof(P, cx, y, w, h, z) { // geschwungenes Dach mit hochgezogenen Ecken
  const p = new Path2D();
  p.moveTo(cx - w * 0.62, y - h * 0.55);
  p.quadraticCurveTo(cx - w * 0.5, y + h * 0.05, cx - w * 0.3, y - h * 0.05);
  p.lineTo(cx - w * 0.12, y - h); p.lineTo(cx + w * 0.12, y - h);
  p.lineTo(cx + w * 0.3, y - h * 0.05);
  p.quadraticCurveTo(cx + w * 0.5, y + h * 0.05, cx + w * 0.62, y - h * 0.55);
  p.quadraticCurveTo(cx + w * 0.46, y + h * 0.25, cx, y + h * 0.2);
  p.quadraticCurveTo(cx - w * 0.46, y + h * 0.25, cx - w * 0.62, y - h * 0.55); p.closePath();
  fill(P, p, INK, z);
}
function pagoda(P, cx, base, s, z, tiers = 3, lit = true) {
  const r = rng((cx * 13 + base) | 0);
  for (let t = 0; t < tiers; t++) {
    const w = s * (1 - t * 0.16), y = base - t * s * 0.42, bh = s * 0.26;
    fill(P, poly([[cx - w * 0.36, y], [cx + w * 0.36, y], [cx + w * 0.36, y - bh], [cx - w * 0.36, y - bh]]), INK2, z);
    if (lit) for (let i = 0; i < 5; i++) {
      if (r() < 0.35) continue;
      const wx = cx - w * 0.28 + i * w * 0.14, g = P.c.createRadialGradient(wx, y - bh * 0.45, 1, wx, y - bh * 0.45, s * 0.07);
      g.addColorStop(0, 'rgba(255,120,70,.95)'); g.addColorStop(1, 'rgba(160,20,20,0)');
      P.c.fillStyle = g; P.c.fillRect(wx - s * 0.07, y - bh * 0.45 - s * 0.07, s * 0.14, s * 0.14);
    }
    roof(P, cx, y - bh, w, s * 0.2, z);
  }
  const sp = new Path2D(); sp.moveTo(cx, base - tiers * s * 0.42 - s * 0.05); sp.lineTo(cx, base - tiers * s * 0.42 - s * 0.32); stroke(P, sp, INK, s * 0.025, z);
}
function city(P, cx, base, s, z, seed) {
  const r = rng(seed);
  peaks(P, base + s * 2.4, 5, cx - s * 2.6, cx + s * 2.6, s * 2.2, s * 2.7, z - 0.03, '#2e2c29', seed + 3);
  for (let i = 0; i < 9; i++) { const x = cx + (r() - 0.5) * s * 5, sc = s * (0.35 + r() * 0.45); pagoda(P, x, base + r() * s * 0.3, sc, z - 0.05, 1 + (r() * 2 | 0)); }
  pagoda(P, cx, base, s, z, 4);
  pagoda(P, cx - s * 1.1, base + s * 0.12, s * 0.7, z, 2); pagoda(P, cx + s * 1.15, base + s * 0.1, s * 0.75, z, 3);
}
function banner(P, x, y, w, h, z, sway = 0) {
  const p = new Path2D(); p.moveTo(x, y); p.lineTo(x + w, y); p.quadraticCurveTo(x + w + sway, y + h * 0.5, x + w + sway * 0.6, y + h);
  p.lineTo(x + w / 2 + sway, y + h * 0.9); p.lineTo(x + sway * 0.6, y + h); p.quadraticCurveTo(x + sway, y + h * 0.5, x, y); p.closePath();
  fill(P, p, lin(P, x, y, x, y + h, [[0, RED], [1, '#5a0c0e']]), z);
  const e = new Path2D(); e.arc(x + w / 2 + sway * 0.3, y + h * 0.3, w * 0.24, 0, 7); stroke(P, e, '#d9b98a', w * 0.05, null, 0.7);
  const e2 = new Path2D(); e2.moveTo(x + w / 2, y + h * 0.2); e2.lineTo(x + w / 2 + sway * 0.3, y + h * 0.4); stroke(P, e2, '#d9b98a', w * 0.04, null, 0.6);
  const pole = new Path2D(); pole.moveTo(x - 4, y - 20); pole.lineTo(x - 4, y + h * 1.4); stroke(P, pole, INK, 6, z);
}
function lantern(P, x, y, s, z) {
  const g = P.c.createRadialGradient(x, y, 1, x, y, s * 3); g.addColorStop(0, 'rgba(255,110,60,.55)'); g.addColorStop(1, 'rgba(120,10,10,0)');
  P.c.fillStyle = g; P.c.fillRect(x - s * 3, y - s * 3, s * 6, s * 6);
  const p = new Path2D(); p.ellipse(x, y, s * 0.6, s, 0, 0, 7); fill(P, p, RED2, z);
}

/* ---------- Pflanzen ---------- */
function branch(P, x, y, ang, len, w, z, r, depth = 0) {
  const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
  const p = new Path2D(); p.moveTo(x, y); p.quadraticCurveTo((x + x2) / 2 + (r() - 0.5) * len * 0.3, (y + y2) / 2 + (r() - 0.5) * len * 0.3, x2, y2);
  stroke(P, p, INK, w, z);
  if (depth > 4 || len < 18) { blossoms(P, x2, y2, 14 + r() * 26, z, r); return; }
  const n = 2 + (r() < 0.4 ? 1 : 0);
  for (let i = 0; i < n; i++) branch(P, x2, y2, ang + (r() - 0.5) * 1.3, len * (0.55 + r() * 0.25), w * 0.62, z, r, depth + 1);
  if (r() < 0.5) blossoms(P, x2, y2, 10 + r() * 18, z, r);
}
function blossoms(P, x, y, rad, z, r) {
  for (let i = 0; i < 9; i++) {
    const p = new Path2D(); p.arc(x + (r() - 0.5) * rad * 2, y + (r() - 0.5) * rad * 2, 2 + r() * 5, 0, 7);
    fill(P, p, r() < 0.8 ? RED2 : '#e0d0c4', z, 0.6 + r() * 0.4);
  }
}

/* ---------- Figuren ---------- */
// zerfetzter Saum: Zickzack mit Zufall
function tatters(x0, x1, y, depth, r, sway = 0) {
  const pts = []; const n = 14;
  for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t + sway * t; pts.push([x, y + (i % 2 ? depth * (0.4 + r() * 0.8) : r() * depth * 0.2)]); }
  return pts;
}
// Ryu von hinten / Halbprofil, stehend. (x,y) = Füße, s = Körperhöhe
function ryuStand(P, x, y, s, z, wind = -1, seed = 11) {
  const r = rng(seed), u = s / 100;
  // wehende Mantelfetzen hinter ihm
  for (let i = 0; i < 6; i++) {
    const sy = y - u * (70 - i * 9), p = poly([[x - u * 4, sy], [x + wind * u * (40 + r() * 34), sy + u * (6 + r() * 10)], [x + wind * u * (30 + r() * 30), sy + u * (14 + r() * 8)], [x - u * 2, sy + u * 12]]);
    fill(P, p, INK, z - 0.02, 0.85);
  }
  // Mantel
  const coat = [[x - u * 9, y - u * 78], [x + u * 9, y - u * 78], [x + u * 15, y - u * 52], [x + u * 18, y - u * 14],
    ...tatters(x + u * 18, x - u * 20, y - u * 14, u * 14, r, wind * u * 4).slice(1), [x - u * 16, y - u * 50]];
  fill(P, poly(coat), INK, z);
  // Beine
  fill(P, poly([[x - u * 7, y - u * 12], [x - u * 2, y - u * 12], [x - u * 3, y], [x - u * 9, y]]), INK, z);
  fill(P, poly([[x + u * 2, y - u * 12], [x + u * 7, y - u * 12], [x + u * 9, y], [x + u * 3, y]]), INK, z);
  // rote Schärpe + flatternde Enden
  fill(P, poly([[x - u * 13, y - u * 50], [x + u * 15, y - u * 52], [x + u * 15, y - u * 47], [x - u * 13, y - u * 45]]), RED, z + 0.01);
  const sash = new Path2D(); sash.moveTo(x - u * 10, y - u * 47); sash.bezierCurveTo(x + wind * u * 16, y - u * 44, x + wind * u * 22, y - u * 30, x + wind * u * 34, y - u * 34);
  stroke(P, sash, RED2, u * 3, z + 0.01);
  // Schwert schräg über dem Rücken
  const sw = new Path2D(); sw.moveTo(x - u * 14, y - u * 30); sw.lineTo(x + u * 12, y - u * 74); stroke(P, sw, '#2b2826', u * 2.2, z + 0.02);
  const hilt = new Path2D(); hilt.moveTo(x + u * 10, y - u * 70); hilt.lineTo(x + u * 15, y - u * 80); stroke(P, hilt, RED, u * 2.4, z + 0.02);
  // Kopf + silbernes Haar + Strohhut
  const head = new Path2D(); head.ellipse(x, y - u * 82, u * 5.5, u * 6.5, 0, 0, 7); fill(P, head, INK2, z + 0.01);
  for (let i = 0; i < 18; i++) { const p = new Path2D(); const hx = x + (r() - 0.5) * u * 9; p.moveTo(hx, y - u * 84); p.quadraticCurveTo(hx + wind * u * 6, y - u * 78, hx + wind * u * (10 + r() * 10), y - u * (70 + r() * 6)); stroke(P, p, '#d6d1c8', u * 0.5, null, 0.55); }
  hat(P, x, y - u * 86, u * 26, u * 9, z + 0.03, -0.05);
}
function hat(P, x, y, w, h, z, tilt = 0) {
  const c = Math.cos(tilt), s = Math.sin(tilt);
  const T = ([px, py]) => [x + px * c - py * s, y + px * s + py * c];
  const p = new Path2D(); const a = T([-w, h * 0.35]), b = T([w, h * 0.35]), tip = T([0, -h]);
  p.moveTo(...a); p.quadraticCurveTo(...T([-w * 0.4, -h * 0.25]), ...tip); p.quadraticCurveTo(...T([w * 0.4, -h * 0.25]), ...b);
  p.quadraticCurveTo(...T([0, h * 0.62]), ...a); p.closePath();
  fill(P, p, lin(P, x, y - h, x, y + h * 0.5, [[0, '#5d574f'], [0.6, '#2b2724'], [1, '#141211']]), z);
  for (let i = -6; i <= 6; i++) { const q = new Path2D(); q.moveTo(...tip); q.lineTo(...T([w * i / 6.5, h * 0.4])); stroke(P, q, '#7a736a', Math.max(1, w * 0.012), null, 0.35); }
}
// Gesicht im Anime-Stil: Nahaufnahme, Blick nach links (dir=-1) oder frontal (dir=0)
function face(P, x, y, s, z, dir = -1, opts = {}) {
  const r = rng(77);
  const skin = lin(P, x - s, y - s, x + s, y + s, [[0, '#cfc6ba'], [0.6, '#9c938a'], [1, '#4b4541']]);
  // Hals + Kragen
  fill(P, poly([[x - s * 0.3, y + s * 0.6], [x + s * 0.35, y + s * 0.6], [x + s * 0.45, y + s * 1.4], [x - s * 0.4, y + s * 1.4]]), '#6f6760', z);
  const coat = poly([[x - s * 2.6, H + 10], [x - s * 1.2, y + s * 0.95], [x - s * 0.2, y + s * 1.25], [x + s * 0.9, y + s * 0.85], [x + s * 2.8, H + 10]]);
  fill(P, coat, INK, z + 0.02);
  for (let i = 0; i < 90; i++) { const p = new Path2D(); const px = x + (r() - 0.5) * s * 5, py = y + s * (1.2 + r() * 1.8); p.moveTo(px, py); p.lineTo(px + (r() - 0.5) * s * 0.4, py + s * (0.1 + r() * 0.3)); stroke(P, p, r() < 0.5 ? '#3a3633' : '#b8b1a6', 1 + r() * 2.5, null, 0.35); }
  // Gesicht (Kinnlinie)
  const f = new Path2D(); const k = dir * s * 0.18;
  f.moveTo(x - s * 0.62 + k, y - s * 0.55); f.quadraticCurveTo(x - s * 0.7 + k, y + s * 0.15, x - s * 0.25 + k * 2.2, y + s * 0.62);
  f.quadraticCurveTo(x + k * 1.5, y + s * 0.82, x + s * 0.3 + k, y + s * 0.55); f.quadraticCurveTo(x + s * 0.66, y + s * 0.05, x + s * 0.6, y - s * 0.6); f.closePath();
  fill(P, f, skin, z + 0.03);
  // Schatten unter dem Hut
  P.c.save(); P.c.globalAlpha = 0.75; P.c.fillStyle = lin(P, 0, y - s * 0.7, 0, y + s * 0.05, [[0, '#0d0c0c'], [1, 'rgba(13,12,12,0)']]); P.c.fill(f); P.c.restore();
  // Augen (scharf, schmal)
  const eye = (ex, ey, w) => {
    const e = new Path2D(); e.moveTo(ex - w, ey); e.quadraticCurveTo(ex, ey - w * 0.42, ex + w, ey - w * 0.08); e.quadraticCurveTo(ex, ey + w * 0.22, ex - w, ey); e.closePath();
    fill(P, e, '#d9d4cb', z + 0.04);
    const ir = new Path2D(); ir.arc(ex + dir * w * 0.15, ey - w * 0.06, w * 0.28, 0, 7); fill(P, ir, '#3b3936', z + 0.04);
    const pu = new Path2D(); pu.arc(ex + dir * w * 0.15, ey - w * 0.06, w * 0.12, 0, 7); fill(P, pu, INK, z + 0.04);
    const hl = new Path2D(); hl.arc(ex + dir * w * 0.1 + w * 0.08, ey - w * 0.14, w * 0.06, 0, 7); fill(P, hl, '#fff', null);
    const lid = new Path2D(); lid.moveTo(ex - w * 1.08, ey + w * 0.02); lid.quadraticCurveTo(ex, ey - w * 0.5, ex + w * 1.1, ey - w * 0.12); stroke(P, lid, INK, w * 0.13, null);
    const brow = new Path2D(); brow.moveTo(ex - w * 1.1, ey - w * 0.42); brow.lineTo(ex + w * 1.05, ey - w * 0.62); stroke(P, brow, INK, w * 0.16, null);
  };
  const ew = s * 0.17;
  if (dir === 0) { eye(x - s * 0.28, y - s * 0.12, ew); eye(x + s * 0.28, y - s * 0.12, ew); }
  else eye(x + dir * s * 0.22, y - s * 0.12, ew * 1.05);
  // Nase + Mund
  const n = new Path2D(); n.moveTo(x + dir * s * 0.02, y + s * 0.0); n.lineTo(x + dir * s * 0.12, y + s * 0.2); n.lineTo(x, y + s * 0.22); stroke(P, n, '#2a2624', s * 0.025, null, 0.8);
  const m = new Path2D(); m.moveTo(x - s * 0.16 + k, y + s * 0.4); m.quadraticCurveTo(x + k, y + s * 0.43, x + s * 0.14 + k, y + s * 0.39); stroke(P, m, opts.lips || '#2a2624', s * 0.035, null, 0.9);
  // Narbe / Blut
  if (opts.scar) { const sc = new Path2D(); sc.moveTo(x + s * 0.32, y + s * 0.05); sc.lineTo(x + s * 0.44, y + s * 0.3); stroke(P, sc, '#5a1414', s * 0.025, null); }
  if (opts.blood) { const b = new Path2D(); b.moveTo(x + s * 0.38, y - s * 0.25); b.bezierCurveTo(x + s * 0.48, y, x + s * 0.3, y + s * 0.2, x + s * 0.4, y + s * 0.5); stroke(P, b, RED, s * 0.06, null, 0.9); }
  // silbernes Haar: Strähnen seitlich am Gesicht und kurze Fransen über der Stirn (nie über Augen/Mund)
  if (opts.hair !== false) {
    for (let i = 0; i < 80; i++) {
      const sd = r() < 0.5 ? -1 : 1, hx = x + sd * s * (0.48 + r() * 0.5), p = new Path2D(); p.moveTo(hx - sd * s * 0.1, y - s * 0.8);
      p.bezierCurveTo(hx + sd * s * 0.05, y - s * 0.3, hx + sd * s * (0.05 + r() * 0.2), y + s * 0.3, hx + sd * s * (0.1 + r() * 0.45), y + s * (0.6 + r() * 0.9));
      stroke(P, p, r() < 0.8 ? '#e2ddd4' : '#8d877f', 1.2 + r() * s * 0.014, null, 0.5 + r() * 0.4);
    }
    for (let i = 0; i < 26; i++) {
      const hx = x + (r() - 0.5) * s * 1.1, p = new Path2D(); p.moveTo(hx, y - s * 0.8);
      p.quadraticCurveTo(hx + (r() - 0.5) * s * 0.2, y - s * 0.55, hx + (r() - 0.3) * s * 0.35, y - s * (0.36 + r() * 0.12));
      stroke(P, p, '#e8e3da', 1.5 + r() * s * 0.012, null, 0.75);
    }
  }
}
// gehörnte Maske, Büste. (x,y) = Gesichtsmitte, s = Kopfgröße
function warrior(P, x, y, s, z, seed = 21, horns = 2) {
  const r = rng(seed);
  // Schulterpanzer
  const body = new Path2D(); body.moveTo(x - s * 3.3, H + 20);
  body.bezierCurveTo(x - s * 3.2, y + s * 2.0, x - s * 2.9, y + s * 1.05, x - s * 1.9, y + s * 1.0);
  body.quadraticCurveTo(x - s * 1.2, y + s * 0.8, x - s * 0.5, y + s * 0.95); body.lineTo(x + s * 0.5, y + s * 0.95);
  body.quadraticCurveTo(x + s * 1.2, y + s * 0.8, x + s * 1.9, y + s * 1.0); body.bezierCurveTo(x + s * 2.9, y + s * 1.05, x + s * 3.2, y + s * 2.0, x + s * 3.3, H + 20); body.closePath();
  for (const sd of [-1, 1]) { const pa = new Path2D(); pa.ellipse(x + sd * s * 2.0, y + s * 1.35, s * 1.1, s * 0.55, sd * 0.35, 0, 7); fill(P, pa, '#2a2522', z + 0.01); for (let k = 0; k < 3; k++) { const l = new Path2D(); l.ellipse(x + sd * s * 2.0, y + s * (1.45 + k * 0.18), s * (1.0 - k * 0.1), s * 0.4, sd * 0.35, 0.2, 2.9); stroke(P, l, '#5a534c', s * 0.04, null, 0.8); } }
  fill(P, body, INK, z);
  for (let row = 0; row < 6; row++) for (let i = -4; i <= 4; i++) {
    const px = x + i * s * 0.6 + (row % 2) * s * 0.3, py = y + s * (1.4 + row * 0.42);
    const p = new Path2D(); p.moveTo(px - s * 0.28, py); p.quadraticCurveTo(px, py + s * 0.22, px + s * 0.28, py); stroke(P, p, '#4a4541', s * 0.04, null, 0.7);
  }
  // rote Schnüre / Quasten
  for (let i = 0; i < 3; i++) { const qx = x + (r() - 0.5) * s * 3, p = new Path2D(); p.moveTo(qx, y + s * 1.5); p.lineTo(qx + s * 0.05, y + s * 2.4); stroke(P, p, RED, s * 0.08, z + 0.01); }
  // wildes Haar
  for (let i = 0; i < 40; i++) { const p = new Path2D(); const a = -Math.PI * (0.1 + r() * 0.8); p.moveTo(x, y - s * 0.3); p.quadraticCurveTo(x + Math.cos(a) * s * 0.9, y + Math.sin(a) * s * 0.8, x + Math.cos(a) * s * (1.2 + r()) + s * 0.4, y + Math.sin(a) * s * (0.6 + r() * 0.6) + s * 0.6); stroke(P, p, INK, s * (0.03 + r() * 0.05), z - 0.01, 0.9); }
  // Maske
  const m = new Path2D(); m.moveTo(x - s * 0.55, y - s * 0.55); m.quadraticCurveTo(x, y - s * 0.85, x + s * 0.55, y - s * 0.55);
  m.quadraticCurveTo(x + s * 0.62, y + s * 0.2, x + s * 0.2, y + s * 0.78); m.lineTo(x - s * 0.2, y + s * 0.78); m.quadraticCurveTo(x - s * 0.62, y + s * 0.2, x - s * 0.55, y - s * 0.55); m.closePath();
  fill(P, m, lin(P, x - s, y - s, x + s, y + s, [[0, '#6a5e52'], [0.5, '#3a322c'], [1, '#191514']]), z + 0.02);
  // Hörner
  for (let hI = 0; hI < horns; hI++) {
    const sd = hI ? 1 : -1, p = new Path2D(); p.moveTo(x + sd * s * 0.3, y - s * 0.6); p.quadraticCurveTo(x + sd * s * 0.9, y - s * 1.1, x + sd * s * 0.75, y - s * 1.75);
    p.quadraticCurveTo(x + sd * s * 0.65, y - s * 1.15, x + sd * s * 0.15, y - s * 0.72); p.closePath(); fill(P, p, '#2b2522', z + 0.02);
  }
  // Augenschlitze mit rotem Glimmen
  for (const sd of [-1, 1]) {
    const e = poly([[x + sd * s * 0.12, y - s * 0.12], [x + sd * s * 0.42, y - s * 0.24], [x + sd * s * 0.38, y - s * 0.1]]); fill(P, e, INK, z + 0.03);
    const g = P.c.createRadialGradient(x + sd * s * 0.3, y - s * 0.15, 1, x + sd * s * 0.3, y - s * 0.15, s * 0.2); g.addColorStop(0, 'rgba(230,40,30,.95)'); g.addColorStop(1, 'rgba(120,0,0,0)');
    P.c.fillStyle = g; P.c.fillRect(x + sd * s * 0.3 - s * 0.2, y - s * 0.35, s * 0.4, s * 0.4);
  }
  // Mund mit Zähnen
  const mo = new Path2D(); mo.moveTo(x - s * 0.25, y + s * 0.38); mo.quadraticCurveTo(x, y + s * 0.5, x + s * 0.25, y + s * 0.38); stroke(P, mo, INK, s * 0.06, null);
  for (let i = -3; i <= 3; i++) { const t = new Path2D(); t.moveTo(x + i * s * 0.07, y + s * 0.4); t.lineTo(x + i * s * 0.07, y + s * 0.48); stroke(P, t, '#b9b1a5', s * 0.025, null, 0.8); }
  const crack = new Path2D(); crack.moveTo(x + s * 0.1, y - s * 0.7); crack.lineTo(x + s * 0.2, y - s * 0.35); crack.lineTo(x + s * 0.12, y - s * 0.2); stroke(P, crack, INK, s * 0.02, null, 0.8);
}
function mei(P, x, y, s, z) {
  const r = rng(31);
  // langes schwarzes Haar hinten
  fill(P, poly([[x - s * 0.9, y - s * 0.5], [x + s * 0.9, y - s * 0.5], [x + s * 1.2, y + s * 2.2], [x - s * 1.3, y + s * 2.2]]), INK, z);
  face(P, x, y, s, z + 0.01, -1, { hair: false, lips: RED });
  // Pony + Haarknoten + Nadel
  for (let i = 0; i < 40; i++) { const p = new Path2D(); const hx = x + (r() - 0.6) * s * 1.4; p.moveTo(x + (r() - 0.5) * s * 0.5, y - s * 0.95); p.quadraticCurveTo(hx, y - s * 0.6, hx + (r() - 0.5) * s * 0.4, y - s * (0.2 - r() * 0.5)); stroke(P, p, INK, s * (0.02 + r() * 0.04), z + 0.05, 0.9); }
  const bun = new Path2D(); bun.ellipse(x + s * 0.45, y - s * 1.0, s * 0.42, s * 0.32, -0.4, 0, 7); fill(P, bun, INK, z + 0.04);
  const pin = new Path2D(); pin.moveTo(x - s * 0.1, y - s * 1.25); pin.lineTo(x + s * 1.0, y - s * 0.78); stroke(P, pin, '#b8a27a', s * 0.03, z + 0.05);
  for (let i = 0; i < 4; i++) { const b = new Path2D(); b.arc(x - s * 0.05 + i * s * 0.05, y - s * 1.2 + i * s * 0.07, s * 0.05, 0, 7); fill(P, b, RED2, z + 0.05); }
  // Ohrring
  const ear = new Path2D(); ear.moveTo(x + s * 0.5, y + s * 0.15); ear.lineTo(x + s * 0.5, y + s * 0.45); stroke(P, ear, '#b8a27a', s * 0.02, null);
}
function buddha(P, x, y, s, z) {
  const g = P.c.createRadialGradient(x, y - s * 1.4, s * 0.2, x, y - s * 1.4, s * 1.6); g.addColorStop(0, 'rgba(255,170,110,.35)'); g.addColorStop(1, 'rgba(60,10,10,0)');
  P.c.fillStyle = g; P.c.fillRect(x - s * 2, y - s * 3.2, s * 4, s * 3.6);
  const halo = new Path2D(); halo.arc(x, y - s * 1.45, s * 0.75, 0, 7); stroke(P, halo, '#a28a62', s * 0.05, null, 0.7);
  const b = new Path2D();
  b.moveTo(x - s * 1.25, y); b.quadraticCurveTo(x - s * 1.3, y - s * 0.45, x - s * 0.7, y - s * 0.55); b.quadraticCurveTo(x - s * 0.75, y - s * 1.0, x - s * 0.45, y - s * 1.1);
  b.quadraticCurveTo(x - s * 0.35, y - s * 1.15, x - s * 0.25, y - s * 1.2); b.arc(x, y - s * 1.45, s * 0.3, Math.PI * 0.8, Math.PI * 2.2);
  b.quadraticCurveTo(x + s * 0.35, y - s * 1.15, x + s * 0.45, y - s * 1.1); b.quadraticCurveTo(x + s * 0.75, y - s * 1.0, x + s * 0.7, y - s * 0.55);
  b.quadraticCurveTo(x + s * 1.3, y - s * 0.45, x + s * 1.25, y); b.closePath();
  fill(P, b, lin(P, x - s, y - s * 2, x + s, y, [[0, '#7a6a55'], [0.5, '#3c3329'], [1, '#161311']]), z);
  fill(P, poly([[x - s * 1.6, y], [x + s * 1.6, y], [x + s * 1.8, y + s * 0.35], [x - s * 1.8, y + s * 0.35]]), INK2, z);
}
function blade(P, x1, y1, x2, y2, w, z, blood = 0) {
  const a = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
  fill(P, poly([[x1 + nx, y1 + ny], [x2 + nx * 0.3, y2 + ny * 0.3], [x2 + Math.cos(a) * w * 2, y2 + Math.sin(a) * w * 2], [x2 - nx * 0.3, y2 - ny * 0.3], [x1 - nx, y1 - ny]]),
    lin(P, x1 + nx, y1 + ny, x1 - nx, y1 - ny, [[0, '#f4f1ea'], [0.45, '#c8c3ba'], [0.55, '#6f6a63'], [1, '#2a2725']]), z);
  const hl = new Path2D(); hl.moveTo(x1 + nx * 0.5, y1 + ny * 0.5); hl.lineTo(x2, y2); stroke(P, hl, '#ffffff', w * 0.18, null, 0.8);
  const gd = new Path2D(); gd.moveTo(x1 + nx * 2.2, y1 + ny * 2.2); gd.lineTo(x1 - nx * 2.2, y1 - ny * 2.2); stroke(P, gd, '#2a2522', w * 0.9, z);
  const hilt = new Path2D(); hilt.moveTo(x1, y1); hilt.lineTo(x1 - Math.cos(a) * w * 9, y1 - Math.sin(a) * w * 9); stroke(P, hilt, RED, w * 1.3, z);
  if (blood) { const r = rng(x1 | 0); for (let i = 0; i < 40 * blood; i++) { const t = 0.2 + r() * 0.8, bx = x1 + (x2 - x1) * t, by = y1 + (y2 - y1) * t, p = new Path2D(); p.ellipse(bx + (r() - 0.5) * w, by + (r() - 0.5) * w, w * (0.3 + r() * 0.9), w * (0.15 + r() * 0.3), a, 0, 7); fill(P, p, r() < 0.7 ? RED : '#5a0c0e', null, 0.85); } }
}
// Kämpfer im Halbprofil mit vorgestrecktem Schwertarm (Ryu)
function ryuFight(P, x, y, s, z, armTo, seed = 41) {
  const r = rng(seed), u = s / 100;
  for (let i = 0; i < 7; i++) { const sy = y - u * (75 - i * 9); fill(P, poly([[x, sy], [x - u * (40 + r() * 40), sy + u * (4 + r() * 12)], [x - u * (30 + r() * 30), sy + u * (14 + r() * 10)], [x + u * 2, sy + u * 12]]), INK, z - 0.02, 0.9); }
  fill(P, poly([[x - u * 12, y - u * 80], [x + u * 10, y - u * 80], [x + u * 22, y - u * 40], [x + u * 26, y - u * 10], ...tatters(x + u * 26, x - u * 30, y - u * 10, u * 14, r, -u * 6).slice(1), [x - u * 20, y - u * 48]]), INK, z);
  fill(P, poly([[x - u * 16, y - u * 52], [x + u * 18, y - u * 50], [x + u * 18, y - u * 45], [x - u * 16, y - u * 46]]), RED, z + 0.01);
  const sash = new Path2D(); sash.moveTo(x - u * 14, y - u * 47); sash.bezierCurveTo(x - u * 30, y - u * 40, x - u * 40, y - u * 26, x - u * 56, y - u * 30); stroke(P, sash, RED2, u * 3.5, z + 0.01);
  // Arm zum Schwert
  const sh = [x + u * 6, y - u * 72], hand = armTo;
  const arm = new Path2D(); arm.moveTo(...sh); arm.quadraticCurveTo((sh[0] + hand[0]) / 2, (sh[1] + hand[1]) / 2 + u * 6, ...hand); stroke(P, arm, INK, u * 9, z + 0.03);
  const head = new Path2D(); head.ellipse(x + u * 2, y - u * 86, u * 6, u * 7, 0, 0, 7); fill(P, head, INK2, z + 0.02);
  for (let i = 0; i < 20; i++) { const p = new Path2D(); const hx = x + (r() - 0.6) * u * 10; p.moveTo(hx, y - u * 88); p.quadraticCurveTo(hx - u * 8, y - u * 82, hx - u * (14 + r() * 12), y - u * (74 + r() * 8)); stroke(P, p, '#d6d1c8', u * 0.6, null, 0.55); }
  hat(P, x + u * 3, y - u * 90, u * 28, u * 9, z + 0.04, 0.12);
}
// Maskenkrieger als ganze Figur (Gegner), Blick nach links
function warriorFig(P, x, y, s, z, fall = 0, seed = 51) {
  const r = rng(seed), u = s / 100;
  P.c.save(); P.d.save(); for (const k of [P.c, P.d]) { k.translate(x, y); k.rotate(fall * 0.5); k.translate(-x, -y); }
  fill(P, poly([[x - u * 22, y - u * 82], [x + u * 22, y - u * 84], [x + u * 26, y - u * 50], [x + u * 30, y - u * 14], ...tatters(x + u * 30, x - u * 30, y - u * 14, u * 14, r, u * 4).slice(1), [x - u * 26, y - u * 50]]), INK, z);
  for (let row = 0; row < 6; row++) { const p = new Path2D(); p.moveTo(x - u * 22, y - u * (74 - row * 9)); p.quadraticCurveTo(x, y - u * (70 - row * 9), x + u * 24, y - u * (74 - row * 9)); stroke(P, p, '#4a4541', u * 0.8, null, 0.7); }
  const arm = new Path2D(); arm.moveTo(x - u * 14, y - u * 74); arm.quadraticCurveTo(x - u * 30, y - u * 56, x - u * 26, y - u * 44); stroke(P, arm, INK, u * 9, z + 0.01);
  fill(P, poly([[x - u * 14, y - u * 40], [x + u * 14, y - u * 40], [x + u * 16, y - u * 34], [x - u * 16, y - u * 34]]), RED, z + 0.01);
  const shp2 = new Path2D(); shp2.ellipse(x + u * 18, y - u * 78, u * 14, u * 8, 0.3, 0, 7); fill(P, shp2, '#2b2522', z + 0.01);
  const shp = new Path2D(); shp.ellipse(x - u * 16, y - u * 76, u * 14, u * 8, -0.3, 0, 7); fill(P, shp, '#2b2522', z + 0.01);
  warriorHead(P, x - u * 2, y - u * 92, u * 11, z + 0.02, r);
  P.c.restore(); P.d.restore();
}
function warriorHead(P, x, y, s, z, r) {
  for (let i = 0; i < 24; i++) { const p = new Path2D(); const a = -Math.PI * (0.1 + r() * 0.8); p.moveTo(x, y); p.quadraticCurveTo(x + Math.cos(a) * s, y + Math.sin(a) * s, x + Math.cos(a) * s * 1.8 + s * 0.8, y + Math.sin(a) * s + s); stroke(P, p, INK, s * 0.07, z - 0.01); }
  const m = new Path2D(); m.ellipse(x, y, s * 0.6, s * 0.78, 0, 0, 7); fill(P, m, '#4a4038', z);
  for (const sd of [-1, 1]) { const h = new Path2D(); h.moveTo(x + sd * s * 0.3, y - s * 0.6); h.quadraticCurveTo(x + sd * s * 0.9, y - s * 1.2, x + sd * s * 0.7, y - s * 1.7); h.lineTo(x + sd * s * 0.15, y - s * 0.7); h.closePath(); fill(P, h, '#2b2522', z); }
  const g = P.c.createRadialGradient(x - s * 0.25, y - s * 0.1, 1, x - s * 0.25, y - s * 0.1, s * 0.3); g.addColorStop(0, 'rgba(230,40,30,.95)'); g.addColorStop(1, 'rgba(120,0,0,0)'); P.c.fillStyle = g; P.c.fillRect(x - s * 0.6, y - s * 0.45, s * 0.7, s * 0.7);
}
function hall(P, seed = 61) {
  P.c.fillStyle = lin(P, 0, 0, 0, H, [[0, '#262321'], [0.55, '#3b3633'], [0.62, '#171514'], [1, '#0d0c0c']]); P.c.fillRect(0, 0, W, H);
  P.d.fillStyle = '#101010'; P.d.fillRect(0, 0, W, H);
  const r = rng(seed);
  // Säulen
  for (let i = 0; i < 6; i++) { const x = 60 + i * 360 + (r() - 0.5) * 40, w = 50 + r() * 30; fill(P, poly([[x, 0], [x + w, 0], [x + w, H * 0.62], [x, H * 0.62]]), INK, 0.3 + (i % 2) * 0.1); }
  for (let i = 0; i < 8; i++) banner(P, 120 + i * 230 + (r() - 0.5) * 40, 40 + r() * 40, 70, 300 + r() * 120, 0.35, (r() - 0.5) * 20);
  for (let i = 0; i < 9; i++) lantern(P, 80 + i * 225, H * 0.55 + r() * 30, 9, 0.4);
  // nasser Boden: Spiegelungen
  for (let i = 0; i < 70; i++) { const x = r() * W, p = new Path2D(); p.moveTo(x, H * 0.64 + r() * 30); p.lineTo(x + (r() - 0.5) * 8, H * (0.75 + r() * 0.25)); stroke(P, p, r() < 0.3 ? 'rgba(255,120,80,.5)' : 'rgba(220,214,204,.35)', 2 + r() * 6, null, 0.5); }
  P.d.fillStyle = lin(P, 0, H * 0.62, 0, H, [[0, '#444'], [1, '#bbb']]); P.d.fillRect(0, H * 0.62, W, H * 0.38);
}

/* ---------- Abschluss: Papierkorn, Trockenpinsel, Tiefe glätten ---------- */
function finish(P, seed) {
  const r = rng(seed);
  // Trockenpinsel-Kratzer über allem
  for (let i = 0; i < 900; i++) { const x = r() * W, y = r() * H, p = new Path2D(); p.moveTo(x, y); p.lineTo(x + 20 + r() * 80, y + (r() - 0.5) * 10); stroke(P, p, r() < 0.5 ? '#000' : '#efe9de', 0.6 + r() * 1.6, null, 0.05 + r() * 0.07); }
  const img = P.c.getImageData(0, 0, W, H), a = img.data;
  for (let i = 0; i < a.length; i += 4) { const n = (r() - 0.5) * 22; a[i] += n; a[i + 1] += n; a[i + 2] += n; }
  P.c.putImageData(img, 0, 0);
  const t = document.createElement('canvas'); t.width = W; t.height = H; const tc = t.getContext('2d'); tc.filter = 'blur(5px)'; tc.drawImage(P.b, 0, 0);
  P.d.clearRect(0, 0, W, H); P.d.drawImage(t, 0, 0);
}

/* ---------- Die 11 Panels (Kompositionen wie im Hybrid-Pilot-Storyboard) ---------- */
const PAINT = {
  P01(P) { // Tempelstadt im Regen, Ryu auf dem Felsen
    sky(P, '#3f3d3b', '#a7a197', '#2c2a28', 1); moon(P, W * 0.88, H * 0.12, 52);
    ridge(P, H * 0.42, 120, 0.004, 0.12, '#55524d', 11); mist(P, H * 0.42, 140, 0.5, 2);
    city(P, W * 0.66, H * 0.42, 150, 0.35, 7);
    waterfall(P, W * 0.55, H * 0.44, 60, 260, 0.38, 3); waterfall(P, W * 0.66, H * 0.45, 80, 300, 0.38, 4); waterfall(P, W * 0.77, H * 0.44, 50, 240, 0.38, 6);
    ridge(P, H * 0.7, 110, 0.006, 0.45, '#2a2826', 12); mist(P, H * 0.72, 120, 0.55, 5);
    ridge(P, H * 0.86, 90, 0.008, 0.6, '#151413', 13, '#1d1b1a');
    fill(P, poly([[0, H], [0, H * 0.62], [W * 0.12, H * 0.66], [W * 0.3, H * 0.72], [W * 0.4, H * 0.8], [W * 0.42, H]]), INK, 0.75);
    ryuStand(P, W * 0.25, H * 0.75, 330, 0.85, -1);
    branch(P, -20, H * 0.08, 0.25, 260, 26, 1.0, rng(5));
    branch(P, W * 0.4, H * 0.95, -1.9, 140, 14, 0.95, rng(9));
  },
  P02(P) { // Ryu-Nahaufnahme im Profil, Tempel hinten
    sky(P, '#4b4845', '#b2aca1', '#33302e', 2);
    city(P, W * 0.78, H * 0.38, 90, 0.25, 3); waterfall(P, W * 0.72, H * 0.4, 70, 200, 0.28, 8); waterfall(P, W * 0.84, H * 0.4, 50, 180, 0.28, 9);
    ridge(P, H * 0.62, 90, 0.006, 0.35, '#2c2a28', 14); mist(P, H * 0.62, 100, 0.5, 7);
    branch(P, W * 1.02, H * 0.72, -2.6, 200, 18, 0.5, rng(12));
    face(P, W * 0.47, H * 0.42, 260, 0.82, -1, { scar: true });
    hat(P, W * 0.42, H * 0.17, 470, 120, 0.95, 0.18);
    fill(P, poly([[W * 0.08, H * 0.55], [W * 0.62, H * 0.47], [W * 0.66, H * 0.52], [W * 0.1, H * 0.62]]), RED, 0.9, 0.95);
  },
  P03(P) { // Halle: Ryu geht auf den Buddha zu
    hall(P, 61); buddha(P, W * 0.75, H * 0.48, 210, 0.35);
    mist(P, H * 0.6, 80, 0.25, 9);
    ryuStand(P, W * 0.32, H * 0.86, 520, 0.85, -1, 13);
  },
  P04(P) { // Mei
    sky(P, '#3c3a38', '#8f8a82', '#262422', 4);
    city(P, W * 0.8, H * 0.45, 80, 0.25, 11); waterfall(P, W * 0.78, H * 0.47, 60, 220, 0.28, 12);
    ridge(P, H * 0.7, 80, 0.006, 0.35, '#2a2826', 15); mist(P, H * 0.66, 120, 0.4, 13);
    branch(P, W * 0.02, H * 0.05, 0.6, 180, 16, 0.6, rng(14));
    mei(P, W * 0.5, H * 0.42, 240, 0.82);
  },
  P05(P) { // drei Maskenkrieger
    sky(P, '#45423f', '#a59f95', '#2a2826', 5);
    city(P, W * 0.6, H * 0.3, 70, 0.2, 13); waterfall(P, W * 0.5, H * 0.33, 120, 220, 0.25, 15); waterfall(P, W * 0.68, H * 0.32, 60, 200, 0.25, 16);
    for (let i = 0; i < 6; i++) banner(P, W * (0.05 + i * 0.17), H * 0.05, 60, 260, 0.3, 10);
    warrior(P, W * 0.82, H * 0.5, 115, 0.7, 23, 1);
    warrior(P, W * 0.2, H * 0.36, 125, 0.75, 21, 2);
    warrior(P, W * 0.51, H * 0.4, 150, 0.85, 22, 2);
  },
  P06(P) { // Auge + Klinge
    sky(P, '#2e2c2a', '#5a5651', '#1c1a19', 6);
    city(P, W * 0.82, H * 0.3, 60, 0.2, 17); moon(P, W * 0.9, H * 0.1, 34);
    face(P, W * 0.42, H * 0.55, 560, 0.8, -1, { scar: true });
    hat(P, W * 0.36, H * 0.02, 900, 200, 0.95, 0.22);
    blade(P, -40, H * 0.86, W * 1.05, H * 0.48, 34, 1.0, 1);
  },
  P07(P) { // Ryu kontert in der Halle
    hall(P, 71); buddha(P, W * 0.24, H * 0.45, 170, 0.32);
    ryuFight(P, W * 0.42, H * 0.95, 560, 0.85, [W * 0.62, H * 0.46]);
    blade(P, W * 0.62, H * 0.46, W * 0.84, H * 0.38, 9, 0.88);
    warriorFig(P, W * 0.96, H * 1.05, 700, 0.9, 0, 52);
    const sw = new Path2D(); sw.moveTo(W * 0.9, H * 0.0); sw.lineTo(W * 0.78, H * 0.45); stroke(P, sw, '#d8d3ca', 14, 0.92);
  },
  P08(P) { // Schlagabtausch im Freien
    sky(P, '#45423f', '#a39d93', '#262422', 8); moon(P, W * 0.88, H * 0.1, 40);
    city(P, W * 0.7, H * 0.25, 70, 0.2, 19); waterfall(P, W * 0.79, H * 0.27, 40, 160, 0.22, 18);
    ridge(P, H * 0.55, 100, 0.006, 0.35, '#2c2a28', 16); mist(P, H * 0.55, 100, 0.45, 15);
    ryuFight(P, W * 0.33, H * 1.0, 560, 0.85, [W * 0.55, H * 0.55]);
    blade(P, W * 0.55, H * 0.55, W * 0.72, H * 0.42, 9, 0.88);
    warriorFig(P, W * 0.82, H * 1.02, 600, 0.86, 0, 53);
    blade(P, W * 0.76, H * 0.6, W * 0.6, H * 0.4, 9, 0.9);
    const r = rng(81); for (let i = 0; i < 30; i++) blossoms(P, r() * W, r() * H, 12, 0.98, r);
  },
  P09(P) { // Der Anführer fällt
    sky(P, '#3a3836', '#8e897f', '#1f1d1c', 9);
    for (let i = 0; i < 5; i++) banner(P, W * (0.1 + i * 0.2), H * 0.08, 50, 220, 0.25, 8);
    ridge(P, H * 0.6, 90, 0.006, 0.3, '#2a2826', 17); mist(P, H * 0.6, 110, 0.5, 19);
    ryuFight(P, W * 0.24, H * 0.98, 560, 0.85, [W * 0.36, H * 0.52]);
    blade(P, W * 0.36, H * 0.52, W * 0.56, H * 0.36, 9, 0.88, 1);
    warriorFig(P, W * 0.66, H * 1.02, 620, 0.84, -0.35, 54);
  },
  P10(P) { // Ryu frontal, Blut auf der Wange
    sky(P, '#3d3a38', '#9a948a', '#22201f', 10);
    city(P, W * 0.82, H * 0.32, 70, 0.22, 21); moon(P, W * 0.88, H * 0.1, 36);
    branch(P, -10, H * 0.15, 0.3, 160, 14, 0.5, rng(21));
    face(P, W * 0.42, H * 0.5, 340, 0.82, 0, { scar: true, blood: true });
    hat(P, W * 0.44, H * 0.13, 640, 170, 0.95, 0.08);
  },
  P11(P) { // Teaser: Ryu vor der Tempelstadt, Heer auf der Brücke
    sky(P, '#2f2d2b', '#8c877e', '#1c1a19', 11); moon(P, W * 0.8, H * 0.12, 56);
    ridge(P, H * 0.42, 120, 0.004, 0.12, '#4b4844', 18);
    city(P, W * 0.72, H * 0.38, 130, 0.35, 23);
    for (let i = 0; i < 5; i++) banner(P, W * (0.82 + i * 0.04), H * 0.1, 30, 160, 0.4, 6);
    // Brücke mit winzigem Heer
    const br = new Path2D(); br.moveTo(W * 0.45, H * 0.55); br.lineTo(W * 0.98, H * 0.48); br.lineTo(W * 0.98, H * 0.5); br.lineTo(W * 0.45, H * 0.57); br.closePath(); fill(P, br, INK, 0.45);
    for (let i = 0; i < 5; i++) { const a = new Path2D(); const ax = W * (0.5 + i * 0.1); a.arc(ax, H * 0.6, 40, Math.PI, 0); stroke(P, a, INK, 10, 0.45); }
    const r = rng(91); for (let i = 0; i < 120; i++) { const x = W * (0.47 + r() * 0.5), y = H * 0.553 - (x - W * 0.45) * 0.13 - 4; fill(P, poly([[x, y], [x + 3, y - 10], [x + 6, y]]), INK, 0.45); }
    waterfall(P, W * 0.6, H * 0.6, 60, 260, 0.42, 21); waterfall(P, W * 0.85, H * 0.55, 70, 300, 0.42, 22);
    mist(P, H * 0.78, 140, 0.5, 23);
    fill(P, poly([[0, H], [0, H * 0.62], [W * 0.2, H * 0.68], [W * 0.38, H * 0.82], [W * 0.42, H]]), INK, 0.75);
    ryuStand(P, W * 0.24, H * 0.82, 420, 0.85, -1, 19);
    branch(P, W * 1.02, H * 0.9, -2.7, 220, 20, 1.0, rng(31));
  },
};

export function paintPanels(THREE, ids) {
  const out = {};
  ids.forEach((id, i) => {
    const P = mk(); PAINT[id](P); finish(P, 100 + i);
    const img = new THREE.CanvasTexture(P.a); img.colorSpace = THREE.SRGBColorSpace; img.anisotropy = 4;
    const dep = new THREE.CanvasTexture(P.b);
    out[id] = { img, dep };
  });
  return out;
}
