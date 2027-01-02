// Mide el equilibrio: un jugador automático vive varios años y cuenta cómo va la economía.
// Uso: npm run equilibrio               (todas las maneras de jugar, 1964-1984, y un resumen comparado)
//      npm run equilibrio -- normal 57 120 [carpeta]   (una sola: manera, semilla, meses y dónde guardar partidas)
import { APUESTAS, firmar, hecho, pegaPlan } from '../src/simulacion/plan.js';
import { cortarCinta, empezarGrande, GRANDES, pararGrande } from '../src/simulacion/grandes.js';
import { Medidor } from './medidor.js';
import { abrirRuta, COMPANIAS, cuesta, pegaRuta, RUTAS } from '../src/simulacion/aerolineas.js';
import { atraso, costeModernizar, mejorar, modernizar, pegaMejora, pegaModernizar, siguiente } from '../src/simulacion/mejoras.js';
import * as L from '../src/simulacion/albufera.js';
import { tratoExpats } from '../src/simulacion/expats.js';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { proponer, recibir } from '../src/simulacion/cortes.js';
import { LEYES as NORMAS } from '../src/simulacion/politica.js';
import { Partida } from '../src/simulacion/partida.js';
import { FIESTAS, PROYECTOS } from '../src/simulacion/politica.js';
import { buscarSitio, marchaDe, ponerSitio, puertaDe, SITIOS } from '../src/simulacion/sitios.js';

/** El aeropuerto y la estación, donde los pondría una persona: un sitio que valga, con su calle y su aparcamiento. */
function coloca(P, o) {
  const s = SITIOS[o] && buscarSitio(P, o, ...(o === 'aeropuerto' ? [-4700, 1750, 0.95] : [-820, 40, 1.57])); if (!s) return P.empezar(o); if (!P.empezar(o, s.s)) return;
  const [x, y] = puertaDe(o, P.sitios[o]), q = buscarSitio(P, 'parking', x, y); if (q && P.dinero > q.dinero) ponerSitio(P, q);
  if (!marchaDe(P, o).llega) { const l = [...P.red.nodos.values()].filter((n) => n.tramos.length && !n.nivel).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)), punta = l.find((n) => Math.hypot(n.x - x, n.y - y) > 25); for (const n of l.slice(2, 40)) { if (P.calles([punta, n], 1).ok && marchaDe(P, o).llega) break; } }
  console.log(`  ${o} en ${Math.round(s.s.x)},${Math.round(s.s.y)}: va al ${Math.round(marchaDe(P, o).v * 100)} %`);
}
import * as C from '../src/simulacion/comercio.js';
import { abierto as abiertoPuerto, aforo, ensancharCamino, hacerEtapa, mercancia, obraCamino, pegaCamino, pegaEtapa, propia, puertoDe, siguienteEtapa } from '../src/simulacion/puerto.js';
import { DECADAS } from '../src/simulacion/avance.js';
import { TRANSPORTE } from '../src/simulacion/trafico.js';
import { cambiarOrden, PALANCAS } from '../src/simulacion/orden.js';
import { darPaso, PASOS, pegaPaso } from '../src/simulacion/futuro.js';
import { SERVICIOS } from '../src/simulacion/economia.js';
import { TECNICAS } from '../src/simulacion/ciencia.js';
import { EMPRESAS, pegaEmpresa, traerEmpresa } from '../src/simulacion/empresas.js';
/** Como una persona: si hay pleno, la norma se propone; si no, se firma. */
const norma = (P, k, n) => (P.capitulos.includes('grupos') && !NORMAS[k].ayuda ? proponer(P, k, n) : P.ley(k, n));

