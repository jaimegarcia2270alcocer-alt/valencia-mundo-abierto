// Imágenes de la interfaz: iconos de metal, el escudo de la Zona, retratos y recortes de periódico.
const DE = { sitio: 'camion', zona: 'casas', madrid2: 'madrid', plansur: 'rio', cesion: 'historia', jardin: 'arbol', via: 'calle', feria: 'silla', puerto: 'barco', proteger: 'naranja', recalificar: 'grua', politecnico: 'birrete', mercado: 'mercado', buses: 'bus', viviendas: 'bloque', salerpoble: 'playa', salerurba: 'bloque', partido: 'urna', teleclub: 'tele', cine: 'cine', casal: 'libro', fallas: 'falla', mascleta: 'petardo', ninot: 'ninot', bous: 'toro' };
const ICONOS = Object.fromEntries(Object.entries(import.meta.glob('./iconos/*.webp', { query: '?url', import: 'default', eager: true })).map(([k, u]) => [k.slice(9, -5), u]));
export const pintado = (k) => `<img class="pinta" src="${ICONOS[DE[k] ?? k] ?? ICONOS.avance}" alt="" draggable="false" width="112" height="112">`;
export const escudo = () => `<img class="pinta" src="${ICONOS.escudo}" alt="" draggable="false" width="168" height="194">`;
export const DIBUJO_PUNTOS = { desarrollo: 'engrane', politica: 'sello', sociedad: 'abanico' };


// Fotos de archivo en blanco y negro (autores y licencias en docs/FOTOS.md; se preparan con tools/recortes.py).
const FOTOS = Object.fromEntries(Object.entries(import.meta.glob('./fotos/*.jpg', { query: '?url', import: 'default', eager: true })).map(([k, u]) => [k.slice(8, -4), u]));
export const foto = (id) => FOTOS[id];
export const retrato = (id) => `<img class="retrato" src="${FOTOS[id]}" alt="" width="200" height="240">`;
export const recorte = (id) => `<img class="recorte" src="${FOTOS[id]}" alt="" width="330" height="220">`;
/** Portada inventada de «La Voz de la Zona» para un proyecto o una fiesta. El pie dice qué es de verdad la foto. */
export function portada(id, cuerpo, real, anyo) {
  const [titular, pie] = PORTADAS[id];
  return `<div class="portadilla"><div class="cabecera"><b>La Voz de la Zona</b><span>Patraix, ${anyo} · Diario de la mañana · 2 ptas.</span></div><h4>${titular}</h4><div class="columnas"><figure>${recorte(id)}<figcaption>${pie}</figcaption></figure><div><p>${cuerpo}</p><p class="aparte"><b>En la historia real.</b> ${real}</p></div></div></div>`;
}
// titular inventado y pie con lo que se ve de verdad
const PORTADAS = {
  plansur: ['El Turia hace las maletas', 'El Turia desde el puente de Serranos, 1950. Foto: Leo Wehrli'], cesion: ['¿De quién es un río sin agua?', 'El cauce del Turia, 1950. Foto: Leo Wehrli'],
  jardin: ['El río será verde', 'El Jardín del Turia, muchos años después. Foto: Joanbanjo'], via: ['Coches donde hubo patos', 'Obras de una carretera en Sentmenat, 1962. Foto: Josep Serra'],
  feria: ['Aquí se hacen sillas para media España', 'Un taller de madera, 1959. Archivo JOKA, Finlandia'], puerto: ['El puerto abre la puerta', 'El puerto de Valencia, 1909'],
  proteger: ['La huerta no se toca', 'Una barraca de la huerta. Foto: Juan Emilio Prades'], recalificar: ['Donde había coles habrá pisos', 'Obras del depósito de agua de Valencia, 1932'],
  politecnico: ['¡Tenemos politécnica!', 'La Universitat Politècnica, ya en marcha. Foto: Felivet'], mercado: ['Un palacio para los tomates', 'El Mercado Central. Foto: Javier Gzz Zapatero'],
  buses: ['El autobús pasa, y a su hora', 'Una parada de autobús, años 40. Foto: Marjory Collins'], viviendas: ['Pisos para quien los necesita', 'Fotomontaje de esta redacción: así se verían'],
  salerpoble: ['La playa es de todos', 'La playa de El Saler. Foto: Ron Oliver'], salerurba: ['Torres con vistas al mar', 'Fotomontaje de esta redacción: así se vería'],
  partido: ['Nace un partido y ya hay codazos', 'Día de elecciones en Valencia, 1905. Revista Nuevo Mundo'], teleclub: ['Una tele para todo el barrio', 'Dos niñas ante la tele, 1957. Foto: Museo de Helsinki'],
  cine: ['Esta noche, película y pipas', 'Público en un cine, 1943. Foto: Marjory Collins'], casal: ['Libros, teatro y mala cara en Madrid', 'La Biblioteca Pública de Ciudad Real en obras, años 60'],
  fallas: ['Patraix planta su primera falla', 'Falla de la plaza de Mariano Benlliure, Valencia, 1910'], mascleta: ['Hoy, a las dos, mucho ruido', 'Una traca ante la Catedral de Valencia, 1911'],
  ninot: ['El ninot que se parece a alguien', '«Tertúlia de vells», ninot de 1960. Foto: Ferbr1'], bous: ['Bous al carrer: cierren las puertas', 'Fiesta de toros en Castronuño. Fundación Joaquín Díaz'],
  embolat: ['Fuego en la plaza y división en la barra', 'Toro embolado en Fortanete. Foto: Manel Zaera'], pilota: ['Va de bo! Abre el trinquet', 'Pilotaris del Levante del Grao, 1928'],
  trengrau: ['Naranjas en vagón, camino del mar', 'Fotomontaje de esta redacción: así se vería'], viajeros: ['¡Viajeros al tren!', 'Fotomontaje de esta redacción: así se vería'],
  trensur: ['A Madrid sin coger el coche', 'Fotomontaje de esta redacción: así se vería'], trencosta: ['La naranja ya sabe francés', 'Fotomontaje de esta redacción: así se vería'],
  aeropuerto: ['Se busca viento para aeródromo nuevo', 'Fotomontaje de esta redacción: así se vería'], terminal: ['Ya se sube al avión sin mojarse', 'Fotomontaje de esta redacción: así se vería'], regional: ['A Londres por lo que cuesta una paella', 'Fotomontaje de esta redacción: así se vería'], internacional: ['Aterrizan los primeros calcetines con sandalias', 'Fotomontaje de esta redacción: así se vería'],
  julio: ['Julio ya tiene fiesta', 'Certamen musical en la plaza de toros de Valencia, 1960'], mundo: ['Medio mundo viene a ver el fuego', 'Una falla premiada de Valencia, 1912'],
};
export const vacante = () => `<svg class="retrato" viewBox="0 0 64 76" aria-hidden="true"><path fill="#3b3e36" d="M0 0h64v76H0z"/><path fill="#24261f" d="M4 78c0-17 8-22 20-24h16c12 2 20 7 20 24zM18 27C18 12 46 12 46 27c.5 8 0 13-3 18-3 5-7 7.500-11 7.500S24 50 21 45c-3-5-3.500-10-3-18z"/></svg>`;
