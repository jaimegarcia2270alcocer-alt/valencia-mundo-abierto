// Por qué está contenta o enfadada la gente, sumando a sumando. De aquí salen las cifras del juego y también lo que se cuenta al jugador: así nunca se contradicen.
import { LEYES } from './politica.js';
import { enfado } from './opinion.js';
import { tono } from './prensa.js';
import { animoUrgencias } from './urgencias.js';
import { parado } from './tropiezos.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
export const suma = (l) => l.reduce((s, m) => s + m.v, 0);

/** Lo que piensan de ti los vecinos, de 0 a 100. v: cuánto suma o resta. ir: dónde se arregla. */
export function motivosVecinos(P) {
  const leyes = Object.entries(P.leyes).reduce((s, [k, l]) => s + (LEYES[k]?.vecinos?.[l] ?? 0), 0), chabolas = P.chabolas[0] + P.chabolas[1];
  return [
    { id: 'base', v: 50 },
    { id: 'barrio', nombre: 'Escuelas, médicos y parques', v: P.calidad + (P.capitulos.includes('orden') ? 9.5 : 8) - 50, ir: 'servicio' },
    { id: 'urgencias', nombre: 'Lo que tardan ambulancias y bomberos', v: animoUrgencias(P), ir: 'urgencias' },
    { id: 'ahogo', nombre: 'Familias que no llegan a fin de mes', v: -Math.max(0, P.vida.ahogo - 8) * 0.28, ir: 'vida' },
    { id: 'leyes', nombre: 'Tus leyes', v: leyes * (P.regimen() === 'tecnocracia' ? 0.6 : 1.5), ir: 'normas' },
    { id: 'hechos', nombre: 'Proyectos, fiestas y sucesos', v: P.mod('vecinosMeta', 0), ir: 'proyectos' },
    { id: 'prensa', nombre: 'Lo que dice el periódico', v: tono(P) * 0.05 },
    { id: 'pide', nombre: 'Cosas que piden y no llegan', v: -enfado(P), ir: 'vecinos' },
    { id: 'paro', nombre: 'El paro', v: -Math.max(0, P.paro - 9) * 0.8, ir: 'zona' },
    { id: 'sobres', nombre: 'La corrupción', v: -P.corrupcion * 0.12, ir: 'gobierno' },
    { id: 'parado', nombre: 'El dinero guardado sin gastar', v: -Math.min(18, parado(P) * 10), ir: 'cuentas' },
    { id: 'vivienda', nombre: 'Faltan casas', v: -Math.max(0, P.demanda.vivienda - 60) * 0.4, ir: 'zona' },
    { id: 'retraso', nombre: 'La ciudad crece menos de lo esperado', v: -P.retraso() * 40, ir: 'zona' },
    { id: 'chabolas', nombre: 'Gente en chabolas', v: -Math.min(14, (chabolas / Math.max(200, P.pob)) * 60), ir: 'zona' },
  ];
}

