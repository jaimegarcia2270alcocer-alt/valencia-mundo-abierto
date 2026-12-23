// Más centrales, plantas de agua y servicios: los que van llegando con los años.
import { PLANTAS, torreta, tubo, valla } from './plantas.js';

const placa = (o, u, v, a, b, h = 1) => { // panel inclinado al sur
  const s = o.por('liso'); s.tinte('#6f7a80'); for (const x of [u + 0.4, u + a - 0.4]) for (const [y, z] of [[v + 0.3, h], [v + b - 0.3, h + b * 0.5]]) s.barra([...o.en(x, y), 0.1], [...o.en(x, y), z], 0.16); s.tinte('#1d3f73').cuadro([...o.en(u, v), h], [...o.en(u + a, v), h], [...o.en(u + a, v + b), h + b * 0.55], [...o.en(u, v + b), h + b * 0.55], [...o.n(0, -0.48).slice(0, 2), 0.88]);
  s.tinte('#8b9499').cuadro([...o.en(u + a, v + b), h + b * 0.55 - 0.14], [...o.en(u, v + b), h + b * 0.55 - 0.14], [...o.en(u, v + b), h + b * 0.55], [...o.en(u + a, v + b), h + b * 0.55], o.n(0, 1));
  s.tinte('#c9d6e2'); for (let i = 1; i < 4; i++) { const x = u + (a * i) / 4; s.barra([...o.en(x, v), h + 0.06], [...o.en(x, v + b), h + b * 0.55 + 0.06], 0.1); }
};
const cruz = (o, u, v, h, color = '#c8342b') => { o.caja(u - 2.2, v - 0.4, u + 2.2, v, h + 1.5, h + 2.9, color); o.caja(u - 0.7, v - 0.45, u + 0.7, v, h, h + 4.4, color); };

