// Todos los sonidos los fabrica el navegador: no hay ningún archivo de audio.
let ctx = null, salida = null, ruido = null, activo = true;
let nivel = 3; // de 0 a 5
try { activo = localStorage.getItem('esto-sonido') !== 'no'; nivel = Math.max(0, Math.min(5, +(localStorage.getItem('esto-volumen') ?? 3) || 0)); } catch { /* sin memoria */ }

const fuerza = () => (activo ? [0, 0.12, 0.28, 0.5, 0.8, 1.2][nivel] : 0);
function preparar() {
  if (ctx || !window.AudioContext) return;
  ctx = new AudioContext(); salida = ctx.createGain(); salida.gain.value = fuerza(); salida.connect(ctx.destination);
  ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = ruido.getChannelData(0); let v = 0;
  for (let i = 0; i < d.length; i++) { v = v * 0.96 + (Math.random() * 2 - 1) * 0.04; d[i] = v * 5; }
  const f = ctx.createBufferSource(), p = ctx.createBiquadFilter(), g = ctx.createGain(); // el viento de fondo
  f.buffer = ruido; f.loop = true; p.type = 'lowpass'; p.frequency.value = 420; g.gain.value = 0.05; f.connect(p).connect(g).connect(salida); f.start();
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
  calle: () => { golpe(0, 0.28, 0.9, 320); nota(130, 0, 0.18, 0.2, 'sine', 70); },
  zona: () => nota(420 + Math.random() * 120, 0, 0.05, 0.04, 'triangle'),
  obra: () => { golpe(0, 0.12, 0.8, 900); golpe(0.16, 0.12, 0.8, 1100); },
  derribar: () => { golpe(0, 0.7, 1.4, 180); nota(90, 0, 0.4, 0.2, 'sine', 40); },
  error: () => nota(190, 0, 0.16, 0.08, 'square', 140),
  logro: () => [523, 659, 784, 1047].forEach((h, i) => nota(h, i * 0.11, 0.5, 0.12, 'triangle')),
  campana: () => { for (const [h, v] of [[392, 0.16], [784, 0.07], [1181, 0.04]]) nota(h, 0, 2.4, v); },
  petardos: () => { for (let i = 0; i < 9; i++) golpe(i * 0.13 + Math.random() * 0.08, 0.14, 2.2, 500 + Math.random() * 900); },
};
export function suena(k) { if (!activo) return; preparar(); if (ctx) { ctx.resume(); SON[k](); } }

/** Ambiente: pájaros al principio; martillos y motores cuando hay obras y coches. */
let proximo = 4;
export function ambiente(dt, P, corre) {
  if (!ctx || !activo || (proximo -= dt) > 0) return;
  proximo = 2.5 + Math.random() * 5;
  const campo = Math.max(0.15, 1 - P.pob / 5000), a = Math.random();
  if (a < campo * 0.6) { const h = 2300 + Math.random() * 1200; for (let i = 0; i < 2 + Math.random() * 3; i++) nota(h, i * 0.13, 0.08, 0.018, 'sine', h * 1.25); }
  else if (corre && a < 0.75 && P.cuenta.obra) { for (let i = 0; i < 3; i++) golpe(i * 0.34, 0.06, 0.25, 1500); }
  else if (corre && P.trafico.coches > 60) nota(70 + Math.random() * 30, 0, 1.4, 0.05, 'sawtooth', 58);
}
export const suenaAlgo = () => activo;
export function alternar() { activo = !activo; if (activo && !nivel) nivel = 3; try { localStorage.setItem('esto-sonido', activo ? 'si' : 'no'); } catch { /* sin memoria */ } preparar(); if (salida) salida.gain.value = fuerza(); }
export const volumen = () => (activo ? nivel : 0);
export function subir(d) { nivel = Math.max(0, Math.min(5, volumen() + d)); activo = nivel > 0; try { localStorage.setItem('esto-volumen', nivel); localStorage.setItem('esto-sonido', activo ? 'si' : 'no'); } catch { /* sin memoria */ } preparar(); if (salida) salida.gain.value = fuerza(); suena('campana'); }
