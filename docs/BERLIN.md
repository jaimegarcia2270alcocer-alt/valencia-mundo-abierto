# Berlín desde 1945

Segunda ciudad del juego. Se abre en `berlin.html`. El código está en `src/berlin/` y solo toma de Valencia piezas de dibujo genéricas.

## De qué va

El 11 de julio de 1945 los aliados te dan la llave de media ciudad. Eliges Este u Oeste; la otra mitad la lleva un rival que construye en el mismo plano, crece, responde a lo que haces y te hace lo mismo que tú a él. En 1989 las dos mitades se juntan siempre y pasas a llevar la ciudad entera. No hay final.

**Tono**: lo cuenta el doctor Ansgar Stumpf (inventado), secretario de alcaldía muy serio, con bigote de morsa, que cobra de los dos ayuntamientos. Se ríe del poder por igual: comisiones que se asustan de sí mismas en el Este, amigos con contrato en el Oeste. Nunca de las víctimas: esos sucesos van sin bromas, con ventana sobria, y la portada de ese día no se puede retocar. Vigilar y reprimir se puede, pero cuesta ánimo, gente que se va y años de consecuencias.

## Qué tiene de divertido cada lado

| | Oeste | Este |
|---|---|---|
| Hay que agradar a | Washington, y a quien vota | Moscú, y a la cola del pan |
| Economía | Impuestos, alquileres, confianza de los inversores, permisos a empresas que proponen obras | Plan de cinco años, reparto de materiales, cartillas, tiendas y colas |
| Tentación | Dejar que el mercado se coma los barrios, contratos a los amigos | Hinchar las cifras: todo va bien hasta que alguien cuenta |
| Te aprietan | Las elecciones y un Washington harto | La paciencia de Moscú y la gente que se marcha |
| Contra el otro lado | Escaparates, radio, fichar ingenieros, mirar a otro lado con los túneles | Altavoces, cortes a deshora, trámites en la carretera, oídos al otro lado, colonias de verano gratis |

La opinión de la calle, el ánimo, lo que piensa tu gabinete (jefes con manías que dimiten y vuelven) y las familias que se siguen cambian con lo que haces.

**El periódico** es la mitad del juego: *El Mirador de Berlín* al Oeste y *La Nueva Aurora* al Este cuentan el mismo día de dos maneras. Las portadas salen de lo que has construido, prometido, ocultado o provocado. Se puede retocar una portada; queda apuntado y vuelve.

## Arco

1. **1945 a 1949**: escombros, tejados, leña y pan. Las secciones de la interfaz se abren una a una.
2. **1948 a 1961**: dos monedas, bloqueo, plan o mercado, junio de 1953, gente que se cruza.
3. **1961**: la linde. El jugador del Este (o el rival) puede levantar el muro, dejarla abierta o poner una ventanilla. Cada una abre sucesos propios.
4. **1961 a 1989**: deshielo o tensión, intrigas, escasez o especulación.
5. **1989**: se juntan. Quién manda depende de cinco agujas que se ven toda la partida (sección «El mundo»). Las mueven el equilibrio de la guerra fría, el deshielo, las reformas, tu relación con el patrón y el nivel de vida de cada mitad. Si ninguna llega, sale lo de los libros; si las dos mitades llegan arruinadas, mandan los acreedores.
6. **Después**: costura entre mitades, calles cortadas que se reabren, fábricas, casas con dos dueños, archivos, alquileres, deuda.

Siete mundos posibles: como en los libros, capital de la Unión Soviética, comuna libre, ciudad libre, asociada a Washington, una ciudad con dos ventanillas, y ciudad de los acreedores.

## Decisiones tomadas

- Un paso es un cuarto de mes hasta 1950, medio hasta 1962 y uno después: lo del principio se vive despacio.
- Las dos mitades siguen las mismas reglas; el rival no hace trampas con los recursos.
- Con la misma semilla y las mismas decisiones sale lo mismo.
- La historia real puede no ocurrir. Un suceso lleva el sello «Pasó de verdad» cuando el hecho existió en esa fecha; lo que decides y sus efectos son del juego. «Basado en la historia» es algo que pasó, con fecha, forma o detalles cambiados. «Inventado» es lo demás.
- De personas reales solo se dan cargo y hechos documentados, sin diálogos. Alcaldes, vecinos, empresas, periódicos y Stumpf son inventados.
- Sin símbolos nazis en ningún sitio.
- El daño por barrios de 1945 es una aproximación del juego, no un dato (véase abajo).

## Probar

