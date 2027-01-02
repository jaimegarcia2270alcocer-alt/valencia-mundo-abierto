// Qué se puede levantar en un solar de Berlín y qué hace. Cada solar del plano representa a diez de verdad, y por eso caben cientos de personas.
// lado: 0 oeste, 1 este, undefined los dos. m: material. h: jornales (meses de cuadrilla). d: dinero (solo donde hay mercado). mes: mantenimiento.
// cali: lo buena que es la casa, de 0 a 1.
// gente: vecinos que hay que tener para que se pueda construir. desde y hasta: años.
export const OESTE = 0, ESTE = 1;
export const NOMBRE = ['Oeste', 'Este'], PATRON = ['Washington', 'Moscú'];
export const EDIFICIOS = {
  // los primeros pasos, iguales en los dos lados
  barracon: { nombre: 'Barracones', texto: 'Madera, una estufa y doce literas por sala. Para salir de la tienda de campaña es un palacio.', casa: 200, cali: 0.3, m: 1, h: 1, d: 0.3, hasta: 1952 },
  bomba: { nombre: 'Bomba de agua', texto: 'Una palanca, un cubo y las noticias del barrio.', agua: 1200, m: 1, h: 1, d: 0.2, gente: 420, hasta: 1954 },
  huerto: { nombre: 'Huertos', texto: 'Patatas y coles donde habrá una casa. Dan de comer de abril a octubre.', m: 0, h: 1, d: 0, comida: 0.4, gente: 480 },
  tejar: { nombre: 'Taller de ladrillo', texto: 'Limpia el ladrillo de las pilas y cuece el que falta. Sin él no hay casas de verdad.', m: 1, h: 2, d: 0.6, mes: 0.02, ladrillo: 2.4, empleo: 90, tope: 6, gente: 560, humo: 1 },
  casita: { nombre: 'Casa sencilla', texto: 'Ladrillo, dos plantas y tejado propio. La primera noche nadie duerme: miran el techo.', casa: 300, cali: 0.5, empleo: 10, m: 3, h: 2, d: 0.8, gente: 700 },
  carbonera: { nombre: 'Almacén de carbón', texto: 'Guarda carbón en verano para que llegue a enero. Sin él, lo que sobra se pierde.', m: 2, h: 2, d: 0.5, mes: 0.02, carbon: 2.5, empleo: 40, gente: 850 },
  comedor: { nombre: 'Comedor popular', texto: 'Sopa caliente para quien no tiene cocina. Con lo mismo comen más.', m: 2, h: 2, d: 0.4, mes: 0.05, ahorra: 4000, empleo: 40, gente: 1000 },
  mercado: { nombre: 'Mercado', texto: 'Doce puestos y un toldo. Se vende poco y se habla mucho.', m: 2, h: 2, d: 0.6, mes: 0.02, tienda: 4000, empleo: 110, gente: 1300 },
  obrador: { nombre: 'Talleres', texto: 'Un carpintero, un zapatero y uno que arregla lo que rompen los otros dos.', m: 3, h: 2, d: 0.9, empleo: 330, gente: 1700 },
  escuela: { nombre: 'Escuela', texto: 'Aulas para el barrio. A la larga, gente que sabe hacer cosas.', m: 6, h: 4, d: 2, mes: 0.12, serv: 14000, cabezas: 1, empleo: 160, gente: 2300 },
  parque: { nombre: 'Plaza con tilos', texto: 'Un respiro. Los vecinos de alrededor viven mejor.', m: 1, h: 2, d: 0.6, mes: 0.03, serv: 6000, gusto: 1, gente: 3000 },
  altbau: { nombre: 'Casa de alquiler', texto: 'La casa berlinesa de siempre: cinco plantas, portal ancho y patio detrás.', casa: 600, cali: 0.7, empleo: 45, m: 7, h: 4, d: 2.2, gente: 3400 },
  deposito: { nombre: 'Torre del agua', texto: 'Llena el grifo de todo un distrito. Se jubila la palanca; las noticias pasan al portal.', agua: 45000, m: 9, h: 5, d: 3, mes: 0.15, empleo: 60, gente: 4200 },
  hospital: { nombre: 'Hospital', texto: 'Menos enfermos y menos muertes en los inviernos malos.', m: 11, h: 6, d: 4, mes: 0.35, serv: 34000, salud: 1, empleo: 520, gente: 5000 },
  cine: { nombre: 'Cine', texto: 'Dos horas en otro sitio. Muy barato para lo que alegra.', m: 6, h: 3, d: 2, mes: 0.05, serv: 13000, alegria: 0.5, empleo: 70, gente: 6000 },
  cocheras: { nombre: 'Cocheras del tranvía', texto: 'Con ellas vuelve el tranvía a las avenidas abiertas. Llega tarde, pero ya hay de qué quejarse.', m: 12, h: 6, d: 4, mes: 0.4, empleo: 420, tranvia: 1, tope: 3, gente: 7500 },
  // oeste
  social: { lado: 0, nombre: 'Vivienda social', texto: 'La pagas tú y la gente la paga despacio. Alquiler bajo garantizado.', casa: 900, cali: 0.9, m: 10, h: 5, d: 4, mes: 0.03, gente: 9000, desde: 1949 },
  privada: { lado: 0, nombre: 'Casa privada', texto: 'La levanta un inversor si le dejas y le salen las cuentas.', casa: 760, empleo: 60, h: 6, m: 12, solo: 'inversor' },
  comercio: { lado: 0, nombre: 'Tiendas', texto: 'Escaparates con luz. Dan trabajo e impuestos, y se ven desde el otro lado.', empleo: 650, m: 9, h: 4, d: 4, tienda: 9000, solo: 'inversor', escaparate: 1 },
  industria: { lado: 0, nombre: 'Fábrica', texto: 'Bombillas, cables y motores. Los dueños vienen si confían.', empleo: 1500, m: 14, h: 6, d: 6, solo: 'inversor', humo: 1 },
  oficinas: { lado: 0, nombre: 'Oficinas', texto: 'Aseguradoras, bancos y muchas plantas de cristal.', empleo: 2200, m: 16, h: 7, d: 9, solo: 'inversor', desde: 1956 },
  radio: { lado: 0, nombre: 'Emisora', texto: 'Se oye en los dos lados. El otro lado lo sabe y le molesta mucho.', m: 6, h: 4, d: 4, mes: 0.3, hilos: 0.5, onda: 1, tope: 3, empleo: 120, gente: 5500, desde: 1946 },
  // este
  pisos: { lado: 1, nombre: 'Casa nueva de ladrillo', texto: 'Se reparte por méritos, por lista y, a veces, por casualidad.', casa: 820, cali: 0.8, m: 9, h: 5, gente: 8000, desde: 1948 },
  palacio: { lado: 1, nombre: 'Palacio obrero', texto: 'Columnas, azulejo y calefacción central para quien pone ladrillos. Carísimo y muy fotografiado.', casa: 900, m: 18, h: 9, gusto: 1, patron: 0.35, desde: 1951, hasta: 1958, empleo: 100 },
  panel: { lado: 1, nombre: 'Bloque de paneles', texto: 'Llega en camión por piezas. Todos iguales, con ascensor y agua caliente.', casa: 1350, cali: 0.95, m: 12, h: 4, desde: 1959 },
  veb: { lado: 1, nombre: 'Fábrica del pueblo', texto: 'Produce para Moscú, para construir o para las tiendas. Tú repartes.', empleo: 1600, m: 8, h: 5, humo: 1, prod: 1, gente: 2600 },
  tienda: { lado: 1, nombre: 'Tienda del Estado', texto: 'Reparte lo que haya. Si no hay, reparte turnos de cola.', empleo: 330, m: 5, h: 3, tienda: 12000, gente: 7000 },
  guarderia: { lado: 1, nombre: 'Guardería', texto: 'Abre a las seis. Las madres trabajan y la plantilla de las fábricas se llena.', m: 5, h: 3, serv: 16000, mano: 16000, empleo: 120, desde: 1950 },
  cultura: { lado: 1, nombre: 'Casa de cultura', texto: 'Baile, ajedrez y un discurso corto. El baile es lo que llena.', m: 7, h: 4, serv: 20000, alegria: 0.7, hilos: 0.35, empleo: 90, gente: 5500 },
  comisaria: { lado: 1, nombre: 'Oficina de Seguridad', texto: 'Una puerta sin cartel. Sabrás más de tus vecinos y ellos hablarán menos.', m: 6, h: 3, vigila: 1, tope: 8, empleo: 200, desde: 1950 },
  // después de 1989
  loft: { lado: 2, nombre: 'Casa rehabilitada', texto: 'Fachada nueva, ascensor y un alquiler que hace mirar dos veces.', casa: 620, empleo: 60, h: 5, solo: 'inversor' },
  club: { lado: 2, nombre: 'Sala de baile', texto: 'Una fábrica vacía, cuatro altavoces y una puerta que decide quién entra.', m: 2, h: 1, d: 1, alegria: 1.2, turismo: 1, empleo: 90 },
  ministerio: { lado: 2, nombre: 'Edificio de gobierno', texto: 'Mucho cristal para que se vea trabajar.', m: 18, h: 8, d: 14, mes: 0.6, empleo: 2400, capital: 1 },
  vacia: { lado: 2, nombre: 'Fábrica cerrada', texto: 'La vendieron por un marco. El marco era falso.', solo: 'nadie' },
  taller: { lado: 2, nombre: 'Naves nuevas', texto: 'Ordenadores, medicinas y gente en vaqueros.', empleo: 1500, m: 12, h: 5, d: 8, solo: 'inversor', desde: 1992 },
  // las partidas guardadas apuntan el número de orden: lo nuevo, siempre al final
  bomberos: { nombre: 'Parque de bomberos', texto: 'Tres puertas, una torre para secar mangueras y una campana. Cuanto más cerca, menos se quema.', m: 5, h: 3, d: 2.5, mes: 0.12, empleo: 130, gente: 2700 },
  guardia: { nombre: 'Comisaría', texto: 'Un farol azul, dos coches y un mostrador. Si llegan pronto, se roba menos.', m: 5, h: 3, d: 2.5, mes: 0.12, empleo: 150, gente: 4600 },
};
/** Vecinos para que lleguen las demás herramientas. */
export const GENTE_BARRIO = 2000, GENTE_PERMISOS = 6500;
/** Lo que devuelve el derribo: ladrillo por cada montón que se retira. */
export const LIMPIAR = { h: 1, da: 1.5 };
export const PERMISOS = { 1: { nombre: 'Viviendas', k: 'privada', c: '#5fae4b' }, 2: { nombre: 'Tiendas', k: 'comercio', c: '#2d86c4' }, 3: { nombre: 'Fábricas', k: 'industria', c: '#e0a11b' }, 4: { nombre: 'Oficinas', k: 'oficinas', c: '#8b6fc0' } };
/** Las casas, de peor a mejor: es lo que levantan solas las cuadrillas en el barrio señalado. */
export const CASAS = ['barracon', 'casita', 'altbau', 'pisos', 'social', 'panel'];
