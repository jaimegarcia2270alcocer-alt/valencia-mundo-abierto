// El plano: relieve, ría, calles que se pueden abrir, solares, minas, cargaderos y los caminos que los unen.
// Todo sale del mapa real encogido; aquí no hay nada de la partida.

export const MEDIO = 3.4, ANCHO = [13.5, 27], FONDO = [15, 26]; // media calle, y frente y fondo de solar pequeño y grande

const leer = (t) => { const s = atob(t), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new Int16Array(b.buffer); };

/** El terreno. altura() reparte cada cuadro en los mismos dos triángulos que se dibujan: así nada flota ni se hunde. */
export class Terreno {
  constructor(m) { [this.x0, this.y0, this.x1, this.y1] = m.limite; this.p = m.paso; this.nx = m.nx; this.ny = m.ny; const q = leer(m.alto); this.h = new Float32Array(q.length); for (let i = 0; i < q.length; i++) this.h[i] = q[i] / 10; }
  altura(x, y) {
    const a = Math.max(0, Math.min(this.nx - 1.001, (x - this.x0) / this.p)), b = Math.max(0, Math.min(this.ny - 1.001, (y - this.y0) / this.p)), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * this.nx + i, h = this.h;
    const A = h[k], B = h[k + 1], C = h[k + this.nx], D = h[k + this.nx + 1]; return u + v <= 1 ? A + (B - A) * u + (C - A) * v : D + (C - D) * (1 - u) + (B - D) * (1 - v);
  }
  agua(x, y) { return this.altura(x, y) < 0.05; }
}

/** Donde estarán Euskalduna y sus diques (astilleros-dos.js): el tranvía los rodea. */
const OLABEAGA = [[850, -1045], [870, -1045], [890, -1045], [910, -1040], [930, -1040], [950, -1040], [973, -1002], [996, -1014], [1019, -1026], [1042, -1039]];
/** Lo mismo con La Naval, en Sestao, y sin colarse entre ella y el astillero de la villa. */
const SESTAO = [[-112, 462], [-96, 480], [-84, 452], [-88, 508], [-108, 535], [-58, 460], [-34, 460], [-14, 460]];
/** Primero hasta detrás de La Naval y luego hasta el final: así sigue por la orilla de Sestao. */
const porSestao = (T, a, z, evita) => { const m = [-150, 486]; return [...camino(T, a, m, 'tierra', 14, evita), ...camino(T, m, z, 'tierra', 14, evita).slice(1)]; };
/** Y el campo de fútbol: tres por dos puntos dentro de su rectángulo. */
const CAMPO = [[-34, -16], [0, -16], [34, -16], [-34, 16], [0, 16], [34, 16]].map(([u, v]) => [1110 + u * Math.cos(-.35) - v * Math.sin(-.35), -1150 + u * Math.sin(-.35) + v * Math.cos(-.35)]);
/** Camino más llano entre dos puntos. por: 'tierra' (con puentes, que cuestan) o 'agua' (por el centro de la ría). */
export function camino(T, a, b, por = 'tierra', cuesta = 9, evita = null) {
  const q = 2, W = Math.ceil(T.nx / q), H = Math.ceil(T.ny / q), N = W * H, de = (x, y) => Math.max(0, Math.min(H - 1, Math.round((y - T.y0) / T.p / q))) * W + Math.max(0, Math.min(W - 1, Math.round((x - T.x0) / T.p / q)));
  const alto = (c) => T.h[Math.min(T.ny - 1, ((c / W) | 0) * q) * T.nx + Math.min(T.nx - 1, (c % W) * q)], A = de(...a), B = de(...b), g = new Float32Array(N).fill(Infinity), ant = new Int32Array(N).fill(-1), monton = [[0, A]], paso = T.p * q; g[A] = 0;
  const mete = (e) => { let i = monton.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (monton[p][0] <= e[0]) break; monton[i] = monton[p]; i = p; } monton[i] = e; };
  const saca = () => { const r = monton[0], e = monton.pop(); if (monton.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= monton.length) break; if (c + 1 < monton.length && monton[c + 1][0] < monton[c][0]) c++; if (monton[c][0] >= e[0]) break; monton[i] = monton[c]; i = c; } monton[i] = e; } return r; };
  const fin = [B % W, (B / W) | 0];
  while (monton.length) {
    const [, c] = saca(); if (c === B) break; const x = c % W, y = (c / W) | 0, h = alto(c);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const n = Y * W + X, k = alto(n), L = Math.hypot(dx, dy) * paso; let w;
      if (por === 'agua') { if (k > 0) continue; w = L * (1 + 3 * Math.max(0, 5 + k) + (evita?.has(n) ? 40 : 0)); } else w = L * (1 + cuesta * Math.abs(k - h) / L * 4) + (k < 1 ? L * 7 : 0) + (evita?.has(n) ? L * 9 : 0);
      if (g[c] + w < g[n]) { g[n] = g[c] + w; ant[n] = c; mete([g[n] + Math.hypot(X - fin[0], Y - fin[1]) * paso, n]); }
    }
  }
  if (!Number.isFinite(g[B])) return null; let r = []; for (let c = B; c >= 0; c = ant[c]) r.push([T.x0 + (c % W) * paso, T.y0 + ((c / W) | 0) * paso]); r.reverse(); r[0] = [...a]; r[r.length - 1] = [...b];
  const d = largo(r), n = Math.max(2, Math.ceil(d.at(-1) / 9)); r = Array.from({ length: n + 1 }, (_, i) => en(r, d, (d.at(-1) * i) / n).slice(0, 2)); // pasos iguales y curvas suaves
  for (let v = 0; v < 3; v++) r = r.map((_, i) => { const w = Math.min(4, i, n - i); let x = 0, y = 0; for (let j = i - w; j <= i + w; j++) { x += r[j][0]; y += r[j][1]; } return [x / (2 * w + 1), y / (2 * w + 1)]; });
  return r;
}
/** Las celdas que pisan estos puntos, para que un camino se aparte de ellas. */
export function celdas(T, puntos, radio) { const q = 2, W = Math.ceil(T.nx / q), P = T.p * q, s = new Set(), n = Math.ceil(radio / P); for (const [x, y] of puntos) { const i = Math.round((x - T.x0) / P), j = Math.round((y - T.y0) / P); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) if (Math.hypot(a, b) * P <= radio) s.add((j + b) * W + i + a); } return s; }

