"""Modela el Hemisfèric en Blender y lo guarda en src/modelos/monumentos/hemisferic.glb.

    pip install bpy==5.1.2 && python tools/hemisferic.py

Eje largo en X, suelo en Z=0, metros. La planta es la real; el resto, una interpretación a ojo.
"""
from math import cos, pi, radians, sin
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

L, W, H, BASE = 99.2 / 2, 47.2 / 2, 25.0, 1.2
SALIDA = Path(__file__).parent.parent / "src/modelos/monumentos/hemisferic.glb"
bpy.ops.wm.read_factory_settings(use_empty=True)


def material(nombre):
    m = bpy.data.materials.new(nombre)
    return m


MAT = {n: material(n) for n in ("blanco", "hormigon", "cristal")}


def objeto(nombre, puntos, caras, mat, suave=True):
    malla = bpy.data.meshes.new(nombre)
    malla.from_pydata(puntos, [], caras)
    malla.materials.append(MAT[mat])
    o = bpy.data.objects.new(nombre, malla)
    bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=0.002)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    if suave:
        bpy.ops.object.shade_smooth_by_angle(angle=radians(40))
    o.select_set(False)
    return o


def lamina(f, nu, nv):
    p = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
    c = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i)
         for j in range(nv) for i in range(nu)]
    return p, c


def modificar(o, tipo, **opciones):
    m = o.modifiers.new(tipo, tipo)
    for k, v in opciones.items():
        setattr(m, k, v)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier=m.name)


def seccion(s, grados, encoge=1.0):
    k = max(0.0, 1 - s * s)
    a = radians(grados)
    return (s * L, W * k ** 0.8 * cos(a) * encoge, BASE + H * k ** 0.62 * sin(a) * encoge)


def canto(s):
    """Ángulo donde acaba la cubierta: arriba en el centro y casi en el suelo en las puntas."""
    return 7 + 45 * max(0.0, 1 - s * s) ** 0.8


# Cubierta: una sola concha con grosor y cantos redondeados
def concha(u, v):
    s = -0.992 + 1.984 * (0.5 - 0.5 * cos(pi * u))
    e = canto(s)
    return seccion(s, e + v * (180 - 2 * e))


cubierta = objeto("cubierta", *lamina(concha, 64, 18), "blanco")
modificar(cubierta, "SOLIDIFY", thickness=1.1, offset=-1)
modificar(cubierta, "BEVEL", width=0.3, segments=2, limit_method="ANGLE", angle_limit=radians(50))


def barra(puntos, ancho, fondo, mat, nombre):
    """Lama de sección rectangular: ancho a lo largo de X y fondo hacia fuera."""
    p, c = [], []
    for i, q in enumerate(puntos):
        a, b = Vector(puntos[max(0, i - 1)]), Vector(puntos[min(len(puntos) - 1, i + 1)])
        d = (b - a).normalized()
        lado = Vector((1, 0, 0)) if abs(d.x) < 0.7 else Vector((0, 1, 0))
        fuera = d.cross(lado).normalized()
        for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            p.append(Vector(q) + lado * x * ancho / 2 + fuera * y * fondo / 2)
    for i in range(len(puntos) - 1):
        for j in range(4):
            k = (j + 1) % 4
            c.append((i * 4 + j, i * 4 + k, i * 4 + 4 + k, i * 4 + 4 + j))
    n = len(p)
    c += [(3, 2, 1, 0), (n - 4, n - 3, n - 2, n - 1)]
    return objeto(nombre, p, c, mat, suave=False)


# Párpados de cristal con sus lamas
for lado in (0, 1):
    g = lambda a: 180 - a if lado else a
    objeto("cristal", *lamina(lambda u, v: seccion(-0.93 + 1.86 * u, g(2 + v * (canto(-0.93 + 1.86 * u) - 2)), 0.955), 48, 6), "cristal")
    N = 44
    for i in range(N + 1):
        s = -0.93 + 1.86 * i / N
        barra([seccion(s, g(1 + t / 5 * (canto(s) + 1)), 0.975) for t in range(6)], 0.24, 0.95, "blanco", "lama")
    for f in (0.36, 0.7):
        barra([seccion(s, g(canto(s) * f), 0.96) for s in (-0.9 + 1.8 * i / 40 for i in range(41))], 0.16, 0.2, "blanco", "travesano")

