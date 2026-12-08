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
export async function loadVectors(THREE, ids) {
  const out = {};
  await Promise.all(ids.map(async (id) => {
    const n = id.toLowerCase();
    const [a, b, t] = await Promise.all([raster(`svg/${n}.svg?v=3`, RW, RH), raster(`svg/${n}-d.svg?v=3`, 1024, 576), raster(`svg/${n}-t.svg?v=3`, 960, 540, 5)]);
    if (!a) return;
    const img = new THREE.CanvasTexture(a); img.colorSpace = THREE.SRGBColorSpace; img.anisotropy = 4; img.generateMipmaps = true;
    out[id] = { img, dep: b ? new THREE.CanvasTexture(b) : null, part: t ? new THREE.CanvasTexture(t) : null };
  }));
  return out;
}
