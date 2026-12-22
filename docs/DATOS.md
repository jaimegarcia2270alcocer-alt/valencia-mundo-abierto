# Fuentes de datos

Nada descargado todavía. «Por comprobar» significa que nadie lo ha verificado aún.

| Elemento | Fuente | Licencia | Notas |
|---|---|---|---|
| Calles, vías, parques, paradas | [OpenStreetMap](https://www.openstreetmap.org/copyright) | ODbL, exige atribución | Leer las condiciones para bases de datos derivadas |
| Edificios y plantas | Catastro INSPIRE ([guía de la UV](https://www.uv.es/pegivir/DEE/P01_crecimiento_urbano.html)) | Por comprobar | No siempre hay altura real; el visor 3D del Catastro usa 3 m por planta |
| Relieve y alturas | [PNOA LiDAR, 3.ª cobertura](https://centrodedescargas.cnig.es/CentroDescargas/lidar-tercera-cobertura) | Por comprobar | [5 puntos/m² según la especificación](https://pnoa.ign.es/resources/archivos/EspTec/230105-LID3-SPC-LID-0036-IGN_Ed_1.1_EETT.pdf); cobertura en Valencia por comprobar |
| Monumentos | Modelado propio | Propia | Los datos no captan bien formas como las de la Ciudad de las Artes |

## Acceso desde Claude Code en la nube

El entorno donde se planificó bloqueaba `overpass-api.de`, `download.geofabrik.de` y `tile.openstreetmap.org`. Catastro y CNIG no se probaron. Hay que permitir los dominios que se usen en los ajustes de red de cada entorno.
