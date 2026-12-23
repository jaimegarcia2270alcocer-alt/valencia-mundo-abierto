// La parte de la ficha donde se compran mejoras y se modernizan los edificios viejos.
import { atraso, costeModernizar, EFECTO, EPOCAS, epocaDe, MEJORAS, pegaMejora, pegaModernizar, semanas, ser, siguiente, vecinosViejos } from '../simulacion/mejoras.js';
import { num, pts } from './formato.js';

/** Qué cambia con la mejora que toca, comparando el edificio de hoy con el de después. */
function cambios(p) {
  const a = ser(p), b = ser({ ...p, mj: (p.mj ?? 0) + 1 }), l = [];
  for (const [k, [nombre, u]] of Object.entries(EFECTO)) {
    const x = a[k] ?? 0, y = b[k] ?? 0; if (Math.abs(x - y) < 1e-6 || k === 'malestar') continue;
    const sube = y > x, malo = ['mes', 'humo', 'carbon', 'gasta'].includes(k) === sube, d = Math.abs(y - x);
    const v = ['humo', 'carbon', 'crimen', 'guarda'].includes(k) ? (sube ? 'más' : 'menos') : `${sube ? '+' : '−'}${u === '/mes' ? `${pts(d)} al mes` : `${num(d)}${u ? ` ${u}` : ''}`}`;
    l.push(`<li class="${malo ? 'no' : 'si'}">${nombre}: <b>${v}</b></li>`);
  }
  if (b.ms.length > a.ms.length) { const m = b.ms.at(-1), T = { calidad: 'Se vive un poco mejor en toda la ciudad', cosecha: 'La huerta da más', llegadas: 'Llega más gente', sociedad: 'Más puntos de sociedad', influencia: 'Más puntos de política', limpieza: 'Baja la corrupción', recaudacion: 'Se cobran mejor los impuestos', ventas: 'Las tiendas venden más', turismo: 'Vienen más turistas', empleo: 'Más trabajo en la ciudad', fabrica: 'Los talleres rinden más', demandaT: 'Llega más industria', tendido: 'Cabe más luz de fuera' }; for (const k in m) if (T[k]) l.push(`<li class="si">${T[k]}</li>`); }
  return `<ul>${l.join('')}</ul>`;
}

export function fichaObras(P, p) {
  if (!p.n || p.z === 1 || p.z === 4 || !P.abierto('mejoras')) return '';
  const l = MEJORAS[p.sv] ?? [], hechas = p.mj ?? 0, M = siguiente(p); let h = '';
  if (p.mo !== undefined) { const que = p.mq === 'epoca' ? 'Modernizando' : `Obras: ${M?.[0].toLowerCase()}`; return `<div class="mejora obra"><b>${que}</b><div class="barra"><i style="width:${Math.round(p.mo * 100)}%"></i></div><small>Mientras tanto sigue abierto.</small></div>`; }
  if (l.length) {
    h += `<div class="mejora"><b>Mejoras <span>${hechas} de ${l.length}</span></b>${hechas ? `<p class="hechas">${l.slice(0, hechas).map((m) => m[0]).join(' · ')}</p>` : ''}`;
    if (M) {
      const mal = pegaMejora(P, p), espera = /^Desde|^Falta/.test(mal);
      h += `<div class="sig"><h4>${M[0]}</h4><p>${M[1]}</p>${espera ? `<small>${mal}</small>` : `${cambios(p)}<button data-a="mejorar" data-v="${p.id}" ${mal ? 'disabled' : ''}>Hacer la obra: ${pts(M[2])}</button><small>${mal || `Unas ${semanas(M[2])} semanas`}</small>`}</div>`;
    }
    h += '</div>';
  }
  const v = atraso(P, p), q = pegaModernizar(P, p), c = costeModernizar(p);
  if (v) {
    const al = p.sv ? [] : vecinosViejos(P, p), total = al.reduce((s, x) => s + costeModernizar(x), 0);
    h += `<div class="mejora vieja"><b>Edificio ${EPOCAS[epocaDe(p.an || 1964)][1]}</b><p>${p.sv ? 'Cuesta más de mantener y gusta menos al barrio.' : `Rinde un ${v * 7} % menos que uno nuevo. Algún dueño lo arreglará solo, pero tardará años.`}</p><button data-a="modernizar" data-v="${p.id}" ${q ? 'disabled' : ''}>Modernizar: ${pts(c)}</button>${al.length > 1 ? `<button data-a="modernizarTodo" data-v="${p.id}" ${P.dinero < total ? 'disabled' : ''}>Los ${al.length} de alrededor: ${pts(total)}</button>` : ''}${q ? `<small>${q}</small>` : ''}</div>`;
  } else if (p.an) h += `<p class="anyo">Puesto al día en ${p.an}</p>`;
  return h;
}
