# Plan

## Estado (22-12-2026)

**Segunda versión jugable**, rehecha con las respuestas del usuario.

- [x] Empieza desde cero; agua y luz por las calles; tres niveles de gente; chabolas; salarios y alquileres de mercado
- [x] Historia por puntos, logros que abren cosas, compra de terreno, expropiación, industria por ramos
- [x] Curvas, rotondas, semáforos; sonido hecho por código; ficha de cada edificio con lo que le falta
- [x] Ciutat Vella: muralla en ruinas que se derriba o se rehabilita, y calles viejas vacías
- [x] Gráficos «Mediterráneo realista»: tejas, balcones, azoteas, coches aparcados, gente; tres calidades y automático (`src/vista/calidad.js`)
- [x] Ciudad grande: con las calles principales reales caben 13.000 edificios; una semana de juego se calcula en unos 0,1 s
- [x] Interfaz de metal con iconos propios, fotos de archivo y recortes de periódico; modo «Realista» para gráfica dedicada
- [x] Comercio por mercancías y rutas, comarcas, aranceles, empresas, sindicatos, nivel de vida y euros de 2026
- [x] Mapa ampliado, trenes, aeropuerto, metro, tranvía, carril bici y distritos
- [x] Orden público, historia real hasta 2026, futuro inventado y tres niveles de complejidad
- [x] Calles a distinto nivel: puentes, pasos elevados y túneles
- [x] Puerto y aeropuerto a la vista, que crecen con lo que haces; gente a pie por calles y calles peatonales
- [x] Siete jugadores automáticos con maneras distintas de jugar (`npm run equilibrio`)
- [x] Cuarta clase de vivienda, «De lujo» (villas, palacetes y torres): solo se construye con jardín, servicios, silencio y sin bloques baratos al lado. Los barrios suben o bajan de categoría solos (`barrios.js`)
- [x] Empresarios inventados con cadenas de tiendas, cartas con exigencias, celos y amenaza real de irse (`magnates.js`)
- [x] Cinco ayudas públicas en Política → Ayudas; subirlas justo antes de votar da votos y corrupción
- [x] Periódico de cada mes, «La Voz de la Zona» (`prensa.js` y `periodico.js`)
- [x] Siete tipos de persona y seis animales de modelado propio (`figuras.js`), finos de cerca y sencillos de lejos; ajuste «Multitud» en Opciones. Solo se dibuja a quien cae en pantalla
- [x] Reloj de la ciudad (`src/vista/horas.js`): un día son 24 minutos y se elige en Opciones. Horas punta con sentido (ida por la mañana, vuelta por la tarde), colas y semáforos; los coches se crean donde se mira. Viajeros y aforo por línea, y reparto de cómo se mueve la gente. Quitada la carta de 2020

- [x] Recados (`recados.js`): vecinos con nombre piden cosas pequeñas con plazo; pagan y dejan huella en la calle. Uno cada vez, más seguidos los dos primeros años
- [x] Segunda subida de gráficos: ventanas hundidas de verdad (se calcula en `detalle.js`), paredes laterales con ventanas, pretiles, trastos y coladas en azoteas y fachadas, árboles de hojas también en Altos y maleza detrás de las casas. «Realista» tiene luz propia: sol bajo, sombra dura y color de película. Cuesta un 22 % más de triángulos en Medios y un 30 % en Altos
- [x] Berlín desde 1945, prototipo jugable aparte (`berlin.html`, rama `berlin`): dos bandos, rival, 1989 y ciudad entera. Diseño, fuentes y lo que falta en [BERLIN.md](BERLIN.md)

- [x] Mandos (23-12-2026): pestañas grandes en columna, proyectos con el botón siempre a la vista y «Cómo se consigue», árbol que se arrastra, pantalla completa (F), esconder mandos (H), tamaño de los mandos en Opciones, avisos con botón «Ir» y lista de promesas pendientes (`pendientes.js`)
- [x] Sonido según la zona que se mira (`entorno` y `mezcla` en `sonido.js`), cámara que frena al soltar y árboles nuevos de copa llena

- [x] Aligerado (23-12-2026): árboles con tres niveles de detalle en bloques pequeños, sombras con el nivel sencillo y dibujo pausado con menús abiertos. A 300 m sobre la ciudad de 1973: Media de 4,8 a 2,0 millones de triángulos, Alta de 6,2 a 2,8, Realista de 8,2 a 4,2

