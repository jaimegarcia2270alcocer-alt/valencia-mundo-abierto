// Los tres sitios donde vive una partida.
//  1. El cajón (localStorage): se escribe al instante, pero el navegador tarda hasta dos minutos en pasarlo al disco.
//     Si el móvil cierra la aplicación antes, se pierde. Se usa al cerrar la página y cuando no hay nada mejor.
//  2. La base de datos del navegador (IndexedDB): lo que confirma ya está escrito, aunque maten la aplicación.
//  3. La cuenta de Claude: la misma partida en el móvil y en el ordenador. Solo para quien puede escribir en la página.

const espera = (ms) => new Promise((s) => setTimeout(s, ms));
/** Ninguna espera es eterna: hay navegadores que dejan una petición colgada sin contestar nunca. */
export const conTope = (p, ms, que = 'No contesta') => { let r; return Promise.race([p, new Promise((_, mal) => { r = setTimeout(() => mal(new Error(que)), ms); })]).finally(() => clearTimeout(r)); };

export class Cajon {
  constructor(clave, donde = () => globalThis.localStorage) { this.clave = clave; this.donde = donde; }
  saca(k) { try { return this.donde().getItem(k); } catch { return null; } }
  mete(k, v) { try { this.donde().setItem(k, v); return true; } catch { return false; } }
  /** La partida del cajón. Las de antes de este sistema no llevan ficha: solo el texto. */
  lee() {
    const t = this.saca(this.clave); if (!t) return null; if (!t.startsWith('#2')) return { texto: t };
    const i = t.indexOf('\n'); try { return { ficha: JSON.parse(t.slice(2, i)), texto: t.slice(i + 1) }; } catch { return null; }
  }
  pon(ficha, texto) { return this.mete(this.clave, `#2${JSON.stringify(ficha)}\n${texto}`); }
  /** Quién está jugando a esta ciudad. Si se abre en dos ventanas, solo guarda la última en la que se ha entrado. */
  turno(ses) { const k = `${this.clave}:turno`; return ses ? this.mete(k, ses) : this.saca(k); }
}

export class Base {
  constructor(nombre = 'esto-lo-arreglo-yo', fabrica = () => globalThis.indexedDB) { this.nombre = nombre; this.fabrica = fabrica; this.db = null; }
  async abre() {
    this.abriendo ??= conTope(new Promise((ok, mal) => {
      const q = this.fabrica().open(this.nombre, 1);
      q.onupgradeneeded = () => { q.result.createObjectStore('fichas', { keyPath: 'k' }); q.result.createObjectStore('textos'); };
      q.onsuccess = () => ok(q.result); q.onerror = () => mal(q.error); q.onblocked = () => mal(new Error('Base ocupada'));
    }), 4000, 'La base de datos no abre').then((db) => { db.onversionchange = () => db.close(); db.onclose = () => { this.db = null; }; this.db = db; }).finally(() => { this.abriendo = null; });
    await this.abriendo;
  }
  /** Una operación entera o nada. Con la base ya abierta sale en el acto: al cerrar la página no hay tiempo para más. */
  paso(modo, f) {
    return conTope(new Promise((ok, mal) => {
      const tx = this.db.transaction(['fichas', 'textos'], modo, { durability: 'strict' }); let r = null;
      tx.oncomplete = () => ok(r?.result); tx.onabort = () => mal(tx.error ?? new Error('Guardado a medias')); tx.onerror = () => mal(tx.error);
      r = f(tx.objectStore('fichas'), tx.objectStore('textos')); if (modo === 'readwrite') tx.commit?.();
    }), 8000, 'La base de datos no contesta');
  }
  async haz(modo, f) {
    if (this.db) try { return await this.paso(modo, f); } catch { this.db = null; } // en iPhone la base se cierra sola al volver de otra aplicación
    await this.abre(); return this.paso(modo, f);
  }
  async fichas(ciudad) { return (await this.haz('readonly', (F) => F.getAll())).filter((f) => f.ciudad === ciudad); }
  ficha(k) { return this.haz('readonly', (F) => F.get(k)); }
  texto(k) { return this.haz('readonly', (_, T) => T.get(k)); }
  /** Cada cosa es [ficha, texto]. Van todas juntas o ninguna. */
  pon(cosas) { return this.haz('readwrite', (F, T) => { for (const [f, t] of cosas) { F.put(f); if (t !== undefined) T.put(t, f.k); } }); }
  borra(ks) { return this.haz('readwrite', (F, T) => { for (const k of ks) { F.delete(k); T.delete(k); } }); }
}

