// «El Moscardón», suplemento de humor (inventado) de La Voz de la Zona.
// «hecho» es siempre algo que pasó de verdad y está documentado; «pica» es el chiste, y se ve que lo es. Nunca se bromea con víctimas.
// Las fuentes de cada hecho están en docs/SATIRA.md.
import { suerte } from './reparto.js';

/** [desde, hasta, quién, lo que pasó, el picotazo] — hasta: cuándo deja de tener gracia. */
export const RETRATOS = [
  [1964, 1967, 'La censura del cine', 'Al doblar «Mogambo», los censores no querían un adulterio y convirtieron a la mujer y al marido en hermanos.', 'Así, donde había un pecado, quedaron dos y uno de ellos en familia. El censor ha pedido un aumento por productividad.'],
  [1964, 1970, 'Franco y Berlanga', 'Se cuenta que, cuando un ministro llamó comunista al valenciano Luis García Berlanga, Franco contestó que era algo peor: un mal español.', 'Berlanga ha pedido el certificado para enmarcarlo. En la ventanilla le han dicho que vuelva mañana, y ya tiene la próxima película.'],
  [1964, 1970, 'El alcalde de Benidorm', 'Pedro Zaragoza contaba que fue en Vespa hasta El Pardo para pedirle a Franco que dejara llevar bikini. Los historiadores no encuentran ni la visita ni el bando.', 'Ocho horas de Vespa por dos trozos de tela. Hay autopistas que se han hecho por menos.'],
  [1966, 1969, 'Manuel Fraga', 'En marzo de 1966 el ministro se bañó ante las cámaras para demostrar que no pasaba nada con las bombas nucleares caídas en Palomares.', 'El baño ha sido un éxito: el ministro no brilla y el bañador ha pedido la baja. Se estudia mandarlo a remojo cada vez que se rompa algo.'],
  [1968, 1970, 'Massiel', 'En 1968 ganó Eurovisión con «La, la, la». El sustituido, Serrat, quería cantarla en catalán.', 'El Gobierno respira: la letra dice «la» ciento treinta y tantas veces y ninguna se puede prohibir. Hay un funcionario repasándolas.'],
  [1973, 1974, '«La Codorniz»', 'En enero de 1973 el Consejo de Ministros cerró cuatro meses la revista de humor y le puso una multa.', 'Un Gobierno entero reunido para leer chistes. Es la primera vez que hay constancia de que lo hacen a propósito.'],
  [1974, 1975, 'Carlos Arias Navarro', 'El 12 de febrero de 1974 prometió una apertura. La prensa lo llamó «el espíritu del 12 de febrero». Antes de un año ya no quedaba casi nada.', 'Como todos los espíritus: mucha gente jura haberlo visto y nadie consigue hacerle una foto.'],
  [1981, 1987, 'Felipe González', 'En la oposición, su partido decía «OTAN, de entrada, no». En el referéndum del 12 de marzo de 1986 pidió el sí.', 'Nadie ha mentido. Dijeron «de entrada». De la salida no dijeron nada, y de quedarse a cenar tampoco.'],
  [1993, 1996, 'Mario Conde', 'El Banco de España intervino Banesto el 28 de diciembre de 1993, Día de los Inocentes, y apartó a su presidente.', 'Los empleados estuvieron hasta las siete buscándose el monigote en la espalda.'],
  [1995, 1997, 'Luis Roldán', 'El director fugado de la Guardia Civil volvió detenido en febrero de 1995 con unos papeles de Laos que resultaron falsos.', 'Es el único caso conocido de un país entero que se entera por la prensa de que ha detenido a alguien.'],
  [2007, 2010, 'José Luis Rodríguez Zapatero', 'En septiembre de 2007 dijo que la economía española había entrado en la «Champions League» mundial.', 'Y es verdad. Fase de grupos, tres partidos, y de vuelta a casa en autobús.'],
  [2011, 2015, 'Carlos Fabra', 'En marzo de 2011 inauguró el aeropuerto de Castellón sin aviones ni permiso para volar. Dijo que era «un aeropuerto para las personas».', 'Es el aeropuerto más puntual de Europa: cero retrasos. Tampoco se han perdido maletas.'],
  [2012, 2014, 'El rey Juan Carlos', 'En abril de 2012, tras romperse la cadera en un viaje de caza en Botsuana, dijo: «Me he equivocado. No volverá a ocurrir».', 'El elefante, consultado, dice que por su parte tampoco.'],
  [2013, 2015, 'Ana Botella', 'En septiembre de 2013 ofreció al Comité Olímpico «a relaxing cup of café con leche in Plaza Mayor». Madrid cayó en la primera ronda.', 'En Patraix el nuestro se sirve en vaso, quema y no relaja a nadie. Vamos a presentarnos.'],
  [2013, 2016, 'Santiago Calatrava', 'En diciembre de 2013 el viento arrancó trozos del mosaico del Palau de les Arts y hubo que cerrarlo y retirarlo todo.', 'Es la primera ópera donde lo que se cae no es el telón. La crítica habla de una obra viva, sobre todo si pasas por debajo.'],
  [2015, 2017, 'El «caloret»', 'En la Crida de las Fallas de 2015, la alcaldesa Rita Barberá se lió con el valenciano y repitió varias veces la palabra «caloret».', 'La Acadèmia estudia la palabra. El termómetro del Ayuntamiento ya la usa: fresquet, caloret y tanca la finestra.'],
  [2015, 2018, 'Mariano Rajoy', 'En diciembre de 2015 se lió explicando que es el vecino el que elige al alcalde y es el alcalde el que quiere que sean los vecinos el alcalde.', 'Lo hemos leído cuatro veces y un vecino de Patraix ya es alcalde de sí mismo. Ha dimitido a la media hora.'],
  // los que valen para una época entera; se ríen de los que mandan en general, y se dice
  [1964, 1975, 'El gobernador civil', 'Es un personaje inventado. Los de verdad los nombraba el Gobierno, y mandaban en toda la provincia.', 'Ha inaugurado una fuente. Como no salía agua, ha inaugurado también el cubo.'],
  [1964, 1975, 'Un pantano', 'En la dictadura se hicieron cientos de presas, y el noticiario del cine enseñaba a menudo a Franco inaugurándolas.', 'La sequía tiene los días contados. Los cuenta el mismo que cuenta los votos.'],
  [1964, 1974, 'El SEAT 600', 'Para tener uno había que apuntarse a una lista y esperar, a veces, años.', 'Un vecino lo pidió al nacer su hijo. Lo ha estrenado el hijo, llevando al padre al médico.'],
  [1975, 1982, 'Los demócratas de toda la vida', 'Muchos cargos de la dictadura siguieron en política después de 1975.', 'Se agotan en las mercerías las camisas blancas. De las azules hay de sobra y las aceptan como trapo.'],
  [1982, 1992, 'El asesor', 'Es un personaje inventado, pero en los 80 la palabra se puso muy de moda.', 'Preguntado por qué asesora, ha contestado que esa es una muy buena pregunta y que la encargará.'],
  [1992, 2001, 'La maqueta', 'En los 90 cada ciudad quiso su gran edificio, su auditorio y su palacio de congresos.', 'El alcalde del pueblo de al lado ha inaugurado una maqueta de la maqueta. A escala real, claro.'],
  [2002, 2008, 'El euro y el redondeo', 'Con el euro, mucha gente notó que el café de cien pesetas pasó a costar un euro: 166.', 'El camarero dice que es por la cultura. Los otros sesenta y seis, por la cucharilla.'],
  [2008, 2013, 'El brote verde', 'En 2009 se hablaba de «brotes verdes» en la economía. La crisis duró todavía varios años.', 'Lo hemos llevado al vivero. Es perejil.'],
  [2016, 2026, 'El experto en todo', 'Es un personaje inventado que sale en tres tertulias a la vez.', 'Por la mañana fue virólogo de tomates; por la tarde, general. Por la noche aparcó, y eso no le salió.'],
  [2027, 2100, 'El alcalde virtual', 'Es inventado, como todo lo que pasa después de 2026.', 'Responde en cuarenta idiomas y en ninguno sabe cuándo pasa el autobús. La oposición lo ve demasiado humano.'],
];

