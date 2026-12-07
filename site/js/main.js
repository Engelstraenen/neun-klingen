/* Abspiel-Steuerung: Bühne skalieren, Szenen wechseln, Zeitleiste, Tastatur 1–5 */
(() => {
  const cv = document.getElementById('stage'), ctx = cv.getContext('2d');
  const nav = document.getElementById('styles'), cap = document.getElementById('caption');
  const play = document.getElementById('play'), bar = document.getElementById('bar'), fill = document.getElementById('fill'), time = document.getElementById('time');
  let idx = 0, t = 0, playing = true, prev = performance.now(), dpr = 1, cw = 0, ch = 0;

  NK.scenes.forEach((s) => s.init());

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = window.innerWidth; ch = window.innerHeight;
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  }
  function draw(dt) {
    const s = NK.scenes[idx];
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = s.bg; ctx.fillRect(0, 0, cv.width, cv.height);
    // Querformat: Bühne füllt; Hochformat: Bühne so groß, dass die Figuren im Bild bleiben
    let k = Math.max(cw / NK.W, ch / NK.H);
    if (ch > cw) k = Math.min(k, (cw / NK.W) * 2.1);
    ctx.setTransform(dpr * k, 0, 0, dpr * k, (dpr * (cw - NK.W * k)) / 2, (dpr * (ch - NK.H * k)) / 2);
    s.render(ctx, t, dt);
  }
  function select(i) {
    idx = (i + NK.scenes.length) % NK.scenes.length; t = 0;
    NK.scenes[idx].reset();
    [...nav.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === idx)));
    cap.textContent = NK.scenes[idx].text;
    bar.setAttribute('aria-valuemax', NK.scenes[idx].L);
    if (!document.body.classList.contains('render')) history.replaceState(null, '', '?stil=' + (idx + 1));
  }
  NK.scenes.forEach((s, i) => {
    const b = document.createElement('button');
    b.className = 'style-btn'; b.type = 'button';
    b.innerHTML = `<span class="num">0${i + 1}</span><span class="cn">${s.cn}</span><span class="nm">${s.name}</span><span class="fps">${s.fps}</span>`;
    b.addEventListener('click', () => select(i));
    nav.appendChild(b);
  });
  function setPlaying(v) { playing = v; play.textContent = v ? '❚❚' : '►'; play.setAttribute('aria-label', v ? 'Pause' : 'Abspielen'); }
  play.addEventListener('click', () => setPlaying(!playing));
  function scrub(e) {
    const r = bar.getBoundingClientRect(), L = NK.scenes[idx].L;
    const nt = NK.clamp((e.clientX - r.left) / r.width, 0, 0.999) * L;
    if (nt < t) NK.scenes[idx].reset();
    t = nt;
  }
  bar.addEventListener('pointerdown', (e) => { scrub(e); bar.setPointerCapture(e.pointerId); bar.onpointermove = scrub; });
  bar.addEventListener('pointerup', () => (bar.onpointermove = null));
  window.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '5') select(+e.key - 1);
    else if (e.key === ' ') { e.preventDefault(); setPlaying(!playing); }
    else if (e.key === 'ArrowRight') select(idx + 1);
    else if (e.key === 'ArrowLeft') select(idx - 1);
  });
  window.addEventListener('resize', resize);

  function loop(now) {
    const dt = NK.clamp((now - prev) / 1000, 0, 0.1); prev = now;
    const L = NK.scenes[idx].L;
    if (playing) { t += dt; if (t >= L) { t -= L; NK.scenes[idx].reset(); } }
    draw(playing ? dt : 0);
    fill.style.width = (t / L) * 100 + '%';
    time.textContent = t.toFixed(1) + ' s';
    requestAnimationFrame(loop);
  }

  /* Für das Render-Skript: Bild für Bild deterministisch */
  window.NKrender = (i, tt, dt) => {
    if (i !== idx) select(i);
    if (tt === 0) NK.scenes[idx].reset();
    t = tt; draw(dt);
  };

  resize();
  const qs = new URLSearchParams(location.search), q = +qs.get('stil'), rendering = qs.has('render');
  if (rendering) document.body.classList.add('render');
  select(q >= 1 && q <= 5 ? q - 1 : 0);
  if (!rendering) requestAnimationFrame(loop);
})();
