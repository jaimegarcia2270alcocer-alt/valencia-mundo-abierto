// Después de 2026: qué quiere ser la Zona. Todo lo de este archivo es inventado; no retrata a ningún partido, gobierno ni encuesta real.
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

export const ESTADOS = {
  zona: { nombre: 'La Zona, dentro de España', texto: 'Lo que negociaste en su día.', m: {} },
  financiada: { nombre: 'Autonomía bien pagada', texto: 'Dentro de España, con más dinero propio y el Corredor Mediterráneo en marcha.', m: { ayuda: 150, madridMeta: 6, demandaT: 5 } },
  federal: { nombre: 'Estado de una España federal', texto: 'Recaudas todos los impuestos, pagas tu parte de lo común y tienes voz en el Senado.', m: { recaudacion: 1.25, gasto: 90, madridMeta: 8, europa: 1 } },
  pactada: { nombre: 'República, por acuerdo', texto: 'País independiente, con un tratado con España y las fronteras abiertas.', m: { recaudacion: 1.42, gasto: 260, demandaT: -4 } },
  rota: { nombre: 'República, por las bravas', texto: 'País independiente que casi nadie reconoce. Fronteras, aranceles y empresas que se marchan.', m: { recaudacion: 1.42, gasto: 340, demandaT: -26, mundo_mueble: 0.86, mundo_naranja: 0.88, turismo: -60, compra: 1.1, valor: -0.06 } },
};
export const UE = { dentro: 'En la Unión Europea', fuera: 'Fuera de la Unión Europea', negocia: 'Negociando la entrada' };
export const nuevoFuturo = () => ({ estado: 'zona', soberania: 24, paso: null, ue: 'dentro', hechos: [], ejercito: 0 });
export const independiente = (P) => P.futuro.estado === 'pactada' || P.futuro.estado === 'rota';

const falta = (v, n, t) => (v < n ? `${t}: ${Math.round(v)} de ${n}` : '');
// col y fila: sitio en el dibujo. pide: pasos anteriores. contra: cierra ese camino. si: qué hace falta. fin: qué pasa al acabar.
export const PASOS = {
  cuentas: { rama: 'Quedarse', col: 0, fila: 0, nombre: 'Echar las cuentas', meses: 4, dinero: 300, pol: 10, texto: 'Expertos de fuera calculan cuánto pone la Zona y cuánto recibe. El informe sirve para cualquier camino.', fin: { madrid: -2, soberania: 3 } },
  corredor: { rama: 'Quedarse', col: 0, fila: 1, pide: ['cuentas'], nombre: 'El Corredor Mediterráneo', meses: 14, dinero: 2600, pol: 20, si: (P) => falta(P.madrid, 45, 'Relación con Madrid'), texto: 'Tren de mercancías directo a Europa por la costa. Los empresarios llevan décadas pidiéndolo.', fin: { empresa: 12, europa: 6, soberania: -5, mod: ['Corredor Mediterráneo', 600, { demandaT: 14, mundo_naranja: 1.08, mundo_mueble: 1.08 }] } },
  financiacion: { rama: 'Quedarse', col: 0, fila: 2, pide: ['corredor'], contra: ['federal', 'consulta'], nombre: 'Una financiación justa', meses: 12, dinero: 600, pol: 40, si: (P) => falta(P.madrid, 55, 'Relación con Madrid'), texto: 'Quedarse en España, pero cobrando lo que toca. Aburrido, práctico y muy difícil.', fin: { estado: 'financiada', vecinos: 9, madrid: 6, soberania: -14 } },
  aliados: { rama: 'España federal', col: 1, fila: 1, pide: ['cuentas'], nombre: 'Buscar aliados', meses: 8, dinero: 400, pol: 24, si: (P) => falta(P.exterior.catalunya, 45, 'Catalunya') || falta(P.exterior.euskadi, 45, 'Euskadi'), texto: 'Barcelona, Bilbao y quien se apunte. Uno solo pide; cuatro juntos negocian.', fin: { catalunya: 8, euskadi: 8, madrid: -6, tension: 8, soberania: 4 } },
  federal: { rama: 'España federal', col: 1, fila: 2, pide: ['aliados'], contra: ['financiacion', 'consulta'], nombre: 'Cambiar la Constitución', meses: 26, dinero: 1200, pol: 70, si: (P) => falta(P.madrid, 45, 'Relación con Madrid') || falta(100 - P.tension, 45, 'Calma entre territorios'), texto: 'Una España de estados iguales. Hay que convencer a dos tercios del Congreso y votarlo en toda España.', fin: { estado: 'federal', vecinos: 8, catalunya: 10, euskadi: 8, madrid: 5, tension: -20 } },
  consulta: { rama: 'Irse', col: 2, fila: 1, pide: ['cuentas'], contra: ['financiacion', 'federal'], nombre: 'Preguntar a la gente', meses: 8, dinero: 700, pol: 45, si: (P) => falta(P.futuro.soberania, 50, 'Apoyo a la independencia'), texto: 'Una consulta. Si sale que no, el asunto queda cerrado una temporada larga.', voto: true, fin: { tension: 20, madrid: -16 } },
  acuerdo: { rama: 'Irse', col: 2, fila: 2, pide: ['consulta'], contra: ['bravas'], nombre: 'Pactar la salida', meses: 30, dinero: 2400, pol: 80, si: (P) => falta(P.madrid, 42, 'Relación con Madrid') || falta(P.exterior.europa, 50, 'Relación con Europa'), texto: 'Reparto de la deuda, pensiones, fronteras y quién se queda el AVE. Años de reuniones, pero sin romper nada.', fin: { estado: 'pactada', ue: 'fuera', vecinos: 6, empresa: -10, madrid: -4 } },
  bravas: { rama: 'Irse', col: 3, fila: 2, pide: ['consulta'], contra: ['acuerdo'], nombre: 'Declararla y ya está', meses: 3, dinero: 500, pol: 60, si: () => '', texto: 'Se proclama desde el balcón. Rápido y con mucha música. Madrid responde, los bancos se mudan y Europa mira a otro lado.', fin: { estado: 'rota', ue: 'fuera', vecinos: -8, empresa: -28, madrid: -45, europa: -22, tension: 30, malestar: 18, mod: ['Bloqueo', 36, { ventas: 0.84, puerto: 0.7, demandaT: -20 }] } },
  moneda: { rama: 'Ser un país', col: 2, fila: 3, pideUno: ['acuerdo', 'bravas'], nombre: 'Moneda y banco central', meses: 10, dinero: 1800, pol: 25, si: () => '', texto: 'El euro se puede usar sin permiso, pero sin voz ni red. Un banco propio da ambas cosas y muchos dolores de cabeza.', fin: { empresa: 9, mod: ['Banco central', 600, { demandaT: 10, gasto: 35 }] } },
  reconocer: { rama: 'Ser un país', col: 3, fila: 3, pideUno: ['acuerdo', 'bravas'], nombre: 'Entrar en la Unión Europea', meses: 36, dinero: 2500, pol: 70, si: (P) => falta(P.exterior.europa, 65, 'Relación con Europa') || falta(P.madrid, 35, 'Relación con Madrid') || falta(100 - P.corrupcion, 75, 'Cuentas limpias'), texto: 'Tienen que decir que sí todos los países, España también. Sin eso, la naranja paga arancel en su propio mercado.', fin: { ue: 'dentro', europa: 12, empresa: 16, vecinos: 9 } },
};

