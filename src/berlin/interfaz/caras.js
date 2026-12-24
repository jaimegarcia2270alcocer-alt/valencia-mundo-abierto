// Retratos de despacho: fotos de archivo de gente que no tiene nada que ver con los personajes inventados. Quien no tiene foto lleva su ficha vacía, con las iniciales. Aquí no se dibuja ninguna cara.
import { persona } from '../simulacion/personas.js';

const FOTOS = import.meta.glob('./caras/*.webp', { eager: true, query: '?inline', import: 'default' });
const claves = (t) => { const l = t.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').split(' '); return [persona[t]?.foto, t === 'Ansgar Stumpf' ? 'stumpf' : '', l.at(-1), l[0]]; };
/** La foto de archivo de alguien, si la hay. */
export const foto = (nombre) => { for (const k of claves(nombre)) if (k && FOTOS[`./caras/${k}.webp`]) return FOTOS[`./caras/${k}.webp`]; };
export function cara(nombre, { clase = '' } = {}) {
  const f = foto(nombre); if (f) return `<img class="cara ${clase}" src="${f}" alt="Retrato de ${nombre}">`;
  const ini = nombre.split(/[ -]/).filter((q) => /^[A-ZÁÉÍÓÚÄÖÜ]/.test(q) && !['Señor', 'Doctora'].includes(q)).slice(0, 2).map((q) => q[0]).join('');
  return `<svg class="cara ${clase}" viewBox="0 0 80 96" role="img" aria-label="${nombre}, sin foto en el archivo"><rect width="80" height="96" fill="#cdbf98"/><path d="M0 0h80v96H0z" fill="none" stroke="#7d7050" stroke-width="3"/><path d="M12 12h56v58H12z" fill="#bfb087" stroke="#8d7f5b" stroke-width="1" stroke-dasharray="3 2.500"/><path d="M12 80h56M12 86h38" stroke="#8d7f5b" stroke-width="1"/><g fill="#5d5238" text-anchor="middle" font-family="'Barlow Condensed','Arial Narrow',sans-serif"><text x="40" y="46" font-size="27" font-weight="600">${ini}</text><text x="40" y="61" font-size="10">sin foto</text></g></svg>`;
}
export const stumpf = (clase = '') => cara('Ansgar Stumpf', { clase });
