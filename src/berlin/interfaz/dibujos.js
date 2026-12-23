// Dibujos planos de los que salen los iconos de metal de Berlín (tools/iconos.mjs berlin y tools/iconos.py). El juego no los carga. Todo propio.
const T = '#17170f';
const p = (f, d, w = 1.1) => `<path fill="${f}" stroke="${T}" stroke-width="${w}" d="${d}"/>`, s = (d, o = 0.25) => `<path fill="#000" fill-opacity="${o}" stroke="none" d="${d}"/>`, l = (d, o = 0.4) => `<path fill="#fff" fill-opacity="${o}" stroke="none" d="${d}"/>`;
const c = (f, x, y, r, w = 1.1) => `<circle fill="${f}" stroke="${T}" stroke-width="${w}" cx="${x}" cy="${y}" r="${r}"/>`, r = (f, d, w = 1.4) => `<path fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;

export const DIBUJOS = {
  ladrillo: p('#b5532e', 'M2 20h13v8H2z') + p('#c4623a', 'M17 20h13v8H17z') + p('#a8482a', 'M9 10h14v8H9z') + l('M9 10h14v2H9zM2 20h13v2H2zM17 20h13v2H17z', 0.2) + s('M13 13h6v2.500h-6z', 0.3),
  dinero: c('#d8a63a', 16, 16, 13) + r('#7a5414', 'M16 5.500a10.500 10.500 0 100 21 10.500 10.500 0 000-21z', 1.2) + p('#7a5414', 'M10 22V10h3l3 5 3-5h3v12h-3v-7l-3 4.500L13 15v7z', 0),
  cigarro: p('#e9e2cf', 'M3 13h17v6H3z') + p('#c98a3c', 'M20 13h8v6h-8z') + p('#c5301d', 'M1.500 13H5v6H1.500z') + r('#b9bdb9', 'M5 10c-3-3 3-4 0-8', 2) + p('#e9e2cf', 'M8 22h14v5H8z') + p('#c98a3c', 'M22 22h7v5h-7z'),
  pan: p('#c07a34', 'M2 21q0-11 14-11t14 11q0 5-4 5H6q-4 0-4-5z') + r('#f0d49a', 'M9 13l3 6M15 12l3 6.500M21 13l3 6', 2),
  carbon: p('#33363a', 'M3 27l3-9 6-3 5 4-2 8z') + p('#45494e', 'M14 27l2-9 7-2 6 6-2 5z') + p('#2a2c2f', 'M9 16l4-9 8-1 4 6-4 5-8 1z') + l('M13 7l8-1-3 5zM6 18l6-3-1 5zM16 18l7-2-4 5z', 0.28),
  estrella: p('#b8332a', 'M16 2l4.200 9.300 10 1.100-7.500 6.800 2.100 10L16 24l-8.800 5.200 2.100-10L1.800 12.400l10-1.100z') + l('M16 2l4.200 9.300L16 16zM1.800 12.400l10-1.100L16 16zM7.200 29.200l2.100-10L16 16z', 0.18),
  capitolio: p('#d8d2c0', 'M3 26h26v3H3zM5 14h22v3H5z') + p('#c9c2ae', 'M6 17h3v9H6zM11.500 17h3v9h-3zM17.500 17h3v9h-3zM23 17h3v9h-3z') + p('#5f86a8', 'M9 14q0-8 7-8t7 8z') + p('#d8d2c0', 'M15 2h2v4h-2z', 0.8),
  hilos: p('#8a6a3c', 'M8 3h16v4H8zM8 25h16v4H8z') + p('#a83a30', 'M10 7h12v18H10z') + r('#e0897a', 'M10 11l12 3M10 15l12 3M10 19l12 3', 1.3) + r('#a83a30', 'M22 22q7-2 6 5', 1.6),
  miedo: p('#d9d6c8', 'M2 16q14-15 28 0-14 15-28 0z') + c('#4d6f8a', 16, 16, 6.500) + c('#17191b', 16, 16, 3, 0) + c('#ffffff', 18, 14, 1.2, 0),
  pico: r('#8a6a3c', 'M16 8v21', 3.200) + p('#8d979d', 'M2 13Q8 3 16 3t14 10Q22 8.500 16 8.500T2 13z') + l('M4 11Q10 4.500 16 4.500T26 9Q20 6 16 6T4 11z', 0.4),
  llana: p('#a9b2b6', 'M2 25l14-13 6 6-9 10z') + r('#6b757b', 'M19 15l4-4', 2.400) + p('#8a5a2c', 'M21 9l5-6 4 4-6 5z') + l('M2 25l14-13 1.500 1.500z', 0.5),
  casa: p('#cdbb92', 'M5 12h22v17H5z') + p('#8f3f2b', 'M3 13l5-9h16l5 9z') + p('#3f5a6c', 'M8 16h4v4H8zM14 16h4v4h-4zM20 16h4v4h-4zM8 23h4v4H8zM20 23h4v4h-4z', 0.8) + p('#4a3424', 'M13.500 22.500h5V29h-5z') + p('#7a4a3a', 'M21 3h3v4h-3z', 0.8),
  permiso: p('#e6dcc0', 'M5 2h16l6 6v22H5z') + p('#c5bb9c', 'M21 2v6h6z') + r('#6f6853', 'M9 11h12M9 15h14M9 19h9', 1.5) + c('#a83a30', 21, 24, 4) + r('#f0c8bd', 'M19 24l1.500 1.500L23 22.500', 1.3),
  barrio: p('#d9cda6', 'M2 7l9-4 10 4 9-4v22l-9 4-10-4-9 4z') + s('M11 3l10 4v22l-10-4z', 0.18) + r('#a83a30', 'M6 22l6-6 6 3 7-9', 2) + p('#5d8a56', 'M5 9l4-2v5l-4 2z', 0.6),
  bola: r('#6b757b', 'M3 29h13M6 29V4h15v5', 2.600) + r('#6b757b', 'M6 10l6-6', 2) + r('#2a2c2f', 'M21 9v5', 1.6) + c('#454a52', 21, 20.500, 7) + l('M17 17q3-4 6-2.500-4 .5-5 4z', 0.4),
  diario: p('#e6dcc0', 'M3 5h22v23H3z') + p('#cfc4a2', 'M25 10h4v15q0 3-4 3z') + p('#2a2620', 'M6 8h16v3.500H6z', 0) + p('#8a8470', 'M6 14h8v7H6z', 0.6) + r('#6f6853', 'M16.500 15H22M16.500 18H22M16.500 21H22M6 24.500h16', 1.3),
  despacho: p('#7a4f2a', 'M2 13h28v4H2z') + p('#69421f', 'M4 17h8v12H4zM20 17h8v12h-8z') + p('#c79a3e', 'M7 20h2v1.500H7zM23 20h2v1.500h-2z', 0) + p('#2f6b46', 'M8 5h9l2 4H6z') + r('#c79a3e', 'M12.500 9v4', 1.6) + p('#e6dcc0', 'M20 10l7-1 .5 4H21z', 0.7),
  balanza: r('#c79a3e', 'M16 4v23M5 8h22', 2.200) + p('#8a6a3c', 'M9 27h14v3H9z') + r('#8d8a7a', 'M6 8L2.500 18M6 8l3.500 10M26 8l-3.500 10M26 8l3.500 10', 1) + p('#5f86a8', 'M1.500 18h9q-1 5-4.500 5t-4.500-5z') + p('#b8432f', 'M21.500 18h9q-1 5-4.500 5t-4.500-5z') + c('#c79a3e', 16, 5, 2.200, 0.8),
  plan: p('#d8d2c0', 'M2 3h28v26H2z') + p('#5f86a8', 'M6 18h4v8H6z', 0.8) + p('#c79a3e', 'M12 14h4v12h-4z', 0.8) + p('#b8432f', 'M18 9h4v17h-4z', 0.8) + r('#2a2620', 'M5 14l7-5 6-1 8-4', 1.6),
  aguja: r('#b9c2c6', 'M27 4L10 24', 2.600) + r('#a83a30', 'M27 5Q17 2 14 9t-7 5q-6 2-3 9t13 5', 1.8) + p('#b9c2c6', 'M10 22l-4 7 6-5z', 0.6),
  sobre: p('#d9c89a', 'M2 7h28v19H2z') + r('#7a6a44', 'M2 7l14 11L30 7M2 26l10-11M30 26L20 15', 1.4) + c('#a83a30', 16, 18, 3.200),
};
