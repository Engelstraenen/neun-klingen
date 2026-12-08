// RYU · Vektor-Fassung — jedes Panel ist eine SVG-Datei aus reinen Tuschepfaden (keine Pixelbilder).
// Die Pfade werden zur Laufzeit in der passenden Auflösung gerastert und an den Pilot-Motor übergeben.
const big = Math.min(innerWidth, innerHeight) >= 700;
const RW = big ? 2560 : 1600, RH = RW * 9 / 16;
function raster(url, w, h, blur = 0) {
  return new Promise((res) => {
    const im = new Image(); im.decoding = 'async';
    im.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); if (blur) g.filter = `blur(${blur}px)`; g.drawImage(im, 0, 0, w, h); res(c); };
    im.onerror = () => res(null); im.src = url;
  });
}
async function one(THREE, id) {
  const n = id.toLowerCase();
  const [a, b, t] = await Promise.all([raster(`svg/${n}.svg?v=4`, RW, RH), raster(`svg/${n}-d.svg?v=4`, 1024, 576), raster(`svg/${n}-t.svg?v=4`, 960, 540, 5)]);
  if (!a) return null;
  const img = new THREE.CanvasTexture(a); img.colorSpace = THREE.SRGBColorSpace; img.anisotropy = 4; img.generateMipmaps = true;
  return { img, dep: b ? new THREE.CanvasTexture(b) : null, part: t ? new THREE.CanvasTexture(t) : null };
}
// Die ersten zwei Panels vor dem Start, der Rest in Filmreihenfolge im Hintergrund (Seite startet schnell).
// Beim Rendern (?render) wird alles abgewartet.
export async function loadVectors(THREE, ids, put) {
  const all = new URLSearchParams(location.search).has('render');
  const first = all ? ids : ids.slice(0, 2), rest = all ? [] : ids.slice(2);
  await Promise.all(first.map(async (id) => { const v = await one(THREE, id); if (v) put(id, v); }));
  (async () => { for (const id of rest) { const v = await one(THREE, id); if (v) put(id, v); } })();
  return {};
}
