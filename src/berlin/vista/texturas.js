// Fachadas de Berlín pintadas a mano en un lienzo: casa de alquiler, ladrillo de fábrica, paneles, vidrio, ruina con huecos por los que se ve el cielo.
// Cada lámina tiene cuatro ventanas de ancho por cuatro pisos de alto.
import * as THREE from 'three';

const L = 128, T = L * 4;
const azar = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const lienzo = () => { const c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, T, T); return [c, g]; };
const cristal = (g, x, y, w, h, n = 0) => { const d = g.createLinearGradient(x, y, x + w * 0.6, y + h); d.addColorStop(0, ['#5f7080', '#526372', '#4c5c6a'][n % 3]); d.addColorStop(0.5, '#38454f'); d.addColorStop(1, '#2f3a43'); g.fillStyle = d; g.fillRect(x, y, w, h); };
const cada = (g, f) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate(i * L, j * L); f(i, j); g.restore(); } };
const mugre = (g, n, a, tono = '40,34,30') => { for (let i = 0; i < n; i++) { const x = azar(i * 1.7) * T, y = azar(i * 2.9) * T, r = 12 + azar(i * 3.1) * 70, d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, `rgba(${tono},${a})`); d.addColorStop(1, `rgba(${tono},0)`); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); } };
const ladrillos = (g, a = 0.2, x0 = 0, y0 = 0, w = T, h = T) => { g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); for (let y = y0; y < y0 + h; y += 7) { g.fillStyle = `rgba(30,14,8,${a})`; g.fillRect(x0, y, w, 1.2); for (let x = x0 - ((y / 7) % 2 | 0) * 8; x < x0 + w; x += 16) { g.fillStyle = `rgba(30,14,8,${a})`; g.fillRect(x, y, 1.2, 7); const k = azar(x * 0.71 + y * 3.3); g.fillStyle = k > 0.5 ? `rgba(255,220,190,${(k - 0.5) * 0.34})` : `rgba(40,12,6,${(0.5 - k) * 0.4})`; g.fillRect(x + 1, y + 1, 15, 6); } } g.restore(); };
const chorretes = (g, n, a = 0.16) => { for (let i = 0; i < n; i++) { const x = azar(i * 5.3) * T, y = azar(i * 7.1) * T * 0.8, w = 3 + azar(i * 2.2) * 14, h = 60 + azar(i) * 170, d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, `rgba(30,28,26,${a})`); d.addColorStop(1, 'rgba(30,28,26,0)'); g.fillStyle = d; g.fillRect(x, y, w, h); } };

