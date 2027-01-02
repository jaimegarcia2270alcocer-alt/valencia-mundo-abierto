// Maneja el Despacho de Berlín con ratón y con el dedo: propone una ley, habla, promete, la retira y mira los globos. Uso: URL=http://localhost:4173 node pruebas/berlin-despacho.mjs
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright'), URL_ = process.env.URL ?? 'http://localhost:4173'; let mal = 0;
const dice = (ok, t) => { console.log(ok ? 'BIEN' : 'MAL ', t); if (!ok) mal++; };
async function prueba(b, movil, lado) {
  const c = await b.newContext(movil ? devices['Pixel 7'] : { viewport: { width: 1366, height: 768 } }), p = await c.newPage(), er = []; p.setDefaultTimeout(9000); p.on('pageerror', (e) => er.push(e.message)); const q = movil ? 'dedo' : 'ratón', toca = (s) => (movil ? p.locator(s).first().tap() : p.locator(s).first().click());
  await p.goto(`${URL_}/berlin.html?prueba`); await p.waitForFunction(() => window.juego, null, { timeout: 40000 });
  await p.evaluate(([lado]) => { const j = juego, P = j.J.crear(j.escena.mapa, { lado, semilla: 5, bots: true }); while (P.mes < 130) { if (P.decision) j.J.elegirBot(P, P.decision); j.J.avanzar(P); } const l = P.lados[lado]; P.bots = false; P.decision = null; P.cola = []; P.avisos = []; P.m.guia = 999; l.gr.ley = null; l.gr.pide = null; l.gr.no = {}; l.normas = {}; l.hilos = 5; j.empieza(P); j.U.congela = 1; j.U.panel = 'despacho'; j.todo(); }, [lado]);
  const gr = () => p.evaluate((l) => JSON.parse(JSON.stringify({ ...juego.P.lados[l].gr, hilos: juego.P.lados[l].hilos })), lado);
  await toca('[data-a=mesa][data-v="1"]'); await toca('.normas .trio button:not([disabled]):not([aria-pressed=true])'); dice((await gr()).ley, `${q}: se propone una ley`);
  await toca('[data-a=hablar]:not([disabled])'); let g = await gr(); dice(g.hilos === 4 && Object.keys(g.ley.x).length === 1, `${q}: hablar cuesta un hilo y cuenta`);
  if (await p.locator('[data-a=jurar]').count()) { await toca('[data-a=jurar]'); g = await gr(); dice(g.pide?.jura, `${q}: se promete otra ley`); }
  await toca('[data-a=retirar]'); dice(!(await gr()).ley, `${q}: se retira`);
  await toca('[data-a=mesa][data-v="2"]'); dice(await p.locator('.bandos article').count() >= 4, `${q}: hoja de grupos`);
  const o = p.locator('.escanos i').first(); if (movil) { const r = await o.boundingBox(), t = await c.newCDPSession(p); await t.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + 20, y: r.y + 15 }] }); await p.waitForTimeout(900); dice(await p.locator('.globo').count() > 0, `${q}: globo al dejar el dedo`); await t.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); } else { await o.hover(); await p.waitForTimeout(700); dice(await p.locator('.globo').count() > 0, `${q}: globo al pararse`); await p.mouse.move(900, 600); await p.waitForTimeout(700); }
  await p.evaluate(() => { juego.U.panel = 'ciudad'; juego.todo(); }); await toca('.socorro [data-a=pieza]'); dice(await p.evaluate(() => ['bomberos', 'hospital', 'guardia'].includes(juego.U.pieza)), `${q}: «Construir» deja la pieza en la mano`);
  for (const k of ['economia', 'ciudad', 'enfrente', 'despacho', 'gente', 'negocios', 'mundo']) { await p.evaluate((k) => { juego.U.panel = k; juego.todo(); }, k); const s = await p.evaluate(() => { const e = document.querySelector('#panel'); return e.scrollWidth - e.clientWidth; }); dice(s < 2, `${q}: ${k} cabe a lo ancho`); }
  dice(!er.length, `${q}: sin errores ${er.join(' | ')}`); await c.close();
}
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
await Promise.all([prueba(b, false, 0), prueba(b, true, 1)]); await b.close(); console.log(mal ? `${mal} fallos` : 'Sin fallos'); process.exit(mal ? 1 : 0);
