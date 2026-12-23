"""Convierte los datos de Overture (OpenStreetMap) de Berlín en el plano encogido del juego.

Uso: python3 tools/descargar.py berlin water division_area segment land_use   (o cualquier recorte con esas capas)
     python3 tools/berlin-mapa.py CARPETA_CRUDA salida.json
     node tools/berlin-ciudad.mjs salida.json       (traza las calles, reparte los solares y guarda public/datos/berlin.json)

El plano va a escala K: las distancias se encogen y los edificios no, así que cada casa del juego hace de diez de verdad.
Origen: la Puerta de Brandeburgo. x hacia el este, y hacia el norte.
"""
import json
import math
import sys
from collections import Counter, defaultdict
from pathlib import Path

import shapely
from shapely.geometry import LineString, Point, Polygon, box, shape
from shapely.ops import linemerge, polygonize, unary_union

CRUDO, SALIDA = Path(sys.argv[1]), Path(sys.argv[2])
OX, OY, K = 13.3777, 52.5163, 0.32
KX, KY = 111320 * math.cos(math.radians(OY)) * K, 111250 * K
LIMITE = [-1560, -1420, 1990, 1330]
MARCO = box(*LIMITE)
ESTE = ["Mitte", "Prenzlauer Berg", "Pankow", "Weißensee", "Friedrichshain", "Fennpfuhl", "Lichtenberg", "Rummelsburg", "Alt-Treptow", "Plänterwald", "Alt-Hohenschönhausen", "Heinersdorf"]
JUNTOS = {"Hansaviertel": "Tiergarten", "Halensee": "Charlottenburg", "Westend": "Charlottenburg", "Charlottenburg-Nord": "Charlottenburg", "Friedenau": "Schöneberg", "Schmargendorf": "Wilmersdorf", "Reinickendorf": "Wedding", "Gesundbrunnen": "Wedding",
          "Fennpfuhl": "Friedrichshain", "Rummelsburg": "Friedrichshain", "Lichtenberg": "Friedrichshain", "Alt-Hohenschönhausen": "Weißensee", "Heinersdorf": "Pankow", "Plänterwald": "Alt-Treptow", "Britz": "Neukölln", "Steglitz": "Schöneberg", "Tegel": "Wedding", "Siemensstadt": "Charlottenburg", "Grunewald": "Wilmersdorf", "Dahlem": "Wilmersdorf"}


def plano(g):
    return shapely.transform(shapely.force_2d(g), lambda c: (c - (OX, OY)) * (KX, KY))


def leer(tipo):
    for f in json.loads((CRUDO / f"{tipo}.geojson").read_text())["features"]:
        yield plano(shape(f["geometry"])), f["properties"]


def nombre(p):
    return (p.get("names") or {}).get("primary") or ""


def partes(g, tipo="Polygon", minimo=0):
    return [q for q in getattr(g, "geoms", [g]) if q.geom_type == tipo and (q.area if tipo == "Polygon" else q.length) > minimo]


# ---- barrios y frontera entre sectores: los límites de los barrios de hoy siguen los de los distritos de 1920 ----
barrios = defaultdict(list)
for g, p in leer("division_area"):
    if (p["subtype"] == "macrohood" or nombre(p) == "Tempelhof") and g.intersects(MARCO.buffer(300)):
        barrios[JUNTOS.get(nombre(p), nombre(p))].append(g.buffer(0))
barrios = {k: unary_union(v).buffer(1).buffer(-1) for k, v in barrios.items()}
este = unary_union([g for k, g in barrios.items() if k in ESTE]).buffer(6).buffer(-6)
oeste = unary_union([g for k, g in barrios.items() if k not in ESTE]).buffer(6).buffer(-6)
frontera = este.buffer(4).boundary.intersection(oeste.buffer(4)).intersection(MARCO)
linea = max(partes(linemerge(frontera) if frontera.geom_type != "LineString" else frontera, "LineString"), key=lambda q: q.length).simplify(9)
print("frontera", round(linea.length), "m,", len(linea.coords), "puntos")

