// Lo pequeño que usan todas las pantallas de Bilbao: números, fechas, iconos de metal y retratos pendientes.
import { fecha } from '../simulacion/partida.js';
export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const num = (v, d = 0) => Number(v).toLocaleString('es-ES', { maximumFractionDigits: d, minimumFractionDigits: d, useGrouping: 'always' }).replace('-', '−');
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const dia = (d) => { const f = fecha(d); return `${f.d} de ${MESES[f.m - 1]} de ${f.a}`; };
export const lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const tono = (v) => (v < 34 ? 'mal' : v < 56 ? 'medio' : 'bien');
export const medidor = (v, c = tono(v)) => `<span class="medidor ${c}"><i style="width:${lim(v).toFixed(1)}%"></i></span>`;
const L = { reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', cruz: '<path d="M6 6l12 12M18 6L6 18"/>', lluvia: '<path d="M6 13a5 5 0 01.5-10A6 6 0 0118 5a4 4 0 010 8zM8 16l-1 4M13 16l-1 4M18 16l-1 4"/>', ojo: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>' };
// Los de aquí mandan; los que no hay aquí (agua, diario de otros juegos...) no se usan.
const M = import.meta.glob('./iconos/*.webp', { eager: true, query: '?inline', import: 'default' });
const FOTO = Object.fromEntries(Object.entries(M).map(([k, v]) => [k.split('/').at(-1).slice(0, -5), v]));
export const icono = (k) => (FOTO[k] ? `<img class="ic" src="${FOTO[k]}" alt="">` : `<svg viewBox="0 0 24 24" aria-hidden="true">${L[k] ?? L.ojo}</svg>`);
/** El escudo de este juego: San Antón, su puente, la ría y una vagoneta. No es el de la villa. */
export const emblema = `<img class="emblema relieve" src="${FOTO.escudo}" alt="">`;
/** Lo que representa a la villa: San Antón hasta que se inaugura el ayuntamiento o, si solo hay teatro, el teatro. */
export const deLaVilla = (P) => { const hecha = (k, m = 0) => Object.values(P.casas).some((c) => c.k === k && !(c.q > 0) && (c.m ?? 0) >= m), a = fecha(P.dia).a; return a >= 1892 && hecha('ayuntamiento', 1) ? 'ayuntamiento' : a >= 1890 && hecha('teatro') ? 'arriaga' : 'sananton'; };
/** El puente que toque: el Vizcaya cuando está en pie. */
export const delPuente = (P) => (P.lineas.puentev?.n > 0 ? 'puentev' : 'sananton');
/** Los retratos aún no existen: el marco lo dice. */
export const retrato = (clase = '') => `<svg class="cara papel ${clase}" viewBox="0 0 80 96" role="img" aria-label="Retrato pendiente"><rect width="80" height="96" fill="#d6c6a2"/><rect x="5" y="5" width="70" height="86" fill="#7b6748"/><ellipse cx="40" cy="42" rx="27" ry="33" fill="#c8b68f"/><path d="M40 24c8 0 12 6 12 14 0 7-4 13-7 15v4c9 2 15 6 17 14-5 5-12 7-22 7s-17-2-22-7c2-8 8-12 17-14v-4c-3-2-7-8-7-15 0-8 4-14 12-14z" fill="#6d5a3e"/><path d="M26 27h28l-4-3V14H30v10z" fill="#574630"/><path d="M8 80h64v9H8z" fill="#efe6cc"/><text x="40" y="86.6" font-size="6.2" text-anchor="middle" fill="#4a3a24" font-family="Georgia,serif">FOTO PENDIENTE</text></svg>`;
