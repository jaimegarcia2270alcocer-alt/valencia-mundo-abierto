// Pozos, fábricas de luz, depósitos y centrales. Se dibujan con las mismas herramientas que el resto de edificios.
import { REVOCOS } from './colores.js';

/** Cilindro de n lados. r1 es el radio de arriba. */
export function tubo(o, u, v, r, h0, h1, color, r1 = r, n = 12, tapa = color) {
  const s = o.por('liso'), q = (k, t, h) => [...o.en(u + k * Math.cos(t), v + k * Math.sin(t)), h];
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((j) => (j / n) * 6.2832), m = (a + b) / 2;
    s.tinte(color).cuadro(q(r, a, h0), q(r, b, h0), q(r1, b, h1), q(r1, a, h1), o.n(Math.cos(m), Math.sin(m)));
    if (tapa && r1 > 0.1) { s.tinte(tapa); for (const p of [q(r1, a, h1), q(r1, b, h1), q(0, 0, h1)]) s.vertice(...p, [0, 0, 1]); }
  }
}

function poste(o, u, v, h) { // poste de la luz con sus aisladores
  const s = o.por('liso').tinte('#6b5236');
  s.barra([...o.en(u, v), 0], [...o.en(u, v), h], 0.4); s.barra([...o.en(u - 1.6, v), h - 0.8], [...o.en(u + 1.6, v), h - 0.8], 0.25);
  s.tinte('#e9f0f0'); for (const d of [-1.4, 0, 1.4]) s.barra([...o.en(u + d, v), h - 0.7], [...o.en(u + d, v), h - 0.1], 0.3);
}

export function torreta(o, u, v, h) { // torre de alta tensión
  const s = o.por('liso').tinte('#8b9499');
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s.barra([...o.en(u + a * 1.8, v + b * 1.8), 0], [...o.en(u + a * 0.3, v + b * 0.3), h], 0.3);
  for (const k of [0.72, 0.86, 0.98]) s.barra([...o.en(u - 4 * k, v), h * k], [...o.en(u + 4 * k, v), h * k], 0.3);
}

export const valla = (o, h = 2) => { for (const [a, b, c, d] of [[-12.6, -12.6, 12.6, -12.4], [-12.6, 12.4, 12.6, 12.6], [-12.6, -12.4, -12.4, 12.4], [12.4, -12.4, 12.6, 12.4]]) o.caja(a, b, c, d, 0, h, '#d9d4c4', 'liso', '#d9d4c4'); };

