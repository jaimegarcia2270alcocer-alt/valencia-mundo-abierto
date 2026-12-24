# Bilbao desde 1876

Tercera ciudad del juego. Se abre en `bilbao.html`. El código está en `src/bilbao/`; de Valencia y Berlín solo toma piezas de dibujo, iconos y estilos, sin cambiarlos.

## De qué va

**La excusa (inventada).** En 1300 se firmó la carta que fundaba Bilbao (real), pero el escribano la archivó en «Asuntos resueltos» y nadie avisó a los albañiles. En agosto de 1876, acabada la guerra, don Prudencio Archilla, del Archivo, baja a mirar: hay una ría, un monte y una vaca. Hay que levantar la ciudad antes de que Madrid se dé cuenta, y que parezca que siempre estuvo ahí.

El año, el dinero inicial y todo el prólogo están en un solo archivo: `src/bilbao/simulacion/datos.js`.

## Qué tiene de distinto

- **La ría es la calle mayor.** Por ella entran vapores y goletas y sale el mineral.
- **Dos orillas.** A la izquierda, mina, obreros y hornos; a la derecha, la villa y las casas con jardín.
- **Cuestas.** El relieve es el de verdad (a escala). Cada casa se asienta en su bancal y construir en cuesta sale más caro.
- **Todo rueda cuesta abajo:** mina, bueyes o tren, cargadero, barco. La hoja «El mineral» dice dónde está el atasco.
- **La sospecha.** Madrid mira más cuanto más mineral baja. Se calma con vecinos, con una iglesia y envejeciendo fachadas.
- **Dinero contra humo:** el horno paga bien y estropea el aire, el agua y el ánimo.

Todo se abre poco a poco con doce encargos. *La Gaceta de la Villa* cuenta lo que pasa, con su sello: pasó de verdad, basado en algo real o inventado.

## Guion: de la mina a la Suiza del sur

Cinco ideas mandan en todo lo demás.

1. **Influencia.** Bilbao puede llegar a pesar mucho en España: ayuda a comarcas, presta al Estado y cambia leyes. No es la capital. Si supera a España o no lo decide quien juega, y se mide en PIB contra el PIB real de cada año.
2. **Dinastía.** El alcalde es usted, y después sus hijos y sus nietos. En los años 60 muere el alcalde y vuelve el hijo.
3. **Bilbao no entra en ninguna guerra.** Es una regla fija, no una opción: el alcalde no quiso. La guerra pasa fuera y llega en forma de refugiados, encargos, presiones y bloqueos.
4. **Franquismo.** Con Franco en Madrid, Bilbao negocia según su peso: autónoma, por libre fuera de España hasta 1975, o unida a Francia por un tiempo.
5. **La Suiza del sur.** Una reserva de oro propia (excusa foral, inventada): se compra, se guarda y se vende cuando hay guerra en Europa. Neutralidad como negocio.

### Etapas

| Etapa | Años | Qué trae | Estado |
|---|---|---|---|
| A. Mina y cargaderos | 1876 a 1890 | Fundar la villa, sacar mineral, calmar a Madrid | **Jugable** |
| B. Hierro, dinero y mando | 1890 a 1914 | PIB e inversión, altos hornos, Ensanche, Puente Vizcaya, tranvía, bancos, navieras; influencia en Madrid; siete comarcas; primer relevo de la familia | En obra |
| C. La neutralidad | 1914 a 1923 | Fletes, astilleros, compra y venta de oro, presión de los dos bandos, resaca de 1921 | Diseñada |
| D. Años 20 y 30 | 1923 a 1936 | Dictadura de Primo de Rivera, quiebra del Crédito de la Unión Minera, obras, crisis, República y Estatuto | Diseñada |
| E. Bilbao neutral | 1936 a 1945 | La guerra se queda fuera: refugiados, bloqueo, hospitales, comida; luego la guerra mundial y el oro con preguntas | Diseñada |
| F. El estatus | 1945 a 1975 | Autónoma, por libre o con Francia; aduanas, moneda, exilio, llegada de trabajadores; en los 60 muere el alcalde y vuelve el hijo | Diseñada |
| G. Vuelta o no | después de 1975 | Se negocia volver, quedarse o algo intermedio; reconversión | Diseñada |

Cada etapa se entrega cuando está probada de principio a fin. Lo que no está terminado no aparece en el juego.

### Cómo se separa la historia

