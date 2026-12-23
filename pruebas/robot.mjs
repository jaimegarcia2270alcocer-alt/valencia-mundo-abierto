// Robot que juega solo en un navegador de verdad y busca fallos: toca botones y mapa al azar, hace crecer la ciudad y vigila que todo siga en orden.
// Uso: npm run robot            (tres partidas a la vez, 50 segundos)
//      npm run robot -- 120     (más tiempo)      npm run robot -- 50 7   (solo la partida 7; con 7,8 las dos)
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { build, preview } from 'vite';

const { chromium } = (() => { try { return createRequire(import.meta.url)('playwright'); } catch { return createRequire(`${execSync('npm root -g').toString().trim()}/`)('playwright'); } })();
const segundos = +(process.argv[2] ?? 50), semillas = process.argv[3] ? process.argv[3].split(',').map(Number) : [1, 2, 3].map((i) => i + (Math.floor(Date.now() / 1000) % 10000) * 10);
const PANTALLAS = [{ viewport: { width: 1366, height: 768 } }, { viewport: { width: 448, height: 870 }, hasTouch: true, isMobile: true }, { viewport: { width: 1024, height: 640 } }];

/** Se ejecuta dentro de la página. Devuelve los fallos encontrados. */
async function jugar({ semilla, segundos, dedo }) {
  const J = juego.juego, A = juego.ACCIONES, fallos = new Map(), pasos = [], $ = (q) => [...document.querySelectorAll(q)];
  let r = semilla * 7919 + 1; const azar = () => { r = (r * 1103515245 + 12345) % 2147483648; return r / 2147483648; }, uno = (l) => l[Math.floor(azar() * l.length)];
  const mal = (que) => { const k = String(que).replace(/\d+/g, '#').slice(0, 160); if (fallos.has(k)) fallos.get(k).veces++; else fallos.set(k, { que: String(que).slice(0, 700), veces: 1, semana: J.P.semana, pasos: pasos.slice(-8) }); };
  window.addEventListener('error', (e) => mal(e.error?.stack ?? e.message)); window.addEventListener('unhandledrejection', (e) => mal(e.reason?.stack ?? e.reason));
  const grita = console.error; console.error = (...a) => { mal(a.map((x) => x?.stack ?? x).join(' ')); grita(...a); };
  const visible = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const tapado = (e) => { e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !t || !(e.contains(t) || t.contains(e)); };
  const tapa = (e) => { const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return `${t ? `${t.closest('[id]')?.id} ${t.tagName} ${t.className?.baseVal ?? t.className}` : 'nada: está fuera de la pantalla'} (${[b.left, b.top, b.width, b.height].map(Math.round)})`; };
  const rueda = J.vista.calidad.pintar; let reloj = performance.now(), dibuja = 0;
  J.vista.calidad.pintar = function (dt) { if (dibuja++ % 25 === 0) rueda.call(this, dt); }; // dibujar de verdad solo de vez en cuando: así pasan más cosas por minuto
  const cuadro = (n = 1) => { for (let i = 0; i < n; i++) juego.bucle(reloj += 240); };
  const lienzo = J.vista.lienzo, donde = (x, y) => { const s = J.vista.camara.position.clone().set(x, 0, -y).project(J.vista.camara); return [((s.x + 1) / 2) * innerWidth, ((1 - s.y) / 2) * innerHeight]; };
  const puntero = (tipo, [x, y], boton = 0) => (tipo === 'pointerup' ? window : lienzo).dispatchEvent(new PointerEvent(tipo, { clientX: x, clientY: y, button: boton, pointerId: 1, pointerType: dedo ? 'touch' : 'mouse', bubbles: true, isPrimary: true }));
  lienzo.setPointerCapture = lienzo.releasePointerCapture = () => {};

  const libre2 = () => { const n = [...J.P.red.nodos.values()], m = n[Math.floor(azar() * n.length)] ?? { x: -2100, y: -300 }; return { x: m.x + (azar() - 0.5) * 900, y: m.y + (azar() - 0.5) * 900 }; };
  const ACTOS = {
    boton() {
      const l = $('button[data-a]').filter((b) => !b.disabled && visible(b) && !['nueva', 'nuevaSi', 'pegar', 'copiar', 'cargar', 'sonido'].includes(b.dataset.a) && (!J.capas.length || b.closest('#ventana')) && !(b.dataset.a === 'elige' && b.dataset.k === 'luz'));
      if (!l.length) return; const b = uno(l), n = `${b.dataset.a}:${b.dataset.v ?? ''}`; pasos.push(`botón ${n}`);
      if (!document.querySelector('#cartel').innerHTML && !J.panel && (J.capas.length || J.corre) && tapado(b)) mal(`Botón que no se puede tocar: ${n} «${b.textContent.trim().slice(0, 30)}», lo tapa ${tapa(b)}`);
      b.click();
    },
    mapa() {
      const l = [...J.P.red.parcelas.values()].filter((p) => J.P.red.esMio(p.x, p.y)), p = uno(l), q = azar() < 0.7 ? uno(l) : { x: p.x + azar() * 300 - 150, y: p.y + azar() * 300 - 150 }; if (!p) return;
      if (azar() < 0.4) J.vista.irA(p.x, p.y, 200 + azar() * 900, 0.4 + azar() * 0.8);
      const a = donde(p.x, p.y), b = donde(q.x, q.y); pasos.push(`mapa con ${J.h.activa}/${J.h.opcion} de ${Math.round(p.x)},${Math.round(p.y)} a ${Math.round(q.x)},${Math.round(q.y)}`);
      puntero('pointermove', a); puntero('pointerdown', a); if (azar() < 0.5) { puntero('pointermove', b); puntero('pointerup', b); } else { puntero('pointerup', a); if (azar() < 0.8) { puntero('pointermove', b); puntero('pointerdown', b); puntero('pointerup', b); } }
      if (azar() < 0.1) { puntero('pointerdown', b, 2); puntero('pointerup', b, 2); }
    },
    tecla() { const k = uno([' ', '1', '2', '3', 'Escape', 'w', 'e']); pasos.push(`tecla ${k}`); document.body.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); cuadro(); document.body.dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true })); },
    crecer() { // juega con cabeza, para llegar a ciudades grandes
      const P = J.P, R = P.red, L = [...R.parcelas.values()], libre = L.filter((p) => !p.z && !p.f && R.esMio(p.x, p.y) && R.tramos.get(p.t).tipo), S = P.suministro; pasos.push('crecer');
      if (P.dinero < 3000 && semilla % 2) P.dinero += 1500;
      for (const [k, l] of [['agua', ['bombeo', 'deposito', 'pozo']], ['luz', ['termica', 'subestacion', 'caseta']]]) if (S[k].pide > S[k].da * 0.7 || !S[k].da) for (const s of l) if (P.abierto(s) || s === 'pozo' || s === 'caseta') { const q = libre.find((p) => !p.z && !P.pegaServicio(p, s)); if (q && P.servicio(q, s)) break; }
      for (const p of libre.slice(0, 14)) if (!p.z) { const z = azar(); P.zonificar(p, z < 0.65 ? 1 : z < 0.8 && P.abierto('zona2') ? 2 : P.abierto('zona6') && azar() < 0.4 ? 6 : P.abierto('zona3') ? 3 : 1, P.abierto('d3') ? 3 : P.abierto('d2') ? 2 : 1, uno([0, 1, P.abierto('e2') ? 2 : 1])); }
      if (libre.length < 14) { const n = uno([...R.nodos.values()].filter((m) => m.tramos.length && R.esMio(m.x, m.y))), a = { x: n.x, y: n.y, nodo: n.id }, h = azar() * 6.3; const T = azar() < 0.5 ? R.manzanas(a, a.x + Math.cos(h) * 200, a.y + Math.sin(h) * 200).pares : R.arco(a, a.x + Math.cos(h) * 220, a.y + Math.sin(h) * 220).puntos; if (Array.isArray(T[0])) P.malla(T, 1); else P.calles(T, 1); }
      if (P.abierto('niveles') && azar() < 0.5) { const l = [...R.nodos.values()].filter((m) => !m.nivel && R.esMio(m.x, m.y)), n = uno(l), h = azar() * 6.3, v = uno([1, 1, 2, -1]), D = 130 + azar() * 260; if (azar() < 0.4) P.paso(uno(l), uno([1, -1])); else P.calles(azar() < 0.4 ? R.arco(R.ajustar(n.x, n.y), n.x + Math.cos(h) * D, n.y + Math.sin(h) * D, v).puntos : [{ x: n.x, y: n.y }, { x: n.x + Math.cos(h) * D, y: n.y + Math.sin(h) * D }], uno([1, 1, 2]), v); const t = uno([...R.tramos.values()].filter((q) => q.alto)); if (t && azar() < 0.2) P.demolerCalle(t); }
      if (P.abierto('terreno')) { const k = [...R.enVenta()].find((q) => !P.pegaTerreno(q)); if (k) P.comprar(k); }
      J.vista.actualizar(P); J.todo();
    },
    riada() { // mueve tierra y, de vez en cuando, suelta el río
      const P = J.P; pasos.push('riada'); if (!P.capitulos.includes('rio')) { P.capitulos.push('rio'); P.rio.mes = P.luna() + 20; } J.todo(); const R = uno(['dique2', 'dique4', 'dique6', 'canal', 'balsa', 'allanar']), a = libre2(), l = juego.tierra.pasada(P, [a, { x: a.x + 300 * (azar() - 0.5), y: a.y + 300 * (azar() - 0.5) }]);
      P.moverTierra(l, R); J.vista.actualizar(P); if (azar() < 0.4 && !P.crecida && !P.suceso) P.efecto({ suelta: uno([{}, { aviso: 1, sacos: 1 }]) }); if (azar() < 0.5) J.estudiar(); J.todo();
    },
    ciencia() { // edificios nuevos, laboratorios y postes hasta la línea nacional
      const P = J.P, R = P.red, S = juego.todos.servicios; pasos.push('ciencia'); if (azar() < 0.5) P.dinero += 20000; P.puntos.desarrollo += 40;
      for (const s of [uno(S), uno(S), 'politecnica']) { if (s === 'politecnica' && P.sedes[s]) continue; const p = uno([...R.parcelas.values()].filter((q) => !q.z && !q.f && !q.obra && R.esMio(q.x, q.y) && R.tramos.get(q.t).tipo) ); if (p) { Object.assign(p, { z: 5, sv: s, n: 1, obra: 0, o: 4, g: [0, 0, 0] }); P.cambiadas.add(p.id); } }
      P.calcularBarrios(); if (P.sedes.politecnica) { P.ciencia.gente = Math.max(P.ciencia.gente, 30); const t = uno(juego.todos.tecnicas); P.investigar(t); if (P.ciencia.curso && azar() < 0.6) P.ciencia.llevo = 1e5; A.sueldoCiencia(Math.floor(azar() * 3)); J.selC = t; if (P.abierto('ciencia') && J.panel !== 'ciencia') J.abrir('ciencia'); }
      for (const k of ['-1,0', '-2,0', '-3,0']) if (azar() < 0.5 && !R.terrenos.has(k) && !P.pegaTerreno(k)) P.comprar(k);
      const a = libre2(), e = [...R.parcelas.values()].find((p) => p.sv === 'enlace'); P.tenderCable(...(e && azar() < 0.6 ? [e.x, e.y] : [a.x, a.y])); const t = Object.values(P.tendido.postes); if (t.length && azar() < 0.3) P.quitarPoste(...uno(t));
      J.vista.actualizar(P, azar() < 0.2); J.todo();
    },
    guardar() {
      pasos.push('guardar y cargar'); const t = J.P.guardar(), Q = juego.Partida.cargar(J.mapa, t);
      const difiere = (a, b, ruta) => { if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = difiere(a[k], b[k], `${ruta}.${k}`); if (d) return d; } return ''; } return Object.is(a, b) ? '' : `${ruta}: ${a} → ${b}`; };
      if (Q.guardar() !== t) mal(`Al guardar y cargar cambia ${difiere(JSON.parse(t), JSON.parse(Q.guardar()), '')}`);
      if (azar() < 0.3) { J.poner(Q); J.vel = 3; }
    },
  };
  const revisar = () => {
    const P = J.P, R = P.red, mira = (o, ruta, h) => { if (typeof o === 'number') { if (!Number.isFinite(o)) mal(`Número roto en la partida: ${ruta}`); } else if (o && typeof o === 'object' && h < 5 && !(o instanceof Map) && !(o instanceof Set)) for (const k in o) if (k !== 'red' && k !== 'mapa') mira(o[k], `${ruta}.${k}`, h + 1); };
    mira(P, 'P', 0);
    if (P.pob < 0 || P.paro < 0 || P.paro > 100 || P.madrid < 0 || P.madrid > 100) mal(`Cifra imposible: vecinos ${P.pob}, paro ${P.paro}, Madrid ${P.madrid}`);
    for (const p of R.parcelas.values()) { if (!R.tramos.has(p.t)) { mal('Parcela sin calle'); break; } mira({ o: p.o, v: p.v, q: p.q, n: p.n }, 'parcela', 3); if (p.o < -0.01) mal('Parcela con gente negativa'); }
    for (const t of R.tramos.values()) if (!R.nodos.get(t.a)?.tramos.includes(t.id) || !R.nodos.get(t.b)?.tramos.includes(t.id)) { mal('Calle mal unida a su cruce'); break; }
    const roto = /.{0,30}(undefined|NaN|\[object|Infinity|\bnull\b).{0,30}/.exec(document.body.innerText); if (roto) mal(`Texto roto en pantalla: «${roto[0]}»`);
    if (document.documentElement.scrollWidth > innerWidth + 1) mal('La página se sale por los lados');
    const cartel = document.querySelector('#cartel'); if (cartel.innerHTML && !J.capas.length && visible(cartel) && !$('#cartel button').some((b) => !b.disabled && !tapado(b))) mal(`Cartel sin salida: «${cartel.innerText.slice(0, 80)}»`);
  };

  document.getElementById('portada').hidden = true; A.jugar('nueva'); A.intro('saltar'); if (semilla % 3 === 0) J.P.libre = true;
  if (semilla % 2 === 0) { // ciudad adelantada: todo abierto y el calendario en otra época, para probar lo que tarda horas en salir
    const P = J.P; J.P.libre = true; P.dinero = 90000; P.puntos = { desarrollo: 240, politica: 240, sociedad: 240 }; P.avance = uno([14, 26, 41, 58, 64]) * 12; P.logros = [...juego.todos.logros]; P.capitulos = [...juego.todos.capitulos];
    while (P.decada < 7 && P.mes() >= juego.todos.decadas[P.decada]) P.decada++; for (const h of ['trengrau', 'viajeros', 'trencosta', 'aeropuerto', 'internacional']) if (azar() < 0.8) P.terminar(h); J.vista.actualizar(P); J.todo(); pasos.push(`año ${P.anyo()}`);
  }
  const fin = performance.now() + segundos * 1000, cuenta = {}, tiempos = []; let vueltas = 0, max = 0, total = 0, quieto = 0;
  while (performance.now() < fin) {
    const k = uno(['boton', 'boton', 'boton', 'mapa', 'mapa', 'mapa', 'tecla', 'crecer', ...(vueltas % 12 === 5 ? ['riada'] : []), ...(vueltas % 15 === 7 ? ['ciencia', 'ciencia'] : []), ...(vueltas % 20 === 0 ? ['guardar'] : [])]); cuenta[k] = (cuenta[k] ?? 0) + 1;
    try { ACTOS[k](); cuadro(2); } catch (e) { mal(e.stack); }
    if (vueltas++ % 3 === 0) try { // que corra el tiempo como en una partida normal
      for (let i = 0; i < 4 && J.P.suceso; i++) { A.responder(uno($('[data-a=responder]').filter((b) => !b.disabled))?.dataset.v ?? 0); cuadro(); }
      if (J.P.novedad) A.seguir(); if (J.portada !== undefined && document.querySelector('[data-a=cerrarPortada]')) A.cerrarPortada(); if (J.panel) A.cerrar(); while (J.capas.length) A.ventana('atras'); if (!J.corre) A.jugar('seguir'); J.vel = 3; document.getElementById('portada').hidden = true; J.cartel();
      const antes = J.P.semana, agua = J.P.crecida, paso = agua?.paso, t = performance.now(); cuadro(18); tiempos.push((performance.now() - t) / 18); total += J.P.semana - antes;
      if (agua) { if (J.P.crecida === agua && agua.paso === paso) mal('La riada se queda parada'); if (azar() < 0.7) for (let i = 0; i < 400 && J.P.crecida; i++) { J.debe = 60; J.agua(0.016); } }
      quieto = J.P.semana === antes && !agua ? quieto + 1 : 0; if (quieto === 12) mal(`Doce vueltas sin que pase una semana: suceso ${J.P.suceso?.id}, novedad ${J.P.novedad}, corre ${J.corre}, vel ${J.vel}, capas ${J.capas.length}, cartel «${document.querySelector('#cartel').innerText.slice(0, 120)}»`);
      else if (J.P.semana === antes && !J.P.crecida && !J.P.suceso && !J.P.novedad && !document.querySelector('#cartel').innerHTML) mal('El tiempo no avanza aunque nada lo pare');
    } catch (e) { mal(e.stack); }
    if (vueltas % 5 === 0) { try { revisar(); } catch (e) { mal(e.stack); } await new Promise((s) => setTimeout(s, 40)); }
    max = Math.max(max, J.P.pob);
  }
  tiempos.sort((a, b) => a - b);
  return { fallos: [...fallos.values()], resumen: `${vueltas} acciones, ${total} semanas, hasta ${max} vecinos, logros ${J.P.logros.length}, tropiezos ${J.P.tropiezos.length}, fotograma ${tiempos[tiempos.length >> 1]?.toFixed(0)} ms (peor ${tiempos.at(-1)?.toFixed(0)})` };
}

