// Cifras escritas: no dependen del navegador, y así las usan también las pruebas.
import { fecha } from '../simulacion/partida.js';
export const num = (v, d = 0) => Number(v).toLocaleString('es-ES', { maximumFractionDigits: d, minimumFractionDigits: d, useGrouping: 'always' }).replace('-', '−');
export const miles = (v) => (Math.abs(v) >= 1e6 ? `${num(v / 1e6, 2)} M` : Math.abs(v) >= 1e4 ? `${num(v / 1000)} mil` : num(v));
/** Hasta la huelga de 1890 Madrid sospecha; después, recela. */
export const sospecha = (P) => (fecha(P.dia).a + fecha(P.dia).m / 12 < 1890.5 ? 'Sospecha' : 'Recelo de Madrid');
