// Inspector: su única tarea es buscar fallos que se ven. Abre ciudades de verdad, mira lo dibujado metro a metro y comprueba que cada cosa tiene su sitio.
// Uso: npm run inspector                      (las ciudades de pruebas/ciudades)
//      npm run inspector -- partida.txt …     (otras partidas guardadas)      FOTOS=carpeta para guardar una foto de cada fallo
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { build, preview } from 'vite';

const { chromium } = (() => { try { return createRequire(import.meta.url)('playwright'); } catch { return createRequire(`${execSync('npm root -g').toString().trim()}/`)('playwright'); } })();
const casa = new URL('./ciudades/', import.meta.url), ciudades = process.argv.length > 2 ? process.argv.slice(2) : readdirSync(casa).map((f) => new URL(f, casa).pathname), FOTOS = process.env.FOTOS;

/** Se ejecuta dentro de la página. */
async function mirar({ fotos }) {
  const J = juego.juego, A = juego.ACCIONES; A.jugar('seguir'); J.P.suceso = null; J.P.cola = []; J.P.tutorial = 99;
  let reloj = performance.now(); const pinta = J.vista.calidad.pintar, cuadro = (n, ms = 100) => { for (let i = 0; i < n; i++) juego.bucle(reloj += ms); };
  J.vel = 0; J.vista.calidad.pintar = () => {}; cuadro(3);
  const V = J.vista, P = J.P, { red } = P, E = V.edificios; for (let i = 0; i < 4000 && E.sucios.size; i++) { const k = E.sucios.values().next().value; E.rehacer(k); E.sucios.delete(k); }
  V.monumentos.falla.visible = true; V.monumentos.plantar(red); for (const g of [E, V.calles, V.transportes, V.monumentos, V.murallas, V.tendido]) g.grupo.visible = true;
  V.escena.updateMatrixWorld(true);
  const { TIPOS, VIAS, ANCHO_VIA, curva, pasosNivel } = juego.medidas, fallos = new Map();
  const mal = (que, x, y, det = '') => { const l = fallos.get(que) ?? fallos.set(que, { sitios: [], veces: 0 }).get(que); l.veces++; if (!l.sitios.some((s) => Math.hypot(s.x - x, s.y - y) < 25)) l.sitios.push({ x: Math.round(x), y: Math.round(y), det }); };
  const K = (x, y) => (Math.floor(x * 2) + 80000) * 200000 + Math.floor(y * 2) + 80000; // casillas de medio metro;

  // 1. De quién es cada metro del suelo
  const calzada = new Map(), tierra = new Map(), via = new Map(), parcela = new Map();
  const franja = (m, a, b, w, id, desde = 0, hasta = Infinity) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; for (let d = Math.max(0, desde); d <= Math.min(L, hasta); d += 0.35) for (let l = -w; l <= w; l += 0.35) m.set(K(a[0] + ux * d - uy * l, a[1] + uy * d + ux * l), id); };
  const islas = [...red.nodos.values()].filter((n) => n.c === 2 && n.tramos.length > 2).map((n) => [n.x, n.y, red.radioRotonda(n) - 6.5]);
  for (const t of red.tramos.values()) if (t.tipo) { const a = red.nodos.get(t.a), b = red.nodos.get(t.b); for (const [u, v] of t.alto ? t.huella : [[0, t.largo]]) franja(calzada, [a.x, a.y], [b.x, b.y], TIPOS[t.tipo].medio - 0.6, t, u, v); }
  for (const t of red.tramos.values()) if (!t.tipo) { const a = red.nodos.get(t.a), b = red.nodos.get(t.b); franja(tierra, [a.x, a.y], [b.x, b.y], 3.2, t.id); } // por los caminos de tierra también se circula
  const trazas = Object.keys(VIAS).filter((k) => P.hechos.includes(k)).map((k) => [k, curva(VIAS[k])]);
  for (const [k, l] of trazas) for (let i = 1; i < l.length; i++) franja(via, l[i - 1], l[i], 4.4, k);
  for (const p of red.parcelas.values()) { const c = Math.cos(p.r), s = Math.sin(p.r), h = (p.f ? 44 : 26) / 2 + 0.6; for (let u = -13.6; u <= 13.6; u += 0.35) for (let v = -h; v <= h; v += 0.35) { const k = K(p.x + u * c - v * s, p.y + u * s + v * c); if (p.n || p.obra) parcela.set(k, p); } }

  // 2. Lo sólido que se dibuja entre medio metro y tres de alto, capa por capa
  const solido = new Map(), v = [0, 1, 2].map(() => ({ x: 0, y: 0, z: 0 }));
  const apunta = (capa, x, y) => { const k = K(x, y); let l = solido.get(k); if (!l) solido.set(k, l = { x, y, c: new Set() }); l.c.add(capa); };
  const malla = (capa, m) => {
    if (!m.geometry?.attributes.position || m.isSprite || m.isPoints) return; const g = m.geometry, p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, veces = m.isInstancedMesh ? m.count : 1;
    if (m.isInstancedMesh && capa === 'edificios' && !(m.userData.clase ?? '').startsWith('nave') && m.material !== E.matNave) { if (m.material === E.matFruta) return; for (let i = 0; i < veces; i++) { m.getMatrixAt(i, M4); apunta('árboles', M4.elements[12], -M4.elements[14]); } return; }
    for (let q = 0; q < veces; q++) {
      if (m.isInstancedMesh) { m.getMatrixAt(q, M4); M4.premultiply(m.matrixWorld); } else M4.copy(m.matrixWorld); const e = M4.elements;
      for (let i = 0; i < n; i += 3) {
        for (let j = 0; j < 3; j++) { const k = ix ? ix.getX(i + j) : i + j, X = p.getX(k), Y = p.getY(k), Z = p.getZ(k); v[j].x = e[0] * X + e[4] * Y + e[8] * Z + e[12]; v[j].y = e[1] * X + e[5] * Y + e[9] * Z + e[13]; v[j].z = e[2] * X + e[6] * Y + e[10] * Z + e[14]; }
        const [a, b, c] = v, alto = Math.max(a.y, b.y, c.y), bajo = Math.min(a.y, b.y, c.y); if (alto < 0.7 || bajo > 2.6) continue;
        const L = Math.max(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), Math.hypot(a.x - c.x, a.y - c.y, a.z - c.z), Math.hypot(b.x - c.x, b.y - c.y, b.z - c.z)), N = Math.min(150, Math.ceil(L / 0.4));
        for (let s = 0; s <= N; s++) for (let t = 0; t <= N - s; t++) { const S = s / N, T = t / N, R = 1 - S - T, h = a.y * R + b.y * S + c.y * T; if (h >= 0.7 && h <= 2.6) apunta(capa, a.x * R + b.x * S + c.x * T, -(a.z * R + b.z * S + c.z * T)); }
      }
    }
  };
  const M4 = V.camara.matrixWorld.clone(), T = V.transportes, nada = new Set([...(T.pasos ? [T.pasos.brazos, T.pasos.focos] : [])]);
  const capa = (nombre, g) => g?.traverseVisible?.((m) => { if (m.isMesh && !nada.has(m)) malla(nombre, m); });
  capa('edificios', E.grupo); for (const m of V.calles.mallas) malla('farolas y señales', m); if (V.calles.puentes) malla('puentes', V.calles.puentes);
  if (T.fijo) malla('estaciones y señales de tren', T.fijo); capa('puerto', T.puerto.grupo); capa('aeropuerto', T.aeropuerto.grupo); capa('monumentos', V.monumentos.grupo); if (V.lago) capa('pueblos', V.lago.pueblo); capa('murallas', V.murallas.grupo); capa('postes', V.tendido.grupo ?? V.tendido.malla);

  const construidas = [...red.parcelas.values()].filter((p) => p.n || p.obra), chabolas = [...E.extra.values()].flat().filter((e) => e.k === 'chabola');
  const tipo = (p) => `z${p.z} n${p.n} e${p.e ?? ''} ${p.sv ?? ''}${p.obra ? 'en obra' : ''}`, duenyo = (x, y) => { let m = null, D = 45; for (const q of construidas) { if (Math.abs(q.x - x) > 45 || Math.abs(q.y - y) > 45) continue; const c = Math.cos(q.r), n = Math.sin(q.r), dx = x - q.x, dy = y - q.y, d = Math.max(Math.abs(dx * c + dy * n) - 13, Math.abs(-dx * n + dy * c) - (q.f ? 22 : 13)); if (d < D) { D = d; m = q; } } return m && [m, D]; };
  // 3. Las reglas: nada sólido en la calzada ni en la vía, nada fuera de su parcela y ninguna casilla con dos dueños
  for (const [k, s] of solido) {
    const l = [...s.c], t = calzada.get(k), w = via.get(k), p = parcela.get(k);
    const isla = islas.some(([x, y, r]) => Math.hypot(s.x - x, s.y - y) < r);
    if (t && !t.peatonal && !isla) for (let c of l) { if (c === 'edificios') { const o = duenyo(s.x, s.y); if (o) c = `edificio ${tipo(o[0])}`; } if (c === 'puentes') { if (t.alto) continue; } if (t.tipo === 3) { const q = red.proyectar(t, s.x, s.y); if (q.d < 4) continue; } if (t.alto && c === 'farolas y señales') continue; mal(`${c} en mitad de la calzada`, s.x, s.y, `calle ${t.id} tipo ${t.tipo}`); }
    if (w) for (const c of l) mal(`${c} encima de la vía`, s.x, s.y, w);
    if (s.c.has('edificios') && !p) { // cuánto se sale y de quién es
      const [m, D] = duenyo(s.x, s.y) ?? [null, 1e9];
      if (chabolas.some((e) => Math.hypot(e.x - s.x, e.y - s.y) < 6)) continue; if (m && D < 1.6) continue; // el escalón, el toldo o el seto pueden asomar a la acera
      mal(m && D < 12 ? `Se sale de su parcela: ${tipo(m)}` : 'Obra suelta que no es de nadie', s.x, s.y, m ? `${D.toFixed(1)} m, parcela ${m.id}` : '');
    }
    if (s.c.has('murallas') && s.c.has('árboles')) continue; // las matas nacen al pie del muro a propósito
    if (l.length > 1) mal(`Dos cosas en el mismo sitio: ${l.sort().join(' y ')}${p && s.c.has('edificios') ? ` · ${tipo(p)}` : ''}`, s.x, s.y, p?.n ? `parcela ${p.id} z${p.z} ${p.sv ?? ''}` : '');
    if (red.base[red.celda(s.x, s.y)] === 1 && s.c.has('edificios')) mal('Edificio en el agua', s.x, s.y);
  }
  // 4. Vías que van por dentro de una calle en vez de cruzarla
  for (const [k, l] of trazas) { let junto = 0; for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = 0; d < L; d += 1) { const x = a[0] + ((b[0] - a[0]) * d) / L, y = a[1] + ((b[1] - a[1]) * d) / L, t = calzada.get(K(x, y)); junto = t && !t.alto ? junto + 1 : 0; if (junto === 45) mal('La vía va a lo largo de una calle', x, y, k); } } }
  // 5. Lo que se mueve: un minuto mirando cada paso a nivel
  const pasos = pasosNivel(P), mm = V.coches.mallas; J.vel = 1;
  for (const p of pasos.slice(0, 14)) {
    const tr = T.trenes.find((t) => t.k === p.k); if (!tr) continue; tr.d = p.d - 150 * tr.sentido; tr.espera = 0; V.irA(p.x, p.y, 200, 0.8); cuadro(2);
    for (let f = 0; f < 130; f++) {
      cuadro(1); if (f % 5) continue; const cajas = []; for (const t of T.trenes) for (let d = 0; d <= t.cola; d += 2) { const D = t.d - t.sentido * d; if (D < 0 || D > t.c.largo) continue; const [x, y, g] = t.c.en(D), q = -(t.sentido || 1) * 2.6; for (const s of [q]) if (Math.hypot(x - p.x, y - p.y) < 60) cajas.push([x - Math.sin(g) * s, y + Math.cos(g) * s]); } // solo el paso que se mira: al colocar el tren de golpe puede caer encima del de al lado
      for (const [k, m] of Object.entries(mm)) for (let i = 0; i < m.count; i++) { const e = m.instanceMatrix.array, x = e[i * 16 + 12], y = -e[i * 16 + 14], z = e[i * 16 + 13]; if (z < 1 && z > -1 && cajas.some((c) => Math.abs(c[0] - x) < 2.2 && Math.abs(c[1] - y) < 2.2)) mal('El tren atropella un coche', x, y, k); if (z < 0.6 && z > 0 && !calzada.has(K(x, y)) && !tierra.has(K(x, y)) && ![...red.nodos.values()].some((n) => Math.hypot(n.x - x, n.y - y) < 17)) mal('Coche fuera de la calzada', x, y, k); }
      for (const m of V.vida.gente) if (m.visible) for (let i = 0; i < m.count; i++) { const e = m.instanceMatrix.array, x = e[i * 16 + 12], y = -e[i * 16 + 14]; if (cajas.some((c) => Math.abs(c[0] - x) < 1.4 && Math.abs(c[1] - y) < 1.4)) mal('El tren atraviesa a la gente', x, y); }
    }
  }
  J.vel = 0; V.calidad.pintar = pinta; const l = [...fallos].map(([que, f]) => ({ que, veces: f.veces, sitios: f.sitios.length, donde: f.sitios.slice(0, 4), foto: null })).sort((a, b) => b.sitios - a.sitios);
  if (fotos) for (const f of l.slice(0, 12)) { V.irA(f.donde[0].x, f.donde[0].y, 95, 0.75); J.panel = null; cuadro(4); V.calidad.dibujar(); f.foto = V.lienzo.toDataURL('image/jpeg', 0.8); }
  return { l, solido: solido.size, casas: [...red.parcelas.values()].filter((p) => p.n).length, pasos: pasos.length };
}

