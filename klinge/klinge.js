/* NEUN KLINGEN · 九剑 — dunkle Kungfupunk-Graphic-Novel, komplett im Code (Canvas 2D, keine Bilddateien).
   Look: Phantom-Blade-Genre (dunkles Wuxia + Messing/Dampf + okkulter Horror), entsättigt Schwarz/Grau, Rot als einziger Akzent.
   1  0.0–4.0  Dächer im Regen: Mond, Lichtstrahlen durch Nebel, Dampfschlote, Zahnrad-Turm, Laternen, Blitz, Shen Ye auf dem First
   2  4.0–7.6  Profil Shen Ye: harte Schatten, Hutschatten, rotes Auge glüht auf, Messing-Arm zischt Dampf, Funken, Klinge gleitet aus der Scheide
   3  7.6–10.2 Tusche-Modus: Sprung, Pinsel-Schwerthieb, Funkenregen, Blut (einziges Rot), Geist wird zerteilt, Zeitlupe
   4 10.2–12.0 Titel 九剑 auf Blutstrich */
(() => {
  const W = 1920, H = 1080, LEN = 12;
  const cv = document.getElementById('c'), ctx = cv.getContext('2d');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const prog = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const sm = (t) => t * t * (3 - 2 * t);
  const eo = (t) => 1 - Math.pow(1 - t, 3);
  const h1 = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const C = { ink: '#0a0a0b', d1: '#141416', d2: '#222226', d3: '#34343a', mid: '#5a5853', lt: '#a8a296', pale: '#ddd7ca', paper: '#e6dfd0', red: '#9e1219', redL: '#d8282c', brass: '#6e5a38', brassL: '#c2a066', steel: '#cfd6dc' };

  /* ---------- vorberechnete Texturen ---------- */
  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  const hatch = (() => { const c = mk(24, 24), g = c.getContext('2d'); g.strokeStyle = '#000'; g.lineWidth = 2; for (let i = -24; i < 48; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 24, 24); g.stroke(); } return ctx.createPattern(c, 'repeat'); })();
  const grains = [0, 1, 2, 3].map((k) => { const c = mk(480, 270), g = c.getContext('2d'), d = g.createImageData(480, 270); for (let i = 0; i < d.data.length; i += 4) { const v = h1(i * 0.37 + k * 999) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; });
  const fiber = (() => { const c = mk(960, 540), g = c.getContext('2d'); g.fillStyle = C.paper; g.fillRect(0, 0, 960, 540); for (let i = 0; i < 2600; i++) { g.strokeStyle = `rgba(90,80,60,${0.03 + h1(i) * 0.06})`; g.lineWidth = 0.6; const x = h1(i + 1) * 960, y = h1(i + 2) * 540, a = h1(i + 3) * 6.28, l = 6 + h1(i + 4) * 22; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } const r = g.createRadialGradient(480, 270, 120, 480, 270, 620); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(70,55,35,.28)'); g.fillStyle = r; g.fillRect(0, 0, 960, 540); return c; })();

  /* ---------- Grundwerkzeuge ---------- */
  function poly(pts, close = true) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); if (close) ctx.closePath(); }
  function glow(x, y, r, col, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
  function band(pts, w0, w1) { // spitz zulaufendes Band (Haar, Mantelschoß, Schal)
    const L = [], R = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const w = lerp(w0, w1, i / (pts.length - 1)) / 2;
      L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
    }
    poly(L.concat(R.reverse()));
  }
  function wave(x, y, len, ang, amp, t, ph, n = 9) { const p = []; for (let i = 0; i < n; i++) { const u = i / (n - 1); p.push([x + Math.cos(ang) * len * u + Math.sin(t * 6 + ph + u * 5) * amp * u * -Math.sin(ang), y + Math.sin(ang) * len * u + Math.sin(t * 6 + ph + u * 5) * amp * u * Math.cos(ang)]); } return p; }
  function brush(pts, width, col, sd, dry = 0.35, reveal = 1) { // Pinselstrich mit Borsten und trockenem Ende
    const nb = Math.max(6, Math.round(width / 2.2)), n = pts.length, last = Math.max(1, Math.floor((n - 1) * reveal));
    { const L = [], R = []; // fester Kern, Borsten nur am Rand
      for (let i = 0; i <= last; i++) { const u = i / (n - 1), a = pts[Math.max(0, i - 1)], c = pts[Math.min(n - 1, i + 1)]; let nx = -(c[1] - a[1]), ny = c[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; const w = width * 0.36 * Math.pow(Math.sin(Math.PI * clamp(u * 0.92 + 0.06, 0, 1)), 0.6) * (u > 1 - dry ? 1 - (u - (1 - dry)) / dry * 0.85 : 1); L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]); }
      ctx.fillStyle = col; poly(L.concat(R.reverse())); ctx.fill(); }
    ctx.strokeStyle = col; ctx.lineCap = 'round';
    for (let b = 0; b < nb; b++) {
      const off = (h1(sd + b * 7.1) - 0.5) * width, lw = width / nb * (1.6 + h1(sd + b) * 1.6), gapS = h1(sd + b * 3.3);
      ctx.lineWidth = lw; ctx.globalAlpha = 0.55 + h1(sd + b * 1.9) * 0.45; ctx.beginPath(); let pen = false;
      for (let i = 0; i <= last; i++) {
        const u = i / (n - 1), a = pts[Math.max(0, i - 1)], c = pts[Math.min(n - 1, i + 1)];
        let nx = -(c[1] - a[1]), ny = c[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
        const taper = Math.pow(Math.sin(Math.PI * clamp(u * 0.92 + 0.06, 0, 1)), 0.45), x = pts[i][0] + nx * off * taper, y = pts[i][1] + ny * off * taper;
        const dryHere = u > 1 - dry && h1(sd + b * 13 + i * 0.7) < (u - (1 - dry)) / dry * 1.1 + gapS * 0.2;
        if (dryHere || Math.abs(off) > width * 0.5 * taper + 1) { pen = false; continue; }
        if (!pen) { ctx.moveTo(x, y); pen = true; } else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function rain(t, n, len, a, sp, sd, col = '220,215,205', wd = 1.3, slope = 0.22) {
    ctx.strokeStyle = `rgba(${col},${a})`; ctx.lineWidth = wd; ctx.beginPath();
    for (let i = 0; i < n; i++) { const x = (h1(sd + i) * (W + 400) - 200 + t * sp * slope) % (W + 400) - 100, y = (h1(sd + i * 2.3) * (H + 300) + t * sp) % (H + 300) - 150; ctx.moveTo(x, y); ctx.lineTo(x - len * slope, y - len); }
    ctx.stroke();
  }
  function fog(y, hgt, a, t, sp, sd, col = '200,198,190') { // weiche Nebelbank aus vielen Radialflecken
    for (let i = 0; i < 14; i++) { const x = ((h1(sd + i) * (W + 800) + t * sp * (0.6 + h1(sd + i * 3) * 0.8)) % (W + 800)) - 400, yy = y + (h1(sd + i * 5) - 0.5) * hgt, r = 180 + h1(sd + i * 7) * 260; glow(x, yy, r, `rgba(${col},A)`, a * (0.5 + h1(sd + i * 9) * 0.5)); }
  }
  function shafts(x, y, ang, spread, len, a, t, n = 7, col = '225,220,205') { // Lichtstrahlen durch Nebel
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < n; i++) {
      const aa = ang + (i / (n - 1) - 0.5) * spread, w = 0.025 + h1(i * 3.7) * 0.05, fl = 0.55 + 0.45 * Math.sin(t * 0.9 + i * 1.7);
      const g = ctx.createLinearGradient(x, y, x + Math.cos(aa) * len, y + Math.sin(aa) * len);
      g.addColorStop(0, `rgba(${col},${a * fl})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(aa - w) * len, y + Math.sin(aa - w) * len); ctx.lineTo(x + Math.cos(aa + w) * len, y + Math.sin(aa + w) * len); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  function steam(x, y, t, s, a, sd, drift = 40) { // aufsteigender Dampf
    for (let i = 0; i < 10; i++) { const k = (t * 0.35 + h1(sd + i)) % 1, yy = y - k * 260 * s, xx = x + Math.sin(k * 5 + i) * 18 * s + k * drift * s, r = (30 + k * 110) * s; glow(xx, yy, r, 'rgba(210,208,200,A)', a * Math.sin(k * Math.PI)); }
  }
  function sparks(t, x, y, n, sd, speed, life, a = 1, grav = 900, spreadA = Math.PI * 2, baseA = 0, emit = 1.2) { // Funken mit Nachleuchten
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const born = h1(sd + i) * emit, age = t - born; if (age < 0 || age > life) continue;
      const an = baseA + (h1(sd + i * 2.1) - 0.5) * spreadA, v = speed * (0.4 + h1(sd + i * 3.3) * 0.9);
      const px = x + Math.cos(an) * v * age, py = y + Math.sin(an) * v * age + 0.5 * grav * age * age;
      const vx = Math.cos(an) * v, vy = Math.sin(an) * v + grav * age, f = 1 - age / life;
      ctx.strokeStyle = `rgba(255,${170 + f * 70 | 0},${90 + f * 80 | 0},${a * f})`; ctx.lineWidth = 1.5 + f * 2;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - vx * 0.03, py - vy * 0.03); ctx.stroke();
    }
    ctx.restore();
  }
  function embers(t, n, sd, a) { // schwebende Glut
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const x = (h1(sd + i) * W + Math.sin(t * 0.8 + i) * 50 + t * 25) % W, y = H - ((h1(sd + i * 2) * H + t * (40 + h1(i) * 60)) % (H + 100)), f = 0.5 + 0.5 * Math.sin(t * 5 + i * 3); glow(x, y, 7 + h1(i * 5) * 7, 'rgba(255,140,60,A)', a * f); }
    ctx.restore();
  }
  function lantern(x, y, s, t, i, a = 1) {
    const sw = Math.sin(t * 1.6 + i * 1.3) * 0.08;
    ctx.save(); ctx.translate(x, y); ctx.rotate(sw);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(0, -40 * s); ctx.lineTo(0, 0); ctx.stroke();
    glow(0, 22 * s, 90 * s, 'rgba(210,40,30,A)', 0.45 * a);
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.ellipse(0, 22 * s, 14 * s, 20 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,170,120,.55)'; ctx.beginPath(); ctx.ellipse(-3 * s, 20 * s, 5 * s, 13 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C.ink; ctx.fillRect(-9 * s, 0, 18 * s, 4 * s); ctx.fillRect(-9 * s, 41 * s, 18 * s, 4 * s);
    ctx.restore();
  }
  function roofLine(x, y, w, h, col) { // Dachsilhouette mit hochgezogenen Traufen
    ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(x - w * 0.55, y + h * 0.1); ctx.quadraticCurveTo(x - w * 0.42, y + h * 0.32, x - w * 0.3, y + h * 0.3);
    ctx.lineTo(x - w * 0.12, y); ctx.lineTo(x + w * 0.12, y); ctx.lineTo(x + w * 0.3, y + h * 0.3);
    ctx.quadraticCurveTo(x + w * 0.42, y + h * 0.32, x + w * 0.55, y + h * 0.1); ctx.lineTo(x + w * 0.4, y + h * 0.45);
    ctx.lineTo(x + w * 0.4, H + 50); ctx.lineTo(x - w * 0.4, H + 50); ctx.lineTo(x - w * 0.4, y + h * 0.45); ctx.closePath(); ctx.fill();
  }
  function gear(x, y, r, teeth, rot, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) { const a = i / (teeth * 2) * Math.PI * 2, rr = i % 2 ? r : r * 1.14; ctx.lineTo(Math.cos(a - 0.08) * rr, Math.sin(a - 0.08) * rr); ctx.lineTo(Math.cos(a + 0.08) * rr, Math.sin(a + 0.08) * rr); }
    ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.18, 0, 7); ctx.fill(); }
    ctx.restore();
  }

  /* ---------- Szene 1: Dächer im Regen ---------- */
  function figureWide(x, y, s, t) { // Shen Ye auf dem Dachfirst, Silhouette mit Mond-Kantenlicht
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = C.red; band(wave(-8, -250, 420, -0.12, 38, t, 0, 12), 22, 4); ctx.fill(); // Schal im Wind
    ctx.fillStyle = C.ink;
    for (let k = 0; k < 4; k++) { band(wave(-30 + k * 18, -120, 210 + k * 30, 0.35 - k * 0.05, 22, t * 1.2, k * 1.4, 10), 34, 6); ctx.fill(); } // Mantelschöße
    poly([[-46, -250], [42, -250], [58, -110], [30, 0], [10, 0], [0, -95], [-12, 0], [-34, 0], [-62, -110]]); ctx.fill(); // Körper
    poly([[-150, -295], [0, -372], [150, -298], [0, -280]]); ctx.fill(); // Hut
    ctx.fillRect(-20, -290, 40, 44);
    ctx.save(); ctx.translate(30, -230); ctx.rotate(-1.05); ctx.fillRect(-8, -4, 290, 9); ctx.fillStyle = C.brassL; ctx.fillRect(-14, -9, 6, 19); ctx.restore(); // Schwert auf dem Rücken
    ctx.strokeStyle = 'rgba(225,220,205,.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-150, -295); ctx.lineTo(0, -372); ctx.moveTo(-46, -250); ctx.lineTo(-62, -110); ctx.lineTo(-34, 0); ctx.stroke(); // Mondkante
    ctx.fillStyle = C.brassL; ctx.globalAlpha = 0.85; ctx.fillRect(-60, -170, 14, 5); ctx.fillRect(-58, -150, 10, 4); ctx.globalAlpha = 1; // Messing-Arm Glanz
    ctx.restore();
  }
  function scene1(t, flash) {
    const z = lerp(1, 1.14, sm(t / 4)), fx = 960, fy = 760;
    ctx.save(); ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy);
    const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#3a3a3e'); sky.addColorStop(0.55, '#77746d'); sky.addColorStop(1, '#4c4a46');
    ctx.fillStyle = flash > 0 ? `rgb(${lerp(80, 235, flash)},${lerp(80, 232, flash)},${lerp(80, 225, flash)})` : sky; ctx.fillRect(-200, -200, W + 400, H + 400);
    if (!flash) ctx.fillStyle = sky;
    glow(1340, 300, 520, 'rgba(235,230,215,A)', 0.35); ctx.fillStyle = '#eee8da'; ctx.beginPath(); ctx.arc(1340, 300, 108, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(120,118,112,.35)'; ctx.beginPath(); ctx.arc(1310, 280, 26, 0, 7); ctx.arc(1375, 330, 16, 0, 7); ctx.fill();
    fog(140, 160, 0.5, t, 25, 41, '40,40,44'); fog(260, 120, 0.35, t, 40, 43, '30,30,34');
    shafts(1340, 300, 2.1, 0.9, 1300, 0.16, t, 8);
    fog(560, 120, 0.25, t, 30, 3);
    const far = flash ? '#1c1c1e' : '#5c5a55';
    for (let i = 0; i < 9; i++) roofLine(i * 250 - 40, 520 + h1(i) * 60, 220, 90, far);
    gear(1580, 470, 90, 14, t * 0.6, far); ctx.fillStyle = far; ctx.fillRect(1560, 470, 40, 300);
    steam(420, 560, t, 1.3, 0.35, 11); steam(1180, 590, t + 2, 1.1, 0.3, 17);
    fog(680, 100, 0.3, t, 45, 9);
    const mid = flash ? C.ink : '#2a2a2c';
    for (let i = 0; i < 6; i++) roofLine(i * 380 + 80, 650 + h1(i + 9) * 50, 330, 110, mid);
    ctx.fillStyle = mid; ctx.fillRect(250, 520, 26, 220); ctx.fillRect(1430, 540, 30, 200); // Schlote
    steam(263, 520, t, 1.5, 0.45, 23, 60); steam(1445, 540, t + 1, 1.4, 0.4, 31, 60);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-50, 600); ctx.quadraticCurveTo(500, 690, 1100, 610); ctx.moveTo(900, 640); ctx.quadraticCurveTo(1400, 720, 2000, 620); ctx.stroke();
    [[160, 640], [380, 668], [620, 674], [840, 655], [1180, 668], [1500, 690], [1760, 660]].forEach((p, i) => lantern(p[0], p[1], 1.1, t, i));
    fog(800, 90, 0.28, t, 60, 13);
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(-200, 820); ctx.lineTo(500, 772); ctx.lineTo(1400, 772); ctx.quadraticCurveTo(1750, 790, 2100, 700); ctx.lineTo(2100, H + 200); ctx.lineTo(-200, H + 200); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(170,165,155,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-200, 820); ctx.lineTo(500, 772); ctx.lineTo(1400, 772); ctx.quadraticCurveTo(1750, 790, 2100, 700); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,60,64,.8)'; ctx.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = i * 90 - 150; ctx.beginPath(); ctx.moveTo(x, 790); ctx.lineTo(x - 60, H + 50); ctx.stroke(); } // Ziegelreihen
    for (let i = 0; i < 7; i++) { const x = 160 + i * 270 + Math.sin(t + i) * 6; const g = ctx.createLinearGradient(0, 790, 0, 1040); g.addColorStop(0, 'rgba(200,40,32,.16)'); g.addColorStop(1, 'rgba(200,40,32,0)'); ctx.fillStyle = g; ctx.fillRect(x - 6 + Math.sin(t * 3 + i) * 4, 790, 12, 200); } // Spiegelung auf nassen Ziegeln
    ctx.fillStyle = 'rgba(220,215,205,.5)'; for (let i = 0; i < 40; i++) { const x = h1(i + 600) * W, y = 800 + h1(i + 601) * 260, f = (Math.sin(t * 8 + i * 2) + 1) / 2; if (f > 0.7) ctx.fillRect(x, y, 14, 2); } // Regentreffer
    figureWide(960, 776, 1.3, t);
    sparks(t % 2, 885, 560, 30, Math.floor(t / 2) * 50, 260, 0.9, 0.8, 500, 1.2, -1.9, 2); // Funken vom Messing-Arm im Wind
    ctx.restore();
    rain(t, 260, 70, 0.28, 1500, 1); rain(t, 90, 150, 0.45, 2300, 2, '235,230,220', 2);
    embers(t, 26, 5, 0.6);
  }

  /* ---------- Szene 2: Profil Shen Ye ---------- */
  const HEAD = [[-140, -262], [-158, -200], [-178, -128], [-164, -98], [-172, -78], [-220, -18], [-188, -2], [-181, 14], [-188, 30], [-175, 42], [-184, 54], [-171, 74], [-182, 104], [-160, 140], [-60, 152], [30, 96], [62, -20], [92, -160], [0, -285]];
  const LIT = [[-140, -262], [-158, -200], [-178, -128], [-164, -98], [-172, -78], [-220, -18], [-188, -2], [-181, 14], [-188, 30], [-175, 42], [-184, 54], [-171, 74], [-182, 104], [-160, 140], [-128, 128], [-112, 70], [-128, 20], [-96, -24], [-128, -58], [-112, -112], [-104, -200], [-92, -262]];
  function scene2(t, u) { // u = 0..3.6
    const z = lerp(1.0, 1.1, sm(u / 3.6));
    ctx.save(); ctx.translate(960, 600); ctx.scale(z, z); ctx.translate(-960, -600);
    const bg = ctx.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#26262a'); bg.addColorStop(1, '#0b0b0c'); ctx.fillStyle = bg; ctx.fillRect(-100, -100, W + 200, H + 200);
    for (let i = 0; i < 9; i++) glow(200 + h1(i + 40) * 1500 - u * 20, 150 + h1(i + 41) * 700, 60 + h1(i + 42) * 90, 'rgba(200,40,32,A)', 0.35); // unscharfe Laternen
    shafts(300, -60, 1.1, 0.5, 1400, 0.13, t, 6);
    fog(820, 260, 0.18, t, 40, 21);
    rain(t, 160, 90, 0.18, 1300, 4, '200,196,188', 1.1);
    const lift = sm(prog(u, 1.9, 2.7)), breathe = Math.sin(u * 2.2) * 4;
    // Körper (dreht nicht mit dem Kopf)
    ctx.save(); ctx.translate(1080, 560 + breathe);
    ctx.fillStyle = C.red; band(wave(-60, 250, 760, -0.08, 46, t, 2, 12), 70, 10); ctx.fill(); // Schal hinter der Schulter
    ctx.fillStyle = C.d1; poly([[-230, 330], [420, 300], [520, 700], [-300, 700]]); ctx.fill();
    ctx.fillStyle = hatch; ctx.globalAlpha = 0.25; poly([[-230, 330], [420, 300], [520, 700], [-300, 700]]); ctx.fill(); ctx.globalAlpha = 1;
    const plate = ctx.createLinearGradient(80, 300, 380, 430); plate.addColorStop(0, C.brassL); plate.addColorStop(0.35, C.brass); plate.addColorStop(1, '#2a2318');
    ctx.fillStyle = plate; poly([[60, 300], [330, 322], [392, 420], [92, 426]]); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = C.ink; poly([[70, 360], [360, 372], [372, 386], [78, 376]]); ctx.fill();
    ctx.fillStyle = C.brassL; [[100, 318], [300, 336], [120, 408], [350, 408]].forEach((p) => { ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.fill(); });
    ctx.strokeStyle = 'rgba(216,40,44,.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(330, 322); ctx.lineTo(392, 420); ctx.stroke(); // rotes Kantenlicht
    ctx.fillStyle = C.d2; poly([[-150, 240], [-162, 336], [120, 336], [86, 230]]); ctx.fill(); // Stehkragen
    ctx.strokeStyle = C.lt; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-150, 240); ctx.lineTo(86, 230); ctx.stroke();
    ctx.restore();
    // Kopf
    ctx.save(); ctx.translate(1080, 560 + breathe); ctx.rotate(lerp(0.12, -0.04, lift));
    ctx.fillStyle = C.ink; for (let k = 0; k < 7; k++) { band(wave(30 + k * 8, -170 + k * 30, 380 + k * 40, 0.25 + k * 0.05, 26, t, k * 0.9, 10), 46, 4); ctx.fill(); } // Haar im Wind
    ctx.strokeStyle = 'rgba(150,146,138,.5)'; ctx.lineWidth = 2; for (let k = 0; k < 5; k++) { poly(wave(40 + k * 10, -150 + k * 34, 330 + k * 30, 0.28 + k * 0.05, 26, t, k * 0.9 + 0.2, 10), false); ctx.stroke(); }
    ctx.fillStyle = C.d1; poly([[-120, 120], [-130, 260], [70, 260], [40, 90]]); ctx.fill(); // Hals
    ctx.fillStyle = C.d1; poly(HEAD); ctx.fill();
    ctx.save(); poly(HEAD); ctx.clip();
    ctx.fillStyle = hatch; ctx.globalAlpha = 0.22; ctx.fillRect(-300, -300, 500, 500); ctx.globalAlpha = 1;
    const lit = ctx.createLinearGradient(-220, 0, -90, 0); lit.addColorStop(0, '#c9c2b4'); lit.addColorStop(1, '#8c867b');
    ctx.fillStyle = lit; poly(LIT); ctx.fill();
    ctx.fillStyle = C.d2; poly([[-220, -18], [-188, -2], [-160, -6], [-150, -30]]); ctx.fill(); // Nasenschatten
    ctx.fillStyle = C.d2; poly([[-175, 42], [-150, 46], [-158, 56]]); ctx.fill();
    ctx.strokeStyle = C.red; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-150, 60); ctx.lineTo(-118, 96); ctx.stroke(); // Narbe
    // Auge
    const open = sm(prog(u, 0.9, 1.25)) * (1 - (u > 2.95 && u < 3.1 ? 1 : 0));
    ctx.fillStyle = C.ink; poly([[-166, -90], [-128, -96 - 2 * open], [-122, -88], [-134, -84 + 2 * open]]); ctx.fill();
    if (open > 0.05) { glow(-150, -89, 40, 'rgba(230,40,40,A)', 0.8 * open); ctx.fillStyle = C.redL; ctx.beginPath(); ctx.arc(-148, -89, 4.5 * open, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(-146, -92, 2, 2); }
    ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-176, -114); ctx.lineTo(-112, -126); ctx.stroke(); // Braue
    const shY = lerp(-48, -150, lift); // Hutschatten wandert hoch
    ctx.fillStyle = 'rgba(10,10,11,.93)'; ctx.beginPath(); ctx.moveTo(-300, -320); ctx.lineTo(200, -320); ctx.lineTo(200, shY - 30);
    for (let x = 200; x >= -300; x -= 25) ctx.lineTo(x, shY + (x < -100 ? (x + 100) * -0.15 : 0) + (h1(x) - 0.5) * 8); ctx.closePath(); ctx.fill();
    if (open > 0.05) { glow(-150, -89, 70, 'rgba(230,40,40,A)', 0.5 * open * (1 - lift * 0.5)); ctx.fillStyle = C.redL; ctx.beginPath(); ctx.arc(-148, -89, 4.5 * open, 0, 7); ctx.fill(); } // glüht durch den Schatten
    ctx.restore();
    ctx.strokeStyle = 'rgba(225,40,44,.85)'; ctx.lineWidth = 4; poly([[30, 96], [62, -20], [92, -160]], false); ctx.stroke(); // rotes Kantenlicht hinten
    ctx.strokeStyle = 'rgba(230,226,212,.8)'; ctx.lineWidth = 2.5; poly(HEAD.slice(1, 14), false); ctx.stroke(); // Mond-Kante vorn
    // Hut
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(-390, -140); ctx.lineTo(-30, -430); ctx.lineTo(320, -222); ctx.quadraticCurveTo(-40, -150, -390, -140); ctx.fill();
    ctx.strokeStyle = C.d3; ctx.lineWidth = 2; for (let k = 1; k < 9; k++) { const bx = lerp(-390, 320, k / 9), by = lerp(-140, -222, k / 9) + Math.sin(k / 9 * Math.PI) * 16; ctx.beginPath(); ctx.moveTo(-30, -430); ctx.lineTo(bx, by); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(230,226,212,.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-390, -140); ctx.lineTo(-30, -430); ctx.stroke();
    ctx.strokeStyle = 'rgba(216,40,44,.7)'; ctx.beginPath(); ctx.moveTo(-30, -430); ctx.lineTo(320, -222); ctx.stroke();
    ctx.fillStyle = 'rgba(220,216,206,.8)'; for (let k = 0; k < 9; k++) { const bx = lerp(-380, 300, k / 8), by = lerp(-140, -218, k / 8) + 6, d = ((u * 1.6 + h1(k + 70)) % 1); ctx.fillRect(bx, by + d * 260, 2.5, 12); } // Tropfen von der Krempe
    ctx.restore();
    // Messing-Arm im Vordergrund, Hand am Schwertgriff
    ctx.save(); ctx.translate(860, 960 + breathe * 0.5);
    const drawK = sm(prog(u, 2.9, 3.5)), ang = -0.32;
    ctx.save(); ctx.rotate(ang);
    ctx.fillStyle = '#1b1b1d'; ctx.fillRect(40, -26, 620, 52); ctx.strokeStyle = C.lt; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(40, -26); ctx.lineTo(660, -26); ctx.stroke(); // Scheide
    ctx.fillStyle = C.steel; ctx.fillRect(24, -20, 18 + drawK * 70, 40); // Klinge kommt heraus
    ctx.fillStyle = C.brassL; ctx.fillRect(14, -40, 18, 80); // Stichblatt
    ctx.fillStyle = C.d2; ctx.fillRect(-250, -18, 264, 36); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; for (let k = 0; k < 12; k++) { ctx.beginPath(); ctx.moveTo(-246 + k * 22, -18); ctx.lineTo(-234 + k * 22, 18); ctx.stroke(); } // Griffwicklung
    ctx.fillStyle = C.red; band(wave(-250, 0, 230, 2.3 + Math.sin(t * 2) * 0.15, 20, t, 4, 8), 16, 4); ctx.fill(); // Quaste
    ctx.restore();
    if (drawK > 0.02 && drawK < 0.98) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(30, -10, 140, 'rgba(230,240,255,A)', 0.6 * Math.sin(drawK * Math.PI)); ctx.restore(); }
    const arm = ctx.createLinearGradient(-380, 260, -120, -60); arm.addColorStop(0, '#1e1a14'); arm.addColorStop(0.6, C.brass); arm.addColorStop(1, C.brassL);
    ctx.fillStyle = arm; poly([[-420, 320], [-300, 340], [-110, 30], [-200, -30]]); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke(); // Unterarm
    ctx.fillStyle = C.ink; for (let k = 0; k < 3; k++) { const v = 0.25 + k * 0.2; poly([[lerp(-420, -200, v) - 4, lerp(320, -30, v)], [lerp(-300, -110, v) + 4, lerp(340, 30, v)], [lerp(-300, -110, v + 0.04) + 4, lerp(340, 30, v + 0.04)], [lerp(-420, -200, v + 0.04) - 4, lerp(320, -30, v + 0.04)]]); ctx.fill(); }
    ctx.fillStyle = '#4a3c26'; ctx.fillRect(-330, 150, 30, 70); ctx.fillStyle = C.brassL; ctx.fillRect(-326, 154, 6, 62); // Kolben
    for (let k = 0; k < 4; k++) { ctx.save(); ctx.translate(-150 + k * 34, -14 + k * -10); ctx.rotate(ang); const f = ctx.createLinearGradient(0, -30, 0, 30); f.addColorStop(0, C.brassL); f.addColorStop(1, '#2b2418'); ctx.fillStyle = f; ctx.fillRect(-14, -34, 28, 66); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.strokeRect(-14, -34, 28, 66); ctx.fillStyle = C.ink; ctx.fillRect(-14, -4, 28, 4); ctx.restore(); } // Finger
    ctx.strokeStyle = 'rgba(216,40,44,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-300, 340); ctx.lineTo(-110, 30); ctx.stroke();
    const hiss = prog(u, 1.4, 2.6); if (hiss > 0 && hiss < 1) steam(-300, 160, u * 2, 1.2, 0.6 * Math.sin(hiss * Math.PI), 77, 120);
    sparks(u - 1.45, -260, 120, 40, 91, 420, 0.7, 1, 900, 1.4, -1.2, 0.5); // Funken aus dem Gelenk
    if (drawK > 0) sparks(u - 2.95, 40, -14, 50, 131, 520, 0.6, 1, 700, 1.0, -0.9, 0.5); // Funken an der Scheide
    ctx.restore();
    ctx.restore();
    rain(t, 70, 160, 0.4, 2400, 6, '230,226,218', 2);
    embers(t, 18, 9, 0.5);
  }

  /* ---------- Szene 3: Tusche-Modus ---------- */
  function ghost(t, a) { // Talisman-Geist als Tuschfigur
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(30,30,32,.18)'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(1180 + (h1(i) - 0.5) * 160, 560 + i * 40, 120 - i * 4, 80, 0, 0, 7); ctx.fill(); } // Lavierung
    brush([[1180, 380], [1170, 520], [1160, 700], [1150, 880]], 150, C.ink, 300, 0.5);
    brush(wave(1110, 470, 330, 1.9, 18, t * 0.3, 0, 9), 70, C.ink, 330, 0.6); brush(wave(1250, 470, 330, 1.25, 18, t * 0.3, 2, 9), 70, C.ink, 360, 0.6); // Ärmel
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(1182, 330, 52, 64, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#efe8d8'; ctx.save(); ctx.translate(1182, 340); ctx.rotate(0.05); ctx.fillRect(-26, -50, 52, 140); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); for (let k = 0; k < 6; k++) { ctx.moveTo(-14, -36 + k * 22); ctx.lineTo(14, -30 + k * 22); } ctx.moveTo(0, -42); ctx.lineTo(0, 80); ctx.stroke(); ctx.restore(); // Talisman auf dem Gesicht
    ctx.globalAlpha = 1;
  }
  function leaper(x, y, rot, t) { // Shen Ye im Sprung als feste Tuschsilhouette
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1.35, 1.35); ctx.fillStyle = C.ink;
    for (let k = 0; k < 4; k++) { band(wave(-30, -10 + k * 12, 300 + k * 50, 3.25 + k * 0.08, 30, t * 2, k, 10), 70 - k * 8, 4); ctx.fill(); } // Mantelschöße fliegen nach hinten
    band([[-20, 20], [-80, 90], [-170, 120], [-240, 110]], 64, 24); ctx.fill(); band([[10, 30], [-20, 120], [-90, 190], [-150, 200]], 60, 22); ctx.fill(); // Beine
    poly([[-80, -100], [80, -125], [95, 40], [-60, 60]]); ctx.fill(); // Rumpf
    poly([[-60, -150], [60, -230], [170, -140], [50, -130]]); ctx.fill(); ctx.fillRect(0, -140, 44, 40); // Hut + Kopf
    band([[60, -90], [150, -72], [250, -60]], 46, 26); ctx.fill(); // Arm
    ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(240, -60); ctx.lineTo(560, -20); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(250, -66); ctx.lineTo(560, -24); ctx.stroke(); // Klinge
    brush(wave(-60, -20, 360, 3.2, 20, t, 3, 10), 60, C.ink, 431, 0.7); // trockene Pinselkante am Mantel
    ctx.restore();
  }
  function scene3(t, u) { // u = 0..2.6; 0.6–2.0 Zeitlupe
    const s = u < 0.6 ? u : u < 2.0 ? 0.6 + (u - 0.6) * 0.3 : 1.02 + (u - 2.0) * 1.2;
    const shake = u > 0.58 && u < 0.85 ? (h1(Math.floor(u * 60)) - 0.5) * 30 : 0;
    ctx.save(); ctx.translate(shake, shake * 0.6);
    ctx.drawImage(fiber, -40, -40, W + 80, H + 80);
        ctx.fillStyle = 'rgba(40,38,34,.12)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(h1(i + 500) * W, 900 + h1(i + 501) * 120, 420, 60, 0, 0, 7); ctx.fill(); } // Nebel als Lavierung
    brush([[-100, 960], [600, 930], [1300, 950], [2100, 920]], 70, 'rgba(10,10,11,.85)', 600, 0.5); // Boden
    ctx.strokeStyle = 'rgba(15,15,16,.55)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 140; i++) { const x = h1(i + 700) * W, y = (h1(i + 701) * H + s * 500) % H; ctx.moveTo(x, y); ctx.lineTo(x - 5, y - 26); } ctx.stroke(); // Regen fast eingefroren
    const hit = 0.6, after = Math.max(0, s - hit);
    if (s < hit + 0.02) ghost(t, 1);
    else { // Geist zerteilt entlang der Hiebline
      const k = eo(clamp(after / 0.5, 0, 1));
      ctx.save(); ctx.beginPath(); ctx.moveTo(800, 900); ctx.lineTo(1600, 300); ctx.lineTo(1600, 1200); ctx.lineTo(800, 1200); ctx.closePath(); ctx.clip(); ghost(t, 1); ctx.restore();
      ctx.save(); ctx.translate(k * 150, -k * 120); ctx.rotate(-k * 0.12); ctx.beginPath(); ctx.moveTo(800, 900); ctx.lineTo(1600, 300); ctx.lineTo(1600, -200); ctx.lineTo(800, -200); ctx.closePath(); ctx.clip(); ghost(t, 1 - k * 0.3); ctx.restore();
    }
    const arcP = []; for (let i = 0; i <= 40; i++) { const v = i / 40; arcP.push([lerp(780, 1600, v), lerp(930, 300, v) + Math.sin(v * Math.PI) * 60]); }
    brush(arcP, 120, C.ink, 800, 0.45, clamp((s - 0.35) / 0.25, 0, 1)); // Pinsel-Hieb diagonal durch den Geist
    const lp = s < hit ? eo(s / hit) : 1 + (s - hit) * 0.25; leaper(lerp(120, 640, lp), lerp(820, 560, Math.min(lp, 1)) - Math.sin(Math.min(lp, 1) * Math.PI) * 120, lerp(-0.2, 0.12, Math.min(lp, 1)), t);
    if (after > 0) {
      ctx.save(); ctx.translate(1180, 600);
      for (let i = 0; i < 160; i++) { const an = -0.65 + (h1(i + 900) - 0.5) * 1.6 + (i % 2 ? Math.PI : 0) * 0.15, v = 300 + h1(i + 901) * 900, r = 2 + h1(i + 902) * 9, d = Math.min(after, 0.55); const x = Math.cos(an) * v * d * 1.6, y = Math.sin(an) * v * d + 500 * d * d; ctx.fillStyle = h1(i + 903) < 0.8 ? C.red : '#5e0a0e'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.6, r, an, 0, 7); ctx.fill(); } // Blut
      for (let i = 0; i < 26; i++) { const x = (h1(i + 950) - 0.5) * 700, y = (h1(i + 951) - 0.5) * 500, r = (4 + h1(i + 952) * 26) * eo(clamp(after * 4, 0, 1)); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } // Tuschspritzer
      ctx.restore();
      sparks(after, 1180, 600, 120, 1000, 900, 0.9, 1, 600, Math.PI * 2, 0, 0.05); // Funkenregen am Treffer
    }
    if (u > 0.55 && u < 0.7) { ctx.fillStyle = `rgba(255,255,255,${1 - Math.abs(u - 0.6) / 0.1})`; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }

  /* ---------- Szene 4: Titel ---------- */
  function scene4(t, u) {
    ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
    glow(960, 420, 700, 'rgba(120,118,110,A)', 0.25);
    fog(720, 160, 0.14, t, 30, 61);
    const r = eo(prog(u, 0.0, 0.7));
    const P = []; for (let i = 0; i <= 30; i++) P.push([lerp(420, 1500, i / 30), 520 + Math.sin(i / 30 * 3) * 18]);
    brush(P, 150, C.red, 1200, 0.5, r);
    ctx.globalAlpha = sm(prog(u, 0.3, 0.9)); ctx.textAlign = 'center'; ctx.fillStyle = C.pale;
    ctx.font = '700 230px "Songti SC","STSong","Noto Serif SC",serif'; ctx.fillText('九剑', 960, 600);
    ctx.font = '600 44px Georgia, serif'; ctx.letterSpacing = '20px'; ctx.fillText('NEUN KLINGEN', 970, 720); ctx.letterSpacing = '0px';
    ctx.font = 'italic 30px Georgia, serif'; ctx.fillStyle = C.lt; ctx.fillText('Wer zieht, vergisst ein Leben.', 960, 790);
    ctx.globalAlpha = 1;
    rain(t, 160, 90, 0.2, 1500, 8);
    embers(t, 30, 12, 0.7);
    sparks(u, 960, 540, 60, 1300, 500, 1.0, 0.8, 300, Math.PI * 2, 0, 0.3);
  }

  /* ---------- Gesamtablauf ---------- */
  function vignette() { const g = ctx.createRadialGradient(960, 540, 380, 960, 540, 1150); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.7)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  function render(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (t < 4) { const fl = (t > 2.3 && t < 2.42) || (t > 2.5 && t < 2.56) ? 1 : 0; scene1(t, fl); }
    else if (t < 7.6) scene2(t, t - 4);
    else if (t < 10.2) scene3(t, t - 7.6);
    else scene4(t, t - 10.2);
    vignette();
    ctx.save(); ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(grains[Math.floor(t * 24) % 4], 0, 0, W, H); ctx.restore();
    const cuts = [[0, 0.25, 1], [3.85, 4.15, 0], [9.9, 10.35, 0], [11.7, 12, 0]]; // Abblenden / Blitz-Schnitt
    for (const [a, b, inn] of cuts) if (t >= a && t <= b) { const k = inn ? 1 - (t - a) / (b - a) : 1 - Math.abs(t - (a + b) / 2) / ((b - a) / 2); ctx.fillStyle = (a === 3.85 ? 'rgba(235,232,225,' : 'rgba(0,0,0,') + clamp(k, 0, 1) + ')'; ctx.fillRect(0, 0, W, H); }
    if (t > 11.7) { ctx.fillStyle = `rgba(0,0,0,${prog(t, 11.7, 12)})`; ctx.fillRect(0, 0, W, H); }
  }

  /* ---------- Abspielen, Skalieren, Render-Haken ---------- */
  let t = 0, playing = true, prev = performance.now();
  function fit() { const dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); }
  function draw(tt) {
    const s = Math.max(cv.width / W, cv.height / H), ox = (cv.width - W * s) / 2, oy = (cv.height - H * s) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = C.ink; ctx.fillRect(0, 0, cv.width, cv.height);
    const real = ctx.setTransform.bind(ctx);
    ctx.setTransform = (a, b, c, d, e, f) => real(a * s, b * s, c * s, d * s, e * s + ox, f * s + oy);
    render(tt); ctx.setTransform = real;
  }
  function loop(now) { const dt = clamp((now - prev) / 1000, 0, 0.1); prev = now; if (playing) { t += dt; if (t >= LEN) t -= LEN; } draw(t); requestAnimationFrame(loop); }
  const playB = document.getElementById('play');
  playB.addEventListener('click', () => { playing = !playing; playB.textContent = playing ? '❚❚' : '►'; playB.setAttribute('aria-label', playing ? 'Pause' : 'Abspielen'); });
  document.getElementById('again').addEventListener('click', () => { t = 0; });
  addEventListener('resize', fit);
  window.NKfilm = (tt) => draw(tt);
  const rendering = new URLSearchParams(location.search).has('render');
  if (rendering) document.body.classList.add('render');
  fit(); if (!rendering) requestAnimationFrame(loop);
  window.NKready = true;
})();
