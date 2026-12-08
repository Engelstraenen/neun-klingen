/* NEUN KLINGEN · 九剑 — 14-Sekunden-Anime-Film, komplett im Code (Canvas 2D, keine Bilddateien).
   A 0–4.6   Nacht über dem Geistertempel: Mond, Wolkenbänke, Lichtstrahlen, Laternen, Regen, Kamera fährt vor
   B 4.6–9.8 Nahaufnahme Shen Ye: Hut-Schatten, Atmen, Blinzeln, Kopf hebt sich, Augen blitzen
   C 9.8–12.2 Wow-Moment: Talismane reißen vom Mantel, fliegen in die Kamera, Tusche-Modus, Zeitlupe
   D 12.2–14 Titel 九剑 · NEUN KLINGEN */
(() => {
  const W = 1920, H = 1080, LEN = 14;
  const cv = document.getElementById('c'), ctx = cv.getContext('2d');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const prog = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const sm = (t) => t * t * (3 - 2 * t);
  const eo = (t) => 1 - Math.pow(1 - t, 3);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  /* ---------- Paletten: Anime-Nacht und Tusche ---------- */
  const NIGHT = {
    name: 'night',
    sky0: '#0b1024', sky1: '#232a52', sky2: '#4b3f6e', moon: '#f4f0dc', moonGlow: 'rgba(190,205,255,', ray: 'rgba(180,200,255,', star: '#ffffff',
    cloudDark: '#1a1d3a', cloudMid: '#343a66', cloudLit: '#8f97c9', cloudRim: '#d9dcf5',
    far: '#2c2e54', mid: '#1b1b35', near: '#0d0c18', fog: 'rgba(130,130,190,',
    lantern: '#e0392b', lanternHi: '#ffb46a', lanternGlow: 'rgba(255,90,50,',
    rain: 'rgba(200,210,255,', line: '#0c0a12',
    skin: '#efd6c3', skinSh: '#a98390', skinRim: '#ff6a4a', cheek: 'rgba(230,120,120,',
    hair: '#14141f', hairHi: '#4a4f7a', hat: '#3c2f25', hatHi: '#9a8a78', hatSh: '#1c1612',
    iris: '#c2421f', irisHi: '#ffcf6a', eyeW: '#f6f0ea',
    coat: '#191823', coatHi: '#3a3954', paper: '#e9d9a8', paperSh: '#a8955f', ink: '#b3201a', sash: '#c4231b', brass: '#a37a3a',
  };
  const INK = {
    name: 'ink',
    sky0: '#efe7d2', sky1: '#e8dfc6', sky2: '#d9cdb2', moon: '#b3201a', moonGlow: 'rgba(0,0,0,', ray: 'rgba(0,0,0,', star: 'rgba(0,0,0,.3)',
    cloudDark: '#1b1714', cloudMid: '#6a6156', cloudLit: '#cfc4ab', cloudRim: '#f0e8d4',
    far: '#9b9282', mid: '#4a443c', near: '#141210', fog: 'rgba(236,227,204,',
    lantern: '#b3201a', lanternHi: '#d8301f', lanternGlow: 'rgba(179,32,26,',
    rain: 'rgba(20,16,14,', line: '#0c0a08',
    skin: '#efe6d0', skinSh: '#8a8072', skinRim: '#b3201a', cheek: 'rgba(0,0,0,',
    hair: '#0c0a08', hairHi: '#5a5248', hat: '#1b1714', hatHi: '#8d8474', hatSh: '#0c0a08',
    iris: '#b3201a', irisHi: '#efe6d0', eyeW: '#efe6d0',
    coat: '#0c0a08', coatHi: '#5a5248', paper: '#efe6d0', paperSh: '#9b9282', ink: '#b3201a', sash: '#b3201a', brass: '#4a443c',
  };
  let P = NIGHT;

  /* ---------- Wolkenbänke einmal je Palette vorzeichnen ---------- */
  function cloudBank(w, h, n, lit, sd) {
    seed = sd;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    const puffs = [];
    for (let i = 0; i < n; i++) { const x = rnd() * w, r = 40 + rnd() * 120; puffs.push([x, h * 0.5 + (rnd() - 0.5) * h * 0.32 - r * 0.25, r]); }
    const layer = (col, dx, dy, k) => { g.fillStyle = col; g.beginPath(); for (const [x, y, r] of puffs) { g.moveTo(x + dx + r * k, y + dy); g.arc(x + dx, y + dy, r * k, 0, Math.PI * 2); } g.fill(); g.fillRect(0, h * 0.6 + dy, w, h); };
    const cols = lit ? [P.cloudRim, P.cloudLit, P.cloudMid, P.cloudDark] : [P.cloudMid, P.cloudDark, P.cloudDark, P.near];
    layer(cols[0], -3, -7, 1.0); // Lichtkante oben (Mond)
    layer(cols[1], 0, 3, 0.98);
    layer(cols[2], 5, 24, 0.94); // Eigenschatten
    layer(cols[3], 9, 50, 0.88);
    return c;
  }
  const BANKS = {};
  function banksFor(pal) {
    if (!BANKS[pal.name]) { const old = P; P = pal; BANKS[pal.name] = { a: cloudBank(2800, 420, 66, true, 11), b: cloudBank(2800, 380, 50, true, 23), c: cloudBank(2800, 340, 44, false, 37) }; P = old; }
    return BANKS[pal.name];
  }

  /* ---------- Grundbausteine ---------- */
  function outline(w = 3) { ctx.lineWidth = w; ctx.strokeStyle = P.line; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
  function sky(t, shift) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, P.sky0); g.addColorStop(0.55, P.sky1); g.addColorStop(1, P.sky2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    seed = 99; ctx.fillStyle = P.star;
    for (let i = 0; i < 160; i++) { const x = rnd() * W, y = rnd() * H * 0.5, sp = 0.6 + rnd() * 2; ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * sp + i)); ctx.fillRect(x - shift * 0.02, y, 1.8, 1.8); }
    ctx.globalAlpha = 1;
  }
  function moon(cx, cy, r) {
    const gl = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 6);
    gl.addColorStop(0, P.moonGlow + '0.5)'); gl.addColorStop(1, P.moonGlow + '0)');
    ctx.fillStyle = gl; ctx.fillRect(cx - r * 6, cy - r * 6, r * 12, r * 12);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = P.moon; ctx.fill();
    if (P === NIGHT) { ctx.fillStyle = 'rgba(150,160,205,.28)'; [[-.3, -.2, .25], [.25, .15, .18], [.05, .42, .12]].forEach(([a, b, s]) => { ctx.beginPath(); ctx.arc(cx + a * r, cy + b * r, s * r, 0, 7); ctx.fill(); }); }
  }
  function rays(t, cx, cy, strength) {
    ctx.save(); ctx.globalCompositeOperation = P === INK ? 'multiply' : 'screen';
    seed = 5;
    for (let i = 0; i < 10; i++) {
      const a = 1.6 + (rnd() - 0.5) * 1.3 + Math.sin(t * 0.3 + i) * 0.03, wd = 0.015 + rnd() * 0.05, L = 1800;
      const al = strength * (0.05 + 0.09 * (0.5 + 0.5 * Math.sin(t * 0.8 + i * 2.1)));
      const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(a) * L, cy + Math.sin(a) * L);
      g.addColorStop(0, P.ray + al + ')'); g.addColorStop(1, P.ray + '0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a - wd) * L, cy + Math.sin(a - wd) * L); ctx.lineTo(cx + Math.cos(a + wd) * L, cy + Math.sin(a + wd) * L); ctx.fill();
    }
    ctx.restore();
  }
  function roof(x, y, w, h, col, tiers, lit) { // Pagode mit hochgezogenen Ecken, Lichtkante vom Mond
    for (let k = tiers - 1; k >= 0; k--) {
      const yy = y - k * h * 1.05, ww = w * (1 - k * 0.27);
      ctx.fillStyle = col; ctx.fillRect(x - ww * 0.27, yy - h * 0.1, ww * 0.54, h * 1.05); // Wand
      if (lit && P === NIGHT) { // warme Fensterschlitze
        ctx.fillStyle = 'rgba(255,140,70,.55)';
        for (let j = -2; j <= 2; j++) ctx.fillRect(x + j * ww * 0.09 - 6, yy + h * 0.35, 12, h * 0.32);
      }
      ctx.beginPath();
      ctx.moveTo(x - ww * 0.64, yy - h * 0.22);
      ctx.quadraticCurveTo(x - ww * 0.5, yy + h * 0.1, x - ww * 0.3, yy + h * 0.06);
      ctx.lineTo(x + ww * 0.3, yy + h * 0.06);
      ctx.quadraticCurveTo(x + ww * 0.5, yy + h * 0.1, x + ww * 0.64, yy - h * 0.22);
      ctx.quadraticCurveTo(x + ww * 0.32, yy - h * 0.32, x + ww * 0.14, yy - h * 0.66);
      ctx.lineTo(x - ww * 0.14, yy - h * 0.66);
      ctx.quadraticCurveTo(x - ww * 0.32, yy - h * 0.32, x - ww * 0.64, yy - h * 0.22);
      ctx.fillStyle = col; ctx.fill();
      if (lit) { ctx.strokeStyle = P === INK ? 'rgba(0,0,0,.5)' : 'rgba(170,180,230,.35)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - ww * 0.14, yy - h * 0.66); ctx.quadraticCurveTo(x - ww * 0.32, yy - h * 0.32, x - ww * 0.64, yy - h * 0.22); ctx.stroke(); }
    }
  }
  function lantern(x, y, s, t, i) {
    const sw = Math.sin(t * 1.4 + i) * 0.08;
    ctx.save(); ctx.translate(x, y); ctx.rotate(sw);
    ctx.strokeStyle = P.line; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(0, -70 * s); ctx.lineTo(0, -24 * s); ctx.stroke();
    const gl = ctx.createRadialGradient(0, 0, 4 * s, 0, 0, 120 * s);
    gl.addColorStop(0, P.lanternGlow + '0.5)'); gl.addColorStop(1, P.lanternGlow + '0)');
    ctx.fillStyle = gl; ctx.fillRect(-120 * s, -120 * s, 240 * s, 240 * s);
    ctx.beginPath(); ctx.ellipse(0, 0, 20 * s, 26 * s, 0, 0, Math.PI * 2); ctx.fillStyle = P.lantern; ctx.fill(); outline(2 * s);
    ctx.beginPath(); ctx.ellipse(-5 * s, -4 * s, 7 * s, 14 * s, 0, 0, Math.PI * 2); ctx.fillStyle = P.lanternHi; ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = P.line; ctx.fillRect(-9 * s, -29 * s, 18 * s, 5 * s); ctx.fillRect(-9 * s, 24 * s, 18 * s, 5 * s);
    ctx.restore();
  }
  function fogBand(y, h, a, t, sp, sd) {
    seed = sd;
    for (let i = 0; i < 8; i++) {
      const x = ((rnd() * 2800 + t * sp) % 2800) - 440, r = 280 + rnd() * 280;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, P.fog + a + ')'); g.addColorStop(1, P.fog + '0)');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - h, r * 2, h * 2);
    }
  }
  function rain(t, n, len, a, sp, sd, wd = 1.4) {
    seed = sd; ctx.strokeStyle = P.rain + a + ')'; ctx.lineWidth = wd; ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = rnd() * (W + 300) - 150, y0 = rnd() * (H + len), y = ((y0 + t * sp) % (H + len)) - len;
      ctx.moveTo(x - y * 0.08, y); ctx.lineTo(x - (y + len) * 0.08, y + len);
    }
    ctx.stroke();
  }
  function bokeh(t, n, sd) { // unscharfe Laternenlichter im Hintergrund
    seed = sd;
    for (let i = 0; i < n; i++) {
      const x = rnd() * W, y = 150 + rnd() * 700, r = 30 + rnd() * 70, warm = rnd() < 0.7;
      const a = 0.18 + 0.12 * Math.sin(t * 1.3 + i);
      const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r);
      const c = P === INK ? 'rgba(0,0,0,' : (warm ? 'rgba(255,110,60,' : 'rgba(150,170,255,');
      g.addColorStop(0, c + a + ')'); g.addColorStop(0.85, c + a * 0.8 + ')'); g.addColorStop(1, c + '0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  }

  /* ---------- Szene A: Totale über dem Tempel ---------- */
  function sceneA(t, k) {
    const shift = k * 140, z = 1 + k * 0.16;
    sky(t, shift);
    ctx.save(); ctx.translate(W / 2, H * 0.55); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.55);
    const B = banksFor(P);
    ctx.drawImage(B.a, -400 - (t * 14) - shift * 0.2, -170);
    moon(1280 - shift * 0.1, 250, 76);
    rays(t, 1280 - shift * 0.1, 250, 1);
    ctx.drawImage(B.b, -300 - (t * 24) - shift * 0.35, 400);
    roof(430 - shift * 0.4, 690, 520, 120, P.far, 2, false);
    roof(1520 - shift * 0.4, 680, 600, 130, P.far, 3, false);
    fogBand(700, 140, 0.25, t, 30, 3);
    roof(960 - shift * 0.65, 860, 900, 170, P.mid, 3, true);
    for (let i = 0; i < 7; i++) lantern(380 + i * 200 - shift * 0.8, 690 + (i % 2) * 30, 1.1, t, i);
    fogBand(880, 120, 0.2, t, 50, 8);
    ctx.drawImage(B.c, -500 - t * 40 - shift * 1.1, 850);
    ctx.fillStyle = P.near; ctx.fillRect(-200, 1000, W + 400, 200);
    ctx.restore();
    rain(t, 260, 40, 0.18, 900, 1, 1);
    rain(t, 70, 90, 0.3, 1600, 2, 2);
  }

  /* ---------- Shen Ye (Büste, gezeichnet im Anime-Stil) ---------- */
  // Koordinaten: Kopfmitte = (0,0), Gesichtshöhe ≈ 330 px
  function band(pts, w0, w1) { // spitz zulaufendes Band entlang Punkten (Haarsträhne/Schleife)
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const w = lerp(w0, w1, i / (pts.length - 1));
      L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
    }
    ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
    for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.closePath();
  }
  function strand(x, y, len, ang, bend, t, ph, n = 8) {
    const pts = [];
    for (let i = 0; i < n; i++) { const u = i / (n - 1), a = ang + bend * u + Math.sin(t * 2.2 + ph + u * 2) * 0.12 * u; pts.push([x + Math.sin(a) * len * u, y + Math.cos(a) * len * u]); }
    return pts;
  }
  function face() {
    ctx.beginPath();
    ctx.moveTo(-108, -70);
    ctx.bezierCurveTo(-116, 10, -100, 70, -62, 120);
    ctx.bezierCurveTo(-40, 148, -18, 168, 0, 172);
    ctx.bezierCurveTo(30, 160, 62, 120, 88, 70);
    ctx.bezierCurveTo(106, 30, 108, -20, 104, -80);
    ctx.closePath();
  }
  function eye(cx, cy, s, open, look, glint, flip) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s * flip, s);
    const o = Math.max(0.04, open);
    // Augenform: scharfes, schmales Anime-Auge
    ctx.beginPath();
    ctx.moveTo(-36, 4);
    ctx.bezierCurveTo(-24, -20 * o, 16, -24 * o, 38, -6 * o);
    ctx.bezierCurveTo(22, 12 * o, -14, 14 * o, -36, 4);
    ctx.fillStyle = P.eyeW; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.beginPath(); ctx.arc(4 + look, -2, 15, 0, 7); ctx.fillStyle = P.iris; ctx.fill();
    const g = ctx.createLinearGradient(0, -17, 0, 13); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(0.6, 'rgba(0,0,0,0)'); g.addColorStop(1, P === INK ? 'rgba(0,0,0,0)' : 'rgba(255,200,90,.6)');
    ctx.fillStyle = g; ctx.fillRect(-14 + look, -18, 36, 32);
    ctx.beginPath(); ctx.ellipse(4 + look, -1, 4.5, 9, 0, 0, 7); ctx.fillStyle = P.line; ctx.fill(); // Schlitzpupille
    ctx.beginPath(); ctx.arc(-2 + look, -8, 4.2 + glint * 3, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); ctx.arc(10 + look, 6, 1.8, 0, 7); ctx.fill();
    ctx.restore();
    // Oberlid: dicker Strich mit Schwung am äußeren Rand
    ctx.beginPath(); ctx.moveTo(-38, 5); ctx.bezierCurveTo(-24, -21 * o, 16, -25 * o, 40, -7 * o); ctx.lineTo(48, -14 * o + 2);
    ctx.lineWidth = 6; ctx.strokeStyle = P.line; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-20, 11 * o); ctx.bezierCurveTo(-6, 14 * o, 14, 11 * o, 24, 6 * o); ctx.lineWidth = 2; ctx.stroke();
    if (glint > 0 && P === NIGHT) { // Blitzen
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(4 + look, -2);
      ctx.fillStyle = `rgba(255,190,90,${glint})`;
      ctx.beginPath(); ctx.moveTo(-70 * glint, 0); ctx.lineTo(0, -4); ctx.lineTo(70 * glint, 0); ctx.lineTo(0, 4); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -40 * glint); ctx.lineTo(3, 0); ctx.lineTo(0, 40 * glint); ctx.lineTo(-3, 0); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  function shenYe(t, lift, blink, glint, tear) {
    const breathe = Math.sin(t * 1.6) * 4;
    // --- hintere Haare ---
    ctx.fillStyle = P.hair;
    for (let i = 0; i < 9; i++) { band(strand(-110 + i * 28, -100, 300 + (i % 3) * 40, 0.12 - i * 0.025, 0.25, t, i), 24, 2); ctx.fill(); }
    // --- Mantel / Schultern ---
    ctx.save(); ctx.translate(0, breathe);
    ctx.beginPath();
    ctx.moveTo(-560, 700); ctx.bezierCurveTo(-520, 420, -300, 300, -110, 270);
    ctx.lineTo(110, 260); ctx.bezierCurveTo(300, 290, 520, 400, 580, 700); ctx.closePath();
    ctx.fillStyle = P.coat; ctx.fill(); outline(4);
    // Lichtkante Mond links auf der Schulter
    ctx.beginPath(); ctx.moveTo(-540, 640); ctx.bezierCurveTo(-500, 430, -300, 320, -120, 286); ctx.strokeStyle = P.coatHi; ctx.lineWidth = 6; ctx.stroke();
    // Messing-Schulterplatte (Kungfupunk)
    ctx.save(); ctx.translate(300, 380); ctx.rotate(0.35);
    ctx.beginPath(); ctx.ellipse(0, 0, 150, 70, 0, Math.PI, 0); ctx.fillStyle = P.brass; ctx.fill(); outline(4);
    ctx.strokeStyle = P.line; ctx.lineWidth = 3; for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.arc(j * 45, -10, 5, 0, 7); ctx.stroke(); }
    if (P === NIGHT) { ctx.beginPath(); ctx.ellipse(-30, -40, 80, 16, -0.15, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = 'rgba(255,230,170,.7)'; ctx.lineWidth = 5; ctx.stroke(); }
    ctx.restore();
    // Stehkragen
    ctx.beginPath(); ctx.moveTo(-120, 300); ctx.lineTo(-100, 205); ctx.quadraticCurveTo(0, 225, 95, 195); ctx.lineTo(118, 290); ctx.quadraticCurveTo(0, 320, -120, 300);
    ctx.fillStyle = P.coat; ctx.fill(); outline(4);
    // Talismane am Mantel (reißen beim Wow-Moment ab)
    seed = 41;
    for (let i = 0; i < 11; i++) {
      const x = -460 + i * 90 + rnd() * 20, y = 400 + Math.abs(i - 5) * 30 + rnd() * 40;
      if (rnd() < tear * 1.4) continue;
      const fl = Math.sin(t * 6 + i * 1.7) * 0.12 + (i - 5) * 0.04;
      ctx.save(); ctx.translate(x, y); ctx.rotate(fl);
      ctx.fillStyle = P.paper; ctx.fillRect(-18, 0, 36, 120); ctx.strokeStyle = P.line; ctx.lineWidth = 2.5; ctx.strokeRect(-18, 0, 36, 120);
      ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, 100); ctx.moveTo(-10, 30); ctx.lineTo(10, 38); ctx.moveTo(-10, 60); ctx.lineTo(10, 54); ctx.moveTo(-8, 82); ctx.lineTo(8, 90); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    // --- Hals ---
    ctx.beginPath(); ctx.moveTo(-52, 120); ctx.lineTo(-58, 225); ctx.lineTo(55, 215); ctx.lineTo(48, 110); ctx.closePath();
    ctx.fillStyle = P.skin; ctx.fill(); outline(3);
    ctx.beginPath(); ctx.moveTo(-58, 150); ctx.quadraticCurveTo(0, 190, 52, 140); ctx.lineTo(55, 215); ctx.lineTo(-58, 225); ctx.closePath(); ctx.fillStyle = P.skinSh; ctx.fill();

    // --- Kopf (hebt sich leicht) ---
    ctx.save(); ctx.translate(0, -lift * 18); ctx.rotate(-lift * 0.05);
    face(); { const fg = ctx.createLinearGradient(-110, -80, 100, 170); fg.addColorStop(0, P === INK ? P.skin : '#f7e4d4'); fg.addColorStop(1, P.skin); ctx.fillStyle = fg; } ctx.fill();
    ctx.save(); face(); ctx.clip();
    // Zellschatten rechte Seite
    ctx.beginPath(); ctx.moveTo(40, -120); ctx.bezierCurveTo(70, -20, 60, 60, 10, 180); ctx.lineTo(200, 200); ctx.lineTo(200, -120); ctx.fillStyle = P.skinSh; ctx.fill();
    // Hutschatten über den Augen, wandert hoch, wenn er aufschaut
    const sy = lerp(30, -45, lift);
    ctx.beginPath(); ctx.moveTo(-140, -200); ctx.lineTo(140, -200); ctx.lineTo(140, sy - 10); ctx.quadraticCurveTo(0, sy + 22, -140, sy); ctx.closePath();
    ctx.fillStyle = P === INK ? 'rgba(0,0,0,.55)' : 'rgba(30,20,45,.62)'; ctx.fill();
    // rote Laternen-Randlinie am Kinn rechts
    ctx.beginPath(); ctx.moveTo(100, -10); ctx.bezierCurveTo(100, 40, 70, 110, 4, 168); ctx.strokeStyle = P.skinRim; ctx.lineWidth = 7; ctx.stroke();
    // Wangenröte (Anime)
    const cg = ctx.createRadialGradient(-58, 60, 0, -58, 60, 34); cg.addColorStop(0, P.cheek + '0.28)'); cg.addColorStop(1, P.cheek + '0)'); ctx.fillStyle = cg; ctx.fillRect(-100, 20, 90, 80);
    ctx.restore();
    face(); outline(4);
    // Augen + Brauen
    const open = blink;
    eye(-50, -4, 1.32, open, lift * 2, glint, 1);
    eye(54, -7, 1.16, open, lift * 2, glint * 0.8, -1);
    ctx.strokeStyle = P.line; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-96, -48); ctx.quadraticCurveTo(-54, -66, -16, -52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, -54); ctx.quadraticCurveTo(54, -68, 92, -52); ctx.stroke();
    // Nase + Mund
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(10, 30); ctx.lineTo(2, 66); ctx.lineTo(14, 70); ctx.stroke();
    ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-20, 112); ctx.quadraticCurveTo(0, 108 - lift * 4, 22, 110); ctx.stroke();
    // Narbe über dem linken Auge (Leichentreiber)
    ctx.strokeStyle = P.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-70, -70); ctx.lineTo(-36, 34); ctx.stroke();
    // Ponysträhnen unter dem Hut
    ctx.fillStyle = P.hair;
    const bangs = [[-104, -96, 150, 0.35, -0.2], [-70, -104, 120, 0.15, -0.1], [-40, -110, 95, 0.05, 0.1], [-6, -112, 105, -0.08, 0.15], [30, -110, 120, -0.18, 0.1], [62, -104, 150, -0.3, 0.2], [96, -96, 175, -0.4, 0.15]];
    bangs.forEach(([x, y, l, a, b], i) => { band(strand(x, y, l, a, b, t, i * 1.3, 7), 20, 1); ctx.fill(); outline(2.5); });
    if (P === NIGHT) { ctx.strokeStyle = 'rgba(140,150,220,.55)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(-10, -88, 95, 16, 0.05, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke(); }
    ctx.fillStyle = P.hairHi; bangs.slice(0, 4).forEach(([x, y, l, a, b], i) => { band(strand(x + 4, y + 6, l * 0.4, a, b * 0.4, t, i * 1.3, 4), 4, 1); ctx.fill(); });
    // --- Bambushut ---
    ctx.save(); ctx.translate(0, -112); ctx.rotate(-0.06);
    ctx.beginPath(); ctx.moveTo(-370, 22); ctx.quadraticCurveTo(-190, -40, 6, -150); ctx.quadraticCurveTo(200, -40, 372, 8); ctx.quadraticCurveTo(0, 62, -370, 22);
    ctx.fillStyle = P.hat; ctx.fill(); outline(4.5);
    ctx.save(); ctx.clip();
    ctx.strokeStyle = P.hatSh; ctx.lineWidth = 2;
    for (let i = -14; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(6, -150); ctx.lineTo(i * 28, 60); ctx.stroke(); } // Flechtrippen
    for (let r = 1; r <= 5; r++) { ctx.beginPath(); ctx.ellipse(6, -150 + r * 34, r * 72, r * 18, 0, 0.1, Math.PI - 0.1); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-370, 22); ctx.quadraticCurveTo(-190, -40, 6, -150); ctx.lineTo(6, -120); ctx.quadraticCurveTo(-190, -20, -370, 30); ctx.fillStyle = P.hatHi; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = P.hatSh; ctx.globalAlpha = 0.6; ctx.fillRect(-380, 18, 760, 60); ctx.globalAlpha = 1;
    ctx.restore();
    // rote Hutschleife im Wind
    ctx.fillStyle = P.sash;
    const rib = (ph, len) => { const pts = []; for (let i = 0; i < 12; i++) { const u = i / 11; pts.push([300 + u * len, 10 + u * 160 + Math.sin(t * 4 + ph - u * 5) * 26 * u]); } return pts; };
    band(rib(0, 340), 14, 6); ctx.fill(); outline(2.5);
    band(rib(1.7, 260), 11, 4); ctx.fill(); outline(2.5);
    ctx.restore();
    ctx.restore();
  }

  /* ---------- Talisman-Sturm (Partikel in 3D, perspektivisch) ---------- */
  const N = 1800, TP = [];
  seed = 2024;
  for (let i = 0; i < N; i++) TP.push({ x: (rnd() - 0.5) * 1300, y: 560 + rnd() * 360, z: 0, vx: (rnd() - 0.5) * 1700, vy: -700 - rnd() * 1300, vz: 1000 + rnd() * 2600, rx: rnd() * 6, ry: rnd() * 6, sp: 2 + rnd() * 8, s: 0.6 + rnd() * 0.8, d: rnd() * 0.35 });
  function talismans(tt, swirl) { // tt = Zeit seit Ausbruch (verzerrt durch Zeitlupe)
    const cx = W / 2, cy = H / 2;
    const list = [];
    for (const p of TP) {
      const u = Math.max(0, tt - p.d); if (u <= 0) continue;
      let x = p.x + p.vx * u, y = p.y + p.vy * u + 160 * u * u, z = p.z + p.vz * u;
      // Wirbel: Papiere drehen sich um die Bildmitte
      const a = swirl * (1.5 + z * 0.001), r = Math.hypot(x, y - 100);
      const ang = Math.atan2(y - 100, x) + a;
      x = lerp(x, Math.cos(ang) * r * (1 - swirl * 0.4), swirl); y = lerp(y, 100 + Math.sin(ang) * r * (1 - swirl * 0.4), swirl);
      if (z > 2300) continue; const depth = 1 / (1 - z / 2400);
      list.push([depth, cx + x * depth, cy + (y - 100) * depth, p, u]);
    }
    list.sort((a, b) => a[0] - b[0]);
    for (const [d, sx, sy, p, u] of list) {
      const rot = p.rx + u * p.sp, flip = Math.cos(p.ry + u * p.sp * 0.7);
      const w = 22 * d * p.s, h = 60 * d * p.s;
      if (sx < -w * 2 || sx > W + w * 2 || sy < -h * 2 || sy > H + h * 2) continue;
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(rot); ctx.scale(flip, 1);
      const lit = 0.55 + 0.45 * Math.abs(flip);
      ctx.fillStyle = flip > 0 ? P.paper : P.paperSh; ctx.globalAlpha = Math.min(1, lit + 0.2);
      ctx.fillRect(-w / 2, -h / 2, w, h);
      if (d > 0.9) { ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(1, d * 1.6); ctx.beginPath(); ctx.moveTo(0, -h * 0.35); ctx.lineTo(0, h * 0.35); ctx.moveTo(-w * 0.25, -h * 0.1); ctx.lineTo(w * 0.25, 0); ctx.stroke(); }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- Szene B/C: Nahaufnahme ---------- */
  function closeBg(t, z) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, P.sky0); g.addColorStop(1, P.sky1); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    bokeh(t, 26, 17);
    rays(t, 300, -100, 0.8);
    rain(t, 160, 60, 0.14, 1100, 4, 1);
  }
  function sceneB(t, local) {
    const push = sm(prog(local, 0, 5.2)), z = 1 + push * 0.12;
    closeBg(t, z);
    const blinkT = (local % 2.9 > 2.75) || (local > 1.7 && local < 1.86) ? 0.05 : 1;
    const lift = sm(prog(local, 2.6, 3.6));
    const glint = Math.max(0, 1 - Math.abs(local - 3.75) * 3.2);
    ctx.save(); ctx.translate(W * 0.5, H * 0.56 + push * 14); ctx.scale(z * 1.5, z * 1.5);
    shenYe(t, lift, blinkT, glint, 0);
    ctx.restore();
    rain(t, 40, 120, 0.25, 2000, 6, 2.2);
  }

  /* ---------- Szene D: Titel ---------- */
  function title(t, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
    ctx.fillStyle = P === INK ? '#0c0a08' : '#f2e9d6';
    ctx.font = '700 190px "Songti SC", "STSong", "Noto Serif SC", serif';
    ctx.fillText('九剑', W / 2, H / 2 + 40);
    ctx.font = '400 46px Georgia, "Times New Roman", serif'; ctx.letterSpacing = '18px';
    ctx.fillText('NEUN KLINGEN', W / 2 + 9, H / 2 + 130);
    ctx.font = 'italic 28px Georgia, serif'; ctx.letterSpacing = '2px'; ctx.globalAlpha = a * 0.75;
    ctx.fillText('Wer zieht, vergisst ein Leben.', W / 2, H / 2 + 190);
    ctx.restore();
    ctx.letterSpacing = '0px';
  }

  /* ---------- Film ---------- */
  function vignette(k) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${k})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function grain(t) {
    seed = Math.floor(t * 24) * 31 + 1; ctx.fillStyle = P === INK ? 'rgba(60,40,20,.08)' : 'rgba(255,255,255,.035)';
    for (let i = 0; i < 900; i++) ctx.fillRect(rnd() * W, rnd() * H, 2, 2);
  }
  // Zeitlupe im Wow-Moment: Filmzeit -> Effektzeit
  const burstT = (t) => { const a = 10.15, b = 10.5, c = 11.5; if (t < a) return 0; if (t < b) return t - a; if (t < c) return (b - a) + (t - b) * 0.25; return (b - a) + (c - b) * 0.25 + (t - c); };

  function render(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const ink = t > 10.45 && t < 11.75; // Tusche-Modus
    P = ink ? INK : NIGHT;
    if (t < 4.6) {
      sceneA(t, sm(t / 4.6));
    } else if (t < 12.2) {
      const local = t - 4.6;
      if (t < 9.8) sceneB(t, local);
      else { // C: Talismane reißen ab
        const bt = burstT(t);
        closeBg(t, 1);
        const shake = t > 10.15 && t < 10.5 ? (Math.sin(t * 90) * 10) : 0;
        ctx.save(); ctx.translate(W * 0.5 + shake, H * 0.58); ctx.scale(1.68, 1.68);
        shenYe(t, 1, 1, Math.max(0, 1 - Math.abs(t - 10.1) * 5), prog(t, 10.1, 10.6));
        ctx.restore();
        talismans(bt, sm(prog(t, 10.9, 12.2)));
        if (t > 10.1 && t < 10.45) { ctx.fillStyle = `rgba(255,240,220,${1 - prog(t, 10.1, 10.45)})`; ctx.fillRect(0, 0, W, H); } // Lichtblitz
        if (ink) { // Tusche-Pinselschnitt quer durchs Bild
          const u = prog(t, 10.5, 10.75);
          ctx.save(); ctx.fillStyle = '#0c0a08'; ctx.beginPath();
          for (let i = 0; i <= 40; i++) { const x = -100 + (W + 200) * (i / 40) * u, y = H * 0.78 - (i / 40) * u * H * 0.55 + Math.sin(i * 1.3) * 6; i ? ctx.lineTo(x, y - 14 - (i % 3) * 3) : ctx.moveTo(x, y); }
          for (let i = 40; i >= 0; i--) { const x = -100 + (W + 200) * (i / 40) * u, y = H * 0.78 - (i / 40) * u * H * 0.55; ctx.lineTo(x, y + 16 + Math.sin(i * 2.1) * 5); }
          ctx.fill(); ctx.restore();
        }
        if (t > 11.75 && t < 12.2) { ctx.fillStyle = `rgba(7,7,12,${prog(t, 11.75, 12.2)})`; ctx.fillRect(0, 0, W, H); }
      }
    } else {
      // D: Titel über Nachthimmel, Talismane sinken
      sky(t, 0); moon(W / 2, 260, 60); rays(t, W / 2, 260, 0.7);
      ctx.drawImage(banksFor(P).b, -300 - t * 20, 860);
      seed = 77;
      for (let i = 0; i < 70; i++) { const x = rnd() * W + Math.sin(t + i) * 40, y = ((rnd() * H + (t - 12.2) * (60 + rnd() * 80)) % H), r = rnd() * 6 + t; ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillStyle = P.paper; ctx.globalAlpha = 0.85; ctx.fillRect(-7, -18, 14, 36); ctx.restore(); }
      ctx.globalAlpha = 1;
      title(t, sm(prog(t, 12.4, 13.2)));
      const fadeIn = 1 - prog(t, 12.2, 12.6); if (fadeIn > 0) { ctx.fillStyle = `rgba(7,7,12,${fadeIn})`; ctx.fillRect(0, 0, W, H); }
    }
    // Übergang A→B: Nebelwischer
    if (t > 4.25 && t < 4.95) { const u = 1 - Math.abs(t - 4.6) / 0.35; ctx.fillStyle = `rgba(20,20,40,${sm(clamp(u, 0, 1))})`; ctx.fillRect(0, 0, W, H); }
    vignette(P === INK ? 0.25 : 0.55);
    grain(t);
  }

  /* ---------- Abspielen, Skalieren, Render-Haken ---------- */
  let t = 0, playing = true, prev = performance.now();
  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2), cw = innerWidth, ch = innerHeight;
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  }
  function draw(tt) {
    // Bühne 1920×1080 bildfüllend (cover); im Hochformat auf die Bildmitte/Figur
    const s = Math.max(cv.width / W, cv.height / H);
    const ox = (cv.width - W * s) / 2, oy = (cv.height - H * s) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#07070c'; ctx.fillRect(0, 0, cv.width, cv.height);
    const real = ctx.setTransform.bind(ctx);
    ctx.setTransform = (a, b, c, d, e, f) => real(a * s, b * s, c * s, d * s, e * s + ox, f * s + oy);
    render(tt);
    ctx.setTransform = real;
  }
  function loop(now) {
    const dt = clamp((now - prev) / 1000, 0, 0.1); prev = now;
    if (playing) { t += dt; if (t >= LEN) t -= LEN; }
    draw(t); requestAnimationFrame(loop);
  }
  const playB = document.getElementById('play');
  playB.addEventListener('click', () => { playing = !playing; playB.textContent = playing ? '❚❚' : '►'; playB.setAttribute('aria-label', playing ? 'Pause' : 'Abspielen'); });
  document.getElementById('again').addEventListener('click', () => { t = 0; });
  addEventListener('resize', fit);
  window.NKfilm = (tt) => draw(tt);
  const rendering = new URLSearchParams(location.search).has('render');
  if (rendering) document.body.classList.add('render');
  fit();
  if (!rendering) requestAnimationFrame(loop);
  window.NKready = true;
})();
