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
  ampliar: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', encoger: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  mirar: '<path d="M5 3l6 17 2.4-7L20 11z"/>', reloj: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', candado: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3"/>', cruz: '<path d="M6 6l12 12M18 6L6 18"/>', copo: '<path d="M12 3v18M4 7.500l16 9M20 7.500l-16 9"/>', sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
};
const METAL = { ...import.meta.glob('./iconos/*.webp', { eager: true, query: '?inline', import: 'default' }), ...import.meta.glob('../../interfaz/iconos/{gente,mundo,mirar,mercado,corazon,avion,tren,agua,calle,tranvia,grua}.webp', { eager: true, query: '?inline', import: 'default' }) }, OTRO = { animo: 'corazon' };
export const icono = (k) => { const n = OTRO[k] ?? k, m = METAL[`./iconos/${n}.webp`] ?? METAL[`../../interfaz/iconos/${n}.webp`]; return m ? `<img class="ic" src="${m}" alt="">` : `<svg viewBox="0 0 24 24" aria-hidden="true">${D[k] ?? D.mirar}</svg>`; };
