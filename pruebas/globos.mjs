// Los globos de ayuda con ratón y con dedo de verdad. Uso: node pruebas/globos.mjs (abre el juego ya construido que sirva URL)
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const { chromium } = (() => { try { return createRequire(import.meta.url)('playwright'); } catch { return createRequire(`${execSync('npm root -g').toString().trim()}/`)('playwright'); } })();
const URL_ = process.env.URL ?? 'http://localhost:4173', texto = readFileSync(new URL('./ciudades/1980.txt', import.meta.url), 'utf8'); let mal = 0;
const di = (t, si) => { console.log(si ? 'BIEN' : 'MAL ', t); if (!si) mal++; };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const abre = async (op) => {
  const p = await (await b.newContext(op)).newPage(); p.on('pageerror', (e) => di(`sin errores: ${e.message}`, false));
  await p.goto(`${URL_}/?prueba`); await p.waitForFunction(() => window.juego?.juego?.P && document.querySelector('#menu nav button'), null, { timeout: 60000 });
  await p.evaluate((t) => { const J = juego.juego, A = juego.ACCIONES; J.vista.calidad.elegir('baja'); A.jugar('nueva'); J.intro = null; J.P.tutorial = 99; J.abrir('partida'); document.getElementById('codigo').value = t; A.pegar(); J.panel = null; J.vel = 0; J.P.suceso = null; J.P.cola.length = 0; J.todo(); window.requestAnimationFrame = () => 0; }, texto);
  await p.waitForTimeout(300); return p;
};
const n = (p) => p.locator('.globo').count();
await Promise.all([(async () => {
  const p = await abre({ viewport: { width: 1366, height: 768 } });
  await p.hover('#b-dinero'); await p.waitForTimeout(600); di('ratón: sale el globo del dinero', (await n(p)) === 1);
  const caja = await p.locator('.globo').boundingBox(); await p.mouse.move(caja.x + 60, caja.y + 40, { steps: 6 }); await p.waitForTimeout(500); di('ratón: se puede entrar en el globo', (await n(p)) === 1);
  await p.hover('#b-confianza'); await p.waitForTimeout(700); di('ratón: al cambiar de cifra hay un solo globo', (await n(p)) === 1);
  await p.hover('.globo dfn >> nth=1'); await p.waitForTimeout(700); di('ratón: una palabra abre otro dentro', (await n(p)) === 2);
  await p.hover('.globo >> nth=1 >> header'); await p.waitForTimeout(500); di('ratón: y se queda', (await n(p)) === 2);
  await p.mouse.move(700, 600, { steps: 4 }); await p.waitForTimeout(700); di('ratón: al salir se cierran todos', (await n(p)) === 0);
  await p.hover('#b-pob'); await p.waitForTimeout(600); await p.evaluate(() => { juego.juego.barra(); }); await p.waitForTimeout(500); di('ratón: aguanta que se repinte la barra', (await n(p)) === 1);
  await p.click('#b-pob'); await p.waitForTimeout(200); di('ratón: al pulsar se abre el panel', await p.locator('#panel').isVisible());
  const g = p.locator('.grafica[data-p] svg').first(); await g.scrollIntoViewIfNeeded(); const c = await g.boundingBox(), antes = await p.locator('.grafica output').first().textContent(); await p.mouse.move(c.x + 30, c.y + 30); di('la gráfica dice la cifra de cada mes', (await p.locator('.grafica output').first().textContent()) !== antes);
})(), (async () => {
  const p = await abre({ viewport: { width: 448, height: 870 }, hasTouch: true, isMobile: true }), cdp = await p.context().newCDPSession(p);
  const dedo = async (q, ms) => { const c = await p.locator(q).first().boundingBox(), x = c.x + c.width / 2, y = c.y + c.height / 2; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await p.waitForTimeout(ms); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(350); };
  await dedo('#b-dinero', 700); di('dedo: al dejarlo puesto sale el globo', (await n(p)) === 1); di('dedo: y no abre el panel', !(await p.locator('#panel').isVisible()));
  await dedo('#b-dinero', 50); di('dedo: un toque corto abre el panel y quita el globo', (await p.locator('#panel').isVisible()) && (await n(p)) === 0);
  await p.evaluate(() => { juego.juego.pestanaEco = 'pib'; juego.juego.paneles(); document.querySelector('#panel dfn').scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(200);
  await dedo('#panel dfn', 50); di('dedo: tocar una palabra subrayada la explica', (await n(p)) === 1);
  const c = await p.locator('.globo').boundingBox(); di('dedo: el globo cabe en la pantalla', c.x >= 0 && c.y >= 0 && c.x + c.width <= 448 && c.y + c.height <= 870);
  await dedo('#panel header h2', 50); di('dedo: tocar fuera lo cierra', (await n(p)) === 0);
  await p.evaluate(() => { juego.ACCIONES.cerrar(); }); await dedo('#escudo', 700); di('dedo: el escudo enseña el resumen', (await p.locator('.globo li').count()) > 6);
})()]);
await b.close(); console.log(mal ? `${mal} mal` : 'Los globos van bien'); process.exit(mal ? 1 : 0);
