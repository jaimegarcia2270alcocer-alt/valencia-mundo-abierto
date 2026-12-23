// Mejoras: ampliaciones compradas que cambian el edificio, lo que da y lo que cuesta. Y épocas: lo viejo se queda viejo hasta que se moderniza.
// Cada mejora es [nombre, texto, coste, efectos, desde qué año, técnica]. Se compran en orden. Los efectos se suman a los del edificio base; «m» vale para toda la ciudad.

export const MEJORAS = {
  // ---- agua ----
  pozo: [['Bomba eléctrica', 'Se acabó el cubo. Un motor pequeño saca el doble.', 160, { agua: 110, mes: 3 }], ['Perforar más hondo', 'Otra capa de agua, sesenta metros más abajo.', 420, { agua: 220, mes: 6 }, 1968]],
  deposito: [['Segundo depósito', 'Uno más bajo al lado, para las horas en que todos se duchan.', 780, { agua: 420, mes: 9 }, 1966], ['Bombas y telemando', 'Se llena de noche, cuando la luz sobra, y nadie sube a mirar el nivel.', 900, { agua: 380, mes: 4 }, 1986]],
  bombeo: [['Más bombas', 'Dos bombas nuevas y una tubería el doble de gorda.', 2600, { agua: 1700, mes: 24, empleo: 4 }, 1967], ['Balsa de reserva', 'Agua guardada para los meses en que el río va flaco.', 3400, { agua: 1500, mes: 18 }, 1978], ['Control por ordenador', 'Avisa de las fugas antes que los vecinos.', 3100, { agua: 1300, mes: -8 }, 1994]],
  acequia: [['Compuerta con motor', 'Abre y cierra sola. El guarda sigue yendo, por si acaso.', 260, { agua: 140, mes: 3 }, 1967], ['Acequia revestida', 'Hormigón en vez de barro: por el camino se perdía la mitad.', 520, { agua: 210, mes: 2 }, 1976]],
  potabilizadora: [['Más decantadores', 'Otra fila de balsas donde el barro se va al fondo.', 5200, { agua: 3600, mes: 42, empleo: 8 }, 1974], ['Filtros de carbón', 'El agua deja de saber a piscina. Más o menos.', 4800, { agua: 1800, mes: 30, m: { calidad: 0.4 } }, 1988], ['Ozono y sala de control', 'Se desinfecta con aire eléctrico y se vigila con pantallas.', 7600, { agua: 4200, mes: 20, empleo: -6 }, 2004]],
  depuradora: [['Tapar las balsas', 'Unas cúpulas y un filtro. Los de al lado abren la ventana por primera vez.', 1900, { humo: -1, mes: 14 }, 1990], ['Tratamiento con luz', 'Lámparas ultravioletas: sale lista para regar lechugas.', 3200, { agua: 1500, mes: 26, m: { cosecha: 1.01 } }, 2000], ['Gas de los lodos', 'Lo que sobra fermenta y mueve un motor. Huele a futuro. Bueno, huele.', 3900, { luz: 600, mes: -18 }, 2008]],
  desaladora: [['Recuperar la presión', 'La salmuera devuelve la fuerza que llevaba. Gasta mucho menos.', 4200, { gasta: -600, mes: -40 }, 2003], ['Segunda línea', 'Otra nave de membranas igual que la primera.', 9800, { agua: 6800, gasta: 900, mes: 150, empleo: 10 }, 2006], ['Tejado de placas', 'El sol paga una parte de la factura.', 3300, { gasta: -500, mes: -20 }, 2012]],
  // ---- luz ----
  caseta: [['Segunda dinamo', 'La misma caldera, dos máquinas.', 190, { luz: 110, mes: 3 }], ['Caldera nueva y chimenea alta', 'Quema mejor y el hollín cae en el pueblo de al lado.', 460, { luz: 190, mes: 5, humo: -0.25, carbon: -0.012 }, 1967]],
  subestacion: [['Dos motores más', 'Ruido doble, luz doble.', 950, { luz: 760, mes: 27, empleo: 3 }, 1967], ['Motores silenciosos', 'Una nave forrada por dentro. Los vecinos vuelven a oírse, y no todos lo agradecen.', 1500, { luz: 520, mes: -6 }, 1984]],
  termica: [['Tercera caldera', 'Más alta, más negra y con más luz.', 4600, { luz: 3000, mes: 34, empleo: 16, humo: 1.4 }, 1970], ['Filtros en las chimeneas', 'El humo sale blanco. La ropa tendida, también.', 2900, { humo: -2.6, mes: 22 }, 1983], ['Turbinas nuevas', 'El mismo carbón da una cuarta parte más de luz.', 5200, { luz: 1900, carbon: -0.006, mes: -10 }, 1995]],
  salto: [['Otra turbina', 'El río pasa dos veces por caja.', 2300, { luz: 1200, mes: 12 }, 1968], ['Escala de peces', 'Una escalera para que suban las anguilas. Suben más que el ascensor del Ayuntamiento.', 700, { mes: 2, m: { calidad: 0.25 } }, 1987], ['Turbina reversible', 'De noche sube agua, de día la suelta.', 4100, { luz: 1600, mes: 6 }, 2005]],
  incineradora: [['Lavado de gases', 'Medio edificio nuevo solo para limpiar el humo.', 3100, { humo: -2.1, mes: 26 }, 1989], ['Separar y reciclar', 'Una nave donde se aparta lo que aún sirve. Aparecen tres dentaduras a la semana.', 2600, { empleo: 26, mes: -20, m: { calidad: 0.4 } }, 1996], ['Calor para los barrios', 'El agua caliente que sobra se manda por tuberías.', 4400, { luz: 1500, mes: 12 }, 2010]],
  molino: [['Palas largas', 'Diez metros más por pala. Arranca con cualquier suspiro.', 1500, { luz: 850, mes: 5 }, 2004], ['Batería al pie', 'Guarda lo de la noche ventosa para el día en calma.', 1700, { luz: 600, mes: 4 }, 2016, 'baterias']],
  gas: [['Segundo grupo', 'Otra turbina y otra chimenea.', 9400, { luz: 9000, mes: 215, empleo: 12, humo: 0.6 }, 2004], ['Aprovechar el calor', 'El escape de una turbina mueve la otra.', 6200, { luz: 4200, mes: 10 }, 2009], ['Quemar hidrógeno', 'Al principio, un poco mezclado. Luego, cada vez más.', 12500, { humo: -1.3, mes: -90, luz: 1500 }, 2032]],
  solar: [['Placas que siguen al sol', 'Giran despacio, como un gato en una ventana.', 1200, { luz: 420, mes: 3 }, 2010], ['Baterías', 'El sol de las dos, a las nueve de la noche.', 1500, { luz: 520, mes: 3 }, 2018, 'baterias']],
  enlace: [['Transformador mayor', 'Pasa más luz de ida y de vuelta.', 1300, { mes: 8, m: { tendido: 1 } }, 1975], ['Subestación blindada', 'Todo dentro de tubos con gas. Ocupa menos y asusta más.', 2900, { mes: -8, m: { tendido: 1 } }, 1998]],
  nuclear: [['Tercera torre de refrigeración', 'El agua vuelve más fría y el reactor puede apretar un poco más.', 14000, { luz: 9000, mes: 80, empleo: 14 }, 1986], ['Turbina más potente', 'Rotor nuevo, el mismo uranio. Sale casi un quinto más de luz.', 21000, { luz: 12500, mes: 60 }, 1994], ['Almacén de residuos', 'Contenedores de hormigón en fila, dentro del recinto. Se vigilan solos y además se vigilan.', 9500, { mes: -130, empleo: 18 }, 2006], ['Doble contención', 'Una segunda cáscara sobre el reactor y bombas de reserva en alto. Cuesta mucho y la gente duerme.', 24000, { mes: 70, empleo: 20, malestar: -0.05, m: { calidad: 0.5 } }, 2012], ['Segundo reactor', 'Otro igual, pero con sesenta años de apuntes.', 52000, { luz: 46000, mes: 520, empleo: 130 }, 2030]],
  marina: [['Más molinos', 'Otra fila, un poco más adentro.', 11000, { luz: 8200, mes: 58, empleo: 3 }, 2020], ['Molinos que flotan', 'Atados al fondo con cadenas, donde sopla de verdad.', 17500, { luz: 13500, mes: 70, empleo: 4 }, 2029]],
  termosolar: [['Otro anillo de espejos', 'Más luz a la torre. De lejos parece un faro con prisa.', 5200, { luz: 2700, mes: 16 }, 2010], ['Tanques de sal fundida', 'Sal a quinientos grados que guarda el calor hasta la mañana.', 6900, { luz: 3300, mes: 12 }, 2013]],
  fusion: [['Imanes mejores', 'El sol se queda más quieto y se le puede pedir más.', 70000, { luz: 60000, mes: 220 }, 2050], ['Fábrica de combustible', 'El tritio se hace aquí mismo. Nadie quiere que se lo expliquen.', 52000, { mes: -380, empleo: 60 }, 2054], ['Segunda cámara', 'Mientras una descansa, la otra brilla.', 120000, { luz: 140000, mes: 520, empleo: 90 }, 2060]],
  // ---- salud ----
  socorro: [['Sala de curas y ambulancia', 'Una furgoneta blanca con sirena. La sirena es del conductor.', 260, { da: 2, radio: 120, mes: 8, empleo: 4 }, 1966], ['Urgencias de noche', 'Alguien despierto a las cuatro de la mañana.', 420, { da: 2, radio: 140, mes: 14, empleo: 6 }, 1979]],
  ambulatorio: [['Rayos X', 'Se ve todo por dentro. Hay quien se arrepiente de preguntar.', 640, { da: 2, radio: 90, mes: 18, empleo: 5 }, 1969], ['Ala de especialistas', 'Ojos, huesos y pies sin ir a la capital.', 1250, { da: 3, radio: 180, mes: 34, empleo: 14 }, 1983], ['Centro de salud integrado', 'Cita por internet, placas en el tejado y la misma cola.', 2100, { da: 3, radio: 160, mes: 20, empleo: 8 }, 2008]],
  hospital: [['Pabellón de urgencias', 'Entrada propia y seis ambulancias en fila.', 3600, { da: 2, radio: 250, mes: 90, empleo: 40 }, 1974], ['Torre de hospitalización', 'Doscientas camas más, casi todas con ventana.', 6800, { da: 3, radio: 350, mes: 170, empleo: 90 }, 1986], ['Helipuerto y quirófanos nuevos', 'Llegan en ocho minutos desde Els Serrans.', 5200, { da: 2, radio: 400, mes: 90, empleo: 30, m: { llegadas: 1.02 } }, 1997], ['Hospital digital', 'Robots que operan y papeles que ya no se pierden. Ahora se pierden las contraseñas.', 7800, { da: 3, radio: 200, mes: -30, empleo: 10, ciencia: 6 }, 2015]],
  materno: [['Incubadoras', 'Doce cunas de cristal y silencio alrededor.', 2400, { da: 2, radio: 180, mes: 60, empleo: 20 }, 1978], ['Hospital de día para niños', 'Paredes de colores y un payaso que viene los martes.', 3300, { da: 3, radio: 220, mes: 70, empleo: 26 }, 1996]],
  clinica: [['Ala privada', 'Habitación individual, dos almohadas y zumo.', 2600, { gana: 60, mes: 18, empleo: 24, malestar: 0.04 }, 1982], ['Turismo de salud', 'Vienen a arreglarse los dientes y se quedan a la paella.', 3900, { gana: 90, mes: 24, empleo: 20 }, 2004]],
  mental: [['Talleres y huerto', 'Tomates con nombre propio.', 780, { da: 2, crimen: 0.08, mes: 16, empleo: 8 }, 1990], ['Atención a domicilio', 'Un equipo que va a casa antes de que haga falta venir.', 1200, { radio: 350, crimen: 0.12, mes: 28, empleo: 12 }, 2009]],
  residencia: [['Jardín y gimnasio', 'Petanca, pesas de medio kilo y mucha competición.', 760, { da: 2, radio: 120, mes: 14, empleo: 6 }, 1984], ['Centro de día', 'Vienen por la mañana y vuelven a dormir a casa.', 1300, { da: 2, radio: 200, mes: 26, empleo: 14 }, 2001]],
  universitario: [['Pabellón de investigación', 'Batas blancas que no ven pacientes, pero los curan.', 9800, { ciencia: 18, mes: 190, empleo: 80 }, 1996], ['Edificio materno y oncológico', 'Dos torres unidas por pasarelas.', 13500, { da: 3, radio: 400, mes: 260, empleo: 130 }, 2006], ['Protonterapia', 'Un acelerador de partículas para apuntar mejor. Muy pocos en el mundo.', 19000, { da: 2, radio: 400, ciencia: 14, mes: 180, empleo: 40, m: { turismo: 12 } }, 2024]],
  // ---- enseñanza ----
  escuela: [['Comedor', 'Lentejas los lunes. Y los jueves, lo que quedó.', 380, { da: 2, radio: 50, mes: 12, empleo: 5 }, 1967], ['Pista y gimnasio', 'Un techo para los días de lluvia. Los cinco.', 720, { da: 3, radio: 70, mes: 12, empleo: 4 }, 1978], ['Aula de ordenadores y patio verde', 'Pantallas dentro y árboles fuera, donde había cemento.', 1050, { da: 3, radio: 90, mes: 16, empleo: 5 }, 2001]],
  guarderia: [['Patio de arena', 'Y una manguera, para después.', 180, { da: 1, radio: 60, mes: 5, empleo: 2 }, 1970], ['Aula de bebés', 'Horario largo para quien entra a las siete.', 420, { da: 2, radio: 90, mes: 14, empleo: 7 }, 1988]],
  oficios: [['Taller de electricidad', 'Al tercer cable suelto se aprende.', 640, { ensena: 0, da: 1, radio: 150, mes: 18, empleo: 8 }, 1970], ['Formación profesional', 'Robots, soldadura fina y prácticas en empresas de verdad.', 1700, { da: 3, radio: 250, mes: 34, empleo: 14, m: { fabrica: 1.015 } }, 1992]],
  instituto: [['Laboratorio y biblioteca', 'Un esqueleto llamado Paco y dos mil libros.', 1100, { da: 2, radio: 120, mes: 26, empleo: 8 }, 1972], ['Gimnasio cubierto', 'También salón de actos, comedor y colegio electoral.', 1500, { da: 2, radio: 120, mes: 22, empleo: 6 }, 1986], ['Bachillerato de ciencias', 'Salen directos a la Politécnica, y alguno llega.', 2300, { da: 2, radio: 200, mes: 40, empleo: 14, ciencia: 3 }, 2003]],
  adultos: [['Aula de idiomas', 'Inglés para quien ya se maneja en tres lenguas y no presume.', 320, { da: 2, radio: 120, mes: 9, empleo: 4 }, 1985], ['Universidad de mayores', 'Llenan la primera fila y hacen preguntas.', 620, { da: 2, radio: 200, mes: 14, empleo: 5, m: { sociedad: 1.01 } }, 2002]],
  conservatorio: [['Auditorio', 'Trescientas butacas y una acústica que perdona poco.', 2200, { da: 2, radio: 200, mes: 30, empleo: 10, m: { turismo: 6 } }, 1987], ['Escuela de danza', 'Suelo de madera y espejos hasta arriba.', 1600, { da: 2, radio: 150, mes: 24, empleo: 10, m: { sociedad: 1.02 } }, 2005]],
  // ---- gobierno ----
  barrio: [['Salón de actos', 'Asambleas, bodas civiles y campeonato de truc.', 380, { da: 2, radio: 100, mes: 10, empleo: 3 }, 1978], ['Ventanilla electrónica', 'Todo por internet. Hay que venir a pedir la clave.', 720, { radio: 250, mes: -14, m: { influencia: 1.02 } }, 2005]],
  comisaria: [['Sala de radio', 'Los coches ya no tienen que volver para enterarse.', 850, { crimen: 0.12, radio: 200, mes: 22, empleo: 8 }, 1974], ['Policía de barrio', 'Uno que conoce a tu madre. Funciona mejor que la porra.', 1200, { crimen: 0.16, da: 2, mes: 34, empleo: 16 }, 1985], ['Centro de mando', 'Una pared de pantallas y alguien que las mira.', 2600, { crimen: 0.2, radio: 300, mes: 40, empleo: 10 }, 2006]],
  juzgado: [['Más salas', 'Los juicios de este año, este año.', 1900, { mes: 46, empleo: 24, m: { limpieza: 0.06 } }, 1983], ['Fiscalía anticorrupción', 'Tres personas, cuarenta cajas y mucha paciencia.', 3200, { mes: 60, empleo: 22, m: { limpieza: 0.12 } }, 1996]],
  colocacion: [['Cursos', 'Se sale con un papel y a veces con un trabajo.', 640, { mes: 22, empleo: 10, m: { empleo: 1.008 } }, 1984], ['Portal de empleo', 'Las mismas ofertas, pero en una pantalla.', 780, { mes: -6, m: { empleo: 1.008 } }, 2003]],
  hacienda: [['Archivo mecanizado', 'Tarjetas perforadas que saben cuánto ganas.', 1300, { mes: 26, empleo: 10, m: { recaudacion: 1.012 } }, 1972], ['Inspección', 'Seis inspectores con traje gris. Se acaba el «sin factura, más barato».', 2400, { mes: 44, empleo: 22, m: { recaudacion: 1.02 } }, 1986], ['Cruce de datos', 'El ordenador ya sabe lo del apartamento.', 3300, { mes: -20, m: { recaudacion: 1.02 } }, 2004]],
  correos: [['Sala de clasificación', 'Una máquina lee las direcciones. La letra de médico, no.', 1200, { mes: 20, empleo: 14, m: { ventas: 1.008 } }, 1976], ['Centro de paquetería', 'Todo lo que se compra a las dos de la mañana llega aquí.', 2600, { mes: 34, empleo: 26, m: { ventas: 1.015 } }, 2010]],
  // ---- barrio ----
  parque: [['Bancos y juegos', 'Un tobogán, dos columpios y sombra.', 90, { da: 1, radio: 30, mes: 2 }, 1966], ['Fuente y quiosco', 'Música los domingos si no llueve, y aquí no llueve.', 190, { da: 2, radio: 40, mes: 4, empleo: 1 }, 1975], ['Arbolado y agua', 'Árboles grandes y un estanque: cinco grados menos en agosto.', 340, { da: 2, radio: 60, mes: 5 }, 2005]],
  mercado: [['Cámaras de frío', 'El pescado del viernes aguanta hasta el viernes.', 420, { da: 1, radio: 60, mes: 8, empleo: 4 }, 1968], ['Paradas nuevas y muelle', 'Los camiones descargan detrás y no en la acera.', 760, { da: 2, radio: 90, mes: 12, empleo: 12, m: { ventas: 1.004 } }, 1987], ['Mercado gastronómico', 'La misma alcachofa, pero de pie y a nueve euros.', 1300, { da: 2, radio: 120, empleo: 16, gana: 26, para: 15000, m: { turismo: 4 } }, 2013]],
  biblioteca: [['Sala de lectura infantil', 'Cojines, cuentos y un «sshhh» muy dulce.', 420, { da: 2, radio: 80, mes: 8, empleo: 3 }, 1973], ['Ala nueva y hemeroteca', 'Todos los periódicos, también los que decían que no pasaría nada.', 980, { da: 2, radio: 140, mes: 16, empleo: 6 }, 1987], ['Mediateca', 'Ordenadores, películas y gente que viene por el aire acondicionado.', 1500, { da: 3, radio: 140, mes: 14, empleo: 5, m: { sociedad: 1.01 } }, 2001], ['Abierta toda la noche', 'Lucernario, terraza y café de máquina. En junio no cabe nadie.', 1800, { da: 3, radio: 200, mes: 26, empleo: 8, ciencia: 2 }, 2016]],
  deporte: [['Piscina cubierta', 'Cloro, gorro y calle lenta.', 1100, { da: 2, radio: 120, mes: 26, empleo: 8 }, 1980], ['Pista de atletismo y gradas', 'Cuatrocientos metros y un club con chándal propio.', 900, { da: 2, radio: 140, mes: 12, empleo: 3 }, 1990], ['Pádel, cómo no', 'Cuatro jaulas de cristal. Ya era tarde para impedirlo.', 1000, { da: 1, gana: 22, para: 16000, mes: 4 }, 2012]],
  bomberos: [['Escalera larga', 'Treinta metros. Llega al ático del alcalde.', 620, { radio: 200, mes: 12, empleo: 5 }, 1972], ['Rescate en agua', 'Lanchas y trajes de neopreno, por si el río.', 980, { radio: 350, mes: 18, empleo: 8 }, 1983], ['Central de emergencias', 'Un solo número para todo.', 1700, { radio: 400, da: 1, mes: 22, empleo: 8 }, 1998]],
  tanque: [['Segunda cámara', 'Otro sótano igual de grande, con el mismo eco.', 1700, { guarda: 1, mes: 6 }, 1980], ['Bombas grandes', 'Se vacía en un día y queda listo para la siguiente.', 1500, { guarda: 0.6, mes: 6 }, 1999]],
  inundable: [['Humedal', 'Carrizos, patos y mosquitos con derechos.', 460, { guarda: 0.5, da: 2, mes: 4 }, 1995], ['Paseo de madera', 'Se pasea por encima del agua y se vende mucho helado.', 520, { da: 2, radio: 120, mes: 5 }, 2008]],
  // ---- negocios ----
  aparcamiento: [['Dos plantas más', 'Hacia arriba, que es gratis.', 900, { gana: 34, mes: 6 }, 1975], ['Barrera automática', 'Ya no hace falta nadie en la garita. Paquito sigue yendo.', 420, { gana: 10, mes: -7, empleo: -3 }, 1993], ['Enchufes para coches', 'Mientras compras, se carga.', 1100, { gana: 24, mes: 4 }, 2019]],
  camping: [['Piscina y bar', 'La paella es a las dos. Los suecos vienen a las doce.', 420, { gana: 18, mes: 6, empleo: 5 }, 1970], ['Bungalós', 'Dormir fuera sin dormir fuera.', 980, { gana: 34, mes: 9, empleo: 6 }, 1989], ['Cabañas en los árboles', 'Lo mismo que en 1970, a trescientos euros la noche.', 1500, { gana: 42, mes: 8, empleo: 4 }, 2016]],
  estadio: [['Focos y marcador', 'Partidos de noche. El marcador también miente.', 2600, { gana: 60, mes: 22, empleo: 6 }, 1970], ['Segundo anillo', 'Doce mil gargantas más.', 6800, { gana: 130, radio: 200, mes: 50, empleo: 16 }, 1982], ['Cubierta y palcos', 'Sombra para todos y canapés para algunos.', 9200, { gana: 170, mes: 46, empleo: 24 }, 1998], ['Pantalla gigante y museo', 'Se puede visitar la copa. Hay una.', 7400, { gana: 140, mes: 20, empleo: 18, m: { turismo: 10 } }, 2014]],
  casino: [['Sala de espectáculos', 'Un mago, dos cantantes y mucho humo.', 2900, { gana: 85, mes: 24, empleo: 26 }, 1983], ['Hotel del casino', 'Para que nadie tenga que irse a casa a pensar.', 6400, { gana: 150, mes: 40, empleo: 48, malestar: 0.04 }, 1999]],
  congresos: [['Pabellón de feria', 'Muebles, azulejos y tarjetas de visita.', 8200, { gana: 150, mes: 70, empleo: 30, m: { turismo: 9 } }, 1996], ['Auditorio acristalado', 'Dos mil butacas, traducción en nueve idiomas y wifi en ninguno.', 9800, { gana: 170, mes: 60, empleo: 24, m: { turismo: 12 } }, 2008]],
  datos: [['Más salas de máquinas', 'Otra fila de armarios que parpadean.', 11500, { gana: 380, gasta: 2900, mes: 70, empleo: 8 }, 2006], ['Refrigerar con agua', 'El calor se va por tuberías y no por la factura.', 7200, { gasta: -2400, mes: -30 }, 2017], ['Calcular para otros', 'Máquinas que contestan preguntas. Gastan como un pueblo.', 19000, { gana: 760, gasta: 5200, mes: 90, ciencia: 8 }, 2024]],
  // ---- ciencia ----
  laboratorio: [['Microscopio electrónico', 'Pesa dos toneladas y mira cosas que no pesan nada.', 2300, { ciencia: 10, mes: 34, empleo: 8 }, 1979], ['Sala blanca', 'Se entra con mono, gorro y sin estornudar.', 4300, { ciencia: 16, mes: 60, empleo: 18 }, 1998], ['Invernadero de ensayo', 'Tomates que aguantan la sal y la sequía.', 2600, { ciencia: 9, mes: 26, empleo: 8, m: { cosecha: 1.01 } }, 2008]],
  parquec: [['Vivero de empresas', 'Doce ideas, dos sueldos y una cafetera italiana.', 5600, { ciencia: 14, mes: 60, empleo: 50, m: { demandaT: 2 } }, 1997], ['Torre de empresas', 'Las que salieron bien ya no caben.', 9800, { ciencia: 20, mes: 80, empleo: 110, m: { demandaT: 3 } }, 2009], ['Laboratorio de microchips', 'Se dibuja con luz. Fabricarlos es otra historia, y otra factura.', 16000, { ciencia: 34, mes: 130, empleo: 60 }, 2024]],
  politecnica: [
    ['Biblioteca central', 'Silencio, mesas largas y un reloj que en exámenes va más deprisa.', 2400, { ciencia: 8, da: 1, mes: 34, empleo: 14 }, 1971],
    ['Centro de cálculo', 'Un ordenador del tamaño de un piso. Suma muy bien.', 3600, { ciencia: 12, mes: 56, empleo: 16 }, 1974],
    ['Invernaderos de agrónomos', 'Naranjas sin pepitas y estudiantes con botas.', 2100, { ciencia: 8, mes: 26, empleo: 10, m: { cosecha: 1.02 } }, 1976],
    ['Bellas Artes', 'Llenan el campus de esculturas. Alguna, a propósito.', 3200, { ciencia: 4, da: 2, radio: 150, mes: 48, empleo: 24, m: { sociedad: 1.03 } }, 1979],
    ['Residencia y polideportivo', 'Se estudia de lejos y se duerme cerca. Se duerme poco.', 4800, { ciencia: 10, da: 2, radio: 200, mes: 60, empleo: 26 }, 1987],
    ['Ciudad de la Innovación', 'Edificios de colores donde un trabajo de clase acaba en empresa.', 11500, { ciencia: 32, mes: 150, empleo: 120, m: { demandaT: 4 } }, 2002],
    ['Cubiertas solares', 'Todo el campus con sombrero de placas.', 3900, { luz: 1400, mes: -30 }, 2011],
    ['Tubo de pruebas', 'Un tren sin aire ni ruedas, hecho por estudiantes. Va rapidísimo durante treinta metros.', 6800, { ciencia: 24, mes: 60, empleo: 20, m: { turismo: 5 } }, 2017],
    ['Superordenador', 'Contesta en un segundo. Lo difícil sigue siendo la pregunta.', 15000, { ciencia: 40, gasta: 900, mes: 110, empleo: 20 }, 2026]],
};

