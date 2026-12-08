/* NEUN KLINGEN – Animations-Kern
   Virtuelle Bühne 1600×900, alle Szenen zeitbasiert (t in Sekunden).
   Enthält: Mathe, Rauschen, Figuren-Rig mit Posen, Seil-Physik, Pinsel. */
(() => {
  const NK = (window.NK = {});
  NK.W = 1600;
  NK.H = 900;
  const TAU = Math.PI * 2;
  NK.TAU = TAU;

  NK.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  NK.lerp = (a, b, t) => a + (b - a) * t;
  NK.prog = (t, a, b) => NK.clamp((t - a) / (b - a), 0, 1);
  NK.ease = {
    inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
    out: (t) => 1 - Math.pow(1 - t, 3),
    in: (t) => t * t * t,
    outBack: (t) => {
      const c = 1.70158;
      return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
    },
    expoOut: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  };
  NK.hash = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  NK.noise = (x) => {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return NK.lerp(NK.hash(i), NK.hash(i + 1), u) * 2 - 1;
  };
  NK.fbm = (x, o = 4) => {
    let v = 0, a = 0.5, f = 1;
    for (let i = 0; i < o; i++) { v += a * NK.noise(x * f + i * 17.3); f *= 2; a *= 0.5; }
    return v;
  };
  /* Zeit auf Zeichentrick-Raster legen: fps 12 = "on twos", 8 = "on threes" */
  NK.hold = (t, fps) => Math.floor(t * fps) / fps;

  /* ---------- Figuren-Rig ----------
     Winkel: 0 = Glied hängt nach unten, + = nach vorn (Blickrichtung).
     Knie negativ = Unterschenkel nach hinten. lean = Oberkörperneigung nach vorn. */
  NK.BASE = {
    x: 800, y: 600, dir: 1, s: 1, lean: 0, head: 0,
    shL: -0.15, elL: 0.35, shR: 0.15, elR: 0.35,
    hipL: -0.08, knL: -0.05, hipR: 0.08, knR: -0.05, sw: 0.5,
  };
  NK.LEN = { torso: 62, neck: 9, head: 15, ua: 31, la: 29, th: 40, sh: 40, sword: 92 };
  NK.pose = (o) => Object.assign({}, NK.BASE, o);
  NK.mix = (a, b, t) => {
    const r = {};
    for (const k in a) r[k] = typeof a[k] === 'number' && typeof b[k] === 'number' ? NK.lerp(a[k], b[k], t) : (t < 0.5 ? a[k] : b[k]);
    for (const k in b) if (!(k in r)) r[k] = b[k];
    return r;
  };
  /* Posen-Keyframes: [[zeit, pose, easing?], …] */
  NK.keys = (t, list) => {
    if (t <= list[0][0]) return list[0][1];
    for (let i = 0; i < list.length - 1; i++) {
      const [t0, p0] = list[i], [t1, p1, e] = list[i + 1];
      if (t <= t1) return NK.mix(p0, p1, (e || NK.ease.inOut)(NK.prog(t, t0, t1)));
    }
    return list[list.length - 1][1];
  };
  NK.walk = (ph, amp = 1) => ({
    hipR: 0.42 * Math.sin(ph) * amp,
    hipL: -0.42 * Math.sin(ph) * amp,
    knR: (-0.1 - 0.75 * Math.max(0, Math.sin(ph + 1.9))) * amp,
    knL: (-0.1 - 0.75 * Math.max(0, Math.sin(ph + 1.9 + Math.PI))) * amp,
    shR: -0.32 * Math.sin(ph) * amp + 0.1,
    shL: 0.32 * Math.sin(ph) * amp - 0.1,
    bob: -4 * Math.abs(Math.cos(ph)) * amp,
  });
  NK.solve = (p) => {
    const L = NK.LEN, s = p.s, d = p.dir;
    const seg = (o, a, l) => ({ x: o.x + Math.sin(a) * l * s * d, y: o.y + Math.cos(a) * l * s });
    const J = { p };
    J.hip = { x: p.x, y: p.y };
    J.chest = seg(J.hip, Math.PI - p.lean, L.torso);
    J.neck = seg(J.chest, Math.PI - p.lean - p.head, L.neck);
    J.head = seg(J.neck, Math.PI - p.lean - p.head, L.head);
    J.elL = seg(J.chest, p.shL, L.ua); J.haL = seg(J.elL, p.shL + p.elL, L.la);
    J.elR = seg(J.chest, p.shR, L.ua); J.haR = seg(J.elR, p.shR + p.elR, L.la);
    J.knL = seg(J.hip, p.hipL, L.th); J.ftL = seg(J.knL, p.hipL + p.knL, L.sh);
    J.knR = seg(J.hip, p.hipR, L.th); J.ftR = seg(J.knR, p.hipR + p.knR, L.sh);
    J.tip = seg(J.haR, p.sw, L.sword);
    J.s = s; J.d = d;
    return J;
  };

  /* ---------- Seil (Verlet) für Schärpen, Ärmel, Haare, Schwänze ---------- */
  NK.Rope = class {
    constructor(n, len, damp = 0.96) { this.n = n; this.len = len; this.damp = damp; this.p = []; this.o = []; }
    reset(x, y, ang = Math.PI / 2) {
      this.p = []; this.o = [];
      for (let i = 0; i < this.n; i++) {
        const q = { x: x + Math.cos(ang) * this.len * i, y: y + Math.sin(ang) * this.len * i };
        this.p.push(q); this.o.push({ ...q });
      }
      this.ready = true;
    }
    step(ax, ay, dt, gx = 0, gy = 900) {
      if (!this.ready) this.reset(ax, ay);
      const sub = Math.max(1, Math.ceil(dt / (1 / 120))), h = Math.min(dt, 0.1) / sub;
      for (let k = 0; k < sub; k++) {
        this.p[0].x = ax; this.p[0].y = ay;
        for (let i = 1; i < this.n; i++) {
          const q = this.p[i], o = this.o[i];
          const vx = (q.x - o.x) * this.damp, vy = (q.y - o.y) * this.damp;
          o.x = q.x; o.y = q.y;
          q.x += vx + gx * h * h; q.y += vy + gy * h * h;
        }
        for (let it = 0; it < 4; it++) {
          for (let i = 1; i < this.n; i++) {
            const a = this.p[i - 1], b = this.p[i];
            const dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy) || 1e-4;
            const df = (dd - this.len) / dd;
            if (i === 1) { b.x -= dx * df; b.y -= dy * df; }
            else { a.x += dx * df * 0.5; a.y += dy * df * 0.5; b.x -= dx * df * 0.5; b.y -= dy * df * 0.5; }
          }
          this.p[0].x = ax; this.p[0].y = ay;
        }
      }
    }
  };

  /* ---------- Zeichnen ---------- */
  NK.path = (ctx, pts, close) => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    const l = pts[pts.length - 1];
    ctx.lineTo(l.x, l.y);
    if (close) ctx.closePath();
  };
  /* Band entlang einer Punktliste mit Breitenfunktion w(i/n) – Basis für Pinsel, Ärmel, Schwänze */
  NK.ribbon = (ctx, pts, w, jitter = 0, seed = 0) => {
    const L = [], R = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let nx = -(b.y - a.y), ny = b.x - a.x;
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const ww = w(i / (n - 1)) * (1 + (jitter ? NK.noise(i * 0.9 + seed) * jitter : 0));
      L.push({ x: pts[i].x + nx * ww, y: pts[i].y + ny * ww });
      R.push({ x: pts[i].x - nx * ww, y: pts[i].y - ny * ww });
    }
    NK.path(ctx, L.concat(R.reverse()), true);
  };
  /* Pinselstrich: mehrere überlagerte Bänder mit trockenen Borsten */
  NK.brush = (ctx, pts, width, color, seed = 0, dry = 0.35) => {
    ctx.fillStyle = color;
    NK.ribbon(ctx, pts, (u) => width * Math.sin(Math.PI * NK.clamp(u * 0.92 + 0.06, 0, 1)) ** 0.6, 0.35, seed);
    ctx.fill();
    ctx.strokeStyle = color;
    for (let k = 0; k < 7; k++) {
      const off = (NK.hash(seed + k) - 0.5) * width * 1.8;
      ctx.globalAlpha = dry * NK.hash(seed * 3 + k);
      ctx.lineWidth = 1 + NK.hash(k + seed * 7) * 2.5;
      const q = pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        let nx = -(b.y - a.y), ny = b.x - a.x; const l = Math.hypot(nx, ny) || 1;
        return { x: p.x + (nx / l) * off, y: p.y + (ny / l) * off };
      });
      const cut = Math.floor(q.length * (0.55 + 0.45 * NK.hash(seed + k * 13)));
      NK.path(ctx, q.slice(0, Math.max(2, cut)));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
  /* Linien-Boil: Punkte je gehaltenem Bild minimal verwackeln (Handzeichnungs-Gefühl) */
  NK.boil = (pts, frame, amt = 1.2) =>
    pts.map((p, i) => ({ x: p.x + (NK.hash(frame * 31 + i * 7) - 0.5) * amt * 2, y: p.y + (NK.hash(frame * 17 + i * 13) - 0.5) * amt * 2 }));

  /* Kamera: zoom auf Punkt (cx,cy), mit Wackeln */
  NK.camera = (ctx, cx, cy, z, shake = 0, t = 0) => {
    const sx = shake ? NK.noise(t * 40) * shake : 0, sy = shake ? NK.noise(t * 40 + 99) * shake : 0;
    ctx.translate(NK.W / 2 + sx, NK.H / 2 + sy);
    ctx.scale(z, z);
    ctx.translate(-cx, -cy);
  };

  /* Papier-/Stofftextur einmal vorrechnen */
  NK.texture = (w, h, fn) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    fn(c.getContext('2d'), w, h);
    return c;
  };
  NK.grain = (ctx, w, h, base, amount, fibres = 0, fibreColor = 'rgba(0,0,0,0.05)') => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    const img = ctx.getImageData(0, 0, w, h), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (Math.random() - 0.5) * amount;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
    ctx.strokeStyle = fibreColor;
    for (let i = 0; i < fibres; i++) {
      const x = Math.random() * w, y = Math.random() * h, a = Math.random() * TAU, l = 8 + Math.random() * 40;
      ctx.lineWidth = Math.random() * 1.2;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a + 0.4) * l * 0.5, y + Math.sin(a + 0.4) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
      ctx.stroke();
    }
  };

  NK.scenes = [];
  NK.register = (s) => NK.scenes.push(s);
})();
