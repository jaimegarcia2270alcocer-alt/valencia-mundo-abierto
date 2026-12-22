// Dibuja la fachada del Ayuntamiento de València como un grabado de periódico (dibujo propio, sin foto de base).
// Uso: node tools/ayuntamiento.mjs   → escribe src/interfaz/fotos/ayuntamiento.jpg
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(`${execSync('npm root -g').toString().trim()}/`)('playwright');
const T = '#1c1712', P = '#eadfc4', o = [], R = (x, y, w, h, f = P, g = 2) => o.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${T}" stroke-width="${g}"/>`);
const D = (d, f = 'none', g = 2) => o.push(`<path d="${d}" fill="${f}" stroke="${T}" stroke-width="${g}" stroke-linejoin="round"/>`);
const raya = (x, y, w, h, paso = 5, g = 1, a = 0.7) => { let d = ''; for (let i = 0; i <= h; i += paso) d += `M${x} ${y + i}h${w}`; o.push(`<path d="${d}" stroke="${T}" stroke-width="${g}" opacity="${a}"/>`); };
const ventana = (x, y, w, h, arco) => { R(x - 5, y - 4, w + 10, h + 8, P, 1.5); D(arco ? `M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}z` : `M${x} ${y}h${w}v${h}h${-w}z`, 'url(#v)', 1.5); D(`M${x + w / 2} ${y}V${y + h}M${x} ${y + h * 0.45}h${w}`, 'none', 1.5); if (!arco) D(`M${x - 8} ${y - 5}l${w / 2 + 8} -10l${w / 2 + 8} 10z`, P, 1.5); };
const balcon = (x, y, w) => { R(x, y, w, 4, P, 1.5); for (let i = 3; i < w; i += 6) D(`M${x + i} ${y - 16}V${y}`, 'none', 1.3); D(`M${x} ${y - 16}h${w}`, 'none', 2.4); };
const cupula = (c, y, w, h) => { D(`M${c - w} ${y}C${c - w} ${y - h * 0.75} ${c - w * 0.35} ${y - h} ${c} ${y - h}S${c + w} ${y - h * 0.75} ${c + w} ${y}z`, 'url(#c)', 2.5); for (const k of [-0.6, -0.2, 0.2, 0.6]) D(`M${c + w * k} ${y}Q${c + w * k * 0.9} ${y - h * 0.65} ${c} ${y - h}`, 'none', 1.5); R(c - 7, y - h - 16, 14, 18); D(`M${c - 9} ${y - h - 16}L${c} ${y - h - 32}l9 16zM${c} ${y - h - 32}v-16`, P, 2); };
// alas de tres plantas
for (const s of [0, 1]) { const x = s ? 566 : 114; R(x, 270, 220, 250); raya(x, 430, 220, 90, 11, 1.4, 0.8); R(x - 4, 258, 228, 13); for (let i = 0; i < 224; i += 12) R(x + i - 2, 243, 7, 15, P, 1.2); D(`M${x - 4} 242h228`, 'none', 3); R(x, 420, 220, 9); for (let i = 0; i < 4; i++) { const v = (s ? 584 : 156) + i * 42; ventana(v, 288, 25, 38); ventana(v, 354, 25, 58); balcon(v - 7, 417, 39); ventana(v, 446, 25, 62, true); } }
// torres de las esquinas, con cúpula
for (const x of [44, 756]) { R(x, 214, 100, 306); raya(x, 430, 100, 90, 11, 1.4, 0.8); R(x - 6, 204, 112, 12); R(x + 8, 156, 84, 48); for (let i = 0; i < 3; i++) ventana(x + 18 + i * 24, 168, 14, 30, true); R(x + 2, 148, 96, 9); cupula(x + 50, 148, 40, 56); ventana(x + 36, 240, 28, 60); ventana(x + 36, 340, 28, 70); balcon(x + 24, 417, 52); ventana(x + 36, 446, 28, 62, true); for (const k of [8, 84]) R(x + k, 220, 8, 200, P, 1.3); }
// cuerpo central con columnas, balcón corrido y puerta
R(330, 236, 240, 284); raya(330, 430, 240, 90, 11, 1.4, 0.8); R(322, 222, 256, 15); for (let i = 0; i < 252; i += 12) R(324 + i, 206, 7, 16, P, 1.2); D('M322 205h256', 'none', 3);
for (let i = 0; i < 3; i++) { ventana(364 + i * 70, 258, 32, 44); ventana(364 + i * 70, 330, 32, 78, true); }
for (const x of [336, 412, 482, 552]) { R(x, 250, 13, 160, P, 1.8); D(`M${x + 4} 254v152M${x + 9} 254v152`, 'none', 1); R(x - 3, 242, 19, 9); R(x - 3, 409, 19, 8); }
R(316, 420, 268, 9); balcon(318, 418, 264);
for (let i = 0; i < 3; i++) ventana(360 + i * 70, 446, 40, 74, true);
// remate, torre del reloj y campanas
D('M362 205V178q88 -34 176 0V205z', P, 2.5); D('M436 200v-20q14 -8 28 0v20q-14 9 -28 0z', 'url(#v)', 1.6); D('M380 200q24 -26 48 -8M520 200q-24 -26 -48 -8', 'none', 2);
R(410, 98, 80, 72); R(402, 90, 96, 9); R(404, 165, 92, 8); o.push(`<circle cx="450" cy="133" r="25" fill="${P}" stroke="${T}" stroke-width="4"/><circle cx="450" cy="133" r="19" fill="none" stroke="${T}" stroke-width="1.2"/>`); D('M450 133V117M450 133l11 6', 'none', 3);
for (const x of [422, 446, 470]) R(x, 54, 8, 36, P, 1.6); D('M430 60a8 8 0 0 1 16 0v30h-16zM454 60a8 8 0 0 1 16 0v30h-16z', 'url(#v)', 1.2); R(414, 47, 72, 8); D('M418 47q32 -36 64 0z', 'url(#c)', 2.4); D('M450 29V3', 'none', 2.5); D('M450 4h26v13h-26z', P, 1.6); D('M450 8h26M450 13h26', 'none', 1.4);
// plaza: suelo, farolas, palmeras y gente
D('M0 520h900', 'none', 4); raya(0, 528, 900, 72, 9, 1.2, 0.45);
for (const x of [24, 300, 600, 876]) { D(`M${x} 560V430M${x - 14} 440h28`, 'none', 4); for (const k of [-14, 14]) o.push(`<circle cx="${x + k}" cy="432" r="7" fill="${P}" stroke="${T}" stroke-width="2"/>`); }
for (const x of [196, 706]) { D(`M${x} 556q4 -70 0 -120`, 'none', 7); for (const [a, b] of [[-46, 6], [-40, -20], [-18, -36], [18, -36], [40, -20], [46, 6]]) D(`M${x} 436q${a * 0.6} ${b - 16} ${a} ${b + 12}q${-a * 0.4} -14 ${-a} ${-b - 12}`, T, 1); }
[80, 104, 262, 392, 418, 512, 640, 662, 820].forEach((x, i) => D(`M${x} ${560 + (i % 3) * 8}l-6 26h12zM${x} ${550 + (i % 3) * 8}a5 5 0 1 0 .1 0`, T, 1.5));
const cielo = Array.from({ length: 58 }, (_, i) => `M0 ${i * 9 + 3}h900`).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600"><defs><pattern id="v" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#4a4034"/><path d="M0 0L4 4M4 0L0 4" stroke="${T}" stroke-width="1.4"/></pattern><pattern id="c" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#9c8f76"/><path d="M0 3q3 3 6 0" stroke="${T}" fill="none"/></pattern><linearGradient id="l" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1c1712" stop-opacity=".22"/></linearGradient></defs><rect width="900" height="600" fill="#e2d6b8"/><path d="${cielo}" stroke="${T}" stroke-width="1" opacity=".28"/>${o.join('')}<rect width="900" height="600" fill="url(#l)"/></svg>`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 600 } });
await p.setContent(`<style>*{margin:0}body{background:#e2d6b8}</style>${svg}`); await p.locator('svg').evaluate((e) => { e.style.width = '660px'; e.style.height = '440px'; });
await p.screenshot({ path: new URL('../src/interfaz/fotos/ayuntamiento.jpg', import.meta.url).pathname, type: 'jpeg', quality: 82, clip: { x: 0, y: 0, width: 660, height: 440 } }); await b.close();
