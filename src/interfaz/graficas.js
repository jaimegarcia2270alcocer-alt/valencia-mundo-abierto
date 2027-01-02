// Gráficas del historial: eje con los años, máximo y mínimo, y la cifra exacta de cada mes al pasar el ratón o el dedo.
import { esc, num, pts } from './formato.js';

const FORMATO = { num: (v) => num(v, Math.abs(v) < 10 && v % 1 ? 1 : 0), pct: (v) => `${num(v, 1)} %`, pts: (v) => pts(v), mil: (v) => pts(v * 1000), uni: (v) => pts(v / 1000), dec: (v) => num(v, 2) };
const FECHA = 13;
/** El año de la ciudad en ese mes; en partidas viejas, cuánto hace. */
const cuando = (h, ahora) => (h[FECHA] !== undefined ? `${Math.floor(h[FECHA] / 12)}` : `hace ${num(ahora - h[0])} meses`);

/** i: columna del historial. formato: una clave de FORMATO. */
export function evolucion(P, i, titulo, formato = 'num', { mini = false } = {}) {
  const H = P.historia.filter((h) => h[i] !== undefined && h[i] !== null); if (H.length < 2) return mini ? '' : '<p class="nota">La gráfica aparecerá cuando pasen un par de meses.</p>';
  const V = H.map((h) => h[i]), f = FORMATO[formato], min = Math.min(...V), max = Math.max(...V), r = max - min || 1, t0 = H[0][0], T = H.at(-1)[0] - t0 || 1, x = (h) => ((h[0] - t0) / T) * 300, y = (v) => 66 - ((v - min) / r) * 58;
  const p = H.map((h, j) => `${x(h).toFixed(1)},${y(V[j]).toFixed(1)}`), cero = min < 0 && max > 0 ? `<line class="cero" x1="0" x2="300" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}"/>` : '';
  const svg = `<svg viewBox="0 0 300 72" preserveAspectRatio="none" role="img" aria-label="${esc(titulo)}: de ${f(V[0])} a ${f(V.at(-1))}">${cero}<polygon points="0,72 ${p.join(' ')} 300,72"/><polyline points="${p.join(' ')}"/><line class="guia" y1="0" y2="72" visibility="hidden"/></svg>`;
  if (mini) return `<figure class="grafica mini">${svg}<div class="eje"><span>${cuando(H[0], H.at(-1)[0])}</span><span>ahora</span></div></figure>`;
  const datos = JSON.stringify(H.map((h, j) => [+x(h).toFixed(1), +y(V[j]).toFixed(1), V[j], cuando(h, H.at(-1)[0])])), medio = H.reduce((a, h) => (Math.abs(x(h) - 150) < Math.abs(x(a) - 150) ? h : a));
  return `<figure class="grafica" data-f="${formato}" data-p='${datos}'><figcaption><span>${titulo}</span><output>${f(V.at(-1))}</output></figcaption><div class="lienzo">${svg}<i class="techo">${f(max)}</i><i class="suelo">${f(min)}</i></div><div class="eje"><span>${cuando(H[0], H.at(-1)[0])}</span>${H.length > 12 ? `<span>${cuando(medio, H.at(-1)[0])}</span>` : ''}<span>ahora</span></div></figure>`;
}

export function animarGraficas(doc = document) {
  let de = null;
  const suelta = () => { if (!de) return; const d = JSON.parse(de.dataset.p).at(-1); de.querySelector('output').textContent = FORMATO[de.dataset.f](d[2]); de.querySelector('.guia').setAttribute('visibility', 'hidden'); de = null; };
  const mira = (e) => {
    const g = e.target.closest?.('.grafica[data-p]'); if (g !== de) suelta(); if (!g) return; de = g;
    const c = g.querySelector('svg').getBoundingClientRect(), x = ((e.clientX - c.left) / c.width) * 300, d = JSON.parse(g.dataset.p).reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a)), l = g.querySelector('.guia');
    l.setAttribute('x1', d[0]); l.setAttribute('x2', d[0]); l.setAttribute('visibility', 'visible'); g.querySelector('output').textContent = `${d[3]}: ${FORMATO[g.dataset.f](d[2])}`;
  };
  doc.addEventListener('pointermove', mira); doc.addEventListener('pointerdown', mira);
}
