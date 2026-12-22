// Conducción del coche. No depende de los gráficos, así que se puede probar sola.
import { SUELO } from './mapa.js';

const PASO = 1 / 120;
const EJES = 2.55;             // distancia entre ejes
const RADIO = 0.92;            // el coche choca como tres círculos en fila
const CIRCULOS = [-1.25, 0, 1.25];
const VEL_MAX = 44;            // m/s, unos 160 km/h
const GRAVEDAD = 16;

// agarre: lo rápido que deja de patinar; giro: aceleración lateral máxima; roce: frenado propio
const FIRME = {
  [SUELO.ASFALTO]: { agarre: 9, giro: 15, roce: 0.05 },
  [SUELO.ACERA]: { agarre: 8, giro: 14, roce: 0.08 },
  [SUELO.TIERRA]: { agarre: 7, giro: 13, roce: 0.12 },
  [SUELO.CESPED]: { agarre: 4.5, giro: 10, roce: 0.3 },
  [SUELO.AGUA]: { agarre: 4, giro: 8, roce: 1.6 },
};

export class Coche {
  constructor(mapa, x, y, rumbo) {
    this.mapa = mapa;
    this.resto = 0;
    this.colocar(x, y, rumbo);
  }

  colocar(x, y, rumbo, h = 0) {
    Object.assign(this, { x, y, rumbo, vx: 0, vy: 0, vh: 0, volante: 0, golpe: 0, derrape: 0, enSuelo: true });
    this.h = this.mapa.pisa(x, y, h).h;
    this.tipo = this.mapa.pisa(x, y, this.h).tipo;
  }

  /** Velocidad hacia delante en m/s. */
  get avance() { return this.vx * Math.cos(this.rumbo) + this.vy * Math.sin(this.rumbo); }

  /** mando: { gas: 0..1, freno: 0..1, giro: -1..1 (izquierda positivo), mano: bool } */
  mover(segundos, mando) {
    this.golpe = 0;
    this.resto = Math.min(this.resto + segundos, 0.1);
    while (this.resto >= PASO) {
      this.paso(PASO, mando);
      this.resto -= PASO;
    }
  }

  paso(dt, { gas, freno, giro, mano }) {
    const firme = FIRME[this.tipo];
    let u = this.avance;
    let v = -this.vx * Math.sin(this.rumbo) + this.vy * Math.cos(this.rumbo);

    this.volante += (giro - this.volante) * Math.min(1, dt * (Math.abs(giro) > 0.05 ? 7 : 11));
    if (this.enSuelo) {
      const antes = u;
      if (gas) u += gas * 10.5 * Math.max(0, 1 - u / VEL_MAX) * dt;
      if (freno) u -= freno * (u > 0.3 ? 20 : 6 * Math.max(0, 1 + u / 11)) * dt;
      const roce = (firme.roce + (gas || freno ? 0 : 0.35) + (mano ? 0.9 : 0)) * dt;
      u -= u * Math.min(1, roce);
      if (!gas && !freno && Math.abs(u) < 0.15) u = 0;
      if (freno && antes > 0.3 && u < 0) u = 0;

      const angulo = this.volante * 0.62 / (1 + (Math.abs(u) / 19) ** 1.4);
      let velGiro = (u / EJES) * Math.tan(angulo);
      const tope = (firme.giro * (mano ? 1.5 : 1)) / Math.max(4, Math.abs(u));
      velGiro = Math.max(-tope, Math.min(tope, velGiro));
      const giroRumbo = velGiro * dt;
      // al girar el morro, la velocidad que llevaba queda en parte de lado
      const c = Math.cos(giroRumbo), s = Math.sin(giroRumbo);
      [u, v] = [u * c + v * s, v * c - u * s];
      this.rumbo += giroRumbo;
      v *= Math.exp(-(mano ? 1.6 : firme.agarre) * dt);
    }
    this.derrape = this.enSuelo ? Math.abs(v) : 0;

    const c = Math.cos(this.rumbo), s = Math.sin(this.rumbo);
    this.vx = u * c - v * s;
    this.vy = u * s + v * c;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.chocar();
    this.alturaPaso(dt);
  }

  chocar() {
    const { oeste, este, sur, norte } = this.mapa.limite;
    const bordes = [[oeste - this.x, 1, 0], [this.x - este, -1, 0], [sur - this.y, 0, 1], [this.y - norte, 0, -1]];
    for (const [hondura, nx, ny] of bordes) if (hondura > 0) this.rebotar(nx, ny, hondura, 0);
    for (const d of CIRCULOS) {
      const x = this.x + Math.cos(this.rumbo) * d, y = this.y + Math.sin(this.rumbo) * d;
      for (const { nx, ny, hondura } of this.mapa.choques(x, y, RADIO, this.h + 0.5)) this.rebotar(nx, ny, hondura, d);
    }
  }

  rebotar(nx, ny, hondura, brazo) {
    this.x += nx * hondura;
    this.y += ny * hondura;
    const contra = this.vx * nx + this.vy * ny;
    if (contra >= 0) return;
    this.vx -= contra * nx * 1.2;
    this.vy -= contra * ny * 1.2;
    this.vx *= 0.995;
    this.vy *= 0.995;
    this.golpe = Math.max(this.golpe, -contra);
    const palanca = brazo * (Math.cos(this.rumbo) * ny - Math.sin(this.rumbo) * nx);
    this.rumbo += Math.max(-0.02, Math.min(0.02, palanca * -contra * 0.0025));
  }

  alturaPaso(dt) {
    const suelo = this.mapa.pisa(this.x, this.y, this.h + 0.3);
    this.tipo = suelo.tipo;
    if (this.h > suelo.h + 0.25 || (!this.enSuelo && this.h > suelo.h)) {
      this.enSuelo = false;
      this.vh -= GRAVEDAD * dt;
      this.h = Math.max(suelo.h, this.h + this.vh * dt);
      if (this.h > suelo.h) return;
      this.golpe = Math.max(this.golpe, -this.vh * 0.6);
    }
    this.enSuelo = true;
    this.vh = 0;
    this.h += (suelo.h - this.h) * Math.min(1, dt * 22);
  }
}
