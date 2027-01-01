// Textos y dibujos que se repiten en toda la interfaz.
export const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const num = (v, d = 0) => Number(v).toLocaleString('es-ES', { maximumFractionDigits: d, minimumFractionDigits: d, useGrouping: 'always' }).replace('-', '−');
/** La partida cuenta en miles de pesetas de 1964. Se enseñan en euros de 2026 (lo que compraban entonces, según el IPC) o en pesetas. */
export const EURO = 235; // euros de 2026 por cada mil pesetas de 1964
let moneda = 'eur'; try { moneda = localStorage.getItem('esto-lo-arreglo-yo-moneda') ?? 'eur'; } catch { /* sin memoria: euros */ }
export const enEuros = () => moneda === 'eur';
export const ponMoneda = (m) => { moneda = m; try { localStorage.setItem('esto-lo-arreglo-yo-moneda', m); } catch { /* da igual */ } };
const redondo = (e) => (e >= 1e4 ? Math.round(e / 100) * 100 : e >= 1000 ? Math.round(e / 10) * 10 : Math.round(e));
export const pts = (v, signo = false) => {
  const s = signo && v > 0 ? '+' : '', a = Math.abs(v), menos = v < 0 ? '−' : '';
  if (moneda === 'eur') { const e = a * EURO; return e >= 1e6 ? `${s}${menos}${num(e / 1e6, e < 1e8 ? 1 : 0)} M €` : `${s}${menos}${num(redondo(e))} €`; }
  return a >= 1000 ? `${s}${num(v / 1000, a < 1e5 ? 1 : 0)} M pts` : a < 10 && a % 1 ? `${s}${menos}${num(Math.round(a * 100) * 10)} pts` : `${s}${num(Math.round(v))}${Math.round(v) ? '.000' : ''} pts`;
};
/** Precio de un kilo, a partir de miles de pesetas por tonelada. */
export const kilo = (v) => (moneda === 'eur' ? `${num((v * EURO) / 1000, 2)} €` : `${num(v, 1)} pts`);
/** Cambia a la moneda elegida las cantidades en pesetas escritas dentro de un texto fijo. */
export const enMoneda = (t) => (moneda === 'eur' ? t.replace(/(\d[\d.]*)(?: millones de)?\s(?:pts|pesetas)(?![\wáéíóú])/g, (todo, n) => { const v = +n.replaceAll('.', '') / 1000; return pts(todo.includes('millones') ? v * 1e6 : v); }) : t);
export const conPrecio = (t) => t.replace(/\((\+?)([\d.]+)\)/, (_, s, n) => `(${s}${pts(+n.replaceAll('.', ''))})`);

