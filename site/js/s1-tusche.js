/* Stil 1 · 水墨 Tuschefluss
   Zeichentrick "on twos" (12 Bilder/s) mit Linien-Boil.
   Shen Ye überquert die Steinbrücke, Xiao Lings Ärmel greifen nach ihm, ein Tuscheschnitt. */
(() => {
  const { lerp, prog, ease, hash, noise, fbm, pose, keys, walk, solve, Rope, brush, ribbon, path, boil, camera } = NK;
  const INK = '#17130f', CIN = '#b3261e';
  let paper, mountains, ropes, last = -1, cutAt = 0;

  const bridgeY = (x) => 610 - 70 * Math.sin(Math.PI * NK.clamp((x - 330) / 940, 0, 1));

  function makeMountains() {
    return NK.texture(1900, 900, (c) => {
      const layers = [
        { y: 470, amp: 200, f: 0.0021, a: 0.18, seed: 3 },
        { y: 540, amp: 150, f: 0.0035, a: 0.32, seed: 11 },
        { y: 640, amp: 90, f: 0.006, a: 0.5, seed: 29 },
      ];
      for (const L of layers) {
        const top = [];
        for (let x = -20; x <= 1920; x += 10) top.push({ x, y: L.y - Math.abs(fbm(x * L.f + L.seed, 5)) * L.amp * 2.2 });
        const g = c.createLinearGradient(0, L.y - L.amp * 1.4, 0, L.y + 160);
        g.addColorStop(0, `rgba(23,19,15,${L.a})`);
        g.addColorStop(0.45, `rgba(23,19,15,${L.a * 0.45})`);
        g.addColorStop(1, 'rgba(23,19,15,0)');
        c.fillStyle = g;
        c.beginPath(); c.moveTo(-20, 900);
        top.forEach((p) => c.lineTo(p.x, p.y));
        c.lineTo(1920, 900); c.closePath(); c.fill();
        c.strokeStyle = `rgba(23,19,15,${L.a * 1.4})`;
        c.lineWidth = 2.2;
        c.beginPath(); top.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.stroke();
        for (let i = 0; i < 90; i++) { // Tupfen-Kiefern auf den Graten
          const p = top[Math.floor(hash(i + L.seed) * top.length)];
          c.fillStyle = `rgba(23,19,15,${L.a * 0.9})`;
          for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(p.x + (hash(i * 9 + k) - 0.5) * 16, p.y + 4 + k * 3, 7 - k, 2.2, 0, 0, NK.TAU); c.fill(); }
        }
      }
    });
  }

  function reset() {
    ropes = {
      sash: new Rope(9, 9, 0.95),
      ghostL: new Rope(12, 15, 0.97), ghostR: new Rope(12, 15, 0.97),
      hair: [0, 1, 2].map(() => new Rope(10, 13, 0.96)),
    };
    last = -1;
  }

  function hero(t) {
    // A: gehen (rechts → links), B: stehen, C: ziehen & schneiden, D: Nachhalten
    if (t < 4.6) {
      const x = lerp(1260, 920, t / 4.6), w = walk(t * 6.2);
      return pose({ x, y: bridgeY(x) - 78 + w.bob, dir: -1, lean: 0.06, ...w, elR: 0.3, elL: 0.3, drawn: false });
    }
    const stand = pose({ x: 920, y: bridgeY(920) - 78, dir: -1, lean: 0.02, head: -0.1, drawn: false });
    const ready = pose({ x: 915, y: bridgeY(915) - 70, dir: -1, lean: 0.18, shR: 0.7, elR: 0.6, sw: 2.3, hipR: 0.55, knR: -0.7, hipL: -0.45, knL: -0.35, drawn: true });
    const wind = pose({ x: 925, y: bridgeY(925) - 72, dir: -1, lean: -0.15, shR: -2.3, elR: -0.4, sw: -2.7, hipR: 0.45, knR: -0.6, hipL: -0.5, knL: -0.3, shL: 0.6, elL: 0.5, drawn: true });
    const cut = pose({ x: 860, y: bridgeY(860) - 64, dir: -1, lean: 0.5, shR: 1.95, elR: 0.15, sw: 1.55, hipR: 0.95, knR: -0.95, hipL: -0.75, knL: -0.1, shL: -0.9, elL: 0.2, drawn: true });
    return keys(t, [[4.6, stand], [7.3, stand], [7.75, ready, ease.outBack], [8.05, wind], [8.25, cut, ease.expoOut], [11.2, cut], [12, NK.mix(cut, stand, 0.4)]]);
  }

  function drawHero(ctx, J, f) {
    const p = J.p, d = J.d, B = (pts, w, s) => brush(ctx, boil(pts, f, 1.1), w, INK, s, 0.3);
    // Beine
    B([J.hip, J.knL, J.ftL], 5.5, 1); B([J.hip, J.knR, J.ftR], 6, 2);
    // Mantel als Tuschelavierung
    const hemL = { x: lerp(J.knL.x, J.ftL.x, 0.45) - 14, y: lerp(J.knL.y, J.ftL.y, 0.45) };
    const hemR = { x: lerp(J.knR.x, J.ftR.x, 0.45) + 14, y: lerp(J.knR.y, J.ftR.y, 0.45) };
    const robe = boil([{ x: J.chest.x - 15, y: J.chest.y + 2 }, { x: J.hip.x - 19, y: J.hip.y }, hemL, { x: (hemL.x + hemR.x) / 2, y: Math.max(hemL.y, hemR.y) + 6 + noise(f * 0.7) * 4 }, hemR, { x: J.hip.x + 19, y: J.hip.y }, { x: J.chest.x + 15, y: J.chest.y + 2 }], f, 1.4);
    ctx.fillStyle = 'rgba(23,19,15,0.82)'; path(ctx, robe.concat([robe[0]]), true); ctx.fill();
    // Schärpe – einziges Rot
    const sp = ropes.sash.p;
    ctx.fillStyle = CIN; ribbon(ctx, sp, (u) => 4.5 * (1 - u * 0.6), 0.4, f); ctx.fill();
    // Arme
    B([J.chest, J.elL, J.haL], 5, 3); B([J.chest, J.elR, J.haR], 5.5, 4);
    // Schwert / Scheide
    if (p.drawn) {
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(J.haR.x, J.haR.y); ctx.lineTo(J.tip.x, J.tip.y); ctx.stroke();
    } else {
      const a = { x: J.hip.x - d * 6, y: J.hip.y - 4 }, b = { x: J.hip.x - d * 70, y: J.hip.y + 30 };
      B([a, b], 3, 5);
    }
    // Kopf + Bambushut
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(J.head.x, J.head.y + 2, 10, 0, NK.TAU); ctx.fill();
    const tilt = p.lean * 0.6 + p.head;
    const hx = J.head.x, hy = J.head.y - 6;
    const c = Math.cos(tilt), s = Math.sin(tilt) * -d;
    const R = (x, y) => ({ x: hx + x * c - y * s, y: hy + x * s + y * c });
    const hat = boil([R(-40, 8), R(-16, -3), R(0, -17), R(16, -3), R(40, 8), R(0, 3)], f, 1.2);
    ctx.fillStyle = 'rgba(23,19,15,0.92)'; path(ctx, hat.concat([hat[0]]), true); ctx.fill();
  }

  function drawGhost(ctx, t, f, cut) {
    const gx = lerp(470, 655, ease.out(prog(t, 3.4, 6.0))) + noise(t * 0.8) * 8;
    const gy = 470 + Math.sin(t * 2.1) * 9;
    const a = prog(t, 3.2, 4.6) * (1 - prog(t, 10, 11.6) * 0.85);
    if (a <= 0) return null;
    ctx.save(); ctx.globalAlpha = a;
    // Gewand ohne Füße – lavierte Kontur
    const sway = noise(t * 1.3) * 18;
    const body = boil([{ x: gx - 13, y: gy - 30 }, { x: gx - 26, y: gy + 40 }, { x: gx - 32 + sway, y: gy + 120 }, { x: gx + sway * 1.6, y: gy + 175 }, { x: gx + 30 + sway, y: gy + 118 }, { x: gx + 22, y: gy + 40 }, { x: gx + 13, y: gy - 30 }], f, 1.3);
    ctx.fillStyle = 'rgba(250,246,236,0.93)'; path(ctx, body.concat([body[0]]), true); ctx.fill();
    ctx.strokeStyle = 'rgba(23,19,15,0.55)'; ctx.lineWidth = 2; path(ctx, body); ctx.stroke();
    // Ärmel
    for (const [r, w] of [[ropes.ghostL, 15], [ropes.ghostR, 17]]) {
      const n = cut ? Math.max(4, Math.floor(r.n * 0.45)) : r.n;
      const pts = r.p.slice(0, n);
      ctx.fillStyle = 'rgba(250,246,236,0.95)'; ribbon(ctx, pts, (u) => w * (1 - u * 0.55), 0.25, f); ctx.fill();
      ctx.strokeStyle = 'rgba(23,19,15,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
    }
    // Haare
    ropes.hair.forEach((h, i) => { brush(ctx, boil(h.p, f, 1), 3.4 - i * 0.6, INK, 40 + i, 0.2); });
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(gx, gy - 44, 11, 13, 0, 0, NK.TAU); ctx.fill();
    ctx.fillStyle = 'rgba(250,246,236,0.95)'; ctx.beginPath(); ctx.ellipse(gx + 3, gy - 41, 6.5, 9, 0, 0, NK.TAU); ctx.fill();
    ctx.fillStyle = CIN; ctx.fillRect(gx + 3, gy - 35, 4, 1.6);
    ctx.restore();
    return { gx, gy };
  }

  function physics(t, dt, J, g) {
    const whip = prog(t, 6.0, 6.5) * (1 - prog(t, 7.6, 8.4));
    ropes.sash.step(J.hip.x - J.d * 10, J.hip.y - 4, dt, 120 + (t > 8.2 ? 900 : 0) * (1 - prog(t, 8.2, 9.4)), 700);
    const gx = g ? g.gx : 600, gy = g ? g.gy : 470;
    const wind = whip * 2600 + Math.sin(t * 1.7) * 160;
    ropes.ghostL.step(gx - 18, gy - 24, dt, wind, 260 - whip * 400);
    ropes.ghostR.step(gx + 18, gy - 24, dt, wind * 1.15, 300 - whip * 380);
    ropes.hair.forEach((h, i) => h.step(gx - 4 + i * 4, gy - 52, dt, -280 + Math.sin(t * 2 + i) * 120, 260));
  }

  function render(ctx, tReal, dtReal) {
    const f = Math.floor(tReal * 12), t = f / 12;
    if (f !== last) {
      const dt = last < 0 ? 1 / 12 : Math.min(0.25, (f - last) / 12);
      const J0 = solve(hero(t));
      const ghost = { gx: lerp(470, 655, ease.out(prog(t, 3.4, 6.0))), gy: 470 };
      if (last < 0) { for (let k = 0; k < 40; k++) physics(t, 1 / 30, J0, ghost); }
      physics(t, dt, J0, ghost);
      last = f;
    }
    const W = NK.W, H = NK.H;
    ctx.drawImage(paper, 0, 0, W, H);

    // Kamera je Einstellung
    let cx = 800, cy = 470, z = 1, shake = 0;
    if (t < 4.2) { z = lerp(1, 1.1, ease.inOut(t / 4.2)); }
    else if (t < 7.2) { cx = 790; cy = 470; z = lerp(1.75, 1.95, prog(t, 4.2, 7.2)); }
    else if (t < 9.4) { cx = 880; cy = 500; z = lerp(2.5, 2.2, ease.out(prog(t, 7.2, 9.4))); shake = t > 8.2 && t < 8.8 ? 14 : 0; }
    else { z = lerp(1.25, 1, ease.inOut(prog(t, 9.4, 12))); cx = lerp(820, 800, prog(t, 9.4, 12)); }

    ctx.save();
    camera(ctx, cx, cy, z, shake, tReal);
    // Berge mit leichter Parallaxe
    const reveal = ease.out(prog(t, 0, 2.2));
    ctx.globalAlpha = reveal;
    ctx.drawImage(mountains, -150 - (cx - 800) * 0.4, 30 + (1 - reveal) * 40);
    ctx.globalAlpha = 1;
    // Krähen
    for (let i = 0; i < 6; i++) {
      const bx = (1700 - ((t * 60 + i * 230) % 1900)), by = 200 + hash(i) * 120 + Math.sin(t * 2 + i) * 10;
      const fl = Math.sin(f * 1.7 + i * 2) * 7;
      ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(bx - 10, by - fl); ctx.quadraticCurveTo(bx - 4, by - 2, bx, by); ctx.quadraticCurveTo(bx + 4, by - 2, bx + 10, by - fl); ctx.stroke();
    }
    // Fluss: trockene Querstriche
    for (let i = 0; i < 14; i++) {
      const y = 690 + i * 15 + hash(i) * 6, x0 = 80 + hash(i + 3) * 500 + ((t * 25 + i * 40) % 140);
      brush(ctx, boil([{ x: x0, y }, { x: x0 + 260, y: y + 3 }, { x: x0 + 520, y: y - 2 }], f, 1.5), 2 + hash(i) * 2, 'rgba(23,19,15,0.35)', i + 70, 0.15);
    }
    // Brücke
    const arch = []; for (let x = 300; x <= 1300; x += 25) arch.push({ x, y: bridgeY(x) });
    brush(ctx, boil(arch, f, 1.4), 9, INK, 90, 0.35);
    const under = []; for (let x = 470; x <= 1130; x += 25) under.push({ x, y: 690 - 95 * Math.sin(Math.PI * (x - 470) / 660) });
    brush(ctx, boil(under, f, 1.4), 6, 'rgba(23,19,15,0.75)', 91, 0.3);
    for (let x = 340; x < 1270; x += 46) { const y = bridgeY(x); brush(ctx, boil([{ x, y: y - 26 }, { x: x + 2, y: y - 2 }], f, 1), 2.2, 'rgba(23,19,15,0.6)', x, 0.2); }

    const J = solve(hero(t));
    const g = drawGhost(ctx, t, f, t > 8.25);
    drawHero(ctx, J, f);

    // Tuscheschnitt (8.2 s) – großer Pinselbogen
    const sp = prog(t, 8.15, 8.45);
    if (sp > 0 && t < 10.5) {
      const arc = []; for (let i = 0; i <= 24; i++) { const u = i / 24; arc.push({ x: lerp(1120, 520, u), y: 470 - Math.sin(u * Math.PI) * 170 + u * 70 }); }
      const n = Math.max(2, Math.floor(arc.length * ease.expoOut(sp)));
      ctx.globalAlpha = 1 - prog(t, 9.4, 10.5);
      brush(ctx, boil(arc.slice(0, n), f, 2), 13, INK, 7, 0.7);
      // Spritzer und Zinnober
      for (let i = 0; i < 46; i++) {
        const a = hash(i) * NK.TAU, r = 30 + hash(i + 50) * 180 * ease.out(sp);
        ctx.fillStyle = i % 5 === 0 ? CIN : INK;
        ctx.beginPath(); ctx.arc(780 + Math.cos(a) * r, 470 + Math.sin(a) * r * 0.7, 1 + hash(i + 9) * 5, 0, NK.TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // Regen (Bildschirmraum)
    ctx.strokeStyle = 'rgba(23,19,15,0.22)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 140; i++) {
      const x = (hash(i) * 1800 - t * 140) % 1800 + 100, y = (hash(i + 400) * 1000 + t * 900) % 1000 - 50;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 34); ctx.stroke();
    }
    // Schluss: Tusche zerfließt, Siegel
    const wash = prog(t, 10.2, 11.8);
    if (wash > 0) {
      ctx.globalAlpha = wash * 0.85; ctx.drawImage(paper, 0, 0, W, H); ctx.globalAlpha = 1;
      const st = ease.outBack(prog(t, 10.6, 11.1));
      ctx.save(); ctx.translate(800, 450); ctx.scale(st, st); ctx.rotate(-0.05);
      ctx.fillStyle = CIN; ctx.fillRect(-70, -70, 140, 140);
      ctx.fillStyle = '#f1e7d2'; ctx.font = '700 104px "Songti SC","STSong","Noto Serif SC",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('九', 0, 6);
      ctx.restore();
    }
    // Vignette
    const v = ctx.createRadialGradient(800, 450, 300, 800, 450, 950);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(60,40,20,0.35)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }

  NK.register({
    id: 'tusche', cn: '水墨', name: 'Tuschefluss', fps: '12 B/s · on twos',
    text: 'Shen Ye auf der Steinbrücke. Xiao Lings Ärmel greifen nach ihm – ein Zug, ein Tuschebogen.',
    bg: '#ece3cf', L: 12,
    init() {
      paper = NK.texture(1600, 900, (c, w, h) => NK.grain(c, w, h, '#ece3cf', 16, 900, 'rgba(90,70,40,0.07)'));
      mountains = makeMountains();
      reset();
    },
    reset, render,
  });
})();