- [x] Guardado que no se pierde (1-1-2027, `src/guardado/`): antes se escribía cada tres meses de juego en `localStorage`, que tarda hasta dos minutos en llegar al disco; si el móvil cerraba la aplicación, se perdía (probado: semana 85 → 12). Ahora, cada 10 segundos si algo ha cambiado, a IndexedDB; al salir, también al cajón de siempre; y cada 45 segundos, comprimida, a la cuenta de Claude de quien puede escribir en la página (capacidades `db` y `user`). Varias ciudades a la vez, copias para volver atrás, aviso si no se puede guardar y pregunta si se ha seguido en otra ventana o aparato. Igual en las tres ciudades. Pruebas: `pruebas/guardado.test.js` y `npm run guardado` (juega, mata el navegador y mira qué queda)
- [x] Pantalla completa sola al pulsar Continuar o Nueva partida, en las tres ciudades (`src/interfaz/completa.js`). Se quita con el botón, con F o en Opciones, y se acuerda
- [x] Avisos con sentido (1-1-2027): causa con cifra, consecuencia y botón; tres como mucho; se callan (`avisos.js`, `motivos.js`). Deshacer, mantenimiento a la vista, demanda con motivo, mapa de tráfico que se abre solo, urgencias que sufren los atascos y rotondas de tres tamaños. Lista viva y comparación con Cities: Skylines en [PULIDO.md](PULIDO.md)
- [x] Historia y política unidas (1-1-2027, `src/simulacion/rumbo.js`, pestaña Política → Rumbo): el peso de cada grupo sale de lo que se construye; 18 rasgos que dejan las decisiones; ocho sucesos reales que se ven venir y golpean según cómo esté la ciudad; 13 sucesos que recuerdan lo que se hizo antes; pactos de gobierno y cansancio por ganar seguido

## Siguiente

0. Optimizar Valencia un poco más y retomar Bilbao y Berlín (usuario, 23-12-2026, después de ver Valencia acabada). Ramas `bilbao`, `bilbao-ria` y `berlin-graficos`.
   - Sabido: en cruces muy cerrados alguna esquina de casa roza la acera (unas 3 de cada 3.400). Cambiar la regla movería casas de partidas guardadas.

**Rumbo (usuario): sin final, como Cities: Skylines. La clave es que la ciudad tenga vida propia.** Ampliar solo cuando esté pulido.

1. **Escuchar al usuario** y medir la fluidez en su Pixel 8 Pro, su ThinkPad y su portátil con gráfica: solo se ha probado en un navegador automático.
2. Que las décadas de 1980 en adelante se vean distintas: edificios, coches y ropa de cada época.
3. Ciudad de las Artes, circuito y estadios como edificios que se colocan. Se puede aprovechar lo archivado en `paseo-v1`.
4. Textos en valenciano.

## Decisiones

- Los empresarios con cadenas son inventados: a una persona real no se le pueden atribuir cartas ni amenazas. Mercadona sigue como empresa real, solo con hechos documentados.
- Al colocar un edificio se ve transparente bajo el ratón (rojo si no cabe) y el menú lleva miniaturas. Si cambia un modelo, repetir `tools/miniaturas.cjs`.
- El menú de cada herramienta se recoge al elegir o al tocar el mapa; queda una etiqueta con lo elegido y «Cambiar» (lo pidió el usuario).

- Una ciudad de más de 2.500 vecinos paga limpieza y luces, cada vez más por persona: antes sobraban millones hacia 1968. En partidas automáticas quedan ahora de 6 a 14 millones en el mes 144.
- Desde 1978 la ciudad paga «Colegios y médicos» y los sueldos suben un 1,8 % al año: sin eso, en los 80 sobraban millones y la gente se empobrecía cada década.
- `P.progreso()` es cuánto llevas de la década; `P.productividad()`, cuánto han subido los sueldos desde 1964.
- Rumbo artístico elegido por el usuario entre tres maquetas: Mediterráneo realista, con interfaz de azulejo.
- El usuario cambió el rumbo: del juego de conducir a uno de gestión. El anterior queda en la rama `paseo-v1`.
- Mapa parecido al real, no una copia exacta: trabajar de forma eficiente.
- Dificultad media. Mercado Central como monumento. Políticos reales solo en Madrid.
- Las reglas van separadas del dibujo para probarlas solas con partidas automáticas.
- Las calles se trazan de cuatro maneras: recta (ángulos limpios y alineada con los cruces vecinos), curva suave (sigue la calle de salida), manzanas de esquina a esquina y a mano.
- Una vivienda ya construida puede subir de densidad, pero no cambiar de clase sin derribar.

