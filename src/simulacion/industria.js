// Los ramos de la industria. Al pintar suelo industrial vienen solos; cuál viene depende de cómo sea la ciudad.
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
// hace: unidades al mes por persona. gasta: lo que necesita por persona. mezcla: jornaleros, obreros y titulados.
export const RAMOS = [
  { id: 'mueble', nombre: 'Muebles', taller: 'Taller de muebles', hace: 0.42, gasta: { madera: 0.8 }, mezcla: [0.25, 0.7, 0.05], humo: 0.7, mira: 'europa', fijo: 10, texto: 'Madera de fuera y buenas manos.' },
  { id: 'seda', nombre: 'Seda', taller: 'Taller de seda', hace: 0.4, gasta: { hilo: 0.8 }, mezcla: [0.3, 0.6, 0.1], humo: 0.5, mira: 'europa', fijo: 8, texto: 'La tradición de Patraix. Poco humo.' },
  { id: 'conserva', nombre: 'Conservas', taller: 'Fábrica de conservas', hace: 0.6, gasta: { hortaliza: 0.7 }, mezcla: [0.75, 0.22, 0.03], humo: 0.6, mira: 'europa', fijo: 4, texto: 'Usa lo que da la huerta y da trabajo a jornaleros.' },
  { id: 'azulejo', nombre: 'Azulejos', taller: 'Fábrica de azulejos', hace: 0.5, gasta: {}, mezcla: [0.4, 0.55, 0.05], humo: 1.7, mira: 'europa', fijo: 2, texto: 'Hornos con mucho humo. No le gustan las normas estrictas.' },
  { id: 'maquina', nombre: 'Maquinaria', taller: 'Taller de maquinaria', hace: 0.35, gasta: { acero: 0.6 }, mezcla: [0.1, 0.65, 0.25], humo: 1.2, mira: 'eeuu', fijo: -12, texto: 'Lo que más dinero deja. Necesita gente con estudios.' },
];
export const APOYO = { mes: 30, puntos: 12 }; // ayudar a un ramo

/** De dónde sale la nota de cada ramo: precio, gente, normas, impuestos, sueldos, relaciones y ayudas. */
export function razones(P, k) {
  const R = RAMOS[k], c = P.cuenta, total = c.gente[0] + c.gente[1] + c.gente[2] || 1, parte = c.gente.map((g) => g / total);
  const gente = R.id === 'maquina' ? (parte[1] * 0.4 + parte[2] * 2 - 0.42) * 70 : R.id === 'conserva' ? (parte[0] - 0.35) * 40 + Math.min(12, c.huerta / 12) : (parte[1] - 0.45) * 45;
  const caro = R.mezcla.reduce((s, m, l) => s + m * (P.sueldo[l] / [2.2, 3.6, 8][l] - 1), 0);
  return [
    ['Lo que se paga por ello', (P.precios[R.id] / P.base[R.id] - 0.92) * 70],
    ['La gente que hay', limitar(gente, -25, 20)],
    ['Tus normas', (1 - P.leyes.industria) * R.humo * 7 + (1 - P.leyes.sindicatos) * 4],
    ['Los impuestos', (9 - P.impuestos.taller) * (P.impuestos.taller > 9 ? 5.5 : 3)],
    ['Los sueldos', -caro * 45],
    [R.mira === 'eeuu' ? 'Relación con Estados Unidos' : 'Relación con Europa', (P.exterior[R.mira] - 45) * 0.4],
    ['Tu ayuda', P.apoyo === R.id ? 28 : 0],
    ['Proyectos y otras cosas', R.fijo + P.mod('demandaT', 0) * 0.6],
  ];
}
export const nota = (P, k) => razones(P, k).reduce((s, [, v]) => s + v, 0);

/** El ramo del próximo taller: el que mejor lo tiene sale más veces, pero no siempre. */
export function elegirRamo(P) {
  const w = RAMOS.map((_, k) => Math.exp(limitar(nota(P, k), -60, 90) / 14));
  let r = P.azar() * w.reduce((a, b) => a + b, 0);
  return Math.max(0, w.findIndex((v) => (r -= v) <= 0));
}

export function demandaTaller(P) { const n = RAMOS.map((_, k) => nota(P, k)); return Math.max(...n) * 0.7 + (n.reduce((a, b) => a + b, 0) / n.length) * 0.3; }