Hasta 1936 los hechos reales pasan en su fecha, y lo que cambia es cómo llegan y qué dejan. Desde 1936 la historia de Bilbao es inventada y el juego lo dice cada vez: «Aquí la historia se separa». Lo real de verdad (Bilbao fue bombardeada, cayó el 19 de junio de 1937 y vivió la represión) se cuenta en una hoja aparte, sin juego y sin chistes.

- A Franco y a las demás personas reales se les atribuyen solo hechos documentados. La oferta del régimen a Bilbao la trae un emisario inventado y lleva el sello «Inventado».
- Guerra Civil, Gernika, represión y exilio: sobrio y sin burla. La violencia de ETA no es jugable: hechos documentados y respeto. Ningún símbolo nazi.

### PIB, inversión e historia

- **PIB por sectores:** mina, puerto y navieras, hierro, comercio y banca, construcción. Sale de lo que pasa en la partida: toneladas, barcos, hornos, vecinos y obras.
- **Inversión:** capital inglés, belga, francés y de aquí. Entra o se va según jornales, huelgas, tasas, sospecha de Madrid, precio del mineral y obras de la ría. Con capital, la gente levanta casas y pide solares para fábricas y bancos; sin él, se van.
- **La historia depende de la partida.** En 1882, sin capital, los altos hornos se fundan en el pueblo de al lado. La huelga de 1890 pega según jornales y barracones. Los costes y premios van en proporción al PIB.
- **Peso de Bilbao:** PIB como parte del de España y PIB por habitante frente a España, Reino Unido y Francia.

### Lista de viajes (para dibujar la ría)

`viajes(P)` en `src/bilbao/simulacion/viajes.js` devuelve los viajes en marcha. Solo lee la partida: se puede llamar en cada fotograma y no hay nada que guardar. Cada viaje lleva:

- `id` (no cambia mientras el barco siga en la ruta), `propio` (1 de la villa, 0 si viene a por mineral);
- `ciudad` y `k` (su clave en `mundo.js`), `tipo` (`goleta`, `vapor`, `fragata`, `vaporOceano`) y `carga` (clave de `CARGAS`: la de ida al salir, la de vuelta al entrar);
- `fase` (`puerto`, `sale`, `mar`, `entra`) y `avance` de 0 a 1 dentro de ella; `salida` y `llegada`, en días de partida.

Los barcos de mineral traen además `barco`, el de `P.barcos`, que ya dice en qué metro de la ría está.

**Escala.** Bilbao está hecho a escala: un vecino del juego cuenta por 25 personas, y una peseta y una tonelada, por 25. El PIB que se compara con España es el del juego multiplicado por 25.

### Influencia

Se gana con PIB, crédito al Estado, comarcas ayudadas y diputados amigos. Se gasta en gestiones: arancel del hierro, mejorar el Concierto, ferrocarril, obras de la ría, evitar levas. Cada gestión molesta a alguien: Madrid recela, otras provincias protestan y el favor siguiente sale más caro.

### Comarcas

| Comarca | Qué necesita | Qué devuelve |
|---|---|---|
| Encartaciones | Caminos y escuelas | Mineral y brazos |
| Margen Izquierda | Casas, agua y médico | Menos tensión y más obreros |
| Durangado | Un ramal y talleres | Comercio e industria ligera |
| Guipúzcoa | Papel, armas y un tren | Diputados amigos |
| Santander | Vía y muelle compartido | Puerto, y se le quita la envidia |
| Castilla | Vagones y silos para el trigo | Pan barato |
| Asturias | Pozos y barcos carboneros | Carbón barato para los hornos |

### Oro (etapa C y siguientes)

- **Cámara acorazada** en el banco: se ve el oro que hay. Precio en pesetas por kilo que sube con las guerras. Comprar mucho encarece; vender mucho abarata. Guardar cuesta.
- **1914-1918, lo que pasó de verdad:** España no vendió oro. Vendió hierro, barcos, telas y comida, y se lo pagaron en oro; las reservas del Banco de España crecieron mucho. En el juego se cobra en oro lo que se vende, y el oro se vende cuando a un bando le hace falta.
- **Presión:** si se vende mucho más a un bando que a otro, el otro bloquea. No es dinero infinito: el mercado se agota y la guerra se acaba.
- **1939-1945:** el oro que ofrece Alemania puede ser robado. Aceptarlo es una decisión con peso moral, avisada antes, y en 1945-46 se rinden cuentas, como le tocó a Suiza (acuerdo de Washington de 1946, por comprobar antes de escribirlo).

### Estatus (etapa F)