/** Revoco claro con motas: la pared es algo más oscura que las molduras, y así resaltan. */
const revoco = (g, c = '#d6d0c5') => { g.fillStyle = c; g.fillRect(0, 0, T, T); for (let i = 0; i < 900; i++) { const k = azar(i * 1.9); g.fillStyle = k > 0.5 ? 'rgba(255,250,240,.10)' : 'rgba(60,50,42,.07)'; g.beginPath(); g.ellipse(azar(i * 2.1) * T, azar(i * 3.3) * T, 2 + k * 9, 1 + k * 5, azar(i) * 3, 0, 7); g.fill(); } };
const MOLDURA = '#fbf8f1';
/** Ventana de casa vieja: alta, con guardapolvo o frontón, mochetas, alféizar con ménsulas y cuatro hojas. */
function ventana(g, i, j, roto = 0) {
  const n = i * 3 + j * 5, noble = j % 2 === 0; // línea de imposta entre pisos
  g.fillStyle = 'rgba(0,0,0,.30)'; g.fillRect(0, 5, L, 2.5); g.fillStyle = MOLDURA; g.fillRect(0, 0, L, 5); g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, 7.5, L, 5);
  g.fillStyle = 'rgba(20,14,10,.26)'; g.fillRect(33, 23, 72, 94); g.fillStyle = MOLDURA; g.fillRect(29, 20, 70, 92); g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(33, 24, 62, 84); // sombra y jambas
  if (noble) { g.fillStyle = 'rgba(20,14,10,.24)'; g.beginPath(); g.moveTo(24, 25); g.lineTo(66, 10); g.lineTo(108, 25); g.fill(); g.fillStyle = MOLDURA; g.beginPath(); g.moveTo(21, 21); g.lineTo(64, 6); g.lineTo(107, 21); g.fill(); g.fillStyle = 'rgba(70,58,46,.35)'; g.beginPath(); g.moveTo(37, 19); g.lineTo(64, 10); g.lineTo(91, 19); g.fill(); } else { g.fillStyle = MOLDURA; g.fillRect(23, 14, 82, 7); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(25, 21, 78, 2.5); g.fillStyle = MOLDURA; for (const x of [25, 96]) g.fillRect(x, 21, 7, 9); }
  if (roto && azar(n * 3.3 + roto) < 0.62) { // cartón, tablas o nada
    const k = azar(n * 9.1 + roto); g.fillStyle = k < 0.4 ? '#8b7355' : k < 0.7 ? '#a39a86' : '#1b1816'; g.fillRect(37, 27, 54, 80); if (k < 0.4) { g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = 27; y < 107; y += 13) g.fillRect(37, y, 54, 2); }
    if (k > 0.55) { g.fillStyle = 'rgba(20,16,14,.5)'; g.beginPath(); g.moveTo(34, 24); g.quadraticCurveTo(64, -34, 94, 24); g.fill(); }
  } else {
    cristal(g, 37, 27, 25, 80, n); cristal(g, 66, 27, 25, 80, n + 1); if (n % 4 === 1 || n % 7 === 3) { g.fillStyle = 'rgba(244,238,226,.82)'; for (const [x, s] of [[37, 1], [91, -1]]) { g.beginPath(); g.moveTo(x, 53); g.lineTo(x + 13 * s, 53); g.quadraticCurveTo(x + 11 * s, 84, x + 4 * s, 107); g.lineTo(x, 107); g.fill(); } } if (n % 5 === 2) { g.fillStyle = 'rgba(226,214,186,.8)'; g.fillRect(37, 27, 54, 22); }
    g.fillStyle = '#fffdf6'; g.fillRect(61.5, 27, 5, 80); g.fillRect(37, 49, 54, 4); g.fillRect(37, 78, 54, 1.8); g.strokeStyle = '#fffdf6'; g.lineWidth = 2.4; g.strokeRect(38, 28, 52, 78); g.fillStyle = 'rgba(10,14,18,.45)'; g.fillRect(37, 27, 54, 3.5); g.fillRect(37, 27, 3, 80);
  }
  g.fillStyle = MOLDURA; g.fillRect(25, 110, 78, 5); g.fillStyle = 'rgba(20,14,10,.32)'; g.fillRect(27, 115, 78, 3.5); g.fillStyle = MOLDURA; for (const x of [30, 91]) g.fillRect(x, 115, 7, 7);
}
/** La cara que no se enseña: ventanas sencillas, revoco caído y ladrillo debajo. */
function trasera(g) {
  revoco(g, '#cfc7b9'); for (let i = 0; i < 4; i++) { g.save(); g.globalAlpha = 0.6; g.beginPath(); const x = azar(i * 3.7) * T, y = azar(i * 5.9) * T, r = 16 + azar(i) * 38; for (let k = 0; k < 11; k++) { const a = k * 0.572, q = r * (0.55 + 0.6 * azar(i * 7 + k)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.75); } g.clip(); g.fillStyle = '#b49782'; g.fillRect(0, 0, T, T); ladrillos(g, 0.28, x - r * 1.2, y - r, r * 2.4, r * 2); g.restore(); } mugre(g, 14, 0.16);
  cada(g, (i, j) => { const n = i * 5 + j * 3, chica = (i + j * 2) % 5 === 4; g.fillStyle = 'rgba(20,14,10,.3)'; if (chica) { g.fillRect(48, 32, 34, 46); cristal(g, 51, 35, 27, 40, n); g.fillStyle = '#efe9dc'; g.fillRect(63, 35, 3, 40); return; } g.fillRect(38, 28, 56, 80); cristal(g, 41, 31, 23, 72, n); cristal(g, 67, 31, 23, 72, n + 1); g.fillStyle = '#f0eadd'; g.fillRect(63, 31, 4, 72); g.fillRect(41, 52, 49, 3.5); if (n % 4 === 2) { g.fillStyle = 'rgba(236,228,210,.75)'; g.fillRect(41, 55, 12, 48); } g.fillStyle = '#e4dccb'; g.fillRect(36, 105, 60, 5); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(36, 110, 60, 3); }); chorretes(g, 14, 0.1);
}
/** Medianera: revoco de cal con su grano, ladrillo a la vista solo en el zócalo y en algún desconchón pequeño, y ventanucos. */
function medianera(g) {
  revoco(g, '#ddd5c6'); g.save(); g.globalAlpha = 0.32; ladrillos(g, 0.12); g.restore();
  for (let i = 0; i < 260; i++) { const k = azar(i * 4.7); g.fillStyle = k > 0.5 ? `rgba(255,250,238,${0.08 + (k - 0.5) * 0.18})` : `rgba(96,80,64,${0.03 + k * 0.09})`; const w = 14 + azar(i * 2) * 46; g.fillRect(azar(i * 1.3) * T, azar(i * 3.9) * T, w, 7 + azar(i * 5) * 14); }
  const caido = (x, y, r, i) => { g.save(); g.beginPath(); for (let k = 0; k < 18; k++) { const a = k * 0.349, q = r * (0.62 + 0.5 * azar(i * 9 + k)); g.lineTo(x + Math.cos(a) * q * 1.5, y + Math.sin(a) * q * 0.62); } g.closePath(); g.fillStyle = 'rgba(60,44,34,.35)'; g.fill(); g.clip(); g.fillStyle = '#bd9d88'; g.fillRect(0, 0, T, T); ladrillos(g, 0.3, x - r * 2, y - r, r * 4, r * 2); g.restore(); };
  for (let i = 0; i < 7; i++) caido(40 + azar(i * 3.1 + 2) * 430, 40 + azar(i * 6.7) * 430, 9 + azar(i * 2) * 15, i);
  mugre(g, 9, 0.1); for (const [x, y] of [[300, 96], [300, 224], [300, 352], [420, 160], [420, 288], [420, 416]]) { g.fillStyle = 'rgba(40,30,24,.22)'; g.fillRect(x - 2, y + 2, 32, 44); g.fillStyle = '#efe8da'; g.fillRect(x - 4, y - 4, 32, 44); cristal(g, x, y, 24, 36, x + y); g.fillStyle = '#f4eee2'; g.fillRect(x + 11, y, 2.5, 36); }
}
/** Cuatro murales por lámina: anuncios de marcas inventadas en un lado y lemas en el otro. */
function murales(g, L4) {
  L4.forEach(([fondo, tinta, lineas, dibujo, otro], i) => { const x = (i % 2) * 256, y = (i >> 1) * 256; g.save(); g.beginPath(); g.rect(x, y, 256, 256); g.clip(); g.translate(x, y); g.fillStyle = fondo; g.fillRect(0, 0, 256, 256); g.strokeStyle = tinta; g.lineWidth = 6; g.strokeRect(9, 9, 238, 238); dibujo?.(g, tinta, otro);
    g.fillStyle = tinta; g.textAlign = 'center'; lineas.forEach(([t, q, h]) => { g.font = `700 ${h}px "Barlow Condensed", "Arial Narrow", sans-serif`; g.fillText(t, 128, q, 222); }); g.globalAlpha = 0.1; ladrillos(g, 0.5, 0, 0, 256, 256); g.restore(); });
}
const taza = (g, t, o) => { g.fillStyle = o; g.beginPath(); g.moveTo(76, 118); g.lineTo(168, 118); g.quadraticCurveTo(166, 186, 122, 186); g.quadraticCurveTo(78, 186, 76, 118); g.fill(); g.strokeStyle = o; g.lineWidth = 9; g.beginPath(); g.arc(172, 142, 17, -1.4, 1.6); g.stroke(); g.lineWidth = 5; for (const x of [100, 122, 144]) { g.beginPath(); g.moveTo(x, 108); g.quadraticCurveTo(x + 10, 98, x, 88); g.stroke(); } };
const radio = (g, t, o) => { g.fillStyle = o; g.fillRect(62, 98, 132, 84); g.fillStyle = t; g.beginPath(); g.arc(100, 140, 27, 0, 7); g.fill(); g.fillRect(142, 116, 40, 10); g.fillRect(142, 134, 40, 6); g.fillRect(142, 148, 40, 6); };
const burbujas = (g, t, o) => { g.fillStyle = o; for (const [x, y, r] of [[128, 146, 36], [84, 124, 18], [176, 118, 22], [98, 176, 13], [168, 178, 15]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } };
const jarra = (g, t, o) => { g.fillStyle = o; g.fillRect(90, 104, 66, 84); g.fillStyle = '#fbf6ea'; for (const x of [96, 116, 138]) { g.beginPath(); g.arc(x, 104, 16, 0, 7); g.fill(); } g.strokeStyle = o; g.lineWidth = 9; g.strokeRect(156, 122, 24, 44); };
const ANUNCIOS = [['#8f2f28', '#f7e8c4', [['CAFÉ KOLIBRÍ', 66, 50], ['Despierta a un concejal', 226, 27]], taza, '#f7e8c4'], ['#22506e', '#f4ecd6', [['RADIOS LUMA', 66, 50], ['Se oye hasta enfrente', 226, 28]], radio, '#e2a93c'], ['#e9cf7a', '#2c4a63', [['JABÓN ALBA', 66, 54], ['Blanco sin preguntas', 226, 28]], burbujas, '#fdfaf0'], ['#33593f', '#f6ecc8', [['CERVEZA OSO MANSO', 62, 38], ['La primera es seria', 226, 29]], jarra, '#dca23a']];
const engranaje = (g, t) => { g.fillStyle = t; g.save(); g.translate(128, 142); for (let i = 0; i < 10; i++) { g.rotate(0.6283); g.fillRect(-7, -48, 14, 20); } g.beginPath(); g.arc(0, 0, 36, 0, 7); g.fill(); g.restore(); };
const grua = (g, t) => { g.fillStyle = t; g.fillRect(88, 92, 8, 98); g.fillRect(64, 92, 122, 8); g.fillRect(168, 100, 3, 26); g.fillRect(150, 126, 38, 26); g.fillRect(120, 160, 74, 30); };
const espiga = (g, t) => { g.strokeStyle = t; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 196); g.lineTo(128, 92); g.stroke(); g.fillStyle = t; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 15, 106 + i * 16, 6, 13, s * 0.6, 0, 7); g.fill(); } };
const LEMAS = [['#a2382c', '#f4e8cc', [['CADA SEMANA', 58, 42], ['UNA CASA MÁS', 226, 38]], grua], ['#d9cdb0', '#8f3026', [['EL PLAN SE CUMPLE', 58, 36], ['aunque llueva', 226, 34]], engranaje], ['#5d7480', '#f1ead6', [['PAN PARA TODOS', 58, 40], ['Guarde la cola', 226, 34]], espiga], ['#a2382c', '#f4e8cc', [['PRIMERO LAS MANOS', 58, 36], ['Luego, los discursos', 226, 31]], engranaje]];

