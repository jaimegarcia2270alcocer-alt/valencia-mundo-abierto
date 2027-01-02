// Texturas dibujadas por código: fachadas valencianas, cultivos y agua.
import * as THREE from 'three';

function lienzo(ancho, alto, leer = false) {
  const c = document.createElement('canvas');
  c.width = ancho; c.height = alto;
  return [c, c.getContext('2d', { willReadFrequently: leer })];
}

function repetida(c) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

// Cada fachada es un mosaico de 4 huecos por 4 plantas; el borde izquierdo siempre es pared lisa.
const HUECOS = 4, PLANTAS = 4, L = 128, FINO = 2;
const TOLDOS = ['#2f6b4f', '#b5533c', '#d9b25f', '#3d5f8a'];

function fachada(pintarHueco, pared = '#ffffff') {
  const [c, g] = lienzo(HUECOS * L * FINO, PLANTAS * L * FINO);
  g.scale(FINO, FINO);
  g.fillStyle = pared;
  g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 90; i++) { const x = (i * 71) % 512, y = (i * 137) % 512; g.fillStyle = i % 2 ? 'rgba(90,60,30,.05)' : 'rgba(255,255,255,.10)'; g.fillRect(x, y, 5 + (i % 7) * 6, 20 + (i % 5) * 16); }
  for (let i = 0; i < HUECOS; i++) for (let j = 0; j < PLANTAS; j++) {
    g.save();
    g.translate(i * L, j * L);
    pintarHueco(g, i, j);
    g.restore();
  }
  return repetida(c);
}

function cristal(g, x, y, w, h, tono = 0) {
  const d = g.createLinearGradient(x, y, x + w * 0.4, y + h);
  d.addColorStop(0, ['#6d8796', '#5b7383', '#7f98a4'][tono % 3]);
  d.addColorStop(1, '#2b3a45');
  g.fillStyle = d;
  g.fillRect(x, y, w, h);
}

