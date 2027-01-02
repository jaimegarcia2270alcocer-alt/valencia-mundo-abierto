// Todos los sonidos los fabrica el navegador: no hay ningún archivo de audio.
let ctx = null, salida = null, ruido = null, activo = true;
let nivel = 3; // de 0 a 5
try { activo = localStorage.getItem('esto-sonido') !== 'no'; nivel = Math.max(0, Math.min(5, +(localStorage.getItem('esto-volumen') ?? 3) || 0)); } catch { /* sin memoria */ }

const fuerza = () => (activo ? [0, 0.12, 0.28, 0.5, 0.8, 1.2][nivel] : 0);
const CAPAS = { // sonido de fondo: siempre están todas y lo que cambia es cuánto se oye cada una
  viento: ['lowpass', 380, 0.7], ciudad: ['lowpass', 210, 0.6], gente: ['bandpass', 620, 0.9], fabrica: ['lowpass', 95, 2.2],
}, capa = {};
function preparar() {
  if (ctx || !window.AudioContext) return;
  ctx = new AudioContext(); salida = ctx.createGain(); salida.gain.value = fuerza();
  const freno = ctx.createDynamicsCompressor(); freno.threshold.value = -20; freno.ratio.value = 6; salida.connect(freno).connect(ctx.destination); // nada pega un golpe al oído
  ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = ruido.getChannelData(0); let v = 0;
  for (let i = 0; i < d.length; i++) { v = v * 0.96 + (Math.random() * 2 - 1) * 0.04; d[i] = v * 5; }
  Object.entries(CAPAS).forEach(([k, [tipo, hz, q]], i) => {
    const f = ctx.createBufferSource(), p = ctx.createBiquadFilter(), g = ctx.createGain(); f.buffer = ruido; f.loop = true; f.playbackRate.value = 0.8 + i * 0.13;
    p.type = tipo; p.frequency.value = hz; p.Q.value = q; g.gain.value = 0; f.connect(p).connect(g).connect(salida); f.start(0, i * 0.4); capa[k] = g.gain;
  });
}

