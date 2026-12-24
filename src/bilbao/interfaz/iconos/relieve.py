"""Paso 2 de los iconos: convierte los dibujos planos en piezas de metal con relieve, gastadas y de color apagado.
Uso: python python3 relieve.py CARPETA (la que ha llenado saca.mjs). Mismo proceso que tools/iconos.py"""
import glob, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ruta = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(4)

def relieve(f):
    im = np.asarray(Image.open(f).convert('RGBA')).astype(float) / 255
    if im.shape[0] == im.shape[1]: im = np.pad(im, ((26, 26), (26, 26), (0, 0)))  # aire alrededor: ni la sombra da la vuelta ni el dibujo toca el borde
    c, a = im[..., :3], im[..., 3]
    lum = c @ [.3, .59, .11]
    # la altura sale de lo lejos que está cada punto del borde de su pieza; las piezas se separan por color
    q = (nd.median_filter(c, (5, 5, 1)) * 7).round() @ [64, 8, 1]
    borde = (nd.maximum_filter(q, 3) != nd.minimum_filter(q, 3)) | (a < .5)
    d1 = np.minimum(nd.distance_transform_edt(~borde), 13) / 13
    d2 = np.minimum(nd.distance_transform_edt(a > .5), 46) / 46
    alto = np.sqrt(1 - (1 - d1) ** 2) * 7 + np.sqrt(1 - (1 - d2) ** 2) * 16 + lum * 3
    grano = nd.gaussian_filter(rng.normal(size=a.shape), 1.6) * 1.1 + nd.gaussian_filter(rng.normal(size=a.shape), 7) * 9
    alto = nd.gaussian_filter(alto, 1.7) + grano * .35
    gy, gx = np.gradient(alto); n = np.dstack([-gx, -gy, np.full_like(gx, .85)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    luz = np.array([-.52, -.62, .59]); dif = np.clip(n @ luz, 0, 1); h = luz + [0, 0, 1]; h /= np.linalg.norm(h); esp = np.clip(n @ h, 0, 1) ** 26
    # color apagado, tirando a latón y a acero
    gris = lum[..., None]; col = gris * .72 * np.array([1.04, .98, .84]) + c * .34
    sucio = np.clip(1 - nd.gaussian_filter(borde.astype(float), 5) * 1.5, .35, 1) * np.clip(.93 + grano * .1, .6, 1.12)
    s = col * (.24 + 1.0 * dif[..., None]) * sucio[..., None] + esp[..., None] * np.array([1, .95, .8]) * .42
    v = np.linspace(1.06, .8, s.shape[0])[:, None, None]
    s = np.clip(s * v, 0, 1) ** .8
    sombra = nd.gaussian_filter(nd.shift(a, (9, 5), order=0), 9) * .75
    A = a + sombra * (1 - a); rgb = s * (a / np.maximum(A, 1e-4))[..., None]
    return Image.fromarray((np.dstack([rgb, A]).clip(0, 1) * 255).astype('uint8'))

for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.png'))):
    k = os.path.basename(f)[:-4]; i = relieve(f)
    i.resize((168, 194) if k == 'escudo' else (112, 112), Image.LANCZOS).save(os.path.join(ruta, k + '.webp'), quality=84, method=6)
