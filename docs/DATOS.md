# Fuentes de datos

Todo el mapa sale de [Overture Maps](https://overturemaps.org), versión 2026-12-16.0, que reúne estas fuentes:

| Elemento | Fuente | Licencia |
|---|---|---|
| Calles, edificios, árboles, agua, parques, mobiliario | [OpenStreetMap](https://www.openstreetmap.org/copyright) | ODbL 1.0: hay que mostrar «© OpenStreetMap contributors» |
| Parte de los edificios (96 de 987) | Instituto Geográfico Nacional (España) | CC BY 4.0: hay que citarlo |
| Algún tramo de calle | TomTom, dentro de Overture | ODbL 1.0 |
| Coches, farolas, semáforos, bancos, personaje | [Kenney](https://www.kenney.nl) | CC0. Detalle en `public/modelos/LICENCIAS.md` |
| Monumentos | Modelado propio | Propia |

`public/datos/*.json` deriva de OpenStreetMap, así que se comparte bajo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

## Qué es real y qué no

- **Real:** planta de los edificios, trazado y nombre de las calles, posición de árboles, pasos de peatones, semáforos y bancos.
- **Estimado:** la altura de unos 630 edificios o partes de edificio que no la tienen en los datos (se usa la de sus vecinos) y la especie de casi todos los árboles.
- **Inventado:** fachadas, farolas, coches aparcados, ancho de las calles y profundidad del cauce.

Para mejorar las alturas se podría usar el [PNOA LiDAR](https://centrodedescargas.cnig.es/CentroDescargas/lidar-tercera-cobertura) o el Catastro; su licencia está por comprobar.

## Regenerar los datos

```bash
pip install pyarrow shapely numpy
python3 tools/descargar.py artes
python3 tools/procesar.py artes
```

Las zonas se definen en `tools/zonas.json`. En la nube hace falta acceso a `overturemaps-us-west-2.s3.amazonaws.com`.
