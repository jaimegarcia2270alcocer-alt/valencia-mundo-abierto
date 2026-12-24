// El botón del gran astillero, que se levanta como cualquier otra obra grande de la villa.
import { impide, precio } from '../simulacion/partida.js';
import { num } from './util.js';
export const O_ASTILLERO = (P, b, antes = '') => { const n = P.lineas.astillero?.n ?? 0; return b('grande', `${n ? 'Ampliar el gran astillero' : 'Construir'} · ${num(precio(P, 'astillero', 'astillero'))} pesetas`, { no: antes || impide(P, 'astillero', 'astillero'), f: 1, nota: n ? 'Doscientos hombres más y más oficio.' : '260 días de obra' }); };
