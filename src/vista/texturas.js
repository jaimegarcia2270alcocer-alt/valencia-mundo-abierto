// Texturas dibujadas por código: fachadas valencianas, cultivos y agua.
import * as THREE from 'three';

function lienzo(ancho, alto) {
  const c = document.createElement('canvas');
  c.width = ancho; c.height = alto;
  return [c, c.getContext('2d')];
}

function repetida(c) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Cada fachada es un mosaico de 4 huecos por 4 plantas; el borde izquierdo siempre es pared lisa.
const HUECOS = 4, PLANTAS = 4, L = 128;
const TOLDOS = ['#2f6b4f', '#b5533c', '#d9b25f', '#3d5f8a'];

function fachada(pintarHueco, pared = '#ffffff') {
  const [c, g] = lienzo(HUECOS * L, PLANTAS * L);
  g.fillStyle = pared;
  g.fillRect(0, 0, c.width, c.height);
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
    g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, 0, L, 5);
    g.fillStyle = '#e9e4da'; g.fillRect(24, 22, 80, 100);
    cristal(g, 29, 27, 34, 92, i + j); cristal(g, 66, 27, 34, 92, i * 2 + j);
    if ((i * 3 + j * 5) % 4 === 0) { g.fillStyle = TOLDOS[(i + j) % 4]; g.fillRect(20, 18, 88, 40); }
    else if ((i + j * 3) % 3 === 0) { g.fillStyle = '#d8d2c4'; g.fillRect(29, 27, 71, 30 + 10 * (i % 3)); }
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(12, 120, 104, 8);
    g.fillStyle = '#3d4247'; g.fillRect(12, 84, 104, 3);
    for (let x = 12; x <= 114; x += 6) g.fillRect(x, 84, 2, 38);
  });
  const ladrillo = (() => {
    const t = fachada((g, i, j) => {
      g.fillStyle = 'rgba(70,25,10,.13)';
      for (let y = 0; y < L; y += 6) { g.fillRect(0, y, L, 1); for (let x = (y / 6) % 2 * 6; x < L; x += 12) g.fillRect(x, y, 1, 6); }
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
  return { balcon, ladrillo, moderna, oficina, nave, bajos };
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
