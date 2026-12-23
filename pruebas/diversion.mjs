// Señales de diversión de cada manera de jugar (npm run diversion) y respuestas que sobran (npm run diversion -- sucesos). Cómo se mide: medidor.js
import { sobran } from './medidor.js';

if (process.argv[2] === 'sucesos') {
  const m = await Promise.all(['sucesos', 'sucesos2', 'historia', 'orden', 'lucha', 'tramas', 'albufera', 'satira', 'familias', 'historia2', 'grandes', 'caja', 'carbon'].map((k) => import(`../src/simulacion/${k}.js`))), { mayor } = await import('./ayuda.js'), P = mayor(30), ya = new Set(); let n = 0;
  for (const x of m.flatMap((k) => Object.values(k)).filter(Array.isArray).flat()) if (x?.id && (x.op || x.con) && !ya.has(x.id)) { ya.add(x.id); let f; try { P.suceso = { id: x.id }; f = P.fichaSuceso(); } catch { continue; } if (!f?.op) continue; n++; for (const o of sobran(f)) console.log(`${x.id.padEnd(12)} sobra «${o.t}»  ${JSON.stringify(o.e)}   de ${f.op.filter((q) => q !== o).map((q) => JSON.stringify(q.e)).join(' | ')}`); }
  console.log(`${n} sucesos mirados`);
} else { process.env.DIVERSION = '1'; process.argv.length = 2; await import('./equilibrio.mjs'); }
