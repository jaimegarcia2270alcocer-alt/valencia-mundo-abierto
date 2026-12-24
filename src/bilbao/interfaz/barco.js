// Quién es el barco que se toca en la ría, y si lo tocado es el astillero.
import { NAVIERAS, TIPOS } from '../simulacion/barcos.js';
import { nivel } from '../simulacion/astilleros.js';
const HACE = { entra: 'entra con la marea', fondeado: 'espera en el Abra a que suba la marea', leva: 'leva el ancla', sube: 'sube la ría', dentro: 'busca su muelle', giro: 'da la vuelta con el remolcador', atraca: 'está atracando', arrima: 'está atracando', atras: 'recula hacia el muelle', carga: 'está en el muelle, trabajando', pide: 'espera remolcador para salir', desatraca: 'suelta amarras', baja: 'sale hacia la mar', vuelve: 'baja hacia la mar', fondea: 'fondeado en el Abra', zarpa: 'se va', remolca: 'busca a quién empujar', draga: 'limpia el fondo, que vuelve a ensuciarse', ganguil: 'lleva el fango a la mar', cruza: 'cruza de una orilla a otra', ronda: 'entrena para la regata', pesca: 'sale a pescar', sirga: 'va a la sirga, sin prisa' };
export function quienEs(P, escena, s) {
  if (!s) return ''; const b = escena.ria.flota.toca(s.x, s.y); if (b && !escena.ria.flota.oculta.has(b.id)) { const c = { mineral: 'mineral', carbon: 'carbón', sacos: 'sacos y cajas', gente: 'pasajeros' }[b.carga]; return `${b.nombre}. ${TIPOS[b.tipo].nombre} de ${NAVIERAS[b.casa].nombre}. ${b.fijo ? 'Lo están terminando en el astillero' : `Ahora ${HACE[b.fase] ?? 'navega'}`}${c && b.lleno > .3 ? `, con ${c}` : ''}.`; }
  return nivel(P) && s.x > -28 && s.x < 230 && s.y > 330 && s.y < 526 ? 'astillero' : '';
}
