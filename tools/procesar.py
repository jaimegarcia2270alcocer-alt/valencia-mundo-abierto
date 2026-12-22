"""Convierte data/raw/<zona>/ en el archivo ligero que carga el juego (public/datos/<zona>.json).

Uso: pip install shapely numpy && python3 tools/procesar.py artes

Coordenadas: metros desde ORIGEN, x hacia el este, y hacia el norte.
En el archivo van multiplicadas por 10 para guardar enteros.
"""
import json
import math
import re
import statistics
import sys
from collections import Counter
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import LineString, MultiPolygon, Point, box, shape
from shapely.ops import substring, unary_union

RAIZ = Path(__file__).resolve().parent.parent
ZONA = sys.argv[1]
CONFIG = json.loads((RAIZ / "tools" / "zonas.json").read_text())[ZONA]
CRUDO, SALIDA = RAIZ / "data" / "raw" / ZONA, RAIZ / "public" / "datos"

ORIGEN = tuple(CONFIG["origen"])
M_LON = 111320 * math.cos(math.radians(ORIGEN[1]))
M_LAT = 110950
LIMITE = box(*CONFIG["limite"])

HONDO = 5.0      # metros que baja el cauce del Turia respecto a las calles
TALUD = 14.0     # ancho de la pendiente
CELDA = 3.0      # resolución del relieve
ALTO_PLANTA = 3.1
ACERA = 3.2

ANCHO = {"motorway": 10.5, "living_street": 5, "trunk": 10.5, "primary": 10.5, "secondary": 8.5, "tertiary": 7.5,
         "residential": 6.5, "unclassified": 6, "service": 4.2, "unknown": 4.2}
CAMINO = {"footway": 2.4, "pedestrian": 5, "steps": 2.4, "path": 2, "track": 3, "cycleway": 2.4}
MONUMENTOS = {"L'Hemisfèric": "hemisferic", "Museu de les Ciències «Príncep Felip»": "museu",
              "Palau de les Arts Reina Sofia": "palau", "Ágora": "agora",
              "Restaurant Submarí": "submari", "Aiguamolls - Aviari": "aviari",
              "L'Umbracle": "umbracle"}


# Edificios de la UPV que en el mapa llevan nombre en lugar de código (códigos del plano de www.upv.es)
CODIGOS = {"Casa de l'Alumne": "4K", "Piscina UPV": "6F", "ETS d'Enginyeria del Disseny - ETSED": "7B",
           "Escola Tècnica Superior d'Enginyeria Geodèsica, Cartogràfica i Topogràfica": "7I",
           "Trinquet Politècnic El Genovés - 9A": "9A", "a294806f": "8E"}


def codigo(p):
    n = nombre(p)
    return n if re.fullmatch(r"\d[A-Z]", n) else CODIGOS.get(n) or CODIGOS.get(p["id"][:8], "")


def leer(tipo):
    datos = json.loads((CRUDO / f"{tipo}.geojson").read_text())
    for e in datos["features"]:
        g = shapely.transform(shape(e["geometry"]), lambda a: (a - ORIGEN) * [M_LON, M_LAT])
        yield (g if g.is_valid else g.buffer(0)), e["properties"]


def nombre(p):
    return (p.get("names") or {}).get("primary") or ""


def poligonos(g, minimo=1.0):
    return [q for q in getattr(g, "geoms", [g]) if q.geom_type == "Polygon" and q.area > minimo]


def lineas(g, minimo=1.0):
    return [q for q in getattr(g, "geoms", [g]) if q.geom_type == "LineString" and q.length > minimo]


def anillo(r):
    return [round(v * 10) for xy in r.coords[:-1] for v in xy[:2]]


def plano(g, simplificar=0.15, minimo=1.0):
    """Lista de polígonos; cada uno es [exterior, agujero, ...]."""
    return [[anillo(q.exterior)] + [anillo(i) for i in q.interiors]
            for q in poligonos(g.simplify(simplificar), minimo)]