// ---- épocas ----
export const EPOCAS = [[1964, 'de los 60 y 70'], [1980, 'de los 80 y 90'], [2000, 'de los 2000'], [2028, 'del nuevo siglo']];
export const epocaDe = (anyo) => { let e = 0; while (e < 3 && anyo >= EPOCAS[e + 1][0]) e++; return e; };
/** Cuántas épocas lleva de retraso un edificio de trabajo. Las casas no se quedan viejas: tienen su encanto. */
export const atraso = (P, p) => (p.z === 1 || p.z === 4 || !p.n ? 0 : Math.max(0, epocaDe(P.anyo()) - epocaDe(p.an ?? 1964)));
/** Lo que rinde una nave o una oficina vieja frente a una puesta al día. */
export const rinde = (p) => 1 - 0.07 * (p.at ?? 0);
const COSTE_EPOCA = { 2: 130, 3: 210, 6: 320 };

// ---- el edificio tal como está hoy ----
let BASE = null; const HECHOS = new Map();
export const conServicios = (S) => { BASE = S; };
const NORMALES = ['luz', 'agua', 'mes', 'empleo', 'da', 'radio', 'gana', 'para', 'ciencia', 'crimen', 'humo', 'carbon', 'gasta', 'malestar', 'guarda'];
/** Lo que es y lo que da un edificio público con sus mejoras y con los años que lleva encima. */
export function ser(p) {
  const k = `${p.sv}:${p.mj ?? 0}:${p.at ?? 0}`; let S = HECHOS.get(k); if (S) return S;
  const B = BASE[p.sv]; S = { ...B, ms: B.m ? [B.m] : [] };
  for (const [, , , x] of (MEJORAS[p.sv] ?? []).slice(0, p.mj ?? 0)) { for (const q of NORMALES) if (x[q] !== undefined) S[q] = q === 'para' ? x[q] : Math.round(((S[q] ?? 0) + x[q]) * 1e4) / 1e4; if (x.m) S.ms = [...S.ms, x.m]; }
  if (S.humo !== undefined) S.humo = Math.max(0, S.humo); if (S.gasta !== undefined) S.gasta = Math.max(0, S.gasta);
  if (p.at) { S.mes = Math.round(S.mes * (1 + 0.05 * p.at)); if (S.da) S.da = Math.round(S.da * (1 - 0.06 * p.at) * 10) / 10; }
  HECHOS.set(k, S); return S;
}

