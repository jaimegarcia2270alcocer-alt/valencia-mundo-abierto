// Lo que pasa solo: el equipo del barrio, las calles que se ponen de moda y lo que se comenta. Funciona aunque no toques nada.
import { ZONA } from './red.js';
import { comenta } from './familias.js';
import { rotulo } from './callejero.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
export const DIVISIONES = ['Primera', 'Segunda', 'Tercera', 'Regional'];
export const nuevoPulso = () => ({ club: null, moda: null, comentado: {} });

/** La Unió Esportiva Patraix, inventada. Sube o baja según el tamaño de la ciudad, el dinero que corre y la suerte. */
function temporada(P) {
  const S = P.pulso, C = (S.club ??= { div: 3, puesto: 11, titulos: 0, mejor: 3, lema: '' }), nivel = Math.log10(Math.max(300, P.pob)) * 14 - 34 + Math.min(12, P.pibCap / 12000) + (P.calidad - 50) * 0.12, pide = [43, 32, 20, 2][C.div];
  const n = nivel - pide + (P.azar() - 0.5) * 17; C.puesto = limitar(Math.round(10 - n * 0.9), 1, 20); const antes = C.div;
  let t, e = 0;
  if (C.puesto === 1 && C.div === 0) { C.titulos++; e = 7; t = `¡Campeones de Liga! La Unió Esportiva Patraix ha ganado ${C.titulos === 1 ? 'su primera Liga' : `su Liga número ${C.titulos}`}. Hay gente bañándose en fuentes que no tienen agua.`; }
  else if (C.puesto <= 2 && C.div > 0) { C.div--; e = 4; t = `¡La Unió Esportiva Patraix sube a ${DIVISIONES[C.div]}! El portero, que es fontanero, pide el lunes libre.`; }
  else if (C.puesto >= 18 && C.div < 3) { C.div++; e = -3; t = `La Unió Esportiva Patraix baja a ${DIVISIONES[C.div]}. El entrenador culpa al césped. El césped no ha hecho declaraciones.`; }
  else t = `Acaba la Liga: la Unió Esportiva Patraix termina ${C.puesto}.ª en ${DIVISIONES[C.div]}. ${C.puesto < 7 ? 'El bar está ilusionado.' : C.puesto > 14 ? 'El bar pide explicaciones.' : 'El bar dice que el año que viene, seguro.'}`;
  C.mejor = Math.min(C.mejor, C.div); C.sube = antes - C.div; if (e) P.efecto({ vecinos: e }); comenta(P, t);
  if (e >= 4 || e < 0) P.diario.unshift({ mes: P.mes(), titulo: t.replace('¡', '').split(/[.!]/)[0] + (e === 7 ? ': la UE Patraix gana la Liga' : ''), tipo: 'inventado' });
}

/** Una calle se pone de moda: llegan clientes y suben los alquileres. A los años se pasa. */
function moda(P) {
  const S = P.pulso;
  if (S.moda) { if (P.luna() < S.moda.hasta) return; comenta(P, `En ${S.moda.calle} ${P.anyo() < 1985 ? 'ya no pasea nadie los domingos. Las sillas vuelven a ser de los que viven allí.' : 'cierra la última coctelería. Vuelve a abrir una mercería. Los del barrio respiran.'}`, S.moda); S.moda = null; return; }
  if (P.pob < 4000 || P.azar() > 0.045) return;
  const l = [...P.red.parcelas.values()].filter((p) => p.z === ZONA.COMERCIO && p.n && !p.dano && p.q > 48); if (l.length < 6) return;
  const p = l[Math.floor(P.azar() * l.length)], calle = P.red.tramos.get(p.t)?.nombre; if (!calle) return;
  S.moda = { calle, x: p.x, y: p.y, hasta: P.luna() + 36 + Math.floor(P.azar() * 40) }; P.mods.push({ nombre: `${calle}, de moda`, meses: S.moda.hasta - P.luna(), m: { ventas: 1.02, calidad: -0.4 } });
  comenta(P, P.anyo() < 1985 ? `Todo el mundo quiere pasear el domingo por ${calle}. Hay más zapatos nuevos que acera.` : `${calle} se ha puesto de moda. El café cuesta el doble y las sillas no son iguales a propósito.`, p);
}

