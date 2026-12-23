"""Convierte data/raw/valencia/ en el mapa ligero del juego: public/datos/valencia.json.

Uso: python3 tools/descargar.py valencia && python3 tools/descargar.py metropoli water land land_use && python3 tools/mapa.py
Coordenadas en metros enteros (x hacia el este, y hacia el norte) desde el origen de tools/zonas.json.
"""
import json
import math
from pathlib import Path

import shapely
from shapely.geometry import box, shape
from shapely.ops import linemerge, unary_union

RAIZ = Path(__file__).resolve().parent.parent
CRUDO = RAIZ / "data" / "raw" / "valencia"
Z = json.loads((RAIZ / "tools" / "zonas.json").read_text())["valencia"]
OX, OY = Z["origen"]
KX, KY = 111320 * math.cos(math.radians(OY)), 110950
MARCO = box(*Z["nucleo"]) # la ciudad: lo de siempre, con todo su detalle
ENTERO = box(*Z["limite"]) # el término municipal y sus vecinos, hasta la Albufera

# Con lo que empieza la partida: una plaza y los caminos que salen de ella, sobre trazados reales y simplificados.
# Tipo: 0 camino, 1 calle.
CASCO = [-2040, -430, 210]
# Más allá de la ciudad: el Camí Reial sigue, y otro camino baja junto al mar hasta la Devesa. Trazados aproximados.
LEJOS = [
    ("Camí Reial", 0, [(-2290, -5190), (-2560, -6300), (-2930, -7750), (-3300, -9500), (-3700, -11500), (-4150, -13500), (-4500, -15800), (-4800, -18990)]),
    ("Camí Reial", 0, [(-250, 4590), (-60, 5400), (260, 6600), (520, 7600), (760, 8590)]),
    ("Camí de Pinedo", 0, [(-2290, -5190), (-1300, -5420), (-200, -5560), (900, -5420), (1900, -5250), (2560, -5330)]),
    ("Camí del Saler", 0, [(2560, -5330), (2700, -6400), (2790, -7500), (3090, -8700), (3170, -9330), (3400, -10300), (3760, -11600), (4180, -12780), (4640, -13700), (5010, -14700), (5330, -15650), (5760, -16700), (6020, -17230), (5960, -17570)]),
    ("Camí del Palmar", 0, [(5010, -14700), (4930, -15450), (5060, -16000), (5260, -16700), (5180, -17250), (4800, -17300), (4460, -17190)]),
]
# Pueblos que existen cuando empieza la partida: nombre, x, y, casas, radio. El Palmar, El Saler, Pinedo y el Perellonet son de la Valencia real.
PUEBLOS = [("El Palmar", 4320, -17190, 70, 190), ("El Saler", 3010, -9200, 80, 190), ("Pinedo", 2430, -5080, 70, 170), ("El Perellonet", 6060, -17640, 36, 130), ("Castellar", 380, -5330, 80, 180), ("Forn d'Alcedo", -780, -5240, 40, 130),
           ("Alfafar", -1950, -5700, 120, 230), ("Catarroja", -3080, -7060, 130, 250), ("Albal", -3420, -8250, 80, 200), ("Silla", -3860, -11400, 120, 240), ("Sollana", -4300, -18200, 50, 170),
           ("Alboraia", 1500, 5050, 90, 200), ("Tavernes Blanques", -420, 5150, 60, 150), ("Carpesa", -880, 5650, 40, 130), ("Borbotó", -1950, 5480, 34, 120), ("Benifaraig", -1520, 7000, 34, 120), ("Massarrojos", -3040, 8060, 50, 150), ("Meliana", 480, 7000, 80, 190)]
