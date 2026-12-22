// Sonido generado: motor, derrape, golpes y pasos.
export class Sonido {
  constructor() { this.mudo = false; }

  /** Hay que llamarlo desde un clic. */
  empezar() {
    const Contexto = window.AudioContext ?? window.webkitAudioContext;
    if (!Contexto || this.ctx) return;
    const c = (this.ctx = new Contexto());
    this.salida = c.createGain();
    this.salida.gain.value = 0.5;
    this.salida.connect(c.destination);
    const filtro = (this.filtro = c.createBiquadFilter());
    filtro.type = 'lowpass';
    this.motor = c.createGain();
    this.motor.gain.value = 0;
    filtro.connect(this.motor).connect(this.salida);
    this.osciladores = [1, 0.5, 1.51].map((k, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = i === 2 ? 'triangle' : 'sawtooth';
      g.gain.value = [0.35, 0.5, 0.15][i];
      o.connect(g).connect(filtro);
      o.start();
      return [o, k];
    });
    const datos = c.createBuffer(1, c.sampleRate, c.sampleRate), d = datos.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.blanco = datos;
    const r = c.createBufferSource(), b = c.createBiquadFilter();
    r.buffer = datos; r.loop = true; b.type = 'bandpass'; b.frequency.value = 1100; b.Q.value = 2.5;
    this.rueda = c.createGain();
    this.rueda.gain.value = 0;
    r.connect(b).connect(this.rueda).connect(this.salida);
    r.start();
  }

  alternar() {
    this.mudo = !this.mudo;
    if (this.ctx) this.salida.gain.setTargetAtTime(this.mudo ? 0 : 0.5, this.ctx.currentTime, 0.05);
  }

  ruido(fuerza, frecuencia, dura) {
    if (!this.ctx) return;
    const c = this.ctx, r = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    r.buffer = this.blanco; f.type = 'lowpass'; f.frequency.value = frecuencia;
    g.gain.setValueAtTime(fuerza, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dura);
    r.connect(f).connect(g).connect(this.salida);
    r.start(0, Math.random() * 0.5, dura);
  }

  mover(enCoche, avance, gas, derrape) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, v = Math.abs(avance), marcha = [0, 9, 17, 27, 60].findIndex((x) => v < x) - 1;
    const [a, b] = [[0, 9], [9, 17], [17, 27], [27, 46]][Math.max(0, marcha)];
    const hz = 48 + 85 * (0.25 * (marcha > 0) + ((v - a) / (b - a)) * 0.8);
    for (const [o, k] of this.osciladores) o.frequency.setTargetAtTime(hz * k, t, 0.06);
    this.filtro.frequency.setTargetAtTime(260 + gas * 520 + v * 12, t, 0.08);
    this.motor.gain.setTargetAtTime(enCoche ? 0.1 + gas * 0.1 : 0, t, 0.1);
    this.rueda.gain.setTargetAtTime(enCoche ? Math.min(0.25, Math.max(0, derrape - 2.5) * 0.05) : 0, t, 0.05);
  }
}
