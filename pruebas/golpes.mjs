// Sensibilidad: a una misma ciudad se le da un golpe y se mira cómo queda dos años después sin que nadie haga nada.
// Uso: node pruebas/equilibrio.mjs normal 57 49 CARPETA && node pruebas/golpes.mjs CARPETA/nq48.txt
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url))), texto = readFileSync(process.argv[2], 'utf8'), R = Math.round;
const todos = (P, v) => { for (const k in P.impuestos) P.impuesto(k, v); };
const GOLPES = {
  'Nada (referencia)': () => {}, 'Impuestos al 5 %': (P) => todos(P, 5), 'Impuestos al 13 %': (P) => todos(P, 13), 'Impuestos al 18 %': (P) => todos(P, 18),
  'Arancel comida 15 %': (P) => { P.comercio.aranceles.campo = 15; }, 'Todos los aranceles al 30 %': (P) => { for (const k in P.comercio.aranceles) P.comercio.aranceles[k] = 30; },
  'Precios fuera −30 %, 1 año': (P) => P.mods.push({ nombre: 'Crisis', meses: 12, m: Object.fromEntries(Object.keys(P.base).map((b) => [`mundo_${b}`, 0.7])) }), 'Huelga de 3 meses': (P) => P.mods.push({ nombre: 'Huelga', meses: 3, m: { fabrica: 0.6, ventas: 0.94 } }),
  'Pierde medio millón': (P) => { P.dinero -= 500; }, 'Salario mínimo al máximo': (P) => { P.leyes.salario = 2; }, 'Tope de alquiler al máximo': (P) => { P.leyes.alquiler = 2; }, 'Cuatro barcos de más': (P) => { P.comercio.lineas = { alemania: 2, reino: 2 }; },
};
console.log(['golpe'.padEnd(30), 'pob', 'saldo', 'saldo mín', 'caja', 'paro', 'real €', 'ahogo%', 'malestar', 'apoyo'].map((t) => t.padStart(10)).join(''));
for (const [n, f] of Object.entries(GOLPES)) {
  const P = Partida.cargar(mapa, texto); P.suceso = null; P.novedad = null; P.buscarSuceso = () => {}; P.capitulo = () => false; f(P); let min = Infinity;
  for (let i = 0; i < 96 && !P.fin; i++) { P.suceso = null; P.novedad = null; P.avanzar(); if (i % 4 === 3) min = Math.min(min, P.saldo); }
  console.log([n.padEnd(30), P.pob, R(P.saldo), R(min), R(P.dinero), P.paro.toFixed(1), R(P.vida.real * 235), R(P.vida.ahogo), R(P.lucha.malestar), R(P.confianza())].map((t) => String(t).padStart(10)).join(''));
}
