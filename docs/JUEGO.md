# Diseño e historia

## La premisa

Realidad alternativa. Valencia no existe. En 1964 Franco crea la Zona Económica de Valencia y se la entrega al cuñado de un amigo para que se calle. El juego empieza en Patraix, antiguo pueblo con industria.

| Etapa | Cuándo | Qué cambia |
|---|---|---|
| Tecnocracia | 1964 a noviembre de 1975 | Mandas por decreto. Si Madrid pierde la paciencia, te quitan la Zona |
| Transición | Hasta junio de 1977 | Ves una encuesta de escaños. Se acerca el voto |
| Democracia | Desde junio de 1977 | Parlamento de 99 escaños: lo que no apoya nadie más se pacta con influencia. Impuestos hasta el 12 %. Elecciones cada cuatro años |

## Cómo funciona

**Se empieza sin nada:** un camino, la sedera, la iglesia, un pozo y huerta. El agua y la luz van por las calles, no por los caminos; si faltan, no se construye más. La historia avanza al gastar puntos de desarrollo, política y sociedad, y las herramientas se abren con logros de vecinos y de PIB.

**Ciutat Vella.** Desde el principio se ve una muralla en ruinas. Con 2.200 vecinos se puede comprar todo el recinto, si toca con tu terreno. Dentro solo quedan las calles viejas. Cada uno de los ocho lienzos se derriba (barato, deja sitio) o se rehabilita (caro, sube el valor del barrio y da sociedad). Las calles nuevas solo la cruzan por las puertas o por donde se haya derribado.

Se toman ideas de funcionamiento de otros juegos; nunca código, textos, nombres ni arte.

- **Construir** (idea de base: Cities: Skylines). Las zonas dicen uso, densidad y clase de vivienda. La barata se construye rápido y mete a más gente, pero baja la calidad de vida y el valor del barrio; la cara hace lo contrario y paga más.
- **Política** (idea de base: Hearts of Iron IV). La influencia se gana cada mes y se gasta en proyectos, normas, ministros y fiestas. Unos caminos cierran otros.
- **Tráfico.** Cada viaje tiene origen y destino y elige la ruta más rápida. El atasco baja las ventas y el apoyo.
- **Economía** (ideas de base: Victoria 3, Anno, Tropico). Hortalizas, naranja, chufa, arroz, madera y muebles tienen precio propio. El dinero de Madrid baja cada mes hasta desaparecer.
- **Ministros.** Saben más o menos y aconsejan en los sucesos. Quien no sabe suele aconsejar lo peor. Decide siempre el jugador.
- **Mundo.** Las relaciones mueven precios, inversión y coste de las obras. La riqueza propia decide qué autonomía se puede exigir en 1979.
- **Nivel de vida.** Sueldo mediano y real, coste de la vida, alquiler y Gini. Con sueldos cortos y mucho reparto desigual sube el malestar: peticiones, huelgas y disturbios.
- **Orden público.** La delincuencia sale de la desigualdad, el paro y las familias que no llegan. Se responde con policía, órdenes, plan de barrios o, mal, con los «incontrolados»: dan miedo unos meses y dejan papeles que acaban en un juicio.
- **Distritos.** Hasta ocho trozos de ciudad con altura, industria, tráfico, noche, alquiler e impuestos propios.
- **Transporte.** Autobús, carril bici (desde los 80), metro (1988) y tranvía (1994). El tren empieza con mercancías hacia el Grau y después lleva viajeros, como en 1852.
- **Complejidad.** Sencilla, media (por defecto) o completa; se cambia en cualquier momento.
- **Después de 2026.** Todo inventado y marcado así: quedarse, España federal, pactar la salida o irse por las bravas, con la Unión Europea dentro o fuera según el camino.
- **Expectativas. Si la Zona crece menos de lo prometido, baja el apoyo.

## Cómo se unen historia y política

Ciudad → peso de los grupos → votos y precio de las normas → rasgos → cómo golpea cada suceso → recuerdos en los siguientes. Está en `src/simulacion/rumbo.js`.

