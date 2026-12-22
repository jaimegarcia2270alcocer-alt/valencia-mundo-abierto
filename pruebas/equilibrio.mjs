// Mide el equilibrio: un jugador automático vive varios años y cuenta cómo va la economía.
// Uso: npm run equilibrio               (tres maneras de jugar, a la vez)
//      npm run equilibrio -- normal 57 120 [carpeta]   (una sola: manera, semilla, meses y dónde guardar partidas)
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { FIESTAS, PROYECTOS } from '../src/simulacion/politica.js';
import * as C from '../src/simulacion/comercio.js';
import { DECADAS } from '../src/simulacion/avance.js';
import { TRANSPORTE } from '../src/simulacion/trafico.js';
import { cambiarOrden, PALANCAS } from '../src/simulacion/orden.js';
import { darPaso, PASOS, pegaPaso } from '../src/simulacion/futuro.js';
import { EMPRESAS, pegaEmpresa, traerEmpresa } from '../src/simulacion/empresas.js';

const [modo, semilla = 57, meses = 96, carpeta] = process.argv.slice(2), R = Math.round;
if (!modo) { // normal: juega bien. novato: construye, pero no toca comercio ni política. rico: impuestos altos y nunca cumple lo que promete
  for (const m of ['normal', 'novato', 'rico']) spawn(process.execPath, [import.meta.filename, m, semilla, meses], { stdio: ['ignore', 'pipe', 'inherit'] }).stdout.on('data', function (d) { (this.t ??= []).push(d); }).on('end', function () { console.log(Buffer.concat(this.t ?? []).toString()); });
} else jugar();

