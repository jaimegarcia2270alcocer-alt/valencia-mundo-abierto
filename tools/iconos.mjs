// Paso 1 de los iconos: saca los dibujos de src/interfaz/dibujos.js en grande y sin contorno. El paso 2 es tools/iconos.py.
// Uso: node tools/iconos.mjs CARPETA [berlin] && python tools/iconos.py CARPETA [berlin]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';


const { chromium } = createRequire(`${execSync('npm root -g').toString().trim()}/`)('playwright'), a = process.argv[2], berlin = process.argv[3] === 'berlin', { DIBUJOS, ESCUDO } = await import(berlin ? '../src/berlin/interfaz/dibujos.js' : '../src/interfaz/dibujos.js'); mkdirSync(a, { recursive: true });
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 512, height: 592 } });
const saca = async (k, caja, h, d) => { await p.setContent(`<style>*{margin:0;background:none}</style><svg width="512" height="${h}" viewBox="${caja}">${d.replace(/stroke="#17170f"/g, 'stroke="#17170f" stroke-opacity=".55"')}</svg>`); await p.screenshot({ path: `${a}/${k}.png`, omitBackground: true, clip: { x: 0, y: 0, width: 512, height: h } }); };
for (const [k, d] of Object.entries(DIBUJOS)) await saca(k, '0 0 32 32', 512, d);
if (ESCUDO) await saca('escudo', '0 0 64 74', 592, ESCUDO);
await b.close();