Object.assign(PLANTAS, {
  acequia(o, p, sitios) { // compuerta y partidor de riego
    o.suelo(-13, -13, 13, 13, 0.14, '#9aa85c'); o.suelo(-3, -13, 3, 13, 0.24, '#4f8d94'); for (const u of [-3.6, 3]) o.caja(u, -13, u + 0.6, 13, 0, 0.9, '#d8cfb8');
    o.caja(-4, -1, -3, 1, 0, 5, '#d8cfb8'); o.caja(3, -1, 4, 1, 0, 5, '#d8cfb8'); o.caja(-4, -0.6, 4, 0.6, 4.4, 5.2, '#c5764e'); o.caja(-3, -0.2, 3, 0.2, 0.6, 3, '#6b5236'); tubo(o, 0, -0.9, 0.9, 5.2, 5.5, '#2b2f31', 0.9, 10);
    o.caja(6, 3, 11.5, 9, 0, 3.6, '#f7f1e3', 'liso', null); o.tejado(6, 3, 11.5, 9, 3.6, 1.8, '#c5764e'); o.caja(8, 2.9, 9.4, 3, 0, 2.2, '#1b3f8b'); for (const [u, v] of [[-9, 8], [-9, -7], [9, -8]]) sitios.push({ k: u > 0 ? 'naranjo' : 'arbol', u, v, e: u > 0 ? 3 : 6 });
  },
  potabilizadora(o) {
    o.suelo(-13, -13, 13, 13, 0.14, '#b9b49f'); valla(o); o.caja(-12, -12, 12, -6, 0, 9, '#e8e2d2', 'moderna', '#b7b3a8'); o.caja(-12.1, -12.1, 12.1, -11.9, 7.8, 9.3, '#1b3f8b');
    for (const v of [-4, 1.4, 6.8]) { o.caja(-12, v, 5, v + 4.4, 0, 1.5, '#d5d0c2', 'liso', '#3c8fb5'); o.caja(-12, v + 2, 5, v + 2.4, 1.5, 1.8, '#f3f1ea'); } tubo(o, 9, 1, 2.6, 0, 6, '#dfe5e4', 2.6, 14); tubo(o, 9, 8, 2.6, 0, 6, '#dfe5e4', 2.6, 14);
  },
  desaladora(o) {
    o.suelo(-13, -13, 13, 13, 0.14, '#c3bba6'); valla(o); o.caja(-12, -11, 6, 8, 0, 8.6, '#eef2f3', 'liso', '#cfd8da'); o.caja(-12.1, -11.1, 6.1, -10.9, 5.6, 7.4, '#2d86c4');
    const s = o.por('liso').tinte('#2d86c4'); for (const h of [1, 2.2]) s.barra([...o.en(-12, 10.4), h], [...o.en(12, 10.4), h], 0.8); for (const u of [-9, 0, 9]) s.barra([...o.en(u, 10.4), 0.1], [...o.en(u, 10.4), 2.2], 0.5); for (const v of [-8, -2.4, 3.2]) tubo(o, 9.4, v, 2.3, 0, 7, '#9fc6d8', 2.3, 14, '#dfe5e4');
    for (const v of [-7, -2, 3]) o.caja(-9, v, 3, v + 2.4, 8.6, 10, '#b9c6cb');
  },
  depuradora(o, p, sitios) {
    o.suelo(-13, -13, 13, 13, 0.14, '#8fa25e'); valla(o, 1.6); for (const [u, v] of [[-6, -5], [6, -5], [-6, 7]]) { tubo(o, u, v, 5, 0, 1.5, '#cfc9bb', 5, 18, '#6d7b5a'); o.caja(u - 4.8, v - 0.3, u + 4.8, v + 0.3, 1.5, 2, '#8b9499'); tubo(o, u, v, 0.9, 1.5, 3, '#8b9499', 0.9, 8); }
    o.caja(3, 3.5, 11, 10.5, 0, 4.6, '#cf9568', 'ladrillo', '#b7795a'); sitios.push({ k: 'pino', u: 0.4, v: 11, e: 5 });
  },
  salto(o) { // central hidroeléctrica junto al río
    o.suelo(-13, -13, 13, 13, 0.14, '#a9a294'); o.caja(-12, -11, 12, -2, 0, 10, '#efe2c4', 'ladrillo', null); o.tejado(-12, -11, 12, -2, 10, 3, '#c5764e'); o.caja(-12.2, -11.2, 12.2, -10.9, 8.8, 10.2, '#1b3f8b');
    o.caja(-12, 2, 12, 12, 0, 5, '#bdb7aa', 'liso', '#3c8fb5'); const s = o.por('liso').tinte('#5e6b70'); for (const u of [-7, 0, 7]) { s.barra([...o.en(u, 4), 4.4], [...o.en(u, -2), 1.4], 2); } torreta(o, 9.4, 0, 15);
  },
  incineradora(o) {
    o.suelo(-13, -13, 13, 13, 0.14, '#a39e92'); o.caja(-12, -11, 4, 7, 0, 15, '#b9c0ba', 'liso', '#8f958f'); o.caja(-12.1, -11.1, 4.1, -10.9, 10, 13, '#3f9a5a'); o.caja(4, -8, 11, 3, 0, 8, '#9aa39c', 'liso', '#8f958f'); tubo(o, 8, 8, 1.9, 0, 32, '#d5cdbd', 1.4, 12); tubo(o, 8, 8, 1.5, 28, 30.4, '#3f9a5a', 1.46, 12, null);
    for (const u of [-9, -4, 1]) o.caja(u - 1.7, -11.2, u + 1.7, -11, 0, 4.4, '#4a4f52');
  },
  gas(o) { // ciclo combinado
    o.suelo(-13, -13, 13, 13, 0.14, '#b7b3a8'); valla(o); o.caja(-12, -10, -1, 2, 0, 16, '#dfe5e4', 'liso', '#b9c6cb'); o.caja(-12.1, -10.1, -0.9, -9.9, 11, 14, '#d79b3a'); o.caja(1, -10, 11, -3, 0, 8, '#cfd8da', 'liso', '#b9c6cb');
    for (const u of [3, 9]) { tubo(o, u, 1.6, 1.7, 0, 24, '#e6e3da', 1.5, 12); tubo(o, u, 1.6, 1.6, 20, 21.6, '#c0341d', 1.56, 12, null); } for (const u of [-9, -3, 3]) tubo(o, u, 8, 2.4, 0, 3.4, '#f3f1ea', 2.4, 12); torreta(o, 9, 9, 15);
  },
  molino(o) { // aerogenerador: las palas las mueve la vista
    o.suelo(-13, -13, 13, 13, 0.14, '#9aa85c'); o.suelo(-1.6, -13, 1.6, 0, 0.2, '#cdbb91'); tubo(o, 0, 0, 2.4, 0, 1, '#cfc9bb', 2.4, 14); tubo(o, 0, 0, 1.5, 1, 46, '#f3f3ef', 0.8, 14); o.caja(-1.2, -2.6, 1.2, 2.8, 45.4, 48, '#f3f3ef', 'liso', '#e6e6e0'); o.caja(5, -6, 9, -2, 0, 3, '#d5d0c2', 'liso', '#8f8778');
    const s = o.por('liso').tinte('#fbfbf8'), a0 = 0.5; for (let i = 0; i < 3; i++) { const a = a0 + i * 2.0944; s.barra([...o.en(Math.cos(a) * 1, -3), 46.8 + Math.sin(a) * 1], [...o.en(Math.cos(a) * 17, -3), 46.8 + Math.sin(a) * 17], 1.3, 0.3); } tubo(o, 0, -2.8, 0.1, 46, 46.2, '#fbfbf8');
  },
  solar(o) { o.suelo(-13, -13, 13, 13, 0.14, '#a9a062'); valla(o, 1.6); for (let i = 0; i < 6; i++) for (const u of [-11.4, 0.5]) placa(o, u, -11.2 + i * 3.3, 10.9, 1.9, 0.7); o.caja(6, 9, 11, 12, 0, 2.8, '#efe2c4', 'liso', '#b98a68'); },
  biblioteca(o, p, sitios) {
    o.suelo(-13, -13, 13, 13, 0.14, '#cfc6b2'); o.caja(-12, -8, 12, 8, 0, 10.4, '#ecdcb8', 'antigua', null); o.tejado(-12, -8, 12, 8, 10.4, 3.4, '#5f8f8a'); for (const u of [-6, -2, 2, 6]) tubo(o, u, -9.4, 0.7, 0.6, 8.2, '#f7f1e3', 0.6, 10); o.caja(-8, -10.4, 8, -8, 8.2, 9.6, '#f7f1e3'); o.caja(-8, -11.4, 8, -8, 0, 0.6, '#d8cfb8');
    for (const u of [-9.5, 9.5]) sitios.push({ k: 'palmera', u, v: 11, e: 6 });
  },
  deporte(o, p, sitios) {
    o.suelo(-13, -13, 13, 13, 0.14, '#b18f62'); o.suelo(-11.6, -11.6, 4, 11.6, 0.22, '#b5503a'); const s = o.por('liso').tinte('#f7f1e3'); for (const [a, b] of [[[-11, -11], [3.4, -11]], [[3.4, -11], [3.4, 11]], [[3.4, 11], [-11, 11]], [[-11, 11], [-11, -11]], [[-11, 0], [3.4, 0]]]) s.barra([...o.en(...a), 0.26], [...o.en(...b), 0.26], 0.22, 0.05);
    for (const v of [-10.6, 10.6]) { s.tinte('#5e6b70').barra([...o.en(-3.8, v), 0.1], [...o.en(-3.8, v), 4], 0.25); s.tinte('#f7f1e3').barra([...o.en(-4.8, v * 0.97), 3.8], [...o.en(-2.8, v * 0.97), 3.8], 0.15, 1.2); }
    o.caja(5.4, -11, 12, 6, 0, 6, '#cf9568', 'ladrillo', '#b7795a'); o.caja(6, 7.6, 12, 12, 0.1, 0.35, '#f3f1ea', 'liso', '#4fa9c9'); sitios.push({ k: 'pino', u: 4.6, v: 9.6, e: 5 });
  },
  hospital(o, p, sitios) {
    o.suelo(-13, -13, 13, 13, 0.14, '#cfc6b2'); o.caja(-12.4, -7, 12.4, 3, 0, 27, '#f3f1ea', 'moderna', '#d8d4c8'); o.caja(-4.6, 3, 4.6, 12, 0, 20, '#e9e4d6', 'moderna', '#d8d4c8'); o.caja(-9, -12, 9, -7, 0, 5, '#dfe5e4', 'bajos', '#b9c6cb'); cruz(o, 0, -7.05, 21.4); tubo(o, 0, -2, 3.6, 27, 27.4, '#8f8778', 3.6, 18, '#c5a13a');
    for (const u of [-10.5, 10.5]) sitios.push({ k: 'palmera', u, v: 9, e: 6.5 });
  },
  bomberos(o) {
    o.suelo(-13, -13, 13, 13, 0.14, '#b7b3a8'); o.caja(-12, -8, 7, 6, 0, 8, '#c9503c', 'ladrillo', '#8f8778'); for (const u of [-9, -3, 3]) o.caja(u - 2.4, -8.2, u + 2.4, -7.9, 0, 5, '#efe2c4'); o.caja(7, -8, 11.6, -3, 0, 18, '#c9503c', 'liso', '#8f8778'); o.caja(7.4, -8.2, 11.2, -7.9, 12, 16, '#2b2f31'); o.caja(-12.2, -8.3, 7, -7.9, 6.4, 7.6, '#f7f1e3');
  },
  tanque(o) { // depósito de tormentas: casi todo va bajo tierra
    o.suelo(-13, -13, 13, 13, 0.14, '#a7a294'); o.caja(-11, -9, 11, 9, 0, 1.4, '#bdb7aa', 'liso', '#8fa25e'); for (const u of [-7, 0, 7]) o.caja(u - 2, -2, u + 2, 2, 1.4, 1.8, '#5e6b70', 'liso', '#4a4f52'); o.caja(-12, 9.6, -5, 12.6, 0, 4, '#dfe5e4', 'liso', '#2d86c4'); tubo(o, 9, 11, 0.7, 0, 5, '#2d86c4', 0.7, 8);
  },
  inundable(o, p, sitios) { // jardín hundido que se deja llenar
    o.suelo(-13, -13, 13, 13, 0.14, '#86a84e'); tubo(o, 0, 0, 10.6, 0.15, 0.2, '#7f9a4a', 10.6, 22, '#74904a'); tubo(o, 0, 1, 5.6, 0.2, 0.26, '#4f8d94', 5.6, 18, '#5a9aa0'); o.suelo(-13, -12.6, 13, -10.6, 0.24, '#e0cb9b'); const s = o.por('liso').tinte('#8a6a45'); s.barra([...o.en(-8, -3), 0.9], [...o.en(8, 5), 0.9], 1.5, 0.2);
    for (const [u, v] of [[-10, 9], [10, 10], [10, -8], [-10, -7]]) sitios.push({ k: u * v > 0 ? 'pino' : 'arbol', u, v, e: 6 }); for (let i = 0; i < 12; i++) { const a = i * 0.52; tubo(o, 6.6 * Math.cos(a), 1 + 6.4 * Math.sin(a), 0.5, 0.2, 1.8, '#6f9a3e', 0.1, 5); }
  },
});
