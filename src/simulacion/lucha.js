// Trabajadores, vecinos y llauradors que se organizan: qué piden, qué prometes y qué pasa si no cumples.
// Las peticiones salen de reivindicaciones reales de los años 60 a 90; el sitio, las cifras y sus efectos son del juego.
import { motivosCalle, suma } from './motivos.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
/** Qué parte de las casas tiene cerca escuela, médico o jardín. */
export const servidos = (P) => { let n = 0, s = 0; for (const p of P.red.parcelas.values()) if (p.z === 1 && p.n) { n++; if (p.da > 5) s++; } return n ? s / n : 1; };
const huelga = (n, f = 0.6) => ['Huelga', n, { fabrica: f, ventas: 0.94 }];

// foto: estado al prometer. listo: si se ha cumplido. pide: qué hay que conseguir.
export const PETICIONES = {
  salario: { nombre: 'Un sueldo que dé para vivir', plazo: 8, quien: 'Las comisiones de obreros', foto: (P) => P.leyes.salario, listo: (P, a) => P.leyes.salario > a, pide: 'subir el salario mínimo en Política, Normas', real: 'Las comisiones obreras nacieron en los años 60 al margen del sindicato oficial, para negociar sueldos.' },
  alquiler: { nombre: 'Casas que se puedan pagar', plazo: 14, quien: 'Las familias sin piso', foto: (P) => P.leyes.alquiler, listo: (P, a) => P.alquiler < 1.1 || P.leyes.alquiler > a, va: (P) => 1.1 / P.alquiler, pide: 'bajar los alquileres: más viviendas o un tope en Normas', real: 'Las asociaciones de vecinos crecieron en los 60 y 70 por la mala vivienda y la falta de servicios.' },
  barrio: { nombre: 'Escuela, médico y jardín en el barrio', plazo: 12, quien: 'La asociación de vecinos', foto: (P) => servidos(P), listo: (P, a) => servidos(P) > Math.min(0.92, a + 0.14), va: (P, a) => (servidos(P) - a) / Math.max(0.01, Math.min(0.92, a + 0.14) - a), pide: 'poner servicios cerca de más casas', real: 'Escuelas, ambulatorios y zonas verdes fueron las grandes peticiones de los barrios en los años 70.' },
  compra: { nombre: 'La compra está por las nubes', plazo: 10, quien: 'Las mujeres del mercado', foto: () => 0, listo: (P) => P.precios.hortaliza / P.base.hortaliza < 1.12, va: (P) => (1.12 * P.base.hortaliza) / P.precios.hortaliza, pide: 'abaratar la verdura: más huerta, comarcas o menos arancel', real: 'En los 70 hubo boicots a los mercados organizados por asociaciones de amas de casa y de vecinos.' },
  libertad: { nombre: 'Sindicatos de verdad', plazo: 8, quien: 'Los enlaces de los talleres', foto: (P) => P.leyes.sindicatos, listo: (P, a) => P.leyes.sindicatos > a, pide: 'abrir la mano con los sindicatos en Normas', real: 'Hasta la ley de abril de 1977 solo era legal el sindicato vertical. En noviembre de 1968 detuvieron a 36 trabajadores en Valencia.' },
  campo: { nombre: 'El campo no puede más', plazo: 9, quien: 'Los llauradors', foto: (P) => P.impuestos.huerta, listo: (P, a) => P.impuestos.huerta <= Math.max(2, a - 2) || P.comercio.aranceles.campo >= 10, pide: 'bajar dos puntos el impuesto de la huerta o poner un arancel del 10 % a la comida', real: 'En febrero y marzo de 1977 miles de tractores cortaron carreteras en España por los precios del campo.' },
  bus: { nombre: 'Un autobús que llegue', plazo: 8, quien: 'Los barrios de las afueras', foto: (P) => P.trafico.bus, listo: (P, a) => P.trafico.bus > a * 1.35 + 60, va: (P, a) => (P.trafico.bus - a) / (a * 0.35 + 60), pide: 'que viaje más gente en transporte público', real: 'El transporte a los barrios nuevos fue motivo de protestas vecinales en muchas ciudades, a veces con secuestro de autobuses.' },
};

