// Mandos comunes a todas las pantallas: moverse con teclas, pantalla completa, esconder los mandos y tamaño según la pantalla. Lo pidió el autor jugando a Valencia.
const teclas = new Set(), marcha = { x: 0, z: 0, g: 0 }, si = (...l) => (l.some((k) => teclas.has(k)) ? 1 : 0), VALE = ['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
export function teclado(libre) {
  addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, select') || !libre()) return; if (VALE.includes(k)) { teclas.add(k); if (k.startsWith('arrow')) e.preventDefault(); } });
  addEventListener('keyup', (e) => teclas.delete(e.key.toLowerCase())); addEventListener('blur', () => teclas.clear());
}
/** Arranca y frena en una décima, sin tirón y sin seguir sola. Devuelve si la cámara se mueve. */
export function pasear(escena, dt) {
  const a = si('w', 'arrowup') - si('s', 'arrowdown'), b = si('d', 'arrowright') - si('a', 'arrowleft'), r = si('q') - si('e'), n = Math.hypot(a, b) || 1, f = 1 - Math.exp(-dt * (a || b || r ? 14 : 26));
  marcha.x += (a / n - marcha.x) * f; marcha.z += (b / n - marcha.z) * f; marcha.g += (r - marcha.g) * f; if (Math.abs(marcha.x) + Math.abs(marcha.z) + Math.abs(marcha.g) < .004) { marcha.x = marcha.z = marcha.g = 0; return false; }
  const c = escena.camara.position, t = escena.control.target, dx = t.x - c.x, dz = t.z - c.z, l = Math.hypot(dx, dz) || 1, v = c.distanceTo(t) * .9 * dt, x = ((dx * marcha.x - dz * marcha.z) / l) * v, z = ((dz * marcha.x + dx * marcha.z) / l) * v; c.x += x; t.x += x; c.z += z; t.z += z;
  const g = marcha.g * dt * 1.4; if (g) { const k = Math.cos(g), s = Math.sin(g), ox = c.x - t.x, oz = c.z - t.z; c.x = t.x + ox * k - oz * s; c.z = t.z + ox * s + oz * k; } return true;
}
/** Pantalla completa. Hay visores que no dan permiso: entonces devuelve por qué. */
export async function pantalla() { if (document.fullscreenElement) { await document.exitFullscreen(); return ''; } try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); return ''; } catch { return 'Este visor no deja llenar la pantalla. Pruebe con la tecla F11.'; } }
const CLAVE = 'bilbao-talla', T = { chico: .84, normal: 1, grande: 1.15 };
export const TALLAS = { auto: 'Automático', chico: 'Pequeños', normal: 'Normales', grande: 'Grandes' };
export function talla() { try { const v = localStorage.getItem(CLAVE); return T[v] ? v : 'auto'; } catch { return 'auto'; } }
export function ponTalla(v) { if (v) try { localStorage.setItem(CLAVE, v); } catch { /* sin memoria */ } document.documentElement.style.setProperty('--ui', innerWidth < 901 ? 1 : T[talla()] ?? (innerHeight < 700 ? .84 : innerHeight < 820 ? .9 : 1)); }
export const esconde = () => document.body.classList.toggle('limpio');
