"""Kurzprüfung Handy/Desktop: Querscroll, Konsolenfehler, Tipp-Flächen der Stil-Knöpfe."""
import pathlib, sys
from playwright.sync_api import sync_playwright
u = sys.argv[1] if len(sys.argv) > 1 else (pathlib.Path(__file__).resolve().parent.parent / 'site/index.html').as_uri()
with sync_playwright() as p:
    b = p.chromium.launch()
    for vp in [(390, 844), (360, 740), (430, 932), (844, 390), (1280, 800), (1920, 1080)]:
        pg = b.new_page(viewport={'width': vp[0], 'height': vp[1]})
        e = []; pg.on('pageerror', lambda x: e.append(str(x)))
        pg.goto(u); pg.wait_for_timeout(1200)
        r = pg.evaluate("""(()=>{const b=[...document.querySelectorAll('button,.bar')].map(x=>x.getBoundingClientRect());
          return {ox:document.documentElement.scrollWidth>innerWidth, small:b.filter(r=>r.height<44||r.width<44).length,
          off:b.filter(r=>r.right>innerWidth+1||r.bottom>innerHeight+1).length}})()""")
        print(vp, r, 'Fehler:', len(e))
    b.close()
