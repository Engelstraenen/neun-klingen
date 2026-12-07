"""Rendert den Code-Anime-Film headless. python3 tools/film.py [--snap 2,6,8.4,10.3,11,13] [--fps 30] [--w 1920 --h 1080] [--out vorschau]"""
import argparse, base64, pathlib, subprocess
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--snap', default=''); ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--w', type=int, default=1920); ap.add_argument('--h', type=int, default=1080); ap.add_argument('--out', default='vorschau'); ap.add_argument('--name', default='film-neun-klingen'); ap.add_argument('--page', default='film'); ap.add_argument('--len', type=float, default=14)
a = ap.parse_args(); root = pathlib.Path(__file__).resolve().parent.parent; out = root / a.out; out.mkdir(parents=True, exist_ok=True)
url = (root / f'site/{a.page}/index.html').as_uri() + '?render'
grab = "document.getElementById('c').toDataURL('image/jpeg',0.93)"
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': a.w, 'height': a.h}, device_scale_factor=1)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.wait_for_function('window.NKready === true')
    if a.snap:
        for tt in [float(x) for x in a.snap.split(',')]:
            d = pg.evaluate(f"(()=>{{NKfilm({tt});return {grab}}})()"); (out / f'f-{tt:05.2f}.jpg').write_bytes(base64.b64decode(d.split(',', 1)[1]))
    else:
        f = out / f'{a.name}.mp4'
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(a.fps), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'slow', '-movflags', '+faststart', str(f)], stdin=subprocess.PIPE)
        for i in range(int(a.len * a.fps)):
            d = pg.evaluate(f"(()=>{{NKfilm({i}/{a.fps});return {grab}}})()"); ff.stdin.write(base64.b64decode(d.split(',', 1)[1]))
        ff.stdin.close(); ff.wait(); print('ok', f)
    if errs: print('FEHLER', *errs[:5], sep='\n')
    b.close()