export const PLANTAS = {
  pozo(o, p, sitios) {
    o.suelo(-11, -12, 11, 11, 0.14, '#d3be92'); tubo(o, -4, -4, 2.3, 0, 1.2, '#cf9568', 2.3, 14, '#3c7f9d'); tubo(o, -4, -4, 2.6, 1.1, 1.35, '#f7f1e3', 2.6, 14, null);
    const s = o.por('liso').tinte('#6b5236'); for (const u of [-6.4, -1.6]) s.barra([...o.en(u, -4), 0], [...o.en(u, -4), 4], 0.35); s.barra([...o.en(-6.4, -4), 4], [...o.en(-1.6, -4), 4], 0.35); s.tinte('#2b2f31').barra([...o.en(-4, -4), 2.4], [...o.en(-4, -4), 4], 0.08); s.tinte('#3f6b86').barra([...o.en(-4, -4), 1.6], [...o.en(-4, -4), 2.5], 0.9);
    o.caja(2, -3, 8, 4, 0, 3.4, '#f7f1e3', 'liso', null); o.tejado(2, -3, 8, 4, 3.4, 1.7, '#c5764e'); o.caja(4.2, -3.1, 5.8, -3, 0, 2.3, '#1b3f8b');
    tubo(o, 5, 8, 2, 0, 3.6, '#9db4bd'); sitios.push({ k: 'arbol', u: -7, v: 7, e: 6.5 });
  },
  deposito(o, p, sitios) {
    o.suelo(-12, -12, 12, 12, 0.14, '#c9bf9d'); const s = o.por('liso').tinte('#ded6c2');
    for (let i = 0; i < 8; i++) { const a = i * 0.7854; s.barra([...o.en(5 * Math.cos(a), 5 * Math.sin(a)), 0], [...o.en(4.6 * Math.cos(a), 4.6 * Math.sin(a)), 18], 0.8); }
    for (const h of [6, 12]) tubo(o, 0, 0, 5, h, h + 0.5, '#cfc6ae', 5, 16, null);
    tubo(o, 0, 0, 1, 0, 18, '#e9e2cf', 1, 8); tubo(o, 0, 0, 5, 17, 19, '#ded6c2', 7, 18); tubo(o, 0, 0, 7, 19, 25, '#f7f1e3', 7, 18, '#c5764e'); tubo(o, 0, 0, 7.1, 20.6, 22.2, '#1b3f8b', 7.1, 18, null); tubo(o, 0, 0, 7.2, 25, 28.4, '#c5764e', 0.2, 18);
    for (const u of [-9, 9]) sitios.push({ k: 'pino', u, v: 8, e: 6 });
  },
  bombeo(o) {
    o.suelo(-13, -13, 13, 13, 0.14, '#c3bba6'); valla(o);
    o.caja(-11, -11, 11, -2, 0, 8, '#cf9568', 'ladrillo', null); o.tejado(-11, -11, 11, -2, 8, 3, '#c5764e'); o.caja(-11.2, -11.2, 11.2, -10.9, 7.2, 8.2, '#1b3f8b');
    for (const u of [-6.5, 0.5, 7.5]) { tubo(o, u, 5.5, 3.1, 0, 2.2, '#dfe5e4', 3.1, 16, '#3c8fb5'); }
    o.por('liso').tinte('#2d86c4').barra([...o.en(-10, 10.6), 0.8], [...o.en(11, 10.6), 0.8], 1.1);
  },
  caseta(o, p, sitios) { // fábrica de luz: nave de calderas, chimenea y carbonera. La puerta mira a la calle
    const muro = ['#b9754f', '#c08a5e', '#a9694a'][p.s % 3], l = o.por.bind(o, 'liso');
    o.suelo(-11.5, -12, 11.5, 11.5, 0.14, '#b9ad92'); o.caja(-8.5, -8, 3, 1, 0, 6, muro, 'ladrillo', null); o.tejado(-8.5, -8, 3, 1, 6, 2.4, '#a55a38'); o.caja(-8.7, -8.2, 3.2, 1.2, 0, 0.9, '#8d8573', 'liso', '#8d8573');
    o.caja(-4, -8.3, -1.4, -8, 0, 3.4, '#33424a'); for (const u of [-7.6, -0.4]) { o.caja(u, -8.12, u + 2, -8, 2, 4.4, '#e9dfc6'); o.caja(u + 0.2, -8.2, u + 1.8, -8.1, 2.2, 4.2, '#3f5661'); } o.caja(-4.9, -8.2, -0.5, -8, 4.7, 5.6, '#1b3f8b');
    o.caja(-5.6, 1, 1.4, 4.6, 0, 3.4, muro, 'ladrillo', '#8f8778'); tubo(o, 6, -2.5, 1.9, 0, 2.2, '#8d8573', 1.9, 10); tubo(o, 6, -2.5, 1.35, 2.2, 20, '#b06a48', 0.85, 12, '#2b2624'); tubo(o, 6, -2.5, 1.12, 18.4, 19.4, '#e9dfc6', 1.05, 12, null);
    l().tinte('#6f6a60').barra([...o.en(1.6, -2.5), 1.9], [...o.en(5, -2.5), 1.9], 1.1); // la caldera tira por aquí hacia la chimenea
    for (const [a, b, c, d] of [[-9, 10.4, 5, 10.9], [-9.4, 6, -9, 10.9], [5, 6, 5.4, 10.9]]) o.caja(a, b, c, d, 0, 1.5, '#8d8573', 'liso', '#a39a86');
    for (const [u, v, r, h] of [[-5.6, 8.1, 2.3, 1.7], [-1.8, 8.4, 2, 1.3], [1.9, 8, 2.4, 1.9]]) tubo(o, u, v, r, 0.12, h, '#45413b', 0.3, 9, '#514c45');
    poste(o, 9.8, -9.4, 8.6); const s = l().tinte('#2b2f31'); for (const d of [-1.4, 0, 1.4]) s.barra([...o.en(9.8 + d, -9.4), 8.4], [...o.en(3.1, -6.6 + d * 0.6), 5.2], 0.1); // entran por la pared, por delante de la chimenea
    sitios.push({ k: 'arbol', u: 9, v: 8, e: 4.5 });
  },
  subestacion(o) {
    o.suelo(-13, -13, 13, 13, 0.14, '#b7b3a8'); valla(o); o.caja(-11, -11, -3, -5, 0, 4.6, '#efe2c4', 'liso', '#b98a68');
    for (const u of [-7, 0, 7]) { o.caja(u - 1.8, 0, u + 1.8, 5, 0, 3, '#6f8f8a'); for (const d of [-1, 0, 1]) tubo(o, u + d, 2.5, 0.35, 3, 4.6, '#a8643c', 0.2, 6); }
    torreta(o, 7, -6, 20); torreta(o, -7, 9, 16);
  },
  termica(o) {
    o.suelo(-13, -13, 13, 13, 0.14, '#a39e92'); o.caja(-12, -12, 5, 5, 0, 20, '#c98b63', 'ladrillo', '#8f8778'); o.caja(-12, 5, 5, 11, 0, 11, '#b97750', 'ladrillo', '#8f8778'); o.caja(-12.2, -12.2, 5.2, -11.9, 18.6, 20.6, '#efe2c4');
    for (const v of [-6, 4]) { tubo(o, 9.4, v, 2.3, 0, 34, '#d5cdbd', 1.5, 12); tubo(o, 9.4, v, 1.62, 30, 32.5, '#c0341d', 1.58, 12, null); } 
    tubo(o, 8.8, 10, 2.7, 0.12, 2.6, '#45413b', 0.4, 10, '#514c45'); // carbón a pie de caldera
    { const s = o.por('liso').tinte('#5e6b70'); s.barra([...o.en(7.4, 9.6), 2.2], [...o.en(4.8, 8.4), 9.4], 1.1); }
  },
};
