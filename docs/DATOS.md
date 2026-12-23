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
| Letras Barlow Condensed y Alegreya Sans | Google Fonts | SIL Open Font License |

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
