// Quién mandaba de verdad. Personas reales: solo cargos, fechas y hechos comprobados, con su fuente en docs/BERLIN.md. No hablan, no piden nada y no hacen nada en la partida.
import { cuando } from './tiempo.js';

const c = cuando;
/** foto: retrato. de y a: en qué meses sale en ese puesto. hechos: [año, qué]. */
export const FIGURAS = {
  clay: { n: 'Lucius D. Clay', q: 'General de Estados Unidos', hechos: [[1947, 'Gobernador militar de la zona americana desde marzo.'], [1948, 'Organiza el puente aéreo con el que Berlín Oeste aguanta el bloqueo.'], [1961, 'Vuelve a la ciudad como enviado del presidente Kennedy, después del Muro.']] },
  sokolovski: { n: 'Vasili Sokolovski', q: 'Mariscal soviético', hechos: [[1946, 'Comandante en jefe y gobernador militar de la zona soviética.'], [1948, 'El 20 de marzo abandona el Consejo de Control Aliado, que no vuelve a reunirse como antes.']] },
  schroeder: { n: 'Louise Schroeder', q: 'Socialdemócrata', hechos: [[1919, 'Diputada en la Asamblea de Weimar, la primera elegida también por mujeres.'], [1947, 'Alcaldesa en funciones de todo Berlín, desde mayo de 1947 hasta diciembre de 1948.']] },
  reuter: { n: 'Ernst Reuter', q: 'Socialdemócrata', hechos: [[1947, 'Elegido alcalde el 24 de junio. El veto soviético le impide ocupar el puesto.'], [1948, 'El 9 de septiembre habla ante el Reichstag a unas 300.000 personas.'], [1951, 'Primer alcalde gobernante de Berlín Oeste con la nueva constitución.'], [1953, 'Muere en el cargo el 29 de septiembre.']] },
  brandt: { n: 'Willy Brandt', q: 'Socialdemócrata', hechos: [[1957, 'Alcalde gobernante de Berlín Oeste desde el 3 de octubre, hasta 1966.'], [1961, 'Es el alcalde la noche en que empieza el Muro.'], [1969, 'Canciller de la República Federal.'], [1971, 'Premio Nobel de la Paz por su política hacia el Este.']] },
  adenauer: { n: 'Konrad Adenauer', q: 'Canciller, democristiano', hechos: [[1949, 'Primer canciller de la República Federal, hasta 1963.'], [1961, 'Visita Berlín Oeste el 22 de agosto, nueve días después del Muro.']] },
  ebert: { n: 'Friedrich Ebert', q: 'Partido SED', hechos: [[1948, 'Alcalde de Berlín Este desde el 30 de noviembre, hasta 1967.'], [1948, 'Es hijo del primer presidente de la República de Weimar, del mismo nombre.']] },
  pieck: { n: 'Wilhelm Pieck', q: 'Partido SED', hechos: [[1946, 'Copresidente del SED al fundarse.'], [1949, 'Único presidente que tuvo la RDA. Murió en 1960 y el cargo desapareció con él.'], [1955, 'Asiste a la apertura del Tierpark.']] },
  grotewohl: { n: 'Otto Grotewohl', q: 'Partido SED', hechos: [[1946, 'Lleva a los socialdemócratas de la zona soviética a la unión con los comunistas.'], [1949, 'Jefe del Gobierno de la RDA hasta su muerte, en 1964.']] },
  ulbricht: { n: 'Walter Ulbricht', q: 'Partido SED', hechos: [[1950, 'Secretario general del SED: el que manda.'], [1961, 'El 15 de junio dice que nadie tiene la intención de construir un muro. El 13 de agosto empieza el Muro.'], [1971, 'Deja la dirección del partido el 3 de mayo.']] },
  honecker: { n: 'Erich Honecker', q: 'Partido SED', hechos: [[1961, 'Dirige los preparativos del cierre de la frontera.'], [1971, 'Primer secretario del partido desde el 3 de mayo.'], [1989, 'Cae el 18 de octubre, tres semanas antes que el Muro.']] },
  mielke: { n: 'Erich Mielke', q: 'Seguridad del Estado', hechos: [[1957, 'Ministro para la Seguridad del Estado, hasta noviembre de 1989.'], [1989, 'El ministerio llegaba a tener unos 91.000 empleados fijos.']] },
  leuschner: { n: 'Bruno Leuschner', q: 'Comisión del Plan', hechos: [[1952, 'Preside la Comisión Estatal del Plan hasta 1961.']] },
  marshall: { n: 'George C. Marshall', q: 'Secretario de Estado americano', hechos: [[1947, 'El 5 de junio propone en Harvard el programa que llevará su nombre.'], [1953, 'Premio Nobel de la Paz.']] },
  truman: { n: 'Harry S. Truman', q: 'Presidente de Estados Unidos', hechos: [[1945, 'Presidente desde el 12 de abril.'], [1948, 'Decide que se queden en Berlín y que la ciudad se abastezca por aire.']] },
  eisenhower: { n: 'Dwight D. Eisenhower', q: 'Presidente de Estados Unidos', hechos: [[1953, 'Presidente hasta 1961.'], [1959, 'Recibe a Jrushchov en Estados Unidos. El ultimátum sobre Berlín se deja en el aire.']] },
  kennedy: { n: 'John F. Kennedy', q: 'Presidente de Estados Unidos', hechos: [[1961, 'Presidente desde enero.'], [1963, 'El 26 de junio habla en Schöneberg y dice en alemán que es un berlinés.'], [1963, 'Es asesinado en Dallas el 22 de noviembre.']] },
  reagan: { n: 'Ronald Reagan', q: 'Presidente de Estados Unidos', hechos: [[1981, 'Presidente hasta 1989.'], [1987, 'El 12 de junio pide ante la Puerta de Brandeburgo que se derribe el Muro.']] },
  stalin: { n: 'Iósif Stalin', q: 'Dirige la Unión Soviética', hechos: [[1945, 'Participa en la conferencia de Potsdam.'], [1948, 'Ordena el bloqueo de Berlín Oeste.'], [1953, 'Muere el 5 de marzo.']] },
  jruschov: { n: 'Nikita Jrushchov', q: 'Dirige la Unión Soviética', hechos: [[1956, 'El 25 de febrero denuncia a puerta cerrada los crímenes de Stalin.'], [1958, 'Da seis meses a los occidentales para salir de Berlín. No salen.'], [1961, 'Da el visto bueno al cierre de la frontera.'], [1964, 'Lo apartan del poder en octubre.']] },
  brezhnev: { n: 'Leonid Brézhnev', q: 'Dirige la Unión Soviética', hechos: [[1964, 'Primer secretario desde el 14 de octubre, hasta su muerte en 1982.'], [1968, 'Manda tropas a Praga en agosto.']] },
  gorbachov: { n: 'Mijaíl Gorbachov', q: 'Dirige la Unión Soviética', hechos: [[1985, 'Secretario general desde el 11 de marzo.'], [1989, 'Visita Berlín Este en octubre por los cuarenta años de la RDA. No manda tanques cuando se abre el Muro.'], [1990, 'Premio Nobel de la Paz.']] },
  kohl: { n: 'Helmut Kohl', q: 'Canciller, democristiano', hechos: [[1982, 'Canciller hasta 1998.'], [1990, 'Firma con Moscú el acuerdo que abre la puerta a la unidad.']] },
  schmidt: { n: 'Helmut Schmidt', q: 'Canciller, socialdemócrata', hechos: [[1974, 'Canciller hasta 1982.'], [1981, 'Se reúne con Honecker en la RDA en diciembre.']] },
  scharoun: { n: 'Hans Scharoun', q: 'Arquitecto', hechos: [[1945, 'Primer concejal de urbanismo de la ciudad tras la guerra.'], [1963, 'Se inaugura su Filarmónica, con el público alrededor de la orquesta.']] },
  henselmann: { n: 'Hermann Henselmann', q: 'Arquitecto', hechos: [[1951, 'Proyecta en la Weberwiese la primera casa alta de la avenida.'], [1964, 'Se termina su Casa del Maestro, en Alexanderplatz.']], nota: 'La foto es de su rueda de prensa del 5 de octubre de 1953.' },
  halvorsen: { n: 'Gail Halvorsen', q: 'Piloto del puente aéreo', hechos: [[1948, 'Tira chocolate con paracaídas hechos de pañuelos a los niños de Tempelhof. Otros pilotos le copian.']] },
};
/** Los despachos que se ven desde aquí. Cada fila: quién estaba y en qué meses. */
export const PUESTOS = [
  { id: 'silla', lado: 0, nombre: 'Su silla, en la realidad', nota: 'En el juego el alcalde es usted. En los libros fueron ellos.', l: [['schroeder', c(1947, 5, 8), c(1948, 12, 7)], ['reuter', c(1948, 12, 7), c(1953, 9, 29)], ['brandt', c(1957, 10, 3), c(1966, 12)]] },
  { id: 'silla', lado: 1, nombre: 'Su silla, en la realidad', nota: 'En el juego el alcalde es usted. En los libros fueron ellos.', l: [['schroeder', c(1947, 5, 8), c(1948, 11, 30)], ['ebert', c(1948, 11, 30), c(1967, 7)]] },
  { id: 'eeuu', nombre: 'Washington', l: [['truman', 0, c(1953, 1, 20)], ['eisenhower', c(1953, 1, 20), c(1961, 1, 20)], ['kennedy', c(1961, 1, 20), c(1963, 11, 22)], ['reagan', c(1981, 1, 20), c(1989, 1, 20)]] },
  { id: 'urss', nombre: 'Moscú', l: [['stalin', 0, c(1953, 3, 5)], ['jruschov', c(1953, 9), c(1964, 10, 14)], ['brezhnev', c(1964, 10, 14), c(1982, 11, 10)], ['gorbachov', c(1985, 3, 11), c(1991, 12, 25)]] },
  { id: 'general', nombre: 'Los generales', l: [['clay', c(1947, 3, 15), c(1949, 5, 15)], ['sokolovski', c(1946, 4), c(1949, 3)], ['clay', c(1961, 9), c(1962, 5)]] },
  { id: 'bonn', nombre: 'Bonn', l: [['adenauer', c(1949, 9, 15), c(1963, 10, 16)], ['brandt', c(1969, 10, 21), c(1974, 5, 7)], ['schmidt', c(1974, 5, 16), c(1982, 10, 1)], ['kohl', c(1982, 10, 1), c(1998, 10, 27)]] },
  { id: 'partido', nombre: 'El partido, en el Este', l: [['pieck', c(1946, 4, 22), c(1950, 7, 25)], ['ulbricht', c(1950, 7, 25), c(1971, 5, 3)], ['honecker', c(1971, 5, 3), c(1989, 10, 18)]] },
  { id: 'gobierno', nombre: 'El Gobierno del Este', l: [['grotewohl', c(1949, 10, 12), c(1964, 9, 21)]] },
  { id: 'plan', lado: 1, nombre: 'La Comisión del Plan', l: [['leuschner', c(1952, 5), c(1961, 7)]] },
  { id: 'seguridad', nombre: 'Seguridad del Estado', l: [['mielke', c(1957, 11), c(1989, 11, 7)]] },
  { id: 'ayuda', nombre: 'El del plan', l: [['marshall', c(1947, 6, 5), c(1949, 1, 20)]] },
  { id: 'plano', nombre: 'Los que dibujan', l: [['scharoun', 0, c(1946, 12)], ['henselmann', c(1951, 6), c(1959)], ['scharoun', c(1960, 9), c(1964)]] },
  { id: 'cielo', lado: 0, nombre: 'En el cielo', l: [['halvorsen', c(1948, 9), c(1949, 6)]] },
];
/** Quién ocupa cada puesto hoy, con lo que se sabe de él hasta la fecha. */
export function deHoy(P) { const a = 1945.5 + P.mes / 12, k = P.unida ? -1 : P.lado, r = []; for (const q of PUESTOS) { if (q.lado !== undefined && q.lado !== k) continue; const f = q.l.findLast(([, de, hasta]) => P.mes >= de && P.mes < hasta); if (f && !r.some((x) => x.k === f[0])) r.push({ k: f[0], id: q.id, puesto: q.nombre, nota: q.nota, desde: f[1], ...FIGURAS[f[0]], hechos: FIGURAS[f[0]].hechos.filter(([y]) => y <= Math.floor(a)) }); } return r; }
/** Quién acaba de llegar a un puesto: se avisa una vez. */
export function llegan(P) { const V = (P.m.figuras ??= {}), r = []; for (const f of deHoy(P)) { const id = `${f.id}:${f.k}`; if (V[id]) continue; V[id] = 1; if (P.mes - f.desde < 3 && f.desde > 0) r.push(f); } return r; }