export const LAMINAS = {
altbau: (g) => { revoco(g); cada(g, (i, j) => ventana(g, i, j)); chorretes(g, 12, 0.08); },
  trasera,
  bajos: (g) => cada(g, (i, j) => { // portales, cocheras y tabernas de esquina
    g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < L; y += 18) g.fillRect(0, y, L, 2); const k = (i + j) % 4;
    if (k === 0) { g.fillStyle = '#efe8da'; g.beginPath(); g.moveTo(24, L); g.lineTo(24, 46); g.quadraticCurveTo(64, 2, 104, 46); g.lineTo(104, L); g.fill(); g.fillStyle = '#4a3425'; g.beginPath(); g.moveTo(33, L); g.lineTo(33, 48); g.quadraticCurveTo(64, 14, 95, 48); g.lineTo(95, L); g.fill(); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(62.5, 26, 3, 102); }
    else if (k === 2) { g.fillStyle = ['#3e4a3a', '#5a2f28', '#2f3d4a', '#4a3b22'][j]; g.fillRect(8, 14, 112, 24); g.fillStyle = 'rgba(240,226,190,.85)'; g.fillRect(24, 22, 54 + j * 6, 7); cristal(g, 12, 42, 104, 62, j); g.fillStyle = '#4a4036'; g.fillRect(12, 104, 104, 24); }
    else { g.fillStyle = '#efe8da'; g.fillRect(28, 24, 72, 82); cristal(g, 36, 32, 26, 68, k); cristal(g, 66, 32, 26, 68, k + 1); }
    g.fillStyle = '#8d8579'; g.fillRect(0, 118, L, 10); }),
  tienda: (g) => cada(g, (i, j) => { cristal(g, 5, 34, 118, 78, i); const v = g.createLinearGradient(0, 34, 0, 112); v.addColorStop(0, 'rgba(255,230,170,0)'); v.addColorStop(1, 'rgba(255,220,150,.16)'); g.fillStyle = v; g.fillRect(5, 34, 118, 78); g.fillStyle = '#d9d6cf'; g.fillRect(62, 34, 3, 78); g.fillStyle = ['#8c2f2a', '#2b4a63', '#c8c2b2', '#3f5a43'][(i + j * 2) % 4]; g.fillRect(0, 8, L, 26); g.fillStyle = 'rgba(255,250,235,.9)'; g.fillRect(18, 17, 40 + 12 * ((i + j) % 4), 8); g.fillStyle = '#6d675e'; g.fillRect(0, 112, L, 16); }),
  moderna: (g) => { cada(g, (i, j) => { g.fillStyle = '#e9e6de'; g.fillRect(20, 32, 88, 62); cristal(g, 24, 36, 52, 54, i + j); cristal(g, 79, 36, 25, 54, i + j + 1); if ((i + j) % 3 === 0) { g.fillStyle = 'rgba(238,230,210,.7)'; g.fillRect(24, 36, 14, 54); } g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(18, 94, 92, 4); g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, 0, L, 2); }); chorretes(g, 14, 0.09); },
  balcon: (g) => cada(g, (i, j) => { g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(4, 14, 120, 74); cristal(g, 12, 20, 60, 90, i + j); g.fillStyle = '#efece4'; g.fillRect(74, 20, 44, 74); cristal(g, 80, 30, 32, 52, i); g.fillStyle = ['#d8c27a', '#a9bcc4', '#d9d4c8', '#c49a86'][(i + j) % 4]; g.fillRect(2, 78, 124, 38); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(2, 116, 124, 4); }),
  panel: (g) => { cada(g, (i, j) => { g.fillStyle = `rgba(60,62,60,${0.05 + 0.1 * azar(i * 5 + j)})`; g.fillRect(0, 0, L, L); g.fillStyle = 'rgba(30,30,28,.6)'; g.fillRect(0, 0, L, 3); g.fillRect(0, 0, 3, L); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(3, 3, L, 2); g.fillStyle = '#f2f0ea'; g.fillRect(26, 34, 78, 58); cristal(g, 30, 38, 34, 50, i + j * 2); cristal(g, 67, 38, 33, 50, i + j); if ((i * 3 + j) % 4 === 0) { g.fillStyle = 'rgba(236,222,190,.8)'; g.fillRect(30, 38, 12, 50); } }); chorretes(g, 22, 0.14); },
  vidrio: (g) => cada(g, (i, j) => { for (let k = 0; k < 2; k++) cristal(g, 3 + k * 63, 6, 59, 84, i + j + k); g.fillStyle = 'rgba(84,92,96,.62)'; g.fillRect(0, 92, L, 33); g.fillStyle = '#c9ced0'; g.fillRect(0, 0, 3, L); g.fillRect(63, 0, 2, L); g.fillRect(0, 124, L, 4); }),
  fabrica: (g) => { ladrillos(g, 0.26); cada(g, (i, j) => { g.fillStyle = 'rgba(20,8,4,.5)'; g.beginPath(); g.moveTo(16, 112); g.lineTo(16, 40); g.quadraticCurveTo(64, 10, 112, 40); g.lineTo(112, 112); g.fill(); g.save(); g.beginPath(); g.moveTo(21, 108); g.lineTo(21, 43); g.quadraticCurveTo(64, 17, 107, 43); g.lineTo(107, 108); g.clip(); cristal(g, 21, 16, 86, 92, i + j); g.fillStyle = '#24221f'; for (let x = 21; x < 108; x += 14.3) g.fillRect(x, 16, 2, 92); for (let y = 24; y < 108; y += 14) g.fillRect(21, y, 86, 2); g.restore(); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 0, 8, L); }); mugre(g, 10, 0.25); },
  palacio: (g) => cada(g, (i, j) => { g.fillStyle = 'rgba(120,96,60,.12)'; for (let y = 0; y < L; y += 16) for (let x = (y / 16 % 2) * 12; x < L; x += 24) g.fillRect(x, y, 23, 15); g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 13, L); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(13, 0, 3, L); g.fillStyle = '#f3ead6'; g.fillRect(34, 18, 66, 94); cristal(g, 42, 26, 23, 80, i + j); cristal(g, 69, 26, 23, 80, i); g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(30, 112, 74, 4); if (j % 2) { g.fillStyle = '#c98f5a'; g.fillRect(34, 4, 66, 9); } }),
  sorda: medianera, anuncio: (g) => murales(g, ANUNCIOS), lema: (g) => murales(g, LEMAS),
  hormigon: (g) => { // testero moderno: paños de hormigón con sus juntas, algún chorretón y la columna de ventanas de la escalera
    revoco(g, '#ddd9d0'); for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { const k = azar(i * 5.1 + j * 2.3); g.fillStyle = k > 0.5 ? `rgba(255,252,244,${(k - 0.5) * 0.3})` : `rgba(70,64,56,${(0.5 - k) * 0.22})`; g.fillRect(i * L, j * 64, L, 64); }
    g.fillStyle = 'rgba(40,36,32,.34)'; for (let i = 0; i < 4; i++) g.fillRect(i * L, 0, 2, T); for (let j = 0; j < 8; j++) g.fillRect(0, j * 64, T, 2); g.fillStyle = 'rgba(255,255,255,.28)'; for (let j = 0; j < 8; j++) g.fillRect(0, j * 64 + 2, T, 1.5);
    for (let j = 0; j < 5; j++) { const y = j * 102.4 + 26; g.fillStyle = 'rgba(20,14,10,.3)'; g.fillRect(296, y + 3, 52, 44); g.fillStyle = '#f2efe8'; g.fillRect(292, y, 52, 44); cristal(g, 296, y + 4, 44, 36, j); g.fillStyle = '#f2efe8'; g.fillRect(316, y + 4, 3, 36); } chorretes(g, 14, 0.09);
  },
  pintada: (g) => { ladrillos(g, 0.2); mugre(g, 12, 0.25); const C = ['#d8412f', '#2f7fd8', '#f2c230', '#3fae5a', '#e06aa8', '#f4f1ea', '#1d1b1f']; for (let i = 0; i < 26; i++) { g.strokeStyle = C[i % 7]; g.lineWidth = 7 + azar(i) * 16; g.lineCap = 'round'; const x = azar(i * 3.1) * T, y = T * 0.35 + azar(i * 5.7) * T * 0.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) g.quadraticCurveTo(x + (azar(i * 9 + k) - 0.2) * 150, y + (azar(i * 7 + k) - 0.5) * 130, x + (azar(i * 11 + k)) * 170, y + (azar(i * 13 + k) - 0.5) * 90); g.stroke(); } },
  teja: (g) => { g.fillStyle = '#6d645e'; g.fillRect(0, 0, T, T); for (let y = -16, f = 0; y < T; y += 16, f++) for (let x = f % 2 ? -8 : 0; x < T; x += 16) { const k = azar((x < 0 ? x + T : x) * 0.37 + ((y + T) % T) * 1.9), v = Math.round(188 + k * 56); g.fillStyle = 'rgba(14,9,7,.55)'; g.beginPath(); g.roundRect(x + 0.5, y - 6, 15.5, 25, [0, 0, 8, 8]); g.fill(); g.fillStyle = k < 0.03 ? '#948e82' : `rgb(${v},${Math.round(v * 0.965)},${Math.round(v * 0.93)})`; g.beginPath(); g.roundRect(x + 1, y - 8, 14, 24.5, [0, 0, 7, 7]); g.fill(); } mugre(g, 12, 0.24, '50,52,34'); },
  cerrada: (g) => { revoco(g); cada(g, (i, j) => { g.fillStyle = '#e6dfd0'; g.fillRect(30, 20, 68, 88); const c = ['#5d6656', '#6b5b48', '#59605f', '#6a5148'][(i * 3 + j) % 4]; g.fillStyle = c; g.fillRect(36, 26, 56, 76); g.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 30; y < 100; y += 6) g.fillRect(38, y, 52, 2); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(63, 26, 2, 76); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(26, 108, 76, 4); }); chorretes(g, 20, 0.12); }, // persianas echadas: no hay nadie y de noche no se enciende
  tapiada: (g) => { revoco(g); cada(g, (i, j) => { g.fillStyle = '#d5cdbd'; g.fillRect(30, 20, 68, 88); g.fillStyle = '#6f6a62'; g.fillRect(36, 26, 56, 76); for (let y = 0; y < 7; y++) for (let x = y % 2 ? -1 : 0; x < 4; x++) { const a = Math.max(36, 36 + x * 18 + (y % 2 ? 9 : 0)), b = Math.min(92, 36 + (x + 1) * 18 + (y % 2 ? 9 : 0) - 1.5); if (b <= a) continue; g.fillStyle = ['#a59c8e', '#9a9184', '#b0a797', '#948c80'][(i + j * 2 + x + y * 3 + 8) % 4]; g.fillRect(a, 26 + y * 10.9, b - a, 9.4); } g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(36, 26, 56, 4); }); chorretes(g, 22, 0.13); }, // las casas de la linde, 1961
  tela: (g) => { g.fillStyle = 'rgba(20,20,22,.4)'; for (let x = 0; x < T; x += 64) g.fillRect(x, 0, 2.5, T); mugre(g, 26, 0.3); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(210,214,216,.12)'; g.beginPath(); g.ellipse(azar(i) * T, azar(i * 3) * T, 20 + azar(i * 5) * 50, 12 + azar(i * 7) * 30, 0, 0, 7); g.fill(); } },
  escombro: (g) => { g.fillStyle = '#867a6e'; g.fillRect(0, 0, T, T); for (let i = 0; i < 2600; i++) { const k = azar(i * 1.1); g.fillStyle = k < 0.45 ? ['#9a7462', '#86665a', '#a88a78'][i % 3] : k < 0.8 ? ['#b5aa9a', '#9a9084', '#cfc6b6'][i % 3] : '#3a332e'; g.save(); g.translate(azar(i * 2.3) * T, azar(i * 3.7) * T); g.rotate(azar(i) * 3); g.fillRect(0, 0, 5 + azar(i * 5) * 15, 4 + azar(i * 7) * 7); g.restore(); } for (let i = 0; i < 26; i++) { g.strokeStyle = '#3d2c22'; g.lineWidth = 4; g.beginPath(); const x = azar(i * 31) * T, y = azar(i * 37) * T; g.moveTo(x, y); g.lineTo(x + azar(i) * 90 - 45, y + azar(i * 3) * 90 - 45); g.stroke(); } },
  huerto: (g) => { g.fillStyle = '#7d6a4e'; g.fillRect(0, 0, T, T); for (let x = 0; x < T; x += 32) for (let y = 0; y < T; y += 22) { g.fillStyle = ['#5f8240', '#6f9148', '#4d6f38'][(x / 32 + (y / 66 | 0)) % 3]; g.beginPath(); g.ellipse(x + 16, y + 11, 11 + azar(x + y) * 4, 9, 0, 0, 7); g.fill(); } },
};