export const largo = (l) => { let s = 0; const d = [0]; for (let i = 1; i < l.length; i++) d.push(s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); return d; };
/** Punto y rumbo a una distancia del principio de una línea. */
export function en(l, d, s) { let a = 0, b = d.length - 1; s = Math.max(0, Math.min(d[b], s)); while (b - a > 1) { const m = (a + b) >> 1; if (d[m] <= s) a = m; else b = m; } const k = (s - d[a]) / (d[b] - d[a] || 1), p = l[a], q = l[b]; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, Math.atan2(q[1] - p[1], q[0] - p[0])]; }

/** Los barrios. r: rumbo de las calles. calles: [nombre, desplazamiento lateral, desde, hasta, qué solares lleva cada lado]. p pequeños, g grandes, - nada. */
export const BARRIOS = {
  casco: { nombre: 'Las Siete Calles', orilla: 'derecha', x: 1712, y: -1340, r: 0.02, calles: [['Somera', 0], ['Artecalle', 39], ['Tendería', 78], ['Belosticalle', 117], ['Carnicería Vieja', -39], ['Barrencalle', -78], ['Barrencalle Barrena', -117]].map(([n, v]) => [n, v, -62, 62, 'pp']) },
  mina: { nombre: 'La Arboleda', orilla: 'izquierda', x: -1690, y: 60, r: 0.6, calles: [['Calle de Arriba', 0, -75, 75, 'pp'], ['Calle de Abajo', -40, -75, 75, 'pp']] },
  desierto: { nombre: 'El Desierto', orilla: 'izquierda', x: 40, y: 130, r: -0.1, calles: [['Calle del Carmen', 0, -110, 110, 'pp'], ['Calle Nueva', 48, -110, 110, 'gp'], ['Calle del Galindo', -48, -110, 110, 'pg']] },
  arenas: { nombre: 'Las Arenas', orilla: 'derecha', x: -330, y: 1010, r: 1.45, calles: [['Paseo de los Tilos', 0, -120, 120, 'gg'], ['Calle Mayor', -62, -120, 120, 'gg']] },
  abando: { nombre: 'El Ensanche', orilla: 'izquierda', x: 1330, y: -1090, r: -0.35, calles: [['Gran Vía', 0, -120, 120, 'gg'], ['Calle de la Estación', 58, -120, 120, 'pp'], ['Calle del Arenal', -58, -120, 120, 'pp']] },
  portugalete: { nombre: 'Portugalete', orilla: 'izquierda', x: -800, y: 850, r: -0.8, calles: [['Calle de Santa María', 0, -70, 70, 'pp'], ['Calle del Medio', 40, -70, 70, 'pp'], ['La Canilla', -40, -70, 70, 'pg']] },
  // llega en 1925; se siembra el último para que las partidas de antes conserven sus solares
  deusto: { nombre: 'Deusto', tarde: 1, orilla: 'derecha', x: 880, y: -872, r: 0.08, calles: [['Calle de la Ribera de Deusto', -48, -125, 125, 'pg'], ['Avenida de la Universidad', 0, -125, 125, 'pp'], ['Calle del Tomate', 48, -125, 125, 'gp']] },
  // desde 1950: barrios de bloques. Los nombres son reales; las calles, inventadas
  rekalde: { nombre: 'Rekalde', tarde: 1, orilla: 'izquierda', x: 985, y: -1262, r: -0.72, calles: [['Calle de los Andamios', 0, -115, 115, 'gg'], ['Calle del Turno de Noche', 62, -115, 115, 'gg']] },
  otxarkoaga: { nombre: 'Otxarkoaga', tarde: 1, orilla: 'derecha', x: 2060, y: -1345, r: 0.05, calles: [['Calle de las Maletas', 0, -140, 140, 'gg'], ['Calle del Agua Corriente', 62, -140, 140, 'gg']] },
};
/** Calles que llegan con el Ensanche, a partir de 1890. Se numeran al final para que las partidas de antes conserven sus solares. */
const ENSANCHE = [['Colón de Larreátegui', -116, -120, 120, 'gp'], ['Alameda de Mazarredo', -174, -120, 120, 'gg'], ['Alameda de Urquijo', 116, -120, 120, 'gg']];
/** Obras con sitio propio. a y z: de orilla a orilla; r: rumbo; w y f: frente y fondo. */
export const SITIOS = { arenal: { a: [1424, -1196], z: [1642, -1262] }, puented: { a: [1088, -992], z: [1034, -896] }, puentev: { a: [-748, 934], z: [-642, 952] }, aceria: { x: 120, y: -152, r: 0, w: 120, f: 40 }, astillero: { x: 110, y: 440, r: 0, w: 110, f: 60 }, estadio: { x: 1110, y: -1150, r: -0.35, w: 100, f: 66 },
  aero: { x: 1590, y: 210, r: 0, w: 340, f: 110 }, refineria: { x: -1400, y: 750, r: 0, w: 200, f: 110 }, depura: { x: -165, y: -330, r: 1.57, w: 100, f: 64 }, guggen: { x: 1180, y: -985, r: 2.84, w: 84, f: 44 }, salve: { a: [1250, -965], z: [1280.3, -852] },
  metro: { x: 1186, y: -1116, r: 0, w: 15, f: 13, bocas: [[1632, -1316, 1], [740, -867, 1], [-862, 908, 2], [-239, 1116, 2], [1446, -1166, 2]] } };