# ---- agua: el Spree y los canales se ensanchan un poco para que se vean a esta escala ----
rio, canal, lagos = [], [], []
for g, p in leer("water"):
    if g.geom_type not in ("Polygon", "MultiPolygon") or not g.intersects(MARCO):
        continue
    (rio if p["subtype"] == "river" else canal if p["subtype"] == "canal" or "hafen" in nombre(p) else lagos).append(g.buffer(0))
r = unary_union(rio).buffer(9).buffer(-1.5)
c = unary_union(canal).buffer(6).buffer(-1.5)
agua = unary_union([r, c]).simplify(3).intersection(MARCO)
agua = unary_union([q for q in partes(agua, minimo=2500)]).buffer(0)
print("agua", len(partes(agua)), round(agua.area))

# ---- parques ----
QUIERO = ["Großer Tiergarten", "Zoo Berlin", "Volkspark Friedrichshain", "Volkspark Hasenheide", "Tempelhofer Feld", "Schlosspark Charlottenburg", "Viktoriapark", "Treptower Park", "Volkspark Humboldthain", "Volkspark Wilmersdorf", "Görlitzer Park", "Volkspark am Weinberg", "Mauerpark", "Ernst-Thälmann-Park", "Fritz-Schloß-Park", "Park am Weißen See", "Volkspark Anton Saefkow", "Schillerpark", "Volkspark Rehberge"]
verde = defaultdict(list)
for g, p in leer("land_use"):
    n = nombre(p)
    if g.geom_type in ("Polygon", "MultiPolygon") and g.intersects(MARCO) and (n in QUIERO or "Tiergarten" == n or "Tempelhofer Feld" in n):
        verde[n].append(g.buffer(0))
parques = []
for n, l in verde.items():
    g = unary_union(l).buffer(8).buffer(-8).simplify(5).intersection(MARCO)
    for q in partes(g, minimo=3500):
        parques.append([n, q])
print("parques", [(n, round(q.area)) for n, q in parques])

# ---- calles principales: se juntan los carriles y los cruces a menos de R metros ----
R = 30
votos, uso, red = defaultdict(Counter), {}, defaultdict(set)
centros = []


def grupo(x, y):
    mejor, d = None, R
    for i, (a, b, n) in enumerate(centros):
        e = math.hypot(a - x, b - y)
        if e < d:
            mejor, d = i, e
    if mejor is None:
        centros.append([x, y, 1]); return len(centros) - 1
    return mejor


RANGO = {"primary": 2, "trunk": 2, "secondary": 1}
lineas = []
for g, p in leer("segment"):
    if p.get("class") in RANGO and g.geom_type == "LineString" and g.intersects(MARCO) and nombre(p) and not any(w in nombre(p) for w in ("Tunnel", "tunnel", "Autobahn")):
        lineas.append((RANGO[p["class"]], g, nombre(p)))
lineas.sort(key=lambda q: (-q[0], -q[1].length))
aristas = {}
for rango, g, n in lineas:
    m = max(1, round(g.length / 14)); antes = None
    for i in range(m + 1):
        q = g.interpolate(i / m, normalized=True)
        if not MARCO.buffer(-14).contains(q):
            antes = None; continue
        k = grupo(q.x, q.y)
        if antes is not None and antes != k:
            e = (min(antes, k), max(antes, k)); aristas.setdefault(e, [0, Counter()]); aristas[e][0] = max(aristas[e][0], rango); aristas[e][1][n] += 1
        antes = k
# se quitan los triángulos: si a-b-c ya está unido y a-c va casi por encima, sobra a-c
vec = defaultdict(set)
for a, b in aristas:
    vec[a].add(b); vec[b].add(a)
for e in sorted(aristas, key=lambda e: -math.dist(centros[e[0]][:2], centros[e[1]][:2])):
    a, b = e
    if any(math.dist(centros[a][:2], centros[c][:2]) + math.dist(centros[c][:2], centros[b][:2]) < 1.35 * math.dist(centros[a][:2], centros[b][:2]) for c in vec[a] & vec[b]):
        del aristas[e]; vec[a].discard(b); vec[b].discard(a)
