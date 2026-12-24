// Convierte una vista de la partida en ilustración de periódico: grabado a buril o, desde 1904, foto de puntos. Dibujo propio, sin imágenes ajenas.
/** modo: 'buril' | 'puntos'. Devuelve otra imagen en data URL. */
function entinta(img, modo, W = 960) {
  const H = Math.round((W * img.naturalHeight) / img.naturalWidth), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = W; c.height = H; g.drawImage(img, 0, 0, W, H);
  const I = g.getImageData(0, 0, W, H), d = I.data, L = new Float32Array(W * H), h = new Uint32Array(256); for (let i = 0; i < L.length; i++) { L[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; h[L[i] | 0]++; }
  let a = 0, b = 255, s = 0; while ((s += h[a]) < L.length * .02) a++; s = 0; while ((s += h[b]) < L.length * .03) b--; const k = 1 / Math.max(30, b - a), tinta = [43, 36, 27], papel = [233, 223, 198];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, v = Math.min(1, Math.max(0, (L[i] - a) * k)), t = Math.pow(v, .85); let n;
    const bx = x > 1 && x < W - 2 ? Math.abs(L[i + 2] - L[i - 2]) : 0, by = y > 1 && y < H - 2 ? Math.abs(L[i + 2 * W] - L[i - 2 * W]) : 0, borde = Math.min(1, Math.max(0, (bx + by - 26) / 60));
    if (modo === 'puntos') { const u = (x + y) * .7071 / 4.6, w = (x - y) * .7071 / 4.6, p = (Math.cos(u * 6.2832) + Math.cos(w * 6.2832)) * .25 + .5; n = Math.min(1, Math.max(0, (p - (1 - t) * 1.02 + .02) * 5 + .5)); n = 1 - Math.min(1, (1 - n) + borde * .25); }
    else { // buril: líneas que engordan con la sombra; en lo oscuro se cruzan
      const on = Math.sin(x * .021) * 1.6 + Math.sin(y * .013 + x * .006) * 2, l1 = .5 + .5 * Math.sin((y + on + v * 5) * 1.32), l2 = .5 + .5 * Math.sin((x * .8 + y * .62) * 1.25), g1 = Math.min(1, Math.max(0, (l1 - (.92 - t * 1.02)) * 4)), g2 = t < .42 ? Math.min(1, Math.max(0, (l2 - (.62 - t * 1.500)) * 4)) : 1; n = Math.min(g1, g2) * (1 - borde * .9); }
    for (let q = 0; q < 3; q++) d[i * 4 + q] = tinta[q] + (papel[q] - tinta[q]) * n; d[i * 4 + 3] = 255;
  }
  g.putImageData(I, 0, 0); return c.toDataURL('image/jpeg', .86);
}
const hechas = new Map();
/** La imagen ya entintada, si está hecha: evita el parpadeo al repintar una hoja. */
export const entintada = (clave, m = 'buril') => hechas.get(m + clave);
/** Pasa por la tinta las imágenes con data-tinta que haya dentro de un nodo. */
export function entintar(nodo) {
  for (const n of nodo.querySelectorAll('img[data-tinta]')) { const m = n.dataset.tinta, src = n.src, k = m + (n.dataset.clave ?? src.length + src.slice(-90)), pon = () => { let r = hechas.get(k); if (!r) { r = entinta(n, m, +n.dataset.ancho || 960); hechas.set(k, r); if (hechas.size > 40) hechas.delete(hechas.keys().next().value); } n.removeAttribute('data-tinta'); n.src = r; }; if (n.complete && n.naturalWidth) pon(); else n.addEventListener('load', pon, { once: true }); }
}
