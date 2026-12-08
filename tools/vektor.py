"""Wandelt Panels in reine Vektor-Tusche (SVG-Pfade) um. Kein Pixelbild bleibt übrig.
Tonstufen (Grau) werden als gestapelte Flächen gesetzt, Rot als eigene Ebenen, Kanten als geglättete Kurven.
python3 tools/vektor.py [P01 P02 ...] [--stufen 9] [--eps 0.9]
Ausgabe: site/pilot-vektor/svg/pXX.svg (Farbe) und pXX-d.svg (Tiefe, aus der Tiefenkarte)."""
import argparse, pathlib, cv2, numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'medien' / 'panels'
DEP = ROOT / 'site' / 'pilot' / 'assets'
OUT = ROOT / 'site' / 'pilot-vektor' / 'svg'
W, H = 1920, 1080


# Farbpalette exakt aus den Figurenblättern (referenz/ryu-sheet, maskenkrieger-sheet, mei-sheet)
PAL = ['#0D0D10', '#161616', '#1F2328', '#2A2A2E', '#3A3F44', '#6B6D72', '#6B6F74', '#7B7F86', '#DBD2C8']   # #A89B8B ist Hautton, nicht Welt
REDS = ['#7A1F24', '#7A1F24', '#B24A4A']


def _lum(h):
    r, g, b = (int(h[i:i + 2], 16) for i in (1, 3, 5)); return 0.299 * r + 0.587 * g + 0.114 * b


def pal_color(t):
    """Grauwert 0..255 -> Farbe auf der Palettenlinie (zwischen den zwei Referenzfarben gleicher Helligkeit gemischt)."""
    st = sorted(PAL, key=_lum); ls = [_lum(h) for h in st]
    if t <= ls[0]: return st[0]
    if t >= ls[-1]: return st[-1]
    i = next(i for i in range(len(ls) - 1) if ls[i] <= t <= ls[i + 1]); k = (t - ls[i]) / (ls[i + 1] - ls[i] + 1e-9)
    a = [int(st[i][j:j + 2], 16) for j in (1, 3, 5)]; b = [int(st[i + 1][j:j + 2], 16) for j in (1, 3, 5)]
    return '#' + ''.join(f'{round(x + (y - x) * k):02x}' for x, y in zip(a, b))


def path_d(contours, hier, eps, min_area):
    """Konturen -> SVG-Pfad mit geglätteten Kurven (Löcher über evenodd)."""
    parts = []
    for c in contours:
        if cv2.contourArea(c) < min_area:
            continue
        a = cv2.approxPolyDP(c, eps, True)[:, 0, :]
        if len(a) < 3:
            continue
        # Kurven durch Mittelpunkte: weiche Pinselkanten statt Treppen
        m = (a + np.roll(a, -1, axis=0)) / 2
        s = [f'M{m[-1][0]:.0f} {m[-1][1]:.0f}']
        for i in range(len(a)):
            s.append(f'Q{a[i][0]} {a[i][1]} {m[i][0]:.0f} {m[i][1]:.0f}')
        parts.append(''.join(s) + 'Z')
    return ''.join(parts)


def layers(mask_stack, colors, eps, min_area):
    out = []
    for mask, col in zip(mask_stack, colors):
        mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
        cs, hier = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
        d = path_d(cs, hier, eps, min_area)
        if d:
            out.append(f'<path fill="{col}" fill-rule="evenodd" d="{d}"/>')
    return out


def color_svg(img, stufen, eps):
    img = cv2.resize(img, (W, H), interpolation=cv2.INTER_AREA)
    img = cv2.bilateralFilter(img, 7, 40, 7)
    b, g, r = [x.astype(np.int16) for x in cv2.split(img)]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    red = ((r - np.maximum(g, b)) > 38) & (r > 70)
    # Graustufen von hell nach dunkel stapeln: jede Stufe deckt alles ab, was dunkler ist als ihre Schwelle
    qs = np.quantile(gray[~red], np.linspace(0, 1, stufen + 1)[1:-1])
    tones = [int(np.median(gray[(gray >= lo) & (gray < hi) & ~red])) if ((gray >= lo) & (gray < hi) & ~red).any() else int((lo + hi) / 2)
             for lo, hi in zip([0, *qs], [*qs, 256])]
    masks, cols = [], []
    for i in range(len(qs) - 1, -1, -1):
        masks.append(((gray < qs[i]) & ~red).astype(np.uint8) * 255)
        cols.append(pal_color(tones[i]))
    # Rot in drei Tönen
    rv = r[red]
    rq = np.quantile(rv, [0.33, 0.66]) if rv.size else [0, 0]
    for th, col in [(0, REDS[0]), (rq[0], REDS[1]), (rq[1], REDS[2])]:
        masks.append((red & (r >= th)).astype(np.uint8) * 255); cols.append(col)
    bg = tones[-1]
    body = layers(masks, cols, eps, 6)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" shape-rendering="geometricPrecision">'
            f'<rect width="{W}" height="{H}" fill="{pal_color(bg)}"/>' + ''.join(body) + '</svg>')


