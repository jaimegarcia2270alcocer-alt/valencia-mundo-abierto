"""Convierte Barlow Condensed (OFL) en letras hechas de triángulos para los rótulos en 3D. Uso: python tools/letras.py (necesita fonttools y brotli)."""
import json, subprocess
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen

F = TTFont('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2')
G, M = F.getGlyphSet(), F.getBestCmap()
ALTO = F['OS/2'].sCapHeight
LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZÀÁÈÉÍÏÒÓÚÜÑÇ0123456789 ·-%+.,'&:/!"
sale = {}
for ch in LETRAS:
    n = M[ord(ch)]; p = DecomposingRecordingPen(G); G[n].draw(p); contornos, c = [], []
    for op, a in p.value:
        if op == 'moveTo': c = [a[0]]
        elif op == 'lineTo': c.append(a[0])
        elif op == 'qCurveTo':
            a = list(a); ps = []
            for i, q in enumerate(a[:-1]):
                fin = a[-1] if i == len(a) - 2 else ((q[0] + a[i + 1][0]) / 2, (q[1] + a[i + 1][1]) / 2); ps.append((q, fin))
            for q, fin in ps:
                o = c[-1]
                for t in ((.5, 1.) if len(ps) < 3 else (1.,)): c.append(((1-t)**2*o[0]+2*t*(1-t)*q[0]+t*t*fin[0], (1-t)**2*o[1]+2*t*(1-t)*q[1]+t*t*fin[1]))
        elif op == 'curveTo':
            o = c[-1]; b, d, fin = a
            for t in (.34, .67, 1.): c.append(tuple((1-t)**3*o[i]+3*t*(1-t)**2*b[i]+3*t*t*(1-t)*d[i]+t**3*fin[i] for i in (0, 1)))
        elif op in ('closePath', 'endPath'):
            if c[0] == c[-1]: c.pop()
            contornos.append([[round(x / ALTO, 3), round(y / ALTO, 3)] for x, y in c])
    sale[ch] = [round(G[n].width / ALTO, 3), contornos]
js = """
import * as THREE from 'three'; import fs from 'fs';
const L = JSON.parse(fs.readFileSync(0, 'utf8')), S = {}, area = THREE.ShapeUtils.area, V = (c) => c.map(([x, y]) => new THREE.Vector2(x, y));
const dentro = (p, c) => { let d = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) if ((c[i].y > p.y) !== (c[j].y > p.y) && p.x < (c[j].x - c[i].x) * (p.y - c[i].y) / (c[j].y - c[i].y) + c[i].x) d = !d; return d; };
for (const [k, [w, cs]] of Object.entries(L)) { const v = cs.map(V), pts = [], s = Math.sign(v.length ? v.reduce((m, c) => Math.abs(area(c)) > Math.abs(m) ? area(c) : m, 0) : 1);
  const fuera = v.filter((c) => Math.sign(area(c)) === s), hoyos = v.filter((c) => Math.sign(area(c)) !== s);
  for (const f of fuera) { const h = hoyos.filter((c) => dentro(c[0], f)), t = [f, ...h].flat(); for (const q of THREE.ShapeUtils.triangulateShape(f, h)) { let [a, b, c] = q.map((i) => t[i]); if ((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x) < 0) [b, c] = [c, b]; for (const p of [a, b, c]) pts.push(Math.round(p.x * 200), Math.round(p.y * 200)); } }
  S[k] = [Math.round(w * 200), pts]; }
fs.writeFileSync('src/vista/letras.json', JSON.stringify(S)); console.log(Object.keys(S).length, Object.values(S).reduce((n, q) => n + q[1].length / 6, 0) / 50);
"""
subprocess.run(['node', '--input-type=module', '-e', js], input=json.dumps(sale), text=True, check=True)
