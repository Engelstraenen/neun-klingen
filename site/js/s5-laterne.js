/* Stil 5 · 灯火 Geisterlaterne
   Painterly Anime, flüssig in voller Bildrate: Parallaxe, Nebel, Spiegelungen, Seil-Physik für neun Schwänze.
   Hu Jiuwei auf dem Geistermarkt: Schwänze fächern auf, Laternen werden blaues Geisterfeuer und kreisen. */
(() => {
  const { lerp, prog, ease, hash, noise, pose, keys, solve, Rope, ribbon, path } = NK;
  let tails, hair, sky;
  const WATER = 640;

  let warm = false;
  function reset() { warm = false; tails = Array.from({ length: 9 }, () => new Rope(13, 15, 0.94)); hair = [0, 1].map(() => new Rope(10, 12, 0.95)); }

  const amber = (a) => `rgba(255,178,92,${a})`, ghost = (a) => `rgba(130,214,255,${a})`;
  const lampCol = (c, a) => `rgba(${lerp(255, 130, c) | 0},${lerp(178, 214, c) | 0},${lerp(92, 255, c) | 0},${a})`;

  function foxPose(t) {
    const base = pose({ x: 800, y: 560, dir: -1, s: 1.15, lean: -0.04, head: 0.08, shR: 0.25, elR: 0.6, shL: -0.2, elL: 0.9, hipR: 0.05, knR: -0.02, hipL: -0.06, knL: -0.02, sw: 0 });
    const turn = pose({ ...base, head: -0.15, lean: 0.02 });
    const raise = pose({ ...turn, shR: -2.7, elR: -0.3, shL: 0.4, elL: 0.8, head: -0.3, lean: -0.08 });
    const idle = (p) => ({ ...p, y: p.y + Math.sin(t * 1.4) * 1.5 });
    return idle(keys(t, [[0, base], [4.2, base], [5.2, turn], [8.0, turn], [8.8, raise, ease.outBack], [11.4, raise], [12, turn]]));
  }

  function lanternPos(i, t) {
    const sp = 22 + hash(i) * 30, x0 = hash(i + 7) * 2400 - 400, ph = hash(i + 13) * 900;
    const y = 700 - ((t * sp + ph) % 900);
    const free = { x: x0 + Math.sin(t * 0.6 + i) * 24, y, s: 0.5 + hash(i + 3) * 0.9 };
    const k = ease.inOut(prog(t, 8.6 + hash(i) * 0.6, 10.2 + hash(i) * 0.6));
    if (k <= 0) return free;
    const a = (i / 34) * NK.TAU + t * 0.7, r = 300 + (i % 3) * 46;
    const ring = { x: 800 + Math.cos(a) * r, y: 230 + Math.sin(a) * r * 0.32 - (i % 3) * 40, s: 0.75 };
    return { x: lerp(free.x, ring.x, k), y: lerp(free.y, ring.y, k), s: lerp(free.s, ring.s, k) };
  }
  function lantern(ctx, x, y, s, c, a) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, 70 * s);
    g.addColorStop(0, lampCol(c, 0.55 * a)); g.addColorStop(1, lampCol(c, 0));
    ctx.fillStyle = g; ctx.fillRect(x - 70 * s, y - 70 * s, 140 * s, 140 * s);
    if (c < 0.98) { ctx.fillStyle = `rgba(255,${200 - c * 40 | 0},140,${a * (1 - c)})`; ctx.beginPath(); ctx.ellipse(x, y, 11 * s, 15 * s, 0, 0, NK.TAU); ctx.fill(); ctx.fillStyle = `rgba(120,30,20,${0.7 * a * (1 - c)})`; ctx.fillRect(x - 8 * s, y - 16 * s, 16 * s, 3 * s); }
    if (c > 0.02) { // Geisterflamme
      ctx.fillStyle = ghost(a * c);
      ctx.beginPath(); ctx.moveTo(x, y - 22 * s); ctx.quadraticCurveTo(x + 13 * s, y, x, y + 10 * s); ctx.quadraticCurveTo(x - 13 * s, y, x, y - 22 * s); ctx.fill();
      ctx.fillStyle = `rgba(235,250,255,${a * c})`; ctx.beginPath(); ctx.arc(x, y + 1 * s, 4 * s, 0, NK.TAU); ctx.fill();
    }
  }

  function market(ctx, t, cx, depth, alpha, seedOff, yBase, scale) {
    const par = depth;
    for (let i = -3; i < 16; i++) {
      const x = i * 260 * scale - (cx - 800) * par + hash(i + seedOff) * 80, w = (150 + hash(i * 3 + seedOff) * 80) * scale, h = (90 + hash(i * 5 + seedOff) * 120) * scale;
      const y = yBase;
      ctx.fillStyle = `rgba(14,22,32,${alpha})`;
      ctx.fillRect(x, y - h, w, h + 6 * scale);
      ctx.beginPath(); ctx.moveTo(x - 24 * scale, y - h + 8); ctx.quadraticCurveTo(x + w / 2, y - h - 26 * scale, x + w + 24 * scale, y - h + 8); ctx.lineTo(x + w + 34 * scale, y - h - 6 * scale); ctx.lineTo(x + w, y - h + 22 * scale); ctx.lineTo(x, y - h + 22 * scale); ctx.lineTo(x - 34 * scale, y - h - 6 * scale); ctx.closePath(); ctx.fill();
      for (let k = 0; k < 3; k++) { // Fenster
        if (hash(i * 11 + k + seedOff) < 0.35) continue;
        ctx.fillStyle = amber(alpha * (0.5 + 0.3 * noise(t * 2 + i + k)));
        ctx.fillRect(x + 16 * scale + k * (w / 3), y - h * 0.62, w / 5, h * 0.25);
      }
      // Laternenschnur
      ctx.strokeStyle = `rgba(14,22,32,${alpha})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x + w, y - h + 20); ctx.quadraticCurveTo(x + w + 50 * scale, y - h + 50 * scale, x + w + 110 * scale, y - h + 18); ctx.stroke();
      for (let k = 0; k < 3; k++) {
        const lx = x + w + (22 + k * 32) * scale, ly = y - h + (34 + Math.sin(k * 1.2) * 8) * scale + Math.sin(t * 2 + i + k) * 2;
        ctx.fillStyle = amber(alpha * 0.9); ctx.beginPath(); ctx.ellipse(lx, ly, 6 * scale, 8 * scale, 0, 0, NK.TAU); ctx.fill();
        // Spiegelung im Wasser
        const ry = 2 * WATER - ly;
        ctx.fillStyle = amber(alpha * 0.25);
        for (let r = 0; r < 4; r++) ctx.fillRect(lx - 5 * scale + Math.sin(t * 3 + r + i) * 4, ry + r * 7, 10 * scale, 3);
      }
    }
  }

  function fox(ctx, J, t) {
    const d = J.d;
    // neun Schwänze hinter dem Körper
    tails.forEach((r, i) => {
      const pts = r.p;
      const g = ctx.createLinearGradient(pts[0].x, pts[0].y, pts[pts.length - 1].x, pts[pts.length - 1].y);
      g.addColorStop(0, 'rgba(232,226,214,0.95)'); g.addColorStop(0.7, 'rgba(250,244,232,0.98)'); g.addColorStop(1, 'rgba(255,170,80,0.98)');
      ctx.fillStyle = g;
      ribbon(ctx, pts, (u) => 15 * Math.sin(Math.PI * (0.12 + u * 0.82)) ** 0.7 + 2); ctx.fill();
      ctx.strokeStyle = 'rgba(120,110,100,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    });
    // Haare
    hair.forEach((h, i) => { ctx.fillStyle = '#121014'; ribbon(ctx, h.p, (u) => (7 - i * 2) * (1 - u * 0.7)); ctx.fill(); });
    // Gewand
    const hemY = J.hip.y + 92;
    const robe = [{ x: J.chest.x - 14, y: J.chest.y }, { x: J.hip.x - 18, y: J.hip.y }, { x: J.hip.x - 34 + Math.sin(t * 1.3) * 4, y: hemY }, { x: J.hip.x + 36 + Math.sin(t * 1.3 + 1) * 5, y: hemY + 4 }, { x: J.hip.x + 18, y: J.hip.y }, { x: J.chest.x + 14, y: J.chest.y }];
    const rg = ctx.createLinearGradient(J.chest.x - 30, J.chest.y, J.chest.x + 40, hemY);
    rg.addColorStop(0, '#7a1420'); rg.addColorStop(0.6, '#a41f2a'); rg.addColorStop(1, '#3a0a12');
    ctx.fillStyle = rg; path(ctx, robe.concat([robe[0]]), true); ctx.fill();
    ctx.strokeStyle = amber(0.55); ctx.lineWidth = 1.5; path(ctx, [robe[1], robe[2]]); ctx.stroke();
    // Arme (weite Ärmel)
    for (const [a, b, c, col] of [[J.chest, J.elL, J.haL, '#5e0f18'], [J.chest, J.elR, J.haR, '#9a1c27']]) {
      ctx.fillStyle = col; ribbon(ctx, [a, b, c], (u) => 9 + u * 6); ctx.fill();
      ctx.fillStyle = '#f3e6d6'; ctx.beginPath(); ctx.arc(c.x, c.y + 3, 4, 0, NK.TAU); ctx.fill();
    }
    // Kopf, Ohren, Augen
    const h = J.head;
    ctx.fillStyle = '#121014'; ctx.beginPath(); ctx.arc(h.x, h.y, 14, 0, NK.TAU); ctx.fill();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(h.x + s * 6, h.y - 9); ctx.lineTo(h.x + s * 15, h.y - 30); ctx.lineTo(h.x + s * 15, h.y - 6); ctx.fill(); }
    ctx.fillStyle = '#f3e6d6'; ctx.beginPath(); ctx.ellipse(h.x - 3 * d, h.y + 3, 8, 10, 0, 0, NK.TAU); ctx.fill();
    const eye = prog(t, 5.0, 5.8);
    if (eye > 0) {
      const g = ctx.createRadialGradient(h.x - 6 * d, h.y, 0, h.x - 6 * d, h.y, 26);
      g.addColorStop(0, amber(0.8 * eye)); g.addColorStop(1, amber(0));
      ctx.fillStyle = g; ctx.fillRect(h.x - 40, h.y - 30, 80, 60);
      ctx.fillStyle = amber(eye); ctx.fillRect(h.x - 8 * d - 2, h.y, 5, 1.6);
    }
  }

  function render(ctx, t, dt) {
    const J = solve(foxPose(t));
    // Physik
    const spread = lerp(0.5, 2.5, ease.inOut(prog(t, 4.6, 6.8)));
    const h = dt || 1 / 30;
    const n = warm ? 1 : 90; warm = true;
    for (let k = 0; k < n; k++) tails.forEach((r, i) => {
      const a = -Math.PI / 2 + J.d * 0.5 + (i / 8 - 0.5) * spread;
      const sway = Math.sin(t * 1.6 + i * 0.7) * 260;
      r.step(J.hip.x + J.d * 8, J.hip.y + 6, h, Math.cos(a) * 900 - Math.sin(a) * sway, Math.sin(a) * 900 + Math.cos(a) * sway);
    });
    for (let k = 0; k < n; k++) hair.forEach((r, i) => r.step(J.head.x + 6 * -J.d, J.head.y - 4, h, 260 + Math.sin(t * 1.2 + i) * 160, 420));

    let cx = lerp(1150, 840, ease.inOut(prog(t, 0, 4.4))), cy = 470, z = 1;
    if (t > 4.4) { z = lerp(1, 1.55, ease.inOut(prog(t, 4.4, 8))); cy = lerp(470, 470, 1); cx = lerp(840, 800, prog(t, 4.4, 8)); }
    if (t > 8) { z = lerp(1.55, 1.05, ease.inOut(prog(t, 8, 11))); cy = lerp(470, 390, ease.inOut(prog(t, 8, 11))); }
    const c = ease.inOut(prog(t, 8.2, 9.6)) * (1 - ease.inOut(prog(t, 11.3, 12)));

    ctx.drawImage(sky, -200, -100, 2000, 1100);
    ctx.save(); NK.camera(ctx, cx, cy, z);
    // Mond-Halo
    const mx = 560 - (cx - 800) * 0.05;
    const halo = ctx.createRadialGradient(mx, 150, 10, mx, 150, 260);
    halo.addColorStop(0, lampCol(c, 0.5)); halo.addColorStop(0.15, lampCol(c, 0.18)); halo.addColorStop(1, lampCol(c, 0));
    ctx.fillStyle = halo; ctx.fillRect(mx - 260, -110, 520, 520);
    ctx.fillStyle = '#f6efe2'; ctx.beginPath(); ctx.arc(mx, 150, 38, 0, NK.TAU); ctx.fill();
    // Pagoden in der Ferne
    ctx.fillStyle = 'rgba(30,46,62,0.7)';
    for (let i = 0; i < 4; i++) {
      const px = 120 + i * 470 - (cx - 800) * 0.15, py = 560;
      for (let k = 0; k < 6; k++) { const w = 70 - k * 9, y = py - k * 42; ctx.fillRect(px - w / 2 + 10, y - 30, w - 20, 30); ctx.beginPath(); ctx.moveTo(px - w / 2 - 14, y - 26); ctx.quadraticCurveTo(px, y - 46, px + w / 2 + 14, y - 26); ctx.lineTo(px + w / 2, y - 18); ctx.lineTo(px - w / 2, y - 18); ctx.fill(); }
    }
    market(ctx, t, cx, 0.35, 0.55, 40, 610, 0.7);
    // Wasser
    const wg = ctx.createLinearGradient(0, WATER, 0, 1000);
    wg.addColorStop(0, '#132232'); wg.addColorStop(1, '#05090f');
    ctx.fillStyle = wg; ctx.fillRect(-600, WATER, 2800, 700);
    ctx.strokeStyle = 'rgba(160,190,220,0.08)'; ctx.lineWidth = 1;
    for (let i = 0; i < 40; i++) { const y = WATER + 8 + i * 9, x = ((hash(i) * 2000 + t * 30 * (i % 3 + 1)) % 2400) - 600; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 120 + hash(i + 1) * 200, y); ctx.stroke(); }
    market(ctx, t, cx, 0.6, 0.95, 70, 655, 1);
    // Nebelbänke
    for (let i = 0; i < 6; i++) {
      const fx = ((i * 420 + t * (14 + i * 4)) % 2600) - 500 - (cx - 800) * 0.5, fy = 600 + Math.sin(i) * 40;
      const g = ctx.createRadialGradient(fx, fy, 10, fx, fy, 380);
      g.addColorStop(0, 'rgba(150,175,200,0.16)'); g.addColorStop(1, 'rgba(150,175,200,0)');
      ctx.fillStyle = g; ctx.fillRect(fx - 380, fy - 200, 760, 400);
    }
    // Boot
    const bob = Math.sin(t * 1.4) * 3;
    ctx.save(); ctx.translate(0, bob);
    ctx.fillStyle = '#0b0f14';
    ctx.beginPath(); ctx.moveTo(610, 650); ctx.quadraticCurveTo(800, 700, 1000, 640); ctx.lineTo(1030, 622); ctx.quadraticCurveTo(800, 668, 580, 628); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = lampCol(c, 0.35); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(585, 630); ctx.quadraticCurveTo(800, 670, 1028, 624); ctx.stroke();
    fox(ctx, J, t);
    ctx.restore();
    // Spiegelung der Figur
    ctx.save(); ctx.globalAlpha = 0.18; ctx.translate(0, 2 * 652); ctx.scale(1, -1); fox(ctx, J, t); ctx.restore();
    // Laternen (aufsteigend → Ring aus Geisterfeuer)
    for (let i = 0; i < 34; i++) {
      const L = lanternPos(i, t);
      const ci = NK.clamp(c * 1.4 - hash(i) * 0.4, 0, 1);
      lantern(ctx, L.x, L.y, L.s, ci, 0.9);
      if (L.y < WATER) { ctx.fillStyle = lampCol(ci, 0.12); ctx.fillRect(L.x - 4, 2 * WATER - L.y, 8, 26 * L.s); }
    }
    // Lotuslaternen auf dem Wasser
    for (let i = 0; i < 9; i++) {
      const x = ((i * 260 + t * 26) % 2400) - 500, y = 700 + (i % 3) * 40;
      ctx.fillStyle = 'rgba(250,210,200,0.85)';
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.ellipse(x + k * 7, y - Math.abs(k) * -2, 5, 11, k * 0.4, 0, NK.TAU); ctx.fill(); }
      lantern(ctx, x, y - 10, 0.5, c, 0.9);
    }
    ctx.restore();

    // Vordergrund: Schilf und Bokeh (stärkere Parallaxe, Bildschirmraum)
    ctx.strokeStyle = '#04060a'; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const x = i * 70 - (cx - 800) * 1.4 + hash(i) * 40, sw = Math.sin(t * 1.2 + i * 0.5) * 18;
      ctx.lineWidth = 3 + hash(i + 2) * 4;
      ctx.beginPath(); ctx.moveTo(x, 940); ctx.quadraticCurveTo(x + sw * 0.4, 820, x + sw, 700 + hash(i + 9) * 110); ctx.stroke();
    }
    for (let i = 0; i < 7; i++) {
      const x = ((i * 300 - t * 40 - (cx - 800) * 1.8) % 2000 + 2000) % 2000 - 200, y = 120 + hash(i + 4) * 600, r = 40 + hash(i) * 60;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, lampCol(c, 0.14)); g.addColorStop(0.8, lampCol(c, 0.08)); g.addColorStop(1, lampCol(c, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, NK.TAU); ctx.fill();
    }
    // Farbkorrektur + Vignette
    const v = ctx.createRadialGradient(800, 450, 280, 800, 450, 980);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,4,10,0.7)');
    ctx.fillStyle = v; ctx.fillRect(-300, -300, 2200, 1500);
  }

  NK.register({
    id: 'laterne', cn: '灯火', name: 'Geisterlaterne', fps: 'flüssig · Parallaxe',
    text: 'Hu Jiuwei auf dem Geistermarkt. Neun Schwänze fächern auf, die Laternen werden blaues Geisterfeuer.',
    bg: '#070b12', L: 12,
    init() {
      sky = NK.texture(1000, 550, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#060a12'); g.addColorStop(0.55, '#14243a'); g.addColorStop(1, '#2a3a4c');
        c.fillStyle = g; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(230,240,255,${Math.random() * 0.6})`; c.fillRect(Math.random() * w, Math.random() * h * 0.5, 1, 1); }
      });
      reset();
    },
    reset, render,
  });
})();
