// Catálogo numerado de los edificios de Berlín. Antes: npx vite build && npx vite preview --port 4173
// Uso: node tools/catalogo-berlin.cjs carpeta [dirección] [lista,de,tipos]
const { chromium } = require('playwright'), { mkdirSync } = require('fs'), { join } = require('path');
(async () => {
  const dir = process.argv[2] ?? 'catalogo-berlin', solo = process.argv[4]?.split(','); mkdirSync(dir, { recursive: true });
  const { EDIFICIOS } = await import('../src/berlin/simulacion/catalogo.js'), { MEJORAS = {} } = await import('../src/berlin/simulacion/mejoras.js').catch(() => ({}));
  const lista = []; for (const [k, x] of Object.entries(EDIFICIOS)) { if (solo && !solo.includes(k)) continue; const n = MEJORAS[k]?.length ?? 0, a = Math.max(1950, x.desde ?? 1950); lista.push([k, 0, a, x.lado ?? 0, x.nombre, x.texto]); if (n) lista.push([k, n, Math.max(a, MEJORAS[k][n - 1].desde ?? 0, 1965), x.lado ?? 0, `${x.nombre}: todo mejorado`, MEJORAS[k].map((m) => m.nombre).join(' · ')]); }
  if (!solo) for (const [d, t] of [[1, 'Casa tocada'], [2, 'Ruinas']]) lista.push(['altbau', 0, 1946, 0, t, d === 1 ? 'Se repara con ladrillo' : 'Se limpia y se saca ladrillo', d]);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  p.on('pageerror', (e) => console.log('FALLO', e.stack.slice(0, 400))); await p.goto(`${process.argv[3] ?? 'http://localhost:4173/'}berlin.html?prueba`); await p.waitForFunction(() => window.juego, null, { timeout: 40000 });
  await p.evaluate(() => {
    const E = juego.escena, D = E.edificios, V = E.camara.position.constructor, w = 880, h = 700, S = new E.escena.constructor(), sol = E.sol.clone(), cam = E.camara.clone(); juego.U.congela = true;
    sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.position.set(-20, 95, 95); sol.target.position.set(0, 0, 0); sol.intensity = 4.4; sol.color.set('#ffeccb'); const c = sol.shadow.camera; Object.assign(c, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 400 }); c.updateProjectionMatrix(); sol.shadow.normalBias = 0.12; sol.shadow.bias = -0.0004;
    S.add(sol, sol.target, E.escena.children.find((o) => o.isHemisphereLight).clone()); S.background = sol.color.clone().set('#c3cbca'); E.r.shadowMap.enabled = true; E.r.setPixelRatio(1); E.r.setSize(w, h, false); cam.aspect = w / h; cam.fov = 26; cam.near = 1; cam.updateProjectionMatrix();
    window.saca = ([k, mj, a, l, , , d = 0]) => { const g = D.maqueta({ k, mj, d, e: d === 2 ? 3 : 0, a: k === 'altbau' || k === 'loft' ? 1900 : a, l: l === 2 ? 0 : l }, a), A = g.userData.arboles; S.add(g); g.updateMatrixWorld(true); let alto = 0; g.traverse((o) => { if (!o.geometry) return; o.castShadow = o.receiveShadow = true; o.geometry.computeBoundingBox(); alto = Math.max(alto, o.geometry.boundingBox.max.y); }); void A;
      const m = new V(0, alto * 0.42, 0), q = Math.max(82, 42 + alto * 2.3); cam.position.copy(m).add(new V(-0.5, 0.72, 0.8).normalize().multiplyScalar(q)); cam.lookAt(m); cam.updateMatrixWorld(); E.r.setRenderTarget(null); E.r.shadowMap.needsUpdate = true; E.r.render(S, cam); const t = E.r.domElement.toDataURL('image/jpeg', 0.93); S.remove(g); return t; };
  });
  const q = await b.newPage({ viewport: { width: 1080, height: 1800 } });
  for (let i = 0, k = 1; i < lista.length; i += 8, k++) {
    const fotos = []; for (const l of lista.slice(i, i + 8)) fotos.push(await p.evaluate((c) => saca(c), l));
    await q.setContent(`<body style="margin:0;background:#1b1f23;color:#eef0ea;font:600 21px sans-serif;display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:14px;box-sizing:border-box;width:1080px">${fotos.map((f, j) => `<div style="background:#262c31"><div style="position:relative"><img src="${f}" style="width:100%;display:block"><b style="position:absolute;left:0;top:0;background:#3f6f94;padding:6px 14px;font-size:34px">B${i + j + 1}</b></div><div style="padding:8px 12px 12px"><div style="font-size:26px">${lista[i + j][4]}</div><div style="font-weight:400;opacity:.8">${lista[i + j][5]}</div></div></div>`).join('')}</body>`);
    await q.screenshot({ path: join(dir, `berlin-${String(k).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 84, fullPage: true });
  }
  console.log(lista.length, 'modelos'); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
