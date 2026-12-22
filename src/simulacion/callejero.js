// Nombres de calles y de tiendas. Las calles se bautizan solas al construirlas, y la que sigue recta conserva el nombre.
const NOMBRES = ['de la Sedera', 'dels Fusters', "de l'Olivereta", 'del Garrofer', 'de Favara', 'dels Boters', 'de Xàtiva', 'de la Barraca', 'dels Llauradors', 'del Forn', 'de Morella', 'de la Sèquia', 'dels Corders', "d'Alzira", 'del Taronger', 'de les Moreres', 'de Cullera', 'dels Ferrers', "de l'Escola", 'de Llíria', 'del Pou Nou', 'de la Figuera', 'de Sueca', 'dels Terrissers', 'del Molí', 'de Dénia', 'de la Lluna', 'de Gandia', 'dels Obrers', 'del Safareig', 'de Requena', 'de la Palmera', "d'Alcoi", 'dels Teixidors', "de l'Horta", 'de Vinaròs', 'del Mussol', 'de Bocairent', 'dels Pintors', 'de la Sénia', 'de Borriana', 'del Romer', 'dels Cistellers', 'de Rovella', 'de Nules', 'de la Nit', "d'Ontinyent", 'del Fumeral', 'de Mestalla', 'dels Sabaters', 'del Vent de Ponent', 'de Carcaixent', "de l'Ametler", 'de Rascanya', 'dels Vidriers', 'de Bunyol', 'de la Mare Vella', 'de Tormos', 'dels Matalafers', 'de Xelva', 'del Rellotge', 'de Peníscola', 'de les Granotes', 'dels Cadirers', 'de Benàger', "d'Utiel", 'del Cànter', 'de Faitanar', 'dels Carreters', 'de Vila-real', 'del Raïm', "d'Elx", 'de la Bassa', 'dels Argenters', "d'Oriola", 'del Gall', "d'Altea", 'de la Fumera Alta', 'dels Paraires', 'de Xàbia', "de l'Arròs", 'de Calp', 'del Tramvia', 'dels Esparters', "d'Onda", 'de la Neu', "d'Albaida", 'del Llimoner', 'dels Cuiners', "d'Ademús", 'de la Cansalada', 'de Benicarló', 'del Darrer Bus', 'dels Fideuers', 'de la Clau', 'del Sogre', 'de la Migdiada', 'dels Quatre Gats', 'de la Cassalla', 'del Cunyat'];
const VIA = ['', 'Carrer', 'Avinguda', 'Gran Via', 'Carrer'];

export function bautizar(red) {
  const nuevos = [...red.tramos.values()].filter((t) => t.tipo && !t.nombre); if (!nuevos.length) return;
  const usados = new Set([...red.tramos.values()].map((t) => t.nombre).filter(Boolean).map((n) => n.replace(/^(Carrer|Avinguda|Gran Via) /, ''))), rumbo = (t, n) => { const a = red.nodos.get(n), b = red.nodos.get(t.a === n ? t.b : t.a); return Math.atan2(b.y - a.y, b.x - a.x); };
  for (const t0 of nuevos) {
    if (t0.nombre) continue;
    // sigue recto por los dos lados: si alguien ya tiene nombre, se hereda; si no, todos estrenan el mismo
    const cadena = [t0], visto = new Set([t0.id]); let nombre = '';
    for (const lado of ['a', 'b']) for (let t = t0, n = t0[lado], pasos = 0; pasos < 60; pasos++) {
      const r = rumbo(t, n), o = red.nodos.get(n).tramos.map((i) => red.tramos.get(i)).filter((q) => q.id !== t.id && q.tipo && !visto.has(q.id)).map((q) => [Math.abs(Math.PI - Math.abs(Math.atan2(Math.sin(rumbo(q, n) - r), Math.cos(rumbo(q, n) - r)))), q]).sort((x, y) => x[0] - y[0])[0];
      if (!o || o[0] > (red.nodos.get(n).tramos.length === 2 ? 1 : 0.35)) break;
      t = o[1]; visto.add(t.id); if (t.nombre) { nombre ||= t.nombre; break; } cadena.push(t); n = t.a === n ? t.b : t.a;
    }
    if (!nombre) { let k = usados.size % NOMBRES.length; for (let i = 0; i < NOMBRES.length && usados.has(NOMBRES[k]); i++) k = (k + 1) % NOMBRES.length; const vuelta = usados.has(NOMBRES[k]) ? ` ${2 + Math.floor(usados.size / NOMBRES.length)}` : ''; nombre = `${VIA[Math.max(...cadena.map((t) => (t.tipo === 4 ? 1 : t.tipo)))]} ${NOMBRES[k]}${vuelta}`; usados.add(NOMBRES[k] + vuelta); }
    for (const t of cadena) t.nombre = nombre;
  }
}

const APELLIDOS = ['Ferrandis', 'Peris', 'Marzal', 'Tronch', 'Alapont', 'Senent', 'Lluch', 'Bonet', 'Escrig', 'Moliner', 'Roselló', 'Sorribes', 'Baixauli', 'Almenar', 'Gimeno', 'Carbonell', 'Tarazona', 'Orts', 'Palop', 'Vanaclocha'];
const PILA = ['Paquita', 'Vicent', 'Maruja', 'Manolo', 'Empar', 'Ximo', 'Conchín', 'Pepe', 'Remedios', 'Nelo', 'Lola', 'Batiste'];
const RAMO = [
  [1964, ['Ultramarinos', 'Mercería', 'Bar', 'Horchatería', 'Zapatería', 'Lechería', 'Bodega', 'Droguería', 'Barbería', 'Forn']], [1980, ['Videoclub', 'Bar', 'Autoservicio', 'Boutique', 'Recreativos', 'Ferretería', 'Cafetería', 'Forn', 'Electrodomésticos', 'Peluquería']],
  [2000, ['Locutorio', 'Bar', 'Inmobiliaria', 'Bazar', 'Franquicia de', 'Gimnasio', 'Clínica dental', 'Forn', 'Informática', 'Peluquería']], [2015, ['Bar', 'Café de especialidad', 'Uñas', 'Reparación de móviles', 'Cooperativa', 'Bicicletas', 'Frutería', 'Barbería', 'Estanco', 'Forn']],
];
/** El rótulo de una tienda. Sale de su número y del año: con las décadas, el ultramarinos acaba siendo un locutorio. */
export function rotulo(p, anyo) {
  const k = (p.id * 2654435761) >>> 0, epoca = RAMO.filter(([a]) => a <= anyo - (k % 9)).at(-1) ?? RAMO[0], r = epoca[1][(k >>> 5) % 10], quien = (k >>> 9) % 3 ? APELLIDOS[(k >>> 11) % APELLIDOS.length] : PILA[(k >>> 11) % PILA.length];
  return `${r} ${quien}`;
}