CALLES = [
    ("Plaça de Patraix", 1, [(-2035, -420), (-2165, -440)]),
    ("Camí de la Sedera", 0, [(-2035, -420), (-2020, -565)]),
    ("Camí de Patraix", 0, [(-2035, -420), (-1800, -430), (-1520, -400), (-1222, -410)]),
    ("Camí de Tres Forques", 0, [(-2165, -440), (-2300, -375), (-2430, -300), (-3000, -345), (-3690, -386), (-4700, -520), (-5600, -470), (-6490, -640)]),
    ("Camí Reial", 0, [(-250, 4590), (-330, 3650), (-490, 2890), (-620, 2420), (-560, 2120), (-625, 1700), (-700, 1414)]),
    ("Camí Reial", 0, [(-945, 172), (-1010, 95), (-1140, -60), (-1222, -410), (-1330, -900), (-1420, -1500), (-1560, -2150), (-1760, -3090), (-2060, -4100), (-2290, -5190)]),
    ("Camí del Grau", 0, [(-1010, 95), (-560, 40), (-160, 230), (300, 285), (660, 300), (1000, 180), (2000, -240), (3060, -680)]),
]
# La muralla de 1356 (real; aquí está en ruinas). Trazado aproximado por las rondas que la sustituyeron.
# Cada lienzo va de puerta a puerta, y la última puerta enlaza con la primera.
PUERTAS = {"Quart": (-1373, 1047), "Portal Nou": (-1150, 1612), "Serrans": (-700, 1414), "Trinitat": (-430, 1290), "Real": (-128, 1000),
           "la Mar": (-45, 620), "Russafa": (-560, 125), "Sant Vicent": (-945, 172)}
LIENZOS = [("la Corona", "Quart", [(-1366, 1200), (-1350, 1308), (-1262, 1540)], "Portal Nou"), ("Blanqueries", "Portal Nou", [(-1060, 1590), (-900, 1500)], "Serrans"),
           ("la Trinitat", "Serrans", [(-560, 1355)], "Trinitat"), ("el Temple", "Trinitat", [(-280, 1165)], "Real"), ("la Ciutadella", "Real", [(0, 815), (45, 730), (10, 650)], "la Mar"),
           ("Colom", "la Mar", [(-180, 470), (-300, 340)], "Russafa"), ("Xàtiva", "Russafa", [(-700, 110), (-850, 140)], "Sant Vicent"),
           ("Guillem de Castro", "Sant Vicent", [(-1060, 215), (-1325, 455), (-1368, 780)], "Quart")]
# Calles viejas: primero los ejes de puerta a puerta y luego las que se sacan del mapa real por su nombre
EJES = [("Carrer de Serrans", [(-700, 1414), (-690, 1250), (-655, 1125)]), ("Carrer de Sant Vicent", [(-655, 1125), (-690, 900), (-780, 640), (-880, 380), (-945, 172)]),
        ("Carrer de Quart", [(-1373, 1047), (-1150, 1010), (-985, 1000)]), ("Carrer dels Cavallers", [(-985, 1000), (-820, 1075), (-655, 1125)]),
        ("Carrer de la Mar", [(-45, 620), (-250, 740), (-450, 890), (-690, 900)]), ("Carrer del Palau", [(-128, 1000), (-300, 1010), (-450, 1060), (-655, 1125)]),
        ("Carrer de la Corona", [(-1150, 1612), (-1130, 1400), (-1010, 1200), (-985, 1000)]), ("Carrer de les Barques", [(-560, 125), (-560, 330), (-600, 560), (-780, 640)]), ("Carrer de la Trinitat", [(-430, 1290), (-470, 1170), (-450, 1060)])]
VIEJAS = ["Carrer de Baix", "Carrer de Dalt", "Carrer dels Roters", "Carrer del Salvador", "Carrer de l'Hospital", "Carrer de Murillo", "Carrer dels Carnissers", "Carrer de Guillem Sorolla", "Carrer de Lope de Rueda",
          "Carrer de Na Jordana", "Carrer de Sant Tomàs", "Carrer del Governador Vell", "Carrer de les Avellanes", "Carrer de la Pau", "Carrer del Poeta Querol", "Carrer del Pintor Sorolla", "Carrer de Llíria",
          "Carrer de les Comèdies", "Carrer de la Nau", "Carrer de Sant Ferran", "Carrer dels Drets", "Carrer de Navellos", "Carrer de Samaniego", "Carrer de la Beneficència", "Carrer de Santa Teresa",
          "Carrer del Turia", "Carrer del Túria", "Carrer de Jordana", "Carrer dels Garrigues", "Carrer de la Sang", "Carrer de Sant Francesc de Borja", "Carrer del Bany", "Carrer de Balmes", "Carrer de Maldonado", "Carrer de Recaredo", "Carrer del Doctor Sanchis Bergón"]