export function fachadas() {
  const balcon = fachada((g, i, j) => {
    const madera = ['#4f6b4a', '#7a5236', '#8c8478', '#3f5c66'][(i + j) % 4], s = (i * 3 + j * 5) % 4;
    g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, 0, L, 3); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(0, 3, L, 4); // imposta
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(27, 20, 80, 100); g.fillStyle = '#efe8da'; g.fillRect(24, 17, 80, 103); // recercado con su sombra
    g.fillStyle = '#20282e'; g.fillRect(31, 24, 66, 96); cristal(g, 34, 28, 28, 90, i + j); cristal(g, 66, 28, 28, 90, i * 2 + j);
    g.fillStyle = '#e8e0d0'; for (const y of [54, 84]) g.fillRect(34, y, 60, 2.5); g.fillRect(62.5, 28, 3, 92); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(31, 24, 66, 6);
    if (s === 0) { g.fillStyle = TOLDOS[(i + j) % 4]; g.fillRect(20, 15, 88, 40); g.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 26; x < 108; x += 16) g.fillRect(x, 15, 7, 40); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(24, 55, 84, 7); }
    else if (s === 1 || s === 2) for (const x of s === 1 ? [31, 65] : [12, 98]) { g.fillStyle = madera; g.fillRect(x, 24, 32 - (s === 2 ? 14 : 0), 96); g.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 28; y < 118; y += 5) g.fillRect(x + 3, y, 26 - (s === 2 ? 14 : 0), 1.6); } // mallorquinas
    else { g.fillStyle = '#d8d2c4'; g.fillRect(34, 28, 60, 34); g.fillStyle = 'rgba(0,0,0,.13)'; for (let y = 32; y < 62; y += 4) g.fillRect(34, y, 60, 1); }
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(12, 121, 104, 7); g.fillStyle = '#2e3336'; g.fillRect(12, 82, 104, 3); g.fillRect(12, 116, 104, 2.5);
    for (let x = 12; x <= 114; x += 5) g.fillRect(x, 82, 1.4, 36);
    if (s === 3) { g.fillStyle = '#5a8a3e'; for (let x = 18; x < 60; x += 9) { g.beginPath(); g.arc(x, 80, 5, 0, 7); g.fill(); } g.fillStyle = '#c8412f'; for (let x = 20; x < 60; x += 12) g.fillRect(x, 76, 3, 3); } // geranios
  });
  const ladrillo = (() => {
    const t = fachada((g, i, j) => {
      g.fillStyle = 'rgba(70,25,10,.13)';
      for (let y = 0; y < L; y += 6) { g.fillRect(0, y, L, 1); for (let x = (y / 6) % 2 * 6; x < L; x += 12) g.fillRect(x, y, 1, 6); }
      g.fillStyle = '#e6dfd0'; g.fillRect(0, 0, L, 9); g.fillStyle = 'rgba(40,20,10,.38)'; g.fillRect(0, 9, L, 3); // el canto del forjado
      g.fillStyle = '#f0ebe0'; g.fillRect(30, 26, 68, 74);
      cristal(g, 35, 31, 27, 64, i + j); cristal(g, 66, 31, 27, 64, i + j * 2);
      if ((i + j * 2) % 3 === 0) { g.fillStyle = '#e2dccd'; g.fillRect(35, 31, 58, 36); }
      g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(30, 100, 68, 5);
    });
    return t;
  })();
  const moderna = fachada((g, i, j) => {
    cristal(g, 14, 40, 114, 62, i + j);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(70, 40, 3, 62);
    g.fillStyle = 'rgba(190,215,225,.5)'; g.fillRect(8, 78, 120, 34);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 112, L, 6);
  });
  const oficina = fachada((g, i, j) => {
    for (let k = 0; k < 3; k++) cristal(g, 6 + k * 41, 14, 37, 88, i + j + k);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 104, L, 3);
  });
  const nave = fachada((g) => {
    g.fillStyle = 'rgba(0,0,0,.07)';
    for (let x = 0; x < L; x += 16) g.fillRect(x, 0, 6, L);
  });
  const bajos = fachada((g, i, j) => {
    const tipo = (i + j * 2) % 4;
    g.fillStyle = '#a59c8d'; g.fillRect(0, 108, L, 20);
    if (tipo === 3) { // portal
      g.fillStyle = '#5a3b26'; g.fillRect(40, 34, 50, 94);
      cristal(g, 46, 40, 18, 60, 1); cristal(g, 67, 40, 18, 60, 2);
    } else { // tienda
      cristal(g, 12, 36, 104, 76, tipo);
      g.fillStyle = [TOLDOS[(i + j) % 4], '#34383d', TOLDOS[(i * 3 + j + 1) % 4]][tipo]; g.fillRect(8, 16, 112, 22);
      g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(28, 24, 40 + 10 * tipo, 6);
    }
  });
  // cubiertas: se miden en metros (8 m por repetición)
  const plana = (n, pinta) => { const [c, g] = lienzo(512, 512); g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512); pinta(g, n); return repetida(c); };
  const teja = plana(0, (g) => {
    for (let x = 0; x < 512; x += 16) { const d = g.createLinearGradient(x, 0, x + 16, 0); d.addColorStop(0, 'rgba(60,20,5,.5)'); d.addColorStop(0.35, 'rgba(255,255,255,0)'); d.addColorStop(0.6, 'rgba(255,240,220,.18)'); d.addColorStop(1, 'rgba(60,20,5,.4)'); g.fillStyle = d; g.fillRect(x, 0, 16, 512); }
    for (let y = 0; y < 512; y += 22) for (let x = 0; x < 512; x += 16) { const k = (Math.sin(x * 12.98 + y * 78.2) * 43758.5) % 1; g.fillStyle = `rgba(${k > 0 ? '255,225,190' : '70,30,15'},${Math.abs(k) * 0.24})`; g.fillRect(x, y, 16, 22); g.fillStyle = 'rgba(50,20,8,.32)'; g.fillRect(x, y, 16, 2.4); }
  });
  const terraza = plana(0, (g) => { // rasilla con juntas y charcos secos
    for (let y = 0; y < 512; y += 16) for (let x = 0; x < 512; x += 32) { const k = Math.abs((Math.sin(x * 3.1 + y * 17.7) * 9371.3) % 1); g.fillStyle = `rgba(80,40,20,${k * 0.16})`; g.fillRect(x, y, 32, 16); }
    g.fillStyle = 'rgba(90,60,40,.22)'; for (let y = 0; y < 512; y += 16) g.fillRect(0, y, 512, 1.5); for (let x = 0; x < 512; x += 32) g.fillRect(x, 0, 1.5, 512);
    for (let i = 0; i < 16; i++) { const x = (i * 197) % 460, y = (i * 311) % 460, d = g.createRadialGradient(x + 30, y + 30, 4, x + 30, y + 30, 46); d.addColorStop(0, 'rgba(70,50,35,.24)'); d.addColorStop(1, 'rgba(70,50,35,0)'); g.fillStyle = d; g.fillRect(x - 20, y - 20, 100, 100); }
  });
  const medianera = fachada((g, i, j) => { // pared lateral: lisa, con el canto de cada piso y dos columnas de ventanas, la del baño y la de una habitación
    g.fillStyle = 'rgba(255,255,255,.32)'; g.fillRect(0, 0, L, 8); g.fillStyle = 'rgba(40,25,15,.26)'; g.fillRect(0, 8, L, 2.5);
    const ventana = (x, y, w, h, hojas) => {
      g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x - 4, y + 4, w + 12, h + 6); g.fillStyle = '#ece5d6'; g.fillRect(x - 5, y - 5, w + 10, h + 10); g.fillStyle = '#d3cab8'; g.fillRect(x - 8, y + h + 4, w + 16, 5);
      for (let k = 0; k < hojas; k++) cristal(g, x + (w / hojas) * k + (k ? 2 : 0), y, w / hojas - (hojas > 1 ? 2 : 0), h, i + j + k);
    };
    if (i === 1) ventana(48, 40, 26, 34, 1); else if (i === 3) { ventana(36, 34, 54, 58, 2); if ((j * 5) % 4 === 1) { g.fillStyle = '#ddd6c6'; g.fillRect(36, 34, 54, 30); g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 38; y < 64; y += 4) g.fillRect(36, y, 54, 1); } }
  });
  return { balcon, ladrillo, moderna, oficina, nave, bajos, teja, terraza, medianera };
}