| Camino | Hace falta | Precio |
|---|---|---|
| Autónoma | Influencia en Madrid y Concierto bien pagado | Cupo alto, censura, un delegado del régimen, sin embajadas |
| Por libre | Oro, comida guardada, puerto fuerte y buena relación con Londres | Frontera y aduanas en Orduña, bloqueo, moneda propia, sin mercado español |
| Con Francia | Relación con París y PIB alto | Leyes en francés, reclutamiento francés (Bilbao no va a ninguna guerra: se paga por ello), impuestos de París |

Los tres pueden acabar bien o mal. Las pruebas comprueban que se llega a cada uno con jugadas distintas y que ninguno gana siempre.

### Dinastía

El fundador es alcalde desde 1876. Hacia 1908 le sigue su hijo, que hereda la villa y un carácter que depende de cómo se le educó. Hacia 1935, la nieta o el nieto. En los años 60 muere el alcalde y vuelve el hijo, que estaba fuera. Familia inventada.

**Límites de tono.** Con las víctimas de la guerra, del terrorismo, de la mina o de la riada no se hacen bromas. La violencia de ETA no será jugable; si aparece, será con hechos documentados y respeto. Las personas reales solo hacen lo que consta que hicieron.

## Hechos usados

**Comprobados en alguna fuente:**

