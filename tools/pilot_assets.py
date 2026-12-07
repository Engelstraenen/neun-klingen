# Panels -> Web: geschärft (Unsharp), WebP Desktop 2560 + Handy 1280, Tiefenkarte 1024. Nur neue/geänderte Panels.
# ~/Library/Caches/depth-anything/venv/bin/python tools/pilot_assets.py
import os, sys, subprocess
from PIL import Image, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'medien/panels'); DST = os.path.join(ROOT, 'site/pilot/assets')
os.makedirs(DST, exist_ok=True)
todo_depth = []
for f in sorted(os.listdir(SRC)):
    if not f.endswith('.png'): continue
    pid = f[:-4].lower(); src = os.path.join(SRC, f); out = os.path.join(DST, pid + '.webp')
    if os.path.exists(out) and os.path.getmtime(out) > os.path.getmtime(src): continue
    im = Image.open(src).convert('RGB').filter(ImageFilter.UnsharpMask(radius=1.6, percent=70, threshold=2))
    im.save(out, 'WEBP', quality=86, method=6)
    im.resize((1280, round(1280 * im.height / im.width)), Image.LANCZOS).save(os.path.join(DST, pid + '-m.webp'), 'WEBP', quality=84, method=6)
    todo_depth += [src, os.path.join(DST, pid + '-d.png')]
    print('bild', pid, im.size, flush=True)
if todo_depth:
    subprocess.run([sys.executable, os.path.expanduser('~/Library/Caches/depth-anything/depth.py')] + todo_depth, check=True)
    for d in todo_depth[1::2]:
        Image.open(d).save(d[:-4] + '.webp', 'WEBP', quality=90); os.remove(d)
print('fertig')
