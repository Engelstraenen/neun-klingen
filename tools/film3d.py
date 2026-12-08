"""Rendert den three.js-Film headless. python3 tools/film3d.py [--snap 1,5,9] [--fps 30] [--w 1920 --h 1080] [--sek 14] [--name 8-film3d]"""
import argparse, base64, pathlib, subprocess, threading, functools, http.server, socket
from playwright.sync_api import sync_playwright
ap = argparse.ArgumentParser(); ap.add_argument('--snap', default=''); ap.add_argument('--fps', type=int, default=30)
ap.add_argument('--w', type=int, default=1920); ap.add_argument('--h', type=int, default=1080); ap.add_argument('--sek', type=float, default=14)
ap.add_argument('--out', default='vorschau'); ap.add_argument('--name', default='8-film3d'); ap.add_argument('--page', default='film3d'); ap.add_argument('--q', default=''); ap.add_argument('--start', type=float, default=0)
a = ap.parse_args(); root = pathlib.Path(__file__).resolve().parent.parent; out = root / a.out; out.mkdir(parents=True, exist_ok=True)
s0 = socket.socket(); s0.bind(('127.0.0.1', 0)); port = s0.getsockname()[1]; s0.close()
Hd = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root / 'site')); Hd.log_message = lambda *x: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), Hd); threading.Thread(target=srv.serve_forever, daemon=True).start()
grab = "document.getElementById('stage').toDataURL('image/jpeg',0.93)"
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': a.w, 'height': a.h}, device_scale_factor=1)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(f'http://127.0.0.1:{port}/{a.page}/index.html?render'+(('&'+a.q) if a.q else '')); pg.wait_for_function('window.NKready === true', timeout=30000)
    if a.snap:
        for tt in [float(x) for x in a.snap.split(',')]:
            d = pg.evaluate(f"(()=>{{NKfilm({tt});return {grab}}})()"); (out / f'f{a.q}-{tt:05.2f}.jpg').write_bytes(base64.b64decode(d.split(',', 1)[1]))
    else:
        f = out / f'{a.name}.mp4'
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', str(a.fps), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'slow', '-movflags', '+faststart', str(f)], stdin=subprocess.PIPE)
        for i in range(int(a.sek * a.fps)):
            d = pg.evaluate(f"(()=>{{NKfilm({a.start}+{i}/{a.fps});return {grab}}})()"); ff.stdin.write(base64.b64decode(d.split(',', 1)[1]))
        ff.stdin.close(); ff.wait()
        ton = root / 'site' / 'pilot' / 'ton.m4a'   # Tonspur aus tools/ton.py
        if a.start == 0 and ton.exists():
            tmp = out / f'{a.name}-ton.mp4'
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(f), '-i', str(ton), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', str(tmp)], check=True)
            tmp.replace(f)
        print('ok', f)
    if errs: print('FEHLER', *errs[:8], sep='\n')
    b.close()
srv.shutdown()
