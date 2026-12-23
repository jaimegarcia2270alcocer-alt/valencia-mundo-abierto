// Catálogo numerado de modelos para que el usuario los revise de un vistazo. Antes: npx vite build && npx vite preview --port 4173
// Uso: node tools/catalogo.cjs carpeta [dirección]. Deja hojas de ocho en JPG. Los números no cambian mientras no cambie la lista.
const { chromium } = require('playwright'), { mkdirSync } = require('fs'), { join } = require('path');
(async () => {
  const dir = process.argv[2] ?? 'catalogo'; mkdirSync(dir, { recursive: true });
  const { SERVICIOS } = await import('../src/simulacion/economia.js'), { MEJORAS, EPOCAS } = await import('../src/simulacion/mejoras.js'), solo = process.argv[4]?.split(',');
  const Z = [['z1', 'Vivienda', ['Barata', 'Normal', 'Cara', 'De lujo']], ['z2', 'Tiendas'], ['z3', 'Industria'], ['z6', 'Oficinas']], DEN = ['baja', 'media', 'alta'], lista = [];
  // cada edificio público, recién hecho y con todas sus mejoras; con una lista de nombres, mejora a mejora
  const pub = [...Object.entries(SERVICIOS)].sort((a, b) => ['luz', 'agua', undefined].indexOf(a[1].grupo) - ['luz', 'agua', undefined].indexOf(b[1].grupo)).filter(([k]) => !solo || solo.includes(k));
  for (const [k, s] of pub) { const l = MEJORAS[k], de = s.desde ?? 1966; for (let mj = 0; mj <= l.length; mj++) if (solo || !mj || mj === l.length) lista.push([{ z: 5, sv: k, mj, s: 3, an: mj === l.length && !solo ? 2010 : Math.max(de, mj ? l[mj - 1][4] ?? de : de) }, mj ? `${s.nombre}: ${solo ? l[mj - 1][0].toLowerCase() : 'todo mejorado'}` : s.nombre, mj ? (solo ? l[mj - 1][1] : l.map((x) => x[0]).join(' · ')) : s.texto]); }
  if (!solo)
  for (const [z, t, clases] of Z) if (clases) for (let n = 1; n < 4; n++) for (const [e, c] of clases.entries()) lista.push([{ z: +z[1], n, e, s: 3 + n, id: 3, c: 1, t: 4 }, `${t} ${c.toLowerCase()}`, `Densidad ${DEN[n - 1]}`]);
    else for (let n = 1; n < 4; n++) for (const [k, [an, de]] of EPOCAS.entries()) for (const s of [2, 4]) lista.push([{ z: +z[1], n, e: 1, s: s + n + k, id: s, c: (s + n + k) % 5, t: 4, an }, `${t} ${de}`, `Densidad ${DEN[n - 1]}, ejemplo ${s / 2}`]);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  await p.goto(`${process.argv[3] ?? 'http://localhost:4173/'}?prueba`); await p.waitForFunction(() => window.juego, null, { timeout: 40000 });
  await p.evaluate(() => {
    const v = juego.juego.vista, E = v.edificios, V = v.camara.position.constructor, w = 880, h = 700, escena = new v.escena.constructor(), sol = v.sol.clone(), cam = v.camara.clone();
    v.ambiente.poner = () => {}; sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.position.set(-20, 95, 95); sol.target.position.set(0, 0, 0); sol.intensity = 3.9; sol.color.set('#ffeccb'); const c = sol.shadow.camera; Object.assign(c, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 400 }); c.updateProjectionMatrix(); sol.shadow.normalBias = 0.12;
    escena.add(sol, sol.target, v.escena.children.find((o) => o.isHemisphereLight).clone()); escena.background = v.sol.color.clone().set('#c4d2c2');
    v.r.setPixelRatio(1); v.r.setSize(w, h, false); cam.aspect = w / h; cam.fov = 26; cam.near = 1; cam.updateProjectionMatrix();
    window.saca = (como) => {
      const g = E.maqueta(como); escena.add(g); g.updateMatrixWorld(true); let alto = 0, ancho = 0;
      g.traverse((o) => { if (!o.geometry) return; o.castShadow = o.receiveShadow = true; o.geometry.computeBoundingBox(); const q = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); alto = Math.max(alto, q.max.y); ancho = Math.max(ancho, q.max.x - q.min.x, q.max.z - q.min.z); });
      const m = new V(0, alto * 0.42, 0), d = Math.max(ancho * 2.75, 40 + alto * 2.3); cam.position.copy(m).add(new V(-0.5, 0.72, 0.8).normalize().multiplyScalar(d)); cam.lookAt(m); cam.updateMatrixWorld();
      v.r.setRenderTarget(null); v.r.shadowMap.needsUpdate = true; v.r.render(escena, cam); const t = v.r.domElement.toDataURL('image/jpeg', 0.93); escena.remove(g); return t;
    };
  });
  const q = await b.newPage({ viewport: { width: 1080, height: 1800 } });
  for (let i = 0, k = 1; i < lista.length; i += 8, k++) {
    const fotos = []; for (const [como, , ] of lista.slice(i, i + 8)) fotos.push(await p.evaluate((c) => saca(c), como));
    await q.setContent(`<body style="margin:0;background:#20231f;color:#f1ead8;font:600 21px sans-serif;display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:14px;box-sizing:border-box;width:1080px">${fotos.map((f, j) => `<div style="background:#2c302a"><div style="position:relative"><img src="${f}" style="width:100%;display:block"><b style="position:absolute;left:0;top:0;background:#d8791f;padding:6px 14px;font-size:34px">${i + j + 1}</b></div><div style="padding:8px 12px 12px"><div style="font-size:25px">${lista[i + j][1]}</div><div style="font-weight:400;font-size:19px;color:#c9c2b0">${lista[i + j][2] ?? ''}</div></div></div>`).join('')}</body>`);
    await q.screenshot({ path: join(dir, `catalogo-${String(k).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 84, fullPage: true });
  }
  console.log(lista.length, 'modelos'); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
