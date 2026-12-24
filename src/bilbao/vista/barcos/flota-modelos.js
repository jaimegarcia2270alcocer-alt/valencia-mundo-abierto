// De un tipo y una casa armadora a las geometrías ya hechas, con tres distancias y las velas aparte. Se guardan para no repetirlas.
import { Modelo } from './modelo.js';
import { bergantin, bote, gabarra, goleta, trainera, velasBergantin, velasGoleta } from './veleros.js';
import { crucero, draga, ganguil, pasaje, pesquero, remolcador, vapor } from './vapores.js';
import { carguero20, carguero50, granelero, petrolero, portacontenedores, trasatlantico } from './modernos.js';
import { NAVIERAS } from '../../simulacion/barcos.js';
export const HACER = { bote, trainera, gabarra, goleta, bergantin, vapor, remolcador, draga, ganguil, pasaje, pesquero, crucero, trasatlantico, carguero20, carguero50, petrolero, granelero, portacontenedores };
const VELAS = { goleta: velasGoleta, bergantin: velasBergantin }, hechas = new Map();
export const conVelas = (tipo) => !!VELAS[tipo];
const una = (k, f) => { let g = hechas.get(k); if (!g) hechas.set(k, g = f()); return g; };
export function casco(tipo, casa, fino, x = {}) { const N = typeof casa === 'string' ? NAVIERAS[casa] : casa; return una(`${tipo},${typeof casa === 'string' ? casa : JSON.stringify(casa)},${fino},${JSON.stringify(x)}`, () => { const m = new Modelo(fino), F = HACER[tipo](m, N, x), g = m.geometria(); g.userData.formas = F; return g; }); }
export const velas = (tipo, fino, izadas) => una(`velas,${tipo},${fino},${izadas}`, () => { const m = new Modelo(fino); VELAS[tipo](m, izadas); return m.geometria(); });
export const guardadas = () => hechas.size;