const [modo, semilla = 57, meses = 96, carpeta] = process.argv.slice(2), R = Math.round;
// Cada jugador puntúa las respuestas a su manera (gusta), pinta el suelo a su manera (casas, taller) y manda a su manera.
const JUGADORES = {
  normal: { gusta: { vecinos: 1, empresa: 1, comercio: 1, huerta: 1, madrid: 1, dinero: 0.004, corrupcion: -3 } },
  prudente: { gusta: { dinero: 0.02, corrupcion: -3, madrid: 1.5, vecinos: 0.6 }, colchon: 4000, impuestos: 8 },
  vecinal: { gusta: { vecinos: 3, huerta: 1.5, malestar: -2, empresa: -0.3, corrupcion: -2 }, impuestos: 10, leyes: ['salario', 'sindicatos', 'calle', 'lengua', 'reparto', 'prensa'], servicios: 3, pie: true },
  industrial: { gusta: { empresa: 3, comercio: 2, madrid: 1, vecinos: -0.2, dinero: 0.004 }, impuestos: 6, taller: 3, leyes: ['industria'], densidad: true },
  avaricioso: { gusta: { dinero: 0.03, corrupcion: 1, vecinos: -0.5 }, impuestos: 14, promete: false },
  caotico: { azar: true },
  novato: { gusta: { vecinos: 1, dinero: 0.004, promesa: -99 }, novato: true },
};
/** Grandes obras: cuando sobra dinero, cada uno con su contrata. Alguno corta la cinta antes de acabar. */
function jugarGrandes(P, modo) {
  for (const k in P.grandes.obras) { const o = P.grandes.obras[k]; if (o.quieta && P.dinero > 3000) pararGrande(P, k); if ((modo === 'avaricioso' || o.hecho >= 1) && !o.buena) cortarCinta(P, k); }
  const c = { avaricioso: 'conocida', novato: 'barata', industrial: 'conocida', caotico: 'barata' }[modo] ?? 'concurso'; for (const k in GRANDES) if (P.dinero > GRANDES[k].coste * 0.5 + 1500 && !empezarGrande(P, k, c)) break;
}
/** Mejoras: una obra cada vez, y solo con dinero de sobra. El novato no se entera de que existen; el industrial pone al día sus naves. */
function jugarMejoras(P, modo) {
  if (modo === 'novato') return; const l = [...P.red.parcelas.values()], caja = { prudente: 4, avaricioso: 5 }[modo] ?? 2.2;
  if (l.filter((p) => p.mq === 'mejora').length < 3) { const p = l.filter((q) => q.sv && siguiente(q) && P.dinero > siguiente(q)[2] * caja && !pegaMejora(P, q)).sort((a, b) => siguiente(a)[2] - siguiente(b)[2])[0]; if (p) mejorar(P, p); }
  const v = l.find((p) => !pegaModernizar(P, p) && P.dinero > costeModernizar(p) * (modo === 'industrial' ? 6 : 12)); if (v) modernizar(P, v);
}
/** Cómo lleva la Albufera cada uno: comprarla si sobra dinero, un embarcadero, barcas que se llenen y las obras que quepan. */
function jugarLago(P, modo) {
  const A = P.albufera; if (A.mia === null) { if (P.dinero > L.PRECIO_LAGO.dinero * 2) L.comprarLago(P); return; }
  if (!A.obra) for (const k of Object.keys(L.OBRAS).sort((a, b) => L.OBRAS[a].dinero - L.OBRAS[b].dinero)) if (!(L.OBRAS[k].emb && A.obras.some((o) => L.OBRAS[o].emb) && A.barcas < L.huecosBarcas(P)) && P.dinero > L.OBRAS[k].dinero * 3 && !L.empezarObra(P, k)) break;
  if (A.gente > A.barcas * 170 || A.barcas < 2) L.ponerBarca(P, 1); if (modo === 'avaricioso') L.cambiarLago(P, 'precio', 2); if (modo === 'industrial') L.cambiarLago(P, 'compuertas', 'ciudad'); if (modo === 'vecinal') L.cambiarLago(P, 'compuertas', 'lago');
}
if (!modo) {
  const hechos = []; let faltan = Object.keys(JUGADORES).length;
  for (const m of Object.keys(JUGADORES)) spawn(process.execPath, [import.meta.filename, m, semilla, process.argv[4] ?? 240], { stdio: ['ignore', 'pipe', 'inherit'] }).stdout.on('data', function (d) { (this.t ??= []).push(d); }).on('end', function () {
    const t = Buffer.concat(this.t ?? []).toString(); hechos.push([m, t]); if (process.argv.includes('todo')) console.log(t);
    if (!--faltan) for (const [, x] of hechos) console.log(x.split('\n').filter((l) => l.startsWith('#')).join('\n'));
  });
} else jugar();

