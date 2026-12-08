"""Stimmen für den RYU-Pilot, lokal erzeugt (Piper, deutsche Stimmen, offline) und im Code zur Figur geformt.
Mei: kühl, nah. Maskenkrieger: tiefer, hinter Eisen (Kammfilter + Verzerrung). Teaser: tiefer Erzähler, Flüstern darunter.

python3 tools/stimmen.py  -> vorschau/stimmen/<id>.wav (48 kHz mono), von tools/ton.py eingemischt
Piper liegt außerhalb von Git: ~/Library/Caches/piper (venv + voices/).
"""
import pathlib, subprocess, tempfile, wave
import numpy as np
from scipy import signal

ROOT = pathlib.Path(__file__).resolve().parent.parent
PIPER = pathlib.Path.home() / 'Library/Caches/piper'
OUT = ROOT / 'vorschau' / 'stimmen'
SR = 48000

LINES = {
    # id: (Text, Stimme, Sprecher, Tempo(>1 = langsamer), Halbtöne, Charakter)
    'mei':    ('Du bist zu spät, Ryu.', 'de_DE-kerstin-low', None, 1.12, 0, 'mei'),
    'maske':  ('Dann beenden wir es hier.', 'de_DE-thorsten_emotional-medium', 1, 1.1, -4, 'maske'),
    'krieg':  ('Der Krieg … hat erst begonnen.', 'de_DE-thorsten-high', None, 1.25, -3, 'erzaehler'),
    'krieg_f': ('Der Krieg … hat erst begonnen.', 'de_DE-thorsten_emotional-medium', 7, 1.25, -3, 'fluester'),
}


def piper(text, voice, spk, ls):
    f = tempfile.NamedTemporaryFile(suffix='.wav', delete=False).name
    cmd = [str(PIPER / 'venv/bin/piper'), '-m', str(PIPER / 'voices' / f'{voice}.onnx'), '--length-scale', str(ls), '--sentence-silence', '0.25', '-f', f]
    if spk is not None: cmd += ['--speaker', str(spk)]
    subprocess.run(cmd, input=text.encode(), check=True, capture_output=True)
    return f


def to48(f, semis):
    """Tonhöhe verschieben (ohne Tempo zu ändern) und auf 48 kHz bringen"""
    with wave.open(f) as w: sr = w.getframerate()
    r = 2 ** (semis / 12)
    o = f + '.48.wav'
    af = f'asetrate={sr * r:.0f},aresample={SR},atempo={1 / r:.4f}' if semis else f'aresample={SR}'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f, '-af', af, '-ac', '1', o], check=True)
    with wave.open(o) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
    return x


def bq(x, kind, f, q=0.7, order=2):
    b, a = signal.butter(order, f / (SR / 2), kind) if kind in ('low', 'high') else signal.iirpeak(f / (SR / 2), q)
    return signal.lfilter(b, a, x)


def shape(x, kind):
    if kind == 'mei':        # nah, kühl, etwas Luft
        x = bq(x, 'high', 140); x = x + 0.25 * bq(x, 'peak', 4200, 1.2)
    elif kind == 'maske':    # hinter der Eisenmaske: Kammfilter (2,7 ms) + Resonanz + leichte Sättigung + Sub
        d = int(SR * 0.0027); y = x.copy()
        for i in range(d, len(y)): y[i] += 0.55 * y[i - d]
        x = bq(y, 'high', 90) + 0.5 * bq(y, 'peak', 1100, 3); x = np.tanh(x * 2.2) / 2.2
        x = x + 0.3 * bq(x, 'low', 180)
    elif kind == 'erzaehler':
        x = bq(x, 'high', 60) + 0.35 * bq(x, 'low', 220)
    elif kind == 'fluester':
        x = bq(x, 'high', 900) * 0.6
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    k = np.nonzero(np.abs(x) > 0.02)[0]                       # Stille vorne/hinten weg
    return x[max(0, k[0] - 480):k[-1] + 2400] if len(k) else x


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for lid, (text, voice, spk, ls, semis, kind) in LINES.items():
        x = shape(to48(piper(text, voice, spk, ls), semis), kind)
        with wave.open(str(OUT / f'{lid}.wav'), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
        print(lid, f'{len(x) / SR:.2f} s')


if __name__ == '__main__':
    main()