// ---- la cuenta ----
const TROZO = 170000; // cada documento de la cuenta admite 256 KB
async function pasa(datos, maquina) { return new Uint8Array(await new Response(new Blob([datos]).stream().pipeThrough(maquina)).arrayBuffer()); }
/** El texto comprimido y en letras: una ciudad de 320 KB se queda en unos 90. */
export async function aprieta(t) {
  if (typeof CompressionStream === 'undefined') return `t${t}`;
  const u = await pasa(t, new CompressionStream('gzip')); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return `z${btoa(s)}`;
}
export async function suelta(z) { if (z[0] === 't') return z.slice(1); const s = atob(z.slice(1)), u = Uint8Array.from(s, (c) => c.charCodeAt(0)); return new TextDecoder().decode(await pasa(u, new DecompressionStream('gzip'))); }

/** La cuenta de quien juega, o null si no ha entrado en Claude o esta página no puede usarla. Cada cual solo ve lo suyo. */
export async function abrirCuenta(ciudad, claude = globalThis.claude) {
  if (!claude?.use) return null;
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), yo = db && (await user?.id?.()); if (!yo) return null;
  const mias = db.collection(`data/users/${yo}`), de = (id) => mias.doc(`${ciudad}-${id}`), parte = (h, g, i) => de(h.id).collection('partes').doc(`${h.ap}-${g}-${i}`), tira = (h, g) => Promise.all(Array.from({ length: h.partes + 1 }, (_, i) => parte(h, g, i).delete().catch(() => {})));
  return {
    /** Avisa cada vez que cambia algo, también si se guarda desde otro aparato. Lo que solo está en la memoria del navegador no cuenta. */
    escucha: (llegan, cae) => mias.where('ciudad', '==', ciudad).onSnapshot((s) => { if (!s.metadata.fromCache) llegan(s.docs.map((d) => structuredClone(d.data()))); }, cae),
    /** Primero los trozos, en un hueco libre; al final la ficha que los señala. Si se corta a la mitad, sigue valiendo la copia anterior. */
    async sube(f, texto, antes) {
      const z = await aprieta(texto), g = antes?.ap === f.ap ? 1 - antes.g : 0, n = Math.ceil(z.length / TROZO), h = { ...f, g, partes: n };
      await Promise.all(Array.from({ length: n }, (_, i) => parte(h, g, i).set({ t: f.t, z: z.slice(i * TROZO, (i + 1) * TROZO) })));
      await de(f.id).set(h); if (antes && antes.ap !== f.ap) for (const k of [0, 1]) tira(antes, k); return h;
    },
    async baja(h) {
      for (let i = 0; i < 4; i++) {
        const l = await Promise.all(Array.from({ length: h.partes }, (_, k) => parte(h, h.g, k).get()));
        if (l.every((s) => s.exists && s.data().t === h.t)) { const texto = await suelta(l.map((s) => s.data().z).join('')); if (texto.length === h.largo) return { ficha: h, texto }; }
        await espera(500 * (i + 1)); const s = await de(h.id).get(); if (s.exists) h = structuredClone(s.data()); // alguien la estaba guardando justo ahora
      }
      throw new Error('La copia de la cuenta no ha llegado entera');
    },
    async borra(h) { await de(h.id).delete(); for (const g of [0, 1]) await tira(h, g); },
  };
}
