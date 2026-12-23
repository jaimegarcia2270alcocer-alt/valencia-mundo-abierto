// Bilbao fuera de Bilbao: influencia en Madrid, gestiones que cambian leyes, crédito al Estado y comarcas a las que se ayuda.
import { anyo, caro, efecto, escala, ley, nivel, peso, redondo } from './economia.js';
const lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));

/** Cada comarca: qué necesita (tres pasos), qué devuelve y cuánto cuesta el primer paso. */
export const COMARCAS = {
  encartaciones: { nombre: 'Encartaciones', p: 9000, pide: ['Un camino que no se lleve el agua', 'Escuelas en los barrios altos', 'Un tren de vía estrecha'], da: 'La mina saca un 6 % más por cada paso y llegan más brazos.', voz: 'Mandan mineral, gente y un queso con acta notarial.' },
  margen: { nombre: 'Margen Izquierda', p: 14000, pide: ['Agua corriente', 'Casas para familias', 'Un médico de guardia'], da: 'Baja la tensión y hay más obreros sanos.', voz: 'Barakaldo, Sestao y Portugalete contestan juntos, que ya es un milagro.' },
  durango: { nombre: 'Durangado', p: 12000, pide: ['Un ramal hasta la estación', 'Luz para los talleres', 'Una feria de máquinas'], da: 'El comercio sube un 3,5 % por cada paso.', voz: 'Hacen herramientas para todo. También para arreglar las de Bilbao.' },
  guipuzcoa: { nombre: 'Guipúzcoa', p: 18000, pide: ['Comprarles papel y no otra cosa', 'Una línea hasta San Sebastián', 'Un banco a medias'], da: 'Más influencia cada mes: sus diputados votan con los de aquí.', voz: 'Aceptan la ayuda y aclaran que no la necesitaban.' },
  santander: { nombre: 'Santander', p: 20000, pide: ['Horarios que no choquen', 'Una vía por la costa', 'Un muelle para los dos'], da: 'El puerto rinde un 5 % más por cada paso, y Santander deja de protestar.', voz: 'Son un puerto rival. Se les ayuda despacio y mirándolos.' },
  castilla: { nombre: 'Castilla', p: 17000, pide: ['Vagones para el trigo', 'Silos junto a la vía', 'Precio fijo en año malo'], da: 'Vivir cuesta un 3 % menos por cada paso.', voz: 'Mandan trigo. Preguntan si el mar sirve para algo más.' },
  asturias: { nombre: 'Asturias', p: 19000, pide: ['Barcos para su carbón', 'Un pozo a medias', 'Una mina con lámparas seguras'], da: 'El hierro rinde un 5 % más por cada paso y los hornos queman carbón de casa.', voz: 'El carbón llega negro y puntual.' },
};
/** Lo que se le puede sacar a Madrid. inf: influencia que gasta; anyos: lo que dura; rel: a quién le gusta y a quién no. */
export const GESTIONES = {
  cupo: { nombre: 'Rebajar el cupo del Concierto', inf: 24, anyos: 8, recelo: 8, da: 'La villa paga a Madrid un tercio menos durante ocho años.', rel: { castilla: -9, santander: -7, asturias: -5 }, d: 'Madrid firma con la cara de quien paga la cena de otro.' },
  arancel: { nombre: 'Un arancel para el hierro', inf: 38, anyos: 10, recelo: 5, da: 'El hierro de aquí rinde un 22 % más durante diez años. Vivir se encarece.', rel: { asturias: 9, castilla: -6, santander: -10, guipuzcoa: -4 }, d: 'El hierro inglés paga ahora por entrar. También lo pagan los que compran azadas.' },
  ria: { nombre: 'Que el Estado pague obras de la ría', inf: 28, anyos: 8, recelo: 4, da: 'Entra una subvención, el puerto rinde un 12 % más y gusta a quien invierte.', rel: { santander: -12, guipuzcoa: -4 }, d: 'La subvención llega en tres plazos y dos disculpas.' },
  ferro: { nombre: 'Un ferrocarril directo a la meseta', inf: 34, anyos: 40, recelo: 3, pide: ['castilla', 1], da: 'El comercio sube un 7 % y el pan se abarata, para siempre.', rel: { castilla: 14, santander: -10 }, d: 'El trazado es recto donde pudo y político donde no.' },
  levas: { nombre: 'Que no se lleven a los mozos', inf: 30, anyos: 6, recelo: 10, da: 'Durante seis años ningún reemplazo se lleva gente de la villa. Sube el ánimo.', rel: { castilla: -10, asturias: -8, encartaciones: 6, margen: 8 }, d: 'En la estación había un tren esperando a los mozos. Se ha ido con los asientos fríos.' },
};
/** Lo que se paga a Madrid cada mes por el Concierto Económico. Una caja muy llena se ve desde Madrid, y sale cara. */
export const cupo = (P) => (P.m.concierto && P.pib ? (P.pib.t / 12) * 0.0068 * (ley(P, 'cupo') ? 0.67 : 1) + Math.max(0, P.din - 60000 - P.pib.t * 0.06) * 0.012 : 0);
export const ganaInfluencia = (P) => { const w = peso(P); return { peso: Math.min(1.6, w.parte * 0.42), credito: Math.min(0.5, (P.credito / Math.max(1, P.pib.t)) * 4), diputados: P.dip * 0.13, comarcas: Object.values(P.comarcas).reduce((t, c) => t + c.n * 0.035, 0) + nivel(P, 'guipuzcoa') * 0.09, alcalde: P.fam?.gen > 1 && P.fam.rasgo === 'leyes' ? 0.2 : 0, oro: P.oro ? Math.min(0.5, ((P.oro.kg * 3444) / Math.max(1, P.pib.t)) * 3) + P.oro.fama * 0.004 : 0, ruido: -P.infl * 0.011 - Object.values(P.comarcas).filter((c) => c.rel < 25).length * 0.09 }; };
export const costeComarca = (P, k) => { const c = P.comarcas[k]; return redondo(COMARCAS[k].p * (1 + c.n * 0.9) * caro(P) * (0.55 + 0.32 * escala(P)) * (c.rel < 25 ? 1.3 : 1)); };
export const costeDiputado = (P) => redondo(6500 * caro(P) * escala(P) ** 0.8 * (1 + P.dip * 0.45));
export const topeDip = (P) => Math.min(5, 1 + Math.floor(peso(P).parte / 0.5));
export const costeGestion = (P, k) => Math.round(GESTIONES[k].inf * (1 + Math.max(0, P.sospecha - 45) / 110));

