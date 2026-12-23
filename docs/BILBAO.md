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

## Etapas

| Etapa | Años | Estado |
|---|---|---|
| 1. Mina y cargaderos | 1876 a 1890 | **Jugable** |
| 2. Altos hornos y huelgas | 1890 a 1930 | Pensada |
| 3. La guerra | 1936 a 1937 | Pensada |
| 4. Posguerra e industria | 1939 a 1975 | Pensada |
| 5. Crisis y riada de 1983 | 1975 a 1990 | Pensada |
| 6. Reconversión, metro y museo | 1990 a 2000 | Pensada |
| 7. Lo que venga | después | Inventada |

Después de mayo de 1890 la partida sigue, pero sin historia nueva.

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

## Mapa

`tools/bilbao-mapa.py` hace `public/datos/bilbao.json` a partir de:

- **Agua:** [Overture Maps](https://overturemaps.org), versión 2026-12-16.0, con datos de OpenStreetMap. Licencia ODbL. Se muestra «© OpenStreetMap contributors».
- **Relieve:** [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) en AWS. La [atribución que piden](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) está en el menú: datos Copernicus con financiación de la Unión Europea (EU-DEM), ETOPO1 (NOAA) y SRTM (USGS).

**Es una aproximación:** todo va a escala 0,3, también la altura. La orilla de 1876 está dibujada a mano: se quitan los rellenos del puerto, el canal de Deusto y los embalses. La ría se ensancha cinco metros. El monte de Triano es el de hoy, ya excavado. Los caseríos y los prados son decorado inventado. Los barrios están en su sitio real, con calles rectas y algunos nombres reales.

## Pruebas

```bash
node --test pruebas/bilbao.test.js
node pruebas/bilbao-robot.mjs 3
```

La primera mira mapa, reglas y partidas enteras. La segunda juega nueve partidas hasta 1890 (tres que cumplen encargos, tres que casi no hacen nada y tres que tocan todo al azar).