// ---- comprar ----
export const siguiente = (p) => (p.sv && p.n ? MEJORAS[p.sv]?.[p.mj ?? 0] ?? null : null);
export function pegaMejora(P, p) {
  const M = siguiente(p); if (!M) return 'No queda nada que mejorar'; if (p.mo !== undefined) return 'Ya hay obras'; if (p.dano) return 'Primero hay que limpiarlo';
  if (M[4] && P.anyo() < M[4] && !P.libre) return `Desde ${M[4]}`; if (M[5] && !P.ciencia.hechas.includes(M[5]) && !P.libre) return 'Falta investigar una técnica';
  return P.dinero < M[2] ? 'No hay dinero' : '';
}
/** El primer edificio que se puede mejorar ya, para enseñarlo. */
export const mejorable = (P) => [...P.red.parcelas.values()].filter((p) => p.sv && p.n && p.mo === undefined && siguiente(p) && ['', 'No hay dinero'].includes(pegaMejora(P, p))).sort((a, b) => siguiente(b)[2] - siguiente(a)[2])[0];
/** Semanas de obras de la mejora que toca. */
export const semanas = (coste) => Math.round(6 + Math.sqrt(coste) / 3.2);
export function mejorar(P, p) {
  const mal = pegaMejora(P, p); if (mal) return mal;
  const M = siguiente(p); P.dinero -= M[2]; p.mo = 0; p.mq = 'mejora'; P.cambiadas.add(p.id); return '';
}
export const costeModernizar = (p) => Math.round((p.sv ? BASE[p.sv].coste * 0.16 + (MEJORAS[p.sv] ?? []).slice(0, p.mj ?? 0).reduce((s, m) => s + m[2] * 0.1, 0) : COSTE_EPOCA[p.z] * p.n * (0.6 + 0.4 * (p.at ?? 1))) / 10) * 10;
export function pegaModernizar(P, p) {
  if (!p.n || p.obra || p.z === 1 || p.z === 4) return 'Esto no se moderniza'; if (!atraso(P, p)) return 'Ya está al día'; if (p.mo !== undefined) return 'Ya hay obras';
  return P.dinero < costeModernizar(p) ? 'No hay dinero' : '';
}
export function modernizar(P, p) {
  const mal = pegaModernizar(P, p); if (mal) return mal;
  P.dinero -= costeModernizar(p); p.mo = 0; p.mq = 'epoca'; P.cambiadas.add(p.id); return '';
}
/** Los edificios de trabajo viejos del mismo tipo que hay alrededor: un polígono se moderniza entero. */
export const vecinosViejos = (P, p) => [...P.red.parcelas.values()].filter((q) => q.z === p.z && q.z !== 5 && q.n && !q.obra && q.mo === undefined && atraso(P, q) && Math.hypot(q.x - p.x, q.y - p.y) < 260);
export function modernizarTodo(P, p) {
  const l = vecinosViejos(P, p), c = l.reduce((s, q) => s + costeModernizar(q), 0); if (!l.length) return 'Ya está al día'; if (P.dinero < c) return 'No hay dinero';
  for (const q of l) modernizar(P, q); return '';
}

