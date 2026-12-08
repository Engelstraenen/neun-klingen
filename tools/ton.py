"""Ton für den RYU-Pilot, komplett im Code: onetake-Tonpalette (sfx_palette.py, ein gemeinsamer Raum)
plus eigene Wuxia-Materialien (Regen, Wind, Donner, Stahl, Taiko, Guzheng, Gong, Bordun). Keine Samples.
Zeiten kommen aus dem Film selbst (window.__events() in site/pilot/pilot.js).

python3 tools/ton.py            -> site/pilot/ton.m4a (Seite + Film) und vorschau/ton.wav
"""
import json, pathlib, subprocess, sys, functools, http.server, threading, socket
import numpy as np
from scipy import signal

sys.path.insert(0, str(pathlib.Path.home() / '.claude/skills/onetake/scripts'))
from sfx_palette import SR, Score, air, glass, wood, sub, bubble, bp, lp, hp, sat, _t  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
rng = np.random.default_rng(23)


def events():
    """Ereignisse direkt aus dem Film lesen (Playwright, eigener Server)."""
    from playwright.sync_api import sync_playwright
    s0 = socket.socket(); s0.bind(('127.0.0.1', 0)); port = s0.getsockname()[1]; s0.close()
    Hd = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT / 'site')); Hd.log_message = lambda *x: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), Hd); threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page()
        pg.goto(f'http://127.0.0.1:{port}/pilot-vektor/index.html?render'); pg.wait_for_function('window.NKready === true', timeout=60000)
        ev = pg.evaluate('window.__events()'); b.close()
    srv.shutdown(); return ev


# ── Wuxia-Materialien (ergänzen die Palette) ───────────────────────────────
def steel(f=880, dur=1.8, v=1.0):
    """Klinge auf Klinge: viele unharmonische Moden, jede anders verstimmt, + harter Anschlag"""
    n = int(SR * dur); t = _t(n); x = np.zeros(n)
    for m, a, d in ((1, 1, 2.2), (2.76, .7, 4), (5.4, .5, 7), (8.93, .35, 11), (1.51, .4, 3), (3.9, .3, 6), (13.3, .2, 16)):
        fm = f * m * (1 + rng.uniform(-.006, .006)); x += a * np.sin(2 * np.pi * fm * t + rng.uniform(0, 6)) * np.exp(-t * d)
    hit = hp(rng.standard_normal(n), 2500) * np.exp(-t * 160) * 1.4
    return sat((x * .45 + hit) * v, 1.4)


def taiko(f=110, dur=1.0):
    """Fell: Sinus mit Tonhöhenfall + Schlag (aus sub() abgeleitet, etwas heller)"""
    n = int(SR * dur); t = _t(n); ph = np.cumsum(2 * np.pi * (f * (0.45 + 0.55 * np.exp(-t * 9))) / SR)
    skin = lp(rng.standard_normal(n), 1200) * np.exp(-t * 45) * .6
    return sat(np.sin(ph) * np.exp(-t * 4.5) + skin, 1.6)


def pluck(f, dur=2.4):
    """Guzheng: Karplus-Strong-Saite mit Biegung nach dem Anschlag (Seide auf Bambus)"""
    n = int(SR * dur); N = int(SR / f); buf = lp(rng.standard_normal(N), 4000); out = np.zeros(n); k = 0
    for i in range(n):
        j = k % N; nxt = (k + 1) % N; out[i] = buf[j]; buf[j] = 0.4985 * (buf[j] + buf[nxt]); k += 1
    t = _t(n); bend = np.interp(np.arange(n) * (1 + .01 * np.exp(-t * 12)), np.arange(n), out)
    return bend * np.minimum(1, t / .002)


