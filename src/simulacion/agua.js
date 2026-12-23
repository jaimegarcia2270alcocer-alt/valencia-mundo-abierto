// El agua cuando se sale: un mapa de casillas de 40 m por el que baja el Turia según la altura del terreno, los cauces y los diques.
// Solo se calcula mientras dura la riada. Es la cuenta de «aguas someras» sin la parte cara: cada casilla da agua a la vecina más baja, con rozamiento.
import { ser } from './mejoras.js';
export const L = 40, G = 9.81, PASO_AGUA = 3, DURA = 3800; // metros por casilla, gravedad, segundos por paso y pasos que dura
export const HONDO_CAUCE = 6, TIERRA = 8;
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
// raíces ya hechas, de centímetro en centímetro: sacarlas en cada casilla era lo más caro
const RAIZ = new Float32Array(2600), VEL = new Float32Array(2600); for (let i = 0; i < 2600; i++) { RAIZ[i] = 1 / Math.max(1e-4, (i / 100) ** (7 / 3)); VEL[i] = (i / 100) * Math.sqrt((G * i) / 100); }
/** El camino viejo del agua: una vaguada que sale de la curva del río y cruza hacia el sureste. Nadie se acuerda de ella hasta que llueve. */
const VAGUADA = [[-3900, 480], [-3100, 130], [-2350, -330], [-1500, -640], [-500, -1050], [700, -1900], [2600, -2500]];
/** Alturas que se pueden dejar en el suelo, en metros. El precio es por casilla y metro. */
export const OBRAS_TIERRA = { dique2: [2, 'Dique bajo', 'dos metros de tierra'], dique4: [4, 'Dique alto', 'cuatro metros'], dique6: [6, 'Dique grande', 'seis metros: para lo gordo'], canal: [-3, 'Canal', 'tres metros de hondo: lleva el agua'], balsa: [-5, 'Balsa', 'cinco metros de hondo: la guarda'], allanar: [0, 'Allanar', 'deja el suelo como estaba'] };
export const PRECIO_SUBIR = 16, PRECIO_BAJAR = 11, PRECIO_PUERTA = 45;

/** El relieve que no se ve: la llanura baja hacia el mar y un poco hacia la Albufera. */
export class Relieve {
  constructor(red) {
    const [x0, y0, x1, y1] = red.mapa.limite; this.red = red; this.x0 = x0; this.y0 = y0; this.w = Math.ceil((x1 - x0) / L); this.h = Math.ceil((y1 - y0) / L);
    const n = this.w * this.h, a = 10; this.llano = new Float32Array(n); this.tipo = new Uint8Array(n); // 1 mar, 2 cauce viejo, 3 cauce nuevo
    const mapa = red.mapa, dentro = (pols, x, y) => pols.some(([p]) => { let d = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > y !== p[j + 1] > y && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) d = !d; return d; });
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) {
      const k = j * this.w + i, [x, y] = this.centro(k), b = red.base[(j * a + 5) * red.ancho + Math.min(red.ancho - 1, i * a + 5)];
      this.llano[k] = Math.max(0.4, 1 + (3300 - x) * 0.0019 + (y + 1500) * 0.0005 + 0.45 * Math.sin(x / 310 + 1) * Math.sin(y / 270) - 1.7 * Math.exp(-((this.vaguada(x, y) / 260) ** 2)));
      this.tipo[k] = b === 5 ? 2 : b === 1 ? (dentro(mapa.nuevo, x, y) ? 3 : 1) : 0;
    }
  }

  vaguada(x, y) { let m = Infinity; for (let i = 1; i < VAGUADA.length; i++) { const [a, b] = VAGUADA[i - 1], [c, d] = VAGUADA[i], dx = c - a, dy = d - b, u = limitar(((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy), 0, 1); m = Math.min(m, Math.hypot(a + dx * u - x, b + dy * u - y)); } return m; }
  centro(k) { return [this.x0 + ((k % this.w) + 0.5) * L, this.y0 + (Math.floor(k / this.w) + 0.5) * L]; }
  casilla(x, y) { const i = Math.floor((x - this.x0) / L), j = Math.floor((y - this.y0) / L); return i < 0 || j < 0 || i >= this.w || j >= this.h ? -1 : j * this.w + i; }
}