/** Una semana de obras. Además, algún dueño se anima solo: tarda años, como siempre. */
export function avanzarMejoras(P) {
  const e = epocaDe(P.anyo()), animo = 0.0009 * (0.5 + P.grupos.empresa / 100) * (P.apoyo ? 1.6 : 1);
  for (const p of P.red.parcelas.values()) {
    if (p.mo !== undefined) {
      p.mo += 1 / (p.mq === 'epoca' ? 8 + 4 * p.n : semanas(siguiente(p)?.[2] ?? 100));
      if (p.mo >= 1) { if (p.mq === 'epoca') p.an = P.anyo(); else { const M = siguiente(p); p.mj = (p.mj ?? 0) + 1; P.diario.unshift({ mes: P.mes(), titulo: `Obra acabada: ${M[0].toLowerCase()} (${BASE[p.sv].nombre.toLowerCase()})`, tipo: 'proyecto' }); if (M[2] >= 3000) P.noticia(`Se inaugura: ${M[0].toLowerCase()}`, M[1], 'ciudad', M[2] > 9000 ? 8 : 5); } p.mo = undefined; p.mq = undefined; p.at = atraso(P, p); P.cambiadas.add(p.id); }
      continue;
    }
    if (!p.n || p.obra || p.z === 1 || p.z === 4 || p.sv || epocaDe(p.an ?? 1964) >= e) continue;
    if (P.azar() < animo * (e - epocaDe(p.an ?? 1964))) { p.mo = 0; p.mq = 'epoca'; P.cambiadas.add(p.id); }
  }
}
/** Lo que se guarda de más en cada parcela, solo si hay algo que guardar. */
export const guardarMejoras = (p) => (p.mj || p.an || p.mo !== undefined ? [p.mj ?? 0, p.an ?? 0, p.mo === undefined ? -1 : Math.round(p.mo * 100) / 100, p.mq === 'epoca' ? 1 : 0] : []);
export function cargarMejoras(p, [mj = 0, an = 0, mo = -1, mq = 0], anyo) {
  p.mj = mj; if (mo >= 0) { p.mo = mo; p.mq = mq ? 'epoca' : 'mejora'; }
  p.an = an || (anyo && p.n && p.z !== 1 && p.z !== 4 ? Math.min(anyo, 1964 + Math.floor((((p.id * 7919) % 1000) / 1000) * (anyo - 1963))) : 0); // de las partidas viejas no se sabe el año: se reparte
}
export const EFECTO = { luz: ['Luz', 'kW'], agua: ['Agua', 'm³'], mes: ['Cuesta', '/mes'], empleo: ['Puestos', ''], da: ['Barrio', ''], radio: ['Alcance', 'm'], gana: ['Deja', '/mes'], ciencia: ['Plazas de investigación', ''], crimen: ['Seguridad', ''], humo: ['Humo', ''], carbon: ['Carbón', ''], gasta: ['Gasta luz', 'kW'], malestar: ['Malestar', ''], guarda: ['Agua de riada', ''] };
