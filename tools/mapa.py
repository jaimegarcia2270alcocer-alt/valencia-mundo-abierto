"""Convierte data/raw/valencia/ en el mapa ligero del juego: public/datos/valencia.json.

Uso: python3 tools/descargar.py valencia && python3 tools/mapa.py
Coordenadas en metros enteros (x hacia el este, y hacia el norte) desde el origen de tools/zonas.json.
"""
import json
import math
from pathlib import Path

import shapely
from shapely.geometry import box, shape
from shapely.ops import unary_union

RAIZ = Path(__file__).resolve().parent.parent
CRUDO = RAIZ / "data" / "raw" / "valencia"
Z = json.loads((RAIZ / "tools" / "zonas.json").read_text())["valencia"]
OX, OY = Z["origen"]
KX, KY = 111320 * math.cos(math.radians(OY)), 110950
MARCO = box(*Z["limite"])

# Calles con las que empieza la partida: Patraix y los caminos que salen de él, sobre sus trazados reales y simplificados.
# Tipo: 0 camino, 1 calle.
CASCO = [-2040, -430, 210]
CALLES = [
    ("Carrer del Convent de Jesús", 1, [(-2035, -420), (-2020, -565)]),
    ("Carrer del Marqués d'Elx", 1, [(-2035, -420), (-2165, -440)]),
    ("Carrer de Salabert", 1, [(-2165, -440), (-2300, -375), (-2430, -300)]),
    ("Carrer d'Enguera", 1, [(-2035, -420), (-2075, -280), (-2200, 60)]),
    ("Carrer de Torís", 1, [(-2075, -280), (-2300, -375)]),
    ("Carrer del Beat Nicolau Factor", 1, [(-2165, -440), (-2150, -590), (-2020, -565), (-1790, -600)]),
    ("Carrer de Jesús", 1, [(-2035, -420), (-1800, -430), (-1520, -400), (-1222, -410)]),
    ("Carrer de Calamocha", 1, [(-1800, -430), (-1790, -600)]),
    ("Carrer de l'Humanista Mariner", 1, [(-2150, -590), (-2270, -760)]),
    ("Camí de Tres Forques", 0, [(-2430, -300), (-3000, -345), (-3690, -386)]),
    ("Camí Reial", 0, [(-490, 2890), (-620, 2420), (-560, 2120), (-610, 1700), (-612, 1390), (-770, 800), (-1010, 190), (-1140, -60), (-1222, -410), (-1330, -900), (-1420, -1500), (-1560, -2150), (-1760, -3090)]),
    ("Camí del Grau", 0, [(-1010, 190), (-300, 250), (300, 285), (660, 300), (1000, 180), (2000, -240), (3060, -680)]),
]
# Eje del cauce viejo, para el agua, el jardín o la vía rápida
EJE = [(-3250, 810), (-2500, 1000), (-2000, 1260), (-1600, 1480), (-1290, 1680), (-1000, 1735), (-780, 1690), (-600, 1560), (-330, 1330),
       (0, 1030), (230, 700), (420, 420), (560, 90), (690, -170), (800, -500), (960, -690), (1250, -870), (1600, -1160), (1800, -1290),
       (2050, -1370), (2280, -1370), (2880, -1290), (3100, -1450), (3330, -1760)]


def metros(g):
    return shapely.transform(shapely.force_2d(g), lambda c: (c - (OX, OY)) * (KX, KY))


def leer(tipo):
    for f in json.loads((CRUDO / f"{tipo}.geojson").read_text())["features"]:
        yield metros(shape(f["geometry"])), f["properties"]


def nombre(p):
    return (p.get("names") or {}).get("primary") or ""


def anillos(g, minimo=5000):
    partes = [q for q in getattr(g, "geoms", [g]) if q.geom_type == "Polygon" and q.area > minimo]
    return [[[round(v) for xy in a.coords[:-1] for v in xy] for a in (q.exterior, *(i for i in q.interiors if i.area > 2000))]
            for q in partes]


# Agua
aguas = [(g.buffer(0), p) for g, p in leer("water") if g.geom_type in ("Polygon", "MultiPolygon")]
mar = unary_union([g for g, p in aguas if p["subtype"] in ("ocean", "physical")]).intersection(MARCO)
nuevo = unary_union([g for g, p in aguas if p["subtype"] == "river" and g.area > 5e5]).buffer(30).buffer(-22).intersection(MARCO).simplify(6)
tramos = [g.buffer(0) for g, p in leer("land_use") if nombre(p).startswith("Jardí del Túria")]
final = [g for g, p in aguas if 40000 < g.area < 80000]
cauce = unary_union(tramos + final).buffer(75).buffer(-62).simplify(7).intersection(MARCO)
cauce = max(getattr(cauce, "geoms", [cauce]), key=lambda q: q.area)
cauce = shapely.Polygon(cauce.exterior)

# Monumentos en su sitio y con su orientación real
hitos = {}
BUSCA = {"Mercat Central": "mercado"}
for g, p in leer("building"):
    k = BUSCA.get(nombre(p))
    if k and k not in hitos:
        r = g.minimum_rotated_rectangle
        q = list(r.exterior.coords)
        lados = sorted(((math.dist(q[i], q[i + 1]), math.degrees(math.atan2(q[i + 1][1] - q[i][1], q[i + 1][0] - q[i][0]))) for i in (0, 1)), reverse=True)
        hitos[k] = [round(r.centroid.x), round(r.centroid.y), round(lados[0][0]), round(lados[1][0]), round(lados[0][1], 1)]

# Fábrica e iglesia de Patraix: existieron o existen, pero el sitio y la forma del juego son aproximados
hitos["fabrica"] = [-1905, -665, 92, 44, -7]
hitos["iglesia"] = [-2092, -497, 34, 16, 82]

salida = {
    "limite": Z["limite"], "mar": anillos(mar.simplify(5)), "cauce": anillos(cauce), "nuevo": anillos(nuevo),
    "calles": CALLES, "eje": EJE, "casco": CASCO,
    "hitos": hitos,
}
destino = RAIZ / "public" / "datos" / "valencia.json"
destino.parent.mkdir(parents=True, exist_ok=True)
destino.write_text(json.dumps(salida, ensure_ascii=False, separators=(",", ":")))
print(len(CALLES), "calles", destino.stat().st_size // 1024, "KB", hitos)