function jugar() {
  const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url))), P = Partida.nueva(mapa, +semilla), [mx, my] = mapa.casco, sucesos = [], capitulos = [], filas = [], novato = modo === 'novato';
  const L = () => [...P.red.parcelas.values()], cerca = (a, b) => Math.hypot(a.x - mx, a.y - my) - Math.hypot(b.x - mx, b.y - my), tipo = (p) => P.red.tramos.get(p.t).tipo, mio = (p) => P.red.esMio(p.x, p.y);
  const zonas = (z, n) => { const f = z === 4 ? 1 : 0; for (const p of L().filter((q) => (!q.z || (q.z === 4 && !f)) && (z === 4 || (q.f === f && tipo(q))) && mio(q)).sort(cerca).slice(0, n)) P.zonificar(p, z, P.abierto('d3') && P.pob > 4000 ? 3 : P.abierto('d2') ? 2 : 1, z === 1 ? (P.abierto('e2') ? [0, 1, 2, 1][p.id % 4] : p.id % 3 ? 1 : 0) : 1); };
  const pon = (sv) => { const p = L().filter((q) => !P.pegaServicio(q, sv)).sort((a, b) => (a.z - b.z) || (P.pob > 1500 ? a.da - b.da : 0) || cerca(a, b))[0]; return p && P.servicio(p, sv); };
  let k = 0, rojo = 0, min = P.dinero;
  while (P.luna() < +meses && !P.fin) {
    if (P.suceso) {
      const f = P.fichaSuceso(); let i = f.op.findIndex((o) => !o.no && -(o.e.dinero ?? 0) <= Math.max(0, P.dinero * 0.4) && !(o.e.corrupcion > 0) && !(novato && o.e.promesa)); if (modo === 'rico' && f.op.at(-1).e.malestar) i = f.op.length - 1; if (i < 0 || f.op[i].no) i = f.op.findIndex((o) => !o.no);
      sucesos.push(`${P.luna()}:${f.id}`); P.responder(i);
    }
    if (P.novedad?.startsWith?.('cap:')) capitulos.push(`${P.luna()}:${P.novedad.slice(4)}`);
    P.novedad = null; P.avanzar(); if (P.dinero < 0) rojo++; min = Math.min(min, P.dinero);
    if (P.semana % 4 === 1) { turno(); if (process.env.PRISA && P.luna() > 60) for (const k in P.gastado) P.gastado[k] += DECADAS[P.decada].meta[k] / +process.env.PRISA; } // PRISA=30: cada década en 30 meses de gasto
    if (P.luna() % 12 === 0 && P.semana % 4 === 0) { const V = P.vida; filas.push([P.luna(), P.anyo(), P.pob, R(P.dinero), R(P.saldo), R(P.paro), R(P.pib), R(P.exporta), R(P.importa), R(P.despensa() * 100), P.alquiler.toFixed(2), R(V.mediana * 1000), R(V.real * 1000), R(V.coste), V.gini.toFixed(2), R(V.ahogo), R(P.lucha.malestar), R(P.confianza()), R(P.madrid), R(P.trafico.atasco * 100), R(P.orden?.crimen ?? 0), R(P.futuro?.soberania ?? 0)]); if (carpeta) writeFileSync(`${carpeta}/${modo[0]}q${P.luna()}.txt`, P.guardar()); }
  }
  const cab = ['mes', 'año', 'pob', 'caja', 'saldo', 'paro', 'pib', 'vende', 'compra', 'comida%', 'alq', 'mediana', 'real', 'coste', 'gini', 'ahogo%', 'malest', 'apoyo', 'madrid', 'atasco', 'crimen', 'soberan'];
  console.log(`== ${modo}, semilla ${semilla}${P.fin ? ` · FIN: ${P.fin.titulo}` : ''} · semanas en rojo ${rojo}, caja mínima ${R(min)}`); console.log([cab, ...filas].map((f) => f.map((v) => String(v).padStart(8)).join('')).join('\n'));
  const u = (o) => Object.entries(o).filter(([, v]) => v > 0.5).map(([a, v]) => `${a} ${R(v)}`).join(', '); console.log(`entra: ${u(P.entradas)}\nsale: ${u(P.gastos)}\ncapítulos: ${capitulos.join(' ')}\nsucesos: ${sucesos.join(' ')}\nhechos: ${P.hechos.join(' ')} · empresas: ${P.empresas.join(' ')} · promesas ${P.lucha.cumplidas} cumplidas, ${P.lucha.rotas} rotas · uso ${u(P.uso)}\n`);

  function turno() {
    const libres = (z) => L().filter((p) => p.z === z && !p.n && !p.obra && mio(p)).length, D = P.demanda, S = P.suministro;
    if (P.luna() === 0 && P.semana === 1) for (let i = 0; i < 3; i++) calle();
    if (!S.luz.da) pon('caseta');
    for (const [r, l] of [['agua', ['bombeo', 'deposito', 'pozo']], ['luz', ['termica', 'subestacion', 'caseta']]]) if (S[r].pide > S[r].da * 0.8 && !L().some((p) => l.includes(p.sv) && p.obra)) for (const s of l) if (P.abierto(s) && pon(s)) break;
    if (D.vivienda > 10 && libres(1) < 6) zonas(1, 6); if (P.abierto('zona2') && D.comercio > 20 && libres(2) < 2) zonas(2, 2); if (P.abierto('zona3') && D.taller > 10 && libres(3) < 3) zonas(3, 3); if (!novato && P.capitulos.includes('compra') && D.huerta > 10 && P.despensa() < 0.5 && libres(4) < 4) zonas(4, 4);
    if (modo === 'rico' && P.luna() === 14) for (const i in P.impuestos) P.impuesto(i, 14);
    const guarda = P.abierto('proyectos') && !P.enCurso && P.puntos.desarrollo > 30 ? 1300 : 0;
    if (P.dinero > 500 + guarda) {
      if (L().filter((p) => !p.z && !p.f && tipo(p) && mio(p)).length < 10) calle();
      if (P.luna() % (P.pob > 2500 ? 3 : 8) === 5 % (P.pob > 2500 ? 3 : 8) && P.saldo > 40 && P.dinero > 900) { const s = ['escuela', 'parque', 'ambulatorio', 'mercado'][k++ % 4]; if (P.abierto(s)) pon(s); }
      const t = P.peorTramo(); if (P.trafico.peor > 0.9 && t.tipo < 3 && P.abierto('calle2')) P.mejorar(t, t.tipo + 1);
    }
    if (P.abierto('terreno') && P.dinero > 900 + guarda && L().filter((p) => !p.z && !p.f && mio(p)).length < 30) { const q = [...P.red.enVenta()].find((x) => !P.pegaTerreno(x)); if (q) P.comprar(q); }
    if (P.abierto('politica')) for (const [a, b] of [['hacienda', 'economista'], ['obras', 'ingeniero'], ['orden', 'periodista'], ['campo', 'perita']]) if (!P.gabinete[a] && P.saldo > 25) { P.nombrar(a, b); break; }
    if (P.abierto('proyectos')) for (const o of Object.keys(PROYECTOS)) if (o !== 'recalificar' && o !== 'via' && o !== 'salerurba' && !P.pega(o) && P.dinero > PROYECTOS[o].dinero * 1.2) { P.empezar(o); break; }
    if (P.abierto('fiestas')) { const f = Object.keys(FIESTAS).find((x) => !P.pegaFiesta(x)); if (f) P.fiesta(f); else if (P.puntos.sociedad > 25) P.verbena(); }
    if (novato) return;
    if (P.capitulos.includes('orden') && P.influencia > 20) { // manda como alguien sensato: algo de policía, hablar primero y plan de barrios
      const O = P.orden, quiere = { policia: O.crimen > 25 ? 2 : 1, mando: 0, barrio: O.crimen > 18 ? 2 : 1 };
      for (const k in quiere) if (O[k] !== quiere[k] && P.saldo > 80) { cambiarOrden(P, k, quiere[k]); break; }
      if (P.vida.gini > 0.37 && (P.leyes.reparto ?? 0) < 1 && P.influencia > 30) P.ley('reparto', 1);
    }
    for (const tipo of Object.keys(TRANSPORTE)) if (P.abierto(TRANSPORTE[tipo].cap ?? 'bus') && P.luna() % 9 === 0 && P.saldo > 150 && P.dinero > 3000 + guarda && P.lineas.filter((l) => (l.tipo ?? 'bus') === tipo).length < Math.min(4, 1 + P.pob / 9000)) linea(tipo);
    if (P.abierto('bici') && P.luna() % 4 === 0 && P.dinero > 2500) { let n = 0; for (const t of P.red.tramos.values()) if (!t.bici && t.tipo && !P.pegaBici(t) && n++ < 6) P.carril(t); }
    if (P.abierto('futuro') && process.env.RUMBO) for (const id of process.env.RUMBO.split(',')) if (!pegaPaso(P, id)) { darPaso(P, id); sucesos.push(`${P.luna()}:paso-${id}`); break; }
    if (P.madrid < 26 && P.regimen() === 'tecnocracia') { for (const l of ['prensa', 'calle', 'sindicatos']) if (P.leyes[l] > 0 && P.influencia > 20) { P.ley(l, P.leyes[l] - 1); break; } } // si Madrid se enfada, afloja
    else if (P.influencia > 45 && P.madrid > 35 && P.abierto('politica')) for (const l of ['industria', 'salario', 'prensa', 'sindicatos', 'calle', 'lengua']) if (P.leyes[l] < (P.anyo() < 1970 ? 1 : 2) && P.ley(l, P.leyes[l] + 1)) break;
    if (P.influencia > 60 && P.madrid > 40 && P.abierto('mundo')) P.viajar(['europa', 'eeuu'][P.luna() % 2]);
    const cap = (c) => P.capitulos.includes(c), sobra = P.dinero > 1600 + guarda;
    if (cap('comarcas') && sobra) for (const c of ['horta', 'ribera', 'turia', 'serrans']) if (P.comercio.comarcas[c] < 1 + P.pob / 5000 && !C.invertir(P, c)) break;
    if (cap('rutas') && sobra && P.uso.camion > C.capacidad(P, 'camion') * 0.9) C.playa(P);
    if (cap('puerto') && sobra) for (const m of ['alemania', 'eeuu', 'reino']) if (!P.comercio.lineas[m] && P.exporta > 3000) { C.linea(P, m, 1); break; }
    if (cap('tratados') && sobra) for (const m in C.MERCADOS) if (!C.pegaTratado(P, m)) { C.tratado(P, m); break; }
    if (cap('empresas') && sobra) for (const e in EMPRESAS) if (e !== 'belloch' && !pegaEmpresa(P, e)) { traerEmpresa(P, e); break; }
  }
  function linea(tipo) {
    const n = [...P.red.nodos.values()].filter((q) => mio(q) && q.tramos.some((t) => P.red.tramos.get(t).tipo)).sort((a, b) => a.x - b.x), l = { paradas: [], buses: 3, ...(tipo === 'bus' ? {} : { tipo }) }; P.lineas.push(l);
    for (let i = 0; i < 6; i++) P.parada(l, n[Math.floor(((i + P.azar()) * n.length) / 6)]); if (l.paradas.length < 2) P.lineas.pop();
  }
  function calle() { for (let i = 0; i < 12; i++) { const n = [...P.red.nodos.values()].filter((q) => mio(q) && q.tramos.some((t) => P.red.tramos.get(t).tipo)), a = n[Math.floor(P.azar() * n.length)], g = P.azar() * 6.28, f = P.red.guiar({ x: a.x, y: a.y, nodo: a.id }, a.x + Math.cos(g) * 130, a.y + Math.sin(g) * 130); if (P.calle(a.x, a.y, f.x, f.y, 1).ok) return; } }
}
