"""Hace src/interfaz/europa.js: el mapa del comercio, con las costas de Natural Earth 1:110m (dominio público).

Uso: python3 tools/europa.py ne_110m_admin_0_countries.geojson
"""
import json, math, sys
from pathlib import Path
from shapely.geometry import box, shape

W, H, (O, S, E, N) = 640, 430, (-14, 31, 19, 57)
merc = lambda la: math.log(math.tan(math.pi / 4 + math.radians(la) / 2))
X = lambda lo: (lo - O) / (E - O) * W
Y = lambda la: (merc(N) - merc(la)) / (merc(N) - merc(S)) * H
QUIEN = {"Spain": "espana", "France": "francia", "Germany": "alemania", "United Kingdom": "reino", "Italy": "medit", "Algeria": "medit", "Tunisia": "medit", "Morocco": "medit"}
grupos = {}
for f in json.loads(Path(sys.argv[1]).read_text())["features"]:
    g = shape(f["geometry"]).buffer(0).intersection(box(O - 1, S - 1, E + 1, N + 1))
    if g.is_empty:
        continue
    d = "".join("M" + "L".join(f"{X(a):.0f} {Y(b):.0f}" for a, b in p.exterior.coords[:-1]) + "z" for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon" and p.area > 0.05)
    grupos.setdefault(QUIEN.get(f["properties"]["NAME"], "otros"), []).append(d)
sitio = {k: [round(X(lo)), round(Y(la))] for k, (lo, la) in {"zona": (-0.37, 39.47), "espana": (-3.7, 40.4), "francia": (2.6, 47.2), "alemania": (10, 51), "reino": (-1.2, 52.3), "medit": (9.2, 37), "eeuu": (-13, 44.5)}.items()}
Path(__file__).resolve().parent.parent.joinpath("src/interfaz/europa.js").write_text("// Generado con tools/europa.py a partir de Natural Earth (dominio público).\nexport const EUROPA = " + json.dumps({"w": W, "h": H, "sitio": sitio, "paises": {k: "".join(v) for k, v in grupos.items()}}) + ";\n")
