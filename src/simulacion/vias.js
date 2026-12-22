// Por dónde pasan las vías del tren y dónde está el aeropuerto. Trazados aproximados sobre los reales; el aeropuerto está más cerca que el de Manises.
export const VIAS = {
  trengrau: [[-800, -40], [-822, -330], [-560, -800], [150, -1010], [1250, -1010], [2150, -900], [2950, -860]],
  trensur: [[-822, -330], [-880, -900], [-1080, -1650], [-1400, -2650], [-1720, -3600], [-2100, -5200]],
  trencosta: [[2150, -900], [2560, -560], [2660, 100], [2520, 1150], [2300, 2300], [2150, 3300], [1950, 5200]],
};
export const ESTACIONES = { trengrau: [[-800, -60, 0], [2820, -868, 90]], trencosta: [[2612, 420, 4]] };
export const AEROPUERTO = { x: -4700, y: 1750, r: 0.95 };
export const ANCHO_VIA = 11;
/** Lo que ocupa cada obra en el suelo: puntos y ancho. */
const A = AEROPUERTO, pista = (u, v) => [A.x + u * Math.cos(A.r) - v * Math.sin(A.r), A.y + u * Math.sin(A.r) + v * Math.cos(A.r)];
export const SUELO = { ...Object.fromEntries(Object.entries(VIAS).map(([k, l]) => [k, [l, ANCHO_VIA]])), aeropuerto: [[pista(-820, 75), pista(820, 75)], 330] };