export const relieve = (P) => (P.red.relieve ??= new Relieve(P.red));

/** Cuánta agua trae la próxima riada: cada una, mayor que la anterior. En la historia real, la de 1957 llevó unos 3.700 m³ por segundo. */
export const caudal = (n) => Math.round((1700 * 1.2 ** Math.min(n, 9)) / 50) * 50;

/** Prepara una riada: el suelo tal como está hoy y por dónde entra el agua. */
export function crecida(P, Q = caudal(P.rio.n), op = {}) {
  const R = relieve(P), n = R.w * R.h, z = new Float32Array(n), m = new Float32Array(n), plan = P.hechos.includes('plansur'), entra = [], barranco = [];
  let ini = Infinity;
  for (let k = 0; k < n; k++) {
    const t = R.tipo[k]; z[k] = R.llano[k] - (t === 2 ? HONDO_CAUCE : t === 3 && plan ? 8.4 : 0) + (P.tierra[k] ?? 0); m[k] = t === 2 ? 0.033 : t === 3 && plan ? 0.017 : 0.09;
    if (t === (plan ? 3 : 2)) ini = Math.min(ini, k % R.w);
    if (t === 1) z[k] = -3;
  }
  for (let k = 0; k < n; k++) if (R.tipo[k] === (plan ? 3 : 2) && k % R.w && k % R.w <= ini + 1) entra.push(k);
  const [bx, by] = [-6440, -2300]; for (let j = -2; j <= 2; j++) barranco.push(R.casilla(bx, by + j * L)); // un barranco que casi siempre está seco
  if (op.sacos) for (let k = R.w; k < n - R.w; k++) if (!R.tipo[k] && [k - 1, k + 1, k - R.w, k + R.w].some((q) => R.tipo[q] === 2 || R.tipo[q] === 3)) z[k] += 0.7;
  const tanques = []; for (const p of P.red.parcelas.values()) { const g = p.sv && p.n && !p.dano ? GUARDA[p.sv] * (1 + (ser(p).guarda ?? 0)) : 0; if (g) tanques.push({ k: R.casilla(p.x, p.y), queda: g }); }
  return { R, Q, seco: P.rio.n >= 3 || op.dana ? Q * 0.2 : 0, plan, z, m, h: new Float32Array(n), qx: new Float32Array(n), qy: new Float32Array(n), max: new Float32Array(n), entra, barranco, tanques, aviso: !!op.aviso, paso: 0, lo: new Int16Array(R.h).fill(R.w), hi: new Int16Array(R.h).fill(-1) };
}
/** Metros cúbicos que se traga cada obra. */
export const GUARDA = { tanque: 150000, inundable: 60000 };

/** Agua que baja en cada momento: sube deprisa y se va despacio. */
export const ahora = (c, paso = c.paso) => { const u = paso / DURA; return u < 0.3 ? Math.sin((u / 0.3) * 1.5708) ** 2 : u < 0.45 ? 1 : u < 0.8 ? Math.cos(((u - 0.45) / 0.35) * 1.5708) ** 2 : 0; };

