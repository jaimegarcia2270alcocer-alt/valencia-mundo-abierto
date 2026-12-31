// El automático de los gráficos: decide cuándo bajar o subir un poco según lo que tarda cada imagen. No sabe nada de three.
// Reglas: un tirón suelto no cuenta; si bajar no ayuda, se deshace (lo lento es otra cosa); y lo que baja vuelve a subir.
export const ORDEN = ['baja', 'media', 'alta'];
const TRAMO = 2.5, PASO = 0.1, BAJADA = 0.2, SUELO = 0.8;

export class Ritmo {
  /** primera: nivel de salida. suelo: el más bajo al que se llega en apuros normales. */
  constructor(primera, suelo = 'media') { this.arriba = ORDEN.indexOf(primera); this.suelo = Math.min(this.arriba, ORDEN.indexOf(suelo)); this.i = this.arriba; this.fino = 1; this.techo = 2; this.l = []; this.t = 0; this.calla = 3; this.reloj = 0; this.lentos = this.sueltos = 0; this.paz = 0; this.castigo = 45; this.puntos = true; this.sube = 0; }

  get nivel() { return ORDEN[this.i]; }

  /** Apunta una imagen (segundos). Devuelve true si hay que aplicar nivel y nitidez. «cima» es la nitidez que da de sí la pantalla. */
  paso(dt, fps = 60, cima = 1) {
    this.reloj += dt; if (this.calla > 0) { this.calla -= dt; return false; }
    this.l.push(dt); this.t += dt; if (this.t < TRAMO) return false;
    this.l.sort((a, b) => a - b); const ms = this.l[this.l.length >> 1] * 1000; this.l = []; this.t = 0; // la imagen del medio: los tirones sueltos no mandan
    const tope = 1000 / fps, lento = ms > Math.max(28, tope * 1.35), penoso = ms > Math.max(40, tope * 1.6), suelto = ms < tope * 1.1, v = this.vuelta; this.vuelta = null;
    if (v) {
      if (v.baja && ms > v.ms * 0.94) { // bajar no ha servido: se devuelve. Si era la nitidez, aún queda probar con menos piezas; si era el nivel, lo lento es otra cosa y se deja en paz
        if (v.i === this.i) this.puntos = false; else { this.puntos = true; this.paz = this.reloj + (this.tregua = Math.min(600, (this.tregua ?? 45) * 2)); }
        return this.pon(v.i, v.fino);
      }
      if (!v.baja && ms > tope * 1.3) { if (v.i !== this.i) { this.castigo *= 2; this.sube = this.reloj + this.castigo; } else this.techo = v.fino; return this.pon(v.i, v.fino); } // subir no salía gratis
    }
    this.lentos = lento ? this.lentos + 1 : 0; this.sueltos = suelto ? this.sueltos + 1 : 0;
    if (lento && this.reloj > this.paz) {
      if (this.puntos && this.fino > SUELO + 0.01) { if (this.lentos >= 2) return this.cambia(this.i, this.fino > 1.01 ? 1 : Math.max(SUELO, this.fino - BAJADA), ms, true); } // primero la nitidez, que casi no se nota
      else if (penoso && this.lentos >= 3 && this.i > (ms > 80 ? 0 : this.suelo)) { this.sube = this.reloj + this.castigo; return this.cambia(this.i - 1, 1, ms, true); }
    } else if (this.sueltos >= 4) {
      const c = Math.min(cima, this.techo);
      if (this.fino < Math.min(1, c) - 0.01 || (this.i === this.arriba && this.fino < c - 0.01)) return this.cambia(this.i, Math.min(c, this.fino + PASO), ms, false);
      if (this.i < this.arriba && this.reloj > this.sube) return this.cambia(this.i + 1, 0.9, ms, false);
    }
    return false;
  }

  cambia(i, fino, ms, baja) { this.vuelta = { i: this.i, fino: this.fino, ms, baja }; return this.pon(i, fino); }
  pon(i, fino) { if (i !== this.i) this.techo = 2; this.i = i; this.fino = fino; this.calla = 1; this.lentos = this.sueltos = 0; return true; }
}
