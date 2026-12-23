// Lo pequeño que usan todas las pantallas: números, barras, dibujos de línea y fechas.
import { fecha } from '../simulacion/tiempo.js';

export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const num = (v, d = 0) => Number(v).toLocaleString('es-ES', { maximumFractionDigits: d, minimumFractionDigits: d, useGrouping: 'always' }).replace('-', '−');
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const dia = (mes) => { const f = fecha(mes); return `${f.d} de ${MESES[f.m - 1]} de ${f.a}`; };
export const mesDe = (mes) => { const f = fecha(mes); return `${MESES[f.m - 1]} de ${f.a}`; };
export const lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const barra = (v, c = '', marca) => `<span class="medidor ${c}"><i style="width:${lim(v).toFixed(1)}%"></i>${marca === undefined ? '' : `<b style="left:${lim(marca).toFixed(1)}%"></b>`}</span>`;
export const tono = (v) => (v < 34 ? 'mal' : v < 56 ? 'medio' : 'bien');
// los de línea son para lo muy pequeño; lo demás va en metal
const D = {
  mirar: '<path d="M5 3l6 17 2.4-7L20 11z"/>', reloj: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', candado: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3"/>', cruz: '<path d="M6 6l12 12M18 6L6 18"/>', copo: '<path d="M12 3v18M4 7.500l16 9M20 7.500l-16 9"/>', sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
};
const METAL = { ...import.meta.glob('./iconos/*.webp', { eager: true, query: '?inline', import: 'default' }), ...import.meta.glob('../../interfaz/iconos/{gente,mundo,mirar,mercado,corazon,avion,tren,agua,calle,tranvia,grua}.webp', { eager: true, query: '?inline', import: 'default' }) }, OTRO = { animo: 'corazon' };
export const icono = (k) => { const n = OTRO[k] ?? k, m = METAL[`./iconos/${n}.webp`] ?? METAL[`../../interfaz/iconos/${n}.webp`]; return m ? `<img class="ic" src="${m}" alt="">` : `<svg viewBox="0 0 24 24" aria-hidden="true">${D[k] ?? D.mirar}</svg>`; };
/** Escudos propios: la puerta de la ciudad con las rayas del Oeste o la rueda del Este. Nada de emblemas reales. */
export const escudo = (k) => `<svg class="emblema" viewBox="0 0 80 96" aria-hidden="true"><defs><linearGradient id="e${k}" x2="0" y2="1"><stop stop-color="${['#5b7d9c', '#a34a3a', '#8a8f6a'][k]}"/><stop offset="1" stop-color="${['#22394f', '#571d18', '#40452f'][k]}"/></linearGradient></defs><path d="M4 4h72v52c0 18-16 28-36 36C20 84 4 74 4 56z" fill="url(#e${k})" stroke="#d9c691" stroke-width="3"/><path d="M8 8h64v48c0 15-14 24-32 31C22 80 8 71 8 56z" fill="none" stroke="#0006" stroke-width="2"/><g fill="#efe6cc"><path d="M14 30h52v6H14zM18 24h44v5H18zM28 17h24v6H28z"/><path d="M16 38h6v26h-6zM26 38h6v26h-6zM36 38h8v26h-8zM48 38h6v26h-6zM58 38h6v26h-6z"/><path d="M12 65h56v5H12z"/></g>${k === 0 ? '<path d="M20 74h40l-6 4H26z" fill="#efe6cc"/>' : k === 1 ? '<circle cx="40" cy="76" r="4.5" fill="none" stroke="#e8b34a" stroke-width="3" stroke-dasharray="3 2"/>' : '<path d="M24 75c8 4 24 4 32 0" stroke="#e8b34a" stroke-width="3" fill="none" stroke-dasharray="4 3"/>'}</svg>`;
/** Dos líneas en el tiempo, la tuya y la de enfrente. */
export function grafica(serie, cols, nombres, colores, alto = 96) {
  if (serie.length < 3) return ''; const p = Math.max(1, Math.floor(serie.length / 120)), s = serie.filter((_, i) => i % p === 0 || i === serie.length - 1), W = 420, vs = s.flatMap((q) => cols.map((c) => q[c])), a = Math.min(...vs), b = Math.max(...vs, a + 1), X = (i) => 30 + (i / (s.length - 1)) * (W - 100), Y = (v) => alto - 16 - ((v - a) / (b - a)) * (alto - 28), y0 = fecha(s[0][0]).a, y1 = fecha(s.at(-1)[0]).a;
  let ult = cols.map((c) => Y(s.at(-1)[c])); if (ult.length > 1 && Math.abs(ult[0] - ult[1]) < 13) { const m = (ult[0] + ult[1]) / 2, z = ult[0] <= ult[1] ? -7 : 7; ult = [m + z, m - z]; }
  return `<svg class="grafica" viewBox="0 0 ${W} ${alto}" role="img" aria-label="${esc(nombres.join(' y '))}, de ${y0} a ${y1}"><path class="eje" d="M30 ${alto - 16}H${W - 70}M30 12H${W - 70}"/><text x="26" y="${alto - 13}" text-anchor="end">${num(a)}</text><text x="26" y="16" text-anchor="end">${num(b)}</text><text x="30" y="${alto - 2}">${y0}</text><text x="${W - 70}" y="${alto - 2}" text-anchor="end">${y1}</text>${cols.map((c, k) => `<path d="M${s.map((q, i) => `${X(i).toFixed(1)} ${Y(q[c]).toFixed(1)}`).join('L')}" stroke="${colores[k]}" fill="none" stroke-width="2.4"/><text x="${W - 64}" y="${ult[k] + 4}" fill="${colores[k]}">${esc(nombres[k])}</text>`).join('')}</svg>`;
}
