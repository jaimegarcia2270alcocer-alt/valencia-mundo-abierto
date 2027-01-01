// Lo que se le dice a quien juega cuando hay dos copias de su ciudad. Igual en las tres ciudades.
import { hace } from './guardado.js';

const cuando = (f, ahora) => `${[f.r?.fecha, hace(ahora - f.t)].filter(Boolean).join(', ')}`;
/** Título, texto y botones [valor, letrero] de la duda que haya, o null. */
export function duda(G) {
  const t = G.ahora(); if (G.otra) return { titulo: 'Estás jugando en otra ventana', texto: 'Esta misma ciudad está abierta en otra pestaña o ventana. Para que no se pisen, aquí no se guarda nada hasta que elijas.', op: [['aqui', 'Seguir jugando aquí']] };
  if (G.choque) return { titulo: 'Has seguido en otro aparato', texto: `En tu cuenta hay una copia de esta ciudad más avanzada o distinta: ${cuando(G.choque, t)}. La de aquí: ${cuando(G.yo, t)}. La que no elijas se queda guardada en Partida, por si acaso.`, op: [['otra', 'Abrir la del otro aparato'], ['aqui', 'Seguir con la de aquí']] };
  return null;
}
/** Lo que pasa al elegir. */
export async function resuelve(G, v, abre) { if (G.otra) return G.recupera(abre); if (!G.choque) return undefined; return v === 'otra' ? G.cambia({ ...G.choque, sitio: 'cuenta' }, abre) : G.meQuedo(); }
export const COPIA = { mano: 'La que guardaste a mano', rato: 'La de hace un rato', antes: 'La que había antes del último cambio' };
export const MAL = 'No se está guardando la partida: este navegador no deja.';
