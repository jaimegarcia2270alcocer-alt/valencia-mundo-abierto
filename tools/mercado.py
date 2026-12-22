"""Modela el Mercado Central en Blender y lo guarda en src/modelos/monumentos/mercado.glb.

    pip install bpy==5.1.2 && python tools/mercado.py

Metros, suelo en Z=0, unos 110 x 94 m y cúpula de 30 m (medidas reales). La forma es una interpretación a ojo.
Los colores van en los vértices: así el juego lo dibuja con un solo material.
"""
from math import cos, pi, radians, sin
from pathlib import Path

import bpy

SALIDA = Path(__file__).parent.parent / "src/modelos/monumentos/mercado.glb"
bpy.ops.wm.read_factory_settings(use_empty=True)
COLOR = {"ladrillo": (.72, .42, .27), "piedra": (.90, .83, .69), "cristal": (.42, .60, .68), "teja": (.80, .47, .30), "zinc": (.60, .66, .69),
         "azul": (.13, .34, .58), "verde": (.20, .48, .40), "hierro": (.20, .26, .27), "oro": (.93, .68, .20)}
mat = bpy.data.materials.new("mercado")
puntos, caras, tonos = [], [], []


def cara(ps, c):
    n = len(puntos)
    puntos.extend(ps)
    caras.append(tuple(range(n, n + len(ps))))
    tonos.append(COLOR[c])


def prisma(planta, z0, z1, c, tapa=None):
    n = len(planta)
    for i in range(n):
        a, b = planta[i], planta[(i + 1) % n]
        cara([(*a, z0), (*b, z0), (*b, z1), (*a, z1)], c)
    cara([(*p, z1) for p in planta], tapa or c)


def caja(x, y, z, a, b, h, c, tapa=None):
    prisma([(x - a / 2, y - b / 2), (x + a / 2, y - b / 2), (x + a / 2, y + b / 2), (x - a / 2, y + b / 2)], z, z + h, c, tapa)


def poligono(n, r, cx=0, cy=0, giro=0):
    return [(cx + r * cos(2 * pi * i / n + giro), cy + r * sin(2 * pi * i / n + giro)) for i in range(n)]


def nave(x, y, largo, ancho, z, alto, enx=True, c="teja"):
    """Cubierta a dos aguas con lucernario de cristal en lo alto."""
    P = (lambda u, v, w: (x + u, y + v, w)) if enx else (lambda u, v, w: (x - v, y + u, w))
    L, W = largo / 2, ancho / 2
    k = .32
    for s in (1, -1):
        q = [P(-L, -s * W, z), P(L, -s * W, z), P(L, -s * W * k, z + alto * (1 - k)), P(-L, -s * W * k, z + alto * (1 - k))]
        cara(q if s > 0 else q[::-1], c)
        q = [P(-L, -s * W * k, z + alto * (1 - k) + 1.2), P(L, -s * W * k, z + alto * (1 - k) + 1.2), P(L, 0, z + alto + 1.2), P(-L, 0, z + alto + 1.2)]
        cara(q if s > 0 else q[::-1], "cristal")
        q = [P(-L, -s * W * k, z + alto * (1 - k)), P(L, -s * W * k, z + alto * (1 - k)), P(L, -s * W * k, z + alto * (1 - k) + 1.2), P(-L, -s * W * k, z + alto * (1 - k) + 1.2)]
        cara(q if s > 0 else q[::-1], "hierro")
    for s in (1, -1):
        q = [P(s * L, -W, z), P(s * L, W, z), P(s * L, W * k, z + alto * (1 - k)), P(s * L, 0, z + alto + 1.2), P(s * L, -W * k, z + alto * (1 - k))]
        cara(q if s > 0 else q[::-1], "ladrillo")
        g = [P(s * (L + .15), -W * .62, z + .4), P(s * (L + .15), W * .62, z + .4), P(s * (L + .15), W * .3, z + alto * .62), P(s * (L + .15), 0, z + alto * .8), P(s * (L + .15), -W * .3, z + alto * .62)]
        cara(g if s > 0 else g[::-1], "cristal")


def cupula(cx, cy, z, r, alto, lados, remate):
    prisma(poligono(lados, r * 1.04, cx, cy), z, z + alto * .22, "ladrillo", "piedra")
    prisma(poligono(lados, r * 1.0, cx, cy), z + alto * .22, z + alto * .40, "cristal", "piedra")
    prisma(poligono(lados, r * 1.09, cx, cy), z + alto * .40, z + alto * .44, "piedra")
    base, m = z + alto * .44, 7
    H = alto * .56
    for j in range(m):
        a, b = j / m * pi / 2, (j + 1) / m * pi / 2
        for i in range(lados):
            t, u = 2 * pi * i / lados, 2 * pi * (i + 1) / lados
            f = lambda an, el: (cx + r * cos(el) ** .85 * cos(an), cy + r * cos(el) ** .85 * sin(an), base + H * sin(el)) if el < pi / 2 - .01 else (cx, cy, base + H)
            q = [f(t, a), f(u, a), f(u, b), f(t, b)]
            cara(q[:3] if j == m - 1 else q, ("azul" if i % 2 else "zinc") if j not in (1, 4) else ("verde" if i % 2 else "oro"))
    prisma(poligono(8, r * .16, cx, cy), base + H * .95, base + H + r * .30, "cristal", "piedra")
    for i in range(8):
        t, u = 2 * pi * i / 8, 2 * pi * (i + 1) / 8
        cara([(cx + r * .2 * cos(t), cy + r * .2 * sin(t), base + H + r * .30), (cx + r * .2 * cos(u), cy + r * .2 * sin(u), base + H + r * .30), (cx, cy, base + H + r * .62)], "azul")
    if remate:  # la veleta de la cotorra
        caja(cx, cy, base + H + r * .6, .25, .25, 3, "hierro")
        caja(cx + .5, cy, base + H + r * .6 + 2.4, 2.2, .3, 1, "verde")


