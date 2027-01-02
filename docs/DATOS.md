# Fuentes y licencias

| Elemento | Fuente | Licencia |
|---|---|---|
| Calles, río, costa y edificios de referencia | [OpenStreetMap](https://www.openstreetmap.org/copyright), a través de [Overture Maps](https://overturemaps.org) 2026-12-16.0 | ODbL 1.0: el juego muestra «© OpenStreetMap contributors» |
| Berlín: agua, parques, distritos y calles (`public/datos/berlin.json`) | OpenStreetMap, a través de Overture Maps. Se regenera con `tools/berlin-mapa.py` y `tools/berlin-ciudad.mjs`; hechos y enlaces en [BERLIN.md](BERLIN.md) | ODbL 1.0: el juego muestra «© OpenStreetMap contributors» |
| Naves y fábricas | [Kenney](https://www.kenney.nl): City Kit Industrial | CC0. Detalle en `src/modelos/LICENCIAS.md` |
| Mercado Central | Modelado propio en Blender (`tools/mercado.py`) | Propia |
| Fotos de archivo y retratos | Wikimedia Commons, una a una en [FOTOS.md](FOTOS.md) | Dominio público, CC BY y CC BY-SA |
| Mapa de Europa del comercio | [Natural Earth](https://www.naturalearthdata.com) 1:110m (`tools/europa.py`) | Dominio público |
| Árboles, trenes, tranvías, aviones, resto de edificios, coches, texturas, iconos y miniaturas | Hechos por código en `src/vista/` y `tools/miniaturas.cjs` (alguna nave y árbol de las miniaturas son de Kenney, CC0) | Propia |
| Letras Barlow Condensed (también los rótulos de las tiendas, `src/vista/letras.json`) y Alegreya Sans | Google Fonts | SIL Open Font License |

`public/datos/valencia.json` deriva de OpenStreetMap, así que se comparte bajo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

Las fuentes de las fechas históricas están en [JUEGO.md](JUEGO.md).

Cifras de partida: salario mínimo de 60 pts al día en 1963-66 ([BBVA](https://www.bbva.es/finanzas-vistazo/ef/finanzas-personales/cual-es-el-salario-minimo-en-espana-y-como-ha-evolucionado.html)) y PIB por persona de España en 1964, unas 41.700 pts ([FRED](https://fred.stlouisfed.org/data/PCAGDPESA646NWDB), a 60 pts por dólar: aproximación).

Euros de 2026: los precios subieron unas 39 veces de 1964 a 2026 (índice de precios de consumo; el último tramo es estimado), así que 1.000 pesetas de 1964 son unos 235 €. Reparto y gasto de las familias en 1964: Gini de 0,378; comida 48,6 %, casa 7,4 % y ropa 14,9 % (Encuesta de Presupuestos Familiares). La subida de sueldos con los años (1,8 % anual) es una regla del juego, no un dato.

## Regenerar el mapa

```bash
pip install pyarrow shapely numpy
python3 tools/descargar.py valencia   # recorte y capas en tools/zonas.json
python3 tools/mapa.py
```

`tools/mapa.py` guarda a mano el trazado simplificado de las calles de Patraix y sus caminos. En la nube hace falta acceso a `overturemaps-us-west-2.s3.amazonaws.com`.

## Hechos de la Albufera

- Ley de 23 de junio de 1911 y entrega en 1927: [mclibre](https://www.mclibre.org/otros/cristinasanfrancisco/general/geografia/el_parque_natural_de_la_albufera_de_valencia.doc).
- Parque natural, Decreto 89/1986 de 8 de julio: [DOGV](https://dogv.gva.es/datos/1986/07/23/pdf/1986_901159.pdf).
- Vivero y recuperación de la Devesa desde 1981: [Ayuntamiento](https://apigobiernoabiertortod.valencia.es/documents/20142/478939/20181106%2520Areas%2520Naturales%2520Sensibles.pdf/e6bdd27b-8860-9798-c909-b6de091e766c).
- Compuertas cerradas del 1 de noviembre al 1 de enero (perellonà): [Valencia Bonita](https://www.valenciabonita.es/2018/11/13/la-perellona/).
- Mujeres de El Palmar, sentencia de 5 de octubre de 1998 y Supremo en 2001: [Iberley](https://www.iberley.es/jurisprudencia/sentencia-constitucional-n-254-2001-tc-seccion-primera-rec-recurso-amparo-1209-2001-20-09-2001-12146421), [MAPA](https://mapa.gob.es/ministerio/pags/Biblioteca/Revistas/pdf%5FREP%2FFEP%5F2008%5F3%5F18%5F19%2Epdf).
- «Cañas y barro», rodada en otoño e invierno de 1977: [Valencia Plaza](https://valenciaplaza.com/canas-y-barro-la-primera-serie-de-la-cultura-de-la-transicion).
- Tancat de la Pipa, en marcha desde 2009: [CHJ](https://www.chj.es/es-es/medioambiente/albufera/Documents/10%20años%20de%20gestión.pdf).
- Sin confirmar: que quemar la paja del arroz fuera polémico ya en los 80.

## Hechos de las grandes obras

- Palau de la Música, 25 de abril de 1987, José María García de Paredes: [Spain.info](https://www.spain.info/es/lugares-interes/palau-musica-valencia/).
- Gulliver, 29 de diciembre de 1990, Rafael Rivera, Manolo Martín y Sento Llobell: [Universitat de València](https://ludificacion.uv.es/wp-content/uploads/POSTERS%20FINALISTAS/E3%20INFOGRAFIA%20GULLIVER.pdf).
- Ciutat de les Arts, de unos 300 millones de euros a cerca del triple según The New York Times: [Valencia Plaza](https://valenciaplaza.com/cvalenciana/the-new-york-times-describe-a-calatrava-como-el-arquitecto-estrella-que-deja-a-algunos-clientes-enfurecidos).
- Nou Mestalla: empieza en agosto de 2007, para en 2009 y se retoma el 10 de enero de 2025: [StadiumDB](https://stadiumdb.com/news/2025/01/spain_valencia_resumes_work_on_nou_mestalla_with_new_project), [A Bola](https://www.abola.pt/noticias/esqueleto-de-betao-vai-ganhar-vida-16-anos-depois-avancam-as-obras-no-nou-mestalla-2025011020322672459).
- Azulejos de la ópera: caen con el viento en diciembre de 2013 y se retiran todos: [Valencia Plaza](https://valenciaplaza.com/cultura-y-sociedad/el-viento-tira-el-trencadis-del-palau-de-les-arts-y-obliga-a-cerrar-el-coliseo), [retirada](https://valenciaplaza.com/cvalenciana/el-palau-de-les-arts-finaliza-la-retirada-del-trencadis-y-se-reabre-al-publico-con-litaliana-in-algeri).
- La noticia de The New York Times es del 24 de septiembre de 2013: [Planetizen](https://planetizen.com/node/65290).
- Hemisfèric, abril de 1998, y ópera, 9 de octubre de 2005: [Wikipedia](https://mobileapps.wikiwand.com/en/L'Hemisfèric).
- Bioparc, febrero de 2008 (27 o 28, según la fuente): [Wikipedia](https://en.wikipedia.org/wiki/Bioparc_Valencia).

## Hechos de 1982 a 2016 (`historia2.js`)

- España 0-1 Irlanda del Norte, 25 de junio de 1982, estadio Luis Casanova: [DFB](https://datencenter.dfb.de/en/data-center/fifa-world-cup/1982-in-spain/group-5/137114).
- Presa de Tous, 20 de octubre de 1982; ocho o nueve muertos según la fuente; sentencia del Supremo en 1997: [iAgua](https://www.iagua.es/2006/10/el-caso-tous-todava), [El Temps](https://www.eltemps.cat/documents/el-temps_1990_05_0307_0121_0124.pdf).
- Ruta del Bakalao: [Valencia Plaza](https://valenciaplaza.com/musica-opera-valencia-comunitat-valenciana/hoy-en-lugares-abandonados-la-ruta-del-bakalao). El mes del suceso es del juego.
- Lonja, Patrimonio Mundial, diciembre de 1996: [Ayuntamiento](https://www.valencia.es/cas/actualidad/-/content/aniversario-lonja-patrimonio-de-la-humanidad).
- El Cabanyal, plan del 24 de julio de 1998, más de 1.600 viviendas, parado el 29 de diciembre de 2009: [Wikipedia](https://en.wikipedia.org/wiki/El_Cabanyal), [elDiario.es](https://www.eldiario.es/comunitat-valenciana/cabanyal-resistencia-destruccion-pp-participativo_1_1551492.html).
- La Punta y la ZAL, obras desde 2001 y paradas en 2004: [Valencia Plaza](https://valenciaplaza.com/los-vecinos-de-la-punta-ganan-el-supremo-obliga-a-la-generalitat-a-indemnizarles). El mes del suceso es del juego.
- Fallas en la UNESCO, 2016: [Visit Valencia](https://www.visitvalencia.com/en/what-to-do-valencia/valencian-culture/unesco-heritage). El día exacto está sin confirmar.
- IVAM, abierto el 18-2-1989: [Barceló](https://www.barcelo.com/guia-turismo/en/spain/valencia/things-to-do/ivam/), [IVAM](https://ivam.es/en/?p=2383). El radiador es un chiste.
- Canal 9, primera emisión el 9-10-1989: [Wikipedia](https://www.wikipedia.org/wiki/Canal_Nou).
- Liga del 9-5-2004 y Copa de la UEFA del 19-5-2004: [Valencia CF](https://www.valenciacf.com/on-this-day-in-2004-valencia-cf-were-crowned-la-liga-champions), [Valencia CF](https://www.valenciacf.com/en-on-a-day-like-today-valencia-cf-are-crowned-2004-uefa-cup-winners-2021-05-19).
- Plaza del Ayuntamiento peatonal en la primavera de 2020, 12.000 m²: [Ayuntamiento](https://www.valencia.es/cas/movilidad/inicio/-/content/conversio-zona-vianants-ajuntament).
- Capital Verde Europea 2024, elegida en octubre de 2022: [Visit Valencia](https://www.visitvalencia.com/noticias/valencia-sera-la-capital-verde-europea-2024), [Ayuntamiento](https://www.valencia.es/projectes-europeus/es/node/444).
- Planes de Desarrollo de 1964 a 1975: [UNED](https://revistas.uned.es/index.php/HDP/article/download/41788/30057/121542), [BOE](https://www.boe.es/boe/dias/1964/02/05/pdfs/A01567-01570.pdf).

## Electricidad de los primeros años (`carbon.js`)

| Dato | Uso en el juego | Fuente |
|---|---|---|
| Orden de agosto de 1967: la fórmula de la antracita para centrales térmicas parte de 523 pesetas por tonelada | El carbón cuesta 600 pesetas por tonelada puesto en la Zona, contando el camión. Con tren o puerto baja un 15 % | [BOE, 3-8-1967](https://boe.gob.es/boe/dias/1967/08/03/pdfs/A10932-10932.pdf) (texto escaneado) |
| Huelga de la minería asturiana de 1962 | Solo se cita. La huelga que corta el suministro es del juego | Hecho conocido, sin fuente propia apuntada |

Son decisiones del juego: la reserva inicial de 120 toneladas, lo que quema cada central, la subida de precio de 1973 a 1985 y que en 1964 la Zona dependa de una fábrica de luz propia por estar aislada.

## Leyes y votaciones reales (`leyes.js`, `cortes.js`)

Consultadas en resúmenes de búsqueda (las páginas completas no se han podido abrir). Las respuestas y sus efectos son del juego; los dirigentes de los grupos y las actas del pleno son inventados.

- Referéndum de la Ley Orgánica del Estado, 14-12-1966: alrededor del 98 % de los votos válidos; las fuentes difieren en decimales y participación. https://en.wikipedia.org/wiki/1966_Spanish_organic_law_referendum
- Ley General de Educación, agosto de 1970 (Villar Palasí, EGB, obligatoria hasta los 14). https://libreria.educacion.gob.es/ebook/182621/free_download
- Ley 30/1981, divorcio. https://www.boe.es/eli/es/l/1981/07/07/30/con
- Llei 4/1983, d'ús i ensenyament del valencià, 23-11-1983. https://www.boe.es/eli/es-vc/l/1983/11/23/4
- LRAU, Ley 6/1994, 15-11-1994, agente urbanizador. https://recyt.fecyt.es/index.php/CyTET/article/download/75507/46015/241823
- Ley 13/2005, matrimonio. https://www.boe.es/eli/es/l/2005/07/01/13
- Ley 12/2023, vivienda. https://boe.es/boe/dias/2023/05/25/pdfs/BOE-A-2023-12203.pdf


## El puerto (`puerto.js`)

- Muelles y fechas: [historia del puerto, Valenciaport](https://www.valenciaport.com/wp-content/uploads/HistoriaPuertoValenciaCompleta.pdf), [historia económica del puerto](https://www.researchgate.net/publication/328852775_HISTORIA_ECONOMICA_DEL_PUERTO_DE_VALENCIA) y [veintepies.com](https://www.veintepies.com/secciones/puerto_more.php?id=M147857_0_13_0_M).
- Ampliación norte: [El Mercantil](https://elmercantil.com/2026/10/05/msc-incrementa-su-inversion-a-1-656-millones-en-la-nueva-terminal-del-puerto-de-valencia/) y [Economía 3](https://economia3.com/msc-eleva-1656-millones-inversion-terminal-puerto-valencia/).
- Primera grúa de contenedores, septiembre de 1972: [ACE](https://www.ace-cargadores.com/2019/05/09/concesiones-para-la-historia-del-contenedor/). Tráfico de 1980: [Valenciaport](https://www.valenciaport.com/wp-content/uploads/Puerto-de-Valencia-la-nueva-terminal-en-la-amplacion-norte-INTERACTIVO.pdf).
- ZAL: [Valencia Plaza](https://valenciaplaza.com/valencia-activa-la-zal-del-puerto-30-anos-despues-de-su-impulso) y [elDiario.es](https://www.eldiario.es/comunitat-valenciana/valencia/zal-puerto-valencia-reactiva-19-anos-despues-arrasar-huerta-expulsar-centenar-vecinos_1_11600738.html).
- PIB de España: [serie en dólares de 2015](https://nationstat.com/fr/country/spain/gdp-constant-2015-us) y [por persona, FRED](https://fred.stlouisfed.org/series/NYGDPPCAPKDESP). **El PIB que pide cada obra es una estimación nuestra** a partir de esas series, estirada para el ritmo del juego. Las obras con hidrógeno y sin conductor son futuro inventado.
