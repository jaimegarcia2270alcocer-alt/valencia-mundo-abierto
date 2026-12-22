// La hora que se ve: solo cambia la luz y quién anda por la calle. Las cuentas de la ciudad usan el día entero.
const RELOJ = [[0, 7], [0.2, 9.5], [0.42, 14], [0.56, 17], [0.76, 20.5], [0.84, 22], [0.93, 28], [1, 31]]; // parte del ciclo y hora: la noche pasa deprisa y las horas punta, despacio
const entre = (l, x) => { const i = Math.max(1, l.findIndex(([t]) => t >= x)), [a, A] = l[i - 1], [b, B] = l[i]; return A + ((B - A) * (x - a)) / (b - a); };
/** Hora del día, de 0 a 24, según lo que va de ciclo, de 0 a 1. */
export const horaDe = (c) => entre(RELOJ, c) % 24;
export const cicloDe = (h) => entre(RELOJ.map(([a, b]) => [b, a]), h < 7 ? h + 24 : h);

// cuánto se mueve cada cosa a cada hora: ir al trabajo, volver, comprar, camiones y pasear
const CURVAS = {
  ida: [[0, 0.02], [5, 0.05], [6.5, 0.45], [7.6, 1], [8.8, 1], [10, 0.3], [13, 0.2], [15, 0.4], [16.2, 0.25], [18, 0.08], [22, 0.04], [24, 0.02]],
  vuelta: [[0, 0.03], [5, 0.01], [9, 0.04], [13, 0.2], [14, 0.55], [15, 0.3], [17, 0.35], [18.2, 1], [19.8, 1], [21, 0.4], [22.5, 0.12], [24, 0.03]],
  compra: [[0, 0.01], [8, 0.05], [10.5, 0.8], [13, 0.75], [15, 0.3], [18, 0.85], [20.2, 0.7], [21.5, 0.15], [24, 0.01]],
  carga: [[0, 0.12], [4, 0.3], [7, 0.9], [13, 0.9], [15, 0.7], [18, 0.5], [21, 0.15], [24, 0.12]],
  calle: [[0, 0.12], [2, 0.03], [5.5, 0.04], [7.5, 0.6], [8.8, 0.95], [10, 0.6], [13, 0.8], [15, 0.5], [18, 0.95], [20.5, 1], [22, 0.5], [24, 0.12]],
};
/** Lo que se mueve a una hora. Sin hora (luz fija) todo va a medio gas, como un día cualquiera. */
export function marea(h) {
  if (h == null) return { ida: 0.45, vuelta: 0.45, compra: 0.7, carga: 0.8, calle: 1, coches: 0.75 };
  const m = Object.fromEntries(Object.entries(CURVAS).map(([k, l]) => [k, entre(l, h)])); m.coches = Math.min(1, 0.58 * (m.ida + m.vuelta) + 0.3 * m.compra + 0.12 * m.carga); return m;
}
export const momento = (h) => (h < 6 ? 'La ciudad duerme' : h < 7.2 ? 'Amanece' : h < 9.5 ? 'Hora punta: al trabajo' : h < 13.5 ? 'Media mañana' : h < 15.5 ? 'Hora de comer' : h < 17.7 ? 'Media tarde' : h < 20.3 ? 'Hora punta: a casa' : h < 22.5 ? 'Hora de cenar' : 'Noche');