/** Sobre ti. Siempre mira cómo va de verdad la ciudad. */
export const SOBRE_TI = [
  [(P) => P.trafico.atasco > 0.4, 'El alcalde propone que los atascos cuenten como turismo: la gente pasa horas mirando la ciudad.'],
  [(P) => P.trafico.atasco > 0.25, 'Un conductor de la avenida ha recibido correo en el coche. El cartero dice que era la dirección más segura.'],
  [(P) => P.dinero < 0, 'La caja municipal está tan vacía que el Ayuntamiento la alquila como trastero.'],
  [(P) => P.dinero > 40000, 'Hay tanto dinero en la caja del Ayuntamiento que ha pedido su propio distrito.'],
  [(P) => P.paro > 14, 'La oficina de empleo busca a alguien que atienda la cola de la oficina de empleo. Hay cola.'],
  [(P) => P.alquiler > 1.4, 'Se alquila piso exterior. Tan exterior que no tiene pared.'],
  [(P) => P.orden.crimen > 30, 'Han robado la comisaría. No en la comisaría: la comisaría.'],
  [(P) => P.confianza() < 35, 'El alcalde se ha presentado por sorpresa en el mercado. La sorpresa ha sido suya: un tomate.'],
  [(P) => P.confianza() > 75, 'El alcalde tiene tanto apoyo que ya no se sienta. Los vecinos temen que empiece a levitar en año electoral.'],
  [(P) => (P.expats?.n ?? 0) > 200, 'En la calle Cuenca ya se pide el café en inglés, se sirve en italiano y se protesta en valenciano.'],
  [(P) => (P.enCasa ?? 0) > 0.12, 'Dimite por videollamada. Como tenía el micrófono apagado, sigue en el cargo.'],
  [(P) => (P.vuelos?.gente ?? 0) > 150, 'Aire de Levante aclara que no hay retrasos: es que los demás salen con prisa.'],
  [(P) => (P.cuenta?.oficina ?? 0) > 200, 'En una oficina del centro llevan seis meses reunidos. Nadie se atreve a preguntar por qué.'],
  [(P) => P.lineas.length > 2, 'Tres autobuses han llegado juntos a la parada. Dicen que solos les da miedo.'],
  [(P) => (P.sedes.politecnica ?? 0) > 0, 'La Politécnica ha inventado una silla que piensa. Ha pensado que mejor se sienten otros.'],
  [() => true, 'El alcalde ha firmado hoy cuarenta papeles. Leído, uno: el del menú.'],
  [() => true, 'El Ayuntamiento abre una ventanilla para quejarse de las ventanillas. Horario: ayer, de nueve a once.'],
  [() => true, 'Se busca al que diseñó el cruce de la farola en medio. No es para felicitarle.'],
];

