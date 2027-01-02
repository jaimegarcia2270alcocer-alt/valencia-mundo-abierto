// Sonido hecho al vuelo. El fondo depende de dónde se mira: entre casas, casi nada; junto a hornos, minas y muelles, lo suyo.
let c, sale, si = true, ruidoB; try { si = localStorage.getItem('bilbao-sonido') !== 'no'; } catch { /* sin memoria */ }
const CAPAS = { viento: ['lowpass', 380, .7], agua: ['bandpass', 520, .6], gente: ['bandpass', 640, .9], horno: ['lowpass', 95, 2.2], lluvia: ['highpass', 2600, .4] }, capa = {};
function ctx() {
  if (c || typeof AudioContext === 'undefined') { c?.resume(); return c; } c = new AudioContext(); sale = c.createGain(); sale.gain.value = .8; const freno = c.createDynamicsCompressor(); freno.threshold.value = -20; freno.ratio.value = 6; sale.connect(freno).connect(c.destination);
  ruidoB = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const a = ruidoB.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  Object.entries(CAPAS).forEach(([k, [t, hz, q]], i) => { const f = c.createBufferSource(), p = c.createBiquadFilter(), g = c.createGain(); f.buffer = ruidoB; f.loop = true; f.playbackRate.value = .8 + i * .11; p.type = t; p.frequency.value = hz; p.Q.value = q; g.gain.value = 0; f.connect(p).connect(g).connect(sale); f.start(0, i * .4); capa[k] = g.gain; }); return c;
}
const ruido = (d, f, q, v, t0 = 0) => { const n = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + t0; n.buffer = ruidoB; k.type = 'bandpass'; k.frequency.value = f; k.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); n.connect(k).connect(g).connect(sale); n.start(t, Math.random() * 2, d); };
const nota = (f, d, v, t0 = 0, tipo = 'sine', a = f) => { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0; o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(a, t + d); g.gain.setValueAtTime(.0008, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.04, d * .2)); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(sale); o.start(t); o.stop(t + d + .02); };
const SON = {
  tecla: () => ruido(.05, 2400, 2, .1), pico: () => { ruido(.08, 1500, 3, .16); ruido(.08, 1800, 3, .12, .16); }, sello: () => { ruido(.1, 300, 1, .3); nota(90, .14, .14); }, papel: () => { ruido(.2, 3200, .8, .08); ruido(.18, 2300, .8, .06, .12); },
  timbre: () => { nota(1180, .5, .05); nota(1770, .4, .025, .02); }, no: () => nota(190, .14, .04, 0, 'triangle', 140), bocina: () => { nota(172, 1.3, .035, 0, 'sawtooth', 168); nota(129, 1.3, .035, 0, 'sawtooth', 127); },
};
export function suena(k) { if (si && ctx()) (SON[k] ?? SON.tecla)(); }
export const activo = () => si;
export function alternar() { si = !si; try { localStorage.setItem('bilbao-sonido', si ? 'si' : 'no'); } catch { /* nada */ } if (c) sale.gain.setTargetAtTime(si ? .8 : 0, c.currentTime, .1); return si; }
const tope = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), VECINOS = ['casa', 'obrera', 'barracon', 'villa', 'ensanche', 'pisos', 'bloque', 'torre'], TIENDAS = ['taberna', 'mercado', 'teatro', 'estadio', 'estacion', 'alhondiga'];
/** Qué hay donde se mira, de 0 a 1. */
export function entorno(P, x, y, d) {
  const R = tope(d * .45, 80, 380), n = { casas: 0, tiendas: 0, humo: 0, obras: 0, ria: 0, mina: 0 }, w = (a, b) => tope(1 - Math.hypot(a - x, b - y) / R);
  for (const [i, q] of Object.entries(P.casas)) { const s = P.L.solares.get(+i), k = s && w(s.x, s.y); if (!k) continue; if (q.q > 0 || q.mq > 0) n.obras += k; if (VECINOS.includes(q.k)) n.casas += k; else if (TIENDAS.includes(q.k)) n.tiendas += k; else if (q.k === 'taller') n.humo += k * .5; }
  for (const h of P.L.hornos) if (P.hornos[h.id]?.n > 0) n.humo += w(h.x, h.y) * 1.5; for (const h of P.L.minas) if (P.minas[h.id]?.n > 0) n.mina += w(h.x, h.y); for (const h of P.L.muelles) n.ria = Math.max(n.ria, w(h.x, h.y)); if (P.L.T.altura(x, y) < 1.5) n.ria = 1;
  const hay = n.casas + n.tiendas + n.humo; return { casas: n.casas / Math.max(1, hay), tiendas: tope(n.tiendas / 3), humo: tope(n.humo), obras: tope(n.obras / 2), mina: tope(n.mina), ria: tope(n.ria), campo: tope(1 - hay / 6), cerca: 1 / (1 + (d / 520) ** 2) };
}
/** Cuánto se oye cada capa. En una calle de casas todo va muy bajo. */
export function mezcla(e, noche, corre, llueve = 0) {
  const v = corre ? 1 : .35, calma = 1 - .6 * e.casas * (1 - e.humo);
  return { viento: (.01 + .024 * e.campo) * (1 - .5 * e.cerca) * calma + .004, agua: .03 * e.ria * e.cerca * calma, gente: .022 * e.tiendas * (noche ? .4 : 1) * v * e.cerca, horno: .09 * e.humo * v * (.25 + .75 * e.cerca), lluvia: .011 * tope(llueve) * calma };
}
let prox = 4, mira = 0, donde = null;
export function ambiente(dt, P, corre, s) {
  if (!si || !c || c.state !== 'running') return; const noche = s.hora != null && (s.hora < 7 || s.hora > 21); if ((mira -= dt) <= 0) { mira = .7; donde = entorno(P, s.x, s.y, s.d); const m = mezcla(donde, noche, corre, s.llueve); for (const k in m) capa[k].setTargetAtTime(m[k], c.currentTime, .9); }
  if ((prox -= dt) > 0) return; prox = 3 + Math.random() * 6; const e = donde, a = Math.random(), k = .3 + .7 * e.cerca;
  if (corre && !noche && e.mina > .3 && a < .45) for (let i = 0; i < 4; i++) ruido(.05, 2100, 6, .05 * k * e.mina, i * .42); // picos
  else if (corre && !noche && e.obras > .2 && a < .35) for (let i = 0; i < 3; i++) ruido(.05, 1500, 3, .05 * k * e.obras, i * .34);
  else if (corre && e.ria > .4 && a < .55 && P.barcosIdos > 0) { if (a < .4) nota(168, 1.4, .012 * k, 0, 'sawtooth', 164); }
  else if (!noche && a > .5) { const alto = e.ria > .4 ? 1500 : 2500; for (let i = 0; i < 2 + a * 3; i++) nota(alto * (1 + a * .2), .09, .008 * k, i * .15, 'sine', alto * (e.ria > .4 ? .72 : 1.2)); } // gaviotas o pájaros
}
