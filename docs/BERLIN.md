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
node --test pruebas/berlin*.test.js
npm run berlin:robot -- 45 1,2,3     # juega en un navegador: segundos y semillas
npm run berlin:equilibrio -- 1 12    # partidas enteras hasta 2005 con las dos mitades solas
```

`berlin.html?prueba&semilla=5` deja `window.juego` a la vista. La partida se guarda con `src/guardado/`, igual que en Valencia y aparte de ella.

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

### Más hechos, de los personajes, la prensa y las normas

Donde solo se da el sitio y un número, es el número de la ficha en ese sitio.

| Fecha | Hecho | Fuente |
|---|---|---|
| 17-5-1945 a 1946 | Hans Scharoun lleva las obras del ayuntamiento | berliner-mieterverein.de, parlament-berlin.de |
| 31-3 y 21/22-4-1946 | El 82 % de los socialdemócratas del Oeste vota contra la fusión inmediata; fusión en el Este | bpb.de 131268, freitag.de, bundesarchiv.de |
| Jul. 1946 a mar. 1950 | Ayuda GARIOA | eh.net, congress.gov R45079 |
| 15-7-1946 | Primeros paquetes CARE en Bremen | care.de, berlin.de 531788 |
| 20-10-1946 | Elecciones en toda la ciudad | bpb.de 131269 |
| 1946 a 1-1-1954 | Fábricas en manos soviéticas (SAG) y reparaciones, cerca de un cuarto de la producción | bpb.de 131391 y 131232 |
| 15-3-1947 a may. 1949 | Clay, gobernador militar; vuelve a Berlín de sept. 1961 a may. 1962 | germanhistorydocs.org, encyclopedia.com |
| 8-5-1947 a 7-12-1948 | Louise Schroeder, alcaldesa en funciones | berlin.de artikel.4570, deutsche-biographie.de |
| 24-6-1947 | Reuter, elegido y vetado; reelegido en dic. 1948; muere el 29-9-1953 | bpb.de 131270, history.state.gov, berlin.de |
| 20-3-1948 | Sokolovski deja el Consejo de Control | cvce.eu, history.state.gov frus1948v02/d526 |
| Jul. 1948 a jun. 1951 | Plan Marshall en marcha | congress.gov R45079, cvce.eu |
| Jul. 1948 | Berlín pasa a tener dos policías: Markgraf al Este y Stumm al Oeste | [Policía de Berlín](https://www.berlin.de/polizei/verschiedenes/historie/artikel.89172.php) |
| 1948-50 | Una banda atraca en el Oeste y huye al Este, donde la otra policía no puede entrar («La banda que conoce muy bien la raya», basado, sin nombres) | [Berliner Zeitung](https://www.berliner-zeitung.de/article/wie-in-chicago-194277), [Tagesspiegel](https://www.tagesspiegel.de/gesellschaft/medien/rbb-film-ueber-die-gladowbande-klein-chicago-an-der-spree/12557998.html) |
| 20-9-1951 | Acuerdo de Berlín: comercio entre las dos zonas, con «unidades de cuenta». Los lotes del juego son inventados | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/131378/20-september-1951/), [bpb, comercio interzonal](https://www.bpb.de/shop/zeitschriften/apuz/archiv/527859/der-interzonenhandel-entwicklung-wirtschaftliche-bedeutung-politische-aspekte/) |
| 9-9-1948 | Discurso de Reuter ante el Reichstag | germanhistorydocs.org |
| 30-11-1948 a 5-7-1967 | Friedrich Ebert (hijo), alcalde del Este | berlin.de artikel.4560, bpb.de 131262 |
| 16-4-1949 | «Desfile de Pascua»: 12.940 toneladas y 1.398 vuelos en un día | upi.com, tagesspiegel.de |
| Jun. 1949 | Berlín Oeste quita la hora de cierre: Heinz Zellermayer y Frank Howley | [Berliner Zeitung](https://www.berliner-zeitung.de/article/sperrstunde-in-berlin-70-jahre-party-ohne-ende-in-der-hauptstadt-62097), [Google Arts & Culture](https://artsandculture.google.com/story/ugVB4jra_g_LGg) |
| 4-9-1949 | Fecha que Herta Heuwer dio a su salchicha con curri | dpma.de |
| 3-7-1950 | Reabre el KaDeWe | berlin.de |
| 24-10-1950 | Campana de la Libertad en Schöneberg | berlin.de |
| 5 a 19-8-1951 | Festival mundial de la juventud en el Este | bpb.de 65343 |
| 1951-52 | Henselmann: torre de la Weberwiese; Casa del Maestro, 1961-64 | visitberlin.de, berlin.de |
| 1951-55 | Se reconstruye el Rotes Rathaus | berlin.de |
| 26/27-5-1952 | Se cortan los teléfonos entre los dos lados; diez líneas desde el 31-1-1971 | bpb.de 131372 y 131856 |
| May. 1952 a 6-7-1961 | Bruno Leuschner dirige la Comisión del Plan | deutsche-biographie.de |
| 1953 | Unas 331.000 personas dejan la RDA; Marienfelde abre el 14-4 | germanhistorydocs.org, stiftung-berliner-mauer.de, bpb.de 239167 |
| 2-7-1955 | Abre el Tierpark | berlin.de, bundesarchiv.de, ddr-museum.de |
| 3-10-1957 a 1-12-1966 | Willy Brandt, alcalde del Oeste | berlin.de, fes.de |
| 7-11-1957 y 1958 | Trabant: preserie y serie | ddr-museum.de |
| Nov. 1957 a 7-11-1989 | Erich Mielke, ministro; 91.015 empleados al final | bundesarchiv.de |
| 2-1-1958 | Sesenta por ciento de la música, del Este. En vigor hasta el final y muy poco obedecida | [GHDI](https://germanhistorydocs.org/occupation-and-the-emergence-of-two-states-1945-1961/directive-on-programming-for-light-music-and-dance-music-january-2-1958), [bpb](https://www.bpb.de/shop/zeitschriften/apuz/archiv/538969/rockmusik-in-der-ddr-politische-koordinaten-und-alltaegliche-dimensionen/), [TU Dresden](https://tu-dresden.de/tu-dresden/newsportal/universitaetsjournal/1901/staat-hatte-auf-repertoire-in-den-tanzsaelen-wenig-einfluss) |
| 29-5-1958 | Se acaban las cartillas en la RDA | bpb.de 131516, deutschlandmuseum.de |
| 15-6-1961 | «Nadie tiene la intención de levantar un muro» | bundestag.de, fes.de |
| Sept. 1961 | Juventudes quitando antenas que miran al Oeste | [bpb](https://www.bpb.de/themen/deutschlandarchiv/74942/keine-nato-sender-mehr-dulden/), [Volksstimme](https://www.volksstimme.de/lokal/schoenebeck/antennen-aus-einer-zeit-als-fernsehuhren-die-gesinnung-verraten-sollten-499699) |
| Sept. 1961 | Desalojos en la linde y ventanas tapiadas | bpb.de, Deutschlandarchiv 53114 |
| 13-10-1961 y 1969 | Diseño del muñeco del semáforo y llegada a la calle | ddr-museum.de |
| 10-2-1962 | Powers por Abel en el puente de Glienicke | bpb.de 220518 |
| 25-8-1967 y 2-10-1967 | Televisión en color; último tranvía del Oeste, línea 55 | tagesspiegel.de, berlin.de |
| 19-3-1970 | Brandt en Erfurt | bpb.de 131848 |
| 3-5-1971 y 18-10-1989 | Honecker entra y sale | bpb.de 131722 y 521879 |
| 21-12-1972 | Tratado Básico; los dos en la ONU en sept. 1973 | bpb.de |
| 22-6-1974 | La RDA gana 1-0 | fifa.com, dfb.de |
| 26-8-1978 | Sigmund Jähn, en órbita | esa.int, dlr.de |
| 2-4-1979 | Abre el ICC | berlin.de |
| 11 a 13-12-1981 | Schmidt visita a Honecker | bpb.de 131834, germanhistorydocs.org |
| 12-6-1987 | Reagan ante la Puerta | reaganlibrary.gov, bpb.de |
| Final de 1987 | Se acaba el tope de alquiler de los pisos viejos del Oeste | [Mieterverein](https://www.berliner-mieterverein.de/magazin/online/mm0308/das-ende-der-mietpreisbindung-eine-bilanz-20-jahre-danach-030814.htm) |
| 10/11-9 y 4-11-1989 | Hungría abre; gran manifestación en Alexanderplatz | bpb.de 132210 |

### De 1950 a 1960 y de 1970 a 1988 (`decadas.js`)

Comprobado en resúmenes de búsqueda de estas páginas. Lo que publican «El Mirador» y «La Nueva Aurora» es siempre del juego; el hecho y la nota de debajo, reales.

| Fecha | Hecho | Fuente |
|---|---|---|
| 27 a 30-5-1950 | Encuentro de la Juventud Alemana | [Deutsche Digitale Bibliothek](https://www.deutsche-digitale-bibliothek.de/item/CYYG4BWUPSCDMXGOPQRI6VUKZDZUFKHB) |
| 27-5-1952 y 31-1-1971 | Se corta el teléfono y vuelve | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/131372/26-27-mai-1952/) |
| 9 a 12-7-1952 | II Conferencia del partido; discurso de casi ocho horas | [bpb](https://www.bpb.de/themen/deutsche-teilung/ddr-kompakt/521485/die-2-parteikonferenz-der-sed-und-die-verkuendung-des-beschleunigten-aufbaus-des-sozialismus/) |
| 29-9-1953 | Muere Ernst Reuter; velas en las ventanas (consta el llamamiento) | [berlin.de](https://www.berlin.de/rbmskzl/politik/senat/buergermeistergalerie/ernst-reuter-1382895.php) |
| 25-1 a 18-2-1954 | Los cuatro ministros en Berlín, sin acuerdo | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/131374/25-januar-18-februar-1954/) |
| Sept. 1954 | Biblioteca Conmemorativa Americana; las fuentes dan el 10, el 17 y el 20 | [Oficina de monumentos](https://www.berlin.de/landesdenkmalamt/denkmale/denkmale-der-alliierten/usa/friedrichshain-kreuzberg/amerika-gedenkbibliothek-647543.php) |
| 22-4-1956 | Túnel de escuchas Rudow-Altglienicke; las fuentes le dan de 430 a 500 m | [CIA](https://www.cia.gov/stories/story/berlin-tunnel-americas-ear-behind-the-iron-curtain) |
| 1957 y 21-5-1980 | Sala de Congresos: se termina, y se hunde parte del techo con un muerto. El día de la apertura no está comprobado | [Oficina de monumentos](https://www.berlin.de/landesdenkmalamt/denkmale/denkmale-der-alliierten/usa/mitte/kongresshalle-647648.php) |
| 13-10-1957 | Cambio de billetes en un domingo, 300 marcos por persona | [bpb](https://www.bpb.de/themen/deutschlandarchiv/235558/der-waehrungsumtausch-als-marionettenspiel-greta-kuckhoff-der-geldumtausch-in-der-ddr-und-parteiliche-disziplinierung/) |
| 10 a 16-7-1958 | V Congreso: superar al Oeste en consumo | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/131440/10-16-juli-1958/) |
| 22-11-1959 | El hombre de la arena del Este; el del Oeste, ocho o nueve días después | [evangelisch.de](https://www.evangelisch.de/inhalte/97034/20-11-2009) |
| 12-9-1960 | Consejo de Estado, tras la muerte de Pieck el día 7 | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/131439/12-september-1960/) |
| 2-4-1965 | Europa-Center, con pista de hielo hasta 1979 | [Deutsche Digitale Bibliothek](https://www.deutsche-digitale-bibliothek.de/item/SWZB234BRB5E2LZIIXYRNWRD2E47FUP4) y [su página](https://europa-center-berlin.de/en/?p=1098) |
| 7-3-1966 | Cuarto y último acuerdo de pases, para Pascua y Pentecostés | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/131648/7-maerz-1966/) |
| 11-4-1968 | Atentado contra Rudi Dutschke | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/131562/11-17-april-1968/) |
| 15-9-1968 | Nueva Galería Nacional | [Museos Estatales](https://www.smb.museum/nachrichten/detail/50-jahre-neue-nationalgalerie/) |
| 3-5-1971 | Honecker sustituye a Ulbricht | [GHDI](https://germanhistorydocs.org/two-germanies-1961-1989/the-honecker-era-1971-1989) |
| 3-6-1972 | Acuerdo de tránsito en vigor | [Wikipedia](https://en.wikipedia.org/wiki/Transit_Agreement_(1972)) |
| 28-7 a 5-8-1973 | Festival Mundial de la Juventud: unos 25.600 invitados de 140 países | [bpb](https://www.bpb.de/themen/deutsche-teilung/weltfestspiele-73/65343/chronik) |
| 2-5-1974 | Representaciones Permanentes (otra fuente dice que la del Este abrió el 1 de junio) | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/131839/2-mai-1974/) |
| 23-10-1974 | Aeropuerto de Tegel; en uso desde el 1 de noviembre | [Tagesspiegel](https://www.tagesspiegel.de/berlin/chronik-4349812.html) |
| 27-2-1975 | Secuestro de Peter Lorenz; libre la noche del 4 al 5 de marzo | [KAS](https://www.kas.de/de/web/geschichte-der-cdu/personen/biogramm-detail/-/content/peter-lorenz-v1) |
| 11-5-1975 | Un niño se ahoga en el Gröbenufer, el cuarto desde 1972; acuerdo de rescate en octubre. El juego no da su nombre | [berlin.de](https://www.berlin.de/ba-friedrichshain-kreuzberg/aktuelles/pressemitteilungen/2024/pressemitteilung.1442024.php) |
| 7-10-1977 | Choques en Alexanderplatz; los muertos no están confirmados | [Chronik der Mauer](https://www.chronik-der-mauer.de/en/chronicle/177475/31-october?openNavi=1) |
| 15-12-1978 | Biblioteca del Estado de la Potsdamer Straße | [berlin.de](https://www.berlin.de/sehenswuerdigkeiten/3560876-3558930-staatsbibliothek-potsdamer-strasse.html) |
| 5-1-1979 | Distrito de Marzahn | [Distrito](https://www.berlin.de/ba-marzahn-hellersdorf/ueber-den-bezirk/historisches/artikel.234978.php) |
| 13-10-1980 | Cambio obligatorio de 25 marcos | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/131833/13-oktober-1980/) |
| 22-9-1981 | Desalojo de ocho casas y muerte de Klaus-Jürgen Rattay | [taz](https://taz.de/Der-Tod-in-der-Bewegung/!374590/) |
| 25-1-1982 | Llamamiento de Berlín | [GHDI](https://germanhistorydocs.org/two-germanies-1961-1989/berlin-appeal-make-peace-without-weapons-january-25-1982) |
| 25-8-1983 | Bomba en la Casa de Francia: un muerto y 23 heridos | [Wikipedia](https://en.wikipedia.org/wiki/Bombing_of_French_consulate_in_West_Berlin) |
| 27-4-1984 | Nuevo Friedrichstadt-Palast. La piscina y la pista de hielo, de memoria | [Senado](https://www.berlin.de/sen/kultgz/aktuelles/pressemitteilungen/2020/pressemitteilung.978413.php) |
| 22 y 28-1-1985 | Voladura de la Iglesia de la Reconciliación | [entwicklungsstadt](https://www.entwicklungsstadt.de/versoehnungskirche-warum-die-ddr-das-gotteshaus-1985-sprengen-liess/) |
| 11-6-1985 y 11-2-1986 | Cambios en el puente de Glienicke | [bpb](https://www.bpb.de/kurz-knapp/hintergrund-aktuell/220518/1986-letzter-agentenaustausch-auf-der-glienicker-bruecke/) |
| 5-4-1986 | Bomba en La Belle: tres muertos; de 104 a 229 heridos según la fuente | [Distrito](https://www.berlin.de/ba-tempelhof-schoeneberg/aktuelles/pressemitteilungen/2026/pressemitteilung.1658891.php) |
| 1981 a 1987 | Barrio de San Nicolás; el día de la apertura no está comprobado | [Mieterverein](https://www.berliner-mieterverein.de/magazin/online/mm0907/090724a/) |
| 1-7-1988 | Triángulo de Lenné: de 180 a 200 saltan el Muro hacia el Este | [taz](https://taz.de/Massenflucht-ueber-die-Mauer---in-den-Osten/!1845702/) |
| 19-7-1988 | Bruce Springsteen en Weißensee | [Tagesspiegel](https://www.tagesspiegel.de/berlin/born-in-the-ddr-bruce-springsteens-legendares-konzert-vor-hunderttausenden-1988-in-ost-berlin-8099275.html) |

## Fotos de archivo

Todas de Wikimedia Commons, con la licencia mirada una a una. Se recortan y se pasan a sepia con `python3 -I pruebas/berlin-fotos.py CARPETA`; no se retoca nada más. Los recortes están en `pruebas/berlin-recortes.txt`. En el juego se ven en «Fotos de archivo y licencias», dentro del menú, y al pie de cada suceso. Lo que sale de una foto CC BY-SA se comparte con esa misma licencia. No se usa ninguna foto con símbolos nazis.

| Clave | Archivo en Commons | Autor | Licencia |
|---|---|---|---|
| `adenauer` | [Adenauer en Ollenhauer, Bestanddeelnr 908-9448.jpg](https://commons.wikimedia.org/wiki/File:Adenauer_en_Ollenhauer%2C_Bestanddeelnr_908-9448.jpg) | Anefo | CC0 |
| `clay` | [GEN Lucius D. Clay portrait.jpg](https://commons.wikimedia.org/wiki/File:GEN_Lucius_D._Clay_portrait.jpg) | Ejército de Estados Unidos | Dominio público |
| `ebert` | [Bundesarchiv Bild 183-83285-0029, Friedrich Ebert.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-83285-0029%2C_Friedrich_Ebert.jpg) | Bundesarchiv, Bild 183-83285-0029 / Peter Heinz Junge | CC BY-SA 3.0 de |
| `eisenhower` | [Dwight D. Eisenhower, official photo portrait, May 29, 1959.jpg](https://commons.wikimedia.org/wiki/File:Dwight_D._Eisenhower%2C_official_photo_portrait%2C_May_29%2C_1959.jpg) | Casa Blanca | Dominio público |
| `grotewohl` | [Bundesarchiv Bild 183-19204-3150, Otto Grotewohl.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-19204-3150%2C_Otto_Grotewohl.jpg) | Bundesarchiv, Bild 183-19204-3150 / autor desconocido | CC BY-SA 3.0 de |
| `halvorsen` | [Gail Halvorsen.jpg](https://commons.wikimedia.org/wiki/File:Gail_Halvorsen.jpg) | autor no indicado (subida por hbll-scmwiki) | Dominio público |
| `henselmann` | [Bundesarchiv Bild 183-21634-0002, Berlin, Pressekonferenz Henselmann.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-21634-0002%2C_Berlin%2C_Pressekonferenz_Henselmann.jpg) | Bundesarchiv, Bild 183-21634-0002 / Heinz Funck | CC BY-SA 3.0 de |
| `honecker` | [Bundesarchiv Bild 183-R1220-401, Erich Honecker.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-R1220-401%2C_Erich_Honecker.jpg) | Bundesarchiv, Bild 183-R1220-401 / autor desconocido | CC BY-SA 3.0 de |
| `jruschov` | [Nikita Khrushchev TASS Portrait Trim Edit Crop.jpg](https://commons.wikimedia.org/wiki/File:Nikita_Khrushchev_TASS_Portrait_Trim_Edit_Crop.jpg) | G. Weil for TASS | Dominio público |
| `kennedy` | [John F. Kennedy, White House color photo portrait.jpg](https://commons.wikimedia.org/wiki/File:John_F._Kennedy%2C_White_House_color_photo_portrait.jpg) | Cecil Stoughton, Casa Blanca | Dominio público |
| `kohl` | [Helmut Kohl (1996).jpg](https://commons.wikimedia.org/wiki/File:Helmut_Kohl_%281996%29.jpg) | Christian Lambiotte | CC BY 4.0 |
| `leuschner` | [Bundesarchiv Bild 183-83285-0013, Bruno Leuschner.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-83285-0013%2C_Bruno_Leuschner.jpg) | Bundesarchiv, Bild 183-83285-0013 / Peter Heinz Junge | CC BY-SA 3.0 de |
| `marshall` | [George Catlett Marshall, general of the US army.jpg](https://commons.wikimedia.org/wiki/File:George_Catlett_Marshall%2C_general_of_the_US_army.jpg) | Ejército de Estados Unidos (ficha sin autor) | Dominio público |
| `mielke` | [Bundesarchiv Bild 183-69281-0005, Erich Mielke.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-69281-0005%2C_Erich_Mielke.jpg) | Bundesarchiv, Bild 183-69281-0005 / Zimontkowski | CC BY-SA 3.0 de |
| `pieck` | [Bundesarchiv Bild 183-37575-0002, Ber, AdK-Ausstellung Grafik, Besuch Wilhelm Pieck.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-37575-0002%2C_Ber%2C_AdK-Ausstellung_Grafik%2C_Besuch_Wilhelm_Pieck.jpg) | Bundesarchiv, Bild 183-37575-0002 / Walter Heilig | CC BY-SA 3.0 de |
| `reagan` | [Official Portrait of President Reagan 1981.jpg](https://commons.wikimedia.org/wiki/File:Official_Portrait_of_President_Reagan_1981.jpg) | Michael Evans | Dominio público |
| `reuter` | [ErnstReuter1951.jpg](https://commons.wikimedia.org/wiki/File:ErnstReuter1951.jpg) | Carel L. de Vogel | CC0 |
| `schmidt` | [Bundeskanzler Helmut Schmidt.jpg](https://commons.wikimedia.org/wiki/File:Bundeskanzler_Helmut_Schmidt.jpg) | Hans Schafgans | CC BY-SA 2.0 |
| `schroeder` | [Bundesarchiv B 145 Bild-F046121-0033, Koblenz, "Rittersturz-Konferenz", Schroeder.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_B_145_Bild-F046121-0033%2C_Koblenz%2C_%22Rittersturz-Konferenz%22%2C_Schroeder.jpg) | Bundesarchiv, B 145 Bild-F046121-0033 / Vollrath | CC BY-SA 3.0 de |
| `truman` | [Harry S Truman, bw half-length photo portrait, facing front, 1945 (cropped).jpg](https://commons.wikimedia.org/wiki/File:Harry_S_Truman%2C_bw_half-length_photo_portrait%2C_facing_front%2C_1945_%28cropped%29.jpg) | Edmonston Studio | Dominio público |
| `ulbricht` | [Bundesarchiv Bild 183-J1231-1002-002 Walter Ulbricht, Neujahrsansprache.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-J1231-1002-002_Walter_Ulbricht%2C_Neujahrsansprache.jpg) | Bundesarchiv, Bild 183-J1231-1002-002 / Hans-Joachim Spremberg | CC BY-SA 3.0 de |
| `brandvogel` | [Bundesarchiv Bild 183-S92664, Berlin, Trümmerfrau.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-S92664%2C_Berlin%2C_Tr%C3%BCmmerfrau.jpg) | Bundesarchiv, Bild 183-S92664 / Gustav Köhler | CC BY-SA 3.0 de |
| `pagel` | [Chef in Marconi's Restaurant on Mulberry Street 8d23895v.jpg](https://commons.wikimedia.org/wiki/File:Chef_in_Marconi%27s_Restaurant_on_Mulberry_Street_8d23895v.jpg) | Marjory Collins | Dominio público |
| `ruhland` | [Dock worker 8d20105v.jpg](https://commons.wikimedia.org/wiki/File:Dock_worker_8d20105v.jpg) | Marjory Collins | Dominio público |
| `stumpf` | [Swedish-American foreman at the SKF roller bearing factory 8d27991v.jpg](https://commons.wikimedia.org/wiki/File:Swedish-American_foreman_at_the_SKF_roller_bearing_factory_8d27991v.jpg) | Marjory Collins | Dominio público |
| `tauber` | [Bundesarchiv Bild 183-S85182, Berlin, Abfahrt des ersten Interzonenzuges.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-S85182%2C_Berlin%2C_Abfahrt_des_ersten_Interzonenzuges.jpg) | Bundesarchiv, Bild 183-S85182 / Helmut Rudolph | CC BY-SA 3.0 de |
| `tuetz` | [Swedish-American executive of the SKF roller bearing factory 8d28012v.jpg](https://commons.wikimedia.org/wiki/File:Swedish-American_executive_of_the_SKF_roller_bearing_factory_8d28012v.jpg) | Marjory Collins | Dominio público |
| `alex89` | [Bundesarchiv Bild 183-1989-1104-437, Berlin, Demonstration am 4. November.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-1989-1104-437%2C_Berlin%2C_Demonstration_am_4._November.jpg) | Bundesarchiv, Bild 183-1989-1104-437 / Bernd Settnik | CC BY-SA 3.0 de |
| `avenida` | [Bundesarchiv Bild 183-13068-0001, Berlin, Bau Karl-Marx-Allee, Block 16, Richtfest.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-13068-0001%2C_Berlin%2C_Bau_Karl-Marx-Allee%2C_Block_16%2C_Richtfest.jpg) | Bundesarchiv, Bild 183-13068-0001 / Gustav Köhler | CC BY-SA 3.0 de |
| `avion` | [C-54 landing at Tempelhof.jpg](https://commons.wikimedia.org/wiki/File:C-54_landing_at_Tempelhof.jpg) | Henry Ries / USAF | Dominio público |
| `charlie` | [Bundesarchiv Bild 183-87665-0002, Berlin, Mauerbau, Checkpoint Charlie.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-87665-0002%2C_Berlin%2C_Mauerbau%2C_Checkpoint_Charlie.jpg) | Bundesarchiv, Bild 183-87665-0002 / Rudolf Hesse | CC BY-SA 3.0 de |
| `festival51` | [Bundesarchiv Bild 183-10640-0019, Berlin, III. Weltfestspiele, Vorbereitung.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-10640-0019%2C_Berlin%2C_III._Weltfestspiele%2C_Vorbereitung.jpg) | Bundesarchiv, Bild 183-10640-0019 / Hans-Günter Quaschinsky | CC BY-SA 3.0 de |
| `gdr49` | [Bundesarchiv Bild 183-S88618, Berlin 1949, Gründung der DDR.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-S88618%2C_Berlin_1949%2C_Gr%C3%BCndung_der_DDR.jpg) | Bundesarchiv, Bild 183-S88618 / Heilig | CC BY-SA 3.0 de |
| `junio53` | [Bundesarchiv B 145 Bild-F005191-0040, Berlin, Aufstand, sowjetischer Panzer.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_B_145_Bild-F005191-0040%2C_Berlin%2C_Aufstand%2C_sowjetischer_Panzer.jpg) | Bundesarchiv, B 145 Bild-F005191-0040 / autor desconocido | CC BY-SA 3.0 de |
| `kennedyb` | [JFK speech lch bin ein berliner 1.jpg](https://commons.wikimedia.org/wiki/File:JFK_speech_lch_bin_ein_berliner_1.jpg) | Robert Knudsen, White House | Dominio público |
| `levanta` | [Bundesarchiv Bild 183-S85182, Berlin, Abfahrt des ersten Interzonenzuges.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-S85182%2C_Berlin%2C_Abfahrt_des_ersten_Interzonenzuges.jpg) | Bundesarchiv, Bild 183-S85182 / Helmut Rudolph | CC BY-SA 3.0 de |
| `luftlager` | [Bundesarchiv Bild 183-2005-0731-524, Berlin, Luftbrücke, Nährmittel-Lager.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-2005-0731-524%2C_Berlin%2C_Luftbr%C3%BCcke%2C_N%C3%A4hrmittel-Lager.jpg) | Bundesarchiv, Bild 183-2005-0731-524 / Erich O. Krueger | CC BY-SA 3.0 de |
| `marienfelde` | [Bundesarchiv B 145 Bild-P060301, Notaufnahmelager Marienfelde, Flüchtlinge.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_B_145_Bild-P060301%2C_Notaufnahmelager_Marienfelde%2C_Fl%C3%BCchtlinge.jpg) | Bundesarchiv, B 145 Bild-P060301 / autor desconocido | CC BY-SA 3.0 de |
| `muro61` | [Bundesarchiv Bild 183-88574-0003, Berlin, Mauerbau, Friedrichstraße, Panzersperre.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-88574-0003%2C_Berlin%2C_Mauerbau%2C_Friedrichstra%C3%9Fe%2C_Panzersperre.jpg) | Bundesarchiv, Bild 183-88574-0003 / Stöhr | CC BY-SA 3.0 de |
| `muro62` | [Bundesarchiv B 145 Bild-P060484, Berlin, Frauen an der Mauer.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_B_145_Bild-P060484%2C_Berlin%2C_Frauen_an_der_Mauer.jpg) | Bundesarchiv, B 145 Bild-P060484 / autor desconocido | CC BY-SA 3.0 de |
| `muro89` | [BerlinWall-BrandenburgGate.jpg](https://commons.wikimedia.org/wiki/File:BerlinWall-BrandenburgGate.jpg) | Sue Ream | CC BY 3.0 |
| `palast` | [Bundesarchiv Bild 183-R0706-417, Berlin, Palast der Republik, Jugendtanz.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-R0706-417%2C_Berlin%2C_Palast_der_Republik%2C_Jugendtanz.jpg) | Bundesarchiv, Bild 183-R0706-417 / Sindermann (ADN-ZB) | CC BY-SA 3.0 de |
| `trabant` | [Bundesarchiv Bild 183-58282-0002, Berlin, der neue Pkw "Trabant".jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-58282-0002%2C_Berlin%2C_der_neue_Pkw_%22Trabant%22.jpg) | Bundesarchiv, Bild 183-58282-0002 / Bratke | CC BY-SA 3.0 de |
| `trummerbahn` | [Bundesarchiv Bild 183-M1203-342, Berlin, Trümmerbahn Unter den LInden.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-M1203-342%2C_Berlin%2C_Tr%C3%BCmmerbahn_Unter_den_LInden.jpg) | Bundesarchiv, Bild 183-M1203-342 / Donath (ADN-ZB) | CC BY-SA 3.0 de |
| `trummerfrau` | [Bundesarchiv Bild 183-S92664, Berlin, Trümmerfrau.jpg](https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_183-S92664%2C_Berlin%2C_Tr%C3%BCmmerfrau.jpg) | Bundesarchiv, Bild 183-S92664 / Gustav Köhler | CC BY-SA 3.0 de |

Las caras de empresarios, directores y consejeros inventados (seis, en `src/berlin/interfaz/caras`, ninguna repetida con Valencia; cuatro son estadounidenses de los años cuarenta y hay que cambiarlas por gente de Berlín) son de personas sin relación con ellos: sus nombres y sus vidas no se usan en el juego, y los créditos lo dicen. No se pone foto a personajes con un pasado feo en su ficha (Siebold, Schrott, Kröger).

Sin foto por no estar seguro de quién es quién: Brandt, Sokolovski y Scharoun.

## Sin comprobar

Se consultaron resúmenes de búsqueda de estas páginas, no todos los documentos enteros. Lo siguiente está en el juego sin fuente propia:

- Porcentaje de daño por barrio en 1945: aproximado. Solo consta que el centro quedó mucho peor que las afueras.
- Días de las elecciones del Oeste de 1958, 1963, 1967, 1971, 1975, 1979, 1985 y 1989. Las de 1946, 1948, 1950, 1954, 1981 y 1990 sí se comprobaron.
- El domingo sin coches de 1973 y el día puesto a la subida del petróleo (20 de octubre).
- La iglesia de la Memoria nueva en 1961 y la cúpula del Reichstag en 1999.
- Número exacto de paquetes repartidos en 1953 (el juego no da cifra) y total de muertos por el frío en 1946-47: las fuentes van de 170 a mitad del invierno a más de mil.
- Día exacto del suceso de los okupas de 1981.
- Sputnik (4-10-1957), Gagarin, el Nobel de Marshall, las fechas de mando de presidentes y dirigentes soviéticos y las de Pieck y Grotewohl: de memoria, sin buscar fuente.
- Cartas de vecinos sobre la semana de 40 horas, las aulas de 1968, los okupas y los grupos de paz: llevan el sello «basado».

## Grupos y leyes

`grupos.js` y `normas.js`. Los grupos existieron (partidos, sindicatos, iglesias, asociaciones), pero su peso, su trato y lo que votan son del juego. En el Este el resultado público es siempre «por unanimidad» y el juego enseña cómo iba de verdad la mesa: es sátira, no un dato.

| Hecho que sale en una ficha | Fuente |
|---|---|
| Resultados de las elecciones de Berlín Oeste; la Lista Alternativa entra el 10-5-1981 con un 7,2 % | [wahlrecht.de](https://www.wahlrecht.de/ergebnisse/berlin.htm), [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/131853/10-mai-1981/) |
| El 9-3-1972 la Cámara Popular votó por primera vez con noes y abstenciones. No se da la cifra: las fuentes no coinciden | [Fundación Rosa Luxemburg](https://www.rosalux.de/news/id/52742/das-abtreibungsrecht-in-der-ddr) |
| 169 casas ocupadas en 1981 y contrato de la última, la 78, en 1984 | [Berliner Zeitung](https://www.berliner-zeitung.de/article/berliner-hausbesetzer-in-den-achtzigern-vom-senat-bekaempft-vom-magistrat-geduldet-2158298), [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/jugendkulturen-in-deutschland/36244/hausbesetzer-ii/) |
| Última línea de tranvía del Oeste, la 55 | [Tagesspiegel](https://www.tagesspiegel.de/berlin/tschus-55-zum-abschied-der-letzten-strassenbahn-3875077.html) |
| Prima por vivir en Berlín Oeste | [Berliner Zeitung](https://www.berliner-zeitung.de/article/berlin-wurde-ueber-jahrzehnte-aufgepaeppelt-der-westteil-der-stadt-genauso-wie-die-hauptstadt-der-ddr-zitterpraemien-und-notopfer-8572) |
| Intershop, 1962 | [Deutschlandmuseum](https://www.deutschlandmuseum.de/en/history/calendar/1962-12-14-ddr-intershops/) |
| Semana de cinco días en el Este, 28-8-1967 | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/131655/28-august-1967/), [FDGB-Lexikon](https://library.fes.de/FDGB-Lexikon/texte/sachteil/a/Arbeitszeit.html) |
| Programa de vivienda, 2-10-1973 | [bpb](https://www.bpb.de/themen/zeit-kulturgeschichte/deutschland-chronik/131866/2-oktober-1973/) |
| East Side Gallery | [Berlin.de](https://www.berlin.de/landesdenkmalamt/denkmale/berliner-mauer/mauer-denkmale/east-side-gallery-648157.php) |

Las fuentes se leyeron en el resumen del buscador, no en la página. Sin buscar todavía: fecha de la Universidad Libre (fin de 1948), registro de la iglesia de Sion (noviembre de 1987), Stasi (8-2-1950) y FDJ (marzo de 1946).

## Ambulancias, bomberos y policía

`urgencias.js`. Parque de bomberos y comisaría son edificios inventados con rótulo de verdad («Feuerwehr», «Polizei»). Los colores de los coches por año son aproximados. Los edificios nuevos van al final de `catalogo.js`: las partidas guardan el número de orden.

## Lo que tiene Valencia y a Berlín le falta

| En Valencia | En Berlín |
|---|---|
| Portadas, recortes y sello de verdad o invento | Hecho: un periódico por lado que cuenta lo mismo de otra manera |
| Iconos propios | Hecho |
| Personajes reales con retrato | Hecho en «El mundo»; faltan retratos de seis |
| Empresarios con cartas, celos y amenazas | Hecho: empresarios al Oeste, directores al Este |
| Consejeros con don y vicio | Hecho. Seis caras son fotos de archivo; quien no la tiene lleva una ficha con sus iniciales, porque Commons rechazó las descargas |
| Cartas al alcalde, promesas y lista de pendientes | Hecho |
| Sindicatos y huelgas | Hecho; en el Este es «una pausa larga» |
| Leyes con trámite y grupos que empujan | Hecho: ocho leyes por lado y cuatro al unirse; seis grupos por lado, se habla, se promete y se vota |
| Ambulancias, bomberos y policía | Hecho: salen de su edificio, van por calle y no cruzan la raya |
| Globos que explican, gráficas y «En marcha» | Hecho |
| Nivel de vida, familias, ayudas de fuera | Hecho |
| Liga y chismes de la calle | Hecho |
| Distritos con normas propias | Hecho: cada barrio puede tener su carácter, cuatro por lado, y rinde según lo construido |
| Crimen y policía conectados con todo | Hecho: robos que suben con hambre, paro y colas; tres clases de patrulla; doce casos de comisaría |
| Calles en cualquier dirección | Hecho: recta, curva y manzanas, además de las del plano real |
| Tráfico, hora punta y líneas de tren que se trazan | Falta: hay tranvía y tren, pero no se planean líneas |
| Comercio con otras ciudades | Hecho con el otro lado («El canje», desde 1951). Y con catorce ciudades («Vender fuera», desde octubre de 1949), con encargos raros. Contratos inventados |
| Catálogo numerado de edificios | Hecho, en la hoja de Barrios |

## Qué falta

- Retratos: faltan 30 de 36 fotos de Stumpf, consejeros y empresarios, y las de las familias. Lista elegida por título de 31 fotos del Bundesarchiv, sin ver y con la licencia por comprobar: `pruebas/berlin-caras-pendientes.txt`. Wikimedia rechazó las descargas el 24 de diciembre de 2026.
- Ajustar con el usuario ritmo, dificultad y chistes: solo lo han jugado robots.
- «Asociada a Washington» y «ciudad libre» salen poco en partidas automáticas.
- Medir la fluidez en un móvil y un portátil de verdad.
- Más historias largas de familias tras 1989, y textos en valenciano.