export function pegaPaso(P, id) {
  const F = P.futuro, p = PASOS[id];
  if (F.hechos.includes(id)) return 'Hecho';
  if (F.paso) return F.paso.id === id ? 'En marcha' : 'Ya hay un paso en marcha';
  if (p.contra?.some((c) => F.hechos.includes(c))) return 'Elegiste el otro camino';
  if (p.pide?.some((c) => !F.hechos.includes(c))) return `Antes: ${p.pide.filter((c) => !F.hechos.includes(c)).map((c) => PASOS[c].nombre).join(' y ')}`;
  if (p.pideUno && !p.pideUno.some((c) => F.hechos.includes(c))) return `Antes: ${p.pideUno.map((c) => PASOS[c].nombre).join(' o ')}`;
  if (F.espera > P.luna()) return `La gente está cansada del tema: espera ${F.espera - P.luna()} meses`;
  const s = p.si?.(P); if (s) return s;
  if (P.puntos.politica < p.pol) return `Te faltan puntos de política: ${Math.ceil(p.pol - P.puntos.politica)}`;
  return P.dinero < p.dinero ? 'Te falta dinero' : '';
}
export function darPaso(P, id) {
  const mal = pegaPaso(P, id); if (mal) return mal;
  P.dinero -= PASOS[id].dinero; P.gastar('politica', PASOS[id].pol); P.futuro.paso = { id, lleva: 0 }; return '';
}

/** Qué empuja el apoyo a la independencia: [motivo, puntos]. */
export const motivos = (P) => [
  ['Los de siempre', 16], ['Enfado con Madrid', Math.max(0, 55 - P.madrid) * 0.7], ['Tensión entre territorios', P.tension * 0.16], ['La Zona se ve rica', Math.max(0, P.riqueza() - 45) * 0.22],
  ['Lengua propia en la calle', (P.leyes.lengua ?? 0) * 4], ['Miedo a quedarse fuera de Europa', -P.exterior.europa * 0.1], ['La gente vive bien como está', -Math.max(0, P.confianza() - 60) * 0.5],
].filter(([, v]) => Math.abs(v) >= 0.5);

export function cerrarFuturo(P) {
  const F = P.futuro;
  F.soberania = limitar(F.soberania + (motivos(P).reduce((s, [, v]) => s + v, 0) - F.soberania) * 0.03, 0, 100);
  if (!F.paso) return;
  const p = PASOS[F.paso.id];
  if (++F.paso.lleva < p.meses) return;
  const id = F.paso.id; F.paso = null;
  if (p.voto) {
    const si = limitar(F.soberania + (P.azar() - 0.5) * 8, 0, 100); F.voto = Math.round(si * 10) / 10;
    if (si < 50) { F.espera = P.luna() + 48; F.soberania = limitar(F.soberania - 10, 0, 100); P.efecto({ influencia: -20, tension: 8 }); P.novedad = 'fut:no'; P.diario.unshift({ mes: P.mes(), titulo: `Consulta: gana el no (${Math.round(100 - si)} %)`, tipo: 'inventado' }); return; }
  }
  F.hechos.push(id); P.efecto(p.fin); P.novedad = `fut:${id}`;
  P.diario.unshift({ mes: P.mes(), titulo: p.nombre, tipo: 'inventado' });
}
