// Hace las miniaturas del menú de Berlín con los modelos del juego. Antes: npx vite build && npx vite preview --port 4173
// Uso: node tools/miniaturas-berlin.cjs [dirección] [solo estas, separadas por comas]
const { chromium } = require('playwright'), { mkdirSync, writeFileSync } = require('fs'), { join } = require('path');
(async () => {
  const { EDIFICIOS } = await import('../src/berlin/simulacion/catalogo.js'), dir = join(__dirname, '../src/berlin/interfaz/miniaturas'); mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  await p.goto(`${process.argv[2] ?? 'http://localhost:4173/'}berlin.html?prueba`); await p.waitForFunction(() => window.juego, null, { timeout: 40000 });
  await p.evaluate(() => {
    const E = juego.escena, D = E.edificios, V = E.camara.position.constructor, w = 198, h = 144, S = new E.escena.constructor(), sol = E.sol.clone(), cam = E.camara.clone(); juego.U.congela = true;
    sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.position.set(-20, 95, 95); sol.target.position.set(0, 0, 0); sol.intensity = 4.4; sol.color.set('#ffeccb'); const c = sol.shadow.camera; Object.assign(c, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 400 }); c.updateProjectionMatrix(); sol.shadow.normalBias = 0.12; sol.shadow.bias = -0.0004;
    S.add(sol, sol.target, E.escena.children.find((o) => o.isHemisphereLight).clone()); S.background = sol.color.clone().set('#c9d2d0'); E.r.shadowMap.enabled = true; E.r.setPixelRatio(1); E.r.setRenderTarget(null); E.r.setSize(w, h, false); cam.aspect = w / h; cam.fov = 26; cam.near = 1; cam.updateProjectionMatrix();
    window.saca = ([k, mj, a, l, , , d = 0]) => { const g = D.maqueta({ k, mj, d, e: d === 2 ? 3 : 0, a: k === 'altbau' || k === 'loft' ? 1900 : a, l: l === 2 ? 0 : l }, a), A = g.userData.arboles; S.add(g); g.updateMatrixWorld(true); let alto = 0; g.traverse((o) => { if (!o.geometry) return; o.castShadow = o.receiveShadow = true; o.geometry.computeBoundingBox(); alto = Math.max(alto, o.geometry.boundingBox.max.y); }); void A;
      const m = new V(0, alto * 0.42, 0), q = Math.max(74, 46 + alto * 2.1); cam.position.copy(m).add(new V(-0.5, 0.55, 0.8).normalize().multiplyScalar(q)); cam.lookAt(m); cam.updateMatrixWorld(); E.r.setRenderTarget(null); E.r.shadowMap.needsUpdate = true; E.r.render(S, cam); const t = E.r.domElement.toDataURL('image/webp', 0.84); S.remove(g); return t; };
  });
  let n = 0; for (const [k, x] of Object.entries(EDIFICIOS)) { if (process.argv[3] && !process.argv[3].split(',').includes(k)) continue; const t = await p.evaluate((c) => saca(c), [k, 0, Math.max(1950, x.desde ?? 1950), x.lado ?? 0]); writeFileSync(join(dir, `${k}.webp`), Buffer.from(t.split(',')[1], 'base64')); n++; }
  console.log(n, 'miniaturas'); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
