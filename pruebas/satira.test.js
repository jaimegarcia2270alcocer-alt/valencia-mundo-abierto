import test from 'node:test';
import assert from 'node:assert/strict';
import { Partida } from '../src/simulacion/partida.js';
import { moscardon, PICADURAS, RETRATOS } from '../src/simulacion/satira.js';
import { periodico } from '../src/interfaz/periodico.js';
import { mapa, pasar, pueblo } from './ayuda.js';

test('El Moscardón: siempre hay a quién picar, no se adelanta a los hechos y la censura tacha', () => {
  const P = Partida.nueva(mapa, 9); pueblo(P); pasar(P, 40); P.pob = 2000; let anyo = 1964, luna = 0; P.anyo = () => anyo; P.luna = () => luna; const reg = P.regimen; let tapadas = 0;
  for (anyo = 1964; anyo <= 2060; anyo++) { P.regimen = () => (anyo < 1976 ? 'tecnocracia' : 'democracia'); assert.ok(RETRATOS.some(([d, h]) => d <= anyo && h >= anyo), `nadie en ${anyo}`);
    for (let i = 0; i < 6; i++, luna++) { const M = moscardon(P); assert.ok(M.retrato && M.alcalde && M.anuncio); if (M.tapado) tapadas++; const r = RETRATOS.find((x) => x[2] === M.retrato.quien); assert.ok(r[0] <= anyo && r[1] >= anyo); if (anyo > 1976) assert.equal(M.tapado, null); } }
  assert.ok(tapadas > 10); P.regimen = reg; assert.match(periodico(P), /El Moscardón/);
});
test('las picaduras tienen salida siempre', () => {
  const P = Partida.nueva(mapa, 9); pueblo(P); pasar(P, 40); for (const s of PICADURAS) { const c = s.con(P); assert.ok(c.op.length >= 3 && c.texto.length > 60); assert.ok(c.op.some((o) => (o.e.dinero ?? 0) >= 0)); }
});