const ALQ = (P, g) => Object.entries(P.leyes).reduce((s, [k, l]) => s + (LEYES[k][g]?.[l] ?? 0), 0);
/** Lo mismo para tenderos, llauradors y empresarios. */
export function motivosGrupo(P, g) {
  if (g === 'vecinos') return motivosVecinos(P);
  const ar = P.comercio.aranceles, I = P.impuestos, T = P.trafico, leyes = { id: 'leyes', nombre: 'Tus leyes y ayudas', v: ALQ(P, g), ir: 'normas' };
  if (g === 'comercio') return [{ id: 'base', v: 56 }, leyes, { id: 'demanda', nombre: P.demanda.comercio > 0 ? 'Clientes de sobra' : 'Pocos clientes por tienda', v: limitar(P.demanda.comercio, -60, 60) * 0.14, ir: 'zona' }, { id: 'atasco', nombre: 'Atascos', v: -T.atasco * 70, ir: 'trafico' }, { id: 'impuesto', nombre: 'El impuesto al comercio', v: -(I.comercio - 9) * 3, ir: 'impuestos' },
    { id: 'arancel', nombre: 'Los aranceles', v: -ar.fabrica * 0.28 - ar.campo * 0.15, ir: 'comercio' }, { id: 'hechos', nombre: 'Proyectos, fiestas y sucesos', v: P.mod('comercioMeta', 0), ir: 'proyectos' }, { id: 'retraso', nombre: 'La ciudad crece menos de lo esperado', v: -P.retraso() * 14, ir: 'zona' }];
  if (g === 'huerta') return [{ id: 'base', v: 52 }, leyes, { id: 'verdura', nombre: 'El precio de la verdura', v: (P.precios.hortaliza / 4 - 1) * 26, ir: 'comercio' }, { id: 'naranja', nombre: 'El precio de la naranja', v: (P.precios.naranja / 6 - 1) * 16, ir: 'comercio' }, { id: 'impuesto', nombre: 'El impuesto a la huerta', v: -(I.huerta - 6) * 4, ir: 'impuestos' },
    { id: 'tomas', nombre: 'Campos expropiados', v: -Math.min(16, (P.cuenta.tomas ?? 0) * 2.5) }, { id: 'arancel', nombre: 'El arancel a la comida de fuera', v: ar.campo * 0.3, ir: 'comercio' }, { id: 'hechos', nombre: 'Proyectos, fiestas y sucesos', v: P.mod('huertaMeta', 0), ir: 'proyectos' }];
  return [{ id: 'base', v: 54 }, leyes, { id: 'demanda', nombre: P.demanda.taller > 0 ? 'Hay sitio para más talleres' : 'Se vende menos de lo que se fabrica', v: limitar(P.demanda.taller, -60, 60) * 0.12, ir: 'zona' }, { id: 'impuesto', nombre: 'El impuesto a los talleres', v: -(I.taller - 9) * 3, ir: 'impuestos' }, { id: 'atasco', nombre: 'Atascos', v: -T.atasco * 40, ir: 'trafico' },
    { id: 'materia', nombre: 'El arancel a la materia prima', v: -ar.materia * 0.55, ir: 'comercio' }, { id: 'arancel', nombre: 'El arancel a lo fabricado fuera', v: ar.fabrica * 0.12, ir: 'comercio' }, { id: 'manos', nombre: 'No encuentran a quién contratar', v: P.paro < 3 ? -5 : 0, ir: 'zona' }];
}

/** La paciencia de Madrid. */
export function motivosMadrid(P) {
  const leyes = P.regimen() === 'tecnocracia' ? Object.entries(P.leyes).reduce((s, [k, l]) => s + (LEYES[k].madrid?.[l] ?? 0), 0) : 0;
  return [{ id: 'base', v: 46 }, { id: 'leyes', nombre: 'Tus leyes', v: leyes, ir: 'normas' }, { id: 'hechos', nombre: 'Ministros, proyectos y sucesos', v: P.mod('madridMeta', 0), ir: 'gobierno' }, { id: 'pob', nombre: 'La ciudad crece', v: Math.min(12, P.pob / 1200) },
    { id: 'deuda', nombre: 'Debes dinero', v: P.dinero < 0 ? -22 : 0, ir: 'cuentas' }, { id: 'calle', nombre: 'Vecinos muy enfadados', v: P.grupos.vecinos < 30 ? -10 : 0, ir: 'gobierno' }];
}