# Sala de proyección: esfera con juntas marcadas
R, NU, NV = 15.0, 48, 14
puntos, caras = [], []
for j in range(NV + 1):
    for i in range(NU):
        a, b = 2 * pi * i / NU, pi / 2 * j / NV
        r = R * (0.985 if i % 4 == 0 or j % 4 == 0 else 1)
        puntos.append((r * cos(b) * cos(a) * 1.2, r * cos(b) * sin(a) * 0.95, BASE + r * sin(b) * 1.2))
for j in range(NV):
    for i in range(NU):
        k = (i + 1) % NU
        caras.append((j * NU + i, j * NU + k, (j + 1) * NU + k, (j + 1) * NU + i))
objeto("sala", puntos, caras, "hormigon")


# Plataforma ovalada con dos peldaños que bajan al agua
def ovalo(s, f):
    x, y, _ = seccion(s, 0)
    return x * f, y * f * 1.05


for f, arriba, abajo in ((1.03, BASE, 0.7), (1.07, 0.7, 0.35), (1.1, 0.35, -0.6)):
    borde = [ovalo(-cos(pi * i / 48), f) for i in range(49)] + [(x, -y) for x, y in (ovalo(cos(pi * i / 48), f) for i in range(1, 48))]
    n = len(borde)
    p = [(x, y, arriba) for x, y in borde] + [(x, y, abajo) for x, y in borde]
    c = [tuple(range(n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    objeto("plataforma", p, c, "hormigon", suave=False)

# Apoyos macizos en las dos puntas
for s in (-1, 1):
    p = [(s * x, y, z) for x, y, z in ((L * 0.9, -3.4, BASE), (L * 1.02, -1.3, BASE), (L * 1.02, 1.3, BASE), (L * 0.9, 3.4, BASE),
                                      (L * 0.9, -2.2, 6.2), (L * 0.985, -0.8, 2.6), (L * 0.985, 0.8, 2.6), (L * 0.9, 2.2, 6.2))]
    o = objeto("apoyo", p, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (0, 3, 2, 1)], "blanco")
    modificar(o, "BEVEL", width=0.35, segments=2)

# Sombra de contacto guardada en cada vértice (el cristal ni la recibe ni la da)
objetos = list(bpy.context.collection.objects)
v, t = [], []
for o in objetos:
    if o.data.materials[0].name == "cristal":
        continue
    n = len(v)
    v += [x.co.copy() for x in o.data.vertices]
    t += [[n + i for i in q.vertices] for q in o.data.polygons]
arbol = BVHTree.FromPolygons(v, t)
RAYOS = [Vector((cos(i * 2.39996) * (1 - z * z) ** 0.5, sin(i * 2.39996) * (1 - z * z) ** 0.5, z)) for i in range(48) for z in [1 - (2 * i + 1) / 48]]
for o in objetos:
    m = o.data
    color = m.color_attributes.new("Color", "FLOAT_COLOR", "POINT")
    normales = [x.normal.copy() for x in m.vertices]
    for x in m.vertices:
        luz = 1.0
        if m.materials[0].name != "cristal":
            nn = normales[x.index]
            dirs = [r for r in RAYOS if r.dot(nn) > 0.05]
            libres = sum(arbol.ray_cast(x.co + nn * 0.08, r, 14)[0] is None for r in dirs)
            luz = 0.42 + 0.58 * libres / max(1, len(dirs))
        color.data[x.index].color = (luz, luz, luz * 0.99, 1)
    m.color_attributes.active_color = color

# Una malla por material
for nombre in MAT:
    bpy.ops.object.select_all(action="DESELECT")
    grupo = [o for o in bpy.context.collection.objects if o.data.materials[0].name == nombre]
    for o in grupo:
        o.select_set(True)
    bpy.context.view_layer.objects.active = grupo[0]
    bpy.ops.object.join()
    grupo[0].name = grupo[0].data.name = nombre

SALIDA.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(SALIDA), export_format="GLB", export_yup=True, export_texcoords=False,
                          export_vertex_color="ACTIVE", export_all_vertex_colors=False)
print("triángulos", sum(len(p.vertices) - 2 for o in bpy.context.collection.objects for p in o.data.polygons), "tamaño", SALIDA.stat().st_size)
