// Qué se puede levantar en un solar de Berlín y qué hace. Cada solar del plano representa a diez de verdad, y por eso caben cientos de personas.
// lado: 0 oeste, 1 este, undefined los dos. m: material. h: jornales (meses de cuadrilla). d: dinero (solo donde hay mercado). mes: mantenimiento.
export const OESTE = 0, ESTE = 1;
export const NOMBRE = ['Oeste', 'Este'], PATRON = ['Washington', 'Moscú'];
export const EDIFICIOS = {
  altbau: { nombre: 'Casa de alquiler', texto: 'La casa berlinesa de siempre: cinco plantas, portal ancho y patios detrás.', casa: 600, empleo: 60 },
  huerto: { nombre: 'Huertos', texto: 'Patatas y coles donde había una casa. Dan de comer de abril a octubre.', m: 0, h: 1, d: 0, comida: 9, foto: 'huerto' },
  comedor: { nombre: 'Comedor popular', texto: 'Sopa caliente para quien no tiene cocina. Con lo mismo comen más.', m: 5, h: 2, d: 1, mes: 0.15, serv: 14000, ahorra: 0.012, empleo: 120 },
  carbonera: { nombre: 'Almacén de carbón', texto: 'Guarda carbón en verano para que llegue a enero. Sin él, lo que sobra se pierde.', m: 5, h: 2, d: 1, mes: 0.1, carbon: 90, empleo: 150 },
  escuela: { nombre: 'Escuela', texto: 'Aulas para el barrio. A la larga, gente que sabe hacer cosas.', m: 9, h: 4, d: 3, mes: 0.35, serv: 38000, cabezas: 1, empleo: 420 },
  hospital: { nombre: 'Hospital', texto: 'Menos enfermos y menos muertes en los inviernos malos.', m: 13, h: 6, d: 5, mes: 0.6, serv: 60000, salud: 1, empleo: 1100 },
  parque: { nombre: 'Plaza con tilos', texto: 'Un respiro. Los vecinos de alrededor viven mejor.', m: 1, h: 2, d: 1, mes: 0.08, serv: 12000, gusto: 1 },
  cine: { nombre: 'Cine', texto: 'Dos horas en otro sitio. Muy barato para lo que alegra.', m: 6, h: 3, d: 2, mes: 0.1, serv: 16000, alegria: 0.5, empleo: 160 },
  // oeste
  social: { lado: 0, nombre: 'Vivienda social', texto: 'La pagas tú y la gente la paga despacio. Alquiler bajo garantizado.', casa: 900, m: 12, h: 6, d: 4, mes: 0.05 },
  privada: { lado: 0, nombre: 'Casa privada', texto: 'La levanta un inversor si le dejas y le salen las cuentas.', casa: 760, empleo: 90, h: 6, m: 12, solo: 'inversor' },
  comercio: { lado: 0, nombre: 'Tiendas', texto: 'Escaparates con luz. Dan trabajo e impuestos, y se ven desde el otro lado.', empleo: 1700, m: 9, h: 4, d: 4, tienda: 26000, solo: 'inversor', escaparate: 1 },
  industria: { lado: 0, nombre: 'Fábrica', texto: 'Bombillas, cables y motores. Los dueños vienen si confían.', empleo: 2700, m: 14, h: 6, d: 6, solo: 'inversor', humo: 1 },
  oficinas: { lado: 0, nombre: 'Oficinas', texto: 'Aseguradoras, bancos y muchas plantas de cristal.', empleo: 3800, m: 16, h: 7, d: 9, solo: 'inversor', desde: 1956 },
  radio: { lado: 0, nombre: 'Emisora', texto: 'Se oye en los dos lados. El otro lado lo sabe y le molesta mucho.', m: 8, h: 4, d: 6, mes: 0.5, hilos: 0.5, onda: 1, tope: 3, empleo: 260 },
  // este
  pisos: { lado: 1, nombre: 'Casa nueva de ladrillo', texto: 'Se reparte por méritos, por lista y, a veces, por casualidad.', casa: 820, m: 12, h: 6 },
  palacio: { lado: 1, nombre: 'Palacio obrero', texto: 'Columnas, azulejo y calefacción central para quien pone ladrillos. Carísimo y muy fotografiado.', casa: 900, m: 22, h: 10, gusto: 1, patron: 0.35, desde: 1951, hasta: 1958, empleo: 200 },
  panel: { lado: 1, nombre: 'Bloque de paneles', texto: 'Llega en camión por piezas. Todos iguales, con ascensor y agua caliente.', casa: 1350, m: 13, h: 4, desde: 1959 },
  veb: { lado: 1, nombre: 'Fábrica del pueblo', texto: 'Produce para Moscú, para construir o para las tiendas. Tú repartes.', empleo: 2900, m: 13, h: 6, humo: 1, prod: 1 },
  tienda: { lado: 1, nombre: 'Tienda del Estado', texto: 'Reparte lo que haya. Si no hay, reparte turnos de cola.', empleo: 700, m: 6, h: 3, tienda: 34000 },
  guarderia: { lado: 1, nombre: 'Guardería', texto: 'Abre a las seis. Las madres trabajan y la plantilla de las fábricas se llena.', m: 6, h: 3, serv: 30000, mano: 0.012, empleo: 260, desde: 1950 },
  cultura: { lado: 1, nombre: 'Casa de cultura', texto: 'Baile, ajedrez y un discurso corto. El baile es lo que llena.', m: 9, h: 4, serv: 26000, alegria: 0.7, hilos: 0.35, empleo: 200 },
  comisaria: { lado: 1, nombre: 'Oficina de Seguridad', texto: 'Una puerta sin cartel. Sabrás más de tus vecinos y ellos hablarán menos.', m: 6, h: 3, vigila: 1, tope: 8, empleo: 420, desde: 1950 },
  // después de 1989
  loft: { lado: 2, nombre: 'Casa rehabilitada', texto: 'Fachada nueva, ascensor y un alquiler que hace mirar dos veces.', casa: 620, empleo: 80, h: 5, solo: 'inversor' },
  club: { lado: 2, nombre: 'Sala de baile', texto: 'Una fábrica vacía, cuatro altavoces y una puerta que decide quién entra.', m: 2, h: 1, d: 1, alegria: 1.2, turismo: 1, empleo: 180 },
  ministerio: { lado: 2, nombre: 'Edificio de gobierno', texto: 'Mucho cristal para que se vea trabajar.', m: 18, h: 8, d: 14, mes: 0.6, empleo: 4200, capital: 1 },
  vacia: { lado: 2, nombre: 'Fábrica cerrada', texto: 'La vendieron por un marco. El marco era falso.', solo: 'nadie' },
  taller: { lado: 2, nombre: 'Naves nuevas', texto: 'Ordenadores, medicinas y gente en vaqueros.', empleo: 2600, m: 12, h: 5, d: 8, solo: 'inversor', desde: 1992 },
};
/** Lo que tarda y cuesta quitar un escombro o arreglar una casa tocada. */
export const LIMPIAR = { h: 1, da: 2.2 }, REPARAR = { h: 2, m: 6 };
export const PERMISOS = { 1: { nombre: 'Viviendas', k: 'privada', c: '#5fae4b' }, 2: { nombre: 'Tiendas', k: 'comercio', c: '#2d86c4' }, 3: { nombre: 'Fábricas', k: 'industria', c: '#e0a11b' }, 4: { nombre: 'Oficinas', k: 'oficinas', c: '#8b6fc0' } };