/** Hacia dónde tira el malestar de la calle, de 0 a 100. Aquí sumar es malo. */
export function motivosCalle(P) {
  const V = P.vida;
  return [
    { id: 'base', v: 12 },
    { id: 'ahogo', nombre: 'Familias que no llegan a fin de mes', v: V.ahogo * 0.42, ir: 'vida', dice: `Al ${Math.round(V.ahogo)} % de las familias no le llega el sueldo.` },
    { id: 'gini', nombre: 'Unos pocos tienen mucho', v: Math.max(0, V.gini - 0.36) * 120, ir: 'normas', dice: 'Unos pocos ganan mucho y la mayoría lo ve.' },
    { id: 'paro', nombre: 'El paro', v: Math.max(0, P.paro - 7) * 1.3, ir: 'zona', dice: `Hay un ${Math.round(P.paro)} % de paro.` },
    { id: 'alquiler', nombre: 'Los alquileres', v: Math.max(0, P.alquiler - 1.2) * 26, ir: 'normas', dice: `Una familia obrera paga de alquiler el ${Math.round(V.alquiler[1])} % de lo que gana.` },
    { id: 'impuestos', nombre: 'El impuesto a las casas', v: Math.max(0, P.impuestos.vivienda - 9) * 3.5, ir: 'impuestos', dice: `El impuesto a las casas está en el ${P.impuestos.vivienda} %.` },
    { id: 'sindicatos', nombre: 'Lo que dejas hacer a los sindicatos', v: [7, 2, -6][P.leyes.sindicatos], ir: 'normas', dice: 'Los sindicatos libres siguen prohibidos.' },
    { id: 'salario', nombre: 'El salario mínimo', v: [5, 0, -5][P.leyes.salario], ir: 'normas', dice: 'No hay un salario mínimo decente.' },
    { id: 'barrio', nombre: 'Escuelas, médicos y parques', v: -(P.calidad - 45) * 0.35, ir: 'servicio', dice: 'A los barrios les faltan escuelas, médicos o parques.' },
  ];
}

/** La causa principal del malestar: un suceso reciente o algo que sigue pasando. */
export function causaCalle(P) {
  const L = P.lucha, l = motivosCalle(P), sobra = L.malestar - limitar(suma(l), 0, 100), m = l.filter((x) => x.nombre).sort((a, b) => b.v - a.v)[0];
  if (sobra > 8 && L.por && P.luna() - L.por[1] < 30) return { dice: `Todavía escuece «${L.por[0]}».`, pasa: true };
  if (sobra > 12 || m.v < 4) return { dice: 'Viene de líos de antes.', pasa: true };
  return m;
}

/** Qué tipo de suelo hace falta y por qué. */
export function motivosDemanda(P) {
  const D = P.demanda, [jor, obr, tit] = P.cubierto.map((v) => 1 - v), N = (v) => Math.round(v), manos = Math.max(jor, obr) > 0.06, latas = P.chabolas[0] + P.chabolas[1];
  return [
    { k: 'vivienda', nombre: 'Casas', v: D.vivienda, por: D.vivienda > 25 ? (latas > 15 ? `Hay ${N(latas)} personas en chabolas.` : P.paro < 3.5 ? 'Sobra trabajo y viene gente de fuera a por él.' : 'Hay familias que quieren venir y no encuentran piso.') : D.vivienda < -25 ? 'Hay pisos vacíos.' : P.paro > 9 ? 'Con tanto paro viene poca gente.' : 'Casi todos tienen casa.' },
    { k: 'comercio', nombre: 'Comercios', v: D.comercio, por: D.comercio > 25 ? 'Hay pocas tiendas para tantos vecinos.' : manos ? 'Faltan dependientes: nadie abre sin gente.' : P.impuestos.comercio > 12 ? `El impuesto del ${P.impuestos.comercio} % frena a quien quiere abrir.` : 'Hay tiendas para todos.' },
    { k: 'taller', nombre: 'Industria', v: D.taller, por: D.taller > 25 ? (P.paro > 8 ? `Hay un ${N(P.paro)} % de paro y se vende lo que se fabrica.` : 'Se vende más de lo que se fabrica.') : obr > 0.06 ? 'Faltan obreros: trae vecinos o pon escuelas.' : jor > 0.06 ? 'Faltan peones: trae vecinos con vivienda barata.' : P.impuestos.taller > 13 ? `El impuesto del ${P.impuestos.taller} % las echa.` : 'Con las que hay basta.' },
    { k: 'oficina', nombre: 'Oficinas', v: D.oficina, por: tit > 0.06 ? `Faltan titulados para el ${N(tit * 100)} % de los puestos: pon institutos y vivienda mejor.` : D.oficina > 25 ? 'Hay titulados y pocos despachos.' : 'Hay despachos de sobra.' },
    { k: 'huerta', nombre: 'Huerta', v: D.huerta, por: D.huerta > 25 ? 'La cosecha se paga bien.' : jor > 0.06 ? 'Faltan jornaleros.' : P.impuestos.huerta > 9 ? `El impuesto del ${P.impuestos.huerta} % desanima.` : 'La cosecha se paga poco.' },
  ];
}