/** Avanza la riada unos pasos. */
export function correr(c, pasos) {
  const { R, z, h, qx, qy, m, max, lo, hi } = c, { w, h: H, tipo } = R, dt = PASO_AGUA, A = L * L;
  const mete = (l, q) => { const v = (q * dt) / A / l.length; for (const k of l) { if (k < 0) continue; h[k] += v; const j = Math.floor(k / w), i = k % w; if (i < lo[j]) lo[j] = i; if (i > hi[j]) hi[j] = i; } };
  for (let s = 0; s < pasos && c.paso < DURA; s++, c.paso++) {
    const f = ahora(c); mete(c.entra, c.Q * f); if (c.seco) mete(c.barranco, c.seco * f);
    for (const t of c.tanques) if (t.queda > 0) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const k = t.k + j * w + i; if (h[k] > 0.06 && !tipo[k]) { const d = Math.min(h[k] - 0.05, 0.02); h[k] -= d; t.queda -= d * A; } }
    // caudal entre cada casilla y la de su derecha y la de arriba
    for (let j = 1; j < H - 1; j++) {
      const a = Math.max(1, Math.min(lo[j], lo[j - 1], lo[j + 1]) - 1), b = Math.min(w - 2, Math.max(hi[j], hi[j - 1], hi[j + 1]) + 1);
      for (let i = a; i <= b; i++) {
        const k = j * w + i, hk = h[k], ek = z[k] + hk;
        for (let lado = 0; lado < 2; lado++) {
          const q = lado ? k + w : k + 1, F = lado ? qy : qx, hq = h[q]; if (hk < 0.01 && hq < 0.01) { F[k] = 0; continue; }
          const eq = z[q] + hq, hf = Math.max(ek, eq) - Math.max(z[k], z[q]); if (hf < 0.01) { F[k] = 0; continue; }
          const t = hf < 25.9 ? (hf * 100) | 0 : 2590, n = (m[k] + m[q]) * 0.5, v = F[k], nuevo = (v + (G * hf * dt * (ek - eq)) / L) / (1 + G * dt * n * n * (v < 0 ? -v : v) * RAIZ[t]);
          const tope = nuevo > 0 ? hk : hq, M = Math.min((tope * L) / (4 * dt), VEL[t] + 0.01); F[k] = nuevo > M ? M : nuevo < -M ? -M : nuevo;
        }
      }
    }
    for (let j = 1; j < H - 1; j++) {
      const a = Math.max(1, Math.min(lo[j], lo[j - 1], lo[j + 1]) - 1), b = Math.min(w - 2, Math.max(hi[j], hi[j - 1], hi[j + 1]) + 1); let nl = w, nh = -1;
      for (let i = a; i <= b; i++) {
        const k = j * w + i, v = h[k] + ((qx[k - 1] - qx[k] + qy[k - w] - qy[k]) * dt) / L;
        if (v > 0.004) { if (tipo[k] === 1 || i < 2 && !c.entra.includes(k) && !c.barranco.includes(k) || i > w - 4 || j < 3 || j > H - 4) h[k] = 0.003; else { h[k] = v; if (v > max[k]) max[k] = v; } nl = Math.min(nl, i); nh = i; } else h[k] = Math.max(0, v);
      }
      c.nl ??= new Int16Array(H); c.nh ??= new Int16Array(H); c.nl[j] = nl; c.nh[j] = nh;
    }
    for (let j = 1; j < H - 1; j++) { lo[j] = c.nl[j]; hi[j] = c.nh[j]; }
  }
  return c.paso >= DURA;
}

/** Qué ha mojado el agua: edificios, vecinos y campos, por profundidad. */
export function recuento(P, c) {
  const r = { Q: c.Q, casas: 0, negocios: 0, campos: 0, gente: 0, total: 0, valor: 0, mojado: 0, hondo: 0 };
  for (const p of P.red.parcelas.values()) {
    if (!p.n) continue; const d = c.max[c.R.casilla(p.x, p.y)] ?? 0, campo = p.z === 4, v = campo ? 0.05 : p.n; if (campo && !P.red.esMio(p.x, p.y)) continue;
    r.valor += v; if (d < 0.35) continue; r.mojado += v * Math.min(1, 0.45 + d * 0.4); r.hondo = Math.max(r.hondo, d);
    if (campo) r.campos++; else if (p.z === 1) { r.casas++; r.gente += Math.round(p.o); } else r.negocios++;
  }
  r.libre = Math.round(100 * (1 - r.mojado / Math.max(1, r.valor))); return r;
}
