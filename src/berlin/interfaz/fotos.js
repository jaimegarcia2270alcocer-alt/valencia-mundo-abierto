// Fotos de archivo, recortadas y pasadas a blanco y negro con tools de fuera del juego. Autores y licencias: creditos.js y docs/BERLIN.md.
import { CREDITOS } from './creditos.js';
const F = Object.fromEntries(Object.entries(import.meta.glob('./fotos/*.webp', { query: '?url', import: 'default', eager: true })).map(([k, u]) => [k.slice(8, -5), u]));
export const deArchivo = (k) => F[k];
const R = Object.fromEntries(Object.entries(import.meta.glob('./retratos/*.webp', { query: '?url', import: 'default', eager: true })).map(([k, u]) => [k.slice(11, -5), u]));
/** Retrato de archivo de una persona real. */
export const retratoDe = (k) => R[k];
/** Qué foto le va a cada suceso del juego, si hay alguna. */
const DE = { invierno: 'trummerbahn', arranque: 'trummerfrau', 'arranque-e': 'trummerbahn', bloqueo: 'avion', 'bloqueo-e': 'luftlager', 'fin-bloqueo': 'levanta', rda: 'gdr49', marienfelde: 'marienfelde', avenida: 'avenida', octubre: 'alex89', junio: 'junio53', 'junio-o': 'junio53', sangria: 'marienfelde', 'muro-e': 'muro61', 'muro-o': 'muro62', tapiar: 'muro62', tanques: 'charlie', kennedy: 'kennedyb', 'palacio-r': 'palast', noche: 'muro89', marshall: 'marshall', universidad: '', pases63: 'pases63', torre: 'torre69', praga: '' };
export const fotoSuceso = (id) => F[DE[id]];
/** De qué año es la foto de un suceso y quién la hizo. */
export const pieDe = (id) => { const c = F[DE[id]] && CREDITOS.find((q) => q[0] === DE[id]); return c ? `Foto de archivo${c[4] ? ` de ${c[4]}` : ''} · ${c[2]} · ${c[3]}` : ''; };