const ANUNCIOS = [
  [1964, 1975, 'Cambio televisor en blanco y negro por otro que solo tenga el blanco. Motivo: el discurso.'],
  [1964, 1975, 'Vendo sofá cama. La cama es de mi cuñado; el sofá, también. Llévense al cuñado.'],
  [1964, 1978, 'Profesor de francés enseña a decir «no» en una frontera. Muy práctico.'],
  [1974, 1984, 'Compro carné del partido que sea. Urge para antes del domingo.'],
  [1976, 1990, 'Pantalón de campana seminuevo. Caben dos. Vinieron tres.'],
  [1980, 1992, 'Hombreras de segunda mano. No se pasa por la puerta, pero se entra con autoridad.'],
  [1990, 2002, 'Busco a quien me programó el vídeo en 1991. Sigue grabando.'],
  [1998, 2008, 'Se vende piso sobre plano. El plano también se vende. El suelo, ya veremos.'],
  [2008, 2015, 'Cambio tres pisos por uno que se pueda calentar.'],
  [2012, 2026, 'Alquilo balcón para trabajar con vistas. El baño, según disponibilidad del vecino.'],
  [2018, 2040, 'Patinete perdido. Si lo encuentra en medio de la acera, es ese.'],
  [2027, 2100, 'Robot de limpieza busca piso sin alfombras ni preguntas.'],
  [1964, 2100, 'Vendo paraguas sin estrenar. Razón: Valencia.'],
];
const TACHADO = ['Esta sección se ha retirado por orden de la superioridad. En su lugar, la receta del arroz al horno.', 'El dibujo de esta página se ha perdido entre la redacción y la imprenta. Son cuatro escalones.', 'El censor ha reído dos veces y ha tachado tres. Seguimos buscando la tercera.'];