## Por decidir

- Licencia del código (sin ella, otros no tienen permiso claro para reutilizarlo)
- Alojamiento web fijo

## Vida propia (hecho)

- Sin final: perder las elecciones, quebrar, cansar a Madrid o ser condenado son **tropiezos** (`tropiezos.js`). La partida sigue. Las décadas continúan después de 2060.
- **Vecinos**: seis familias inventadas que viven en casas reales de la simulación y cambian de generación (`familias.js`, frases en `estampas.js`).
- **Memoria**: lo que respondes se guarda en `P.memoria` y algunos sucesos vuelven años después (`ECOS`). Las familias escriben cartas (`CARTAS`).
- **Pulso**: equipo de fútbol inventado, calles de moda y comentarios sueltos (`pulso.js`). Calles y tiendas con nombre (`callejero.js`).
- **Portada** de «La Voz de la Zona» al cambiar de década (`portada.js`); se guardan en Historia.
- Dinero parado: baja el apoyo y Madrid se lleva una parte.
- **Ritmo** (`PASO`, `LARGA` en `avance.js`): de cada cinco meses de ciudad pasan como mucho tres de historia, y cada década pide un 25 % más de puntos. Pasados los 800 vecinos la ciudad también crece más despacio. Si se acerca un hecho histórico, no salta ninguno al azar, para que caiga en su fecha.
- El tráfico se calcula sobre listas de números (`malla` y `alcanzar` en `trafico.js`): mismo resultado que antes, unas cinco veces más rápido.
- Un rescate sustituye al anterior y su cuota no pasa del 8 % de los ingresos: antes se sumaban y no se salía de la quiebra.
- **Siguientes ciudades**: Bilbao y después Berlín desde 1945. Plan en `docs/CIUDADES.md`.
- **Ahora**: antes de Bilbao, pulir Valencia al máximo y dar vida a la ciudad (pedido por el usuario).
- **Vida en la calle (hecho)**: `src/vista/escenas.js` dibuja terrazas, puestos, quioscos, ropa tendida, críos con balón, petanca, palomas, llauradors, carros y tractores; en marzo, guirnaldas, fallas de barrio y cremà; de noche en fiestas, fuegos artificiales. Solo cerca de donde se mira (0,2 ms por imagen con la gente incluida).
- **Siguiente**: que sobre menos dinero en ciudades maduras, menos meses sin novedad, fallas distintas cada año, cruces de carril bici.

## Politécnica, luz y servicios (hecho)

- **Gran riada**: el agua se calcula por casillas (`agua.js`), con diques, canales y balsas (`riadas.js`, `vista/riada.js`).
- **Ciencia** (`ciencia.js`): investigadores que se atraen con sueldo, titulados y calidad de vida, y 30 técnicas en cinco filas. Las centrales y plantas nuevas se investigan; no salen con logros.
- **Red nacional** (`electrica.js`, `vista/tendido.js`): la línea pasa a 2,3 km al oeste. Con terreno propio, postes y una subestación de enlace se compra la luz que falta y se vende la que sobra.
- **Catálogo** (`catalogo.js`, modelos en `vista/plantas3.js`): 31 edificios más, por pestañas. `m` es un efecto en toda la ciudad y `tope`, cuántos cuentan.
- **Teletrabajo**: `teletrabajo()` en `trafico.js`, desde 2010.
- Los sucesos de todo esto están en `sucesos2.js`. Un hecho con fecha puede llevar `si`: solo sale si tiene sentido.

## Aerolíneas, reparto e inspector (hecho)

- **Aerolíneas** (`aerolineas.js`), **oficinas, teletrabajo y expats** (`expats.js`): pestañas Vuelos y De fuera.
- **Cada partida es distinta** (`reparto.js`, `tramas.js`, `opinion.js`, `prensa.js`): familias, sucesos, dueño del periódico y preocupaciones salen de `P.cuna`. Sátira documentada en `docs/SATIRA.md`.
- **Pasos a nivel** (`vista/pasos.js`): barreras y semáforos donde una calle cruza la vía. Una calle que corre a lo largo de la vía se corta.
- **Inspector** (`npm run inspector`): busca lo que se pisa. Quedan de uno a cinco sitios sueltos por ciudad de prueba.

## La Albufera (hecho)

