"""Rendert die Stile headless als MP4 (Playwright Chromium + ffmpeg).
python3 tools/render.py [stil 1-5 ...] [--fps 30] [--w 1280 --h 720] [--sek 12]"""
import argparse, base64, pathlib, subprocess
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('stile', nargs='*', type=int, default=[1, 2, 3, 4, 5])
ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--w', type=int, default=1280)
ap.add_argument('--h', type=int, default=720)
ap.add_argument('--sek', type=float, default=12)
ap.add_argument('--out', default='vorschau')
a = ap.parse_args()
root = pathlib.Path(__file__).resolve().parent.parent
url = (root / 'site' / 'index.html').as_uri() + '?render'
out = root / a.out; out.mkdir(exist_ok=True)
names = {1: 'tusche', 2: 'schatten', 3: 'blutnoir', 4: 'talisman', 5: 'laterne'}
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': a.w, 'height': a.h}, device_scale_factor=1)
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.wait_for_timeout(400)
    for s in a.stile:
        f = out / f'{s}-{names[s]}.mp4'
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(a.fps), '-i', '-',
                               '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', str(f)], stdin=subprocess.PIPE)
        n = int(a.sek * a.fps)
        for i in range(n):
            d = pg.evaluate(f"(()=>{{NKrender({s-1},{i}/{a.fps},{1/a.fps});return document.getElementById('stage').toDataURL('image/jpeg',0.92)}})()")
            ff.stdin.write(base64.b64decode(d.split(',', 1)[1]))
        ff.stdin.close(); ff.wait()
        print('ok', f.name, n, 'Bilder')
    if errs: print('FEHLER:', *errs[:5], sep='\n')
    b.close()