/** El muelle de Portugalete, de la orilla hacia el mar, y los dos sitios para hornos, junto al Desierto. */
export const HIERRO = { a: [-748, 962], z: [-822, 1185] };
const HORNOS = [[170, -62], [40, -72], [-95, -95]];
/** El sitio de cada mina, en los montes de Triano. */
const MINAS = [['La Orconera Vieja', -1900, 190], ['Concha', -1800, 330], ['Parcocha', -1960, 20], ['Bodovalle', -2060, 330]];

export function plano(mapa) {
  const T = new Terreno(mapa), solares = new Map(), calles = [], S = mapa.sitios; let id = 1;
  const libre = (p) => { for (const q of solares.values()) if (Math.hypot(p.x - q.x, p.y - q.y) < 42 && pega(p, q)) return false; for (const c of calles) if (c.b === p.b && tocaCalle(p, c)) return false; return true; };
  const siembra = (b, B, mias, xy) => {
    for (const k of mias) for (const [i, lado] of [[0, 1], [1, -1]]) {
      const t = k.lados[i] === 'g' ? 1 : 0; if (k.lados[i] === '-') continue; const n = Math.floor((k.u1 - k.u0) / ANCHO[t]), m = (k.u1 - k.u0 - n * ANCHO[t]) / 2;
      for (let j = 0; j < n; j++) {
        const u = k.u0 + m + (j + .5) * ANCHO[t], [x, y] = xy(u, k.v + lado * (MEDIO + .6 + FONDO[t] / 2)), p = { id, x, y, r: B.r + (lado > 0 ? 0 : Math.PI), b, calle: k.id, t, n: j * 2 + 1 + i }; medir(T, p); // la calle queda siempre delante, en −fondo/2
        if (p.bajo > 1.2 && p.alto - p.bajo < (t ? 9 : 6) && libre(p)) { solares.set(id, p); id++; }
      }
    }
  };
  const barrio = (b, B) => {
    const c = Math.cos(B.r), s = Math.sin(B.r), xy = (u, v) => [B.x + u * c - v * s, B.y + u * s + v * c], mias = B.calles.map(([nombre, v, u0, u1, lados], i) => ({ id: `${b}${i}`, b, nombre, a: xy(u0, v), z: xy(u1, v), v, u0, u1, lados }));
    const V = B.calles.map((k) => k[1]), v0 = Math.min(...V), v1 = Math.max(...V), [, , u0, u1] = B.calles[0]; // las dos calles que cosen el barrio por las puntas
    if (v0 !== v1) for (const [i, u] of [[0, u0 - 4], [1, u1 + 4]]) calles.push({ id: `${b}x${i}`, b, nombre: i ? 'La Ronda' : 'La Ribera', a: xy(u, v0 - 3), z: xy(u, v1 + 3), lados: '--', cose: 1 });
    calles.push(...mias); siembra(b, B, mias, xy);
    // la plaza: en el casco, dos solares grandes al fondo de las calles
    if (b === 'casco') for (const v of [18.5, -18.5, 92, -92]) { const u = 62 + 8 + FONDO[1] / 2, [x, y] = xy(u, v), p = { id, x, y, r: B.r + Math.PI * 1.5, b, calle: `${b}0`, t: 1, n: 100 }; medir(T, p); if (p.bajo > 1.2 && p.alto - p.bajo < 11 && libre(p)) { solares.set(id, p); id++; } }
  };
  for (const [b, B] of Object.entries(BARRIOS)) if (!B.tarde) barrio(b, B);
  { const b = 'abando', B = BARRIOS[b], c = Math.cos(B.r), s = Math.sin(B.r), xy = (u, v) => [B.x + u * c - v * s, B.y + u * s + v * c], l = ENSANCHE.map(([nombre, v, u0, u1, lados], i) => ({ id: `${b}${B.calles.length + i}`, b, nombre, a: xy(u0, v), z: xy(u1, v), v, u0, u1, lados, nueva: 1 })); calles.push(...l); siembra(b, B, l, xy); }
  for (const [b, B] of Object.entries(BARRIOS)) if (B.tarde) barrio(b, B);
  const minas = MINAS.map(([nombre, x, y], i) => ({ id: `m${i}`, nombre, x, y, h: T.altura(x, y) }));
  // de la mina al agua y de barrio a barrio
  const M = BARRIOS.mina, tolva = [-1770, 190], muelles = orilla(T, S.luchana[0] - 60, S.luchana[1] - 40), L = muelles[1], casas = [...solares.values()].map((p) => [p.x, p.y]), evita = celdas(T, casas, 26), pie = [L.x - L.nx * 24, L.y - L.ny * 24];
  const carros = camino(T, tolva, pie, 'tierra', 9, evita), junto = celdas(T, carros.slice(6, -5), 30);
  const rutas = { carros, tren: camino(T, [tolva[0] + 40, tolva[1] - 26], [pie[0] - 16, pie[1] - 40], 'tierra', 26, new Set([...evita, ...junto])), ria: camino(T, [-2300, 1990], [L.x + L.nx * 20, L.y + L.ny * 20], 'agua', 0, celdas(T, Array.from({ length: 24 }, (_, i) => [HIERRO.a[0] + ((HIERRO.z[0] - HIERRO.a[0]) * i) / 23, HIERRO.a[1] + ((HIERRO.z[1] - HIERRO.a[1]) * i) / 23]), 34)),
    sirga: camino(T, [BARRIOS.casco.x - 78, BARRIOS.casco.y + 60], [S.luchana[0] + 40, S.luchana[1] - 60], 'tierra', 9, evita), tranvia: porSestao(T, [BARRIOS.abando.x - 130 * Math.cos(BARRIOS.abando.r), BARRIOS.abando.y - 130 * Math.sin(BARRIOS.abando.r) - 30], [-700, 880], new Set([...evita, ...celdas(T, HORNOS, 60), ...celdas(T, [[60, -152], [120, -152], [180, -152]], 40), ...celdas(T, OLABEAGA, 24), ...celdas(T, SESTAO, 26), ...celdas(T, CAMPO, 34)])),
    subida: camino(T, [M.x - 79 * Math.cos(M.r), M.y - 79 * Math.sin(M.r)], tolva, 'tierra', 9, celdas(T, casas, 12)) };
  const hornos = HORNOS.map(([x, y], i) => ({ id: `h${i}`, x, y, h: T.altura(x, y) })), cable = { a: [tolva[0] + 6, tolva[1] - 46], z: [pie[0] - 8, pie[1] - 86] };
  return { T, solares, calles, minas, muelles, hornos, cable, hierro: HIERRO, rutas, sitios: SITIOS, largos: Object.fromEntries(Object.entries(rutas).map(([k, r]) => [k, largo(r)])), tolva, mapa };
}