- El mapa llega al límite sur del municipio (`limite`); `nucleo` es el mapa de antes. Lago, Devesa, playa, arrozales y 18 pueblos salen de `tools/mapa.py`.
- `simulacion/pueblos.js` da un sitio a cada casa y lo reserva. `red.albufera` son los terrenos del lote único.
- `simulacion/albufera.js`: cuatro voces (El Palmar, El Saler, llauradors y patos), compuertas, barcas, precio, paja del arroz, doce obras y sucesos. Se abre con 3.300 vecinos.
- `vista/lago.js`: pueblos, barracas, barcas, cañas, pinos, garzas y embarcaderos. El color del agua dice cómo está; el del arroz, en qué mes estás (`sembrarArroz`).
- Las partidas guardadas de antes cargan con los caminos nuevos (`abrirCaminos`).
- **Siguiente**: bot que mide la diversión, más historia de Valencia, medir requisitos mínimos.

## Grandes obras (hecho)

- `simulacion/grandes.js`: seis obras en el cauce viejo, con sitio fijo y reservado (`sitioDe`, `reservar`). Se abren con el cauce cedido y 12.000 vecinos, de una en una. Tres contratas, sobrecoste que sube solo, una decisión al acabar cada fase, cintas y esqueleto si falta dinero.
- `vista/grandes.js`: cada pieza es una función; la obra crece por altura, con pilares, valla y grúas.
- `npm run diversion` (`pruebas/medidor.js`) mide señales de diversión: novedades, decisiones con miga, cosas que hacer, meses muertos. `-- sucesos` lista respuestas que sobran.
- Dinero parado: el límite baja a unos cinco meses de ingresos y Madrid se lleva más.
- Berlín está en `berlin.html`, unido a `main` (`docs/BERLIN.md`); se entra desde el menú principal.

## Medición de rendimiento

Ciudad de 74.000 vecinos (2003), 1920×1080, Chromium sin tarjeta gráfica. Se repite con el guardado `pruebas/ciudades/`.

- Memoria de la pestaña: 0,72–0,9 GB. Datos en la tarjeta: unos 80 MB de formas y 14 MB de texturas, sin contar sombras ni pantalla.
- Triángulos por imagen: 0,6–1,6 millones; hasta 518 órdenes de dibujo de lejos y 113–172 de cerca.
- La semana costaba hasta 71 ms de golpe. Ahora se reparte en trozos; el mayor es el tráfico, 29 ms de media y 42 el peor en esa ciudad.
- Sin medir: imágenes por segundo en un equipo con gráfica integrada, en el ThinkPad y en el Pixel 8 Pro. Aquí no hay tarjeta gráfica.

## Historia de 1982 a 2016 y listas de construir (hecho)

- `simulacion/historia2.js`: Mundial 82, Tous, la Ruta, la Lonja, El Cabanyal, La Punta y Fallas en la UNESCO.
- Las respuestas que dan dinero dicen cuánto. La prueba de sucesos cubre también las grandes obras y estos.
- En ordenador, la lista de construir se reparte en filas: antes las últimas centrales quedaban fuera de la pantalla.
- El robot dice qué tapa un botón que no se puede tocar.
- Bots hasta 2137 con la historia acelerada (`PRISA=20 SALTO=6 node pruebas/equilibrio.mjs normal 91 420`): sin roturas. El avaricioso sigue acumulando demasiado dinero.

## Luz de carbón, inspector de piezas y catálogo (hecho)

- La «caseta» es ahora una fábrica de luz: caldera de carbón, chimenea y carbonera. La Zona empieza con 120 toneladas; después el carbón se compra solo y el jugador elige cuántos meses guarda. Sin carbón, alumbra menos de la mitad. La térmica también lo quema; la central de motores, no.
- Dos sucesos: huelga en las minas y sábanas grises. Cinco más para cuando sobra dinero (`caja.js`).
- `pruebas/modelos.test.js` revisa cada edificio pieza a pieza: cables que atraviesan paredes, piezas flotando y cosas fuera de su parcela. Encontró ropa sin cuerda, depósitos en el aire y espejos sin pie; está arreglado.
- `tools/catalogo.cjs` hace hojas numeradas con todos los edificios para que el usuario los revise. Repetirlo cuando cambien modelos.
- Gráficos: fuera las bandas del suelo en Alta, Ultra y Realista (la sombra de contacto leía entre dos píxeles); colores menos chillones en todos los niveles; el automático sube la nitidez si al equipo le sobra fuerza.
- Menos coches aparcados en los sesenta: suben con los años.

