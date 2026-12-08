"""Filmmusik + Atmo für den RYU-Pilot, komponiert im Code (Noten in Python), gespielt mit echten gesampelten
Instrumenten aus dem Soundfont GeneralUser GS (Koto, Shakuhachi, Taiko, Streicher, Chor, Hörner, Pauken)
und dessen aufgenommenen Geräuschen (Regen, Wind, Donner).

Läuft im venv ~/Library/Caches/anime-audio (tinysoundfont, numpy, scipy), Soundfont liegt dort.
python3 tools/musik.py   (startet sich selbst im venv)
-> vorschau/musik.wav (Musik) und vorschau/atmo.wav (Regen, Wind, Donner), 48 kHz Stereo
"""
import os, sys, pathlib, wave
BASE = pathlib.Path.home() / 'Library/Caches/anime-audio'
if not sys.prefix.startswith(str(BASE)):
    os.execv(str(BASE / 'venv/bin/python'), [str(BASE / 'venv/bin/python'), __file__, *sys.argv[1:]])
import numpy as np
import tinysoundfont as tsf

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 48000; LEN = 33.0
SF = str(BASE / 'GeneralUser-GS.sf2')

# Kanäle: (Bank, Preset, Name)
CH = {
    'streicher': (0, 49, 'Slow Strings'), 'tremolo': (1, 44, 'Tremolo Strings'), 'schnell': (0, 48, 'Fast Strings'),
    'cello': (0, 42, 'Cello'), 'koto': (8, 107, 'Taisho Koto'), 'shaku': (0, 77, 'Shakuhachi'), 'chor': (0, 52, 'Concert Choir'),
    'horn': (0, 60, 'French Horns'), 'taiko': (0, 116, 'Taiko Drum'), 'pauke': (0, 47, 'Timpani'), 'bass': (8, 116, 'Concert Bass Drum'),
    'perc': ('drums', 48, 'Orchestral Kit'),
}
ATMO = {'regen': (1, 122, 'Rain'), 'wind': (11, 122, 'Howling Winds'), 'donner': (2, 122, 'Thunder')}

# D-Moll-Pentatonik / D-Äolisch, MIDI-Noten
D2, A2, D3, F3, G3, A3, C4, D4, E4, F4, G4, A4, C5, D5 = 38, 45, 50, 53, 55, 57, 60, 62, 64, 65, 67, 69, 72, 74


def score():
    ev = []  # (t, kanal, note, velocity, dauer)
    def n(t, ch, note, vel, dur): ev.append((t, ch, note, vel, dur))
    # 0–6  Außen: Streicher-Bordun, Shakuhachi singt allein über dem Tal
    n(0.2, 'streicher', D2, 70, 5.6); n(0.2, 'streicher', A2, 55, 5.6); n(0.4, 'cello', D3, 50, 5.4)
    for t, k, d, v in [(0.9, A4, 1.1, 78), (2.0, G4, .5, 70), (2.5, F4, .5, 70), (3.0, G4, 1.6, 82), (4.7, D4, 1.2, 70)]: n(t, 'shaku', k, v, d)
    for t, k in [(1.5, D4), (3.4, A3), (5.2, F4)]: n(t, 'koto', k, 70, 1.5)
    # 6–12 Innen: leiser, Koto-Motiv, Chor ganz tief, Mei spricht bei 10 s
    n(6.0, 'streicher', D2, 55, 6.0); n(6.0, 'chor', D3, 38, 6.0); n(6.0, 'chor', A3, 32, 6.0)
    for i, (k) in enumerate([A4, G4, F4, D4, F4, G4, A4, C5]): n(6.4 + i * .42, 'koto', k, 64 + (i % 2) * 8, .9)
    for t, k in [(9.8, D4), (10.6, F4), (11.2, E4)]: n(t, 'koto', k, 56, 1.0)
    # 12–15 Bedrohung: Tremolo-Celli, Taiko-Anlauf, Hörner schwellen
    n(12.0, 'tremolo', D2, 85, 3.0); n(12.0, 'tremolo', D3, 75, 3.0); n(12.5, 'horn', D3, 70, 2.5); n(13.2, 'horn', F3, 76, 1.8)
    for i, t in enumerate([12.0, 12.9, 13.8, 14.3, 14.6, 14.8, 14.95]): n(t, 'taiko', 36 + (i % 2) * 5, 70 + i * 8, .6)
    n(13.45, 'pauke', D2, 100, 1.5)
    # 15 Bruch: Chor-Schlag, Becken, danach Stille bis zum Konter (17)
    n(15.0, 'chor', D4, 110, 1.2); n(15.0, 'chor', A3, 100, 1.2); n(15.0, 'perc', 52, 120, 1); n(15.0, 'bass', 36, 127, 1.5)
    n(16.0, 'perc', 49, 50, 1)  # leises Becken unter dem Blick
    # 17–23 Kampf: Streicher-Ostinato (Achtel, 140 BPM), Taiko-Muster, Hornstöße auf den Treffern
    beat = 60 / 140 / 2
    t = 17.0; i = 0
    while t < 23.1:
        k = [D3, D3, F3, D3, G3, D3, F3, A3][i % 8]; n(t, 'schnell', k, 88 if i % 4 == 0 else 72, beat * .9); n(t, 'schnell', k - 12, 70, beat * .9)
        if i % 4 == 0: n(t, 'taiko', 36, 100, .5)
        if i % 4 == 2: n(t, 'taiko', 41, 80, .4)
        if i % 8 == 7: n(t, 'taiko', 43, 90, .3)
        t += beat; i += 1
    for t0, ks in [(17.12, (D3, A3)), (18.4, (F3, C4)), (20.52, (D3, A3, D4)), (21.6, (G3, D4))]:
        for k in ks: n(t0, 'horn', k, 112, .9)
        n(t0, 'pauke', D2 if t0 != 18.4 else F3 - 12, 120, 1.2); n(t0, 'perc', 57, 90, 1)
    # 23,15–25,6 Zeitlupe: alles fällt weg, Chor schwebt, Herzschlag, Shakuhachi lang
    n(23.15, 'chor', D4, 70, 2.6); n(23.15, 'chor', F4, 60, 2.6); n(23.15, 'chor', A4, 55, 2.6)
    for t0 in [23.4, 23.62, 24.4, 24.62, 25.4, 25.62]: n(t0, 'bass', 36, 110 if t0 % 1 < .5 else 80, .6)
    n(23.6, 'shaku', A4, 70, 2.0)
    # 25,6–30,6 Ryu erkennt die Bedrohung: Streicher steigen, Hörner, Taiko beschleunigt
    for i, (k) in enumerate([D3, F3, G3, A3, C4]): n(25.8 + i * 1.0, 'streicher', k, 70 + i * 6, 1.2); n(25.8 + i * 1.0, 'streicher', k - 12, 64 + i * 6, 1.2)
    n(28.0, 'horn', D3, 90, 2.5); n(28.0, 'horn', A3, 85, 2.5); n(28.0, 'chor', D4, 80, 2.6)
    for i, t0 in enumerate([26.2, 27.2, 28.0, 28.5, 29.0, 29.5, 29.8, 30.1, 30.35, 30.55]): n(t0, 'taiko', 36 + (i % 3) * 3, 70 + i * 5, .4)
    for k, v in [(D2, 96), (D3, 90)]: n(30.0, 'tremolo', k, v, .6)
    # 30,9 Titel: voller Orchesterschlag + Chor + Becken, Ausklang
    for ch, ks, v in [('streicher', (D2, D3, A3, D4), 120), ('horn', (D3, A3, D4), 120), ('chor', (D3, A3, D4, F4), 115)]:
        for k in ks: n(30.9, ch, k, v, 2.0)
    n(30.9, 'pauke', D2, 127, 2); n(30.9, 'bass', 36, 127, 2); n(30.9, 'perc', 52, 127, 2); n(30.9, 'taiko', 36, 127, 1)
    return ev


