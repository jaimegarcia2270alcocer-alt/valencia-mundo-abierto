"""Descarga los datos de una zona desde Overture Maps a data/raw/ (no se suben a git).

Uso: pip install pyarrow shapely && python3 tools/descargar.py valencia [tipos]
Las zonas están en tools/zonas.json (caja: oeste, sur, este, norte; "agua" es la caja, más grande, del agua).
"""
import json
import os
import ssl
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pyarrow.dataset as ds
import pyarrow.fs as fs
import shapely

VERSION = "2026-12-16.0"
TIPOS = {
    "building": "buildings",
    "building_part": "buildings",
    "segment": "transportation",
    "land": "base",
    "land_use": "base",
    "water": "base",
    "infrastructure": "base",
}
RAIZ = Path(__file__).resolve().parent.parent


def almacen():
    opciones = {"anonymous": True, "region": "us-west-2"}
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    if proxy:
        opciones["proxy_options"] = proxy
    ca = os.environ.get("SSL_CERT_FILE") or ssl.get_default_verify_paths().cafile
    if ca:
        opciones["tls_ca_file_path"] = ca
    return fs.S3FileSystem(**opciones)


def descargar(s3, tipo, tema, caja_zona, salida):
    ruta = f"overturemaps-us-west-2/release/{VERSION}/theme={tema}/type={tipo}/"
    oeste, sur, este, norte = caja_zona
    caja = lambda lado: ds.field("bbox", lado)
    filtro = (
        (caja("xmin") < este) & (caja("xmax") > oeste)
        & (caja("ymin") < norte) & (caja("ymax") > sur)
    )
    tabla = ds.dataset(ruta, filesystem=s3, format="parquet").to_table(filter=filtro)
    elementos = []
    for fila in tabla.to_pylist():
        geometria = shapely.from_wkb(fila.pop("geometry"))
        fila.pop("bbox")
        elementos.append({
            "type": "Feature",
            "geometry": shapely.geometry.mapping(geometria),
            "properties": fila,
        })
    elementos.sort(key=lambda e: e["properties"]["id"])
    (salida / f"{tipo}.geojson").write_text(json.dumps(
        {"type": "FeatureCollection", "features": elementos}, ensure_ascii=False, default=str))
    print(f"{tipo}: {len(elementos)}", flush=True)


if __name__ == "__main__":
    zona = sys.argv[1]
    Z = json.loads((RAIZ / "tools" / "zonas.json").read_text())[zona]
    salida = RAIZ / "data" / "raw" / zona
    salida.mkdir(parents=True, exist_ok=True)
    s3 = almacen()
    with ThreadPoolExecutor(4) as grupo:
        list(grupo.map(lambda t: descargar(s3, t, TIPOS[t], Z.get("agua", Z["caja"]) if t == "water" else Z["caja"], salida), sys.argv[2:] or TIPOS))