function nota(hz, cuando, dura, fuerza, tipo = 'sine', hasta = hz) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + cuando;
  o.type = tipo; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(hasta, t + dura);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(fuerza, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  o.connect(g).connect(salida); o.start(t); o.stop(t + dura + 0.02);
}
function golpe(cuando, dura, fuerza, hz) {
  const f = ctx.createBufferSource(), p = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + cuando;
  f.buffer = ruido; p.type = 'bandpass'; p.frequency.value = hz; g.gain.setValueAtTime(fuerza, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  f.connect(p).connect(g).connect(salida); f.start(t, Math.random()); f.stop(t + dura);
}

const SON = {
  toque: () => nota(620, 0, 0.06, 0.05, 'triangle'),
  calle: () => { golpe(0, 0.24, 0.45, 320); nota(130, 0, 0.16, 0.1, 'sine', 70); },
  zona: () => nota(420 + Math.random() * 120, 0, 0.05, 0.04, 'triangle'),
  obra: () => { golpe(0, 0.1, 0.4, 900); golpe(0.16, 0.1, 0.4, 1100); },
  derribar: () => { golpe(0, 0.6, 0.7, 180); nota(90, 0, 0.35, 0.1, 'sine', 40); },
  error: () => nota(190, 0, 0.14, 0.04, 'triangle', 140),
  logro: () => [523, 659, 784, 1047].forEach((h, i) => nota(h, i * 0.11, 0.5, 0.12, 'triangle')),
  campana: () => { for (const [h, v] of [[392, 0.16], [784, 0.07], [1181, 0.04]]) nota(h, 0, 2.4, v); },
  petardos: () => { for (let i = 0; i < 9; i++) golpe(i * 0.13 + Math.random() * 0.08, 0.14, 1.1, 500 + Math.random() * 900); },
};
export function suena(k) { if (!activo) return; preparar(); if (ctx) { ctx.resume(); SON[k](); } }

/** Sirena lejana: campana en los sesenta y dos tonos después. v: de 0 a 1 según lo cerca que pasa. */
export function sirena(k, v, anyo) {
  if (!activo || !ctx) return; const f = 0.022 * v * v;
  if (k === 'fuego' && anyo < 1975) { for (let i = 0; i < 4; i++) nota(1180, i * 0.27, 0.22, f * 1.3, 'triangle'); return; }
  const [a, b] = { fuego: [392, 523], salud: [587, 494], robo: [659, 880] }[k]; nota(a, 0, 0.5, f, 'triangle'); nota(b, 0.55, 0.5, f, 'triangle');
}

const tope = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Qué hay donde se mira, de 0 a 1. Desde arriba manda el conjunto; a ras de calle, lo que está al lado. */
export function entorno(P, x, y, d) {
  const R = tope(d * 0.45, 90, 420), n = { casas: 0, tiendas: 0, fabricas: 0, obras: 0, huerta: 0 }; let ruido = 0, coches = 0;
  for (const p of P.red.parcelas.values()) {
    const l = Math.hypot(p.x - x, p.y - y); if (l > R) continue; const w = 1 - l / R;
    if (p.obra) n.obras += w; if (!p.n) continue; if (p.z === 1) { n.casas += w; ruido += (p.ruido ?? 0) * w; } else if (p.z === 2) n.tiendas += w; else if (p.z === 3) n.fabricas += w; else if (p.z === 4) n.huerta += w;
  }
  for (const t of P.red.tramos.values()) { if (!t.tipo) continue; const a = P.red.nodos.get(t.a), l = Math.hypot(a.x - x, a.y - y); if (l < R) coches = Math.max(coches, (t.flujo[0] + t.flujo[1] + t.flujo[2] * 2) * (1 - l / R)); }
  const hay = n.casas + n.tiendas + n.fabricas, k = Math.max(1, hay), cerca = 1 / (1 + (d / 520) ** 2);
  return { casas: n.casas / k, tiendas: n.tiendas / k, fabricas: n.fabricas / k, obras: tope(n.obras / 2), campo: tope(1 - hay / 6), coches: tope(coches / 900), ruido: n.casas ? tope(ruido / n.casas / 20) : 0, cerca };
}

/** Cuánto suena cada capa. En una calle de casas todo va bajito; solo sube con el tráfico de verdad o las fábricas. */
export function mezcla(e, noche, corre) {
  const v = corre ? 1 : 0.35, calma = 1 - 0.55 * e.casas * (1 - e.ruido), dia = noche ? 0.4 : 1;
  return {
    viento: (0.012 + 0.03 * e.campo) * (0.5 + 0.5 * (1 - e.cerca)) + 0.006,
    ciudad: 0.055 * e.coches * (1 - 0.7 * e.campo) * calma * dia * v * (0.35 + 0.65 * e.cerca),
    gente: 0.028 * tope(e.tiendas * 2.2) * dia * v * e.cerca,
    fabrica: 0.1 * tope(e.fabricas * 1.4) * (noche ? 0.45 : 1) * v * (0.25 + 0.75 * e.cerca),
  };
}

let proximo = 4, mira = 0, donde = null;
/** Ambiente según dónde se mira: pájaros y grillos en la huerta, voces entre tiendas, máquinas junto a las fábricas. */
export function ambiente(dt, P, corre, sitio) {
  if (!ctx || !activo) return;
  const noche = sitio.hora !== null && (sitio.hora < 7 || sitio.hora > 21);
  if ((mira -= dt) <= 0) { mira = 0.6; donde = entorno(P, sitio.x, sitio.y, sitio.d); const m = mezcla(donde, noche, corre); for (const k in m) capa[k].setTargetAtTime(m[k], ctx.currentTime, 0.9); }
  if ((proximo -= dt) > 0) return;
  proximo = 2.5 + Math.random() * 5; const e = donde, a = Math.random(), k = 0.3 + 0.7 * e.cerca;
  if (corre && e.obras > 0.2 && a < 0.3 && !noche) for (let i = 0; i < 3; i++) golpe(i * 0.34, 0.05, 0.1 * k * e.obras, 1500);
  else if (corre && e.fabricas > 0.35 && a < 0.6 && e.cerca > 0.4) { golpe(0, 0.16, 0.12 * k, 260); golpe(0.5, 0.16, 0.09 * k, 240); }
  else if (noche) { if (a < 0.25 + e.campo * 0.7) for (let i = 0; i < 5; i++) nota(4100, i * 0.09, 0.05, 0.004 * k, 'sine', 4000); }
  else if (a < 0.35 + 0.5 * e.campo - 0.4 * e.fabricas) { const h = 2300 + Math.random() * 1200; for (let i = 0; i < 2 + Math.random() * 3; i++) nota(h, i * 0.13, 0.08, 0.011 * k, 'sine', h * 1.25); }
}
export const suenaAlgo = () => activo;
export function alternar() { activo = !activo; if (activo && !nivel) nivel = 3; try { localStorage.setItem('esto-sonido', activo ? 'si' : 'no'); } catch { /* sin memoria */ } preparar(); if (salida) salida.gain.value = fuerza(); }
export const volumen = () => (activo ? nivel : 0);
export function subir(d) { nivel = Math.max(0, Math.min(5, volumen() + d)); activo = nivel > 0; try { localStorage.setItem('esto-volumen', nivel); localStorage.setItem('esto-sonido', activo ? 'si' : 'no'); } catch { /* sin memoria */ } preparar(); if (salida) salida.gain.value = fuerza(); suena('campana'); }
