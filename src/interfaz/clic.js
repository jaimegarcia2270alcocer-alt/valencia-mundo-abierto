// La barra y los paneles se vuelven a pintar mientras corre el tiempo. Si eso pasa entre apretar y soltar, el botón
// apretado ya no existe y el navegador pierde el clic. Aquí se rescata: se pulsa el botón igual que ha quedado debajo.
const igual = (a, b) => ['a', 'v', 'k'].every((q) => a.dataset[q] === b.dataset[q]);

export function rescatarClics(doc = document) {
  let b = null;
  doc.addEventListener('pointerdown', (e) => { b = e.isPrimary && !e.button ? e.target.closest?.('[data-a]') : null; }, true);
  doc.addEventListener('pointercancel', () => { b = null; }, true);
  doc.addEventListener('pointerup', (e) => {
    const q = b; b = null; if (!q || q.isConnected) return;
    const n = doc.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-a]'); if (n && igual(n, q) && !n.disabled) n.click();
  }, true);
}