def gong(f=82, dur=7.0):
    n = int(SR * dur); t = _t(n); x = np.zeros(n)
    for m, a, d in ((1, 1, .5), (1.48, .55, .8), (2.06, .4, 1.1), (2.57, .3, 1.5), (3.4, .2, 2.2), (4.6, .12, 3)):
        ph = np.cumsum(2 * np.pi * f * m * (1 + .015 * np.exp(-t * 1.5)) / SR); x += a * np.sin(ph) * np.exp(-t * d)
    swell = np.minimum(1, t / .02); return x * swell * .6


def rumble(dur=4.5):
    """Donner: Knall + rollender Tiefton mit zwei Nachschüben"""
    n = int(SR * dur); t = _t(n); w = rng.standard_normal(n)
    crack = hp(w, 1400) * np.exp(-t * 14) * .7
    roll = lp(lp(w, 260), 140) * (np.exp(-t * .9) * (1 + .6 * np.exp(-((t - .7) / .25) ** 2) + .4 * np.exp(-((t - 1.6) / .35) ** 2)))
    return crack + roll * 3.5


def shatter(dur=1.2):
    """Panels zerbrechen: Splitter zu zufälligen Zeiten, nie im Gleichtakt (kein Summen)"""
    n = int(SR * dur); x = np.zeros(n)
    for _ in range(60):
        i = int(n * rng.beta(1.2, 4)); g = glass(rng.uniform(2200, 7500), .25, 1.0) * rng.uniform(.15, .6)
        x[i:i + len(g)] += g[:n - i]
    return x + air(dur, 3000, 9000, 1.2, .1) * .5


def splash(dur=.7):
    n = int(SR * dur); t = _t(n); w = rng.standard_normal(n)
    from sfx_palette import sweep_bp
    return sweep_bp(w, 1500, 350, 1.3) * np.exp(-t * 7) * 1.2


def noise_bed(dur, f_hp, peak_f, gain_curve):
    n = int(SR * dur); w = rng.standard_normal((n, 2))
    x = np.stack([bp(hp(w[:, c], f_hp), peak_f, .7) * .6 + hp(w[:, c], f_hp) * .4 for c in (0, 1)], 1)
    return x * gain_curve[:, None]


def curve(dur, keys):
    """Hüllkurve aus (t, wert)-Stützpunkten"""
    tt = np.arange(int(SR * dur)) / SR; ks = np.array(keys); return np.interp(tt, ks[:, 0], ks[:, 1])


