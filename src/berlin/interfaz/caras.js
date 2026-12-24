// Retratos de despacho: fotos de archivo de gente que no tiene nada que ver con los personajes inventados. Quien no tiene foto lleva una placa velada, sin cara.
import { persona } from '../simulacion/personas.js';

const cifra = (t) => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (n) => { const s = Math.sin((h % 9973) * 0.13 + n * 78.2) * 43758.5453; return s - Math.floor(s); }; };
const MUJER = /^(Elfriede|Wilhelmine|Gisela|Ottilie|Ilse|Lieselotte|Waltraud|Rosa|Irmgard|Traudel|Hilde|Lotte|Marta|Gerda|Hertha|Ruth|Erna|Doctora|Sevgi|Deniz|Jana)/;
const FOTOS = import.meta.glob('./caras/*.webp', { eager: true, query: '?inline', import: 'default' });
const claves = (t) => { const l = t.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').split(' '); return [persona[t]?.foto, t === 'Ansgar Stumpf' ? 'stumpf' : '', l.at(-1), l[0]]; };
/** La foto de archivo de alguien, si la hay. */
export const foto = (nombre) => { for (const k of claves(nombre)) if (k && FOTOS[`./caras/${k}.webp`]) return FOTOS[`./caras/${k}.webp`]; };
let veces = 0;
export function cara(nombre, { clase = '' } = {}) {
  const f = foto(nombre); if (f) return `<img class="cara ${clase}" src="${f}" alt="Retrato de ${nombre}">`;
  const r = cifra(nombre), mujer = persona[nombre] ? !!persona[nombre].f : MUJER.test(nombre), id = `v${veces++}`, x = 40 + (r(1) - 0.5) * 7, y = 38 + (r(2) - 0.5) * 5, an = mujer ? 11.5 : 12.5, giro = (r(3) - 0.5) * 12, luz = r(4) < 0.5 ? 22 : 78;
  const pelo = mujer ? `M${x - an - 3} ${y + 14}c-5-24 2-36 ${an + 3}-36s${an + 8} 12 ${an + 3} 36z` : r(5) < 0.45 ? `M${x - an - 6} ${y - 7}c3-3 5-3 6-4 1-13 ${an * 2 - 1}-13 ${an * 2} 0 1 1 4 1 6 4-9 3-${an + 12} 3-${an * 2 + 12} 0z` : `M${x - an - 1} ${y - 2}c0-19 ${an * 2 + 2}-19 ${an * 2 + 2} 0z`;
  return `<svg class="cara ${clase}" viewBox="0 0 80 96" role="img" aria-label="${nombre}, sin foto en el archivo"><defs><radialGradient id="${id}a" cx="${luz}%" cy="25%" r="1"><stop stop-color="#b3a47e"/><stop offset=".6" stop-color="#74684c"/><stop offset="1" stop-color="#2c261b"/></radialGradient><filter id="${id}b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.7"/></filter><filter id="${id}c"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${Math.floor(r(6) * 90)}"/><feColorMatrix values="0 0 0 0 .85  0 0 0 0 .78  0 0 0 0 .6  0 0 0 .5 -.16"/></filter></defs>
  <rect width="80" height="96" fill="url(#${id}a)"/><g filter="url(#${id}b)" fill="#2a2419"><path d="M${x - 33} 100c0-22 10-29 24-32l4-10h10l4 10c14 3 24 10 24 32z"/><g transform="rotate(${giro} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${an}" ry="${an + 4.5}" fill="#3a3224"/><path d="${pelo}"/></g></g>
  <rect width="80" height="96" filter="url(#${id}c)" opacity=".5"/><path d="M${r(7) * 60} 0l${8 + r(8) * 14} 96" stroke="#e9dfc0" stroke-width=".35" opacity=".5"/></svg>`;
}
export const stumpf = (clase = '') => cara('Ansgar Stumpf', { clase });
