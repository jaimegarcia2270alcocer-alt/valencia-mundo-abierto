# Prepara las fotos de archivo de Berlín: recorte, blanco y negro sepia y grano de imprenta. No retoca nada más.
# Uso: python3 -I pruebas/berlin-fotos.py CARPETA_CON_ORIGINALES   (los originales no van al repositorio; autores y licencias en docs/BERLIN.md)
import os, sys
import numpy as np
from PIL import Image, ImageOps

A, S = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'berlin', 'interfaz')
# Retratos: centro de la cara (x, y) y alto del recorte, en partes de la foto.
RETRATOS = {}
CARAS = {}  # gente de archivo sin relación con los personajes inventados a los que presta la cara
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'berlin-recortes.txt'), encoding='utf8').read())

def revela(im, fuerza=1.0):
    g = np.asarray(ImageOps.autocontrast(im.convert('L'), cutoff=1), float) / 255
    g = np.clip((g - .5) * 1.12 + .5, 0, 1); h, w = g.shape; y, x = np.mgrid[0:h, 0:w]
    g += np.random.default_rng(7).normal(0, .016 * fuerza, g.shape); d = np.hypot((x / w - .5) * 1.1, y / h - .5); g *= 1 - np.clip(d - .4, 0, 1) * .55; g = np.clip(g, 0, 1)[..., None]
    return Image.fromarray((np.array([30, 25, 20]) * (1 - g) + np.array([238, 226, 198]) * g).astype('uint8'))

def recorta(im, cx, cy, alto, prop):
    W, H = im.size; h = alto * H; w = h * prop
    if w > W: w = W; h = w / prop
    x = min(max(cx * W - w / 2, 0), W - w); y = min(max(cy * H - h / 2, 0), H - h); return im.crop((int(x), int(y), int(x + w), int(y + h)))

for sub, lista, tam in (('retratos', RETRATOS, (240, 290)), ('caras', CARAS, (160, 192)), ('fotos', FOTOS, (560, 350))):
    os.makedirs(os.path.join(S, sub), exist_ok=True)
    for k, (cx, cy, a) in lista.items():
        r = os.path.join(A, k + '.jpg')
        if not os.path.exists(r): print('falta', k); continue
        revela(recorta(Image.open(r).convert('RGB'), cx, cy, a, tam[0] / tam[1]).resize(tam, Image.LANCZOS)).save(os.path.join(S, sub, k + '.webp'), quality=72, method=6)
