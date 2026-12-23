// Servicios que llegan con los años: más hospitales, más escuelas, oficinas públicas, negocios del Ayuntamiento y centrales grandes.
// tema: en qué pestaña del menú sale. m: efecto en toda la ciudad (se suma hasta «tope» edificios). gana: miles de pesetas al mes con «para» vecinos. tecnica: hay que investigarla en la Politécnica.
export const TEMAS = { salud: 'Salud', escuela: 'Enseñanza', gobierno: 'Gobierno', vida: 'Barrio', negocio: 'Dan dinero', ciencia: 'Ciencia' };
export const MAS = {
  // salud
  socorro: { tema: 'salud', nombre: 'Casa de socorro', coste: 480, mes: 20, empleo: 8, radio: 400, da: 5, texto: 'Un médico, una camilla y mucho yodo. Mejora los barrios a menos de 400 m.' },
  materno: { tema: 'salud', nombre: 'Hospital materno-infantil', coste: 7200, mes: 240, empleo: 130, radio: 1300, da: 7, desde: 1971, m: { llegadas: 1.06 }, tope: 2, texto: 'Se nace mejor, y las familias se quedan. Llega un poco más de gente a toda la ciudad.' },
  clinica: { tema: 'salud', nombre: 'Clínica privada', coste: 5200, mes: 60, empleo: 70, radio: 900, da: 4, gana: 95, para: 14000, desde: 1970, malestar: 0.12, texto: 'Moqueta y revistas. Paga un alquiler al Ayuntamiento, pero a quien no puede entrar no le hace gracia.' },
  mental: { tema: 'salud', nombre: 'Centro de salud mental', coste: 2600, mes: 80, empleo: 30, radio: 1100, da: 5, crimen: 0.25, desde: 1986, texto: 'Alguien que escucha, por fin. También baja un poco la delincuencia.' },
  residencia: { tema: 'salud', nombre: 'Residencia de mayores', coste: 2400, mes: 70, empleo: 34, radio: 700, da: 5, desde: 1974, texto: 'Dominó, sol y visitas los domingos.' },
  universitario: { tema: 'salud', nombre: 'Hospital universitario', coste: 26000, mes: 820, empleo: 460, radio: 2600, da: 14, tecnica: 'trasplantes', ciencia: 12, texto: 'El hospital que sale en las noticias: 2.600 m a la redonda. Aquí también se investiga: 12 plazas más para la Politécnica.' },
  // enseñanza
  guarderia: { tema: 'escuela', nombre: 'Guardería', coste: 520, mes: 26, empleo: 12, radio: 380, da: 5, m: { empleo: 1.01 }, tope: 5, texto: 'Las madres también trabajan fuera. Mejora los barrios a menos de 380 m.' },
  oficios: { tema: 'escuela', nombre: 'Escuela de oficios', coste: 1600, mes: 64, empleo: 24, radio: 900, da: 5, ensena: 1, m: { fabrica: 1.03 }, tope: 3, texto: 'Tornos, soldadura y madera. Los jornaleros aprenden un oficio y los talleres rinden más.' },
  instituto: { tema: 'escuela', nombre: 'Instituto', coste: 3200, mes: 120, empleo: 48, radio: 1000, da: 8, ensena: 2, texto: 'De aquí salen titulados, poco a poco. Sin institutos, a la Politécnica le faltan alumnos.' },
  adultos: { tema: 'escuela', nombre: 'Escuela de adultos', coste: 700, mes: 24, empleo: 8, radio: 700, da: 4, ensena: 1, desde: 1973, texto: 'Gente de sesenta años que escribe su nombre por primera vez.' },
  conservatorio: { tema: 'escuela', nombre: 'Conservatorio', coste: 3000, mes: 72, empleo: 26, radio: 800, da: 6, m: { sociedad: 1.05 }, tope: 1, desde: 1970, texto: 'En esta tierra hay más bandas que semáforos. Da un 5 % más de puntos de sociedad.' },
  // gobierno
  barrio: { tema: 'gobierno', nombre: 'Oficina de barrio', coste: 850, mes: 42, empleo: 16, radio: 700, da: 4, m: { influencia: 1.06 }, tope: 4, texto: 'Una ventanilla cerca de casa. Cada una da un 6 % más de puntos de política (hasta cuatro).' },
  comisaria: { tema: 'gobierno', nombre: 'Comisaría', coste: 1900, mes: 88, empleo: 34, radio: 1200, da: 2, crimen: 0.5, texto: 'Baja la delincuencia de toda la ciudad. Lo que se le ordene es cosa tuya: Política, Orden.' },
  juzgado: { tema: 'gobierno', nombre: 'Juzgados', coste: 4200, mes: 130, empleo: 60, radio: 900, da: 2, m: { limpieza: 0.15 }, tope: 2, crimen: 0.25, texto: 'Bajan la corrupción, incluida la tuya. Tardan, pero llegan.' },
  colocacion: { tema: 'gobierno', nombre: 'Oficina de empleo', coste: 1100, mes: 46, empleo: 18, radio: 800, da: 2, m: { empleo: 1.025 }, tope: 3, texto: 'Junta a quien busca con quien necesita. Algo más de trabajo en toda la ciudad.' },
  hacienda: { tema: 'gobierno', nombre: 'Delegación de Hacienda', coste: 3400, mes: 96, empleo: 50, m: { recaudacion: 1.05 }, tope: 2, texto: 'Se cobra un 5 % más de lo que ya se debía. No se puede decir que caiga bien.' },
  correos: { tema: 'gobierno', nombre: 'Correos y Telégrafos', coste: 2200, mes: 60, empleo: 40, radio: 900, da: 3, m: { ventas: 1.03 }, tope: 1, texto: 'Cartas, giros y paquetes. Los comercios venden un poco más.' },
  // negocios
  aparcamiento: { tema: 'negocio', nombre: 'Aparcamiento de pago', coste: 1500, mes: 16, empleo: 5, gana: 58, para: 12000, desde: 1968, m: { coches: 1.01 }, tope: 5, texto: 'Se cobra por dejar el coche quieto. Atrae algún coche más.' },
  camping: { tema: 'negocio', nombre: 'Camping', coste: 900, mes: 14, empleo: 10, gana: 34, para: 5000, de: 'turismo', texto: 'Suecos con sandalias. Cuantos más turistas, más da.' },
  estadio: { tema: 'negocio', nombre: 'Estadio', coste: 9000, mes: 120, empleo: 40, radio: 1500, da: 4, gana: 210, para: 22000, texto: 'Domingos de gritos y pipas. La Unió Esportiva Patraix deja de jugar en un bancal.' },
  casino: { tema: 'negocio', nombre: 'Casino', coste: 6800, mes: 80, empleo: 70, gana: 260, para: 24000, de: 'turismo', desde: 1978, crimen: -0.45, malestar: 0.1, texto: 'La casa siempre gana, y la casa eres tú. Trae también gente que no quieres.' },
  congresos: { tema: 'negocio', nombre: 'Palacio de congresos', coste: 15000, mes: 210, empleo: 60, gana: 330, para: 40000, desde: 1990, m: { turismo: 25 }, tope: 1, texto: 'Dentistas de medio mundo con una chapa en el pecho. Llena hoteles.' },
  datos: { tema: 'negocio', nombre: 'Centro de datos', coste: 21000, mes: 160, empleo: 26, gana: 620, para: 1, gasta: 5200, tecnica: 'internet', ciencia: 4, texto: 'Fotos de comidas de todo el mundo, guardadas aquí. Da mucho dinero y se bebe 5.200 kW.' },
  // ciencia
  laboratorio: { tema: 'ciencia', nombre: 'Instituto de investigación', coste: 4800, mes: 110, empleo: 60, radio: 500, da: 3, ciencia: 30, texto: 'Treinta plazas más de investigación. Hacen falta titulados que quieran ocuparlas.' },
  parquec: { tema: 'ciencia', nombre: 'Parque científico', coste: 14000, mes: 240, empleo: 180, radio: 700, da: 5, ciencia: 55, m: { demandaT: 5 }, tope: 3, desde: 1988, texto: 'Donde los apuntes se vuelven empresas. 55 plazas y más industria.' },
  // luz
  enlace: { grupo: 'luz', nombre: 'Subestación de enlace', coste: 1900, mes: 26, empleo: 6, texto: 'Aquí llega la red nacional. Une esta subestación con la línea tendiendo postes: comprarás la luz que te falte y venderás la que te sobre.' },
  nuclear: { grupo: 'luz', nombre: 'Central nuclear', coste: 58000, mes: 720, empleo: 190, luz: 44000, rio: 700, lejos: 1100, tecnica: 'nuclear', lento: 5, texto: 'Luz para una provincia entera, sin humo. Junto al río y a más de 1.100 m de cualquier casa. Nadie la quiere de vecina.' },
  marina: { grupo: 'luz', nombre: 'Molinos en el mar', coste: 19000, mes: 96, empleo: 8, luz: 10500, varia: 'viento', mar: 900, tecnica: 'eolicamar', texto: 'Aspas enormes frente a la costa. El edificio, a menos de 900 m del mar.' },
  termosolar: { grupo: 'luz', nombre: 'Torre solar', coste: 12500, mes: 60, empleo: 12, luz: 6400, varia: 'sol', tecnica: 'termosolar', texto: 'Cientos de espejos miran a una torre. Guarda calor para la noche.' },
  fusion: { grupo: 'luz', nombre: 'Central de fusión', coste: 160000, mes: 900, empleo: 220, luz: 120000, tecnica: 'fusion', unica: true, lento: 7, texto: 'Un sol pequeño en una nave grande. Llevaba cien años faltando treinta.' },
};
