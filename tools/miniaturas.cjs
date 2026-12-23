// Hace las miniaturas del menú con los modelos del juego. Antes: npx vite build && npx vite preview --port 4173
// Uso: node tools/miniaturas.cjs [dirección]. Hace falta Playwright.
const { chromium } = require('playwright'), { writeFileSync } = require('fs'), { join } = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  await p.goto(`${process.argv[2] ?? 'http://localhost:4173/'}?prueba`); await p.waitForFunction(() => window.juego, null, { timeout: 40000 });
  const fotos = await p.evaluate(() => {
    const v = juego.juego.vista, E = v.edificios, lista = {};
    for (const s of ['pozo', 'deposito', 'bombeo', 'caseta', 'subestacion', 'termica', 'escuela', 'ambulatorio', 'parque', 'mercado', 'politecnica', 'acequia', 'potabilizadora', 'depuradora', 'desaladora', 'salto', 'incineradora', 'molino', 'gas', 'solar', 'biblioteca', 'deporte', 'hospital', 'bomberos', 'tanque', 'inundable', 'enlace', 'nuclear', 'marina', 'termosolar', 'fusion', 'laboratorio', 'parquec', 'socorro', 'materno', 'clinica', 'mental', 'residencia', 'universitario', 'guarderia', 'oficios', 'instituto', 'adultos', 'conservatorio', 'barrio', 'comisaria', 'juzgado', 'colocacion', 'hacienda', 'correos', 'aparcamiento', 'camping', 'estadio', 'casino', 'congresos', 'datos']) lista[s] = { z: 5, sv: s };
    for (const n of [1, 2, 3]) { for (const e of [0, 1, 2, 3]) lista[`z1-${n}-${e}`] = { z: 1, n, e, s: 2 + n, t: 4 }; lista[`z2-${n}`] = { z: 2, n }; lista[`z3-${n}`] = { z: 3, n, c: 1 }; lista[`z6-${n}`] = { z: 6, n }; }
    lista.z4 = { z: 4, c: 1, s: 11 };
    const w = 198, h = 144, escena = new v.escena.constructor(), luz = v.sol.clone(), cam = v.camara.clone(), V = v.camara.position.constructor, out = {};
    luz.castShadow = false; luz.position.set(-20, 80, 95); luz.target.position.set(0, 0, 0); luz.intensity *= 1.35; escena.add(luz, luz.target, v.escena.children.find((o) => o.isHemisphereLight).clone());
    escena.background = v.sol.color.clone().set('#cfe0d0'); luz.color.set('#ffe9c4'); luz.intensity = 4.4; v.ambiente.poner = () => {};
    v.r.setPixelRatio(1); v.r.setSize(w, h, false); cam.aspect = w / h; cam.fov = 26; cam.near = 1; cam.updateProjectionMatrix();
    for (const [k, como] of Object.entries(lista)) {
      const g = E.maqueta(como); escena.add(g); g.updateMatrixWorld(true);
      let alto = 0; g.traverse((o) => { if (!o.geometry) return; o.geometry.computeBoundingBox(); const c = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); alto = Math.max(alto, c.max.y); });
      const m = new V(0, alto * 0.42, 0), d = Math.max(74, 50 + alto * 2.1); // de frente y un poco de lado, desde la calle
      cam.position.copy(m).add(new V(-0.5, 0.52, 0.8).normalize().multiplyScalar(d)); cam.lookAt(m); cam.updateMatrixWorld();
      v.r.setRenderTarget(null); v.r.render(escena, cam); out[k] = v.r.domElement.toDataURL('image/webp', 0.82); escena.remove(g);
    }
    return out;
  });
  for (const [k, t] of Object.entries(fotos)) writeFileSync(join(__dirname, '../src/interfaz/miniaturas', `${k}.webp`), Buffer.from(t.split(',')[1], 'base64'));
  console.log(Object.keys(fotos).length, 'miniaturas'); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