/** Un bancal de cada cultivo; se repite cada 8 metros. */
export function cultivos() {
  const hileras = (tierra, verdes, ancho, alto) => {
    const [c, g] = lienzo(256, 256);
    g.fillStyle = tierra; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.06)'; g.fillRect((i * 97) % 256, (i * 61) % 256, 5, 3); }
    for (let x = 0; x < 256; x += ancho) for (let y = 0; y < 256; y += alto) {
      g.fillStyle = verdes[(x * 7 + y * 3) % verdes.length];
      g.beginPath(); g.ellipse(x + ancho / 2, y + alto / 2, ancho * 0.32, alto * 0.46, 0, 0, 7); g.fill();
    }
    return repetida(c);
  };
  const arrozal = (() => { // agua con matas
    const [c, g] = lienzo(256, 256);
    g.fillStyle = '#7fa3a0'; g.fillRect(0, 0, 256, 256);
    for (let x = 6; x < 256; x += 16) for (let y = 6; y < 256; y += 16) { g.fillStyle = (x + y) % 3 ? '#8fb34a' : '#a9c45c'; g.fillRect(x + (y % 5), y, 7, 9); }
    return repetida(c);
  })();
  return [hileras('#8a6a45', ['#6f9e3c', '#86b04a', '#5d8b35', '#a3b84f'], 32, 32), hileras('#a07a4c', ['#8f7a4a', '#977f4f'], 64, 64), hileras('#7d6a42', ['#5f9a4a', '#73ab52'], 21.34, 256), arrozal];
}

export function ondas() {
  const [c, g] = lienzo(256, 256), d = g.createImageData(256, 256), T = Math.PI * 2 / 256;
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const a = Math.cos((x * 3 + y * 2) * T) + Math.cos((x * -2 + y * 5) * T) * 0.7 + Math.cos((x * 7 + y * -3) * T) * 0.4, i = (y * 256 + x) * 4;
    const b = Math.cos((x * 2 - y * 4) * T) + Math.cos((x * 5 + y * 3) * T) * 0.6;
    d.data.set([128 + a * 22, 128 + b * 24, 235, 255], i);
  }
  g.putImageData(d, 0, 0);
  const t = repetida(c); t.colorSpace = THREE.NoColorSpace;
  return t;
}

/** Junta todas las texturas de edificios y cultivos en una pila, para dibujar cada cuadro de ciudad de una sola vez. La capa 0 es lisa. */
export function pila(lado) {
  const f = fachadas(), n = ['liso', ...Object.keys(f), ...cultivos().map((t, i) => { f[`cultivo${i}`] = t; return `cultivo${i}`; })], datos = new Uint8Array(lado * lado * 4 * n.length).fill(255), g = lienzo(lado, lado, true)[1];
  n.slice(1).forEach((k, i) => {
    g.setTransform(1, 0, 0, -1, 0, lado); g.drawImage(f[k].image, 0, 0, lado, lado); // boca abajo, como las guarda la tarjeta
    datos.set(g.getImageData(0, 0, lado, lado).data, (i + 1) * lado * lado * 4); f[k].dispose();
  });
  const t = new THREE.DataArrayTexture(datos, lado, lado, n.length);
  Object.assign(t, { format: THREE.RGBAFormat, colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 16, needsUpdate: true });
  return { textura: t, capa: Object.fromEntries(n.map((k, i) => [k, i])) };
}