def arcos(x0, y0, x1, y1, n, z, alto):
    """Fila de ventanales sobre una fachada recta, con pilastras de piedra."""
    dx, dy = (x1 - x0) / n, (y1 - y0) / n
    l = (dx * dx + dy * dy) ** .5
    nx, ny = dy / l, -dx / l
    e = .25
    for i in range(n):
        P = lambda u, w, s=e: (x0 + dx * (i + u) + nx * s, y0 + dy * (i + u) + ny * s, w)
        cara([P(.2, z), P(.8, z), P(.8, z + alto * .7), P(.68, z + alto * .9), P(.5, z + alto), P(.32, z + alto * .9), P(.2, z + alto * .7)], "cristal")
        cara([P(.14, z + alto * .30, .35), P(.86, z + alto * .30, .35), P(.86, z + alto * .38, .35), P(.14, z + alto * .38, .35)], "azul" if i % 2 else "verde")
        caja(x0 + dx * i + nx * .3, y0 + dy * i + ny * .3, 0, 1.1, 1.1, z + alto + 2.6, "piedra")


# Cuerpo: zócalo de piedra, muros de ladrillo y cornisa
X, Y = 100, 84
caja(0, 0, 0, X + 2, Y + 2, 1.4, "piedra")
caja(0, 0, 1.4, X, Y, 9.2, "ladrillo", "zinc")
caja(0, 0, 10.6, X + 1.4, Y + 1.4, .8, "piedra", "zinc")
for q in ((-50, -42, 50, -42, 17), (50, -42, 50, 42, 14), (50, 42, -50, 42, 17), (-50, 42, -50, -42, 14)):
    arcos(*q, 2.6, 6.4)
# Naves paralelas y la gran cruz que lleva a la cúpula
for y in (-31.5, -10.5, 10.5, 31.5):
    for s in (-1, 1):
        nave(s * 34, y, 32, 20.4, 11.4, 5.4)
nave(0, -26, 34, 32, 11.4, 9, enx=False)
nave(0, 26, 34, 32, 11.4, 9, enx=False)
caja(0, 0, 11.4, 36, 24, 4, "ladrillo", "zinc")
cupula(0, 0, 14.4, 11.5, 15.6, 16, False)
cupula(-24, -31, 13, 6, 9, 12, True)
# Entrada principal: dos torrecillas, gran arco y escudo
for s in (-1, 1):
    caja(s * 13, -43.2, 0, 4.2, 4.2, 19, "piedra")
    caja(s * 13, -43.2, 19, 3, 3, 3, "ladrillo")
    a = [(s * 13 + 2 * cos(t), -43.2 + 2 * sin(t)) for t in (pi / 4, 3 * pi / 4, 5 * pi / 4, 7 * pi / 4)]
    for i in range(4):
        cara([(*a[i], 22), (*a[(i + 1) % 4], 22), (s * 13, -43.2, 26.5)], "azul")
prisma([(-11, -43.4), (11, -43.4), (11, -41), (-11, -41)], 0, 15.5, "ladrillo", "piedra")
arco = [(9 * cos(t), -43.6, 5 + 8.5 * sin(t)) for t in [pi * i / 14 for i in range(15)]]
cara([(-9, -43.6, .4), (9, -43.6, .4)] + arco, "cristal")
for i in range(14):
    a, b = arco[i], arco[i + 1]
    k = 1.13
    f = lambda p: (p[0] * k, -43.75, 5 + (p[2] - 5) * k)
    cara([a[:1] + (-43.75,) + a[2:], f(a), f(b), b[:1] + (-43.75,) + b[2:]], "azul" if i % 2 else "oro")
caja(0, -43.7, 15.5, 7, .8, 2.6, "piedra")
caja(0, -44.15, 15.9, 3, .2, 1.8, "oro")
caja(0, -46.5, 0, 24, 5, .6, "piedra")

malla = bpy.data.meshes.new("mercado")
malla.from_pydata(puntos, [], caras)
malla.materials.append(mat)
capa = malla.color_attributes.new("Color", "BYTE_COLOR", "CORNER")
for p in malla.polygons:
    for i in p.loop_indices:
        capa.data[i].color = (*tonos[p.index], 1)
malla.color_attributes.active_color = capa
o = bpy.data.objects.new("mercado", malla)
bpy.context.collection.objects.link(o)
bpy.context.view_layer.objects.active = o
o.select_set(True)
SALIDA.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(SALIDA), export_format="GLB", export_yup=True, export_vertex_color="ACTIVE", export_all_vertex_colors=True, export_materials="EXPORT", export_texcoords=False)
print(len(caras), "caras", SALIDA.stat().st_size // 1024, "KB")
