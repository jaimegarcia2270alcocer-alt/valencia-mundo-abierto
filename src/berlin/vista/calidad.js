// Los niveles de dibujo de Berlín: los mismos cinco de Valencia, y un automático que se adapta al equipo.
import * as THREE from 'three';
import { Rincones } from '../../vista/calidad.js';
import { Cine } from '../../vista/cine.js';
import { ponRealista } from '../../vista/detalle.js';

/** px es la nitidez; ver, hasta dónde se dibuja lo pequeño. Nombre es lo que se lee en el menú. */
export const NIVELES = {
  baja: { nombre: 'Baja', px: 0.75, sombra: 0, ver: 240, gente: 0.3, plantas: 0.45 },
  media: { nombre: 'Media', px: 1.25, sombra: 2048, ver: 1000, gente: 0.8, plantas: 1, rincones: 1 },
  alta: { nombre: 'Alta', px: 1.5, sombra: 4096, ver: 1700, gente: 1, plantas: 1, cine: 1 },
  ultra: { nombre: 'Ultra', px: 2, sombra: 8192, ver: 3000, gente: 1.4, plantas: 1, cine: 1, hierba: [9, 130] },
  realista: { nombre: 'Realista', px: 2, sombra: 8192, ver: 3000, gente: 1.4, plantas: 1, cine: 2, hierba: [22, 190] },
};
const ORDEN = ['baja', 'media', 'alta'];

export class Calidad {
  constructor(vista) { this.v = vista; this.elegida = 'auto'; this.nivel = 'media'; this.a = NIVELES.media; this.fino = 1; this.espera = 3; this.suma = this.cuadros = 0; }
  primera() {
    let t = ''; try { const g = this.v.r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); t = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); } catch { /* sin nombre */ }
    return matchMedia('(pointer: coarse)').matches || /swiftshader|llvmpipe|software/i.test(t) ? 'media' : 'alta';
  }
  elegir(k) { this.elegida = NIVELES[k] ? k : 'auto'; this.fino = 1; this.techo = 2; this.prueba = 0; this.poner(this.elegida === 'auto' ? this.primera() : k); }
  poner(k) {
    const { r, sol } = this.v, n = NIVELES[k], S = sol.shadow; this.nivel = k; this.a = n; this.suma = this.cuadros = 0; this.espera = 2; ponRealista(!!n.cine, n.cine === 2);
    r.toneMapping = n.cine ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping; r.toneMappingExposure = [1.22, 1.95, 2][n.cine ?? 0]; r.shadowMap.enabled = sol.castShadow = !!n.sombra;
    const s = Math.min(r.capabilities.maxTextureSize, n.sombra); if (s && S.mapSize.x !== s) { S.map?.dispose(); S.map = null; S.mapSize.set(s, s); } this.v.nivelado(n);
  }
  pixel() { return Math.max(0.5, Math.min(devicePixelRatio, this.a.px) * this.fino); }
  cima() { return Math.max(1, Math.min(this.techo, 2, devicePixelRatio / this.a.px)); }
  suelta() { this.mezcla?.dispose(); this.mezcla = null; }
  dibujar() { const { a, v } = this, w = v.ancho, h = v.largo; if (a.cine || a.rincones) { this.mezcla ??= a.cine ? new Cine(v, w, h, a.cine === 1) : new Rincones(v, w, h); this.mezcla.pintar(); } else v.r.render(v.escena, v.camara); }
  pintar(dt) {
    this.dibujar(); if (this.elegida !== 'auto' || dt > 0.24 || document.hidden) return; if (this.espera > 0) { this.espera -= dt; return; }
    this.suma += dt; this.cuadros++; if (this.suma < 2) return; const ms = (this.suma / this.cuadros) * 1000, i = ORDEN.indexOf(this.nivel), otra = (f) => { this.fino = f; this.v.talla(); this.espera = 1; }; this.suma = this.cuadros = 0;
    if (this.prueba && ms > 21) { this.techo = this.prueba; this.prueba = 0; otra(this.techo); return; } this.prueba = 0; // la última subida no salió gratis
    if (ms > 24) { if (this.fino > 0.82) otra(Math.max(0.8, this.fino - (ms > 33 ? 0.2 : 0.1))); else if (i > 0) { this.fino = 0.9; this.poner(ORDEN[i - 1]); } } else if (ms < 18 && this.fino < this.cima()) { this.calma = (this.calma ?? 0) + 1; if (this.calma > (this.fino < 1 ? 5 : 3)) { this.calma = 0; this.prueba = this.fino; otra(Math.min(this.cima(), this.fino + 0.1)); } } else this.calma = 0;
  }
}