## Mejoras, épocas y modelos nuevos (hecho)

- Cada edificio público tiene entre dos y nueve mejoras (`mejoras.js`): cuestan, tardan, cambian lo que da y añaden piezas al edificio. La Politécnica tiene nueve y la nuclear cinco.
- Fábricas, tiendas y oficinas envejecen: hay modelos de los 60, los 80, los 2000 y del futuro (`trabajo.js`). Se modernizan uno a uno o el polígono entero; las casas no.
- Los modelos se dibujan a 36 m de fondo y `Obra.k` los encaja en la parcela de 26. Lo redondo, los coches y la gente usan `suelto()` para no aplastarse. La prueba de modelos comprueba la medida real.
- Las barras (torres, tuberías, banderas) recibían la luz del revés y salían oscuras: corregido en `geometria.js`.
- Los bots compran mejoras. En 480 meses acelerados el normal hizo 266, pero pasó 263 meses con dinero y sin nada en que gastarlo: faltan gastos grandes para ciudades ricas.
- Queda: tres edificios de partidas viejas junto a las vías.

## Berlín con los criterios de Valencia (casi hecho)

- `docs/CRITERIOS.md` recoge todo lo que ha pedido el usuario. Manda en las dos ciudades.
- Reparto nuevo de 24 personas con oficio y don; cada puesto vacante ofrece tres candidatos. Iconos de metal propios, miniaturas en la paleta, precio y edificio transparente antes de gastar, mejoras de edificios y cinco niveles de gráficos.
- Monumentos con más detalle y plaza; el Palacio ya no pisa el río. `berlin-modelos.test.js` y `berlin-plano.test.js` vigilan piezas flotando y solares encima de calles, agua o monumentos.
- Queda: fotos de archivo para los personajes de Berlín. Wikimedia limita mucho las búsquedas desde aquí; mientras, van dibujados con aspecto de foto antigua.

## El Plan (hecho)

- `plan.js`: cada cuatro años, cinco apuestas al azar de doce. El jugador elige una (dos desde 9.000 vecinos) y cuánto promete. Se paga cada mes según lo que entra y lo que hay guardado. A mitad pasa algo y al final se rinden cuentas. Lo cumplido da una ventaja para siempre, cada vez menor si se repite. Sin dinero se para; se puede romper.
- En la partida se guarda como `cuatro`; `P.plan()` ya era otra cosa (los planes de ciudad).
- Bot normal, 480 meses acelerados: de 263 meses rico y sin nada que hacer (semilla 57) a 3 (semilla 58). El avaricioso, que no firma planes, se queda en 144.
- Con SALTO=6 los años corren seis veces más que la ciudad; no sirve para juzgar el ritmo histórico.

## Más historia real (hecho)

- `historia2.js`: IVAM y Canal 9 (1989), doblete del Valencia (2004), plaza del Ayuntamiento peatonal (2020) y Capital Verde (2022). Fuentes en `docs/DATOS.md`.

## Choques visuales (repaso)

- Bocas de metro y paradas buscan sitio en todas las calles del cruce y en los dos lados; no pisan edificios, farolas ni vías. Las farolas no salen en mitad de la calle de al lado. Quien está cruzando cuando baja la barrera sale por el lado más corto. El inspector ya no se engaña al colocar el tren encima de otro paso.
- Queda: al ensanchar un camino, unas pocas casas encajonadas entre dos calles (13 de 1.621 en la ciudad de 2003) no pueden apartarse y rozan la acera.

## Dedo, pasos de peatones y mejores gráficos (hecho)

- Con el dedo, lo que se va a construir o derribar se queda puesto sin pagar: ✓ verde lo hace y ✗ roja sale. En Valencia y en Berlín; con ratón sigue siendo un clic.
- `red.cebras()` coloca solos los pasos de peatones: de acera a acera, uno en los tramos cortos y ninguno donde no cabe. Las rayas y los semáforos se apartan de ellos.
- Gráficos de los dos juegos un escalón arriba. «Media» tiene sombra en los rincones y más nitidez; «Alta» y «Ultra» usan relieve, reflejos y luz del modo realista con colores vivos. El ordenador empieza en «Alta» y el automático baja si no puede; el móvil empieza en «Media».
- Queda: medir «Alta» en el portátil del usuario (aquí no hay tarjeta gráfica) y las islas pequeñas de los cruces muy cerrados.