/** Lo que trae El Moscardón este mes. Con censura previa, casi siempre sale tachado. */
export function moscardon(P) {
  if (P.pob < 400) return null;
  const a = P.anyo(), m = P.luna(), elige = (l, k) => l[Math.floor(suerte(P, `mosca-${k}`) * l.length)], tapa = P.regimen() === 'tecnocracia' && !P.leyes.prensa && !P.memoria?.mosca && suerte(P, `mosca-lapiz-${m}`) < 0.55;
  const hay = RETRATOS.filter(([d, h]) => a >= d && a <= h), ti = SOBRE_TI.filter(([si], i) => si(P) && i < SOBRE_TI.length - 3), an = ANUNCIOS.filter(([d, h]) => a >= d && a <= h);
  // cada mes toca el siguiente retrato: no se repite hasta que han salido todos
  const r = hay.length ? hay[(m + Math.floor(suerte(P, 'mosca-orden') * hay.length)) % hay.length] : null;
  return { tapado: tapa ? elige(TACHADO, `t${m}`) : null, retrato: r && { quien: r[2], hecho: r[3], pica: r[4] }, alcalde: ti.length && suerte(P, `mosca-ti-${m}`) < 0.75 ? elige(ti, `a${m}`)[1] : SOBRE_TI.at(-1 - (m % 3))[1], anuncio: elige(an, `n${m}`)[2] };
}

const x = (P, n) => Math.round((n * (1 + P.pob / 8000)) / 10) * 10;
/** Sucesos del suplemento. */
export const PICADURAS = [
  { id: 'mosca', de: 'orden', tipo: 'inventado', peso: 3.4, titulo: 'El Moscardón ha picado al gobernador', cuando: (P) => P.regimen() === 'tecnocracia' && P.pob > 900 && P.abierto('politica'), con: (P) => ({ texto: 'El suplemento de humor ha dibujado al gobernador civil como un botijo. El gobernador exige que se retire. El fabricante de botijos, también.', op: [
    { t: 'Retirar el número y pedir perdón', e: { madrid: 5, vecinos: -4 } }, { t: 'Decir que era otro botijo', e: { influencia: 3, madrid: -2, vecinos: 3 } }, { t: `Defender al dibujante (${x(P, 90)})`, e: { dinero: -x(P, 90), madrid: -7, vecinos: 7, sociedad: 6 } }] }) },
  { id: 'moscati', de: 'orden', tipo: 'inventado', peso: 2.6, titulo: 'Esta vez el botijo eres tú', cuando: (P) => P.regimen() !== 'tecnocracia' && P.pob > 3000, con: (P) => ({ texto: 'El Moscardón te saca en portada inaugurando una papelera. Se nota el parecido, sobre todo en la papelera. Tu gabinete pide una reunión de crisis; tu madre, dos ejemplares.', op: [
    { t: 'Pedir el original y colgarlo en el despacho', e: { vecinos: 6, influencia: 2 } }, { t: 'Quitarles la publicidad municipal', e: { dinero: x(P, 60), vecinos: -6, influencia: 4 } }, { t: 'Inaugurar otra papelera', e: { dinero: -x(P, 20), vecinos: 3, sociedad: 3 } }] }) },
  { id: 'botijo', de: 'obras', tipo: 'inventado', peso: 2, titulo: 'Un monumento por suscripción popular', cuando: (P) => P.pob > 2500, con: (P) => ({ texto: 'El Moscardón ha abierto una colecta en broma para levantar una estatua al Bache Desconocido. Llevan recogido dinero de sobra. Ahora nadie sabe cómo parar la broma.', op: [
    { t: 'Ponerla, con acto y banda', e: { vecinos: 6, sociedad: 8, dinero: -x(P, 40) } }, { t: 'Usar el dinero para tapar baches', e: { dinero: x(P, 120), vecinos: 2 } }, { t: 'Nombrar una comisión', e: { influencia: 5, vecinos: -2 } }] }) },
  { id: 'estatuilla', de: 'hacienda', tipo: 'inventado', peso: 1.8, titulo: 'El inaugurador incansable', cuando: (P) => P.hechos.length > 2, con: (P) => ({ texto: 'Un ministro viene a inaugurar algo. No ha dicho qué. Trae las tijeras, la cinta y doce fotógrafos, y se va a las dos.', op: [
    { t: 'Que inaugure otra vez el pozo', e: { madrid: 5, vecinos: -1 } }, { t: `Levantar una fachada (${x(P, 160)})`, e: { dinero: -x(P, 160), madrid: 9, vecinos: -3 } }, { t: 'Que inaugure la cola del médico', e: { madrid: -6, vecinos: 8 } }] }) },
];