| Fecha | Hecho | Fuente |
|---|---|---|
| 15-6-1300 | Carta puebla de Diego López V de Haro | [Vasconia](https://ojs.eusko-ikaskuntza.eus/index.php/vasconia/article/view/725/700) |
| 1863 y 26-6-1865 | Se permite exportar mineral; ferrocarril de Triano | [Iura Vasconiae](https://ojs.ehu.eus/index.php/iura_vasconiae/article/view/26400), [Dialnet](https://dialnet.unirioja.es/servlet/articulo?codigo=2117980) |
| 1876 | Plan de ensanche de Alzola, Achúcarro y Hoffmeyer | [CyTET](https://recyt.fecyt.es/index.php/CyTET/article/view/85583) |
| 21-7-1876 | Ley que recorta los fueros | [Wikisource](https://es.wikisource.org/wiki/Ley_de_21_de_julio_de_1876) |
| 1877 | Junta de Obras del Puerto, con Evaristo de Churruca | portusonline.org |
| 1877 | Tren y cargaderos de la Orconera en Luchana | [Vías Verdes](https://viasverdes.com), euskadi.eus, puertos.es |
| 28-2-1878 | Primer Concierto Económico | [Iura Vasconiae](https://ojs.ehu.eus/index.php/iura_vasconiae/article/view/26569) |
| 1882 | Altos Hornos de Bilbao y La Vizcaya | bizkaia.eus, euskadi.eus |
| 13-5-1890 | Huelga minera y mediación del general Loma | [Auñamendi](https://aunamendi.eusko-ikaskuntza.eus/es/ar-111231/), euskadi.eus |

**Para etapas futuras, también encontrados:** Puente Vizcaya (28-7-1893), unión en Altos Hornos de Vizcaya (29-4-1902), Gernika (26-4-1937), salida del *Habana* con niños (21-5-1937), caída de Bilbao (19-6-1937), riada (26 y 27-8-1983), metro (11-11-1995), Guggenheim (1997).

**Con dudas, y por eso marcados como basados o fuera del juego:** barracones y tiendas obligatorias de la mina, sirgueras, leyenda del bacalao y origen del nombre de El Desierto. El Muelle de Hierro se da por acabado en 1887 (una página dice 1877); en el juego lo termina quien juega. Falta confirmar: tren a Portugalete, tranvía de caballos, hospital de Triano, tranvías aéreos, toneladas de cada año, número de víctimas de 1983.

Las cifras de vecinos, pesetas y toneladas del juego están escaladas para que se pueda jugar. No son datos históricos.

## Ría, barcos y astilleros

Reglas en `src/bilbao/simulacion/astilleros.js`, `barcos.js` y `canal.js`. Dibujo en `src/bilbao/vista/astilleros.js`, `obra-naval.js`, `peones.js`, `ria.js`, `agua.js` y `barcos/`. Hoja en `src/bilbao/interfaz/astillero.js`.

**Cómo se juega:** se empieza con una grada de madera (3.800 pesetas), desde 1883 se pasa al hierro y desde 1888 al gran astillero. Se firman encargos, se contratan hombres, se compra material, se elige ritmo y se bota. Con prisa sube el cansancio, baja la calidad y puede haber huelga. Un barco tardío cobra menos. Las botaduras salen mal algunas veces, siempre sin heridos.

| Hecho | Marca | Fuente |
| --- | --- | --- |
| Astilleros del Nervión: fundados en 1888, José María Martínez de las Rivas con Palmer | Real | [Wikipedia](https://en.wikipedia.org/wiki/Jos%C3%A9_Mar%C3%ADa_Mart%C3%ADnez_de_las_Rivas) |
| Incautación por el Estado, mayo de 1892 | Real | [Gaceta](https://www.boe.es/gazeta/dias/1892/05/14/pdfs/GMD-1892-135.pdf) |
| Crucero Infanta María Teresa: quilla 24-7-1889, botadura 30-8-1890 | Real | [Wikipedia](https://en.wikipedia.org/wiki/Spanish_cruiser_Infanta_Maria_Teresa) |
| Crucero Vizcaya: quilla 7-10-1889, botadura 8-7-1891 | Real | [Wikipedia](https://en.wikipedia.org/wiki/Spanish_cruiser_Vizcaya) |
| Crucero Almirante Oquendo: quilla 16-11-1889, botadura 3-10-1891 | Real | [Wikipedia](https://en.wikipedia.org/wiki/Spanish_cruiser_Almirante_Oquendo) |
| Euskalduna, 1900, sobre los Diques Secos de Olabeaga | Real | [Auñamendi](https://aunamendi.eusko-ikaskuntza.eus/en/artikulua/ar-31839/) |
| Vapores en la flota española: 18 % del tonelaje en 1880, 60 % en 1890, 83 % en 1900 | Real | [Valdaliso, 1992](https://e-archivo.uc3m.es/bitstream/handle/10016/1880/RHE-1992-X-1-Valdaliso.pdf) |
| Los barcos extranjeros, sobre todo británicos, llevaban casi todo el mineral y el carbón entre 1870 y 1898 | Real | [Torres Villanueva, 1991](https://e-archivo.uc3m.es/bitstream/handle/10016/1838/RHE-1991-IX-1-Torres.Villanueva.pdf) |
| Grúa Carola, 1957, 60 metros y 30 toneladas | Real | [Turismo Vasco](https://turismovasco.com/bizkaia/que-ver-bizkaia/bilbao-restos-industrializacion/) (el año, solo en esta fuente) |
| Naviera Sota y Aznar, 1906, al unir compañías de un solo barco | Real | [Bizkaia](https://www.bizkaia.eus/documents/7171139/12295185/11+-+SOTA+Y+AZNAR.pdf) |

Son datos tomados de resúmenes de búsqueda: falta abrir cada página y leerla entera. Hay fuentes que dan otras fechas para las botaduras de los cruceros (las tres en 1891).

**Basado:** la mezcla de vela y vapor de la ría sigue la tabla de la flota española. La parte de barcos de fuera por año es una estimación nuestra. **Inventado:** las navieras, los nombres de los barcos de encargo, los precios, los plazos, el trato de la villa con la Marina y las averías graciosas. Los barcos van a menor escala que los reales para que quepan en la ría.

**Fuera por ahora:** Euskalduna y La Naval como astilleros aparte, y la reconversión contada con sucesos. El astillero del juego recoge algo de los tres: cruceros en 1889, grúa de martillo desde 1908 y la Carola desde 1957, que en la realidad era de Euskalduna. Los encargos se acaban cuando los barcos ya no caben en la ría.

## Mapa

`tools/bilbao-mapa.py` hace `public/datos/bilbao.json` a partir de:

- **Agua:** [Overture Maps](https://overturemaps.org), versión 2026-12-16.0, con datos de OpenStreetMap. Licencia ODbL. Se muestra «© OpenStreetMap contributors».
- **Relieve:** [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) en AWS. La [atribución que piden](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) está en el menú: datos Copernicus con financiación de la Unión Europea (EU-DEM), ETOPO1 (NOAA) y SRTM (USGS).

**Es una aproximación:** todo va a escala 0,3, también la altura. La orilla de 1876 está dibujada a mano: se quitan los rellenos del puerto, el canal de Deusto y los embalses. La ría se ensancha cinco metros. El monte de Triano es el de hoy, ya excavado. Los caseríos y los prados son decorado inventado. Los barrios están en su sitio real, con calles rectas y algunos nombres reales.

## Pruebas

```bash
node --test pruebas/bilbao.test.js
node --test pruebas/bilbao-ria.test.js
node pruebas/bilbao-robot.mjs 3
```

La primera mira mapa, reglas y partidas enteras. La segunda juega nueve partidas hasta 1890 (tres que cumplen encargos, tres que casi no hacen nada y tres que tocan todo al azar).