## Realista que se nota, patios, tierra y árboles de calle (hecho)

- El modo «Realista» lleva sol bajo y cálido, sombras frías, bruma dorada, el fondo algo desenfocado, más contraste y noches de verdad. Todo en `cine.js` y `ambiente.js`; solo con `pleno`.
- Calles y avenidas con árboles en su alcorque. Las casas tienen patio trasero con tapia, trastero, pila, macetas y a veces parra (`trasera` en `edificios.js`). Piscinas con borde y tumbonas.
- Tierra en «Altos» y «Realista»: arcilla y polvo, sendas con rodadas, piedras y bultos con su lado en sombra (`detalle.js`). El suelo de los solares acaba en un borde irregular (`matSolar`). Los surcos ya no crecen detrás de las casas.
- La tierra tiene zonas secas y húmedas, terrones, piedras y rodadas de carro (`REAL` en `detalle.js`, Alta y Realista).
- Coches, camiones y tranvía modelados que cambian con la época (`vehiculos.js`). `clic.js` salva los clics que caían justo al redibujar un botón.
- Medido a 300 m en la ciudad de 1973, triángulos por cuadro: Media 3,3 M, Alta 4,5 M, Realista 6,4 M. La fluidez en un ordenador con tarjeta gráfica está sin medir.
- Bilbao 1876 está en el menú; su plan largo está en `docs/BILBAO.md`.
- Ría de Bilbao: barcos por época, astillero con encargos, botaduras y dique, y gente en los muelles. Euskalduna y La Naval ya están en su sitio y su historia se cuenta con sucesos hasta 1988. Alrededor hay zona fabril (vías, vagones, carbón, tapias y casas obreras) y cada avería de botadura tiene su encuadre y su texto. Queda abrir las páginas de las fuentes y leerlas enteras.

## Colocar edificios sin pelearse, y gráficos que no se hunden (hecho)

- `red.solarCerca()` es el imán: apuntando cerca de una calle, el edificio cae en el mejor solar libre (antes uno vacío que un campo) y no salta con un temblor. Lo que se ve es lo que se pone. Cruces, calles y carriles también se cogen apuntando cerca.
- En el móvil, al levantar el dedo se borraba el edificio de muestra (`pointerleave` del dedo) y se confirmaba a ciegas. Arreglado, con una flecha que se ve aunque haya una torre delante. La yema puede resbalar 14 puntos y un doble clic no pone dos.
- `src/vista/ritmo.js` decide cuándo bajan los gráficos en automático: no cuenta los tirones sueltos, deshace la bajada si no ayuda, vuelve a subir y no pasa de «Media» hacia abajo salvo apuro grande. Solo en Valencia; Berlín y Bilbao siguen con el de antes.
- Queda: medir la fluidez en un teléfono y un portátil de verdad.

## Grupos, pleno y leyes (hecho)

- `cortes.js`: una norma se propone, tarda unos meses y se vota. Mientras, se habla con cada grupo o se le da algo. También se puede firmar por decreto: es al momento y enfada más cada vez. Lo que pierde no vuelve en doce meses.
- Cada grupo tiene un dirigente con carácter (cambia cada unos dieciséis años), un peso que sale de lo construido y un apoyo con sus motivos sumados. Si no se le hace caso, empuja y acaba dando un golpe propio (manifestación, persiana bajada, tractorada, maletín a Suiza).
- Pestaña Grupos, pleno con hemiciclo y previsión de voto en cada norma. Se abre con el capítulo «Cuatro sillas y una mesa» (rumbo y 1.200 vecinos).
- `leyes.js`: siete leyes y votaciones reales entre 1966 y 2023.
- Los jugadores automáticos usan el pleno. Equilibrio comparado con la versión anterior: parecido en las siete maneras de jugar. El «prudente» ya perdía la paciencia de Madrid antes de este cambio.

## Urgencias (hecho)

- `urgencias.js`: incendios, enfermos y robos desde el tercer año, cuando ya se puede construir su base. Sale la base que antes llega por calle; el atasco frena a la sirena la mitad que a los demás. Si los bomberos tardan, lo quemado cierra meses y puede pasar al de al lado.
- `sirenas.js`: se ven salir, circular con luz y sirena, atender (fuego, humo y agua) y volver. Los coches se apartan. La chapa de la policía cambia con los años.
- Tráfico enseña minutos, casas a las que se llega a tiempo, mapa de colores y el sitio donde más falta hace otra base. Dos avisos nuevos.


