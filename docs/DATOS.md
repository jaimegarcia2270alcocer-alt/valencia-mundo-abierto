# Fuentes y licencias

| Elemento | Fuente | Licencia |
|---|---|---|
| Calles, río, costa y edificios de referencia | [OpenStreetMap](https://www.openstreetmap.org/copyright), a través de [Overture Maps](https://overturemaps.org) 2026-12-16.0 | ODbL 1.0: el juego muestra «© OpenStreetMap contributors» |
| Árboles, naves y fábricas | [Kenney](https://www.kenney.nl): Nature Kit 2.1 y City Kit Industrial | CC0. Detalle en `src/modelos/LICENCIAS.md` |
| Mercado Central | Modelado propio en Blender (`tools/mercado.py`) | Propia |
| Resto de edificios, coches, texturas, iconos y miniaturas | Hechos por código en `src/vista/` y `tools/miniaturas.cjs` (alguna nave y árbol de las miniaturas son de Kenney, CC0) | Propia |
| Letra Alegreya Sans | Google Fonts | SIL Open Font License |

`public/datos/valencia.json` deriva de OpenStreetMap, así que se comparte bajo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

Las fuentes de las fechas históricas están en [JUEGO.md](JUEGO.md).

Cifras de partida: salario mínimo de 60 pts al día en 1963-66 ([BBVA](https://www.bbva.es/finanzas-vistazo/ef/finanzas-personales/cual-es-el-salario-minimo-en-espana-y-como-ha-evolucionado.html)) y PIB por persona de España en 1964, unas 41.700 pts ([FRED](https://fred.stlouisfed.org/data/PCAGDPESA646NWDB), a 60 pts por dólar: aproximación).

## Regenerar el mapa

```bash
pip install pyarrow shapely numpy
python3 tools/descargar.py valencia
python3 tools/mapa.py
```

`tools/mapa.py` guarda a mano el trazado simplificado de las calles de Patraix y sus caminos. En la nube hace falta acceso a `overturemaps-us-west-2.s3.amazonaws.com`.
