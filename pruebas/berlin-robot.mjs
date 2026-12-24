// Robot de Berlín: juega solo en un navegador de verdad, toca de todo al azar y avisa de lo que se rompe. Usa solo lo que ve una persona.
// Uso: npm run berlin:robot        (tres partidas a la vez, 45 segundos)     npm run berlin:robot -- 60 7,8   (segundos y semillas)
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { build, preview } from 'vite';

const { chromium } = (() => { try { return createRequire(import.meta.url)('playwright'); } catch { return createRequire(`${execSync('npm root -g').toString().trim()}/`)('playwright'); } })();
const segundos = +(process.argv[2] ?? 45), semillas = process.argv[3] ? process.argv[3].split(',').map(Number) : [1, 2, 3].map((i) => i + (Math.floor(Date.now() / 1000) % 10000) * 10);
const PANTALLAS = [{ viewport: { width: 1366, height: 768 } }, { viewport: { width: 448, height: 870 }, hasTouch: true, isMobile: true }, { viewport: { width: 1024, height: 640 } }];

async function jugar({ semilla, segundos, dedo }) {
  const G = window.juego, U = G.U, fallos = new Map(), pasos = [], $ = (q) => [...document.querySelectorAll(q)]; let r = semilla * 7919 + 1; const azar = () => { r = (r * 1103515245 + 12345) % 2147483648; return r / 2147483648; }, uno = (l) => l[Math.floor(azar() * l.length)];
  const mal = (que) => { const k = String(que).replace(/\d+/g, '#').slice(0, 160); if (fallos.has(k)) fallos.get(k).veces++; else fallos.set(k, { que: String(que).slice(0, 700), veces: 1, mes: G.P?.mes, pasos: pasos.slice(-7) }); };
  addEventListener('error', (e) => mal(e.error?.stack ?? e.message)); addEventListener('unhandledrejection', (e) => mal(e.reason?.stack ?? e.reason)); const grita = console.error; console.error = (...a) => { mal(a.map((x) => x?.stack ?? x).join(' ')); grita(...a); };
  const visible = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; }, tapado = (e) => { e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !t || !(e.contains(t) || t.contains(e)); };
  U.congela = true; const E = G.escena, lienzo = E.lienzo, foto = E.foto.bind(E); let n = 0; E.foto = (g) => (n++ % 9 ? 'data:,' : foto(g)); lienzo.setPointerCapture = lienzo.releasePointerCapture = () => {};
  const donde = (x, y) => { const s = E.camara.position.clone().set(x, 0, -y).project(E.camara); return [((s.x + 1) / 2) * innerWidth, ((1 - s.y) / 2) * innerHeight]; };
  const puntero = (tipo, [x, y]) => lienzo.dispatchEvent(new PointerEvent(tipo, { clientX: x, clientY: y, button: 0, pointerId: 1, pointerType: dedo ? 'touch' : 'mouse', bubbles: true, isPrimary: true }));
  const NO = ['salir', 'empezar', 'borrar', 'dibujo', 'sonido', 'guardar'];
  const ACTOS = {
    boton() { const l = $('button[data-a]').filter((b) => !b.disabled && visible(b) && !NO.includes(b.dataset.a) && (!U.ventana || b.closest('#ventana'))); if (!l.length) return mal(`No hay nada que tocar (${U.ventana})`); const b = uno(l), q = `${b.dataset.a}:${b.dataset.v ?? ''}`; pasos.push(`botón ${q}`); if (!b.closest('#guia, #kiosco, #mesa, #ficha') && $('#guia,#kiosco').every((e) => e.hidden) && tapado(b)) mal(`Botón que no se puede tocar: ${q} «${b.textContent.trim().slice(0, 30)}»`); b.click(); },
    mapa() { if (U.ventana) return; const L = [...G.P.red.parcelas.values()], p = uno(L), q = azar() < 0.6 ? L[Math.min(L.length - 1, p.id + 3)] : uno(L); if (azar() < 0.4) E.irA(p.x, p.y, 200 + azar() * 800, 0.7 + azar() * 0.5); const a = donde(p.x, p.y), b = donde(q.x, q.y); pasos.push(`mapa con ${U.util}`); puntero('pointerdown', a); if (azar() < 0.5) puntero('pointermove', b); puntero('pointerup', azar() < 0.5 ? b : a); if (E.dedos.d.size) mal('Se queda un dedo puesto'); },
    tecla() { const k = uno([[' ', 'Space'], ['1', ''], ['3', ''], ['Escape', '']]); pasos.push(`tecla ${k[0]}`); document.body.dispatchEvent(new KeyboardEvent('keydown', { key: k[0], code: k[1], bubbles: true })); },
    crecer() { const P = G.P, l = G.J.mio(P), L = [...P.red.parcelas.values()].filter((p) => (P.unida || p.l === P.lado) && !p.obra && !p.m); pasos.push('crecer'); if (l.foco < 0) { const p = uno(L.filter((q) => q.d === 3)); if (p) l.foco = p.b; } const ks = Object.keys(G.E).filter((k) => G.J.abierto(P, k, l)); for (let i = 0; i < 5; i++) { const s = uno(L.filter((p) => p.d === 3 || p.d === 2)); if (s) G.J.construir(P, uno(ks), s.id, l); } const c = uno(G.J.porAbrir(P, l)); if (c && azar() < 0.5) { pasos.push('abre una calle'); G.J.abrirCalle(P, c, l); } const m = uno(['tempelhof', 'zoo', 'victoria', 'schoneberg', 'kadewe', 'estacion', 'ayuntamiento', 'puerta']); if (azar() < 0.2) G.J.recuperar(P, m, l); E.actualizar(P); G.todo(); },
    muestra() { const L = [...G.P.red.parcelas.values()], k = uno(Object.keys(G.E)), p = uno(L); pasos.push(`muestra ${k}`); E.irA(p.x, p.y, 90 + azar() * 200, 1); E.muestra(k, p, azar() < 0.3, G.J.fecha(G.P.mes).a); E.pintar(0.05, true); E.muestra(); },
    guardar() { pasos.push('guardar y cargar'); const t = G.J.guardar(G.P), Q = G.J.cargar(t, G.P.mapa); if (G.J.guardar(Q) !== t) { let i = 0; const u = G.J.guardar(Q); while (t[i] === u[i]) i++; mal(`Al guardar y cargar cambia: ${t.slice(i - 60, i + 30)}`); } if (azar() < 0.4) G.empieza(Q); },
  };
  const revisar = () => {
    const P = G.P, mira = (o, ruta, h) => { if (typeof o === 'number') { if (!Number.isFinite(o)) mal(`Número roto: ${ruta}`); } else if (o && typeof o === 'object' && h < 5 && !(o instanceof Map) && !(o instanceof Set)) for (const k in o) if (k !== 'red' && k !== 'mapa') mira(o[k], `${ruta}.${k}`, h + 1); }; mira(P, 'P', 0);
    const roto = /.{0,30}(undefined|NaN|\[object|Infinity|\bnull\b|\$\{).{0,30}/.exec(document.body.innerText); if (roto) mal(`Texto roto: «${roto[0]}»`); if (document.documentElement.scrollWidth > innerWidth + 1) mal('La página se sale por los lados'); const v = document.getElementById('ventana'); if (!v.hidden && v.scrollWidth > v.clientWidth + 1) mal(`Ventana más ancha que la pantalla: ${U.ventana}`); for (const q of ['panel', 'ficha']) { const e = document.getElementById(q), b = e.querySelector('.cuerpo') ?? e; if (!e.hidden && b.scrollWidth > b.clientWidth + 1) mal(`Se sale de ${q} ${U.panel}`); }
    const F = E.edificios.mat; E.escena.traverse((o) => { if (o.visible && o.isMesh && (o.material === F || o.material === E.matMuestra?.[0] || o.material === E.matMuestra?.[1]) && o.geometry.attributes.color?.itemSize !== 4) mal('Malla sin lámina con el material de las fachadas'); });
    if (P.decision && !U.ventana && U.jugando) mal(`Decisión sin ventana: ${P.decision.id}`);
  };
  G.ACC.empezar(String(semilla % 2)); if (G.P.red.tramos.size !== 2) mal(`Al empezar hay ${G.P.red.tramos.size} calles y debería haber una por lado`); if ([...G.P.red.parcelas.values()].some((p) => p.k || p.e || p.d !== 3)) mal('Al empezar ya hay algo construido o escombro'); if (Object.keys(G.P.mon).length) mal('Al empezar hay monumentos en pie'); const fin = performance.now() + segundos * 1000, cuenta = {}, T = []; let vueltas = 0, elegidas = 0;
  while (performance.now() < fin) {
    const k = uno(['boton', 'boton', 'boton', 'boton', 'mapa', 'mapa', 'tecla', 'crecer', ...(vueltas % 9 === 4 ? ['muestra', 'muestra'] : []), ...(vueltas % 25 === 9 ? ['guardar'] : [])]); cuenta[k] = (cuenta[k] ?? 0) + 1; try { ACTOS[k](); } catch (e) { mal(e.stack); }
    try { for (let i = 0; i < 6; i++) { if (U.ventana) { const o = $('#ventana .respuestas button'); if (o.length) { uno(o).click(); elegidas++; } else document.querySelector('#ventana [data-a=cerrar]')?.click(); } const m = G.P.mes; if (!U.ventana) { G.tic(); if (G.P.mes === m && !G.P.decision) mal('El tiempo no avanza'); } } if (vueltas % 12 === 0) { const t = performance.now(); E.pintar(0.1, true); T.push(performance.now() - t); } if (vueltas % 4 === 0) revisar(); } catch (e) { mal(e.stack); }
    if (++vueltas % 6 === 0) await new Promise((s) => setTimeout(s, 15));
  }
  T.sort((a, b) => a - b); const P = G.P; return { fallos: [...fallos.values()], resumen: `${P.lado ? 'Este' : 'Oeste'}, ${vueltas} acciones, ${elegidas} decisiones, llega a ${G.J.fecha(P.mes).a}${P.unida ? ` (${P.unida.mundo})` : ''}, cuadro ${T[T.length >> 1]?.toFixed(0)} ms` };
}

await build({ logLevel: 'error' }); const servidor = await preview({ preview: { port: 4491 }, logLevel: 'error' }), navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let total = 0;
try {
  await Promise.all(semillas.map(async (semilla, i) => { const p = PANTALLAS[i % 3], c = await navegador.newContext(p), h = await c.newPage(); h.on('pageerror', (e) => { total++; console.log(`  ERROR de página (${semilla}): ${e.stack}`); }); await h.goto(`http://localhost:4491/berlin.html?prueba&semilla=${semilla}`); await h.waitForFunction(() => window.juego?.escena, null, { timeout: 60000 });
    const r = await h.evaluate(jugar, { semilla, segundos, dedo: !!p.hasTouch }); total += r.fallos.length; console.log(`Partida ${semilla} (${p.viewport.width}×${p.viewport.height}): ${r.resumen}. Fallos: ${r.fallos.length}`); for (const f of r.fallos) console.log(`  × ${f.veces} [mes ${f.mes}] ${f.que}\n     ${f.pasos.join(' → ')}`); }));
} finally { await navegador.close(); await new Promise((s) => servidor.httpServer.close(s)); }
console.log(total ? `${total} fallos` : 'Sin fallos'); process.exit(total ? 1 : 0);