## Acabado Paradox de la interfaz (hecho en Valencia)
- **Globos que explican** (`src/interfaz/globos.js` y `conceptos.js`): cada cifra de arriba dice de dónde sale, sumando a sumando, con su gráfica. Dentro hay palabras subrayadas que abren otro globo. Con ratón, al pararse; con el dedo, al dejarlo puesto o al tocar la palabra. En el móvil, el escudo enseña el resumen entero.
- Los textos de todos los paneles subrayan solos las palabras con ficha (`PALABRAS`). Para explicar algo nuevo basta con añadir su ficha.
- `P.mod(clave, base, lista)` deja dicho quién pone cada parte; `motivosMadrid` junta lo de Madrid. Lo que se cuenta y lo que se calcula es lo mismo (`pruebas/conceptos.test.js`).
- **Gráficas** (`graficas.js`) con años, máximo, mínimo y la cifra de cada mes. El historial ya no pierde los primeros años: lo antiguo se guarda de seis en seis meses.
- **En marcha**: lista a la derecha con el proyecto, la norma en el pleno, la gran obra, la investigación, las elecciones y lo prometido.
- **Gobierno** reordenado: periódico a un lado, Parlamento y cifras al otro, lo que se nota ahora y los ministros antes que los motivos.
- `npm run globos` los prueba con ratón y dedo en un navegador.

## Berlín: calles propias en cualquier dirección (hecho)

- Abierta la primera calle del plano, la herramienta Calle deja trazar calles propias: recta, curva o manzanas enteras, hacia donde se quiera y enganchadas a cualquier cruce. Avenida y gran vía llegan con los años. Cuestan un tercio más que las del plano.
- `src/berlin/simulacion/propias.js` decide dónde caben, qué solares salen y qué calles del plano dejan de poder abrirse. Los nombres de estas calles son inventados.
- Derribar quita una calle propia si no tiene casas. Las partidas viejas siguen abriendo.
- Con el dedo: se toca el principio, se toca el final, y ✓ la construye. El robot de Berlín también traza calles a mano.

## Berlín con acabado Paradox (hecho)

- **Leyes y grupos** (`grupos.js`): una ley se propone, se negocia tres o cuatro meses y se vota. Se habla con cada grupo (un hilo) o se le promete otra ley para dentro de dos años. Cada grupo dice por qué está contento, qué pide y qué mueve. El otro lado también legisla.
- **Despacho** en cuatro hojas: Colaboradores, Leyes, Grupos y En marcha.
- **Globos** en la barra y en los paneles (`conceptos.js`), con la misma suma que usa el juego (`motivosAnimo`), y seis gráficas en Mercado.
- **Urgencias**: dos edificios nuevos, minutos por calle, sitio donde más falta hace otra base, fuego, luces y sirena. Comparte `sirenas.js` con Valencia.
- El ánimo de la gente se acostumbra a vivir bien: sin eso, con las leyes nuevas acababa siempre cerca de 90.

## Bilbao con acabado Paradox (hecho)

- Hecho: **leyes y grupos** (`acuerdos.js`, `grupos.js`): quince leyes de 1882 en adelante, nueve grupos, comida o promesa para sacar votos, y leyes de Madrid que ya no se votan. **Globos**, gráficas y **En marcha** (`conceptos.js`, `marcha.js`).
- Hecho: **socorro** (`urgencias.js`, `vista/socorro.js`): casa de bombas, bomba de mano, de vapor con caballos y de motor; camilla, coche de caballos y ambulancia; guardias. Comparte `sirenas.js`.
- La gente se acostumbra a vivir bien: resta ánimo según crece la villa.
- Decisión: las calles de Bilbao siguen siendo las del plano. El usuario pidió trazarlas libres solo en Berlín.
- Hecho: **de 1936 a hoy** (`estatus.js`, `etapae.js`, `etapaf.js`): 65 sucesos, tres generaciones más, el sitio de Bilbao en el mundo (gestos, tratados, consultas, moneda), siete edificios y seis obras grandes nuevas (`vista/siglo.js`, `vista/siglo-grandes.js`).
- Las gestiones con Madrid, París y Londres empiezan en julio de 1936. Una prueba lo vigila, porque al principio se colaban en 1876 y vaciaban la caja.
- Cada obra grande va en su propio grupo de dibujo: así lo menudo se ve según lo cerca que esté cada una.
- Sin hacer: coches y ropa de cada época en las calles de Bilbao, empezar la partida en 1936 o 1975.

