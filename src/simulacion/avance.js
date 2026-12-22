// Cómo avanza la historia: décadas que se llenan gastando puntos, y logros que abren cosas nuevas.
export const INICIO = 1964 * 12;
export const PUNTOS = {
  desarrollo: { nombre: 'Desarrollo', color: '#e8730c', gana: 'produciendo más: cuenta el PIB', gasta: 'proyectos, terreno y ayudas a la industria' },
  politica: { nombre: 'Política', color: '#1b3f8b', gana: 'con el apoyo de la gente', gasta: 'ministros, normas, ordenanzas y viajes' },
  sociedad: { nombre: 'Sociedad', color: '#2e8540', gana: 'con barrios agradables y servicios', gasta: 'fiestas y vida de barrio' },
};
export const DECADAS = [
  { nombre: 'Años 60', lema: 'El control es total. Es el momento de levantar una ciudad.', desde: INICIO, hasta: 1970 * 12, meta: { desarrollo: 130, politica: 120, sociedad: 90 } },
  { nombre: 'Años 70', lema: 'Se acerca el final de Franco. Lo que hayas hecho decidirá qué puedes hacer tú.', desde: 1970 * 12, hasta: 1980 * 12, meta: { desarrollo: 210, politica: 210, sociedad: 150 } },
  { nombre: 'Años 80', lema: 'Democracia y autonomía recién estrenadas.', desde: 1980 * 12, hasta: 1984 * 12, meta: { desarrollo: 110, politica: 110, sociedad: 80 } },
];

/** pob: vecinos. pib: millones de pesetas al año. cap: pesetas por persona al año. abre: qué se desbloquea. */
export const LOGROS = [
  { id: 'v40', pob: 40, nombre: 'Los primeros vecinos', da: 100, abre: ['zona2'], texto: 'Ya puedes pintar comercios.' },
  { id: 'p4', pib: 4, nombre: 'La sedera a pleno ritmo', da: 150, abre: ['zona3'], texto: 'Ya puedes pintar industria.' },
  { id: 'v150', pob: 150, nombre: 'Una aldea', da: 150, abre: ['servicio', 'escuela', 'parque', 'historia'], texto: 'Servicios: escuela y jardín de barrio.' },
  { id: 'v300', pob: 300, nombre: 'Un pueblecito', da: 200, abre: ['politica'], texto: 'Política: nombra ministros y cambia normas.' },
  { id: 'p15', pib: 15, nombre: 'Quince millones al año', da: 200, abre: ['terreno', 'semaforo'], texto: 'Compra de terreno y semáforos.' },
  { id: 'v500', pob: 500, nombre: 'Un pueblo', da: 250, abre: ['d2', 'ambulatorio'], texto: 'Densidad media y ambulatorio.' },
  { id: 'v750', pob: 750, nombre: 'Un pueblo con prisa', da: 250, abre: ['proyectos', 'trafico'], texto: 'Proyectos y mapa del tráfico.' },
  { id: 'p32', pib: 32, nombre: 'La Zona arranca', da: 300, abre: ['calle2', 'rotonda', 'deposito'], texto: 'Avenidas, rotondas y depósito de agua.' },
  { id: 'v1000', pob: 1000, nombre: 'Mil vecinos', da: 300, abre: ['fiestas', 'mercado'], texto: 'Fiestas y mercado de barrio.' },
  { id: 'v1500', pob: 1500, nombre: 'Media villa', da: 300, abre: ['e2', 'bus'], texto: 'Vivienda cara y autobuses.' },
  { id: 'p60', pib: 60, nombre: 'Sesenta millones', da: 400, abre: ['ramos', 'subestacion'], texto: 'Ayudas a un ramo de la industria y subestación eléctrica.' },
  { id: 'v2200', pob: 2200, nombre: 'Una villa', da: 400, abre: ['mundo', 'vella'], texto: 'Mundo: tu relación con los de fuera. Y se vende la Ciutat Vella: cómprala en Terreno.' },
  { id: 'v3000', pob: 3000, nombre: 'Una pequeña ciudad', da: 500, abre: ['d3'], texto: 'Densidad alta.' },
  { id: 'p130', pib: 130, nombre: 'Una economía de verdad', da: 600, abre: ['termica', 'bombeo'], texto: 'Central térmica y estación de bombeo.' },
  { id: 'c45', cap: 45000, minimo: 800, nombre: 'Más ricos que la media', da: 500, abre: [], texto: 'Cada vecino produce más de 45.000 pesetas al año, algo por encima de la España de 1964.' },
  { id: 'p220', pib: 220, nombre: 'Doscientos veinte millones', da: 800, abre: ['calle3'], texto: 'Grandes vías.' },
  { id: 'v6000', pob: 6000, nombre: 'Seis mil vecinos', da: 800, abre: [], texto: 'Patraix ya no se reconoce.' },
  { id: 'v10000', pob: 10000, nombre: 'Diez mil vecinos', da: 1200, abre: [], texto: 'En Madrid empiezan a mirar el mapa.' },
  { id: 'v20000', pob: 20000, nombre: 'Veinte mil vecinos', da: 2000, abre: [], texto: 'Esto ya no lo arregla nadie en cuatro días.' },
  { id: 'e_falla', suceso: 'fallas', nombre: 'La primera falla', da: 200, abre: [], texto: 'Ha ardido entera y nadie ha salido ardiendo.' },
  { id: 'e_vella', suceso: 'vella', nombre: 'La Ciutat Vella es tuya', da: 200, abre: [], texto: 'Una muralla en ruinas, calles viejas y ni una casa. Toca la muralla para decidir qué haces con ella.' },
  { id: 'e_muralla', suceso: 'muralla', nombre: 'La muralla entera en pie', da: 1500, abre: [], texto: 'En 1865 la tiraron para dar trabajo a los parados. Aquí no.' },
  { id: 'e_riada', suceso: 'riada', nombre: 'Sobrevivir a la riada', da: 300, abre: [], texto: 'El barro se va. La mancha en la pared, no.' },
];
export const CERRADO = new Set(LOGROS.flatMap((l) => l.abre));
export const quienAbre = (k) => LOGROS.find((l) => l.abre.includes(k));
export const pideLogro = (l) => (l.pob ? `${l.pob.toLocaleString('es', { useGrouping: 'always' })} vecinos` : l.pib ? `PIB de ${l.pib} millones` : l.cap ? '45.000 pts por persona' : 'un suceso');
