// Miniaturas de los edificios: las hace tools/miniaturas.cjs con los modelos del propio juego.
const FOTOS = import.meta.glob('./miniaturas/*.webp', { eager: true, query: '?inline', import: 'default' });
export const miniatura = (k) => FOTOS[`./miniaturas/${k}.webp`];
