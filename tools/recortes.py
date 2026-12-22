"""Prepara las fotos de archivo del juego: recorte, blanco y negro y trama de periódico.

Uso: python3 tools/recortes.py CARPETA_ORIGINALES   (necesita Pillow y numpy)
Los originales no se suben. Se descargan a 960 px desde Wikimedia Commons con los títulos de docs/FOTOS.md,
y se guardan como CLAVE.jpg. Las cajas van en fracciones de la foto: izquierda, arriba, derecha, abajo.
"""
import sys, pathlib
import numpy as np
from PIL import Image, ImageFilter, ImageOps

RETRATOS = {  # personaje: (original, caja)
    'primo': ('bar', (.16, .17, .50, .705)), 'economista': ('economista', (.33, .17, .92, .72)), 'banquero': ('suegra2', (.44, .13, .80, .565)),
    'sobrino': ('primo', (.42, 0, .98, 1)), 'ingeniero': ('ingeniero', (.35, .18, .97, .754)), 'constructor': ('constructor', (.08, .22, .46, .683)),
    'coronel': ('coronel', (.33, .13, .80, .675)), 'periodista': ('periodista2', (.18, .03, .92, .81)), 'vecino': ('vecino', (.38, .18, .82, .695)),
    'llaurador': ('llaurador2', (.30, .07, .92, .59)), 'perita': ('perita', (.15, .01, .85, .69)), 'suegra': ('suegra2', (.08, .19, .46, .65)),
    'lopez': ('lopez', (.05, .02, .95, .567)), 'carrero': ('carrero', (.2, .03, .85, .615)), 'arias': ('arias', (.1, .05, .95, .815)), 'suarez': ('suarez', (.36, .29, .62, .686)),
}
RECORTES = {  # proyecto o fiesta: (original, caja)
    'plansur': ('plansur', (.07, .06, .92, .74)), 'cesion': ('cesion', (.06, .06, .92, .76)), 'jardin': ('jardin', (0, 0, 1, 1)), 'via': ('via', (.0, .1, 1, .62)),
    'feria': ('feria4', (0, .15, 1, .82)), 'puerto': ('puerto', (.1, .02, .87, 1)), 'proteger': ('proteger', (0, .06, 1, .95)), 'recalificar': ('recalificar', (.1, 0, .85, 1)),
    'politecnico': ('politecnico', (.28, .05, .88, .88)), 'mercado': ('mercado', (0, .05, 1, .94)), 'buses': ('bus3', (.1, .42, .9, .95)), 'viviendas': ('juego-viviendas', (0, 0, 1, 1)),
    'salerpoble': ('salerpoble', (0, .1, 1, .99)), 'salerurba': ('juego-salerurba', (0, 0, 1, 1)), 'partido': ('partido', (.04, .06, .96, .9)), 'teleclub': ('teleclub', (.02, .24, 1, .88)),
    'cine': ('cine', (.12, .25, .95, .68)), 'casal': ('casal', (.02, .06, .98, .9)), 'fallas': ('fallas', (.02, .1, .98, .61)), 'mascleta': ('mascleta', (0, .05, 1, .98)),
    'ninot': ('ninot', (.02, .05, .98, .9)), 'bous': ('bous', (.1, .05, .97, 1)), 'embolat': ('embolat', (.05, .06, .98, .9)), 'pilota': ('pilota', (.05, .05, .95, 1)),
    'trengrau': ('juego-trengrau', (0, .1, 1, .9)), 'viajeros': ('juego-viajeros', (.1, .1, .95, 1)), 'trensur': ('juego-trensur', (.1, 0, 1, .95)), 'trencosta': ('juego-trencosta', (.1, .05, .95, .95)),
    'aeropuerto': ('juego-aeropuerto', (0, .1, 1, 1)), 'terminal': ('juego-terminal', (0, .05, 1, 1)), 'regional': ('juego-regional', (0, .05, 1, 1)), 'internacional': ('juego-internacional', (.15, .02, .9, .7)),
    'julio': ('julio', (0, .18, 1, .63)), 'mundo': ('mundo', (0, .22, 1, .69)),
}

def revela(im, tam, trama):
    im = ImageOps.fit(ImageOps.autocontrast(im.convert('L'), cutoff=(1, 1)), tam, Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 70, 2))
    a = np.asarray(im, float) / 255; h, w = a.shape; y, x = np.mgrid[0:h, 0:w]
    a = a * .55 + (a * a * (3 - 2 * a)) * .45
    a += (np.random.default_rng(7).random((h, w)) - .5) * .05
    if trama: a = np.clip(a + (np.sin((x + y) * 1.45) * np.sin((x - y) * 1.45)) * .13, 0, 1)  # puntos de imprenta
    u, v = (x / w - .5), (y / h - .5); a = np.clip(a * (1.05 - (u * u + v * v) * .7), 0, 1)
    negro, blanco = np.array([30, 25, 20]), np.array([238, 226, 198])
    return Image.fromarray((negro + (blanco - negro) * a[..., None]).astype('uint8'))

origen, destino = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'src/interfaz/fotos'
destino.mkdir(exist_ok=True)
for lista, tam, trama in ((RETRATOS, (200, 240), False), (RECORTES, (330, 220), True)):
    for k, (f, c) in lista.items():
        p = origen / f'{f}.jpg'
        if not p.exists(): print('falta', p); continue
        im = Image.open(p); w, h = im.size
        revela(im.crop((int(c[0] * w), int(c[1] * h), int(c[2] * w), int(c[3] * h))), tam, trama).save(destino / f'{k}.jpg', quality=80, optimize=True)