```bash
npm run dev                          # abre /berlin.html
node --test pruebas/berlin.test.js
npm run berlin:robot -- 45 1,2,3     # juega en un navegador: segundos y semillas
npm run berlin:equilibrio -- 1 12    # partidas enteras hasta 2005 con las dos mitades solas
```

`berlin.html?prueba&semilla=5` deja `window.juego` a la vista. La partida se guarda en el navegador con la clave `esto-lo-arreglo-yo-berlin`, distinta de la de Valencia.

## Dibujo

- **Árboles** (`vista/arboles.js`): tilo, plátano, abedul, pino y mata, con tronco, ramas y hojas. Amarillean en otoño, en invierno se quedan en ramas (también en la sombra) y cogen nieve. De lejos llevan una forma con menos piezas, y las matas ni se dibujan.
- **Suelo** (`vista/texturas.js`): calles de adoquín con bordillo de granito; las avenidas pasan a asfalto entre 1952 y 1962. No hay pintura en la calzada antes de 1954, salvo la raya de la linde. La nieve deja las rodadas a la vista.
- **Agua y muelles, vías y parque** (`vista/terreno.js`): el Spree con hielo en invierno, muelles de sillería, raíles justo debajo de los tranvías y sendas que los árboles respetan.
- **Casas** (`vista/edificios.js`): cornisa, hastiales, miradores o balcones según la casa; patios con leñera, cubos y matas; ruinas con muros de medio metro, restos de pisos y chimeneas en pie. Los edificios de después de 1946 llevan testero de hormigón.
- **Noche**: farolas con charco de luz, más flojas en la posguerra.

## Mapa

`public/datos/berlin.json` sale de OpenStreetMap a través de Overture Maps (ODbL): agua, parques, límites de distritos y calles principales, simplificados. La frontera se saca de los distritos actuales. Se regenera con `tools/berlin-mapa.py` y `tools/berlin-ciudad.mjs`. El plano es el de hoy, encogido (se reducen las distancias y no los edificios: cada casa hace de unas diez): el trazado de 1945 no es exacto y hay calles posteriores.

## Hechos y fuentes