# Eje del cauce viejo, para el agua, el jardín o la vía rápida
EJE = [(-6480, 1330), (-5700, 960), (-5000, 420), (-4420, 170), (-3800, 480), (-3250, 810), (-2500, 1000), (-2000, 1260), (-1600, 1480), (-1290, 1680), (-1000, 1735), (-780, 1690), (-600, 1560), (-330, 1330),
       (0, 1030), (230, 700), (420, 420), (560, 90), (690, -170), (800, -500), (960, -690), (1250, -870), (1600, -1160), (1800, -1290),
       (2050, -1370), (2280, -1370), (2880, -1290), (3100, -1450), (3330, -1760)]


def metros(g):
    return shapely.transform(shapely.force_2d(g), lambda c: (c - (OX, OY)) * (KX, KY))


def leer(tipo, zona="valencia"):
    for f in json.loads((CRUDO.parent / zona / f"{tipo}.geojson").read_text())["features"]:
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
# Aguas arriba y la boca del cauce nuevo no vienen bien en los datos: trazado aproximado
arriba = shapely.LineString(EJE[:6]).buffer(72, cap_style="flat").simplify(5).intersection(MARCO)
cauce = unary_union([cauce, arriba]).buffer(20).buffer(-20).simplify(4)
cauce = shapely.Polygon(max(getattr(cauce, "geoms", [cauce]), key=lambda q: q.area).exterior)
boca = shapely.LineString([(-300, -3435), (250, -3510), (1000, -3790), (2100, -4330), (3050, -4860)]).buffer(88, cap_style="flat")
union = shapely.LineString([(-4060, -640), (-4230, -330), (-4400, 40)]).buffer(80, cap_style="flat")
nuevo = unary_union([nuevo, boca, union]).buffer(15).buffer(-15).difference(cauce.buffer(3)).difference(mar).simplify(5)
nuevo = shapely.Polygon(max(getattr(nuevo, "geoms", [nuevo]), key=lambda q: q.area).exterior)

# Monumentos en su sitio y con su orientación real
hitos = {}
# De la huerta norte a la Albufera: el mar entero, el lago, la Devesa y las playas
grandes = [(g.buffer(0), p) for g, p in leer("water", "metropoli") if g.geom_type in ("Polygon", "MultiPolygon")]
costa = unary_union([g for g, p in grandes if p["subtype"] in ("ocean", "physical")]).intersection(ENTERO)
mar = unary_union([mar, costa.difference(MARCO)]).buffer(1).buffer(-1).simplify(5)
lago = unary_union([g for g, p in grandes if nombre(p) in ("l'Albufera", "Port de Silla", "Port del Saler", "Gola del Pujol", "Estany del Pujol", "Gola del Perellonet") or (p["subtype"] == "water" and 1e4 < g.area < 6e4 and g.bounds[1] < -13000)])
canales = unary_union([g.buffer(9) for g, p in leer("water", "metropoli") if "LineString" in g.geom_type and nombre(p) in ("Carrera del Saler", "Séquia Dreta Nova", "Carrera Nova de la Reina", "Carrera Antiga de la Reina", "Séquia del Port")])
gola2 = shapely.LineString([(5050, -16985), (5450, -17250), (5900, -17400)]).buffer(16) # el canal de la gola del Perellonet: trazado aproximado
lago = unary_union([lago, canales, gola2]).intersection(ENTERO.buffer(-8)).difference(mar.buffer(-6)).buffer(3, join_style="mitre").buffer(-3, join_style="mitre").simplify(6).buffer(0)
lago = shapely.set_precision(unary_union([shapely.Polygon(q.exterior, [i for i in q.interiors if shapely.Polygon(i).area > 2000]) for q in getattr(shapely.set_precision(lago, 1), "geoms", [lago]) if q.area > 4000]), 1) # esquinas en metros enteros, sin cruces
suelos = [(g.buffer(0), p) for g, p in leer("land", "metropoli") if g.geom_type in ("Polygon", "MultiPolygon")]
pinar = unary_union([g for g, p in suelos if p.get("class") in ("forest", "wood") and g.bounds[0] > 2500 and g.bounds[1] > -18800 and g.bounds[3] < -8000]).intersection(ENTERO).difference(lago).simplify(9)
playa = unary_union([g for g, p in suelos if p.get("class") == "beach"]).buffer(4).intersection(ENTERO).simplify(6)
golf = unary_union([g.buffer(0) for g, p in leer("land_use", "metropoli") if nombre(p) == "Golf Parador de El Saler"]).simplify(12)
marjal = unary_union([g for g, p in suelos if p.get("class") == "wetland"]).buffer(25).buffer(-25).intersection(ENTERO).difference(lago).simplify(18)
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