def render(chmap, events, holds=()):
    s = tsf.Synth(samplerate=SR, gain=-3); sf = s.sfload(SF); cid = {}
    for i, (name, (bank, preset, _)) in enumerate(chmap.items()):
        c = 9 if bank == 'drums' else (i if i < 9 else i + 1)
        if bank == 'drums': s.program_select(c, sf, 0, preset, True)
        else: s.program_select(c, sf, bank, preset)
        s.control_change(c, 91, 70)   # Hall
        cid[name] = c
    msgs = []
    for t, ch, note, vel, dur in events:
        msgs.append((t, 1, cid[ch], note, vel)); msgs.append((t + dur, 0, cid[ch], note, 0))
    for t, ch, cc, val in holds: msgs.append((t, 2, cid[ch], cc, val))
    msgs.sort(key=lambda m: (m[0], m[1]))
    out = []; pos = 0; total = int(LEN * SR)
    for t, kind, c, a, b in msgs:
        i = min(total, int(t * SR))
        if i > pos: out.append(np.frombuffer(s.generate(i - pos), np.float32).reshape(-1, 2).copy()); pos = i
        if kind == 1: s.noteon(c, a, b)
        elif kind == 0: s.noteoff(c, a)
        else: s.control_change(c, a, b)
    if pos < total: out.append(np.frombuffer(s.generate(total - pos), np.float32).reshape(-1, 2).copy())
    return np.concatenate(out)


def write(path, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.89
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())


def main():
    (ROOT / 'vorschau').mkdir(exist_ok=True)
    m = render(CH, score()); write(ROOT / 'vorschau' / 'musik.wav', m)
    # Atmo: Regen durchgehend (drinnen leiser über CC7), Wind in Böen, Donner auf dem Blitz
    a_ev = [(0.0, 'regen', 60, 100, LEN), (0.0, 'regen', 67, 70, LEN), (0.0, 'wind', 48, 70, LEN), (13.45, 'donner', 48, 127, 4.0), (13.5, 'donner', 43, 110, 4.0)]
    vol = [(0, 'regen', 7, 110), (6.0, 'regen', 7, 55), (12.0, 'regen', 7, 115), (23.15, 'regen', 7, 50), (25.6, 'regen', 7, 110), (31.0, 'regen', 7, 60),
           (0, 'wind', 7, 70), (6.0, 'wind', 7, 30), (12.0, 'wind', 7, 90), (15.0, 'wind', 7, 115), (23.15, 'wind', 7, 40), (25.6, 'wind', 7, 95), (30.6, 'wind', 7, 60)]
    a = render(ATMO, a_ev, vol); write(ROOT / 'vorschau' / 'atmo.wav', a)
    print('musik.wav + atmo.wav', f'{LEN:.0f} s', len(score()), 'Noten')


if __name__ == '__main__':
    main()