if (!process.env.SIN_CONSTRUIR) await build({ logLevel: 'error' });
const casaWeb = await preview({ preview: { port: 4392 }, logLevel: 'error' }), nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let total = 0;
await Promise.all(ciudades.map(async (f) => {
  const pag = await nav.newPage({ viewport: { width: 1000, height: 640 } }); pag.on('pageerror', (e) => console.log('ERROR', e.message));
  await pag.addInitScript((t) => localStorage.setItem('esto-lo-arreglo-yo', t), readFileSync(f, 'utf8')); await pag.goto('http://localhost:4392/?prueba'); await pag.waitForFunction(() => window.juego?.juego.P, null, { timeout: 60000 });
  const r = await pag.evaluate(mirar, { fotos: !!FOTOS }), n = basename(f, '.txt'); total += r.l.length;
  console.log(`${n}: ${r.casas} edificios, ${r.pasos} pasos a nivel, ${r.solido} m² con algo encima. ${r.l.length ? `${r.l.length} clases de fallo:` : 'Todo en su sitio.'}`);
  r.l.forEach((x, i) => { console.log(`  ${x.sitios} sitios · ${x.que} · ${x.donde.map((d) => `(${d.x},${d.y}${d.det ? ` ${d.det}` : ''})`).join(' ')}`); if (x.foto) { mkdirSync(FOTOS, { recursive: true }); writeFileSync(`${FOTOS}/${n}-${i}.jpg`, Buffer.from(x.foto.split(',')[1], 'base64')); } }); await pag.close();
}));
await nav.close(); await new Promise((r) => casaWeb.httpServer.close(r)); process.exitCode = total ? 1 : 0;