/** Todas en una pila: la ciudad entera se dibuja con un solo material. La capa 0 es lisa. */
export function pila() {
  const n = ['liso', ...Object.keys(LAMINAS)], datos = new Uint8Array(T * T * 4 * n.length).fill(255);
  n.slice(1).forEach((k, i) => { const [c, g] = lienzo(); LAMINAS[k](g); const [, q] = lienzo(); q.clearRect(0, 0, T, T); q.setTransform(1, 0, 0, -1, 0, T); q.drawImage(c, 0, 0); datos.set(q.getImageData(0, 0, T, T).data, (i + 1) * T * T * 4); });
  const t = new THREE.DataArrayTexture(datos, T, T, n.length); Object.assign(t, { format: THREE.RGBAFormat, colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
  return { textura: t, capa: Object.fromEntries(n.map((k, i) => [k, i])) };
}

/** Datos comunes: cuánta nieve hay, lo pelados y lo amarillos que están los árboles, y cuánto asfalto ha llegado ya a las avenidas. */
export const nieve = { value: 0 }, pelado = { value: 0 }, otono = { value: 0 }, asfaltado = { value: 0 }, color = { value: 0.6 };
/** Adoquín en abanico, el de las calles de Berlín. Devuelve el alto de la piedra (0 junta, 1 centro) y un azar por piedra. */
const ADOQUIN = `
vec2 adoquin(vec2 p) { p = mat2(.88, .47, -.47, .88) * p; vec2 q = vec2(p.x / 1.5, p.y / .135); float lado = fract(q.x) * 2. - 1.; q.y -= (1. - lado * lado) * 3.4; float fila = floor(q.y), x = q.x * 11. + mod(fila, 2.) * .5; vec2 d = abs(vec2(fract(x), fract(q.y)) - .5);
  return vec2(1. - smoothstep(.30, .48, max(d.x, d.y)), azar2(vec2(floor(x), fila))); }`;
/** Hierba de cerca: mechones, briznas y calvas de tierra. En los caminos, que son más claros, casi no crece. */
const PRADO = `
  { float pr_ = 1. - smoothstep(60., 420., lejos), pc = 1. - smoothstep(12., 110., lejos), verde = smoothstep(.02, -.035, diffuseColor.r - diffuseColor.g * 1.06); vec2 q = vMundo.xz; float mata = ruido(q * .21 + 4.) * .6 + ruido(q * .74) * .4, briz = ruido(q * vec2(5.3, 7.9)) * .5 + ruido(q * vec2(13., 9.) + 7.) * .5;
    diffuseColor.rgb *= mix(vec3(1.), mix(vec3(.80, .74, .66), vec3(.80, 1.10, .62), smoothstep(.34, .62, mata)), (.35 + .35 * pr_) * (.35 + .65 * verde)); diffuseColor.rgb *= mix(1., .62 + .76 * briz, pc * (.4 + .6 * verde)); }`;
const CALLE = `
  if (vColor.b > .9 && vColor.r < .02) discard;
  { bool llano = abs(vNormalM.y) > .9 && vMundo.y < .29; bool tira = abs(vTira.x - .5) < .501 && abs(vTira.y - .5) < .501; float muy = 1. - smoothstep(25., 120., lejos), medio = 1. - smoothstep(120., 900., lejos), borde = min(vTira.y, 1. - vTira.y);
    if (llano && vColor.r < .2 && vColor.g < .2) { // calzada: adoquín, y asfalto en las avenidas cuando llega el dinero
      float asf = vColor.r > .1 ? 0. : asfaltado; vec2 a = adoquin(vMundo.xz); float remiendo = smoothstep(.60, .64, ruido(vMundo.xz * .075 + 7.)) * (1. - asf); vec3 base = mix(vec3(.132, .121, .108), vec3(.110, .101, .089), asf);
      vec3 piedra = base * (.86 + .5 * ruido(vMundo.xz * .33) - .14 * ruido(vMundo.xz * .031)); piedra *= mix(1., mix(.6, 1.1, a.x) * (.86 + .28 * a.y), muy * (1. - asf) * (1. - remiendo)); piedra = mix(piedra, base * vec3(.72, .70, .67) * (.9 + .25 * ruido(vMundo.xz * 2.1)), remiendo * .75);
      if (tira) { float rod = smoothstep(.09, .0, abs(abs(vTira.y - .5) - .24)); piedra *= 1. - rod * .16; piedra *= mix(.6, 1., smoothstep(.0, .05, borde)); piedra = mix(piedra, vec3(.30, .29, .27), smoothstep(.013, .006, borde) * medio); }
      #if defined(REALISTA) && REALISTA > 1
      { float seco = clamp(nieve * 4., 0., 1.), ch = ruido(vMundo.xz * .11 + 21.) * .55 + ruido(vMundo.xz * .43) * .3 + ruido(vMundo.xz * 1.7) * .15, charco = smoothstep(.66, .71, ch + (tira ? .16 * (1. - smoothstep(.0, .10, borde)) : 0.)) * (1. - seco), mojado = (1. - seco) * .8; // acaba de llover
        piedra *= 1. - .34 * mojado - .30 * charco; brillo = max(brillo, max(charco * .42, mojado * .08)); }
      #endif
      diffuseColor.rgb = piedra; relieve *= .3; relieve += muy * (1. - asf) * a.x * .02;
    } else if (llano && vColor.r > .4 && vColor.r < .75 && vMundo.y < .2) { // acera: losas de granito en medio y mosaico menudo a los lados
      vec2 l = mat2(.88, .47, -.47, .88) * vMundo.xz, b = abs(fract(l * vec2(.9, 1.3)) - .5); float junta = smoothstep(.44, .49, max(b.x, b.y)); vec3 losa = vec3(.33, .315, .285) * (.8 + .36 * azar2(floor(l * vec2(.9, 1.3))) * muy + .22 * ruido(vMundo.xz * .5)); diffuseColor.rgb = losa * (1. - .45 * junta * muy); relieve *= .3;
    } }`;
/** Nieve sobre todo lo que mira hacia arriba y, si se pide, huecos por los que se ve. Va encima de conDetalle, que ya trae la posición y la orientación. */
export function conNieve(m, huecos = false, clave = '') {
  const antes = m.onBeforeCompile, k = m.customProgramCacheKey?.bind(m), calle = clave === 'calle';
  m.onBeforeCompile = (s, r) => {
    antes?.call(m, s, r); s.uniforms.nieve = nieve; s.uniforms.viveza = color; s.uniforms.asfaltado = asfaltado; if (huecos) s.fragmentShader = s.fragmentShader.replace('diffuseColor.rgb *= tx.rgb;', 'if (tx.a < .5) discard; diffuseColor.rgb *= tx.rgb;');
    // el revoco de Berlín está sucio, pero no a rayas como la madera
    s.fragmentShader = s.fragmentShader.replace('diffuseColor.r > diffuseColor.b * 1.7', 'false').replace('ruido(pr * 31.)', 'ruido(pr * 13.)');
    if (calle) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTira;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTira = uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float nieve, viveza, asfaltado;${calle ? 'varying vec2 vTira;' : ''}`).replace('void main() {', `${calle ? ADOQUIN : ''}\nvoid main() {`).replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
      ${calle ? CALLE : ''}${clave === 'suelo' || clave === 'lejos' ? PRADO : ''}
      diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.33, .52, .15))) * vec3(1.03, 1., .95), diffuseColor.rgb, viveza);
      if (nieve > .01) { float a = smoothstep(.35, .8, abs(vNormalM.y)), fina = 1. - smoothstep(150., 900., lejos), r = ruido(vMundo.xz * .045) * .34 + ruido(vMundo.xz * .31 + 3.) * .34 + mix(.5, ruido(vMundo.xz * 1.9), fina) * .32, hay = clamp(nieve * 1.45 + (r - .5) * 2.1, 0., 1.); vec3 blanca = vec3(.70, .745, .81) * (.93 + .12 * ruido(vMundo.xz * .12) + fina * .07 * (ruido(vMundo.xz * 3.7) - .5));
        ${calle ? `if (vMundo.y < .5) { bool tr = abs(vTira.x - .5) < .501 && abs(vTira.y - .5) < .501; float c = vColor.r < .2 || vMundo.y > .27 ? 1. : 0., v = abs(vTira.y - .5), rod = tr ? smoothstep(.055, .02, abs(v - .16)) + smoothstep(.055, .02, abs(v - .32)) : .55; rod *= .75 + .5 * ruido(vMundo.xz * .7); hay *= mix(.78, 1. - .92 * clamp(rod, 0., 1.), c); blanca = mix(blanca, vec3(.50, .52, .55), c * .55); hay *= 1. - .5 * c; if (vMundo.y > .27) hay *= .6; }` : ''}
        diffuseColor.rgb = mix(diffuseColor.rgb, blanca, a * hay * .92); relieve = mix(relieve, fina * r * .12, a * hay); }`);
  };
  m.customProgramCacheKey = () => `${k ? k() : ''}-nieve${huecos}${clave}`; return m;
}
