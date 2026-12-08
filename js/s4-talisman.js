/* Stil 4 · 符纸 Talisman
   Scherenschnitt-Stop-Motion "on threes" (8 Bilder/s): Papierebenen mit hartem Schatten, leichtes Zittern je Bild.
   Lehrer Mao führt drei Jiangshi, der Wind reißt einen Talisman ab, ein neuer Talisman entzündet sich. */
(() => {
  const { lerp, prog, ease, hash, noise } = NK;
  const RED = '#a8191a', INK = '#161010', OCHRE = '#d8ad45', BONE = '#efe3c4';
  let paper, glyphCanvas;

  const jit = (f, k, a = 1.6) => ({ x: (hash(f * 13 + k) - 0.5) * a, y: (hash(f * 29 + k) - 0.5) * a });
  const shadow = (ctx, on) => { ctx.shadowColor = on ? 'rgba(40,10,0,0.45)' : 'transparent'; ctx.shadowOffsetX = on ? 7 : 0; ctx.shadowOffsetY = on ? 8 : 0; ctx.shadowBlur = 0; };
  const poly = (ctx, pts, fill) => { ctx.fillStyle = fill; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); };
  /* Zackenkante wie mit der Schere geschnitten */
  const zig = (x0, x1, y, amp, seed) => { const p = []; for (let x = x0, i = 0; x <= x1; x += 14, i++) p.push([x, y + (i % 2 ? amp : -amp) * (0.6 + hash(i + seed) * 0.6)]); return p; };

  function talismanStrip(ctx, x, y, w, h, ang, f) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = OCHRE; ctx.fillRect(-w / 2, 0, w, h);
    ctx.strokeStyle = RED; ctx.lineWidth = Math.max(1.5, w * 0.08); ctx.lineCap = 'round';
    ctx.beginPath();
    for (let k = 0; k < 5; k++) { const yy = h * (0.15 + k * 0.16); ctx.moveTo(-w * 0.3, yy); ctx.quadraticCurveTo(0, yy - h * 0.05 + (k % 2) * h * 0.08, w * 0.3, yy + h * 0.03); }
    ctx.moveTo(0, h * 0.08); ctx.lineTo(0, h * 0.92);
    ctx.stroke();
    ctx.restore();
  }

  function jiangshi(ctx, x, y, f, k, opts = {}) {
    const j = jit(f, k * 7);
    x += j.x; y += j.y;
    shadow(ctx, true);
    // Füße zusammen, starre Beine
    poly(ctx, [[x - 22, y - 70], [x + 22, y - 70], [x + 20, y], [x - 20, y]], INK);
    // Gewand der Qing-Beamten
    poly(ctx, [[x - 34, y - 210], [x + 34, y - 210], [x + 48, y - 62], [x - 48, y - 62]], INK);
    poly(ctx, [[x - 30, y - 150], [x + 30, y - 150], [x + 30, y - 120], [x - 30, y - 120]], RED); // Rangabzeichen
    ctx.save(); shadow(ctx, false);
    ctx.fillStyle = OCHRE; ctx.beginPath(); ctx.arc(x, y - 135, 10, 0, NK.TAU); ctx.fill(); ctx.restore();
    shadow(ctx, true);
    // ausgestreckte Arme, zucken bei Bedarf
    const tw = opts.twitch ? Math.sin(f * 2.3) * 14 : 0;
    poly(ctx, [[x + 10, y - 205 + tw], [x + 118, y - 200 + tw], [x + 122, y - 172 + tw], [x + 10, y - 176]], INK);
    poly(ctx, [[x + 112, y - 202 + tw], [x + 140, y - 196 + tw], [x + 138, y - 176 + tw], [x + 114, y - 172 + tw]], BONE); // Hände
    // Kopf (Drehung bei Bedarf)
    const turn = opts.turn || 0;
    ctx.save(); ctx.translate(x, y - 232); ctx.scale(Math.cos(turn * Math.PI / 2) * 0.6 + 0.4, 1);
    poly(ctx, [[-20, -24], [20, -24], [22, 22], [-22, 22]], '#cfd6b8');
    ctx.restore();
    if (opts.eyes) { ctx.save(); shadow(ctx, false); ctx.fillStyle = RED; ctx.fillRect(x - 12 + turn * 6, y - 238, 7, 4); ctx.fillRect(x + 4 + turn * 6, y - 238, 7, 4); ctx.restore(); }
    // Beamtenhut mit Quaste
    poly(ctx, [[x - 34, y - 254], [x + 34, y - 254], [x + 26, y - 268], [x + 12, y - 284], [x - 12, y - 284], [x - 26, y - 268]], INK);
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x, y - 290, 8, 0, NK.TAU); ctx.fill();
    shadow(ctx, false);
    if (opts.talisman !== false) talismanStrip(ctx, x + 2, y - 256, 26, 66, Math.sin(f * 1.7 + k) * 0.25 + (opts.wind || 0), f);
  }

  function taoist(ctx, x, y, f, a) {
    const j = jit(f, 99); x += j.x; y += j.y;
    shadow(ctx, true);
    const step = Math.sin(f * 1.6) * 10;
    poly(ctx, [[x - 18 + step, y - 60], [x - 4 + step, y - 60], [x - 6 + step, y], [x - 26 + step, y]], INK);
    poly(ctx, [[x + 4 - step, y - 60], [x + 18 - step, y - 60], [x + 24 - step, y], [x + 4 - step, y]], INK);
    poly(ctx, [[x - 36, y - 200], [x + 36, y - 200], [x + 56, y - 50], [x - 56, y - 50]], RED); // Taoistenrobe
    poly(ctx, [[x - 4, y - 200], [x + 4, y - 200], [x + 6, y - 50], [x - 6, y - 50]], INK);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y - 222, 22, 0, NK.TAU); ctx.fill();
    poly(ctx, [[x - 18, y - 248], [x + 18, y - 248], [x + 10, y - 266], [x - 10, y - 266]], INK); // Haarknoten-Krone
    // Arm mit Glocke (a = Armwinkel)
    const ax = x + 18, ay = y - 190, ex = ax + Math.cos(a) * 92, ey = ay + Math.sin(a) * 92;
    ctx.strokeStyle = RED; ctx.lineWidth = 22; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ex, ey); ctx.stroke();
    const bs = Math.sin(f * 2.9) * 0.5;
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(bs);
    poly(ctx, [[-4, 0], [4, 0], [4, 14], [-4, 14]], INK);
    poly(ctx, [[-14, 14], [14, 14], [20, 44], [-20, 44]], OCHRE);
    ctx.restore();
    shadow(ctx, false);
    return { hx: ex, hy: ey };
  }

  function burnMask(ctx, b, seed) {
    if (b <= 0) return;
    // unverbrannte Fläche schrumpft mit gezackter, glühender Kante
    const pts = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * NK.TAU, r = (1 - b) * 1100 * (0.82 + 0.3 * noise(a * 2.3 + seed) + 0.08 * noise(a * 9 + seed));
      pts.push([800 + Math.cos(a) * r, 450 + Math.sin(a) * r * 0.75]);
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(-400, -400, 2400, 1700);
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
    ctx.fillStyle = '#0c0606'; ctx.fill('evenodd');
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
    ctx.strokeStyle = 'rgba(255,140,30,0.95)'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = 'rgba(120,30,0,0.8)'; ctx.lineWidth = 18; ctx.globalCompositeOperation = 'multiply'; ctx.stroke();
    ctx.restore();
  }

  function render(ctx, tReal) {
    const f = Math.floor(tReal * 8), t = f / 8;
    ctx.drawImage(paper, -100, -60, 1800, 1020);
    // Kamera: Schwenk mit der Prozession
    const pan = lerp(-180, 120, ease.inOut(prog(t, 0, 6))) + (t > 8 ? lerp(0, -60, prog(t, 8, 9)) : 0);
    ctx.save(); ctx.translate(-pan, 0);

    // Mond mit Scherenschnitt-Muster
    shadow(ctx, true);
    ctx.fillStyle = BONE; ctx.beginPath(); ctx.arc(1240 + pan * 0.7, 190, 110, 0, NK.TAU); ctx.fill();
    shadow(ctx, false);
    ctx.fillStyle = OCHRE;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * NK.TAU; ctx.beginPath(); ctx.arc(1240 + pan * 0.7 + Math.cos(a) * 70, 190 + Math.sin(a) * 70, 9, 0, NK.TAU); ctx.fill(); }
    // Bergschichten
    shadow(ctx, true);
    poly(ctx, [[-300, 900], ...zig(-300, 2000, 470, 30, 3).map(([x, y]) => [x, y - Math.sin(x * 0.004) * 110]), [2000, 900]], '#6d1c12');
    poly(ctx, [[-300, 900], ...zig(-300, 2000, 600, 16, 9).map(([x, y]) => [x, y - Math.sin(x * 0.007 + 1) * 60]), [2000, 900]], INK);
    shadow(ctx, false);
    // Gräber und kahle Bäume
    for (let i = 0; i < 9; i++) {
      const gx = -120 + i * 230 + hash(i) * 60, gy = 640;
      shadow(ctx, true);
      poly(ctx, [[gx - 24, gy], [gx - 24, gy - 54], [gx - 12, gy - 70], [gx + 12, gy - 70], [gx + 24, gy - 54], [gx + 24, gy]], '#2b1b14');
      shadow(ctx, false);
      ctx.fillStyle = RED; ctx.fillRect(gx - 4, gy - 58, 8, 40);
    }
    ctx.strokeStyle = INK; ctx.lineCap = 'round';
    for (const [tx, s] of [[60, 1], [1500, 1.2]]) {
      ctx.lineWidth = 16 * s; ctx.beginPath(); ctx.moveTo(tx, 640); ctx.lineTo(tx + 10, 380); ctx.stroke();
      for (let k = 0; k < 6; k++) { ctx.lineWidth = (6 - k) * 1.6 * s; ctx.beginPath(); ctx.moveTo(tx + 8, 520 - k * 26); ctx.lineTo(tx + 8 + (k % 2 ? 1 : -1) * (60 + k * 8) * s, 470 - k * 34); ctx.stroke(); }
    }
    // Boden
    shadow(ctx, true); poly(ctx, [[-300, 900], ...zig(-300, 2000, 700, 6, 21), [2000, 900]], '#3a120c'); shadow(ctx, false);

    // Prozession
    const head = lerp(-60, 1080, ease.inOut(prog(t, 0, 6)));
    const hop = (k) => -Math.abs(Math.sin(t * 5.2 + k * 0.6)) * 44;
    const ripped = t > 4.6;
    const stopLast = t > 5.6;
    const lastX = stopLast ? lerp(-60, 1080, ease.inOut(prog(5.6, 0, 6))) - 3 * 165 : head - 3 * 165;
    const armA = t < 8 ? -1.3 + Math.sin(f * 1.4) * 0.25 : lerp(-1.3, 0.2, ease.out(prog(t, 8, 8.6)));
    const T = taoist(ctx, head, 720, f, armA);
    for (let k = 1; k <= 3; k++) {
      const isLast = k === 3;
      const x = isLast ? lastX : head - k * 165;
      const y = 720 + (isLast && stopLast ? 0 : hop(k));
      const awake = isLast && t > 6 && t < 9.4;
      jiangshi(ctx, x, y, f, k, { talisman: !(isLast && ripped && t < 9.1), twitch: awake, eyes: awake, turn: awake ? ease.out(prog(t, 6.4, 7.2)) : 0, wind: t > 4 && t < 5.6 ? -0.9 : 0 });
    }
    // abgerissener Talisman fliegt davon
    if (ripped && t < 8) { const u = t - 4.6; talismanStrip(ctx, lastX + 2 + u * 420, 460 - u * 200 + Math.sin(u * 6) * 30, 26, 66, u * 5, f); }
    // neuer Talisman fliegt drehend vom Taoisten zum Jiangshi
    const fly = prog(t, 8.5, 9.1);
    if (fly > 0 && fly < 1) talismanStrip(ctx, lerp(T.hx, lastX + 2, fly), lerp(T.hy, 464, fly) - Math.sin(fly * Math.PI) * 120, 26, 66, fly * 12, f);
    // Papiergeld im Wind
    for (let i = 0; i < 16; i++) {
      const u = prog(t, 3.8 + hash(i) * 0.6, 6.4 + hash(i) * 0.8);
      if (u <= 0 || u >= 1) continue;
      const x = lerp(-100, 1900, u) + Math.sin(u * 9 + i) * 60, y = 200 + hash(i + 5) * 420 + Math.sin(u * 7 + i) * 50;
      ctx.save(); ctx.translate(x, y); ctx.rotate(u * 14 + i); ctx.scale(1, Math.cos(u * 11 + i));
      shadow(ctx, true); ctx.fillStyle = BONE; ctx.beginPath(); ctx.arc(0, 0, 18, 0, NK.TAU); ctx.fill(); shadow(ctx, false);
      ctx.fillStyle = OCHRE; ctx.fillRect(-6, -6, 12, 12);
      ctx.restore();
    }
    // Zündung am Jiangshi
    const ign = prog(t, 9.1, 9.7);
    if (ign > 0 && t < 10.2) {
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * NK.TAU, r = 30 + ign * 110 * (0.6 + hash(i) * 0.6);
        poly(ctx, [[lastX + Math.cos(a) * 20, 430 + Math.sin(a) * 20], [lastX + Math.cos(a + 0.12) * r, 430 + Math.sin(a + 0.12) * r], [lastX + Math.cos(a - 0.12) * r, 430 + Math.sin(a - 0.12) * r]], i % 2 ? RED : '#e86a1c');
      }
    }
    ctx.restore();

    // Schluss: großer Talisman schreibt sich, dann brennt das Papier weg
    const big = ease.outBack(prog(t, 9.8, 10.3));
    if (big > 0) {
      ctx.save(); ctx.translate(800, 450); ctx.scale(big, big); ctx.rotate(-0.03);
      shadow(ctx, true); ctx.fillStyle = OCHRE; ctx.fillRect(-150, -380, 300, 760); shadow(ctx, false);
      ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.strokeRect(-130, -360, 260, 720);
      const w = prog(t, 10.2, 11.2);
      ctx.beginPath(); ctx.rect(-150, -380, 300, 760 * w); ctx.clip();
      ctx.drawImage(glyphCanvas, -130, -340, 260, 680);
      ctx.restore();
    }
    burnMask(ctx, ease.in(prog(t, 11.1, 12)), 4);
  }

  NK.register({
    id: 'talisman', cn: '符纸', name: 'Talisman', fps: '8 B/s · Stop-Motion',
    text: 'Leichentreiber im Scherenschnitt. Der Wind reißt einem Toten den Talisman ab – und er dreht den Kopf.',
    bg: '#d6a843', L: 12,
    init() {
      paper = NK.texture(900, 510, (c, w, h) => NK.grain(c, w, h, '#d6a843', 26, 700, 'rgba(120,60,10,0.12)'));
      glyphCanvas = NK.texture(260, 680, (c) => {
        c.fillStyle = RED; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = '700 150px "Songti SC","STSong","Noto Serif SC",serif';
        c.fillText('敕', 130, 120); c.fillText('令', 130, 300);
        c.font = '700 70px "Songti SC","STSong","Noto Serif SC",serif';
        ['九', '剑', '镇'].forEach((g, i) => c.fillText(g, 130, 440 + i * 80));
      });
    },
    reset() {}, render,
  });
})();
