// Todo lo que se puede levantar: dónde cabe, cuánto cuesta (pesetas), cuánto tarda (días) y para qué sirve.
export const EDIFICIOS = {
  casa: { nombre: 'Casa de vecinos', t: 0, en: ['casco', 'abando'], p: 2200, d: 40, cabe: 20, clase: 'casco', da: '20 vecinos que pagan consumos.', nota: 'Portal estrecho, cuatro pisos y un mirador para vigilar a los otros miradores.' },
  obrera: { nombre: 'Casa obrera', t: 0, en: ['mina', 'desierto'], p: 1300, d: 28, cabe: 24, clase: 'obrera', da: '24 vecinos para la mina, el muelle y el horno.', nota: 'Dos cuartos, una cocina y paredes que lo oyen todo.' },
  barracon: { nombre: 'Barracón', t: 0, en: ['mina'], p: 450, d: 10, cabe: 40, clase: 'obrera', da: '40 camas baratas. Baja el ánimo y la salud.', nota: 'Dicen que es provisional. Las tablas ya han echado raíces.' },
  villa: { nombre: 'Villa con jardín', t: 1, en: ['arenas', 'abando'], p: 8500, d: 80, cabe: 9, clase: 'rica', da: 'Una familia con dinero. Paga mucho y se queja por carta.', nota: 'Torreta, galería y un banco desde el que mirar la otra orilla.' },
  fuente: { nombre: 'Fuente', t: 0, en: null, p: 650, d: 12, agua: 220, mes: 5, da: 'Agua para 220 vecinos.', nota: 'Agua limpia. La ría queda para los barcos y para el que no pregunta.' },
  lavadero: { nombre: 'Lavadero', t: 0, en: null, p: 900, d: 16, sirve: 400, mes: 8, da: 'Más salud para 400 vecinos, y todas las noticias del barrio.', nota: 'Aquí se sabe todo un día antes que en el periódico.' },
  taberna: { nombre: 'Taberna', t: 0, en: ['casco', 'mina', 'desierto', 'abando'], p: 950, d: 14, sirve: 350, renta: 45, da: 'Ánimo para 350 vecinos y 45 pesetas al mes.', nota: 'Cuatro mesas, un porrón y dos coros que no se hablan.' },
  iglesia: { nombre: 'Iglesia', t: 1, en: ['casco', 'desierto'], p: 7500, d: 70, sirve: 1500, vejez: 26, mes: 20, da: 'Ánimo, y la villa parece mucho más antigua.', nota: 'Se entrega con goteras. Sin goteras, nadie cree que sea gótica.' },
  mercado: { nombre: 'Mercado', t: 1, en: ['casco', 'desierto', 'abando'], p: 6000, d: 55, sirve: 1200, renta: 190, da: 'Ánimo para 1.200 vecinos y 190 pesetas al mes.', nota: 'Bacalao, alubias y opiniones.' },
  ayuntamiento: { nombre: 'Casas consistoriales', t: 1, en: ['casco', 'abando'], p: 13000, d: 100, uno: 1, vejez: 12, mes: 90, da: 'Dos cuadrillas más y un aire de cosa seria.', nota: 'El balcón se hizo primero, por si había que salir.' },
  escuela: { nombre: 'Escuela', t: 1, en: null, p: 5200, d: 50, sirve: 700, mes: 70, da: 'Ánimo para 700 vecinos. Los mayores también miran por la ventana.', nota: 'Se enseña a leer, a escribir y a decir que la escuela es de 1312.' },
  hospital: { nombre: 'Hospital', t: 1, en: ['mina', 'desierto', 'abando'], p: 12500, d: 90, sirve: 1500, mes: 160, da: 'Mucha salud para 1.500 vecinos.', nota: 'Camas, sábanas limpias y ventanas que abren.' },
  cuadra: { nombre: 'Cuadra de bueyes', t: 0, en: ['mina'], p: 900, d: 12, lleva: 900, peones: 10, da: 'Baja 900 toneladas al mes hasta la ría.', nota: 'Dos bueyes por carro. Los bueyes conocen el camino; el carretero, casi.' },
};
/** Lo que no va en un solar: tiene su propio sitio en el mapa. */
export const OBRAS = {
  corta: { nombre: 'Mina a cielo abierto', sitio: 'minas', p: [3500, 9000, 20000], d: [25, 40, 60], t: 4000, peones: 55, da: '4.000 toneladas al mes por cada escalón, si hay gente.', nota: 'Al monte se le quita la tapa y debajo sale rojo.' },
  cargadero: { nombre: 'Cargadero', sitio: 'muelles', p: [1600, 12000], d: [18, 60], t: [70, 520], peones: [16, 30], da: 'Llena un barco cada vez. El segundo escalón es de hierro y va ocho veces más deprisa.', nota: 'El mineral baja solo. Subirlo otra vez no lo ha pedido nadie.' },
  tren: { nombre: 'Ferrocarril minero', sitio: 'linea', p: [46000], d: [150], lleva: 30000, peones: 40, da: 'Baja 30.000 toneladas al mes. Los bueyes se jubilan.', nota: 'Ancho de vía: el que han dicho los ingleses.' },
  hierro: { nombre: 'Muelle de Hierro', sitio: 'linea', p: [40000], d: [260], peones: 0, da: 'Doma la barra de Portugalete: entran barcos el doble de grandes y no encallan.', nota: 'Cientos de metros de muelle para que la arena se lo piense.' },
  aereo: { nombre: 'Tranvía aéreo', sitio: 'linea', p: [24000], d: [80], lleva: 9000, peones: 14, da: 'Baja 9.000 toneladas al mes en cubos colgados de un cable.', nota: 'Sombrero recomendado debajo.' },
  horno: { nombre: 'Alto horno', sitio: 'hornos', p: [110000], d: [240], come: 3000, renta: 3400, peones: 210, da: 'Convierte 3.000 toneladas al mes en 3.400 pesetas, 210 empleos y mucho humo.', nota: 'No se apaga nunca. Los vecinos lo usan de reloj.' },
};
export const pieza = (k) => EDIFICIOS[k] ?? OBRAS[k];