export function impideComarca(P, k) { const c = P.comarcas[k]; if (!c) return 'No está en el mapa.'; if (c.q > 0) return `Faltan ${Math.ceil(c.q / 30)} meses para acabar lo empezado.`; if (c.n >= 3) return 'Ya no necesitan nada. Mandan recuerdos.'; return costeComarca(P, k) > P.din ? 'No llega el dinero.' : ''; }
export function ayudar(P, k) { const no = impideComarca(P, k); if (no) return no; const p = costeComarca(P, k), c = P.comarcas[k]; P.din -= p; P.gastado = (P.gastado ?? 0) + p * 0.4; c.q = 240; c.rel = lim(c.rel + 14); return ''; }
export function impideGestion(P, k) { const g = GESTIONES[k]; if (ley(P, k)) return `Ya está conseguido. Dura ${Math.ceil((P.leyes[k] - P.dia) / 360)} años.`; if (g.pide && nivel(P, g.pide[0]) < g.pide[1]) return `Antes hay que ayudar a ${COMARCAS[g.pide[0]].nombre}.`; return P.infl < costeGestion(P, k) ? `Falta influencia (${Math.ceil(costeGestion(P, k) - P.infl)}). Se gana ayudando a comarcas y prestando al Estado.` : ''; }
/** Consigue algo de Madrid. Siempre hay alguien a quien le sienta mal. */
export function gestionar(P, k) {
  const no = impideGestion(P, k); if (no) return no; const g = GESTIONES[k]; P.infl -= costeGestion(P, k); P.leyes[k] = P.dia + g.anyos * 360; P.sospecha = lim(P.sospecha + g.recelo); P.m.gestiones = (P.m.gestiones ?? 0) + 1;
  for (const [c, v] of Object.entries(g.rel)) P.comarcas[c].rel = lim(P.comarcas[c].rel + v); if (k === 'ria') P.din += redondo(P.pib.t * 0.03); if (k === 'levas') P.efectos.push({ k: 'animo', v: 7, hasta: P.dia + 720 }); return '';
}
export function campana(P) { if (P.dip >= topeDip(P)) return 'Con este peso, Madrid no traga más diputados amigos.'; const p = costeDiputado(P); if (P.din < p) return 'No llega el dinero.'; P.din -= p; P.dip++; return ''; }
/** Bilbao presta al Estado. Cobra intereses; a veces, menos de lo escrito. */
export function prestar(P) { const p = redondo(P.pib.t * 0.012); if (P.credito > P.pib.t * 0.14) return 'Más, ya no: si no pagan, nos arrastran.'; if (P.din < p) return 'No llega el dinero.'; P.din -= p; P.credito += p; P.infl = lim(P.infl + 1.6); return ''; }
export const cuota = (P) => redondo((P.pib?.t ?? 0) * 0.012);
export function rescatar(P) { if (P.credito < 1) return 'No nos deben nada. Es raro, pero es así.'; const p = Math.min(P.credito, cuota(P)); P.credito -= p; P.din += p * 0.94; P.infl = lim(P.infl - 1.2); return ''; }

export function mesPais(P, avisa) {
  for (const [k, c] of Object.entries(P.comarcas)) { if (c.q > 0 && (c.q -= 30) <= 0) { c.n++; c.rel = lim(c.rel + 10); avisa(k, c); } c.rel += (45 + c.n * 12 - c.rel) * 0.012; }
  if (!P.pib) return; if (P.abre.includes('madrid')) { P.infl = lim(P.infl + Object.values(ganaInfluencia(P)).reduce((t, v) => t + v, 0) + efecto(P, 'influencia'), 0, 120); }
  const a = Math.floor(anyo(P)); if (P.dip && a % 4 === 3 && P.m.votos !== a) { P.m.votos = a; if (P.animo < 45) { P.dip--; return 'voto'; } }
}
