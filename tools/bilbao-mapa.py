"""Mapa de Bilbao en 1876: relieve y ría reales, encogidos a la escala del juego.
Uso: python -I tools/bilbao-mapa.py data/raw/bilbao/water.geojson RELIEVE.npz public/datos/bilbao.json [ver.png]
Agua: Overture Maps (OpenStreetMap, ODbL). Relieve: Terrain Tiles de AWS. Ver docs/BILBAO.md.
Se quitan embalses y lagos de mina (no existían) y se devuelve al mar el relleno del puerto moderno, a mano y aproximado."""
import base64, json, math, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from shapely.geometry import shape

K, PASO, FINO = 0.3, 10, 2.5  # escala, metros entre alturas, celda para trabajar
O, S, E, N = -3.085, 43.236, -2.895, 43.356
LON, LAT = (O + E) / 2, (S + N) / 2
MX, MY = 111320 * math.cos(math.radians(LAT)) * K, 111250 * K
xy = lambda lo, la: ((lo - LON) * MX, (la - LAT) * MY)
X0, Y0 = [math.floor(v / 100) * 100 for v in xy(O, S)]
X1, Y1 = [math.ceil(v / 100) * 100 for v in xy(E, N)]
nx, ny = int((X1 - X0) / PASO) + 1, int((Y1 - Y0) / PASO) + 1
SITIOS = {'casco': (-2.9235, 43.2565), 'gallarta': (-3.075, 43.31), 'arboleda': (-3.07, 43.292), 'miribilla': (-2.931, 43.250), 'desierto': (-2.985, 43.302),
          'portugalete': (-3.016, 43.321), 'luchana': (-2.970, 43.293), 'arenas': (-3.009, 43.326), 'abando': (-2.934, 43.263), 'abra': (-3.045, 43.350), 'artxanda': (-2.925, 43.273), 'deusto': (-2.946, 43.271)}
# el Abra antes de los muelles del siglo XX (trazado a mano sobre la línea de costa vieja)
ABRA = [(-3.0185, 43.3245), (-3.025, 43.3275), (-3.034, 43.3305), (-3.045, 43.3335), (-3.06, 43.341), (-3.08, 43.350), (-3.12, 43.36), (-3.12, 43.38), (-3.02, 43.38), (-3.018, 43.345), (-3.0125, 43.335), (-3.0125, 43.327)]

W, H = int((X1 - X0) / FINO), int((Y1 - Y0) / FINO)
px = lambda lo, la: ((xy(lo, la)[0] - X0) / FINO, (Y1 - xy(lo, la)[1]) / FINO)
im = Image.new('L', (W, H)); d = ImageDraw.Draw(im)
for f in json.load(open(sys.argv[1]))['features']:
    p = f['properties']; g = shape(f['geometry'])
    if g.geom_type not in ('Polygon', 'MultiPolygon') or p['subtype'] in ('human_made', 'reservoir', 'lake', 'pond'): continue
    for q in getattr(g, 'geoms', [g]):
        d.polygon([px(*c[:2]) for c in q.exterior.coords], fill=1)
        for h in q.interiors: d.polygon([px(*c[:2]) for c in h.coords], fill=0)
d.polygon([px(*c) for c in ABRA], fill=1)
agua = np.asarray(im)[::-1] > 0  # la fila 0 es el sur
im = Image.new('L', (W, H)); g = 1443 / W  # el canal de Deusto es del siglo XX: en 1876 aquello era tierra firme
ImageDraw.Draw(im).polygon([(x / g, y / g) for x, y in [(886, 778), (900, 770), (926, 843), (957, 888), (1006, 912), (1006, 925), (985, 926), (938, 902), (904, 850)]], fill=1)
agua = agua & ~(np.asarray(im)[::-1] > 0)
agua = nd.distance_transform_edt(~agua) * FINO < 5  # la ría, un poco más ancha: a esta escala quedaría en un hilo
agua = nd.binary_closing(np.pad(agua, 8, mode='edge'), iterations=4)[8:-8, 8:-8]
lab, _ = nd.label(agua); mar = lab[-3, int((xy(-3.04, 43.35)[0] - X0) / FINO)]; assert mar
agua = lab == mar  # solo lo que sale al mar

z = np.load(sys.argv[2]); A = z['A']; n = 2 ** int(z['Z'])
gx, gy = np.meshgrid(X0 + np.arange(nx) * PASO, Y0 + np.arange(ny) * PASO)
lo, la = LON + gx / MX, LAT + gy / MY
c = ((lo + 180) / 360 * n - int(z['X0'])) * 256; r = ((1 - np.arcsinh(np.tan(np.radians(la))) / math.pi) / 2 * n - int(z['Y0'])) * 256
alto = nd.map_coordinates(nd.gaussian_filter(A, 1.6), [r - .5, c - .5], order=1) * K
D = nd.distance_transform_edt(~agua) * FINO - nd.distance_transform_edt(agua) * FINO  # + tierra, − agua
D = nd.map_coordinates(nd.gaussian_filter(D, 1), [(gy - Y0) / FINO - .5, (gx - X0) / FINO - .5], order=1, mode='nearest')
tierra = np.maximum(alto, 2.4) ; k = np.clip(D / 7, 0, 1); k2 = np.clip(D / 40, 0, 1)
tierra = np.where(D < 40, 2.4 + (tierra - 2.4) * k2, tierra)  # la orilla baja suave
h = np.where(D > 0, tierra * k, np.maximum(D * .5, -5))
q = np.round(h * 10).astype('<i2')
json.dump({'limite': [X0, Y0, X1, Y1], 'escala': K, 'paso': PASO, 'nx': nx, 'ny': ny, 'alto': base64.b64encode(q.tobytes()).decode(),
           'sitios': {k: [round(v) for v in xy(*p)] for k, p in SITIOS.items()}, 'norte': [LON, LAT],
           'credito': '© OpenStreetMap contributors · Overture Maps · Relieve: Terrain Tiles (AWS)'}, open(sys.argv[3], 'w'), separators=(',', ':'))
print(nx, ny, h.min(), h.max(), X0, Y0, X1, Y1)
if len(sys.argv) > 4:
    sy, sx = np.gradient(h, PASO); L = np.clip(150 + (sx - sy) * 160 + h * .5, 30, 255)
    v = np.stack([L * .8, L * .9, L * .6], -1); v[h < 0] = (60, 100, 150)
    im = Image.fromarray(v[::-1].astype('uint8')).resize((nx * 3, ny * 3)); d = ImageDraw.Draw(im)
    for k, p in SITIOS.items(): x, y = xy(*p); a, b = (x - X0) / PASO * 3, (Y1 - y) / PASO * 3; d.ellipse([a - 4, b - 4, a + 4, b + 4], fill=(255, 40, 30)); d.text((a + 6, b - 5), k, fill=(255, 0, 0))
    im.save(sys.argv[4])
