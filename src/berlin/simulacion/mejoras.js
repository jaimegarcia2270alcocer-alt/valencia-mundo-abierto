// Ampliaciones y modernizaciones de lo que lleva el ayuntamiento y de las fábricas. Las casas no se amplían. Los años y las cifras son del juego.
// x: por cuánto se multiplica lo que da. m: ladrillo. d: dinero o divisas. h: jornales. Mientras dura la obra el edificio rinde a medias.
import { fecha } from './tiempo.js';

export const MEJORAS = {
  huerto: [{ nombre: 'Invernaderos', texto: 'Cristales de ventanas sin casa. Hay tomates en marzo y nadie se lo cree.', desde: 1946, m: 2, d: 0.5, h: 2, x: 1.6 }],
  comedor: [{ nombre: 'Cocina grande', texto: 'Tres calderas más. La sopa sigue siendo la misma, pero hay más.', desde: 1945, m: 4, d: 1, h: 2, x: 1.6 }],
  carbonera: [{ nombre: 'Silos altos', texto: 'El carbón se guarda seco y de pie. Cabe casi el doble.', desde: 1947, m: 7, d: 2, h: 3, x: 1.8 }],
  escuela: [{ nombre: 'Aulas nuevas', texto: 'Un ala con ventanas grandes. Se acabó el turno de tarde, y el de noche.', desde: 1951, m: 8, d: 3, h: 4, x: 1.4 }, { nombre: 'Gimnasio y laboratorio', texto: 'Se salta, se suda y a veces algo explota. Los padres no preguntan.', desde: 1960, m: 7, d: 5, h: 4, x: 1.3 }],
  hospital: [{ nombre: 'Pabellón nuevo', texto: 'Siete plantas detrás del viejo. Hay camas con pared propia.', desde: 1954, m: 14, d: 7, h: 6, x: 1.5 }, { nombre: 'Quirófanos y helipuerto', texto: 'Llegan antes los heridos y se van antes los sanos.', desde: 1972, m: 10, d: 12, h: 6, x: 1.35 }],
  parque: [{ nombre: 'Templete de música', texto: 'Los domingos toca la banda. El que no quiere oírla vive enfrente.', desde: 1949, m: 2, d: 1, h: 2, x: 1.6 }],
  cine: [{ nombre: 'Pantalla ancha', texto: 'Los caballos ya caben enteros. Los besos duran más.', desde: 1955, m: 3, d: 3, h: 2, x: 1.6 }],
  radio: [{ nombre: 'Estudio de televisión', texto: 'Ahora además de oírse se ve. El otro lado prohíbe las antenas y vende muchas.', desde: 1953, m: 6, d: 8, h: 4, x: 1.7 }],
  tienda: [{ nombre: 'Autoservicio', texto: 'El cliente coge las cosas él mismo. La cola se traslada a la caja.', desde: 1957, m: 6, d: 1, h: 3, x: 1.5 }],
  guarderia: [{ nombre: 'Sala de siesta', texto: 'Cuarenta camas en fila. Es el lugar más disciplinado de la ciudad durante una hora.', desde: 1956, m: 5, d: 0, h: 3, x: 1.5 }],
  cultura: [{ nombre: 'Sala de conciertos', texto: 'Buena acústica. En los discursos se nota demasiado.', desde: 1963, m: 11, d: 3, h: 5, x: 1.6 }],
  comisaria: [{ nombre: 'Archivo central', texto: 'Una ficha por vecino. Alguien ha buscado la suya y la han apuntado por buscarla.', desde: 1956, m: 9, d: 0, h: 4, x: 1.6 }],
  veb: [{ nombre: 'Cadena nueva', texto: 'Máquinas de este siglo. La vieja se ha mandado a un museo y el museo la usa.', desde: 1961, m: 11, d: 3, h: 5, x: 1.3 }, { nombre: 'Brazos automáticos', texto: 'No fuman, no faltan y no aplauden. El Comité no sabe cómo saludarlos.', desde: 1980, m: 8, d: 14, h: 5, x: 1.25 }],
  industria: [{ nombre: 'Ayuda para maquinaria', texto: 'Pones una parte y el dueño pone la foto. Contrata a más gente.', desde: 1958, m: 6, d: 9, h: 4, x: 1.2 }, { nombre: 'Naves automáticas', texto: 'Trabaja más gente vigilando máquinas que antes haciendo cosas.', desde: 1981, m: 6, d: 16, h: 4, x: 1.15 }],
};
/** Cuánto da de más por lo ampliado; a medias mientras hay obra. */
export const factor = (p) => { let f = 1; const L = MEJORAS[p.k]; if (L && p.mj) for (let i = 0; i < p.mj; i++) f *= L[i]?.x ?? 1; return p.rf ? f * 0.6 : f; };
export const siguiente = (p) => (p.k && p.d === 0 && !p.obra ? MEJORAS[p.k]?.[p.mj ?? 0] : null) ?? null;
/** Por qué no se puede ampliar, o ''. */
export function impide(P, p, l) { const M = siguiente(p); if (!M) return 'No admite más mejoras.'; if (p.rf) return 'Ya está en obras.'; if (fecha(P.mes).a < M.desde) return `Se podrá hacer desde ${M.desde}.`; if (l.mat < M.m) return `Faltan ladrillos: hacen falta ${M.m} y hay ${Math.floor(l.mat)}.`; const d = precio(P, M, l); return l.din < d ? (l.k === 1 ? `Hacen falta ${String(d).replace('.', ',')} divisas.` : 'No hay dinero.') : ''; }
export const precio = (P, M, l) => Math.round(M.d * Math.max(1, l.k === 1 ? 1 : l.prd) * 10) / 10;