# cadenas entre cruces, simplificadas
hechas, cadenas = set(), []
nodo = lambda i: len(vec[i]) != 2
for a in list(vec):
    if not nodo(a):
        continue
    for b in list(vec[a]):
        if (a, b) in hechas:
            continue
        cad = [a, b]; hechas.add((a, b)); hechas.add((b, a))
        while not nodo(cad[-1]):
            s = next(iter(vec[cad[-1]] - {cad[-2]}), None)
            if s is None or (cad[-1], s) in hechas:
                break
            hechas.add((cad[-1], s)); hechas.add((s, cad[-1])); cad.append(s)
        es = [aristas[(min(p, q), max(p, q))] for p, q in zip(cad, cad[1:])]
        nom = Counter(); [nom.update(x[1]) for x in es]
        L = LineString([centros[i][:2] for i in cad]).simplify(12)
        if L.length < 45 and (len(vec[a]) == 1 or len(vec[cad[-1]]) == 1):
            continue
        cadenas.append({"n": nom.most_common(1)[0][0], "t": round(sum(x[0] for x in es) / len(es) + 0.2), "p": [[round(x), round(y)] for x, y in L.coords]})
print("calles principales", len(cadenas), round(sum(LineString(c["p"]).length for c in cadenas)), "m")

# el eje de los Tilos: en los datos de hoy rodea la Puerta porque la plaza es peatonal
cadenas = [c for c in cadenas if not (c["n"] == "Unter den Linden" and min(q[0] for q in c["p"]) < 180) and not (c["n"] == "Straße des 17. Juni" and max(q[0] for q in c["p"]) > -400)]
cadenas = [{"n": "Straße des 17. Juni", "t": 2, "p": [[-598, -72], [-14, -2]]}, {"n": "Unter den Linden", "t": 2, "p": [[-14, -2], [120, 6], [241, 30]]}] + cadenas
for c in cadenas:
    if c["n"] == "Ebertstraße":
        c["p"] = [[-14, -2] if q == [-11, -16] else q for q in c["p"]]
anillos = lambda g: [[[round(v) for xy in a.coords[:-1] for v in xy] for a in (q.exterior, *q.interiors)] for q in partes(g, minimo=200)]
P = lambda lon, lat: [round((lon - OX) * KX), round((lat - OY) * KY)]
SITIOS = {  # longitud y latitud reales; el tamaño y el giro de cada monumento se deciden en tools/berlin-ciudad.mjs
    "puerta": (13.3777, 52.5163), "reichstag": (13.3762, 52.5186), "victoria": (13.3501, 52.5145), "memorial": (13.3350, 52.5050), "schloss": (13.2957, 52.5209), "tempelhof": (13.3895, 52.4828), "schoneberg": (13.3444, 52.4852),
    "catedral": (13.4011, 52.5192), "palacio": (13.4021, 52.5175), "torre": (13.4094, 52.5208), "ayuntamiento": (13.4084, 52.5186), "alex": (13.4132, 52.5219), "estacion": (13.4345, 52.5103), "frankfurter": (13.4541, 52.5158), "opera": (13.3947, 52.5167), "charlie": (13.3904, 52.5075), "potsdamer": (13.3766, 52.5094), "bornholmer": (13.3981, 52.5547), "kadewe": (13.3415, 52.5016), "philharmonie": (13.3699, 52.5101), "treptow": (13.4710, 52.4870), "bernauer": (13.3900, 52.5350), "zoo": (13.3325, 52.5072), "anhalter": (13.3820, 52.5035)}
SALIDA.write_text(json.dumps({
    "limite": LIMITE, "escala": K, "agua": anillos(agua), "parques": [[n, anillos(q)] for n, q in parques],
    "frontera": [[round(x), round(y)] for x, y in linea.coords], "este": anillos(este.intersection(MARCO.buffer(60)).simplify(4)),
    "barrios": [[k, 1 if k in ESTE else 0, anillos(g.intersection(MARCO).simplify(5))] for k, g in sorted(barrios.items()) if g.intersection(MARCO).area > 30000],
    "calles": cadenas, "sitios": {k: P(*v) for k, v in SITIOS.items()}}, ensure_ascii=False))
