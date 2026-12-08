/* Stil 2 · 皮影 Schattenspiel
   Gelenkpuppen aus durchscheinendem Leder hinter einer beleuchteten Leinwand, an Stäben geführt.
   Lehrer Mao gegen Großmutter Weide: Wurzeln peitschen, Salto, Schnitt, die Puppe zerfällt. */
(() => {
  const { lerp, prog, ease, hash, noise, pose, keys, solve, Rope, ribbon, path } = NK;
  let cloth, roots, last = 0;
  const SCREEN = { x: 110, y: 70, w: 1380, h: 700 };

  function reset() { roots = [0, 1, 2, 3].map(() => new Rope(14, 18, 0.95)); }

  /* lokales Koordinatensystem an einem Gelenk: u entlang Achse a→b, v quer */
  const frame = (a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
    return (u, v) => ({ x: a.x + (dx / l) * u - (dy / l) * v, y: a.y + (dy / l) * u + (dx / l) * v });
  };
  function piece(ctx, pts, fill, holes, light) {
    ctx.fillStyle = fill; path(ctx, pts.concat([pts[0]]), true); ctx.fill();
    ctx.strokeStyle = 'rgba(30,12,4,0.95)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = light;
    for (const h of holes) { ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, NK.TAU); ctx.fill(); }
  }
  const limb = (a, b, w0, w1) => { const F = frame(a, b), l = Math.hypot(b.x - a.x, b.y - a.y); return [F(-4, -w0), F(l + 3, -w1), F(l + 3, w1), F(-4, w0)]; };
  const pin = (ctx, p) => { ctx.fillStyle = 'rgba(30,12,4,0.95)'; ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, NK.TAU); ctx.fill(); };

  function puppet(ctx, J, look, light, broken = 0, bt = 0) {
    const s = J.s, d = J.d;
    const off = (k) => { // Zerfall: jedes Teil fliegt eigen davon
      if (!broken) return null;
      const vx = (hash(k) - 0.3) * 420 * d, vy = -260 - hash(k + 5) * 380, r = (hash(k + 9) - 0.5) * 9;
      return { x: vx * bt, y: vy * bt + 900 * bt * bt, r: r * bt };
    };
    const draw = (k, cx, cy, fn) => {
      const o = off(k);
      if (!o) return fn();
      ctx.save(); ctx.translate(cx + o.x, cy + o.y); ctx.rotate(o.r); ctx.translate(-cx, -cy); fn(); ctx.restore();
    };
    // hinterer Arm
    draw(1, J.chest.x, J.chest.y, () => { piece(ctx, limb(J.chest, J.elL, 7 * s, 6 * s), look.dark, [], light); piece(ctx, limb(J.elL, J.haL, 6 * s, 5 * s), look.dark, [], light); });
    // Stiefel
    draw(2, J.knL.x, J.knL.y, () => piece(ctx, limb(J.knL, J.ftL, 6 * s, 5 * s), look.dark, [], light));
    draw(3, J.knR.x, J.knR.y, () => piece(ctx, limb(J.knR, J.ftR, 6 * s, 5 * s), look.boot, [], light));
    // Körper = ein Stück bis zum Saum, mit Gitter-Ausschnitten
    draw(4, J.hip.x, J.hip.y, () => {
      const F = frame(J.hip, J.chest), L = Math.hypot(J.chest.x - J.hip.x, J.chest.y - J.hip.y);
      const hem = look.hem * s, sw = Math.sin(look.t * 3) * 4;
      const body = [F(L + 4, -13 * s * d), F(L * 0.4, -17 * s * d), F(-hem, (-26 * s + sw) * d), F(-hem - 6, 0), F(-hem, (27 * s + sw) * d), F(L * 0.4, 17 * s * d), F(L + 4, 13 * s * d)];
      const holes = [];
      for (let i = 0; i < 4; i++) for (let j = -1; j <= 1; j++) holes.push({ ...F(L * 0.75 - i * 14 * s, j * 7 * s), r: 2.3 * s * (i % 2 ? 0.7 : 1) });
      for (let j = -2; j <= 2; j++) holes.push({ ...F(-hem + 12 * s, j * 9 * s), r: 3 * s });
      piece(ctx, body, look.robe, holes, light);
      if (look.sash) piece(ctx, [F(6, -18 * s * d), F(-4, -19 * s * d), F(-4, 19 * s * d), F(6, 18 * s * d)], look.sash, [], light);
    });
    // Kopf im Profil
    draw(5, J.neck.x, J.neck.y, () => {
      const F = frame(J.neck, J.head);
      const hd = [F(-2, -7 * s * d), F(13 * s, -11 * s * d), F(22 * s, -2 * s * d), F(20 * s, 9 * s * d), F(13 * s, 13 * s * d), F(8 * s, 10 * s * d), F(4 * s, 12 * s * d), F(-2, 7 * s * d)];
      piece(ctx, hd, look.face, [{ ...F(14 * s, 5 * s * d), r: 1.8 * s }], light);
      look.hat(ctx, F, s, d, light);
    });
    // vorderer Arm + Waffe
    draw(6, J.chest.x, J.chest.y, () => {
      piece(ctx, limb(J.chest, J.elR, 7 * s, 6 * s), look.robe, [{ ...frame(J.chest, J.elR)(16 * s, 0), r: 2.2 * s }], light);
      piece(ctx, limb(J.elR, J.haR, 6 * s, 5 * s), look.robe, [], light);
      if (look.weapon) look.weapon(ctx, J, light);
    });
    if (!broken) [J.chest, J.elR, J.elL, J.knR, J.knL, J.neck].forEach((p) => pin(ctx, p));
  }

  const MAO = {
    robe: 'rgba(150,40,22,0.88)', dark: 'rgba(70,20,10,0.9)', boot: 'rgba(40,14,6,0.92)', face: 'rgba(214,160,92,0.9)', sash: 'rgba(196,140,40,0.9)', hem: 46,
    hat(ctx, F, s, d, light) { piece(ctx, [F(16 * s, -16 * s * d), F(34 * s, -6 * s * d), F(36 * s, 4 * s * d), F(18 * s, 14 * s * d), F(14 * s, 0)], 'rgba(40,14,6,0.92)', [{ ...F(28 * s, 0), r: 2.5 * s }], light); },
    weapon(ctx, J, light) { // Pfirsichholzschwert mit Talisman
      const F = frame(J.haR, J.tip), l = Math.hypot(J.tip.x - J.haR.x, J.tip.y - J.haR.y);
      piece(ctx, [F(-6, -3), F(l, -4), F(l + 14, 0), F(l, 4), F(-6, 3)], 'rgba(160,96,40,0.92)', [], light);
      piece(ctx, [F(l * 0.45, -9), F(l * 0.8, -9), F(l * 0.8, 9), F(l * 0.45, 9)], 'rgba(230,180,60,0.85)', [], light);
    },
  };
  const WEIDE = {
    robe: 'rgba(42,92,52,0.88)', dark: 'rgba(22,52,30,0.9)', boot: 'rgba(16,36,22,0.92)', face: 'rgba(196,170,120,0.9)', sash: null, hem: 58,
    hat(ctx, F, s, d, light) { // Haarknoten mit Zweigen
      piece(ctx, [F(10 * s, -14 * s * d), F(30 * s, -14 * s * d), F(34 * s, -2 * s * d), F(22 * s, 4 * s * d)], 'rgba(20,20,16,0.92)', [], light);
      ctx.strokeStyle = 'rgba(30,12,4,0.95)'; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) { const a = F(28 * s, -8 * s * d), b = F((44 + i * 6) * s, (-30 + i * 14) * s * d); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo((a.x + b.x) / 2 + 8, (a.y + b.y) / 2 - 10, b.x, b.y); ctx.stroke(); }
    },
    weapon(ctx, J) { // Zweigfinger
      ctx.strokeStyle = 'rgba(30,12,4,0.95)'; ctx.lineWidth = 3.2;
      for (let i = 0; i < 5; i++) { const a = J.haR, ang = -0.9 + i * 0.45; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + Math.cos(ang) * 34 * J.d, a.y + Math.sin(ang) * 34); ctx.stroke(); }
    },
  };

  function maoPose(t) {
    const glide = (x, ph) => ({ x, y: 560 + Math.sin(ph) * 6, lean: 0.05 + Math.sin(ph) * 0.04, hipR: Math.sin(ph) * 0.25, hipL: -Math.sin(ph) * 0.25, knR: -0.2, knL: -0.2 });
    const base = { s: 2.1, dir: 1, sw: 2.6, shR: 0.4, elR: 0.6 };
    if (t < 2.6) return pose({ ...base, ...glide(lerp(150, 470, ease.out(t / 2.6)), t * 9) });
    const bell = pose({ ...base, ...glide(470, 0), shR: -2.4 + Math.sin(t * 28) * 0.18, elR: 0.3, sw: -2.8, shL: 0.6, elL: 0.8 });
    const crouch = pose({ ...base, x: 470, y: 590, lean: 0.25, shR: 0.9, elR: 0.5, sw: 2.0, hipR: 0.6, knR: -1.1, hipL: -0.5, knL: -0.6 });
    const air = pose({ ...base, x: 590, y: 380, lean: 0.1, shR: -1.5, elR: -0.2, sw: -2.0, hipR: 1.2, knR: -1.9, hipL: 0.9, knL: -1.8 });
    const land = pose({ ...base, x: 700, y: 575, lean: 0.35, shR: -2.4, elR: -0.3, sw: -2.9, hipR: 0.8, knR: -0.9, hipL: -0.6, knL: -0.3 });
    const strike = pose({ ...base, x: 740, y: 572, lean: 0.55, shR: 1.9, elR: 0.1, sw: 1.65, hipR: 1.0, knR: -1.0, hipL: -0.8, knL: -0.1 });
    const bow = pose({ ...base, x: 730, y: 565, lean: 0.6, head: 0.3, shR: 0.3, elR: 1.6, sw: 3.0, shL: 0.3, elL: 1.6 });
    return keys(t, [[2.6, bell], [4.4, bell], [5.2, crouch], [5.9, air, ease.out], [6.6, land, ease.in], [8.0, land], [8.25, strike, ease.expoOut], [9.8, strike], [10.8, bow]]);
  }
  function weidePose(t) {
    const base = { s: 2.25, dir: -1, sw: 0.4 };
    const ph = t * 7;
    const x = lerp(1480, 1060, ease.out(prog(t, 0.2, 3.0)));
    const idle = pose({ ...base, x, y: 548 + Math.sin(ph) * 5, lean: 0.12, head: 0.1, shR: 0.5 + Math.sin(t * 2) * 0.2, elR: 0.7, shL: -0.3, elL: 0.5, hipR: 0.1, hipL: -0.1 });
    const raise = pose({ ...idle, x: 1060, shR: -2.6 + Math.sin(t * 9) * 0.2, elR: -0.4, shL: -2.2, elL: -0.5, lean: -0.1 });
    const lash = pose({ ...raise, shR: 1.6, elR: 0.2, shL: 1.2, elL: 0.3, lean: 0.4 });
    return keys(t, [[0, idle], [2.8, NK.mix(idle, { ...idle, x: 1060 }, 1)], [3.6, raise], [5.0, raise], [5.4, lash, ease.expoOut], [12, lash]]);
  }

  function render(ctx, t, dt) {
    const { x: X, y: Y, w: W, h: H } = SCREEN;
    const lamp = ease.out(prog(t, 0, 1.4)) * (1 - 0.75 * ease.inOut(prog(t, 10.6, 12)));
    const flick = 0.9 + 0.1 * noise(t * 9) + 0.04 * noise(t * 31);
    const L = lamp * flick;
    // Raum
    ctx.fillStyle = '#120806'; ctx.fillRect(-400, -400, 2400, 1700);
    // Leinwand
    ctx.save();
    ctx.beginPath(); ctx.rect(X, Y, W, H); ctx.clip();
    const g = ctx.createRadialGradient(800, 400, 60, 800, 420, 820);
    g.addColorStop(0, `rgba(255,${200 + 30 * L | 0},${120 + 40 * L | 0},${L})`);
    g.addColorStop(0.55, `rgba(232,140,60,${L * 0.92})`);
    g.addColorStop(1, `rgba(90,30,10,${L * 0.9})`);
    ctx.fillStyle = '#1d0c06'; ctx.fillRect(X, Y, W, H);
    ctx.fillStyle = g; ctx.fillRect(X, Y, W, H);
    ctx.globalAlpha = 0.35 * L; ctx.drawImage(cloth, X, Y, W, H); ctx.globalAlpha = 1;
    const light = `rgba(255,214,150,${0.85 * L})`;

    // Kulisse: Tempeltor und Weide als Schattenschnitt
    ctx.fillStyle = `rgba(40,16,6,${0.55 * L})`;
    ctx.fillRect(1150, 230, 26, 470); ctx.fillRect(1340, 230, 26, 470);
    ctx.beginPath(); ctx.moveTo(1110, 240); ctx.quadraticCurveTo(1258, 200, 1410, 240); ctx.lineTo(1400, 262); ctx.lineTo(1120, 262); ctx.fill();
    ctx.strokeStyle = `rgba(40,16,6,${0.5 * L})`; ctx.lineWidth = 3;
    for (let i = 0; i < 16; i++) { const x0 = 160 + i * 18; ctx.beginPath(); ctx.moveTo(250, 120); ctx.bezierCurveTo(x0, 220, x0 + Math.sin(t * 1.3 + i) * 14, 420, x0 - 30 + Math.sin(t * 1.1 + i * 0.7) * 22, 560 + hash(i) * 80); ctx.stroke(); }
    ctx.fillStyle = `rgba(40,16,6,${0.55 * L})`; ctx.fillRect(X, 700, W, 70);

    // Wurzeln der Weide – Seil-Physik, peitschen bei 5.4 s nach links
    const wJ = solve(weidePose(t));
    const whip = prog(t, 5.3, 5.6) * (1 - prog(t, 7.2, 8.0));
    roots.forEach((r, i) => {
      r.step(wJ.hip.x + (i - 1.5) * 16, 700, dt || 1 / 30, -3600 * whip - 200 + Math.sin(t * 3 + i) * 500, -300 * whip + 200);
      ctx.fillStyle = `rgba(22,52,30,${0.9 * L})`;
      ribbon(ctx, r.p, (u) => 9 * (1 - u * 0.85)); ctx.fill();
      ctx.strokeStyle = `rgba(30,12,4,${0.9 * L})`; ctx.lineWidth = 2.5; ctx.stroke();
    });

    // Puppen: weicher Schatten (Abstand zur Leinwand), dann scharf
    const mJ = solve(maoPose(t));
    const broken = t > 8.3 ? 1 : 0, bt = Math.max(0, t - 8.3);
    const flip = ease.inOut(prog(t, 5.2, 6.6)) * NK.TAU;
    for (const pass of [0, 1, 2]) { // 2 versetzte Halbschatten statt teurem Weichzeichner
      ctx.save();
      if (pass < 2) { ctx.globalAlpha = 0.16 * L; ctx.translate(10 + pass * 8, 6 + pass * 5); }
      else ctx.globalAlpha = Math.max(0.15, L);
      puppet(ctx, wJ, { ...WEIDE, t }, light, broken, bt);
      ctx.save();
      if (flip > 0 && flip < NK.TAU) { const c = mJ.hip; ctx.translate(c.x, c.y - 40); ctx.rotate(flip); ctx.translate(-c.x, -(c.y - 40)); }
      puppet(ctx, mJ, { ...MAO, t }, light);
      ctx.restore();
      ctx.restore();
    }
    // Schnitt-Licht
    const sl = prog(t, 8.2, 8.35) * (1 - prog(t, 8.35, 9.1));
    if (sl > 0) { ctx.fillStyle = `rgba(255,240,200,${sl * 0.75})`; ctx.fillRect(X, Y, W, H); }

    // Führungsstäbe
    ctx.strokeStyle = `rgba(25,10,4,${0.55 + 0.3 * L})`; ctx.lineWidth = 2.4;
    const rod = (p, k) => { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + (k - 1) * 40, 1100); ctx.stroke(); };
    if (flip <= 0 || flip >= NK.TAU) { rod(mJ.chest, 1); rod(mJ.haR, 2); rod(mJ.haL, 0); }
    if (!broken) { rod(wJ.chest, 1); rod(wJ.haR, 0); rod(wJ.haL, 2); }
    ctx.restore();

    // Holzrahmen mit Schnitzbogen
    ctx.fillStyle = '#2a120a';
    ctx.fillRect(X - 40, Y - 40, W + 80, 40); ctx.fillRect(X - 40, Y + H, W + 80, 50); ctx.fillRect(X - 40, Y, 40, H); ctx.fillRect(X + W, Y, 40, H);
    ctx.fillStyle = '#7a1e12';
    for (let i = 0; i < 23; i++) { ctx.beginPath(); ctx.arc(X + 30 + i * 60, Y - 20, 9, 0, NK.TAU); ctx.fill(); }
    ctx.strokeStyle = '#a07a3a'; ctx.lineWidth = 2; ctx.strokeRect(X - 6, Y - 6, W + 12, H + 12);
    // Bühnenlicht auf dem Rahmen
    const rim = ctx.createLinearGradient(0, Y + H, 0, 900);
    rim.addColorStop(0, `rgba(255,170,80,${0.25 * L})`); rim.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rim; ctx.fillRect(X - 40, Y + H + 50, W + 80, 120);
  }

  NK.register({
    id: 'schatten', cn: '皮影', name: 'Schattenspiel', fps: 'Gelenkpuppen · Lampenlicht',
    text: 'Lehrer Mao gegen Großmutter Weide – Lederpuppen an Stäben, Wurzeln peitschen, die Puppe zerfällt.',
    bg: '#120806', L: 12,
    init() {
      cloth = NK.texture(800, 400, (c, w, h) => {
        NK.grain(c, w, h, '#d9a060', 22, 0);
        c.strokeStyle = 'rgba(80,40,10,0.18)'; c.lineWidth = 1;
        for (let x = 0; x < w; x += 3) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
        for (let y = 0; y < h; y += 3) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      });
      reset();
    },
    reset, render,
  });
})();
