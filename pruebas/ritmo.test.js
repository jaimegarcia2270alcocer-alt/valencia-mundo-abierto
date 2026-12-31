import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Ritmo } from '../src/vista/ritmo.js';
import { Partida } from '../src/simulacion/partida.js';

const NIVEL = { baja: 0.4, media: 0.65, alta: 1 };
/** Un ordenador de mentira: lo que tarda = lo fijo + lo que cuesta dibujar. */
const juega = (R, s, coste, cada) => { let t = 0; while (t < s) { const ms = Math.max(16.7, coste(R, t)); t += ms / 1000; R.paso(ms / 1000, 60, 1); cada?.(R, t); } };
const dibujo = (R) => NIVEL[R.nivel] * (0.4 + 0.6 * R.fino ** 2);

test('los tirones sueltos no bajan los gráficos', () => {
  const R = new Ritmo('alta'); let n = 0; juega(R, 300, () => (n++ % 20 ? 17 : 180)); assert.equal(R.nivel, 'alta'); assert.equal(R.fino, 1);
});
test('si lo lento es el cálculo, los gráficos se quedan como estaban', () => {
  const R = new Ritmo('alta'); let mal = 0, n = 0; juega(R, 600, () => 45, (r) => { n++; if (r.nivel !== 'alta' || r.fino < 1) mal++; });
  assert.ok(mal / n < 0.12, `casi todo el rato arriba (${(mal / n).toFixed(2)})`);
});
test('si el equipo no puede, baja; en un ordenador nunca al mínimo; y lo bajado vuelve a subir', () => {
  const R = new Ritmo('alta'); let peor = 9; juega(R, 200, (r) => 60 * dibujo(r), (r) => { peor = Math.min(peor, r.i); });
  assert.equal(R.nivel, 'media'); assert.equal(peor, 1); // aún va algo justo en Media, pero no se hunde
  juega(R, 400, () => 14); assert.equal(R.nivel, 'alta'); assert.equal(R.fino, 1);
});
test('no va y viene sin parar entre dos niveles', () => {
  const R = new Ritmo('alta'); let cambios = 0, antes = R.nivel; juega(R, 1800, (r) => (r.nivel === 'alta' ? 46 * (0.7 + 0.3 * r.fino) : 15), (r) => { if (r.nivel !== antes) cambios++; antes = r.nivel; }); assert.ok(cambios <= 14, `${cambios} cambios en media hora`);
});

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
test('el imán: apuntar cerca de una calle encuentra solar, y no salta con un temblor', () => {
  const P = Partida.nueva(mapa, 3), { red } = P, pega = (p) => P.pegaServicio(p, 'escuela'); P.dinero = 1e6;
  const libre = [...red.parcelas.values()].filter((p) => !pega(p)); assert.ok(libre.length > 5);
  let antes = 0, ahora = 0, n = 0;
  for (const p of libre.slice(0, 60)) for (let a = 0; a < 8; a++) { const x = p.x + 30 * Math.cos(a), y = p.y + 30 * Math.sin(a), q = red.parcelaEn(x, y); n++; if (q && !pega(q)) antes++; const r = red.solarCerca(x, y, pega, 48); if (!r.mal) { ahora++; assert.equal(pega(r.p), ''); assert.ok(Math.hypot(r.p.x - x, r.p.y - y) < 48 + 19); } }
  console.log(`# acierta antes ${antes}/${n}, ahora ${ahora}/${n}`); assert.equal(ahora, n); assert.ok(antes < ahora);
  const p = libre[0], a = red.solarCerca(p.x, p.y, pega, 48); assert.equal(a.p, p, 'encima de un solar libre, ese');
  assert.equal(red.solarCerca(p.x, p.y, () => 'No hay dinero', 48).mal, 'No hay dinero');
  assert.equal(red.solarCerca(-1e6, 0, pega, 48).mal, 'Elige una parcela libre junto a una calle');
});
