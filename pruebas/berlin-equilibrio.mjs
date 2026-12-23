// Partidas enteras de Berlín jugadas por bots, de 1945 a 2005 y por los dos lados, para ver si el juego está equilibrado y si cada una sale distinta.
// Uso: npm run berlin:equilibrio            (doce semillas por lado)      npm run berlin:equilibrio -- 13 24   (de la 13 a la 24)
import { readFileSync } from 'node:fs';
import * as J from '../src/berlin/simulacion/partida.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/berlin.json', import.meta.url))), de = +(process.argv[2] ?? 1), a = +(process.argv[3] ?? 12), n = (v, d = 0) => (v ?? 0).toFixed(d), mundos = {}, linde = {}, portadas = []; let mal = 0;
for (let s = de; s <= a; s++) for (const lado of [0, 1]) {
  const P = J.crear(mapa, { lado, semilla: s, bots: true }); let antes = null, vueltas = 0; const tit = new Set();
  while (P.mes < J.cuando(2005) && vueltas++ < 5000) { if (!P.unida) antes = P.lados.map((l) => ({ niv: l.nivel, ani: l.ani, pat: l.pat, com: l.s.com })); J.avanzar(P); for (const e of P.prensa.ed) tit.add(e.portada.t); }
  const u = P.unida, roto = !u || P.mes < J.cuando(2004) || [u.ani, u.din, u.costura, ...antes.flatMap(Object.values)].some((v) => !Number.isFinite(v)); if (roto) mal++;
  mundos[u?.mundo] = (mundos[u?.mundo] ?? 0) + 1; const m = ['abierta', 'muro', 'ventanillas'][P.muroFue]; linde[m] = (linde[m] ?? 0) + 1; portadas.push(tit);
  console.log(`${String(s).padStart(3)} ${lado ? 'Este ' : 'Oeste'} ${String(u?.mundo).padEnd(10)} ${m.padEnd(11)} 1989: nivel ${antes.map((l) => n(l.niv)).join('/')} ánimo ${antes.map((l) => n(l.ani)).join('/')} patrón ${antes.map((l) => n(l.pat)).join('/')} se van ${n(P.lados[1].fugas / 1000)} mil | 2005: costura ${n(u.costura)} ánimo ${n(u.ani)} deuda ${n(u.deuda)}${roto ? '  ROTA' : ''}`);
}
let igual = 0, pares = 0; for (let i = 0; i < portadas.length; i++) for (let j = i + 1; j < portadas.length; j++) { pares++; igual += [...portadas[i]].filter((t) => portadas[j].has(t)).length / Math.min(portadas[i].size, portadas[j].size); }
console.log(`Mundos: ${JSON.stringify(mundos)}\nLinde: ${JSON.stringify(linde)}\nPortadas que comparten dos partidas: ${n((igual / pares) * 100)} %\nPartidas rotas: ${mal}`); process.exitCode = mal ? 1 : 0;