// Lo que ve un vecino cualquiera. cada: meses que tarda en poder repetirse.
const de = (l, P) => l[Math.floor(P.azar() * l.length)], sitio = (P, p) => ({ x: p.x, y: p.y }), calleDe = (P, p) => P.red.tramos.get(p.t)?.nombre ?? 'la calle';
const parcelas = (P, f) => [...P.red.parcelas.values()].filter((p) => p.n && f(p));
const VISTO = [
  { id: 'tienda', cada: 14, w: 3, f: (P) => { const p = de(parcelas(P, (q) => q.z === ZONA.COMERCIO && !q.dano), P); return p && [`Cola en la puerta de «${rotulo(p, P.anyo())}», en ${calleDe(P, p)}. Nadie sabe qué dan, pero nadie se va.`, sitio(P, p)]; } },
  { id: 'vacia', cada: 20, w: 4, f: (P) => { const p = P.demanda.comercio < -25 && de(parcelas(P, (q) => q.z === ZONA.COMERCIO && q.o < 1), P); return p && [`«${rotulo(p, P.anyo())}» cierra por falta de clientes. Liquidación total desde hace dos años.`, sitio(P, p)]; } },
  { id: 'atasco', cada: 16, w: 4, f: (P) => { const t = P.trafico.peor > 0.95 && P.peorTramo(); if (!t) return 0; const a = P.red.nodos.get(t.a); return [`Atasco en ${t.nombre || 'el cruce de siempre'}. Un señor ha bajado a comprar el pan y al volver el coche seguía ahí.`, { x: a.x, y: a.y }]; } },
  { id: 'escuela', cada: 22, w: 3, f: (P) => { const p = de(parcelas(P, (q) => q.sv === 'escuela'), P); return p && [`En la escuela de ${calleDe(P, p)} han pedido a los niños que dibujen la ciudad. En catorce dibujos sale una grúa.`, sitio(P, p)]; } },
  { id: 'parque', cada: 22, w: 3, f: (P) => { const p = de(parcelas(P, (q) => q.sv === 'parque'), P); return p && [`Han plantado un tomate en el jardín de ${calleDe(P, p)}. Hay dos sospechosos y un pacto de silencio.`, sitio(P, p)]; } },
  { id: 'huerta', cada: 22, w: 2, f: (P) => { const p = de(parcelas(P, (q) => q.z === ZONA.HUERTA && P.red.esMio(q.x, q.y)), P); return p && [P.precios.naranja < P.base.naranja * 0.85 ? 'La naranja se paga tan mal que la regalan en la puerta de la iglesia.' : 'Dos vecinos llevan una semana sin hablarse por un turno de riego. El agua, mientras, va pasando.', sitio(P, p)]; } },
  { id: 'humo', cada: 24, w: 3, f: (P) => { const p = de(parcelas(P, (q) => q.z === ZONA.VIVIENDA && q.ruido > 14), P); return p && [`En ${calleDe(P, p)} la ropa sale de la lavadora blanca y entra del balcón gris.`, sitio(P, p)]; } },
  { id: 'peaton', cada: 24, w: 3, f: (P) => { const t = [...P.red.tramos.values()].find((q) => q.peatonal); if (!t) return 0; const a = P.red.nodos.get(t.a); return [`Un niño ha aprendido a ir en bici en ${t.nombre || 'la calle peatonal'}. La abuela también.`, { x: a.x, y: a.y }]; } },
  { id: 'paro', cada: 18, w: 5, f: (P) => P.paro > 9 && ['La cola de la oficina de empleo da la vuelta a la manzana. Han abierto un puesto de bocadillos y contratan.'] },
  { id: 'alquiler', cada: 18, w: 5, f: (P) => P.vida.ahogo > 20 && [P.anyo() < 1990 ? 'Se alquila habitación con derecho a cocina los martes. Hay lista de espera.' : 'Se alquila piso de doce metros, muy acogedor. La ducha también es el pasillo.'] },
  { id: 'llegan', cada: 18, w: 3, f: (P) => P.paro < 3 && P.demanda.vivienda > 20 && ['Llega otro autobús con maletas atadas con cuerda. El conductor ya se queda también.'] },
  { id: 'obra', cada: 14, w: 3, f: (P) => { const p = [...P.red.parcelas.values()].filter((q) => q.obra && P.red.esMio(q.x, q.y))[0]; return p && [`Una obra en ${calleDe(P, p)} ya tiene seis jubilados mirando. Uno ha pedido ver los planos.`, sitio(P, p)]; } },
  { id: 'riquillos', cada: 30, w: 3, f: (P) => P.vida.gini > 0.4 && ['En una punta de la ciudad han abierto un club de tenis. En la otra, un ropero.'] },
  { id: 'calor', cada: 24, w: 2, f: (P) => P.luna() % 12 === 6 && ['Han dormido todos en la terraza. A las cinco, una discusión por una manta.'] },
];

export function cerrarPulso(P) {
  const n = P.luna() % 12, S = P.pulso;
  if (P.pob > 700 && n === 5) temporada(P);
  moda(P);
  // como mucho un comentario suelto cada dos meses, y nunca encima de una noticia de familia
  if (P.pob < 60 || P.luna() - (P.gente.radio[0]?.luna ?? -9) < 2 || P.azar() > 0.6) return;
  const l = VISTO.filter((v) => P.luna() - (S.comentado[v.id] ?? -99) >= v.cada); let k = P.azar() * l.reduce((s, v) => s + v.w, 0);
  const v = l.find((x) => (k -= x.w) <= 0), r = v?.f(P); if (r) { S.comentado[v.id] = P.luna(); comenta(P, r[0], r[1]); }
}
