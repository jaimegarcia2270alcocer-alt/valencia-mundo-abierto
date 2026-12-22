// Andar, correr y saltar. Sin gráficos, igual que coche.js.
import { SUELO } from './mapa.js';

const RADIO = 0.35, PASO = 1 / 60;

export class Persona {
  constructor(mapa, x, y, rumbo, h = 0) { this.mapa = mapa; this.resto = 0; this.colocar(x, y, rumbo, h); }

  colocar(x, y, rumbo, h = 0) {
    Object.assign(this, { x, y, rumbo, vx: 0, vy: 0, vh: 0, enSuelo: true });
    this.h = this.mapa.pisa(x, y, h).h;
  }

  get velocidad() { return Math.hypot(this.vx, this.vy); }

  /** mando: { x, y: dirección en el mapa (0..1), correr, saltar } */
  mover(segundos, mando) {
    this.resto = Math.min(this.resto + segundos, 0.1);
    while (this.resto >= PASO) { this.paso(PASO, mando); this.resto -= PASO; }
  }

  paso(dt, { x, y, correr, saltar }) {
    const suelo = this.mapa.pisa(this.x, this.y, this.h + 0.3), fuerza = Math.min(1, Math.hypot(x, y));
    const tope = (correr ? 7.5 : 2.6) * (suelo.tipo === SUELO.AGUA ? 0.5 : 1), k = Math.min(1, dt * (this.enSuelo ? 12 : 2.5));
    this.vx += (x * tope - this.vx) * k;
    this.vy += (y * tope - this.vy) * k;
    if (fuerza > 0.1) {
      const giro = Math.atan2(y, x) - this.rumbo;
      this.rumbo += Math.atan2(Math.sin(giro), Math.cos(giro)) * Math.min(1, dt * 12);
    }
    if (saltar && this.enSuelo) { this.vh = 5.2; this.enSuelo = false; }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    for (const { nx, ny, hondura } of this.mapa.choques(this.x, this.y, RADIO, this.h + 0.4)) {
      this.x += nx * hondura;
      this.y += ny * hondura;
    }
    const { oeste, este, sur, norte } = this.mapa.limite;
    this.x = Math.min(este, Math.max(oeste, this.x));
    this.y = Math.min(norte, Math.max(sur, this.y));
    const piso = this.mapa.pisa(this.x, this.y, this.h + 0.3).h;
    if (!this.enSuelo || this.h > piso + 0.4) {
      this.enSuelo = false;
      this.vh -= 13 * dt;
      this.h += this.vh * dt;
      if (this.h > piso) return;
    }
    this.enSuelo = true;
    this.vh = 0;
    this.h += (piso - this.h) * (this.h < piso - 1 ? 1 : Math.min(1, dt * 20));
  }
}