function jugar() {
  const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url))), P = Partida.nueva(mapa, +semilla), [mx, my] = mapa.casco, sucesos = [], tarde = [], capitulos = [], filas = [], B = JUGADORES[modo], novato = !!B.novato, marcas = {}, pulso = [], sinDar = { quieto: 0, peor: 0, ricos: 0, solas: 0 }, med = new Medidor(); let ultimo = 0;
  const L = () => [...P.red.parcelas.values()], cerca = (a, b) => Math.hypot(a.x - mx, a.y - my) - Math.hypot(b.x - mx, b.y - my), tipo = (p) => P.red.tramos.get(p.t).tipo, mio = (p) => P.red.esMio(p.x, p.y);
  const zonas = (z, n) => { const f = z === 4 ? 1 : 0; for (const p of L().filter((q) => (!q.z || (q.z === 4 && !f)) && (z === 4 || (q.f === f && tipo(q))) && mio(q)).sort(cerca).slice(0, n)) P.zonificar(p, z, P.abierto('d3') && P.pob > 4000 ? 3 : P.abierto('d2') ? 2 : 1, z === 1 ? (P.abierto('e2') ? [0, 1, 2, 1][p.id % 4] : p.id % 3 ? 1 : 0) : 1); };
  const pon = (sv) => { const p = L().filter((q) => !P.pegaServicio(q, sv)).sort((a, b) => (a.z - b.z) || (P.pob > 1500 ? a.da - b.da : 0) || cerca(a, b))[0]; if (p) return P.servicio(p, sv); const v = P.abierto(sv) && SERVICIOS[sv].coste >= 1500 && P.dinero > SERVICIOS[sv].coste * 1.2 && L().filter((q) => q.n && q.n < 3 && !q.f && mio(q) && tipo(q) && q.z !== 5 && !q.obra).sort((a, b) => a.o - b.o)[0]; if (!v) return; P.demolerParcela(v); return !P.pegaServicio(v, sv) && P.servicio(v, sv); }; // sin sitio, tira lo más vacío
  const recs = []; let k = 0, rojo = 0, min = P.dinero;
  while (P.luna() < +meses) {
    if (P.suceso) {
      const f = P.fichaSuceso(), puede = f.op.map((o, n) => [o, n]).filter(([o]) => !o.no), nota = ([o]) => (B.azar ? P.azar() : Object.entries(B.gusta).reduce((a, [k, v]) => a + v * (k === 'promesa' ? (o.e.promesa ? 1 : 0) : +(o.e[k] ?? 0)), 0) - ((o.e.dinero ?? 0) < -Math.max(0, P.dinero * 0.4) ? 50 : 0));
      if (puede.length < 2) sinDar.solas++; const i = puede.sort((a, b) => nota(b) - nota(a))[0][1];
      med.suceso(f); sucesos.push(`${P.luna()}:${f.id}`); if (f.mes) tarde.push([P.mes() - f.mes, f.id]); P.responder(i); ultimo = P.luna();
    }
    if (P.novedad?.startsWith?.('cap:')) capitulos.push(`${P.luna()}:${P.novedad.slice(4)}`);
    if (P.novedad) ultimo = P.luna(); P.novedad = null; { const r = P.recados, antes = r.act, h = r.hechos; P.avanzar(); if (r.act !== antes) recs.push(`${P.luna()}:${r.act ? `+${r.act.id}` : r.hechos > h ? 'hecho' : 'no'}`); } if (P.dinero < 0) rojo++; min = Math.min(min, P.dinero);
    if (P.semana % 4 === 1) { turno(); if (process.env.PRISA && P.luna() > 60) for (const k in P.gastado) P.gastado[k] += DECADAS[P.decada].meta[k] / +process.env.PRISA; } // PRISA=30: cada década en 30 meses de gasto
    if (P.semana % 4 === 0) med.mes(P);
    if (P.semana % 4 === 0) { const q = P.luna() - ultimo; sinDar.peor = Math.max(sinDar.peor, q); if (q > 5) sinDar.quieto++; if (P.dinero > 40 * Math.max(200, P.gasto ?? 0) && P.dinero > 30000) sinDar.ricos++; for (const m of [100, 1000, 3000, 10000, 30000]) if (P.pob >= m) marcas[m] ??= P.anyo(); }
    if (process.env.SALTO && P.semana % 4 === 0 && P.luna() > 60) P.avance = Math.min(P.tope(), P.avance + +process.env.SALTO); // SALTO=5: la historia corre seis veces más, para ver partidas largas
    if (P.luna() % 12 === 0 && P.semana % 4 === 0) { const V = P.vida; filas.push([P.luna(), P.anyo(), P.pob, R(P.dinero), R(P.saldo), R(P.paro), R(P.pib), R(P.exporta), R(P.importa), R(P.despensa() * 100), P.alquiler.toFixed(2), R(V.mediana * 1000), R(V.real * 1000), R(V.coste), V.gini.toFixed(2), R(V.ahogo), R(P.lucha.malestar), R(P.confianza()), R(P.madrid), R(P.trafico.atasco * 100), R(P.orden?.crimen ?? 0), R(P.futuro?.soberania ?? 0)]); if (carpeta) writeFileSync(`${carpeta}/${modo[0]}q${P.luna()}.txt`, P.guardar()); }
  }
  const cab = ['mes', 'año', 'pob', 'caja', 'saldo', 'paro', 'pib', 'vende', 'compra', 'comida%', 'alq', 'mediana', 'real', 'coste', 'gini', 'ahogo%', 'malest', 'apoyo', 'madrid', 'atasco', 'crimen', 'soberan'];
  console.log(`== ${modo}, semilla ${semilla} · históricos ${tarde.length}, retraso medio ${R(tarde.reduce((a, b) => a + b[0], 0) / Math.max(1, tarde.length))} meses, peor ${tarde.sort((a, b) => b[0] - a[0])[0]} · semanas en rojo ${rojo}, caja mínima ${R(min)}`); console.log([cab, ...filas].map((f) => f.map((v) => String(v).padStart(8)).join('')).join('\n'));
  const u = (o) => Object.entries(o).filter(([, v]) => v > 0.5).map(([a, v]) => `${a} ${R(v)}`).join(', '); { const Z = puertoDe(P), A = aforo(P); console.log(`# puerto: ${Z.hechas.join(' ')} +${Z.mas}${Z.obra ? ` (obra ${Z.obra.id})` : ''}; pasa ${R(propia(P))}+${R(Z.paso)} de ${R(A.total)} t, frena ${A.frena}; guarda ${R(Z.hay)}; camino ${P.accesos.puerto.aguanta}; líneas ${Object.values(P.comercio.lineas).join('+') || 0}; camión ${R(P.uso.camion)} de ${R(C.capacidad(P, 'camion'))}`); }
  console.log(`recados: ${recs.join(' ')}`); console.log(`entra: ${u(P.entradas)}\nsale: ${u(P.gastos)}\ncapítulos: ${capitulos.join(' ')}\nsucesos: ${sucesos.join(' ')}\nhechos: ${P.hechos.join(' ')} · empresas: ${P.empresas.join(' ')} · promesas ${P.lucha.cumplidas} cumplidas, ${P.lucha.rotas} rotas · uso ${u(P.uso)}\n`);

  if (process.env.DIVERSION) return console.log(med.informe(modo));
  const V = P.vida, e = Object.entries(marcas).map(([k, v]) => `${k}→${v}`).join(' ');
  console.log(`# ${modo.padEnd(11)} ${P.anyo()} ${P.tropiezos.length ? `tropiezos: ${P.tropiezos.map(([m, t]) => `${t} ${Math.floor(m / 12)}`).join(', ')}` : 'sin tropiezos'} · pob ${P.pob} (${e}) · caja ${R(P.dinero)}, saldo ${R(P.saldo)}, rojo ${rojo} sem., mínima ${R(min)}\n#   paro ${R(P.paro)} %, real ${R(V.real * 235)} €, Gini ${V.gini.toFixed(2)}, ahogo ${R(V.ahogo)} %, malestar ${R(P.lucha.malestar)}, apoyo ${R(P.confianza())}, Madrid ${R(P.madrid)}, crimen ${R(P.orden?.crimen ?? 0)}, atasco ${R(P.trafico.atasco * 100)} %, a pie ${P.trafico.andando}\n#   sucesos ${sucesos.length}, distintos ${new Set(sucesos.map((x) => x.split(':')[1])).size}, sin elección real ${sinDar.solas}; meses sin novedad: ${sinDar.quieto} (racha ${sinDar.peor}); meses forrado sin saber en qué gastar: ${sinDar.ricos}`);
  { const A = P.albufera; console.log(A.mia === null ? '#   la Albufera, sin comprar' : `#   Albufera desde el mes ${A.mia}: agua ${R(A.agua)}, ${A.barcas} barcas, ${A.gente} visitas, entra ${R(A.ingreso)} y cuesta ${R(A.gasto)}, turismo ${R(A.turismo)}; ${Object.entries(A.voz).map(([k, v]) => `${k} ${R(v)}`).join(', ')}; obras ${A.obras.join(' ') || 'ninguna'}`); }

  { const l = [...P.red.parcelas.values()], n = l.reduce((s, p) => s + (p.mj ?? 0), 0); if (P.abierto('mejoras')) console.log(`#   mejoras hechas ${n}; de ${l.filter((p) => p.n && [2, 3, 6].includes(p.z)).length} sitios de trabajo, viejos ${l.filter((p) => p.z !== 5 && atraso(P, p)).length}`); }
  { const g = Object.entries(P.grandes.obras); if (g.length) console.log(`#   grandes obras: ${g.map(([k, o]) => `${k} ${R(o.hecho * 100)} %${o.quieta ? ' parada' : ''}, costó ${R(o.pagado)} (${R((o.pagado / GRANDES[k].coste) * 100)} %)`).join('; ')}`); }

  function turno() {
    const libres = (z) => L().filter((p) => p.z === z && !p.n && !p.obra && mio(p)).length, D = P.demanda, S = P.suministro;
    if (P.luna() === 0 && P.semana === 1) for (let i = 0; i < 3; i++) calle();
    if (!S.luz.da) pon('caseta');
    for (const [r, l] of [['agua', ['bombeo', 'deposito', 'pozo']], ['luz', ['fusion', 'nuclear', 'marina', 'gas', 'termosolar', 'termica', 'molino', 'incineradora', 'solar', 'subestacion', 'caseta'].filter((s) => SERVICIOS[s].coste < P.dinero * 0.7 || s === 'caseta')]]) if (S[r].pide > S[r].da * 0.8 && !L().some((p) => l.includes(p.sv) && p.obra)) for (const s of l) if (P.abierto(s) && pon(s)) break;
    if (D.vivienda > 10 && libres(1) < 6) zonas(1, 6); if (P.abierto('zona2') && D.comercio > 20 && libres(2) < 2) zonas(2, 2); if (P.abierto('zona3') && D.taller > 10 / (B.taller ?? 1) && libres(3) < 3 * (B.taller ?? 1)) zonas(3, 3 * (B.taller ?? 1)); if (P.abierto('zona6') && D.oficina > 15 && libres(6) < 2) zonas(6, 2);
    if (P.abierto('albufera')) jugarLago(P, modo); if (P.abierto('grandes')) jugarGrandes(P, modo); if (P.abierto('plan')) for (const k of P.cuatro.mano) for (const q of modo === 'prudente' ? [0] : modo === 'avaricioso' ? [] : [2, 1, 0]) if (P.saldo > 40 && !pegaPlan(P, k, q) && P.dinero > (q ? 4000 * q : 900)) { firmar(P, k, q); break; } if (P.abierto('mejoras')) jugarMejoras(P, modo);
    if (P.abierto('aerolineas') && P.luna() % 4 === 0 && P.influencia > 40) for (const k in RUTAS) { const c = Object.keys(COMPANIAS).find((x) => cuesta(P, k, x) < Math.max(0, P.saldo) * 0.2 && !P.vuelos.rutas[k] && !pegaRuta(P, k, x)); if (c) { abrirRuta(P, k, c); break; } }
    if (P.abierto('expats') && P.expats.alquiler > 0.09 && P.expats.trato !== 2) tratoExpats(P, 2);
    if (!novato && P.capitulos.includes('compra') && D.huerta > 10 && P.despensa() < 0.5 && libres(4) < 4) zonas(4, 4);
    if (B.impuestos && P.luna() === 14) for (const i in P.impuestos) P.impuesto(i, B.impuestos);
    if (B.azar && P.luna() > 14 && P.luna() % 7 === 0) { const l = Object.keys(P.impuestos); P.impuesto(l[Math.floor(P.azar() * l.length)], Math.floor(P.azar() * 20)); const k = Object.keys(P.leyes)[Math.floor(P.azar() * Object.keys(P.leyes).length)]; if (P.abierto('politica')) norma(P, k, Math.floor(P.azar() * 3)); }
    if (!B.azar && !novato && (P.saldo < -20 || (P.dinero < 0 && P.saldo < 60)) && P.luna() % 3 === 0) { const l = Object.keys(P.impuestos).sort((a, b) => P.impuestos[a] - P.impuestos[b])[0]; P.impuesto(l, P.impuestos[l] + 1); }
    if (P.dinero < (B.colchon ?? 0) && P.luna() > 30) return;
    if (B.pie && P.abierto('peatonal') && P.luna() % 6 === 0 && P.dinero > 2500) { const t = [...P.red.tramos.values()].filter((q) => q.tipo === 1 && !q.peatonal && !q.alto).sort((a, b) => b.pie - a.pie)[0]; if (t) P.peatonal(t); }
    const sinSuelo = () => L().filter((p) => !p.z && !p.f && tipo(p) && mio(p)).length < 10, urge = D.vivienda > 60 && libres(1) < 3, guarda = !urge && P.abierto('proyectos') && !P.enCurso && P.puntos.desarrollo > 30 ? 1300 : 0; // si faltan casas, primero las calles
    if (P.dinero > 500 + guarda) {
      for (let i = P.dinero > 8000 && P.pob > 6000 ? 4 : urge ? 2 : 1; i && sinSuelo(); i--) calle();
      if (P.luna() % Math.ceil((P.pob > 2500 ? 3 : 8) / (B.servicios ?? 1)) === 0 && P.saldo > 40 && P.dinero > 900) { const l = Object.keys(SERVICIOS).filter((s) => !SERVICIOS[s].grupo && P.abierto(s) && SERVICIOS[s].coste < P.dinero * 0.6 && (SERVICIOS[s].mes < P.saldo * 0.6 || SERVICIOS[s].gana) && (P.sedes[s] ?? 0) < (['escuela', 'parque', 'ambulatorio', 'mercado'].includes(s) ? 99 : 1 + P.pob / 15000)); if (l.length) pon(l[k++ % l.length]); }
      const t = P.peorTramo(); if (P.trafico.peor > 0.9 && t.tipo < 3 && P.abierto('calle2')) P.mejorar(t, t.tipo + 1);
    }
    if (P.abierto('terreno') && P.dinero > 900 + guarda && L().filter((p) => !p.z && !p.f && mio(p)).length < 30) { const q = [...P.red.enVenta()].find((x) => !P.pegaTerreno(x)); if (q) P.comprar(q); }
    if (P.abierto('politica')) for (const [a, b] of [['hacienda', 'economista'], ['obras', 'ingeniero'], ['orden', 'periodista'], ['campo', 'perita']]) if (!P.gabinete[a] && P.saldo > 25) { P.nombrar(a, b); break; }
    if (P.abierto('proyectos')) for (const o of P.hechos.includes('plansur') && !P.hechos.includes('cesion') && P.madrid >= 40 ? ['cesion'] : ['jardin', ...Object.keys(PROYECTOS)]) if (o !== 'recalificar' && o !== 'via' && o !== 'salerurba' && !P.pega(o) && P.dinero > PROYECTOS[o].dinero * 1.2) { coloca(P, o); break; }
    if (P.abierto('fiestas')) { const f = Object.keys(FIESTAS).find((x) => !P.pegaFiesta(x)); if (f) P.fiesta(f); else if (P.puntos.sociedad > 25) P.verbena(); }
    if (novato) return;
    if (P.abierto('proyectos') && P.puntos.desarrollo > 60) for (const k of ['barrios', 'industria', 'aire', 'tiendas', 'huerta']) if (P.dinero > P.precioPlan(k) * 1.5 + guarda && P.plan(k)) break;
    { const E = P.cortes.empuja; if (E && E.fuerza > 50 && P.influencia > 15 && !B.azar) { if (E.g !== 'empresa' || modo === 'industrial') norma(P, E.k, E.nivel); else recibir(P); } }
    for (const { que } of P.lucha.promesas) { // cumple lo que promete
      if (que === 'salario' || que === 'alquiler') norma(P, que, Math.min(2, P.leyes[que] + 1)); if (que === 'libertad') norma(P, 'sindicatos', Math.min(2, P.leyes.sindicatos + 1)); if (que === 'campo') P.impuesto('huerta', P.impuestos.huerta - 1);
      if (que === 'barrio' && P.dinero > 500) for (const x of ['escuela', 'parque', 'ambulatorio']) if (P.abierto(x)) pon(x); if (que === 'bus' && P.dinero > 400 && P.abierto('bus') && P.lineas.length < 8) linea('bus'); if (que === 'compra') { zonas(4, 8); P.comercio.aranceles.campo = 0; for (const c of ['horta', 'ribera']) if (!C.invertir(P, c)) break; }
    }
    if (P.capitulos.includes('orden') && P.influencia > 20) { // manda como alguien sensato: algo de policía, hablar primero y plan de barrios
      const O = P.orden, quiere = { policia: O.crimen > 25 ? 2 : 1, mando: 0, barrio: O.crimen > 18 ? 2 : 1 };
      for (const k in quiere) if (O[k] !== quiere[k] && P.saldo > 80) { cambiarOrden(P, k, quiere[k]); break; }
      if (P.saldo > P.pob * 0.1 && P.dinero > P.pob * 2 && P.leyes.cuidado < 2 && P.influencia > 30) norma(P, 'cuidado', P.leyes.cuidado + 1); else if (P.saldo < 0 && P.leyes.cuidado) norma(P, 'cuidado', P.leyes.cuidado - 1);
      const ay = { vecinal: ['pensiones', 'joven', 'tienda'], industrial: ['empresas'], prudente: [], avaricioso: [] }[modo] ?? ['pensiones', 'campo', 'tienda'];
      if (P.abierto('politica')) { if (P.saldo > P.pob * 0.07 && P.dinero > P.pob && P.influencia > 45) { const k = ay.find((q) => P.leyes[q] < 2); if (k) norma(P, k, P.leyes[k] + 1); } else if (P.saldo < -P.pob * 0.01) { const k = ay.find((q) => P.leyes[q]); if (k) norma(P, k, 0); } }
      if (P.vida.gini > 0.37 && (P.leyes.reparto ?? 0) < 1 && P.influencia > 30) norma(P, 'reparto', 1);
    }
    for (const tipo of Object.keys(TRANSPORTE)) if (P.abierto(TRANSPORTE[tipo].cap ?? 'bus') && P.luna() % 9 === 0 && P.saldo > 150 && P.dinero > 3000 + guarda && P.lineas.filter((l) => (l.tipo ?? 'bus') === tipo).length < Math.min(4, 1 + P.pob / 9000)) linea(tipo);
    if (P.abierto('bici') && P.luna() % 4 === 0 && P.dinero > 2500) { let n = 0; for (const t of P.red.tramos.values()) if (!t.bici && t.tipo && !P.pegaBici(t) && n++ < 6) P.carril(t); }
    if (P.abierto('futuro') && process.env.RUMBO) for (const id of process.env.RUMBO.split(',')) if (!pegaPaso(P, id)) { darPaso(P, id); sucesos.push(`${P.luna()}:paso-${id}`); break; }
    if (P.madrid < 26 && P.regimen() === 'tecnocracia') { for (const l of ['prensa', 'calle', 'sindicatos']) if (P.leyes[l] > 0 && P.influencia > 20) { norma(P, l, P.leyes[l] - 1); break; } } // si Madrid se enfada, afloja
    else if (P.influencia > 45 && P.madrid > 35 && P.abierto('politica')) for (const l of B.leyes ?? ['industria', 'salario', 'prensa', 'sindicatos', 'calle', 'lengua']) if (P.leyes[l] < (P.anyo() < 1970 ? 1 : 2) && norma(P, l, P.leyes[l] + 1)) break;
    if (P.influencia > 60 && P.madrid > 40 && P.abierto('mundo')) P.viajar(['europa', 'eeuu'][P.luna() % 2]);
    if (P.hechos.includes('politecnico') && !L().some((p) => p.sv === 'politecnica') && P.dinero > 7600) pon('politecnica'); if (P.sedes.politecnica && P.dinero > 7000 && P.ciencia.gente > 30 + 30 * (P.sedes.laboratorio ?? 0) && (P.sedes.laboratorio ?? 0) < 5) pon('laboratorio');
    if (P.sedes.politecnica) { P.ciencia.sueldo = P.saldo > P.ciencia.gente * 8 ? 2 : P.saldo < 0 ? 0 : 1; const t = Object.keys(TECNICAS).filter((q) => !P.pegaTecnica(q) && P.dinero > TECNICAS[q].dinero * 1.5)[0]; if (t && P.puntos.desarrollo > TECNICAS[t].puntos) { P.investigar(t); sucesos.push(`${P.luna()}:investiga-${t}`); } }
    if (P.abierto('enlace') && P.dinero > 5000) { const b = ['-1,0', '-2,0', '-3,0'].find((q) => !P.red.terrenos.has(q)), e = L().find((p) => p.sv === 'enlace'); if (b) P.comprar(b); else if (!e) pon('enlace'); else if (e.n && !P.enchufada) P.tenderCable(e.x, e.y); }
    const cap = (c) => P.capitulos.includes(c), sobra = P.dinero > 1600 + guarda;
    if (cap('comarcas') && sobra) for (const c of ['horta', 'ribera', 'turia', 'serrans']) if (P.comercio.comarcas[c] < 1 + P.pob / 5000 && !C.invertir(P, c)) break;
    if (cap('rutas') && sobra && P.uso.camion > C.capacidad(P, 'camion') * 0.9) C.playa(P);
    if (cap('puerto') && !pegaEtapa(P) && (!abiertoPuerto(P) || P.dinero > siguienteEtapa(P).dinero * ({ prudente: 1.9, avaricioso: 2.5 }[modo] ?? 1.3))) hacerEtapa(P);
    if (abiertoPuerto(P) && aforo(P).frena === 'via' && !pegaCamino(P) && P.dinero > obraCamino(P).dinero * 1.5 && propia(P) > aforo(P).total * 0.5) ensancharCamino(P);
    if (cap('puerto') && sobra) for (const m of ['alemania', 'eeuu', 'reino']) if ((P.comercio.lineas[m] ?? 0) <= (P.uso.barcos?.[m] ?? 0) / (C.LINEA.carga * 1.2) && P.exporta > 900 && P.saldo > 80) { C.linea(P, m, 1); break; }
    if (cap('tratados') && sobra) for (const m in C.MERCADOS) if (!C.pegaTratado(P, m)) { C.tratado(P, m); break; }
    if (cap('empresas') && sobra) for (const e in EMPRESAS) if (e !== 'belloch' && !pegaEmpresa(P, e)) { traerEmpresa(P, e); break; }
  }
  function linea(tipo) {
    const n = [...P.red.nodos.values()].filter((q) => mio(q) && q.tramos.some((t) => P.red.tramos.get(t).tipo)).sort((a, b) => a.x - b.x), l = { paradas: [], buses: 3, ...(tipo === 'bus' ? {} : { tipo }) }; P.lineas.push(l);
    for (let i = 0; i < 6; i++) P.parada(l, n[Math.floor(((i + P.azar()) * n.length) / 6)]); if (l.paradas.length < 2) P.lineas.pop();
  }
  function calle() { for (let i = 0; i < 12; i++) { const n = [...P.red.nodos.values()].filter((q) => mio(q) && q.tramos.some((t) => P.red.tramos.get(t).tipo)), a = n[Math.floor(P.azar() * n.length)], g = P.azar() * 6.28, f = P.red.guiar({ x: a.x, y: a.y, nodo: a.id }, a.x + Math.cos(g) * 130, a.y + Math.sin(g) * 130); if (P.calle(a.x, a.y, f.x, f.y, 1).ok) return; } }
}