def viejas():
    muro = shapely.Polygon([p for _, a, m, b in LIENZOS for p in (PUERTAS[a], *m)])
    dentro, r, vistas = muro.buffer(-34), [(n, [list(p) for p in c]) for n, c in EJES], unary_union([shapely.LineString(c) for _, c in EJES])
    todas = {}
    for g, p in leer("segment"):
        n = nombre(p)
        if g.geom_type == "LineString" and p.get("class") in ("residential", "pedestrian", "living_street", "tertiary", "secondary", "unclassified", "footway") and g.intersects(dentro) and n.startswith(("Carrer", "Plaça")):
            todas.setdefault(n, []).append(g)
    orden = sorted(todas, key=lambda n: (n not in VIEJAS, -sum(g.length for g in todas[n])))
    for n in orden:
        u = linemerge(unary_union(todas[n]).intersection(dentro)) if len(todas[n]) > 1 else todas[n][0].intersection(dentro)
        for g in sorted((q for q in getattr(u, "geoms", [u]) if q.geom_type == "LineString"), key=lambda q: -q.length)[:2]:
            resto = g.difference(vistas.buffer(44)) # las manzanas del juego necesitan al menos 60 m de fondo
            for q in getattr(resto, "geoms", [resto]):
                if q.geom_type != "LineString" or q.length < 45:
                    continue
                q = q.simplify(9); c = [list(map(round, p)) for p in q.coords]
                c = [c[0]] + [b for a, b in zip(c, c[1:]) if math.dist(a, b) > 0]
                # cada punta se alarga hasta la calle ya puesta más cercana
                for i in (0, -1):
                    p = shapely.Point(c[i]); d = vistas.distance(p)
                    if d < 75:
                        t = shapely.ops.nearest_points(vistas, p)[0]; c.insert(0 if i == 0 else len(c), [round(t.x), round(t.y)])
                r.append((n, c)); vistas = unary_union([vistas, shapely.LineString(c)])
    return r


muralla = {"puertas": [[k, *v] for k, v in PUERTAS.items()], "lienzos": [[n, [list(PUERTAS[a]), *map(list, m), list(PUERTAS[b])]] for n, a, m, b in LIENZOS], "calles": viejas()}
print(len(muralla["calles"]), "calles viejas")

salida = {
    "muralla": muralla,
    "limite": Z["limite"], "nucleo": Z["nucleo"], "mar": anillos(mar), "cauce": anillos(cauce), "nuevo": anillos(nuevo),
    "calles": CALLES, "eje": EJE, "casco": CASCO,
    "hitos": hitos, "lejos": LEJOS, "pueblos": PUEBLOS,
    "lago": anillos(lago, 4000), "pinar": anillos(pinar, 9000), "playa": anillos(playa, 3000), "marjal": anillos(marjal, 60000), "golf": anillos(golf),
}
destino = RAIZ / "public" / "datos" / "valencia.json"
destino.parent.mkdir(parents=True, exist_ok=True)
destino.write_text(json.dumps(salida, ensure_ascii=False, separators=(",", ":")))
print(len(CALLES), "calles", destino.stat().st_size // 1024, "KB", hitos)
