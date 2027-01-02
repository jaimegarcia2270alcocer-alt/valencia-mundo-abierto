// Globos de ayuda: qué es una cifra y de dónde sale. Dentro de un globo hay palabras que abren otro.
// Con ratón salen al pararse encima; con el dedo, al dejarlo puesto un momento o al tocar una palabra subrayada.
// data-g="Título|texto" para una ayuda fija y data-d="clave" para una ficha con sus números.
import { esc } from './formato.js';

const ESPERA = 320, ADIOS = 260, PULSO = 430;

export class Globos {
  /** explica(clave): { t, v, x, filas, pie, dibujo } o nada. palabras: { palabra: clave }. */
  constructor({ explica, palabras = {}, doc = document }) {
    Object.assign(this, { explica, palabras, doc, pila: [], reloj: 0, fin: 0, pulso: null, calla: false });
    const l = Object.keys(palabras).sort((a, b) => b.length - a.length); this.busca = l.length ? new RegExp(`(?<![\\wáéíóúüñç])(${l.join('|')})(?![\\wáéíóúüñç])`, 'g') : null;
    const origen = (e) => e.target.closest?.('[data-d], [data-g]');
    doc.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse' || (!e.clientX && !e.clientY)) return;
      const nivel = this.nivelDe(e.target), b = origen(e), k = b && this.clave(b); clearTimeout(this.reloj);
      if (b && this.pila.some((g) => g.k === k)) { clearTimeout(this.fin); return; }
      if (b) { clearTimeout(this.fin); this.reloj = setTimeout(() => this.abre(b, nivel), this.pila.length && nivel < 0 ? 90 : ESPERA); if (nivel < 0 && this.pila.length) this.fin = setTimeout(() => this.cierra(), ADIOS); return; }
      clearTimeout(this.fin); if (this.pila.length > nivel + 1) this.fin = setTimeout(() => this.cierra(nivel + 1), ADIOS);
    });
    doc.documentElement.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(this.reloj); this.cierra(); });
    doc.addEventListener('pointerdown', (e) => {
      clearTimeout(this.reloj); const nivel = this.nivelDe(e.target), b = origen(e); this.calla = false; this.cierra(nivel + 1);
      if (e.pointerType === 'mouse' || !b) return;
      this.pulso = { x: e.clientX, y: e.clientY, r: setTimeout(() => { this.calla = true; this.abre(b, nivel, true); navigator.vibrate?.(12); }, PULSO) };
    }, true);
    const suelta = (e) => { if (this.pulso && (e.type !== 'pointermove' || Math.hypot(e.clientX - this.pulso.x, e.clientY - this.pulso.y) > 9)) { clearTimeout(this.pulso.r); this.pulso = null; } };
    for (const t of ['pointermove', 'pointerup', 'pointercancel']) doc.addEventListener(t, suelta, true);
    doc.addEventListener('contextmenu', (e) => { if (this.calla || (this.pulso && origen(e))) e.preventDefault(); });
    // después de dejar el dedo puesto no se pulsa el botón; una palabra subrayada se abre con un toque
    doc.addEventListener('click', (e) => {
      if (this.calla) { this.calla = false; e.stopPropagation(); e.preventDefault(); return; }
      const d = e.target.closest?.('dfn[data-d]'); if (d && !this.pila.some((g) => g.k === this.clave(d))) this.abre(d, this.nivelDe(d), e.pointerType !== 'mouse');
    }, true);
    doc.addEventListener('scroll', (e) => { if (this.nivelDe(e.target) < 0) this.cierra(); }, true);
  }
  nivelDe(e) { const g = e?.closest?.('.globo'); return g ? this.pila.findIndex((x) => x.e === g) : -1; }
  clave(b) { return b.dataset.d ?? b.dataset.g; }
  get abierto() { return this.pila.length > 0; }

  cierra(desde = 0) { clearTimeout(this.fin); while (this.pila.length > desde) this.pila.pop().e.remove(); }

  html(b) {
    const k = b.dataset.d, F = k && this.explica(k);
    if (!F) { if (!b.dataset.g) return ''; const [t, x] = b.dataset.g.split('|'); return `<header><b>${esc(t)}</b></header>${x ? `<p>${esc(x)}</p>` : ''}`; }
    return `<header><b>${esc(F.t)}</b>${F.v !== undefined ? `<strong>${F.v}</strong>` : ''}</header>${F.x ? `<p>${F.x}</p>` : ''}${F.filas?.length ? `<ul>${F.filas.map(([n, v, c, d]) => `<li class="${c ?? ''}"><span>${d ? `<dfn data-d="${d}">${n}</dfn>` : n}</span><b>${v}</b></li>`).join('')}</ul>` : ''}${F.dibujo ?? ''}${F.pie ? `<small>${F.pie}</small>` : ''}`;
  }

  abre(b, nivel = -1, dedo = false) {
    const q = b.isConnected ? b : b.id ? this.doc.getElementById(b.id) : b.dataset.d ? this.doc.querySelector(`[data-d="${b.dataset.d}"]`) : null, h = q && this.html(q); if (!h) return;
    this.cierra(nivel + 1);
    const e = this.doc.createElement('div'); e.className = 'globo'; e.setAttribute('role', 'tooltip'); e.innerHTML = h; this.doc.body.append(e);
    const g = { e, k: this.clave(q), b: q, dedo }; this.pila.push(g); this.marca(e, [q.dataset.d, ...this.pila.map((x) => x.k)]); this.coloca(g);
  }
  coloca({ e, b, dedo }) {
    const r = b.getBoundingClientRect(), w = e.offsetWidth, h = e.offsetHeight, abajo = innerHeight - r.bottom - 10, sube = h > abajo && r.top > abajo;
    e.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2))}px`; e.style.top = `${Math.max(8, Math.min(innerHeight - h - 8, sube ? r.top - h - (dedo ? 16 : 7) : r.bottom + (dedo ? 14 : 7)))}px`;
  }
  /** Con el tiempo corriendo, las cifras del globo abierto también cambian. */
  refresca() {
    for (const g of this.pila) { if (!g.b.dataset.d) continue; const h = this.html(g.b); if (h && h !== g.h) { g.h = h; g.e.innerHTML = h; this.marca(g.e, this.pila.map((x) => x.k)); } }
  }

  /** Subraya en un texto las palabras que tienen ficha, una vez cada una. */
  marca(raiz, menos = []) {
    if (!this.busca || !raiz) return;
    const ya = new Set(menos), w = this.doc.createTreeWalker(raiz, 4, { acceptNode: (n) => (n.data.trim().length > 2 && !n.parentElement.closest('button, h1, h2, h3, h4, dfn, label, textarea, svg, a, header, figcaption, th, .titular') ? 1 : 2) }), l = [];
    while (w.nextNode()) l.push(w.currentNode);
    for (const n of l) {
      let t = n; this.busca.lastIndex = 0;
      for (const m of [...n.data.matchAll(this.busca)].reverse()) { const d = this.palabras[m[1]]; if (ya.has(d)) continue; ya.add(d); const fin = t.splitText(m.index), a = this.doc.createElement('dfn'); fin.splitText(m[1].length); a.dataset.d = d; a.textContent = m[1]; fin.replaceWith(a); }
    }
  }
}
