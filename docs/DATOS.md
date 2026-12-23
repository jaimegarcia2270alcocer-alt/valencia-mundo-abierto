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