def depth_svg(dimg, n=10):
    d = cv2.resize(cv2.cvtColor(dimg, cv2.COLOR_BGR2GRAY), (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    d = cv2.GaussianBlur(d, (0, 0), 3)
    masks, cols = [], []
    for i in range(1, n):
        th = int(255 * i / n); masks.append((d >= th).astype(np.uint8) * 255); v = int(255 * (i + 0.5) / n); cols.append(f'#{v:02x}{v:02x}{v:02x}')
    body = layers(masks, cols, 1.5, 20)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W // 2} {H // 2}" width="{W // 2}" height="{H // 2}">'
            f'<rect width="{W // 2}" height="{H // 2}" fill="#0d0d0d"/>' + ''.join(body) + '</svg>')


# Figurenzonen je Panel (x, y von oben links, 0..1): darin wird die dunkle Silhouette zur beweglichen Figur
FIG = {
    'P01': [[(.2, .27), (.31, .27), (.33, .72), (.17, .74), (.12, .55)]],
    'P02': [[(0, .03), (.76, 0), (.8, .35), (.63, .55), (.76, 1), (0, 1)]],
    'P03': [[(.15, .24), (.32, .24), (.38, .6), (.33, .96), (.09, .96), (.04, .6)]],
    'P04': [[(0, 0), (.56, 0), (.62, .55), (.76, 1), (0, 1)]],
    'P05': [[(0, .2), (.45, .08), (.75, .18), (1, .28), (1, 1), (0, 1)]],
    'P06': [[(0, 0), (.82, 0), (.82, .6), (1, .7), (1, 1), (0, 1)]],
    'P07': [[(.08, .2), (.58, .2), (.62, 1), (.05, 1)], [(.74, 0), (1, 0), (1, 1), (.7, 1)]],
    'P08': [[(0, .14), (.5, .14), (.52, 1), (0, 1)], [(.64, .1), (1, .1), (1, 1), (.62, 1)]],
    'P09': [[(.08, .1), (.56, .1), (.58, 1), (.05, 1)], [(.68, .12), (1, .12), (1, 1), (.66, 1)]],
    'P10': [[(0, 0), (.9, 0), (.92, 1), (0, 1)]],
    'P11': [[(.08, .1), (.42, .1), (.45, 1), (.05, 1)]],
}


def part_svg(img, dimg, pid=''):
    """Teile-Maske als Vektor: Rot = Stoff/Banner/Blüten (flattern), Grün = Figur im Vordergrund (atmet, wiegt),
    Blau = Silhouettenrand der Figur (Mantelsaum, Haar, Schärpe: weht stark)."""
    w, h = W // 2, H // 2
    im = cv2.resize(img, (w, h), interpolation=cv2.INTER_AREA)
    b, g, r = [x.astype(np.int16) for x in cv2.split(im)]
    red = (((r - np.maximum(g, b)) > 38) & (r > 70)).astype(np.uint8) * 255
    red = cv2.dilate(red, np.ones((3, 3), np.uint8))
    gray = cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), (0, 0), 2.5)
    near = np.zeros((h, w), np.uint8)
    for poly in FIG.get(pid, []):
        zone = np.zeros((h, w), np.uint8); cv2.fillPoly(zone, [np.array([(x * w, y * h) for x, y in poly], np.int32)], 255)
        th = np.quantile(gray[zone > 0], 0.5)                      # dunkle 60 % der Zone = Figur (Tusche-Silhouette)
        near |= ((gray <= th) & (zone > 0)).astype(np.uint8) * 255
    near = cv2.morphologyEx(near, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    near = cv2.morphologyEx(near, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(near)          # nur große Teile, keine Krümel
    near = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > 1500]).astype(np.uint8) * 255
    cs, _ = cv2.findContours(near, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)  # Löcher füllen: Figur ist ein Körper, nur der Außenrand weht
    near = cv2.drawContours(np.zeros_like(near), cs, -1, 255, -1)
    band = cv2.subtract(cv2.dilate(near, np.ones((15, 15), np.uint8)), cv2.erode(near, np.ones((11, 11), np.uint8)))
    masks = [near, band, red]; cols = ['#00ff00', '#0000ff', '#ff0000']
    body = []
    # Kanäle additiv mischen (mix-blend-mode lighten), damit Figur, Rand und Stoff sich überlagern dürfen
    for m, c in zip(masks, cols):
        cs, hier = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
        dd = path_d(cs, hier, 1.2, 12)
        if dd: body.append(f'<path fill="{c}" fill-rule="evenodd" style="mix-blend-mode:lighten" d="{dd}"/>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
            f'<rect width="{w}" height="{h}" fill="#000"/><g style="isolation:isolate">' + ''.join(body) + '</g></svg>')


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('ids', nargs='*'); ap.add_argument('--stufen', type=int, default=9); ap.add_argument('--eps', type=float, default=0.9); ap.add_argument('--nur-teile', action='store_true')
    a = ap.parse_args(); OUT.mkdir(parents=True, exist_ok=True)
    ids = a.ids or [f'P{i:02d}' for i in range(1, 12)]
    for pid in ids:
        img = cv2.imread(str(SRC / f'{pid}.png'))
        dimg = cv2.imread(str(DEP / f'{pid.lower()}-d.webp'))
        if a.nur_teile:
            t = part_svg(img, dimg, pid); (OUT / f'{pid.lower()}-t.svg').write_text(t); print(pid, f'Teile {len(t) / 1e3:.0f} KB'); continue
        svg = color_svg(img, a.stufen, a.eps); (OUT / f'{pid.lower()}.svg').write_text(svg)
        dsv = depth_svg(dimg); (OUT / f'{pid.lower()}-d.svg').write_text(dsv)
        tsv = part_svg(img, dimg, pid); (OUT / f'{pid.lower()}-t.svg').write_text(tsv)
        print(pid, f'{len(svg) / 1e6:.1f} MB', f'Tiefe {len(dsv) / 1e3:.0f} KB')