/** Cuatro puestos de cargadero seguidos en la orilla de Luchana. n apunta al agua. */
function orilla(T, x, y) {
  const r = []; for (let i = 0; i < 4; i++) { const yy = y - 78 + i * 46; let X = x; while (T.agua(X, yy)) X -= 1; while (!T.agua(X, yy)) X += .5; const g = 14, nx = T.altura(X - g, yy) - T.altura(X + g, yy), ny = T.altura(X, yy - g) - T.altura(X, yy + g), l = Math.hypot(nx, ny); r.push({ id: `c${i}`, x: X, y: yy, nx: nx / l, ny: ny / l }); } return r;
}

export function medir(T, p) { const c = Math.cos(p.r), s = Math.sin(p.r), w = ANCHO[p.t] / 2, f = FONDO[p.t] / 2; p.alto = -99; p.bajo = 999; for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) { const h = T.altura(p.x + u * w * c - v * f * s, p.y + u * w * s + v * f * c); p.alto = Math.max(p.alto, h); p.bajo = Math.min(p.bajo, h); } p.h = T.altura(p.x + f * s, p.y - f * c) + .3; p.piso = Math.max(p.h, p.alto - 2.2); return p; }
const esquinas = (p, m = .4) => { const c = Math.cos(p.r), s = Math.sin(p.r), w = ANCHO[p.t] / 2 - m, f = FONDO[p.t] / 2 - m; return [[-w, -f], [w, -f], [w, f], [-w, f]].map(([u, v]) => [p.x + u * c - v * s, p.y + u * s + v * c]); };
const cruzan = (A, B) => { for (const [P, Q] of [[A, B], [B, A]]) for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], nx = b[1] - a[1], ny = a[0] - b[0], f = (l) => l.map((q) => q[0] * nx + q[1] * ny), x = f(P), y = f(Q); if (Math.max(...x) < Math.min(...y) || Math.max(...y) < Math.min(...x)) return false; } return true; };
export const pega = (p, q) => cruzan(esquinas(p), esquinas(q));
export function tocaCalle(p, c) { const dx = c.z[0] - c.a[0], dy = c.z[1] - c.a[1], l = Math.hypot(dx, dy), nx = -dy / l * MEDIO, ny = dx / l * MEDIO; return cruzan(esquinas(p), [[c.a[0] + nx, c.a[1] + ny], [c.a[0] - nx, c.a[1] - ny], [c.z[0] - nx, c.z[1] - ny], [c.z[0] + nx, c.z[1] + ny]]); }
export const dentro = (p, x, y) => { const c = Math.cos(p.r), s = Math.sin(p.r), dx = x - p.x, dy = y - p.y; return Math.abs(dx * c + dy * s) < ANCHO[p.t] / 2 && Math.abs(-dx * s + dy * c) < FONDO[p.t] / 2; };