| Idea | De dónde viene | Cómo está aquí |
|---|---|---|
| Rasgos | Espíritus nacionales de HOI4 | Nacen de decisiones o del estado de la ciudad, dicen por qué y cómo se van |
| Peso | Grupos de interés de Victoria 3 | Empleo en tiendas, talleres y campos |
| Lo que se acerca | Crisis con medidor de otros juegos de Paradox | Fecha real fija; de 0 a 100, lo mal que te pilla. Cambia el golpe entre −40 % y +40 % |
| Pactos | Gobiernos de coalición | Dos normas a cambio de sus votos; diez meses sin cumplir y se rompe |

Son reales los sucesos y sus fechas. Son inventados los rasgos, los pactos, los recuerdos y las cifras. Un suceso nuevo se anuncia añadiéndolo a `VIENEN`; un recuerdo, a `RECUERDOS`.

## El pleno, los grupos y las urgencias

- Cuatro grupos (vecinos, comercio, llauradors, industria) pesan según la ciudad que se construye. Las normas se llevan al pleno o se firman por decreto; lo primero es lento y lo segundo, caro en amigos.
- Las urgencias unen calles y servicios: un parque de bomberos bien puesto en una ciudad atascada no sirve de mucho.

## Real e inventado

- **Real:** río, costa, trazado simplificado de Patraix, cargos de Madrid y los sucesos marcados como «Pasó de verdad».
- **Basado en la historia:** riadas, falta de vivienda, protestas, huelgas, heladas, expropiaciones.
- **La muralla:** se levantó desde 1356 y se empezó a derribar el 20 de febrero de 1865 para dar trabajo a parados; quedan en pie las torres de Serrans y de Quart ([ficha municipal](https://www.valencia.es/documents/20142/629631/1.22bis+MURALLA+BAJOMEDIEVAL_firmado.pdf/135cddf6-8aaf-caef-7046-30f73a724d04), [Torres de Serranos](https://en.wikipedia.org/wiki/Torres_de_Serranos)). El trazado y las calles son aproximados; sus ruinas en el juego son inventadas.
- **Inventado:** la Zona, el protagonista y su familia, ministros, partidos, empresas, precios y todos los efectos. También la banda del puerto: no se ha encontrado fuente de contrabando de tabaco en el puerto de Valencia.
- **Aproximado:** sitio y forma de la sedera y de la iglesia de Patraix; la Albufera está más cerca que en la realidad.

## Fechas comprobadas

| Año | Hecho | Fuente |
|---|---|---|
| 1957 | Riada del Turia (octubre) | es.wikipedia, «Plan Sur» |
| 1961 | Se aprueba por ley el Plan Sur | es.wikipedia |
| 1965 | Empiezan las obras | valenciaplaza.com, «El lado oscuro del Plan Sur» |
| 1968 | Se crea el Instituto Politécnico, origen de la UPV | upv.es |
| 1969 | Inauguración oficial del nuevo cauce (22 de diciembre) | es.wikipedia y valenciablancoynegro |
| 1971 | El Instituto pasa a ser universidad | upv.es |
| hacia 1973 | Obras terminadas; el agua deja de ir por el cauce viejo | es.wikipedia |
| 1974 | Campaña vecinal «El Saler per al poble» | eldiario.es |
| 1976 | El viejo cauce se cede a la ciudad | iagua.es |
| 1978 | El Ayuntamiento acuerda que todo el cauce sea jardín, y no vía rápida | resultado de búsqueda, falta leer la fuente |
| 1979 | Primeras elecciones municipales democráticas | en.wikipedia |
| 1981 | Encargo del jardín a Ricardo Bofill | iagua.es |
| 1988 | Empieza el metro (8 de octubre) | en.wikipedia |
| 1994 | Primer tranvía moderno de España (21 de mayo) | elperiodic.com |
| 1998 | Hemisfèric | en.wikipedia |
| 2000 | Museu de les Ciències | en.wikipedia |
| 2005 | Palau de les Arts (9 de octubre) | en.wikipedia |

**Población real:** 505.066 (1960), 653.690 (1970), 751.734 (1981), 800.180 (2021).

### Añadidas para la nueva historia

| Año | Hecho | Fuente |
|---|---|---|
| Siglo XIX | Patraix, pueblo anexionado a Valencia hacia 1870, con una importante fábrica de seda pionera en usar vapor | valenciaplaza.com, «La Gran València a medio construir: 150 años de la anexión de Patraix»; enciclopedia.cat |
| 1928 | Mercado Central, de Soler March y Guardia Vial | consultado al hacer el modelo |
| 1962 y 1964 | Comisaría del Plan (López Rodó) y I Plan de Desarrollo | ocw.uc3m.es |
| 1966 | Ley de Prensa (18 de marzo) | ocw.uc3m.es |
| 1970 | Acuerdo preferencial con la CEE (29 de junio) | cvce.eu y BOE de septiembre de 1970 |
| 1973 | Muere Carrero Blanco en atentado de ETA (20 de diciembre) | ocw.uc3m.es |
| 1977 | España pide entrar en la CEE (julio; las fuentes dan el 26 o el 28) | en.wikipedia, core.ac.uk |
| 1977 | Se restablece la Generalitat de Cataluña (otoño) | en.wikipedia |
| 1979 | Referéndums de los estatutos vasco y catalán (25 de octubre) | Real Decreto-ley 13/1979 (BOE), enciclopedia.cat |
| 1981 | Tanques en Valencia el 23 de febrero | valenciaplaza.com |

### De 1984 a 2026

| Fecha | Hecho | Fuente |
|---|---|---|
| Principios de los 80 | Primeros carriles bici | [uv.es](https://www.uv.es/~univbici/docus/ConsellValenciaCulturaSobreBici.pdf) |
| 14-12-1988 | Huelga general | [valenciaplaza.com](https://valenciaplaza.com/valenciaplaza/noticia30107) |
| 26-11-2003 | Valencia, sede de la Copa América | [iese.edu](https://www.iese.edu/es/insight/articulos/deporte-estrategia-crecimiento-ciudad/?print=pdf) |
| 2008 | Fórmula 1 en el puerto | [El Temps](https://www.eltemps.cat/documents/el-temps_2009_08_1314_0011_0015.pdf) |
| 21-11-2011 | El Banco de España interviene el Banco de Valencia | [bde.es](https://www.bde.es/wbe/es/noticias-eventos/actualidad-banco-espana/notas-banco-espana/banco-espana-sustituye-administradores-banco-valencia--peticion-su-consejo-administracion.html) |
| 3-3-2017 | Anillo ciclista, 4,7 km | [valenciaplaza.com](https://valenciaplaza.com/el-anillo-ciclista-cumple-un-ano-consolidado-y-en-continuo-crecimiento) |
| 29-10-2024 | DANA | [maldita.es](https://maldita.es/malditateexplica/20241030/dana-comunidad-valenciana-castilla-la-mancha/), [uva.es](https://infotransparente.uva.es/files/2025/01/Dana-gestion-cuestionada.pdf) |
| 1978 y 1981 | Atentados contra Sanchis Guarner y Fuster | [3cat.cat](https://www.3cat.cat/3catinfo/el-pais-valencia-de-finals-dels-70-laboratori-de-lextrema-dreta-anticatalanista/noticia/3104034/), [vilaweb.cat](https://www.vilaweb.cat/noticies/mil-actes-de-violencia-i-tretze-morts-una-tesi-demostra-lestrategia-de-la-dreta-valenciana-per-a-atemorir-lesquerra-durant-la-transicio/) |

El accidente de metro de 2006 se ha dejado fuera a propósito.

**Escritas de memoria, sin fuente leída todavía:** reconversión de Sagunt (1984), entrada en la CEE (1986), crisis de 1992-93, euro (1998-2002), «No a la guerra» (2003), AVE (diciembre de 2010), 15-M (2011), protesta del Lluís Vives (febrero de 2012), cierre de RTVV (29-11-2013), otoño catalán (2017), pandemia (2020), mayo del 68, fin de la convertibilidad del dólar (agosto de 1971), Revolución de los Claveles (25-4-1974), caso Matesa (1969), Constitución (6-12-1978), Pactos de la Moncloa (octubre de 1977), Estatuto valenciano (1982), primer ninot indultado (1934), Feria de Julio (1871), Batalla de Flores (1891), trinquet de Pelayo y Fallas en la Unesco (2016).