| Fecha | Hecho | Fuente |
|---|---|---|
| 11-7-1945 | Empieza la Kommandatura; los occidentales reciben sus sectores | [Wikipedia](https://en.wikipedia.org/wiki/Allied_Kommandatura), [History](https://www.history.com/this-day-in-history/july-11/soviets-agree-to-hand-over-power-in-west-berlin) |
| 1945 | Escombros y mujeres que los quitaban (unas 60.000; el mito posterior exagera) | [bpb](https://www.bpb.de/shop/zeitschriften/apuz/204282/mythos-truemmerfrau-deutsch-deutsche-erinnerungen/) |
| 1945-49 | Tiergarten talado para leña y huertos; replantado desde el 17-3-1949 | [Distrito Mitte](https://www.berlin.de/ba-mitte/aktuelles/pressemitteilungen/2019/pressemitteilung.793720.php) |
| 21/22-4-1946 | KPD y SPD se funden en el SED | [bpb](https://www.bpb.de/themen/deutsche-teilung/ddr-kompakt/521065/vereinigung-von-kpd-und-spd-zur-sed/) |
| Invierno 1946-47 | Frío mortal en la ciudad | [Stars and Stripes, 17-2-1947](https://www.stripes.com/news/1947-02-17/six-more-die-as-berlin-cold-toll-hits-170-1882272.html1) |
| 5-6-1947 | Discurso de Marshall | [Biblioteca del Congreso](https://www.loc.gov/exhibits/marshall/marsh-overview.html) |
| 20 y 24-6-1948 a 12-5-1949 | Moneda nueva, bloqueo y puente aéreo (unos 2,3 millones de toneladas) | [Departamento de Estado](https://history.state.gov/milestones/1945-1952/berlin-airlift), [bpb](https://bpb.de/themen/deutsche-teilung/ddr-kompakt/521068/waehrungsreform-blockade-luftbruecke) |
| Ago. 1948 | El Este ofrece cartillas a los del Oeste | [Berliner Zeitung](https://www.berliner-zeitung.de/article/356104) |
| 4-12-1948 | Universidad Libre | [FU Berlin](https://www.fu-berlin.de/en/universitaet/geschichte/chronik/1940er/index.html) |
| 7-10-1949 | Se funda la RDA | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/131301/7-oktober-1949/) |
| 8-2-1950 | Ministerio de Seguridad del Estado (Stasi) | [Bundesarchiv](https://www.bundesarchiv.de/en/stasi-records-archive/education/what-was-the-state-security/introduction/) |
| 7-9-1950 | Empieza la voladura del Palacio | [bpb](https://www.bpb.de/kurz-knapp/hintergrund-aktuell/211639/1950-das-berliner-stadtschloss-wird-gesprengt/) |
| 6-6-1951 | Primer festival de cine | [Berlinale](https://www.berlinale.de/en/archive/yearbooks/1951.html) |
| 5-3 y 28-5-1953 | Muere Stalin; suben las normas al menos un 10 % | [bpb](https://www.bpb.de/themen/deutsche-teilung/ddr-kompakt/521493/normerhoehung/) |
| 17-6-1953 | Levantamiento: más de 700 localidades, más de un millón de personas, al menos 55 muertos | [bpb](https://bpb.de/kurz-knapp/hintergrund-aktuell/521815/der-17-juni-1953-im-ueberblick/) |
| 27-7-1953 | Paquetes de comida para el Este | [Departamento de Estado](https://history.state.gov/milestones/1953-1960/east-german-uprising) |
| 25-2-1956 | Discurso secreto de Jruschov | [bpb](https://www.bpb.de/themen/deutsche-teilung/ddr-kompakt/521512/der-xx-parteitag-der-kpdsu/) |
| Abr. 1956 | Se descubre el túnel de las escuchas | [CIA](https://www.cia.gov/legacy/museum/exhibit/the-berlin-tunnel) |
| 6-7-1957 | Interbau | [IBA](https://www.internationale-bauausstellungen.de/en/history/1957-interbau-berlin-competing-systems/) |
| 1958 | Cuadriga nueva en la Puerta | [Bundestag](https://www.bundestag.de/dokumente/textarchiv/2021/kw38-quadriga-rekonstruktion-860084) |
| 27-11-1958 | Ultimátum | [Departamento de Estado](https://history.state.gov/milestones/1953-1960/berlin-crises) |
| 1959-60 | Derribo de la Estación de Anhalt (las fuentes dan de 1959 a 1962) | [berlin.de](https://www.berlin.de/sehenswuerdigkeiten/3561282-3558930-anhalter-bahnhof.html) |
| 13-8-1961 | El muro. Antes se habían ido unos 2,7 millones de personas de la RDA; después murieron al menos 140 en él | [bpb](https://www.bpb.de/themen/deutsche-teilung/ddr-kompakt/521542/fluchtbewegung/), [Chronik der Mauer](https://www.chronik-der-mauer.de/) |
| 27-10-1961 | Tanques frente a frente en Checkpoint Charlie | [Mauermuseum](https://www.mauermuseum.de/en/exhibition/berlin/) |
| 17-8-1962 | Muerte de Peter Fechter. El juego no da su nombre ni permite sacar provecho | [Chronik der Mauer](https://www.chronik-der-mauer.de/en/victims/180502/fechter-peter) |
| 26-6-1963 | Kennedy en Schöneberg | [Departamento de Estado](https://history.state.gov/milestones/1953-1960/berlin-crises) |
| 15-10-1963 | Filarmónica | [Berliner Philharmoniker](https://www.berliner-philharmoniker.de/en/about-us/philharmonie/) |
| 17-12-1963 | Primeros pases de Navidad | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/131646/17-dezember-1963/) |
| Oct. 1964 | Túnel 57 | [Chronik der Mauer](https://www.chronik-der-mauer.de/en/victims/180610/schultz-egon) |
| 2-6-1967 | Un policía mata a Benno Ohnesorg | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/68er-bewegung/52044/der-2-juni-1967-und-die-staatssicherheit/) |
| 21-8-1968 | Tropas en Praga | [bpb](https://www.bpb.de/themen/kalter-krieg/prag-1968/274360/der-einmarsch-des-warschauer-pakts-im-ueberblick/) |
| 3-10-1969 | Torre de televisión | [Structurae](https://structurae.net/de/bauwerke/berliner-fernsehturm) |
| 3-9-1971 | Acuerdo de las cuatro potencias | [Departamento de Estado](https://history.state.gov/milestones/1953-1960/berlin-crises) |
| 1974 | Quiebra del Steglitzer Kreisel, en la que se basa «La torre que cuesta otra torre» (el juego la pone en 1972 y cambia los nombres) | [Wikipedia](https://en.wikipedia.org/wiki/Steglitzer_Kreisel) |
| 23-4-1976 | Palacio de la República, con bolera; derribado de 2006 a 2008 | [Bundesarchiv](https://www.bundesarchiv.de/themen-entdecken/online-entdecken/themenbeitraege/palast-unter-stasi-schutz/), [Bundestag](https://www.bundestag.de/parlament/geschichte/schauplaetze/palast) |
| 16-11-1976 | Expulsión de Wolf Biermann («El cantante no vuelve», basado) | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/131962/16-november-1976/) |
| Nochevieja 1978 | La temperatura cae unos 30 grados | [Tagesspiegel](https://www.tagesspiegel.de/wissen/heute-vor-44-jahren-als-deutschland-im-schnee-versank-9094699.html) |
| 17-9-1980 y 9-1-1984 | Huelga del tren elevado (otra fuente dice el 18) y traspaso al Oeste | [Wikipedia](https://en.wikipedia.org/wiki/Berlin_S-Bahn_boycott), [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/132087/9-januar-1984/) |
| 1981 | Casas ocupadas | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/jugendkulturen-in-deutschland/36244/hausbesetzer-ii/) |
| 29-6-1983 | Crédito de mil millones de marcos | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/132103/29-juni-1983/) |
| 11-3-1985 | Gorbachov, secretario general | [bpb](https://www.bpb.de/themen/deutsche-teilung/ddr-kompakt/521892/wandlungen-in-der-sowjetunion-unter-gorbatschow/) |
| 6 a 8-6-1987 | Conciertos junto al muro | [Archivo de la Stasi](https://www.stasi-mediathek.de/fileadmin/pdf/dok1829.pdf) |
| 4-7-1987 | 750 años, celebrados dos veces | [Bundesarchiv](https://www.bundesarchiv.de/themen-entdecken/online-entdecken/themenbeitraege/die-750-jahr-feier-in-ost-berlin-1987/) |
| 7-5-1989 | Elecciones locales del 98,85 %, falseadas | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/132204/7-mai-1989/) |
| 9-11-1989 y 3-10-1990 | Se abre el muro; unidad | [berlin.de](https://www.berlin.de/mauer/en/history/opening-of-the-wall) |
| 15-1-1990 | La gente entra en la central de la Stasi | [bpb](https://www.bpb.de/themen/deutsche-einheit/deutsche-teilung-deutsche-einheit/43738/die-erstuermung-der-stasi-zentrale/) |
| 1-7-1990 | Una sola moneda | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/132256/1-juli-1990/) |
| 20-6-1991 | Capital por 338 votos a 320 | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/132389/20-juni-1991/) |
| 24-6-1995 | El Reichstag envuelto | [Bundestag](https://www.bundestag.de/dokumente/textarchiv/2025/kw25-30-jahre-verhuellter-reichstag-1086836) |
| 1999-2013 | Venta parcial del agua, contratos secretos, votación de 2011 y recompra («El agua sube cada año», basado) | [Mieterverein](https://www.berliner-mieterverein.de/magazin/online/mm0711/071119a/) |
| 2001 | Hundimiento del banco público (basado) | [Tagesspiegel](https://www.tagesspiegel.de/berlin/finanzen-bankenskandal-endet-mit-schwarzer-null/23628878.html) |
| 30-10-2008 | Cierra Tempelhof; parque desde mayo de 2010 | [Tagesspiegel](https://www.tagesspiegel.de/berlin/vor-zehn-jahren-starteten-die-letzten-flieger-von-tempelhof-5686726.html) |

## Sin comprobar

Se consultaron resúmenes de búsqueda de estas páginas, no todos los documentos enteros. Lo siguiente está en el juego sin fuente propia:

- Porcentaje de daño por barrio en 1945: aproximado. Solo consta que el centro quedó mucho peor que las afueras.
- Días de las elecciones del Oeste de 1958, 1963, 1967, 1971, 1975, 1979, 1985 y 1989. Las de 1946, 1948, 1950, 1954, 1981 y 1990 sí se comprobaron.
- El domingo sin coches de 1973 y el día puesto a la subida del petróleo (20 de octubre).
- La iglesia de la Memoria nueva en 1961 y la cúpula del Reichstag en 1999.
- Número exacto de paquetes repartidos en 1953 (el juego no da cifra) y total de muertos por el frío en 1946-47: las fuentes van de 170 a mitad del invierno a más de mil.
- Día exacto del suceso de los okupas de 1981.

## Qué falta

- Ajustar con el usuario ritmo, dificultad y chistes: solo lo han jugado robots.
- «Asociada a Washington» y «ciudad libre» salen poco en partidas automáticas.
- Fotos de archivo de los personajes (ahora son dibujos con aspecto de foto antigua) y más diferencia de vehículos por época.
- Medir la fluidez en un móvil y un portátil de verdad.
- Más historias largas de familias tras 1989, y textos en valenciano.