## Valencia: nada pixelado, Ultra, rotondas y menos tirones (hecho)

- **Nada pixelado.** Última pasada propia (`vista/pulido.js`): quita los dientes de sierra y ajusta al tamaño de la pantalla. Sombras con filtro limpio en vez de granulado (`sombras.js`). Hojas de árbol, surcos y barandillas sin píxeles sueltos. Los rótulos usan letras de verdad hechas con triángulos (`letras.json`, sale de `tools/letras.py`).
- **Ultra** dibuja al doble de fino que la pantalla, con hierba tupida, sol más bajo, más gente y detalle hasta el fondo. Si el navegador usa la gráfica del procesador, Opciones lo avisa y dice cómo cambiarlo.
- **Color:** Medios, Altos y Ultra, más vivos y con más contraste. De noche se apaga el azul y mandan las luces.
- **Rotondas:** cuatro tamaños y ocho centros (`simulacion/rotondas.js`), los coches dan la vuelta de verdad, y Tráfico → «Cruces que piden rotonda» las hace con un toque.
- **Tirones:** el tráfico semanal se cuenta en varios fotogramas (`traficoPorPartes`). Con los mismos resultados, letra por letra, en 120 semanas de tres ciudades. Los balcones y las copas finas empiezan más cerca: un tercio menos de triángulos.
- Sin comprobar: fluidez de Ultra en un portátil con tarjeta de verdad. Aquí no hay ninguna.
- Pendiente: en calles muy curvas de partidas antiguas, cuatro edificios pisan un metro de acera (ya pasaba antes; lo señala `npm run inspector`).

## Repaso de todos los modelos, uno a uno (hecho)

- Mirados por delante y por detrás, recién hechos y con todas las mejoras: 56 servicios, casas, tiendas, talleres, oficinas, seis grandes obras, aeropuerto en sus cuatro fases, puerto y estación.
- Carteles: unos veinte no se leían, quedaban detrás de algo o estaban mal escritos. Las cruces ya no las cortan las ventanas. Espejos de la termosolar y dorsos de los marcadores del estadio, que salían negros.
- Puerto: faltaba suelo al este (se veía el cielo), había huertos entre los muelles y surcos encima. Ahora es hormigón por losas. Los barcos cruzaban tierra al entrar: ruta nueva, medida en `pruebas/puerto.test.js`.
- Playa sin naranjos ni surcos en la arena. Estación y tiendas bajas con fachada por detrás.
- Sin arreglar: el acceso del aeropuerto acaba en un campo más allá del aparcamiento, y las rocas del Bioparc son muy redondas.

## Puerto, camiones, aeropuerto y tren (hecho)

- **Puerto ya construido** (`simulacion/muelles.js`, `simulacion/puerto.js`, `vista/puerto.js`): muelles, grúas, contenedores (los que se ven son la mercancía que hay), Marina, ZAL, silos y faros. Fuera la mancha gris.
- Se abre pronto: la puerta de camiones ya está, y se paga. Doce obras con fecha de verdad, cada una pide dinero y PIB, y siguen después de 2027. Panel en Economía → Puerto: cuánto pasa, cuánto cabe y qué lo frena.
- **Camiones con destino** (`vista/salidas.js`): salen y entran por Barcelona, Madrid, Alicante o el puerto, con carteles. Economía → Rutas dice cuántos pasan y cuál está atascada.
- **Aeropuerto, estación y aparcamientos los coloca el jugador** (`simulacion/sitios.js`): maqueta en el mapa, girar (tecla R o botón), ✓ en el móvil. Rechaza agua, pueblos, carreteras, muralla y línea eléctrica, y dice cuántas casas tira y cuántos vecinos oirán los aviones.
- Sin carretera no funcionan. Por camino de tierra van al 70 %. Sin aparcamiento para la plantilla, al 65 %. Hay aviso con botón.
- La vía sale de la estación elegida y busca sola la línea del puerto. Madrid y la costa enlazan con ella.
- Desde que se abre el capítulo del puerto se pueden hacer calles fuera de tu terreno, un 40 % más caras.
- Las partidas de antes conservan su aeropuerto y su estación donde estaban, sin exigir nada nuevo.
- Decisión: las cifras de PIB de cada obra están estiradas, porque la ciudad del juego crece más deprisa que la de verdad. El panel lo dice.
