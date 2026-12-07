"""Rendert die 3D-Anime-Stile headless als MP4 (Playwright Chromium + GPU-Emulation + ffmpeg).
python3 tools/render3d.py [stil 1-5 ...] [--fps 30] [--w 1280 --h 720] [--sek 12] [--snap 1,4,8]"""
import argparse, base64, pathlib, subprocess, threading, functools, http.server, socket
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('stile', nargs='*', type=int, default=[1, 2, 3, 4, 5])
ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--w', type=int, default=1280)
ap.add_argument('--h', type=int, default=720)
ap.add_argument('--sek', type=float, default=12)
ap.add_argument('--snap', default='')
ap.add_argument('--out', default='vorschau')
a = ap.parse_args()
root = pathlib.Path(__file__).resolve().parent.parent
out = root / a.out; out.mkdir(exist_ok=True)
names = {1: 'realismus', 2: 'cel-anime', 3: 'painterly', 4: 'seinen90', 5: 'gothic'}
s0 = socket.socket(); s0.bind(('127.0.0.1', 0)); port = s0.getsockname()[1]; s0.close()
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root / 'site'))
H.log_message = lambda *x: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{port}/anime/index.html?render'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': a.w, 'height': a.h}, device_scale_factor=1)
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(url); pg.wait_for_function('window.NKready === true', timeout=20000)
    grab = "document.getElementById('stage').toDataURL('image/jpeg',0.92)"
    for s in a.stile:
        if a.snap:
            for tt in [float(x) for x in a.snap.split(',')]:
                # Physik bis zum Zeitpunkt vorlaufen lassen
                k = int(tt * a.fps)
                for i in range(k + 1):
                    d = pg.evaluate(f"(()=>{{NKrender({s-1},{i}/{a.fps});return {grab if i == k else '0'}}})()")
                (out / f'snap-{s}-{tt:04.1f}.jpg').write_bytes(base64.b64decode(d.split(',', 1)[1]))
            print('snaps', s); continue
        f = out / f'{s}-{names[s]}.mp4'
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(a.fps), '-i', '-',
                               '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', str(f)], stdin=subprocess.PIPE)
        n = int(a.sek * a.fps)
        for i in range(n):
            d = pg.evaluate(f"(()=>{{NKrender({s-1},{i}/{a.fps});return {grab}}})()")
            ff.stdin.write(base64.b64decode(d.split(',', 1)[1]))
        ff.stdin.close(); ff.wait()
        print('ok', f.name, n, 'Bilder')
    if errs: print('FEHLER:', *errs[:8], sep='\n')
    b.close()
srv.shutdown()
