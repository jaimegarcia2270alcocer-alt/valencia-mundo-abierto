// Fotos y grabados de época para los recortes. Todos de Wikimedia Commons y en dominio público; solo se han recortado y pasado a sepia. La lista completa, con enlaces, está en docs/BILBAO.md.
const F = import.meta.glob('./fotos/archivo/*.webp', { eager: true, query: '?inline', import: 'default' }), IMG = Object.fromEntries(Object.entries(F).map(([k, v]) => [k.split('/').at(-1).slice(0, -5), v]));
const PIE = {
  crucero: ['Botadura del «Infanta María Teresa» en Sestao, el 30 de agosto de 1890.', 'Grabado de B. Rico sobre dibujo de J. Comba, 1890-1891'],
  hierro: ['La ría y el Abra en el plano que firma don Evaristo de Churruca en marzo de 1889.', 'Plano de E. de Churruca, 1889. Biblioteca Nacional de Francia'],
  sanmames: ['«Idilio en los campos de sport», de Aurelio Arteta.', 'Pintura de A. Arteta, hacia 1913-1914'],
  huelga10: ['Facundo Perezagua, con huelguistas, en 1910.', 'Fotografía de autor desconocido, julio de 1910'],
  puentev: ['El puente transbordador, recién hecho, en 1893.', 'Fotografía de autor desconocido, 1893'],
  colgante: ['El puente de Las Arenas como se imaginaba antes de hacerlo.', 'Grabado de J. M. Riudavets, 1888'],
  estadio: ['San Mamés, el 21 de agosto de 1913.', 'Fotografía de autor desconocido, 1913'],
  arenal: ['El Arenal y la ría, vistos desde San Agustín, hacia 1870.', 'Fotografía de autor desconocido, hacia 1870'],
  huelga: ['«Una huelga de obreros en Vizcaya», pintada dos años después.', 'Pintura de Vicente Cutanda, 1892'],
  ocho: ['«Preparativos del 1.º de mayo».', 'Pintura de Vicente Cutanda, 1894'],
  tren: ['Mujeres trabajando en un cargadero de la ría.', 'Fotografía de autor desconocido, hacia 1880'],
  veta: ['Las minas de Vizcaya en una lámina de 1882.', 'Grabado de Eugenio Vela, 1882'],
  orconera: ['Cargaderos de mineral en la ría, 1882.', 'Grabado de autor desconocido, 1882'],
  amberes: ['La selección española en Amberes, agosto de 1920.', 'Fotografía de autor desconocido, 1920'],
};
/** La imagen de archivo de un recorte: { img, pie, de }, o nada. */
export const deArchivo = (id) => (IMG[id] ? { img: IMG[id], pie: PIE[id]?.[0] ?? '', de: PIE[id]?.[1] ?? '' } : null);
export const RETRATOS = { alzola: 'Revista Instantáneas, 1900', arana: 'Retrato publicado en «Olerkijak», 1919', churruca: 'Grabado de A. Carretero, 1888', perezagua: 'Revista Vida Socialista, 1910', pichichi: 'Autor desconocido, hacia 1910-1920', rivas: 'Revista Instantáneas, 1900', sota: 'Óleo de Ignacio Zuloaga, 1918', unamuno: 'Prensa de 1900, sin firma' };
