// Pantalla completa para las tres ciudades. Entra sola al empezar a jugar y recuerda si se ha quitado con el botón.
const CLAVE = 'esto-completa';
export const quiere = () => { try { return localStorage.getItem(CLAVE) !== 'no'; } catch { return true; } };
export const prefiere = (si) => { try { localStorage.setItem(CLAVE, si ? 'si' : 'no'); } catch { /* sin memoria */ } };
export const llena = () => !!(document.fullscreenElement ?? document.webkitFullscreenElement);
async function entra() {
  const e = document.documentElement, pide = e.requestFullscreen ?? e.webkitRequestFullscreen; if (!pide) return false;
  try { await pide.call(e, { navigationUI: 'hide' }); } catch { return false; } // hay visores que no dan permiso
  navigator.keyboard?.lock?.(['Escape'])?.catch?.(() => {}); return true; // donde se puede, Esc sigue cerrando menús; para salir se deja apretada
}
/** El botón y la tecla F. Devuelve false si el navegador no deja. */
export async function cambia() { if (llena()) { prefiere(false); await (document.exitFullscreen ?? document.webkitExitFullscreen).call(document); return true; } prefiere(true); return entra(); }
/** Al pulsar Continuar o Nueva partida. Si no se puede, el juego empieza igual y no se molesta. */
export function alJugar() { if (quiere() && !llena() && !new URLSearchParams(location.search).has('prueba')) entra(); }