await build({ logLevel: 'error' });
const servidor = await preview({ preview: { port: 4391 }, logLevel: 'error' });
const navegador = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const partidas = await Promise.all(semillas.map(async (semilla) => {
  const pantalla = PANTALLAS[semilla % 3], pagina = await (await navegador.newContext(pantalla)).newPage();
  await pagina.addInitScript(() => { const s = window.setTimeout; window.setTimeout = (f, t, ...a) => s(f, (t ?? 0) / 20, ...a); }); // los avisos duran 20 veces menos
  if (semilla % 2) await pagina.addInitScript(() => localStorage.setItem('elya-graficos-2', JSON.stringify({ nivel: 'baja' })));
  await pagina.goto(`${servidor.resolvedUrls.local[0]}?prueba`); await pagina.waitForFunction(() => window.juego, null, { timeout: 60000 });
  const plazo = new Promise((_, no) => { setTimeout(() => no(new Error('El juego se ha quedado colgado')), (segundos + 60) * 1000).unref(); });
  try { return { semilla, pantalla, ...(await Promise.race([pagina.evaluate(jugar, { semilla, segundos, dedo: !!pantalla.hasTouch }), plazo])) }; } catch (e) { return { semilla, pantalla, resumen: 'cortada', fallos: [{ que: e.message, veces: 1, semana: '?', pasos: [] }] }; }
}));
await navegador.close(); await servidor.close();
for (const p of partidas) {
  console.log(`\nPartida ${p.semilla} (${p.pantalla.viewport.width}×${p.pantalla.viewport.height}): ${p.resumen}`);
  for (const f of p.fallos) console.log(`  ✗ ${f.que}\n    ${f.veces} veces, la primera en la semana ${f.semana}. Antes: ${f.pasos.join(' → ')}`);
}
const n = partidas.reduce((s, p) => s + p.fallos.length, 0);
console.log(n ? `\n${n} fallos distintos.` : '\nNingún fallo.'); process.exit(n ? 1 : 0);