const cuando = {
  salario: (P) => P.leyes.salario < 2 && P.vida.gasto[0] / P.vida.entra[0] > 0.86 && P.cuenta.gente[0] > P.pob * 0.12,
  alquiler: (P) => P.alquiler > 1.3 && P.vida.alquiler[1] > 27,
  barrio: (P) => P.pob > 900 && servidos(P) < 0.55,
  compra: (P) => P.precios.hortaliza / P.base.hortaliza > 1.3,
  libertad: (P) => P.leyes.sindicatos < 2 && P.lucha.malestar > 38 && P.cuenta.taller > 200,
  campo: (P) => P.grupos.huerta < 46 && P.cuenta.campos > 20,
  bus: (P) => P.pob > 4500 && P.trafico.bus < P.pob * 0.03,
};
const TEXTO = {
  salario: (P) => `Con lo que cobra, una familia de jornaleros gasta el ${Math.round((P.vida.gasto[0] / P.vida.entra[0]) * 100)} % en lo más básico. Quieren que suba el salario mínimo.`,
  alquiler: (P) => `Un obrero paga de alquiler el ${Math.round(P.vida.alquiler[1])} % de lo que entra en casa. Hace nada pagaba menos.`,
  barrio: (P) => `El ${Math.round((1 - servidos(P)) * 100)} % de las casas no tiene cerca escuela, médico ni jardín. Hay firmas, pancartas y una reunión en la parroquia.`,
  compra: (P) => `La verdura cuesta un ${Math.round((P.precios.hortaliza / P.base.hortaliza - 1) * 100)} % más de lo normal. Han decidido no comprar hasta que baje.`,
  libertad: () => 'No quieren más al sindicato vertical. Se reúnen en las parroquias y en los bares y ya son muchos.',
  campo: () => 'Dicen que venden por menos de lo que les cuesta. Hay tractores en fila a la entrada de la ciudad.',
  bus: () => 'Una hora andando para ir a trabajar. Han parado un autobús en mitad de la calle y no se bajan.',
};
const PAGO = { salario: 260, alquiler: 420, barrio: 380, compra: 300, libertad: 0, campo: 320, bus: 240 };

export const LUCHAS = Object.entries(PETICIONES).map(([k, d]) => ({
  id: `l_${k}`, de: k === 'campo' || k === 'salario' ? 'campo' : 'orden', tipo: 'basado', peso: (P) => 1.4 + P.lucha.malestar / 16, titulo: d.nombre,
  cuando: (P) => P.capitulos.includes('sindicatos') && !P.lucha.promesas.some((p) => p.que === k) && cuando[k](P),
  con: (P) => { const x = Math.round(PAGO[k] * (1 + P.pob / 9000) / 10) * 10; return { texto: `${d.quien} están en la calle. ${TEXTO[k](P)}`, op: [
    { t: `Prometerlo: ${d.plazo} meses para ${d.pide}`, e: { promesa: k, malestar: -6, vecinos: 2 } },
    ...(x ? [{ t: `Dar una ayuda y ganar tiempo (${x})`, e: { dinero: -x, malestar: -9, vecinos: 3 } }] : []),
    { t: 'Decir que no', e: { malestar: 9, vecinos: -5, empresa: 3, mod: huelga(2, 0.75) } },
    ...(P.leyes.calle < 2 ? [{ t: 'Mandar a los grises', e: { malestar: 16, vecinos: -11, madrid: 5, europa: -5, mod: huelga(1) } }] : []),
  ] }; },
}));

export const nuevaLucha = () => ({ malestar: 18, organizados: 0, promesas: [], cumplidas: 0, rotas: 0 });

/** Cada mes: sube o baja el malestar, y se mira si has cumplido lo prometido. */
export function cerrarLucha(P) {
  const L = P.lucha;
  const meta = limitar(suma(motivosCalle(P)), 0, 100);
  L.malestar = limitar(L.malestar + (meta - L.malestar) * 0.05, 0, 100);
  const org = limitar((P.cuenta.taller / Math.max(300, P.cuenta.activos)) * 45 + [2, 16, 32][P.leyes.sindicatos] + (P.anyo() - 1964) * 0.8, 0, 90);
  L.organizados += (org - L.organizados) * 0.04;
  for (const p of [...L.promesas]) {
    const D = PETICIONES[p.que]; p.quedan--;
    if (D.listo(P, p.foto)) { L.promesas.splice(L.promesas.indexOf(p), 1); L.cumplidas++; P.efecto({ malestar: -15, vecinos: 6, influencia: 5 }); P.diario.unshift({ mes: P.mes(), titulo: `Promesa cumplida: ${D.nombre.toLowerCase()}`, tipo: 'proyecto' }); P.nota = `Has cumplido: «${D.nombre}». Se nota en la calle.`; } else if (p.quedan <= 0) {
      L.promesas.splice(L.promesas.indexOf(p), 1); L.rotas++; L.por = [`No cumpliste «${D.nombre.toLowerCase()}»`, P.luna()]; P.efecto({ malestar: 16, vecinos: -8, mod: huelga(3) }); P.diario.unshift({ mes: P.mes(), titulo: `Huelga: no cumpliste «${D.nombre.toLowerCase()}»`, tipo: 'inventado' }); P.nota = `No cumpliste «${D.nombre}». Hay huelga durante tres meses.`;
    }
  }
}