def linea(g):
    return [round(v * 10) for xy in g.simplify(0.1).coords for v in xy[:2]]


def tramos(g, p):
    """Divide una calle según las partes que son puente o túnel."""
    marcas = [(r.get("between") or [0, 1], v) for r in p.get("road_flags") or [] for v in r["values"]
              if v in ("is_bridge", "is_tunnel")]
    marcas += [(r.get("between") or [0, 1], "is_tunnel") for r in p.get("level_rules") or []
               if (r["value"] or 0) < 0]
    cortes = sorted({0.0, 1.0, *(c for b, _ in marcas for c in b)})
    for a, b in zip(cortes, cortes[1:]):
        if b - a < 1e-6:
            continue
        medio = (a + b) / 2
        tipos = {v for r, v in marcas if r[0] <= medio <= r[1]}
        yield substring(g, a, b, normalized=True), "is_bridge" in tipos, "is_tunnel" in tipos


def main():
    usos = [(g, p) for g, p in leer("land_use")]
    aguas = [(g, p) for g, p in leer("water") if poligonos(g) and g.area < 60000]
    infra = list(leer("infrastructure"))
    edificios = [(g, p) for g, p in leer("building") if not p["is_underground"] and g.intersects(LIMITE)]

    # Calles
    calles, tuneles, caminos, rieles = [], [], [], []
    for g, p in leer("segment"):
        if p["subtype"] == "rail" and p["class"] == "tram" and g.intersects(LIMITE):
            rieles.append((g, p))
        if p["subtype"] != "road" or not g.intersects(LIMITE):
            continue
        for tramo, puente, tunel in tramos(g, p):
            if tramo.geom_type != "LineString" or tramo.length < 0.5:
                continue
            if p["class"] in CAMINO:
                if not tunel:
                    caminos.append((tramo, p["class"], puente))
            elif tunel:
                tuneles.append((tramo, p))
            else:
                calles.append((tramo, p, puente))

    puentes = unary_union([g for g, p in infra if p["class"] == "bridge" and poligonos(g)]
                          + [t.buffer(ANCHO[p["class"]] / 2 + 1.5, cap_style="flat") for t, p, b in calles if b])
    puentes = puentes.intersection(LIMITE.buffer(40))
    suelo = [(t, p) for t, p, b in calles if not b]

    # Cauce: jardines del Turia y Ciudad de las Artes, sin invadir las calles
    jardin = [g for g, p in usos if re.search("Jard. del T.ria", nombre(p))]
    asfalto_suelo = unary_union([t.buffer(ANCHO[p["class"]] / 2) for t, p in suelo
                                 if p["class"] not in ("service", "unknown", "unclassified")])
    bajo = [g for g, p in edificios if MONUMENTOS.get(nombre(p)) in ("hemisferic", "museu", "palau")]
    if bajo:  # las láminas de agua y los edificios de la Ciudad de las Artes están a la altura del cauce
        jardin += bajo + [g for g, _ in aguas if g.distance(unary_union(bajo)) < 60 and g.area > 1500]
    cauce = unary_union(jardin).buffer(40).buffer(-34)
    cauce = cauce.union(unary_union([g for g, _ in aguas if g.distance(cauce) < 5]))
    cauce = cauce.difference(asfalto_suelo.buffer(ACERA + 1)).buffer(-2).buffer(2)
    cauce = MultiPolygon([q for q in poligonos(cauce, 8000)])

    # Relieve
    x0, y0, x1, y1 = LIMITE.buffer(60, join_style="mitre").bounds
    nx, ny = int((x1 - x0) / CELDA) + 1, int((y1 - y0) / CELDA) + 1
    xs, ys = np.meshgrid(x0 + np.arange(nx) * CELDA, y0 + np.arange(ny) * CELDA)
    puntos = shapely.points(xs, ys)
    shapely.prepare(cauce)
    dentro = shapely.contains(cauce, puntos)
    t = np.zeros(xs.shape)
    if dentro.any():
        t[dentro] = np.clip(shapely.distance(cauce.boundary, puntos[dentro]) / TALUD, 0, 1)
    alto = t * t * (3 - 2 * t)
    agua_cauce = unary_union([g for g, _ in aguas if cauce.contains(g.representative_point())]).buffer(4)
    shapely.prepare(agua_cauce)
    alto[shapely.contains(agua_cauce, puntos) & dentro] = 1
    monumentales = unary_union([g for g, p in edificios if nombre(p) in MONUMENTOS]).buffer(3)
    shapely.prepare(monumentales)
    alto[shapely.contains(monumentales, puntos) & dentro] = 1

    def altura(x, y):
        i, j = int(round((x - x0) / CELDA)), int(round((y - y0) / CELDA))
        return -HONDO * alto[min(max(j, 0), ny - 1), min(max(i, 0), nx - 1)]

    # Asfalto y aceras
    marco = LIMITE.buffer(45)
    llano = unary_union([t.buffer(ANCHO[p["class"]] / 2) for t, p, b in calles
                         if b or not cauce.contains(t.centroid)]).intersection(marco)
    llano = llano.difference(cauce.buffer(-1).difference(puentes))
    solidos = unary_union([g for g, p in edificios])
    ancho = unary_union([t.buffer(ANCHO[p["class"]] / 2) for t, p, b in calles
                         if p["class"] not in ("service", "unknown")]).buffer(ACERA)
    aceras = ancho.difference(llano).difference(cauce.difference(puentes)).difference(solidos).intersection(marco)
    aceras = aceras.buffer(-0.4).buffer(0.4)

    # Marcas viales: lejos de los cruces
    ejes = shapely.STRtree([t for t, _, _ in calles])
    marcas = []
    for i, (t, p, _) in enumerate(calles):
        if p["class"] in ("service", "unknown"):
            continue
        a = ANCHO[p["class"]]
        otros = unary_union([calles[j][0].buffer(ANCHO[calles[j][1]["class"]] / 2 + 1.5)
                             for j in ejes.query(t) if j != i
                             and not continuacion(t, calles[j][0])])
        for lado in ([-a / 6, a / 6] if a > 9 else [0]):
            for q in lineas(t.offset_curve(lado).difference(otros), 6):
                marcas.append(linea(q))

    # Pasos de peatones
    pasos = []
    for g, p in infra:
        if p["class"] != "crossing" or g.geom_type != "Point" or not LIMITE.contains(g):
            continue
        cerca = [j for j in ejes.query(g.buffer(4)) if calles[j][0].distance(g) < 3
                 and calles[j][1]["class"] not in ("service", "unknown")]
        if not cerca:
            continue
        t, q, _ = calles[min(cerca, key=lambda j: calles[j][0].distance(g))]
        s = t.project(g)
        a, b = t.interpolate(max(0, s - 1)), t.interpolate(min(t.length, s + 1))
        pasos.append([round(g.x * 10), round(g.y * 10),
                      round(math.degrees(math.atan2(b.y - a.y, b.x - a.x))), round(ANCHO[q["class"]] * 10)])

    # Bocas de túnel que quedan cortadas (los túneles aún no están hechos)
    bocas = []
    superficie = [t for t, _, _ in calles]
    for t, p in tuneles:
        for c, d in ((t.coords[0], t.coords[1]), (t.coords[-1], t.coords[-2])):
            toca = [s for s in superficie if min(math.dist(s.coords[0], c), math.dist(s.coords[-1], c)) < 0.5]
            if len(toca) == 1 and LIMITE.contains(Point(c)):
                bocas.append([round(c[0] * 10), round(c[1] * 10),
                              round(math.degrees(math.atan2(d[1] - c[1], d[0] - c[0]))),
                              round(ANCHO[p["class"]] * 10)])

    # Edificios
    partes = {}
    for g, p in leer("building_part"):
        if not p["is_underground"]:
            partes.setdefault(p["building_id"], []).append((g, p))
    conocidos = [(g.centroid, p["num_floors"]) for g, p in edificios if p["num_floors"]]
    conocidos += [(g.centroid, p["num_floors"]) for l in partes.values() for g, p in l if p["num_floors"]]

    def alto_de(g, p):
        """Altura en metros y si es una estimación."""
        if p["height"]:
            return p["height"], False
        if p["num_floors"]:
            return p["num_floors"] * ALTO_PLANTA + 0.8, False
        if g.area < 60 or p.get("class") in ("house", "detached", "barn", "kiosk"):
            return 6.5 if g.area > 40 else 3.4, True
        if p.get("subtype") in ("education", "industrial", "religious", "commercial", "entertainment", "agricultural"):
            return 11.0, True
        vecinos = [n for c, n in conocidos if c.distance(g.centroid) < 160 and n > 2]
        en_huerta = g.centroid.y < -330 + 0.55 * (g.centroid.x - 0) and g.centroid.x < 420
        if en_huerta or len(vecinos) < 3:
            return 6.5, True
        return statistics.median(vecinos) * ALTO_PLANTA + 0.8, True

    # Edificios blancos de la Ciudad de las Artes y el Oceanogràfic
    blancos = [g for g, p in edificios if nombre(p) in MONUMENTOS or re.search("Oceanogr.fic$|Delfinari|.rtic|Mar Roig|Mediterrani|Temperats|Edifici d'Acc", nombre(p))]
    recinto = unary_union(blancos).convex_hull.buffer(15).difference(asfalto_suelo.buffer(8)) if blancos else MultiPolygon()
    casas, estimados = [], 0
    for g, p in edificios:
        clave = MONUMENTOS.get(nombre(p))
        base = altura(g.centroid.x, g.centroid.y)
        if clave:
            casas.append({"m": clave, "p": plano(g), "b": round(base * 10), "h": 200})
            continue
        trozos = []
        if p["has_parts"] and p["id"] in partes:
            cubierto = unary_union([q for q, _ in partes[p["id"]]])
            trozos = [(q, r, *alto_de(q, r)) for q, r in partes[p["id"]]]
            resto = g.difference(cubierto.buffer(0.3)).buffer(-0.5).buffer(0.5)
            if resto.area > 0.12 * g.area:
                trozos.append((resto, p, min(a for *_, a, _ in trozos), True))
        else:
            trozos = [(g, p, *alto_de(g, p))]
        for q, r, h, estimado in trozos:
            estimados += estimado
            techo = p.get("class") == "roof"
            suelo_y = r.get("min_height") or (r.get("min_floor") or 0) * ALTO_PLANTA
            for d in plano(q, 0.2, 4):
                casa = {"p": [d], "b": round(base * 10), "h": round((4.2 if techo else h) * 10)}
                if techo or suelo_y:
                    casa["s"] = round((3.8 if techo else suelo_y) * 10)
                if recinto.contains(q.centroid):
                    casa["t"] = 3
                elif codigo(p):
                    casa["t"] = 4
                    casa["c"] = codigo(p)
                elif p.get("subtype") in ("commercial", "education", "civic", "medical", "entertainment"):
                    casa["t"] = 1
                elif p.get("subtype") in ("industrial", "agricultural"):
                    casa["t"] = 2
                casas.append(casa)

    # Árboles: tipo según dónde están (los datos no siempre dicen la especie)
    calle_cerca = shapely.STRtree([t for t, _, _ in calles])
    bloqueo = unary_union([llano, solidos, unary_union([g for g, _ in aguas])])
    shapely.prepare(bloqueo)
    arboles = []
    for g, p in leer("land"):
        if p["class"] != "tree" or not LIMITE.contains(g) or bloqueo.contains(g):
            continue
        etiquetas = " ".join(v for _, v in p.get("source_tags") or []).lower()
        azar = int(p["id"][:4], 16) % 100
        if re.search("palm|phoenix|washingtonia", etiquetas + nombre(p).lower()):
            tipo = 0
        elif "citrus" in etiquetas:
            tipo = 1
        elif re.search("pin(us|o)", etiquetas):
            tipo = 3
        elif cauce.contains(g):
            tipo = 0 if azar < 22 else 3 if azar < 60 else 2
        elif len(calle_cerca.query(g, predicate="dwithin", distance=11)):
            tipo = 1 if azar < 45 else 0 if azar < 60 else 2
        else:
            tipo = 0 if azar < 20 else 2
        arboles += [round(g.x * 10), round(g.y * 10), tipo]

    # Mobiliario: [x, y, ángulo hacia la calzada] por tipo. Los puntos salen de los datos;
    # las farolas y los coches aparcados son inventados, repartidos por las calles.
    def orientado(g):
        t = calles[ejes.nearest(g)][0]
        c = t.interpolate(t.project(g))
        return [round(g.x * 10), round(g.y * 10), round(math.degrees(math.atan2(c.y - g.y, c.x - g.x)))]

    muebles = {"semaforo": [], "banco": [], "papelera": [], "farola": [], "contenedor": []}
    shapely.prepare(llano)
    de_datos = {"traffic_signals": "semaforo", "bench": "banco", "waste_basket": "papelera", "recycling": "contenedor"}
    for g, p in infra:
        tipo = de_datos.get(p["class"])
        if not tipo or g.geom_type != "Point" or not LIMITE.contains(g) or solidos.contains(g):
            continue
        if llano.contains(g):  # los semáforos suelen estar dibujados sobre la calzada: al borde
            t, q, _ = calles[ejes.nearest(g)]
            s = t.project(g)
            a, b = t.interpolate(max(0, s - 1)), t.interpolate(min(t.length, s + 1))
            d = ANCHO[q["class"]] / 2 + 0.8
            n = math.hypot(b.x - a.x, b.y - a.y) or 1
            g = Point(g.x + (b.y - a.y) / n * d, g.y - (b.x - a.x) / n * d)
            if llano.contains(g) or solidos.contains(g):
                continue
        muebles[tipo].append(orientado(g))

    aparcados = []
    cruces = unary_union([Point(p[0] / 10, p[1] / 10).buffer(6) for p in pasos])
    libre_farola = unary_union([llano, solidos]).buffer(0.3)
    fachadas = solidos.buffer(0.4)
    for forma in (libre_farola, cruces, fachadas):
        shapely.prepare(forma)
    puestas = []
    for i, (t, p, puente) in enumerate(calles):
        clase = p["class"]
        if clase in ("service", "unknown"):
            continue
        medio = ANCHO[clase] / 2
        lado = 1 if i % 2 else -1
        for k in range(int(t.length // 28) + 1):
            s = 8 + k * 28
            if s > t.length:
                break
            lado = -lado if clase not in ("primary", "trunk", "secondary") else lado
            c, r = t.interpolate(s), rumbo_en(t, s)
            g = Point(c.x - math.sin(r) * (medio + 0.9) * lado, c.y + math.cos(r) * (medio + 0.9) * lado)
            if LIMITE.contains(g) and not libre_farola.contains(g) and all(g.distance(o) > 16 for o in puestas):
                puestas.append(g)
                muebles["farola"].append([round(g.x * 10), round(g.y * 10),
                                          round(math.degrees(math.atan2(c.y - g.y, c.x - g.x)))])
        if clase not in ("residential", "unclassified", "tertiary") or puente:
            continue
        otros = unary_union([calles[j][0].buffer(ANCHO[calles[j][1]["class"]] / 2 + 5)
                             for j in ejes.query(t.buffer(12)) if j != i and not continuacion(t, calles[j][0])])
        s = 5.0
        while s < t.length - 5:
            azar = (i * 7919 + int(s * 10) * 104729) % 1000 / 1000
            c, r = t.interpolate(s), rumbo_en(t, s)
            for lado in ((-1, 1) if ANCHO[clase] > 7 else (-1,)):
                g = Point(c.x - math.sin(r) * (medio - 1.15) * lado, c.y + math.cos(r) * (medio - 1.15) * lado)
                if (azar * (3 if lado > 0 else 1)) % 1 < 0.62 and LIMITE.contains(g) \
                        and not otros.contains(g) and not cruces.contains(g) and g.distance(solidos) > 2.6:
                    aparcados.append([round(g.x * 10), round(g.y * 10),
                                      round(math.degrees(r)) + (180 if lado > 0 else 0), int(azar * 97) % 8])
            s += 5.4

    # Rótulos con el código de cada edificio (3A, 5F...) y esculturas con su título
    rotulos, campus = [], unary_union([g for g, p in usos if "Campus de Vera" in nombre(p)])
    for g, p in edificios:
        if codigo(p) and LIMITE.contains(g.centroid):
            trozos = [alto_de(q, r)[0] for q, r in partes.get(p["id"], [])] or [alto_de(g, p)[0]]
            rotulos.append(rotular(codigo(p), g, max(trozos), solidos))
    esculturas = [[round(g.x * 10), round(g.y * 10), nombre(p)] for g, p in infra
                  if p["class"] == "artwork" and g.geom_type == "Point" and LIMITE.contains(g)
                  and not solidos.contains(g) and not llano.contains(g)] if not campus.is_empty else []
    vias = [linea(q) for t, p in rieles if t.crosses(solidos) is False for q in lineas(t.intersection(marco))]

    def pintar(clases):
        return plano(unary_union([g for g, p in usos if p["class"] in clases]).intersection(marco), 0.3)

    agua = []
    for g, p in aguas:
        for d in plano(g.intersection(marco), 0.2, 6):
            c = g.representative_point()
            agua.append({"p": [d], "y": round(altura(c.x, c.y) * 10), "piscina": int(p["class"] == "swimming_pool")})

    nombres = {}
    for t, p, _ in calles:
        if nombre(p):
            nombres.setdefault(nombre(p), []).append(linea(t.simplify(1)))

    deck = [q for q in poligonos(puentes.intersection(cauce.buffer(8)), 60)]
    zona = {
        "nombre": CONFIG["nombre"], "limite": [round(v * 10) for v in LIMITE.bounds],
        "relieve": {"x": x0, "y": y0, "nx": nx, "ny": ny, "celda": CELDA, "hondo": HONDO,
                    "datos": comprimir(np.round(alto * 250).astype(int).ravel().tolist())},
        "monumentos": {MONUMENTOS[nombre(p)]: eje(g) for g, p in edificios if nombre(p) in MONUMENTOS},
        "asfalto": plano(llano), "aceras": plano(aceras, 0.15, 3),
        "puentes": plano(unary_union(deck), 0.2),
        "marcas": marcas, "pasos": pasos, "bocas": bocas,
        "caminos": [[linea(t), round(CAMINO[c] * 10), int(c == "cycleway")] for t, c, _ in caminos
                    if marco.intersects(t)],
        "cesped": pintar(("grass", "garden", "dog_park")), "parque": pintar(("park", "recreation_ground")),
        "campo": pintar(("orchard",)), "tierra": pintar(("brownfield", "playground", "construction", "greenfield")),
        "pista": pintar(("pitch",)), "plaza": pintar(("plaza", "pedestrian")),
        "agua": agua, "campus": plano(campus, 0.5), "rotulos": rotulos, "esculturas": esculturas, "vias": vias,
        "edificios": casas, "muebles": muebles, "aparcados": aparcados, "arboles": arboles, "calles": nombres,
    }
    SALIDA.mkdir(parents=True, exist_ok=True)
    (SALIDA / f"{ZONA}.json").write_text(json.dumps(zona, ensure_ascii=False, separators=(",", ":")))
    print({k: len(v) for k, v in zona.items()}, f"alturas estimadas: {estimados}")
    print("tipos de árbol", Counter(arboles[2::3]), "bocas", len(bocas))
    print(round((SALIDA / f"{ZONA}.json").stat().st_size / 1e6, 2), "MB")


def rotular(codigo, g, alto, solidos):
    """Busca las dos fachadas más largas y libres: [código, alto, [x, y, ángulo hacia fuera], ...]"""
    caras = []
    for q in poligonos(g.simplify(1.5)):
        c = list(shapely.geometry.polygon.orient(q).exterior.coords)
        for a, b in zip(c, c[1:]):
            l = math.dist(a, b)
            if l < 6:
                continue
            m, n = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), ((b[1] - a[1]) / l, -(b[0] - a[0]) / l)
            if not solidos.intersects(LineString([(m[0] + n[0] * 0.8, m[1] + n[1] * 0.8), (m[0] + n[0] * 9, m[1] + n[1] * 9)])):
                caras.append((l, [round(m[0] * 10), round(m[1] * 10), round(math.degrees(math.atan2(n[1], n[0])))]))
    caras.sort(key=lambda c: -c[0])
    elegidas = caras[:1]
    for c in caras[1:]:
        if abs(math.remainder(math.radians(c[1][2] - elegidas[0][1][2]), math.tau)) > 1.2:
            elegidas.append(c)
            break
    return [codigo, round(alto * 10), *[c[1] for c in elegidas]]


def rumbo_en(t, s):
    a, b = t.interpolate(max(0, s - 0.5)), t.interpolate(min(t.length, s + 0.5))
    return math.atan2(b.y - a.y, b.x - a.x)


def comprimir(valores):
    """Repeticiones seguidas: [valor, veces, valor, veces, ...]."""
    salida = []
    for v in valores:
        if salida and salida[-2] == v:
            salida[-1] += 1
        else:
            salida += [v, 1]
    return salida


def eje(g):
    """Centro, largo, ancho y ángulo (grados) del eje principal de un edificio."""
    x0, y0, x1, y1 = g.bounds
    xs, ys = np.meshgrid(np.arange(x0, x1, 1.0), np.arange(y0, y1, 1.0))
    dentro = shapely.contains_xy(g, xs, ys)
    p = np.stack([xs[dentro], ys[dentro]], 1)
    centro = p.mean(0)
    _, v = np.linalg.eigh(np.cov((p - centro).T))
    u = v[:, 1] * (1 if v[0, 1] >= 0 else -1)
    a, b = (p - centro) @ u, (p - centro) @ [-u[1], u[0]]
    centro = centro + u * (a.max() + a.min()) / 2 + np.array([-u[1], u[0]]) * (b.max() + b.min()) / 2
    return [round(float(n), 1) for n in (*centro, np.ptp(a), np.ptp(b), math.degrees(math.atan2(u[1], u[0])))]


def continuacion(a, b):
    """¿b sigue a a en línea recta (misma calle partida en dos)?"""
    for ca, da in ((a.coords[0], a.coords[1]), (a.coords[-1], a.coords[-2])):
        for cb, db in ((b.coords[0], b.coords[1]), (b.coords[-1], b.coords[-2])):
            if math.dist(ca, cb) < 0.5:
                u = math.atan2(ca[1] - da[1], ca[0] - da[0])
                v = math.atan2(db[1] - cb[1], db[0] - cb[0])
                return abs(math.remainder(u - v, math.tau)) < 0.5
    return False


if __name__ == "__main__":
    main()
