// La portada de «La Voz de la Zona» al cambiar de década: resume lo que has hecho y la partida sigue.
import { DECADAS } from './avance.js';
import { quienEs } from './familias.js';
import { DIVISIONES } from './pulso.js';
import { ESTADOS } from './futuro.js';
import { PROYECTOS } from './politica.js';

const N = (v) => Math.round(v).toLocaleString('es', { useGrouping: 'always' });
const foto = (P) => ({ mes: P.mes(), luna: P.luna(), pob: P.pob, dinero: P.dinero, paro: P.paro, real: P.vida.real, ahogo: P.vida.ahogo, gini: P.vida.gini, atasco: P.trafico.atasco, vecinos: P.grupos.vecinos, campos: P.cuenta?.campos ?? 0, chabolas: P.chabolas[0] + P.chabolas[1], hechos: P.hechos.length, titulos: P.pulso.club?.titulos ?? 0, estado: P.futuro.estado, coste: P.vida.coste, crimen: P.orden.crimen, a_pie: P.trafico.andando ?? 0, calidad: P.calidad, tropiezos: P.tropiezos.length, corrupcion: P.corrupcion });
export const marcar = (P) => { P.marca = foto(P); };

/** Se guarda ya escrita: es el periódico de aquel día y no cambia. */
export function imprimir(P, i) {
  const a = P.marca ?? foto(P), b = foto(P), veces = b.pob / Math.max(1, a.pob), D = DECADAS[i], censura = P.regimen() === 'tecnocracia' && !P.leyes.prensa, C = P.pulso.club;
  const obras = P.hechos.slice(a.hechos).filter((h) => PROYECTOS[h]).map((h) => PROYECTOS[h].nombre), mayor = P.gente.familias.map((f) => [f, quienEs(f)]).sort((x, y) => x[1][1] - y[1][1])[0], otroGobierno = P.diario.some((d) => d.mes >= a.mes && d.titulo === 'Pierdes las elecciones');
  // [peso, titular, entrada, ¿es mala noticia?]. El que ya salió hace poco no repite
  const T = [
    [b.tropiezos > a.tropiezos ? 9 : 0, 'La década en que casi nos quedamos sin cuñado', `${P.tropiezos.length === 1 ? 'Cayó una vez' : 'Cayó más de una vez'} y volvió. Nadie sabe explicar cómo, y él tampoco.`, 1],
    [veces > 3 ? 6 + Math.min(4, veces / 4) : 0, a.pob < 60 ? `Donde no había nada viven ${N(b.pob)} personas` : `De ${N(a.pob)} a ${N(b.pob)} vecinos en diez años`, 'Se llegó con maletas de cartón y se compraron muebles a plazos. Los planos iban siempre un barrio por detrás.', 0],
    [b.chabolas > 80 ? 5 + b.chabolas / 200 : 0, `${N(b.chabolas)} personas estrenan década en una chabola`, 'Desde el despacho no se ven, porque la ventana da al otro lado.', 1],
    [b.ahogo > 22 ? 5 + b.ahogo / 12 : 0, `A ${N(b.ahogo)} de cada 100 familias no les salen las cuentas`, 'El pan sube por la escalera y el sueldo espera el ascensor.', 1],
    [b.paro > 10 ? 6 + b.paro / 8 : 0, `El paro, en el ${N(b.paro)} %`, 'Las oficinas de empleo son el único sitio donde siempre hay trabajo.', 1],
    [b.real > a.real * 1.15 && a.pob > 60 ? 6.5 : 0, `Se vive mejor: el sueldo real sube un ${N((b.real / a.real - 1) * 100)} %`, 'En casi todas las casas hay algo que hace diez años no había: nevera, vacaciones o ganas de quejarse.', 0],
    [b.atasco > 0.22 ? 5.5 : 0, 'Una generación entera, en el mismo semáforo', 'Hay parejas que se conocieron en el atasco y ya tienen hijos.', 1],
    [b.corrupcion > 30 ? 6 : 0, 'Los sobres llegan antes que las cartas', 'Se pide que el dinero entre en las obras por la puerta, aunque sea por una vez.', 1],
    [veces < 0.95 ? 7 : 0, `La ciudad se encoge: ${N(a.pob - b.pob)} vecinos menos`, 'Quedan persianas bajadas y teléfonos que ya no contesta nadie.', 1],
    [b.vecinos > 66 ? 6 : 0, 'El cuñado cae bien, y eso nos preocupa', 'Una encuesta en la cola del pan lo confirma. Se ha repetido por si acaso.', 0],
    [b.estado !== a.estado ? 12 : 0, `Desde hoy somos otra cosa: ${ESTADOS[b.estado]?.nombre.toLowerCase()}`, 'Se han cambiado las banderas, los membretes y tres veces los felpudos.', 0],
    [(b.titulos ?? 0) > (a.titulos ?? 0) ? 6.4 : 0, 'Hubo una crisis, dos huelgas y una Liga. Se recuerda la Liga', 'La Unió Esportiva Patraix ha hecho más por la Zona que tres planes de desarrollo.', 0],
    [obras.length > 1 ? 6.2 : 0, `La década de las zanjas: ${N(obras.length)} grandes obras`, `Se terminaron ${obras.slice(0, 3).map((o) => `«${o}»`).join(', ')}. Los jubilados piden que no se pare.`, 0],
    [obras.length === 1 ? 5.4 : 0, `Diez años para hacer una cosa: «${obras[0]}»`, 'Ha quedado bien. Se propone no tocarla.', 0],
    [b.campos > a.campos * 1.2 && a.campos > 10 ? 5.6 : 0, 'Vuelve la huerta, y trae tomates', `Hay ${N(b.campos)} campos donde hace diez años había ${N(a.campos)}. Las lechugas no votan, pero se notan.`, 0],
    [b.campos < a.campos * 0.75 && a.campos > 10 ? 6 : 0, `Adiós a ${N(a.campos - b.campos)} campos`, 'El asfalto da para aparcar. Para cenar, menos.', 1],
    [otroGobierno ? 7 : 0, 'Probamos con otro y tampoco lo arregló', 'La Zona cambió de manos y las farolas siguieron parpadeando igual.', 1],
    [b.crimen > 24 ? 5.8 : 0, 'Se venden más cerrojos que flores', 'Las persianas de los comercios son ya el mayor mural de la ciudad.', 1],
    [b.gini > 0.39 ? 5.7 : 0, 'Dos ciudades con el mismo código postal', 'En una se cambia de coche. En la otra, de turno.', 1],
    [b.gini < 0.32 && a.pob > 60 ? 5.3 : 0, 'Aquí nadie es muy rico, y se nota en lo bueno', 'El médico y la peona hacen cola en el mismo horno.', 0],
    [b.calidad > (a.calidad ?? 99) + 6 ? 5.9 : 0, 'La gente ha empezado a sentarse en los bancos', 'Los de la calle. En los otros sigue habiendo que pedir cita.', 0],
    [b.vecinos < 38 ? 6.3 : 0, 'Se busca cuñado con referencias', 'El actual sigue en el puesto porque nadie encuentra el formulario para quitarlo.', 1],
    [mayor && P.anyo() - mayor[1][1] > 44 ? 4.2 : 0, `${mayor?.[1][0]} cuenta cómo era esto antes`, `«Había más silencio y menos sitio donde sentarse», dice a los ${P.anyo() - mayor?.[1][1]} años. Lleva toda la vida aquí y no piensa mudarse.`, 0],
    [veces > 1.1 && a.pob > 60 ? 4.4 : 0, `Somos ${N(b.pob - a.pob)} más y cabemos regular`, 'Han abierto otra escuela, otra calle y otra discusión sobre dónde poner los contenedores.', 0],
    [veces >= 0.95 && veces <= 1.1 ? 4 : 0, 'Diez años sin moverse del sitio', 'Ni crece ni mengua. Los economistas lo llaman equilibrio; los vecinos, martes.', 0],
    [i > 6 ? 4.1 : 0, 'El futuro llega con retraso y sin cambio', 'Prometieron coches voladores. Hay carril bici y ya es bastante.', 0],
    [3, 'Otra década, y sigue sin estar arreglado', 'Dijo cuatro días. Los relojes de la Zona van despacio.', 0],
  ].map(([p, t, ...x], k) => [p - (P.portadas.slice(-6).some((D) => D.k?.[0] === k) ? 4 : 0) - (P.portadas.slice(-3).some((D) => D.k?.[1] === k) ? 1.5 : 0), t, ...x, k]).filter(([p], k) => p > 0).sort((x, y) => y[0] - x[0]);
  const visado = censura && T[0][3], buena = T.find((t) => !t[3]), t = visado ? buena : T[0], otra = T.find((x) => x !== t && x[0] > 2);
  const desde = P.diario.filter((d) => d.mes >= a.mes), breves = [...desde.filter((d) => d.tipo !== 'proyecto' && !/plantà|falla/i.test(d.titulo)), ...desde.filter((d) => d.titulo.startsWith('Terminado'))].sort((x, y) => (y.tipo === 'real') - (x.tipo === 'real')).map((d) => [Math.floor(d.mes / 12), d.titulo]).filter(([, x], k, l) => l.findIndex(([, y]) => y === x) === k).slice(0, 5).sort((x, y) => x[0] - y[0]);
  const gente = P.gente.familias.map((f) => [f, f.vida.find(([m]) => m >= a.mes)]).filter(([, v]) => v).sort((x, y) => Math.abs(y[0].animo - 50) - Math.abs(x[0].animo - 50)).slice(0, 2).map(([f, v]) => [quienEs(f)[0], f.id, v[1]]);
  return { i, k: [t[4], otra?.[4]], anyo: P.anyo(), decada: D.nombre, titular: t[1], entrada: t[2], visado: visado ? 1 : 0, otra: otra && !(censura && otra[3]) ? [otra[1], otra[2]] : null, breves, gente,
    cifras: [['Vecinos', N(a.pob), N(b.pob), b.pob >= a.pob], ['Sueldo real', `${N(a.real * 1000)} pts`, `${N(b.real * 1000)} pts`, b.real >= a.real], ['Paro', `${N(a.paro)} %`, `${N(b.paro)} %`, b.paro <= a.paro], ['Familias ahogadas', `${N(a.ahogo)} %`, `${N(b.ahogo)} %`, b.ahogo <= a.ahogo], ['Campos', N(a.campos), N(b.campos), b.campos >= a.campos]],
    club: C ? `La Unió Esportiva Patraix cierra la década en ${DIVISIONES[C.div]}${C.titulos ? `, con ${C.titulos} ${C.titulos === 1 ? 'Liga' : 'Ligas'} en la vitrina` : ''}.` : 'Se busca portero para un equipo de fútbol que todavía no existe.' };
}
