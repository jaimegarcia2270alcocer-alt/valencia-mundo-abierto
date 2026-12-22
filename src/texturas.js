// Texturas dibujadas por código: suelo de la zona y fachadas.
import * as THREE from 'three';
import { puntos } from './mapa.js';

const MARGEN = 60;

function lienzo(ancho, alto) {
  const c = document.createElement('canvas');
  c.width = ancho; c.height = alto;
  return [c, c.getContext('2d')];
}

/** Vista aérea de la zona: césped, caminos, plazas, aceras y asfalto. */
export function dibujarSuelo(zona, ancho) {
  const [oeste, sur, este, norte] = zona.limite.map((v) => v / 10);
  const escala = ancho / (este - oeste + MARGEN * 2);
  const [c, g] = lienzo(ancho, Math.round((norte - sur + MARGEN * 2) * escala));
  const X = (x) => (x - oeste + MARGEN) * escala, Y = (y) => (norte + MARGEN - y) * escala;
  g.fillStyle = '#b9aa8d';
  g.fillRect(0, 0, c.width, c.height);
  const area = (lista, color) => {
    g.fillStyle = color;
    g.beginPath();
    for (const poligono of lista) {
      for (const anillo of poligono) {
        puntos(anillo).forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
        g.closePath();
      }
    }
    g.fill('evenodd');
  };
  area(zona.campus, '#b8b3a8');
  area(zona.tierra, '#c8ac82');
  area(zona.plaza, '#d6cab4');
  area(zona.parque, '#86a558');
  area(zona.cesped, '#6f9a48');
  area(zona.campo, '#8f8f4c');
  area(zona.pista, '#b5694a');
  g.lineCap = g.lineJoin = 'round';
  for (const [linea, grosor, bici] of zona.caminos) {
    g.strokeStyle = bici ? '#b0604c' : '#cdbb98';
    g.lineWidth = (grosor / 10) * escala;
    g.beginPath();
    puntos(linea).forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
    g.stroke();
  }
  area(zona.aceras, '#aea492');
  area(zona.asfalto, '#4b4c50');
  return c;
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
  // ---- UPV ----
  const vera = fachada((g, i, j) => {
    g.fillStyle = 'rgba(90,70,40,.10)';
    for (let x = 0; x < L; x += 7) g.fillRect(x, 0, 3, L);
    g.fillStyle = 'rgba(60,45,30,.25)'; g.fillRect(0, 0, L, 3);
    const lamas = (i + j) % 3;
    if (lamas < 2) {
      g.fillStyle = '#5d4a40'; g.fillRect(14, 44, 114, 44);
      g.fillStyle = '#8f7c6c'; for (let y = 47; y < 88; y += 7) g.fillRect(14, y, 114, 3);
    } else { cristal(g, 14, 44, 114, 40, i + j); g.fillStyle = '#6b1f2a'; g.fillRect(14, 82, 114, 7); g.fillRect(70, 44, 4, 40); }
    g.fillStyle = 'rgba(205,198,184,1)'; g.fillRect(0, 0, 11, L);
    g.fillStyle = 'rgba(40,30,20,.4)'; g.fillRect(11, 0, 3, L);
  });
  const porche = fachada((g, i) => {
    g.fillStyle = '#3a302b'; g.fillRect(0, 0, L, L);
    cristal(g, 18, 30, 104, 80, i); g.fillStyle = '#6b1f2a'; g.fillRect(18, 24, 104, 8); g.fillRect(68, 30, 4, 80); g.fillRect(18, 108, 104, 12);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(12, 0, 116, 26);
    g.fillStyle = '#c9c0ae'; g.fillRect(0, 0, 13, L);
  });
  const piedra = fachada((g, i, j) => {
    g.fillStyle = 'rgba(80,60,40,.14)';
    for (let y = 0; y < L; y += 21) { g.fillRect(0, y, L, 1.5); for (let x = (y / 21) % 2 * 32; x < L; x += 64) g.fillRect(x, y, 1.5, 21); }
    if ((i + j) % 4 !== 3) cristal(g, 20, 48, 100, 30, i + j);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(20, 45, 100, 4);
  });
  const cristalera = fachada((g, i, j) => {
    const d = g.createLinearGradient(0, 0, L, L);
    d.addColorStop(0, '#f2fbff'); d.addColorStop(0.5, ['#a5bccb', '#b4c9d6', '#97b0c1'][(i * 2 + j) % 3]); d.addColorStop(1, '#6f8a9c');
    g.fillStyle = d; g.fillRect(0, 0, L, L);
    g.fillStyle = 'rgba(30,40,48,.7)'; g.fillRect(0, 0, L, 5); g.fillRect(0, 62, L, 2); g.fillRect(0, 0, 4, L); g.fillRect(63, 0, 3, L);
    g.fillStyle = 'rgba(20,30,40,.35)'; g.fillRect(0, 100, L, 28);
  });
  const panel = fachada((g, i, j) => {
    g.fillStyle = 'rgba(0,0,0,.2)';
    for (let k = 0; k < L; k += 32) { g.fillRect(k, 0, 1.5, L); g.fillRect(0, k, L, 1.5); }
    if (i === 2 && j !== 1) { cristal(g, 34, 34, 62, 40, j); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(34, 53, 62, 2); }
  });
  const celosia = fachada((g) => {
    g.fillStyle = '#4b5054'; g.fillRect(0, 0, L, L);
    g.strokeStyle = '#ffffff'; g.lineWidth = 6;
    for (let x = 0; x < L; x += 32) for (let y = 0; y < L; y += 32) { g.beginPath(); g.arc(x + 16, y + 16, 13, 0, 7); g.stroke(); g.strokeRect(x, y, 32, 32); }
  });
  const biblioteca = fachada((g, i) => {
    g.fillStyle = 'rgba(120,80,60,.12)'; for (let x = 0; x < L; x += 16) g.fillRect(x, 0, 2, L);
    g.fillStyle = 'rgba(60,40,30,.25)'; g.fillRect(0, 0, L, 3);
    if (i % 2) { cristal(g, 0, 6, L, 116, i); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(62, 6, 3, 116); g.fillRect(0, 62, L, 3); }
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
  return { balcon, ladrillo, moderna, oficina, nave, bajos, vera, porche, piedra, cristal: cristalera, panel, celosia, biblioteca };
}
