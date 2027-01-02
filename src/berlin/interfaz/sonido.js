// Sonidos hechos al vuelo: teclas, sello, papel, teléfono, y de fondo viento y, en el bloqueo, motores.
let c, si = true, fondo; try { si = localStorage.getItem('berlin-sonido') !== 'no'; } catch { /* sin memoria */ }
const ctx = () => { if (!c && typeof AudioContext !== 'undefined') c = new AudioContext(); c?.resume(); return c; };
const ruido = (d, f, q, v, t0 = 0) => { const n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; n.buffer = b; const k = c.createBiquadFilter(); k.type = 'bandpass'; k.frequency.value = f; k.Q.value = q; const g = c.createGain(), t = c.currentTime + t0; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); n.connect(k).connect(g).connect(c.destination); n.start(t); };
const nota = (f, d, v, t0 = 0, tipo = 'sine') => { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0; o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d); };
const SON = { tecla: () => ruido(0.05, 2400, 2, 0.12), pico: () => { ruido(0.09, 1700, 4, 0.2); nota(620, 0.07, 0.05, 0, 'triangle'); }, sello: () => { ruido(0.12, 300, 1, 0.5); nota(90, 0.16, 0.3); }, papel: () => { ruido(0.22, 3200, 0.8, 0.1); ruido(0.2, 2300, 0.8, 0.09, 0.14); }, timbre: () => { for (let i = 0; i < 8; i++) nota(i % 2 ? 1180 : 1480, 0.07, 0.05, i * 0.055, 'triangle'); }, no: () => nota(150, 0.16, 0.12, 0, 'square'), bien: () => { nota(392, 0.2, 0.08); nota(523, 0.3, 0.08, 0.12); } };
export function suena(k) { if (!si || !ctx()) return; SON[k]?.(); }
export const activo = () => si;
export function alternar() { si = !si; try { localStorage.setItem('berlin-sonido', si ? 'si' : 'no'); } catch { /* nada */ } if (!si && fondo) fondo.g.gain.value = 0; return si; }
/** Cuánto suena cada cosa según lo que se mira. Entre casas, casi silencio; las fábricas y las tiendas se oyen al acercarse. */
export function mezcla(z, corre) {
  const v = corre ? 1 : 0.4, dia = z.noche ? 0.4 : 1;
  return { viento: 0.008 + 0.02 * z.campo * (1 - 0.5 * z.cerca), gente: 0.022 * Math.min(1, z.tiendas * 2.2) * dia * v * z.cerca, fabrica: 0.05 * Math.min(1, z.fabricas * 1.4) * (z.noche ? 0.5 : 1) * v * (0.25 + 0.75 * z.cerca) };
}
const QUIETO = { casas: 0, tiendas: 0, fabricas: 0, obras: 0, campo: 1, cerca: 0.5, noche: false }, CAPAS = { viento: ['lowpass', 380], gente: ['bandpass', 620], fabrica: ['lowpass', 105] };
let falta = 0, golpes = 3;
/** Fondo: viento, voces y máquinas según la zona, y hélices mientras dura el puente aéreo. zona es una función que dice qué hay donde se mira; sin ella, solo viento. */
export function ambiente(P, corre, zona, dt = 0.016) {
  if (!si || !c || c.state !== 'running') return;
  if (!fondo) {
    const b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), a = b.getChannelData(0); let l = 0; for (let i = 0; i < a.length; i++) { l = l * 0.985 + (Math.random() * 2 - 1) * 0.015; a[i] = l * 6; }
    const g = c.createGain(), capa = {}; g.connect(c.destination); for (const [k, [t, f]] of Object.entries(CAPAS)) { const n = c.createBufferSource(), q = c.createBiquadFilter(), v = c.createGain(); n.buffer = b; n.loop = true; q.type = t; q.frequency.value = f; v.gain.value = 0; n.connect(q).connect(v).connect(g); n.start(0, k.length * 0.3); capa[k] = v.gain; }
    const o = c.createOscillator(), h = c.createGain(), k = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 74; h.gain.value = 0; k.frequency.value = 260; o.connect(k).connect(h).connect(g); o.start(); fondo = { g, capa, h };
  }
  fondo.g.gain.value = 1; if ((falta -= dt) <= 0) { falta = 0.6; fondo.z = zona?.() ?? QUIETO; const m = mezcla(fondo.z, corre); for (const k in m) fondo.capa[k].setTargetAtTime(m[k] * 1.6, c.currentTime, 0.9); fondo.h.gain.setTargetAtTime(P?.bloqueo ? 0.008 + 0.006 * Math.sin(performance.now() / 2600) : 0, c.currentTime, 0.5); }
  if ((golpes -= dt) > 0) return; golpes = 2.5 + Math.random() * 5; const z = fondo.z, k = 0.3 + 0.7 * z.cerca, q = Math.random(); if (corre && !z.noche && z.obras > 0.2 && q < 0.4) for (let i = 0; i < 3; i++) ruido(0.05, 1500, 3, 0.05 * k * z.obras, i * 0.34); else if (corre && z.fabricas > 0.35 && q < 0.7) ruido(0.16, 260, 1, 0.06 * k); else if (!z.noche && q < 0.3 + 0.4 * z.campo) for (let i = 0; i < 3; i++) nota(2500 + q * 900, 0.08, 0.006 * k, i * 0.13);
}
/** La sirena que se oye desde donde se mira: campana hasta los sesenta, dos notas después. */
export function sirena(k, v, anyo) { if (!si || !c) return; const f = 0.05 * v * v; if (f < 0.0012) return; if (k === 'fuego' && anyo < 1960) { for (let i = 0; i < 4; i++) nota(1180, 0.22, f, i * 0.27, 'triangle'); return; } const [a, b] = { fuego: [440, 587], salud: [494, 659], robo: [440, 587] }[k]; nota(a, 0.5, f, 0, 'triangle'); nota(b, 0.5, f, 0.55, 'triangle'); }
