/* Stil 3 · 血墨 Blutnoir
   Dark-Gothic-Cel-Anime "on twos": Schwarz, Weiß, Rot nur für Blut und Schärpe.
   Smear-Frames, Speedlines, Impact-Frames (invertiert), Kamerawackler. Shen Ye gegen die Drei Nähte. */
(() => {
  const { lerp, prog, ease, hash, noise, pose, keys, walk, solve, Rope, ribbon, path, boil, camera } = NK;
  const RED = '#d4161b', BONE = '#ebe6dc', NIGHT = '#0a0a0c';
  let tone, cloakA, cloakB, sash, lastF = -1;
  const EX = [360, 600, 840], RIDGE = 640, CUTS = [4.4, 5.1, 5.8];

  function reset() { cloakA = new Rope(8, 13, 0.95); cloakB = new Rope(8, 11, 0.95); sash = new Rope(10, 10, 0.95); lastF = -1; }

  function heroPose(t) {
    const stand = pose({ x: 1250, y: RIDGE - 80, dir: -1, lean: 0.05, shR: 0.1, elR: 0.5, shL: -0.1, elL: 0.4, sw: 2.9, drawn: false });
    if (t < 3.2) return keys(t, [[0, stand], [2.8, stand], [3.2, pose({ ...stand, lean: 0.3, shR: 0.8, elR: 1.2, hipR: 0.5, knR: -0.8, hipL: -0.4, knL: -0.4, y: RIDGE - 72 })]]);
    const dash = (x) => pose({ x, y: RIDGE - 66, dir: -1, lean: 0.85, head: -0.3, shR: -1.2, elR: 0.2, sw: -1.55, shL: -1.4, elL: 0.3, hipR: 1.1, knR: -0.6, hipL: -1.0, knL: -0.9, drawn: true });
    const strike = (x, k) => pose({ x, y: RIDGE - 64, dir: -1, lean: 0.55, shR: k % 2 ? 2.3 : 1.7, elR: 0.1, sw: k % 2 ? 2.6 : 1.2, shL: -0.9, elL: 0.3, hipR: 0.95, knR: -0.95, hipL: -0.8, knL: -0.15, drawn: true });
    if (t < CUTS[0]) return dash(lerp(1250, EX[2] - 70, ease.in(prog(t, 3.2, CUTS[0]))));
    for (let i = 0; i < 3; i++) {
      const c = CUTS[i], n = CUTS[i + 1] || 6.6, x0 = EX[2 - i] - 70, x1 = i < 2 ? EX[1 - i] - 70 : 160;
      if (t < c + 0.35) return strike(x0, i);
      if (t < n) return i < 2 ? dash(lerp(x0, x1, ease.in(prog(t, c + 0.35, n)))) : strike(x0, i);
    }
    // Ausklang: Klinge einstecken, aufrichten
    const end = pose({ x: 220, y: RIDGE - 80, dir: 1, lean: 0.05, head: -0.15, shR: 0.3, elR: 1.4, sw: 3.0, shL: 0.1, elL: 0.6, drawn: true });
    return keys(t, [[6.6, strike(160, 2)], [8.4, strike(160, 2)], [9.2, end], [12, end]]);
  }

  function enemyPose(i, t) {
    const x = EX[i], hit = CUTS[2 - i];
    const guard = pose({ x, y: RIDGE - 80 + Math.sin(t * 2 + i) * 1.5, dir: 1, lean: 0.12, shR: 1.2, elR: -0.2, sw: 1.5, shL: 0.8, elL: 0.4, hipR: 0.35, knR: -0.4, hipL: -0.3, knL: -0.2 });
    const reel = pose({ ...guard, lean: -0.35, head: -0.4, shR: -1.8, elR: 0.3, shL: -2.2, elL: 0.2, sw: -2.6 });
    return keys(t, [[0, guard], [hit, guard], [hit + 0.15, reel, ease.expoOut], [12, reel]]);
  }

  /* Cel-Silhouette mit weißer Randlinie */
  function figure(ctx, J, f, opts) {
    const d = J.d, s = J.s;
    const draw = (col, lw, ox, oy) => {
      ctx.save(); ctx.translate(ox, oy);
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const L = (pts, w) => { ctx.lineWidth = w + lw; path(ctx, boil(pts, f, 0.9)); ctx.stroke(); };
      L([J.hip, J.knL, J.ftL], 10); L([J.hip, J.knR, J.ftR], 11);
      const robe = boil([{ x: J.chest.x - 15, y: J.chest.y }, { x: J.hip.x - 20, y: J.hip.y + 4 }, { x: lerp(J.knL.x, J.ftL.x, 0.3) - 12, y: lerp(J.knL.y, J.ftL.y, 0.3) }, { x: lerp(J.knR.x, J.ftR.x, 0.3) + 12, y: lerp(J.knR.y, J.ftR.y, 0.3) }, { x: J.hip.x + 20, y: J.hip.y + 4 }, { x: J.chest.x + 15, y: J.chest.y }], f, 1);
      path(ctx, robe.concat([robe[0]]), true); ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.stroke(); }
      if (opts.cloak) for (const r of [cloakA, cloakB]) { ribbon(ctx, r.p, (u) => (16 - u * 9) + lw / 2); ctx.fill(); }
      L([J.chest, J.elL, J.haL], 8);
      L([J.chest, J.elR, J.haR], opts.brass ? 7 : 8);
      ctx.beginPath(); ctx.arc(J.head.x, J.head.y + 2, 12 + lw / 2, 0, NK.TAU); ctx.fill();
      if (opts.hat) {
        const hx = J.head.x, hy = J.head.y - 6;
        ctx.beginPath(); ctx.moveTo(hx - 44 - lw, hy + 10); ctx.lineTo(hx, hy - 20 - lw); ctx.lineTo(hx + 44 + lw, hy + 10); ctx.closePath(); ctx.fill();
      }
      if (opts.spear) { ctx.lineWidth = 3 + lw; ctx.beginPath(); const a = J.haR; ctx.moveTo(a.x - (J.tip.x - a.x) * 0.9, a.y - (J.tip.y - a.y) * 0.9); ctx.lineTo(J.tip.x, J.tip.y); ctx.stroke(); }
      ctx.restore();
    };
    draw(BONE, 4, 3 * d * -1, -2); // Randlicht vom Mond
    draw(NIGHT, 0, 0, 0);
    if (opts.brass) { // Messingarm: Glanzlinien + Gelenkringe
      ctx.strokeStyle = BONE; ctx.lineWidth = 1.6;
      [[J.chest, J.elR], [J.elR, J.haR]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(lerp(a.x, b.x, 0.15) + 2, lerp(a.y, b.y, 0.15) - 2); ctx.lineTo(lerp(a.x, b.x, 0.85) + 2, lerp(a.y, b.y, 0.85) - 2); ctx.stroke(); });
      ctx.beginPath(); ctx.arc(J.elR.x, J.elR.y, 5, 0, NK.TAU); ctx.stroke();
    }
    if (opts.sword) { ctx.strokeStyle = BONE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(J.haR.x, J.haR.y); ctx.lineTo(J.tip.x, J.tip.y); ctx.stroke(); }
    if (opts.sash) { ctx.fillStyle = RED; ribbon(ctx, sash.p, (u) => 5 * (1 - u * 0.5)); ctx.fill(); }
    if (opts.mask) { // Porzellanmaske, Mund mit rotem Faden vernäht
      const h = J.head;
      ctx.fillStyle = BONE; ctx.beginPath(); ctx.ellipse(h.x + 3, h.y + 2, 9.5, 12.5, 0, 0, NK.TAU); ctx.fill();
      ctx.fillStyle = NIGHT; ctx.fillRect(h.x - 3, h.y - 3, 4, 2.4); ctx.fillRect(h.x + 5, h.y - 3, 4, 2.4);
      ctx.strokeStyle = RED; ctx.lineWidth = 1.4; ctx.beginPath();
      for (let k = 0; k < 5; k++) { ctx.moveTo(h.x - 2 + k * 2.6, h.y + 6); ctx.lineTo(h.x - 1 + k * 2.6, h.y + 10); }
      ctx.stroke();
      if (opts.cracked) { ctx.strokeStyle = RED; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(h.x - 9, h.y - 10); ctx.lineTo(h.x + 14, h.y + 13); ctx.stroke(); }
    }
  }

  function roofs(ctx, t, cx) {
    // ferne Dächer mit Parallaxe
    for (const [y, a, par, seed] of [[470, 0.5, 0.25, 1], [540, 0.8, 0.5, 2]]) {
      ctx.fillStyle = `rgba(28,28,32,${a})`;
      for (let i = -2; i < 14; i++) {
        const x = i * 210 - (cx - 800) * par + hash(i + seed) * 60, w = 170 + hash(i * 3 + seed) * 60, h = 40 + hash(i * 7) * 70;
        ctx.beginPath(); ctx.moveTo(x - 20, y - h + 30); ctx.quadraticCurveTo(x + w / 2, y - h + 10, x + w + 20, y - h + 30); ctx.lineTo(x + w + 30, y - h + 18); ctx.lineTo(x + w, y - h + 38); ctx.lineTo(x + w, 900); ctx.lineTo(x, 900); ctx.lineTo(x, y - h + 38); ctx.lineTo(x - 30, y - h + 18); ctx.closePath(); ctx.fill();
      }
    }
    // Vordergrund-First mit Ziegelreihen
    ctx.fillStyle = '#050506'; ctx.fillRect(-300, RIDGE, 2200, 400);
    ctx.fillStyle = '#1c1c20'; ctx.fillRect(-300, RIDGE - 8, 2200, 12);
    ctx.strokeStyle = 'rgba(235,230,220,0.12)'; ctx.lineWidth = 1.5;
    for (let x = -300; x < 1900; x += 22) { ctx.beginPath(); ctx.moveTo(x, RIDGE + 6); ctx.quadraticCurveTo(x + 11, RIDGE + 30, x + 4, RIDGE + 260); ctx.stroke(); }
    // Laternen am Dachvorsprung
    for (let i = 0; i < 4; i++) {
      const lx = 120 + i * 430, sw = Math.sin(t * 1.8 + i) * 0.18, len = 60;
      const bx = lx + Math.sin(sw) * len, by = RIDGE + 10 + Math.cos(sw) * len;
      ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, RIDGE + 10); ctx.lineTo(bx, by); ctx.stroke();
      const g = ctx.createRadialGradient(bx, by + 22, 4, bx, by + 22, 110); g.addColorStop(0, 'rgba(212,22,27,0.45)'); g.addColorStop(1, 'rgba(212,22,27,0)');
      ctx.fillStyle = g; ctx.fillRect(bx - 110, by - 90, 220, 220);
      ctx.fillStyle = RED; ctx.beginPath(); ctx.ellipse(bx, by + 22, 17, 23, 0, 0, NK.TAU); ctx.fill();
      ctx.fillStyle = '#111'; ctx.fillRect(bx - 10, by - 2, 20, 4); ctx.fillRect(bx - 10, by + 43, 20, 4);
    }
  }

  function render(ctx, tReal, dtReal) {
    const f = Math.floor(tReal * 12), t = f / 12;
    const J = solve(heroPose(t));
    if (f !== lastF) { // Physik nur auf gehaltenen Bildern
      const steps = lastF < 0 ? 30 : 1, h = lastF < 0 ? 1 / 30 : Math.min(0.25, (f - lastF) / 12);
      const wind = t > 3.2 && t < 6.6 ? 2600 : 900;
      for (let k = 0; k < steps; k++) {
        cloakA.step(J.chest.x - 6 * J.d, J.chest.y + 2, h, wind, 300);
        cloakB.step(J.chest.x + 4 * J.d, J.chest.y + 4, h, wind * 0.8, 340);
        sash.step(J.hip.x, J.hip.y - 4, h, wind * 0.9, 500);
      }
      lastF = f;
    }
    // Einstellungen
    let cx = 800, cy = 450, z = 1, shake = 0;
    const impact = CUTS.findIndex((c) => t >= c && t < c + 0.17);
    if (t < 2.4) { z = lerp(1.0, 1.08, t / 2.4); }
    else if (t < 3.2) { cx = J.head.x - 10; cy = J.head.y + 20; z = 3.4; }
    else if (t < 6.6) { cx = lerp(1000, 460, prog(t, 3.2, 6.6)); cy = 520; z = 1.6; shake = impact >= 0 ? 22 : 4; }
    else if (t < 9) { cx = 420; cy = 540; z = lerp(1.7, 1.45, prog(t, 6.6, 9)); }
    else { z = lerp(1.15, 1.0, ease.inOut(prog(t, 9, 12))); cx = lerp(520, 700, prog(t, 9, 12)); }
    const flash = (t > 1.0 && t < 1.25) || (t > 10.6 && t < 10.8);

    ctx.fillStyle = NIGHT; ctx.fillRect(-300, -300, 2200, 1500);
    ctx.save(); camera(ctx, cx, cy, z, shake, tReal);
    // Himmel mit Rasterpunkten und Mond
    const sky = ctx.createLinearGradient(0, 0, 0, 640); sky.addColorStop(0, '#16161b'); sky.addColorStop(1, '#2b2a30');
    ctx.fillStyle = sky; ctx.fillRect(-300, -300, 2200, 1000);
    ctx.globalAlpha = 0.35; ctx.fillStyle = ctx.createPattern(tone, 'repeat'); ctx.fillRect(-300, -300, 2200, 1000); ctx.globalAlpha = 1;
    ctx.fillStyle = BONE; ctx.beginPath(); ctx.arc(1180 - (cx - 800) * 0.1, 190, 92, 0, NK.TAU); ctx.fill();
    ctx.fillStyle = 'rgba(10,10,12,0.85)';
    for (let i = 0; i < 4; i++) { const y = 150 + i * 34, x = 900 + ((t * 18 + i * 140) % 700); ctx.fillRect(x, y, 420, 10 + i * 3); }
    roofs(ctx, t, cx);

    // Gegner (bis zur Lichtung im Blitz kaum sichtbar)
    const reveal = t < 1.0 ? 0.08 : 1;
    for (let i = 0; i < 3; i++) {
      const hit = CUTS[2 - i], fall = prog(t, 6.9 + i * 0.25, 8.4 + i * 0.25);
      const E = solve(enemyPose(i, t));
      ctx.save(); ctx.globalAlpha = reveal * (1 - prog(t, 8.6 + i * 0.2, 9.4 + i * 0.2));
      if (fall > 0) { ctx.translate(E.ftL.x, E.ftL.y); ctx.rotate(-fall * 1.5); ctx.translate(-E.ftL.x, -E.ftL.y + fall * fall * 160); }
      figure(ctx, E, f + i * 5, { mask: true, spear: true, cracked: t > hit + 0.1 });
      ctx.restore();
    }
    // Smear: Nachbilder während des Sprints
    const dashing = (t > 3.2 && t < CUTS[0]) || CUTS.some((c, i) => i < 2 && t > c + 0.35 && t < CUTS[i + 1]);
    if (dashing) {
      for (let k = 4; k >= 1; k--) {
        const P = solve(heroPose(Math.max(0, t - k * 0.045)));
        ctx.globalAlpha = 0.16 * (5 - k);
        figure(ctx, P, f, { cloak: false, hat: true });
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = NIGHT;
      for (let k = 0; k < 7; k++) { const y = J.chest.y - 30 + k * 14; ctx.beginPath(); ctx.ellipse(J.hip.x + 140, y, 150, 3 + hash(k + f) * 4, 0, 0, NK.TAU); ctx.fill(); }
    }
    figure(ctx, J, f, { cloak: true, hat: true, brass: true, sword: J.p.drawn, sash: true });
    // Rote Schnittbögen + Blut
    CUTS.forEach((c, i) => {
      const p = prog(t, c - 0.02, c + 0.12), fade = 1 - prog(t, c + 0.6, c + 1.6);
      if (p <= 0 || fade <= 0) return;
      const ex = EX[2 - i];
      ctx.strokeStyle = RED; ctx.globalAlpha = fade; ctx.lineCap = 'round';
      ctx.lineWidth = 9 * (1 - p * 0.5);
      ctx.beginPath(); ctx.arc(ex, RIDGE - 120, 95, -2.4 + i * 0.4, -2.4 + i * 0.4 + 2.6 * ease.expoOut(p)); ctx.stroke();
      ctx.fillStyle = RED;
      for (let k = 0; k < 26; k++) {
        const a = -2.6 + hash(k + i * 40) * 1.6, sp = 160 + hash(k * 3 + i) * 380, tt = Math.max(0, t - c);
        ctx.beginPath(); ctx.arc(ex + Math.cos(a) * sp * tt, RIDGE - 120 + Math.sin(a) * sp * tt + 600 * tt * tt, 1.5 + hash(k) * 3.5, 0, NK.TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
    // Dampf aus dem Messingarm
    if (t > 8.6) for (let k = 0; k < 10; k++) {
      const tt = (t * 0.8 + k * 0.13) % 1.3, a = 0.35 * (1 - tt / 1.3);
      ctx.fillStyle = `rgba(235,230,220,${a})`; ctx.beginPath(); ctx.arc(J.elR.x + tt * 30 * J.d * -1 + noise(k + t) * 8, J.elR.y - tt * 70, 6 + tt * 16, 0, NK.TAU); ctx.fill();
    }
    ctx.restore();

    // Regen (Bildschirmraum) – in der Zeitlupe gebremst
    const slow = t > 6.6 && t < 9 ? 0.15 : 1;
    ctx.strokeStyle = 'rgba(235,230,220,0.32)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 180; i++) {
      const sp = (1100 + hash(i) * 600), y = (hash(i + 300) * 1000 + t * sp * slow) % 1000 - 50, x = (hash(i + 900) * 1800 - t * 260 * slow) % 1800 + 100;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 9, y + 40 * (slow < 1 ? 0.3 : 1)); ctx.stroke();
    }
    // Speedlines im Sprint
    if (dashing) {
      ctx.strokeStyle = 'rgba(235,230,220,0.55)';
      for (let i = 0; i < 26; i++) { const y = hash(i + f * 7) * 900, x = hash(i * 5 + f) * 1600; ctx.lineWidth = 1 + hash(i) * 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 260 + hash(i + 2) * 400, y); ctx.stroke(); }
    }
    // Impact-Frame: invertiert
    if (impact >= 0 || flash) {
      ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#fff'; ctx.fillRect(-300, -300, 2200, 1500);
      ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#888'; ctx.fillRect(-300, -300, 2200, 1500); ctx.globalCompositeOperation = 'source-over';
      if (impact >= 0) { ctx.fillStyle = 'rgba(212,22,27,0.25)'; ctx.fillRect(-300, -300, 2200, 1500); }
    }
    // Letterbox + Ausblende
    ctx.fillStyle = '#000'; ctx.fillRect(-300, -300, 2200, 360); ctx.fillRect(-300, 840, 2200, 400);
    const out = prog(t, 11.3, 12);
    if (out > 0) { ctx.fillStyle = `rgba(0,0,0,${out})`; ctx.fillRect(-300, -300, 2200, 1500); }
  }

  NK.register({
    id: 'blutnoir', cn: '血墨', name: 'Blutnoir', fps: '12 B/s · Smear & Impact',
    text: 'Dächer im Regen. Drei Porzellanmasken, drei Schnitte. Rot gehört nur dem Blut.',
    bg: '#000', L: 12,
    init() {
      tone = NK.texture(8, 8, (c) => { c.fillStyle = 'rgba(235,230,220,0.5)'; c.beginPath(); c.arc(4, 4, 1.3, 0, NK.TAU); c.fill(); });
      reset();
    },
    reset, render,
  });
})();
