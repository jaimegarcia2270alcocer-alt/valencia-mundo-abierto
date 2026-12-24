// El plano de transportes: las líneas de metro y tren sobre el mapa, con lo que está abierto, cortado o a oscuras en cada momento.
import { LINEAS, lugar, parada, paradas, tranvias, trozo } from '../simulacion/lineas.js';
import { EDIFICIOS as E } from '../simulacion/catalogo.js';
import { vale } from '../simulacion/partida.js';
import { esc, num } from './util.js';

const DICE = { fantasma: 'los trenes pasan sin parar', cerrada: 'cerrada', agua: 'inundada desde 1945', paso: 'solo para cruzar, con papeles' };
const pinta = (a) => { let d = ''; for (let i = 0; i < a.length; i += 2) d += `${i ? 'L' : 'M'}${a[i]} ${-a[i + 1]}`; return `${d}z`; };
let fijo = '';
/** Lo que no cambia: río, parques y nada más. */
const fondo = (M) => (fijo ||= `<path class="parque" d="${M.parques.map((q) => q[1].flat().map(pinta).join('')).join('')}"/><path class="rio" fill-rule="evenodd" d="${M.agua.map((q) => q.map(pinta).join('')).join('')}"/>`);
/** Vecinos que tienen una parada abierta a menos de diez minutos andando. */
function aMano(P, L) { let si = 0, todos = 0; for (const p of P.red.parcelas.values()) { const n = p.obra || p.d > 1 ? 0 : (E[p.k]?.casa ?? 0) * vale(p); if (!n) continue; todos += n; if (L.some((q) => (q.e === 'abierta' || q.e === 'paso') && Math.hypot(q.x - p.x, q.y - p.y) < 210)) si += n; } return todos ? si / todos : 0; }

export function lineas(P, capa) {
  const M = P.mapa, [x0, y0, x1, y1] = M.limite, L = paradas(P), fan = L.filter((q) => q.l.some((x) => x.e === 'fantasma')), mal = L.filter((q) => q.e === 'cerrada' || q.e === 'agua'), T = tranvias(P), muro = !P.unida && P.muro === 1;
  const calles = (l) => l.map((t) => { const a = P.red.nodos.get(t.a), b = P.red.nodos.get(t.b); return `M${a.x | 0} ${-a.y | 0}L${b.x | 0} ${-b.y | 0}`; }).join('');
  const via = LINEAS.map((q) => q.p.slice(0, -1).map((n, i) => { const e = trozo(P, q, i); if (e === 'sin') return ''; const a = lugar(n), b = lugar(q.p[i + 1]); return `<path class="v ${e} ${q.clase}" stroke="${q.color}" d="M${a.x | 0} ${-a.y | 0}L${b.x | 0} ${-b.y | 0}"/>`; }).join('')).join('');
  const NOTA = new Set(['Zoologischer Garten', 'Friedrichstraße', 'Alexanderplatz', 'Potsdamer Platz', 'Ostkreuz', 'Leopoldplatz', 'Hermannplatz', 'Gesundbrunnen', 'Schönhauser Allee', 'Hallesches Tor', 'Nollendorfplatz', 'Warschauer Straße']);
  const est = L.map((q) => { const e = q.l.some((x) => x.e === 'fantasma') && q.e !== 'paso' && q.l.every((x) => x.e !== 'abierta') ? 'fantasma' : q.e; return `<g class="p ${e}" data-a="mira" data-v="${q.x | 0}:${q.y | 0}"><title>${esc(q.n)}: ${q.l.map((x) => `${x.L.id}${DICE[x.e] ? `, ${DICE[x.e]}` : ''}`).join('; ')}</title><circle cx="${q.x | 0}" cy="${-q.y | 0}" r="${q.l.length > 1 ? 25 : 18}"/>${NOTA.has(q.n) ? `<text x="${q.x + (q.x > 1500 ? -34 : 34) | 0}" y="${-q.y + 62 | 0}" ${q.x > 1500 ? 'text-anchor="end"' : ''}>${esc(q.n)}</text>` : ''}</g>`; }).join('');
  const s = aMano(P, L), texto = P.unida ? 'Las dos mitades vuelven a compartir trenes. Lo que se abrió en una noche tardará años en estar cosido.' : muro ? `Hay ${fan.length} estaciones a oscuras. Los trenes del Oeste cruzan por debajo del Este sin parar, despacio y con alguien vigilando en el andén.` : L.some((q) => q.l.some((x) => x.e === 'agua')) ? 'El túnel de norte a sur se inundó en 1945. Se está sacando el agua. No hay fecha.' : 'Un solo plano para las dos mitades. El tren no pregunta de qué lado es usted; el revisor, a veces.';
  return `<p>${texto}</p><div class="plano-tren"><svg viewBox="${x0} ${-y1} ${x1 - x0} ${y1 - y0}" role="img" aria-label="Plano de líneas">${fondo(M)}<path class="calle" d="${calles([...P.red.tramos.values()])}"/><path class="tranvia" d="${calles(T)}"/>${P.unida ? '' : `<path class="linde ${muro ? 'muro' : ''}" d="${M.frontera.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${-y}`).join('')}"/>`}${via}${est}</svg></div>
<div class="leyenda">${LINEAS.filter((q) => q.p.some((_, i) => parada(P, q, i) !== 'sin')).map((q) => `<span><i style="background:${q.color}"></i><b>${q.id}</b> ${q.nombre}</span>`).join('')}<span><i class="t"></i><b>Tranvía</b> ${T.length ? `${num(T.reduce((n, t) => n + t.largo, 0) / 320, 1)} km de vía` : 'aún no hay'}</span></div>
<p>${s > 0 ? `De cada cien vecinos, ${Math.round(s * 100)} tienen una parada abierta cerca.` : 'Nadie vive todavía cerca de una parada.'}</p>${fan.length ? `<p><b>Se pasa sin parar:</b> ${fan.map((q) => esc(q.n)).join(', ')}.</p>` : ''}${mal.length ? `<p><b>Cerradas:</b> ${mal.map((q) => esc(q.n)).join(', ')}.</p>` : ''}
<div class="acciones"><button data-a="verlineas" aria-pressed="${!!capa}">${capa ? 'Quitarlas de la ciudad' : 'Verlas sobre la ciudad'}</button></div><small>Trazado aproximado, con los nombres de hoy. Un punto lleva a su sitio.</small>`;
}