const D = {
  ampliar: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', encoger: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>', menos: '<path d="M5 12h14"/>', mas: '<path d="M5 12h14M12 5v14"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  gente: '<path d="M9 11a3.500 3.500 0 100-7 3.500 3.500 0 000 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 010 6.300M18 14.300c2.300.8 3.500 2.800 3.500 5.700"/>', dinero: '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM9.500 17V7h3.500a3 3 0 010 6H9.500M7.500 10h8"/>', maletin: '<path d="M3 8h18v11H3zM9 8V5h6v3M3 13h18"/>', corazon: '<path d="M12 20C5 15 3 11.500 3 8.500A4.500 4.500 0 0112 7a4.500 4.500 0 019 1.500c0 3-2 6.500-9 11.500z"/>', toro: '<path d="M4 21h16M6 21V10M18 21V10M10 21v-6h4v6M4 10h16L12 4z"/>',
  mirar: '<path d="M5 3l14 9-6 1.5L10 20z"/>',
  calle: '<path d="M8 3L4 21M16 3l4 18M12 4v3m0 4v3m0 4v3"/>',
  casas: '<path d="M3 11l9-7 9 7M6 9.5V20h12V9.5M10 20v-6h4v6"/>',
  tienda: '<path d="M4 9l1.5-5h13L20 9M4 9h16M4 9c0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0M6 12v8h12v-8"/>',
  taller: '<path d="M3 20V10l6 4v-4l6 4V4h4v16z"/>',
  huerta: '<path d="M12 21V11M12 11c0-5-3-7-8-7 0 5 3 7 8 7zM12 14c0-4 3-6 8-6 0 4-3 6-8 6z"/>',
  quitar: '<path d="M5 5l14 14M19 5L5 19"/>',
  servicio: '<path d="M4 21V8l8-5 8 5v13M9 21v-6h6v6M12 7v4M10 9h4"/>',
  agua: '<path d="M12 3c-4 6-6 8-6 11.500a6 6 0 0012 0C18 11 16 9 12 3zM9 15a3 3 0 003 3"/>',
  luz: '<path d="M13 2L5 14h6l-1 8 9-12h-6z"/>',
  terreno: '<path d="M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3zM9 4v13M15 7v13"/>',
  avance: '<path d="M12 3l2.700 5.600 6.100.8-4.500 4.200 1.100 6.100L12 16.800 6.600 19.700l1.100-6.100L3.200 9.400l6.100-.8z"/>',
  sonido: '<path d="M4 9v6h4l5 4V5L8 9zM16 9c1.500 1.500 1.500 4.500 0 6M18.500 6.500c3 3 3 8 0 11"/>',
  silencio: '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>',
  bus: '<path d="M5 17V6c0-2 2-2 7-2s7 0 7 2v11zM5 12h14M8 17v2.5M16 17v2.5"/>',
  derribar: '<path d="M4 20h16M6 20l2-9 4 3 3-7 4 5-1 8M14 3l-3 3"/>',
  economia: '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>',
  politica: '<path d="M12 4v5M12 9H6v4M12 9h6v4M6 13v3M18 13v3M9.500 4h5M3.500 16h5v4h-5zM15.500 16h5v4h-5z"/>',
  trafico: '<path d="M8 3h8v18H8zM12 7.200v.1M12 12v.1M12 16.800v.1"/>',
  mundo: '<path d="M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  historia: '<path d="M4 5c4-1 6 0 8 1.500C14 5 16 4 20 5v14c-4-1-6 0-8 1.500C10 19 8 18 4 19zM12 6.500V20"/>',
  partida: '<path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6"/>',
};
export const icono = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${D[k]}</svg>`;

/** Línea sencilla para la evolución de un dato. */
export function grafica(valores, titulo) {
  if (valores.length < 2) return '<p class="nota">La gráfica aparecerá cuando pasen un par de meses.</p>';
  const min = Math.min(...valores), max = Math.max(...valores), r = max - min || 1, p = valores.map((v, i) => `${((i / (valores.length - 1)) * 300).toFixed(1)},${(66 - ((v - min) / r) * 58).toFixed(1)}`);
  return `<figure class="grafica"><figcaption>${titulo}: entre ${num(min)} y ${num(max)}</figcaption><svg viewBox="0 0 300 72" preserveAspectRatio="none" role="img" aria-label="${titulo}: de ${num(valores[0])} a ${num(valores.at(-1))}"><polygon points="0,72 ${p.join(' ')} 300,72"/><polyline points="${p.join(' ')}"/></svg></figure>`;
}
export const barra = (v, clase = '') => `<span class="medidor ${clase}"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></span>`;

/** Los sumandos de una cifra, del que más pesa al que menos. malo: cuando sumar es lo malo. Al tocar uno vas a donde se arregla. */
export const motivos = (l, malo = false) => { const f = l.filter((m) => m.nombre && Math.abs(m.v) >= 0.8).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)).slice(0, 6); return f.length ? `<div class="motivos">${f.map((m) => { const c = m.v > 0 === malo ? 'mal' : 'bien', t = `${m.nombre}<b>${m.v > 0 ? '+' : '−'}${Math.round(Math.abs(m.v)) || 1}</b>`; return m.ir ? `<button class="${c}" data-a="ir" data-v="${m.ir}">${t}</button>` : `<span class="${c}">${t}</span>`; }).join('')}</div>` : ''; };
