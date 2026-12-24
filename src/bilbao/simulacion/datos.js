// Lo que decide cómo empieza la partida, todo junto: el año, el dinero y la excusa. Se cambia aquí y en ningún otro sitio.
export const CARTA = 1300; // carta puebla, 15 de junio de 1300 (real)
export const INICIO = { anyo: 1876, mes: 8, dinero: 42000, primera: { anyo: 1890, mes: 5 }, cierre: { anyo: 1914, mes: 8 }, tercera: { anyo: 1923, mes: 9 }, cuarta: { anyo: 1936, mes: 7 } };
export const EDAD = INICIO.anyo - CARTA;
export const PROLOGO = {
  lugar: 'Bilbao, agosto de 1876',
  titulo: 'Esto ya estaba así',
  entrada: `Bilbao tiene ${EDAD} años. Falta construirlo.`,
  hojas: [
    { t: 'Un papel en regla', x: 'El 15 de junio de 1300, don Diego López V de Haro firmó la carta que fundaba la villa de Bilbao. Hasta aquí, todo verdad.' },
    { t: 'Un cajón', x: 'Lo que no dice ningún libro es que el escribano archivó la carta en «Asuntos resueltos» y se fue a comer. Nadie avisó a los albañiles.' },
    { t: `${EDAD} años después`, x: 'Ha acabado la última guerra carlista. Los ingleses preguntan por el hierro de Triano y por la ciudad de al lado. Don Prudencio Archilla, del Archivo, ha bajado a mirar. Hay una ría, un monte y una vaca.' },
    { t: 'Usted', x: 'Hay que levantar Bilbao antes de que alguien se dé cuenta. Con cuidado: las piedras tienen que parecer viejas, los vecinos tienen que parecer de toda la vida, y a Madrid se le dice que estaba en obras.' },
  ],
};