def build():
    ev = events(); T = ev['T']; s = Score(dur=T, T60=1.6)   # Tempelhalle, Regen: ein großer Raum
    _place = s.place
    def place(sig, t, *a, **k):                               # Ausklang am Filmende abschneiden
        room = len(s.dry) - int(t * SR); _place(np.asarray(sig)[:room], t, *a, **k)
    s.place = place
    vo = Score(dur=T, T60=1.2); _vp = vo.place
    def vplace(sig, t, *a, **k):
        room = len(vo.dry) - int(t * SR); _vp(np.asarray(sig)[:room], t, *a, **k)
    vo.place = vplace   # eigene Stimmenspur: Stimmen immer vorn
    # Musik und Atmo: im Code komponiert, mit gesampelten Instrumenten/Aufnahmen gespielt (tools/musik.py)
    import wave as _w
    if not (ROOT / 'vorschau' / 'musik.wav').exists(): subprocess.run([sys.executable, str(ROOT / 'tools' / 'musik.py')], check=True)
    def lade(name):
        with _w.open(str(ROOT / 'vorschau' / f'{name}.wav')) as w: return np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2) / 32768
    musik, atmo = lade('musik'), lade('atmo')
    # Ereignisse aus dem Film
    voice_win = []
    def stimme(lid):
        f = ROOT / 'vorschau' / 'stimmen' / f'{lid}.wav'
        if not f.exists(): subprocess.run([sys.executable, str(ROOT / 'tools' / 'stimmen.py')], check=True)
        import wave
        with wave.open(str(f)) as w: return np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
    for e in ev['events']:
        t, k, p, v, p2 = e['t'], e['kind'], e.get('pan', 0), e.get('v', 1), e.get('pan_to')
        if k == 'cut': s.place(air(.55, 220, 2400, 1.3, .55), t - .2, .5 * v, pan=p, send=.5, pan_to=-p)
        elif k == 'bubble':
            s.place(wood(260, .1), t, .3 * v, pan=p, send=.25)
            if e.get('line'):
                vs = stimme(e['line']); vo.place(vs, t + .15, 1.0, pan=p * .3, send=.18 if e['line'] != 'maske' else .3)
                if e['line'] == 'krieg': vo.place(stimme('krieg_f'), t + .1, .35, pan=-.4, send=.6, pan_to=.4)
                voice_win.append((t + .1, t + .25 + len(vs) / SR))
        elif k == 'thunder': s.place(rumble(), t, .4 * v, send=.6)   # Hauptdonner kommt als Aufnahme aus atmo.wav
        elif k == 'shatter': s.place(shatter(), t, .9 * v, pan=p, send=.5); s.place(sub(48, 1.2), t, .8, send=.4); s.place(steel(1250, 1.4), t + .02, .5)
        elif k == 'slash': s.place(air(.35, 600, 6500, 1.8, .4), t, .9 * v, pan=p, send=.3, pan_to=p2)
        elif k == 'draw':   # Klinge wird gezogen: Reiben + langer Nachklang
            n = int(SR * .8); x = air(.8, 2500, 7000, 6, .4) * .8; s.place(x, t, .7 * v, pan=p, send=.4)
            s.place(glass(3900, 2.2, .3), t + .4, .12, pan=p, send=.7)
        elif k == 'swing': s.place(air(.32, 400, 4800, 1.6, .6), t, .8 * v, pan=p, send=.3, pan_to=p2)
        elif k == 'clash': s.place(steel(rng.uniform(760, 1050), 1.8, 1), t, .8 * v, pan=p, send=.55); s.place(sub(66, .6), t, .7 * v, send=.2)
        elif k == 'cut_flesh': s.place(splash(), t, .8 * v, pan=p, send=.3); s.place(steel(700, .9, .6), t, .3, send=.5)
        elif k == 'title': s.place(gong(), t, .6, send=.7)
    m = s.mix(peak_db=-6)
    n = len(m); duck = np.ones(n); tn = np.arange(n) / SR
    for a, b in voice_win: duck *= 1 - .75 * np.clip(np.minimum((tn - a + .15) / .15, (b + .3 - tn) / .3), 0, 1)   # Betten unter Stimmen absenken
    beds = atmo[:n] * duck[:n, None] * .55 + musik[:n] * (1 - (1 - duck[:n, None]) * .7) * .8
    vm = vo.mix(peak_db=-6)[:n]
    # Mischung (Eugen 08.12.: Musik + Effekte zu laut): Effekte -8 dB, Betten -7 dB gegenüber den Stimmen
    out = m * .4 * duck[:, None] ** .5 + beds * .45 + vm * 1.0
    fade = np.interp(np.arange(n) / SR, [0, .6, 32.2, 33], [0, 1, 1, 0]); out *= fade[:, None]
    out = sat(out / np.abs(out).max() * .95, 1.2)
    wav = ROOT / 'vorschau' / 'ton.wav'; wav.parent.mkdir(exist_ok=True)
    import wave
    with wave.open(str(wav), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out / np.abs(out).max() * .9 * 32767).astype(np.int16).tobytes())
    # Mastering: -16 LUFS, True Peak -4 dBTP (onetake-Regel), AAC für Seite und Film
    m4a = ROOT / 'site' / 'pilot' / 'ton.m4a'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(wav), '-af', 'loudnorm=I=-16:TP=-4:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', str(m4a)], check=True)
    print('ok', m4a, f'{m4a.stat().st_size / 1e3:.0f} KB', len(ev['events']), 'Ereignisse aus dem Film')


if __name__ == '__main__':
    build()
