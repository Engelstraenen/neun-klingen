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
        t = tones[i]; cols.append(f'#{t:02x}{t:02x}{max(0, t - 3):02x}')
    # Rot in drei Tönen
    rv = r[red]
    rq = np.quantile(rv, [0.33, 0.66]) if rv.size else [0, 0]
    for th, col in [(0, '#5c0d0f'), (rq[0], '#8e1316'), (rq[1], '#c41e22')]:
        masks.append((red & (r >= th)).astype(np.uint8) * 255); cols.append(col)
    bg = tones[-1]
    body = layers(masks, cols, eps, 6)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" shape-rendering="geometricPrecision">'
            f'<rect width="{W}" height="{H}" fill="#{bg:02x}{bg:02x}{bg:02x}"/>' + ''.join(body) + '</svg>')


def depth_svg(dimg, n=10):
    d = cv2.resize(cv2.cvtColor(dimg, cv2.COLOR_BGR2GRAY), (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    d = cv2.GaussianBlur(d, (0, 0), 3)
    masks, cols = [], []
    for i in range(1, n):
        th = int(255 * i / n); masks.append((d >= th).astype(np.uint8) * 255); v = int(255 * (i + 0.5) / n); cols.append(f'#{v:02x}{v:02x}{v:02x}')
    body = layers(masks, cols, 1.5, 20)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W // 2} {H // 2}" width="{W // 2}" height="{H // 2}">'
            f'<rect width="{W // 2}" height="{H // 2}" fill="#0d0d0d"/>' + ''.join(body) + '</svg>')


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('ids', nargs='*'); ap.add_argument('--stufen', type=int, default=9); ap.add_argument('--eps', type=float, default=0.9)
    a = ap.parse_args(); OUT.mkdir(parents=True, exist_ok=True)
    ids = a.ids or [f'P{i:02d}' for i in range(1, 12)]
    for pid in ids:
        img = cv2.imread(str(SRC / f'{pid}.png'))
        svg = color_svg(img, a.stufen, a.eps); (OUT / f'{pid.lower()}.svg').write_text(svg)
        dimg = cv2.imread(str(DEP / f'{pid.lower()}-d.webp'))
        dsv = depth_svg(dimg); (OUT / f'{pid.lower()}-d.svg').write_text(dsv)
        print(pid, f'{len(svg) / 1e6:.1f} MB', f'Tiefe {len(dsv) / 1e3:.0f} KB')
