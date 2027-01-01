// ¿Se pierde la partida? El juego de verdad dentro de un marco, como en Claude: se juega, se sale de mala manera y se mira qué queda.
// Uso: npm run guardado            (todos los casos, de tres en tres; usa lo último construido con npm run build)
//      npm run guardado -- matar   (uno solo)
import { createRequire } from 'node:module';
import { execSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdtempSync, rmSync, statSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), DIST = process.env.DIST ?? path.join(AQUI, '../dist'), caso = process.argv[2];
const CASOS = { matar: 'se juega deprisa y el móvil mata la aplicación', obra: 'se construye en pausa y el móvil la mata', cerrar: 'se cierra la ventana', recarga: 'la página se recarga por una versión nueva', suceso: 'queda una decisión por tomar', dos: 'la ciudad abierta en dos ventanas', vieja: 'una partida guardada con la versión anterior del juego', otra: 'se empieza otra ciudad y se vuelve a la primera', negado: 'el navegador no deja guardar nada', berlin: 'Berlín: se juega y el móvil la mata', bilbao: 'Bilbao: se juega y el móvil la mata' };
if (!caso) {
  const cola = Object.keys(CASOS); let malos = 0;
  const uno = async () => { for (let c; (c = cola.shift());) malos += await new Promise((s) => { const h = spawn(process.execPath, [fileURLToPath(import.meta.url), c], { stdio: ['ignore', 'inherit', 'inherit'], env: process.env }); h.on('exit', (n) => s(n ? 1 : 0)); }); };
  await Promise.all([uno(), uno(), uno()]); console.log(malos ? `${malos} casos mal` : 'Ninguna partida perdida'); process.exit(malos ? 1 : 0);
}
const { chromium } = (() => { try { return createRequire(import.meta.url)('playwright'); } catch { return createRequire(`${execSync('npm root -g').toString().trim()}/`)('playwright'); } })();
const TIPO = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', jpg: 'image/jpeg', woff2: 'font/woff2' }, pausa = (ms) => new Promise((s) => setTimeout(s, ms));
const ciudad = ['berlin', 'bilbao'].includes(caso) ? caso : 'index', cola = ciudad === 'index' ? '?prueba' : '';
const srv = createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/marco') { r.setHeader('content-type', 'text/html'); return r.end(`<!doctype html><body style="margin:0"><iframe id="j" allow="fullscreen" style="border:0;width:100vw;height:96vh" src="http://localhost:${srv.address().port}/${ciudad}.html${cola}"></iframe>`); }
  const f = path.join(DIST, u); if (!f.startsWith(DIST) || !existsSync(f) || statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', TIPO[f.split('.').pop()] ?? 'application/octet-stream'); return createReadStream(f).pipe(r);
}); await new Promise((s) => srv.listen(0, s));
const dir = mkdtempSync(path.join(tmpdir(), 'guardado-')), fallos = [];
const abre = async () => { const c = await chromium.launchPersistentContext(dir, { viewport: { width: 900, height: 420 }, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); if (caso === 'negado') await c.addInitScript(() => { for (const k of ['localStorage', 'indexedDB']) Object.defineProperty(window, k, { get() { throw new DOMException('No', 'SecurityError'); } }); }); return c; };
const mata = async () => { for (const i of execSync(`pgrep -f -- "--user-data-dir=${dir}"`).toString().trim().split('\n')) try { process.kill(+i, 'SIGKILL'); } catch { /* ya no está */ } await pausa(800); }; // solo los procesos de este navegador
const entra = async (c, p) => {
  p ??= await c.newPage(); p.on('pageerror', (e) => fallos.push(e.message)); await p.goto(`http://127.0.0.1:${srv.address().port}/marco`); let f; for (let i = 0; i < 200 && !f; i++) { f = p.frames().find((x) => x.url().includes(`/${ciudad}.html`)); if (!f) await p.waitForTimeout(100); }
  if (ciudad !== 'index') { await f.waitForSelector('#portada button', { timeout: 60000 }); return [p, f]; }
  await f.waitForFunction(() => window.juego?.juego?.P && document.querySelector('#menu nav button'), null, { timeout: 60000 }); await f.evaluate(() => { Object.assign(window, { J: window.juego.juego, A: window.juego.ACCIONES, G: window.juego.G }); J.vista.calidad.elegir('baja'); J.vista.pintar = () => {}; }); return [p, f];
};
const fin = async (c, bien, t) => { await c.close().catch(() => {}); srv.close(); rmSync(dir, { recursive: true, force: true }); const ok = bien && !fallos.length; console.log(`${ok ? 'BIEN   ' : 'PERDIDO'} ${CASOS[caso]}: ${t}${fallos.length ? ` | fallos: ${fallos.slice(0, 3).join(' / ')}` : ''}`); process.exit(ok ? 0 : 1); };

if (ciudad !== 'index') { // por fuera, como quien juega: botones, teclas y la fecha del reloj
  let c = await abre(), [p, f] = await entra(c, c.pages()[0]); const clic = (s) => f.evaluate((q) => document.querySelector(q)?.click(), s), fecha = () => f.evaluate(() => document.querySelector('#reloj b')?.innerText ?? '');
  await clic('#portada [data-a=empezar]'); await p.waitForTimeout(1500); for (let i = 0; i < 12; i++) { await clic('#ventana [data-a=elige]:not(:disabled), #ventana [data-a=cerrar], #ventana button.fuerte:not(:disabled)'); await clic('[data-a=ritmo][data-v="3"]'); await p.waitForTimeout(1500); }
  await clic('[data-a=ritmo][data-v="0"]'); await f.evaluate(() => dispatchEvent(new Event('pointerup'))); await p.waitForTimeout(13000); const antes = await fecha(); await mata(); await c.close().catch(() => {});
  c = await abre(); [p, f] = await entra(c, c.pages()[0]); const hay = await f.evaluate(() => !!document.querySelector('#portada [data-a=continuar]')); await clic('#portada [data-a=continuar]'); await p.waitForTimeout(1500); const luego = await fecha(); await fin(c, hay && antes === luego, `${antes} → ${luego}`);
}

const estado = (f) => f.evaluate(() => ({ calles: J.P.red.tramos.size, semana: J.P.semana, suceso: J.P.suceso?.id ?? null }));
const obra = (f, n) => f.evaluate((n) => { const { red } = J.P; J.P.dinero = 1e7; let h = 0; const [X, Y] = J.mapa.casco; for (let i = 0; i < 900 && h < n; i++) { const x = X + 300 + (i % 30) * 60, y = Y - 700 + Math.floor(i / 30) * 60; if (J.P.calles([{ x, y }, { x: x + 48, y }], 1, 0).ok) { h++; J.hecho('calle', 1); } } void red; dispatchEvent(new Event('pointerup')); return h; }, n);
const semanas = (f, n) => f.evaluate((n) => { for (let i = 0; i < n; i++) { J.P.suceso = J.P.novedad = null; let k = 0; do J.semana(); while (J.P.trozo && k++ < 60); } }, n);
const empieza = (f) => f.evaluate(() => { A.jugar('nueva'); J.intro = null; J.P.tutorial = 99; J.todo(); J.vel = 0; }), sigue = (f) => f.evaluate(() => { const b = document.querySelector('#menu [data-v=seguir]'); b?.click(); J.vel = 0; return !!b; });
let c = await abre(), antes; if (caso === 'vieja') await c.addInitScript((t) => { try { if (location.pathname.includes('index') && !localStorage.getItem('puesta')) { localStorage.setItem('puesta', 1); localStorage.setItem('esto-lo-arreglo-yo', t); } } catch { /* otra página */ } }, readFileSync(path.join(AQUI, 'ciudades/1973.txt'), 'utf8'));
let [p, f] = await entra(c, c.pages()[0]);
if (caso === 'vieja') { await sigue(f); await p.waitForTimeout(500); } else { await empieza(f); await semanas(f, 13); }
if (caso === 'negado') { await p.waitForTimeout(13000); const t = await f.evaluate(() => ({ mal: G.mal, avisa: document.getElementById('avisos').innerText })); await fin(c, t.mal && /no se está guardando/i.test(t.avisa), `se avisa: «${t.avisa.trim().split('\n').pop()}»`); }
if (caso === 'matar') for (let i = 0; i < 6; i++) { await semanas(f, 12); await p.waitForTimeout(2500); }
if (['obra', 'cerrar', 'recarga'].includes(caso)) await obra(f, 12);
if (caso === 'suceso') await f.evaluate(() => { J.P.suceso = { id: 'tous' }; J.cartel(); G.toca(); });
if (caso === 'otra') { antes = await estado(f); await p.waitForTimeout(13000); await f.evaluate(() => A.salir()); await empieza(f); await semanas(f, 3); }
if (caso === 'dos') { await p.waitForTimeout(13000); const [q, g] = await entra(c); await sigue(g); await p.waitForTimeout(500); await obra(g, 12); antes = await estado(g); await q.waitForTimeout(13000); await f.evaluate(() => { dispatchEvent(new Event('pointerup')); G.guarda('salir'); }); }
antes ??= await estado(f);
if (caso === 'cerrar') await p.evaluate(() => document.getElementById('j').remove()); else if (caso === 'recarga') await p.evaluate(() => { document.getElementById('j').src = 'about:blank'; }); else if (caso !== 'dos') await p.waitForTimeout(13000);
await pausa(caso === 'cerrar' || caso === 'recarga' ? 1500 : 0); await mata(); await c.close().catch(() => {});
c = await abre(); [p, f] = await entra(c, c.pages()[0]); let hay = true;
if (caso === 'otra') await f.evaluate(async () => { const l = G.todas(); await A.ciudad(l.find((x) => x.r.s === 13).k); J.vel = 0; }); else hay = await sigue(f);
await p.waitForTimeout(700); const luego = await estado(f), q = (e) => `semana ${e.semana}, ${e.calles} calles${e.suceso ? `, suceso ${e.suceso}` : ''}`; await fin(c, hay && JSON.stringify(luego) === JSON.stringify(antes), `${q(antes)} → ${q(luego)}`);
