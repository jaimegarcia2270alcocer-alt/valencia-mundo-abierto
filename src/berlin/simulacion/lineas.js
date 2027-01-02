// Las líneas de metro (U) y de tren elevado (S) que cruzan el plano, con lo que les pasó: el túnel inundado, el corte de 1961,
// las estaciones por las que se pasaba sin parar y las líneas nuevas del Oeste. Solo informa: no cambia la partida.
// Las paradas están puestas por su situación real, a ojo de unos treinta metros, y con los nombres de hoy. Fuentes, en docs/BERLIN.md.
import { cuando as c } from './tiempo.js';

/** nombre: [latitud, longitud, 1 si es del Este]. */
const SITIO = {
  'Savignyplatz': [52.5053, 13.3190], 'Zoologischer Garten': [52.5072, 13.3325], 'Tiergarten': [52.5141, 13.3363], 'Bellevue': [52.5199, 13.3470], 'Lehrter Bahnhof': [52.5251, 13.3690], 'Friedrichstraße': [52.5203, 13.3870, 1], 'Hackescher Markt': [52.5225, 13.4022, 1], 'Alexanderplatz': [52.5215, 13.4112, 1], 'Jannowitzbrücke': [52.5148, 13.4180, 1], 'Ostbahnhof': [52.5103, 13.4349, 1], 'Warschauer Straße': [52.5055, 13.4491, 1], 'Ostkreuz': [52.5030, 13.4693, 1],
  'Gesundbrunnen': [52.5486, 13.3885], 'Humboldthain': [52.5448, 13.3793], 'Nordbahnhof': [52.5320, 13.3885, 1], 'Oranienburger Straße': [52.5252, 13.3929, 1], 'Unter den Linden': [52.5166, 13.3809, 1], 'Potsdamer Platz': [52.5096, 13.3760, 1], 'Anhalter Bahnhof': [52.5034, 13.3820], 'Yorckstraße': [52.4920, 13.3710],
  'Seestraße': [52.5505, 13.3520], 'Leopoldplatz': [52.5464, 13.3593], 'Wedding': [52.5427, 13.3660], 'Reinickendorfer Straße': [52.5400, 13.3702], 'Schwartzkopffstraße': [52.5355, 13.3770, 1], 'Naturkundemuseum': [52.5312, 13.3820, 1], 'Oranienburger Tor': [52.5252, 13.3876, 1], 'Französische Straße': [52.5148, 13.3892, 1], 'Stadtmitte': [52.5115, 13.3900, 1], 'Kochstraße': [52.5061, 13.3905], 'Hallesches Tor': [52.4978, 13.3911], 'Mehringdamm': [52.4937, 13.3882], 'Platz der Luftbrücke': [52.4853, 13.3861], 'Paradestraße': [52.4782, 13.3861],
  'Voltastraße': [52.5419, 13.3929], 'Bernauer Straße': [52.5379, 13.3963, 1], 'Rosenthaler Platz': [52.5299, 13.4014, 1], 'Weinmeisterstraße': [52.5255, 13.4053, 1], 'Heinrich-Heine-Straße': [52.5108, 13.4162, 1], 'Moritzplatz': [52.5037, 13.4106], 'Kottbusser Tor': [52.4991, 13.4180], 'Schönleinstraße': [52.4932, 13.4223], 'Hermannplatz': [52.4869, 13.4248], 'Boddinstraße': [52.4798, 13.4258],
  'Wittenbergplatz': [52.5020, 13.3430], 'Nollendorfplatz': [52.4994, 13.3538], 'Bülowstraße': [52.4976, 13.3626], 'Gleisdreieck': [52.4997, 13.3743], 'Mohrenstraße': [52.5116, 13.3843, 1], 'Hausvogteiplatz': [52.5134, 13.3955, 1], 'Spittelmarkt': [52.5115, 13.4030, 1], 'Märkisches Museum': [52.5121, 13.4103, 1], 'Klosterstraße': [52.5172, 13.4124, 1], 'Rosa-Luxemburg-Platz': [52.5283, 13.4105, 1], 'Senefelderplatz': [52.5327, 13.4126, 1], 'Eberswalder Straße': [52.5413, 13.4122, 1], 'Schönhauser Allee': [52.5494, 13.4141, 1],
  'Kurfürstenstraße': [52.4998, 13.3616], 'Möckernbrücke': [52.4990, 13.3833], 'Prinzenstraße': [52.4983, 13.4065], 'Görlitzer Bahnhof': [52.4992, 13.4277], 'Schlesisches Tor': [52.5011, 13.4418],
  'Schillingstraße': [52.5204, 13.4218, 1], 'Strausberger Platz': [52.5180, 13.4327, 1], 'Weberwiese': [52.5166, 13.4434, 1], 'Frankfurter Tor': [52.5159, 13.4540, 1], 'Samariterstraße': [52.5147, 13.4649, 1],
  'Amrumer Straße': [52.5422, 13.3494], 'Westhafen': [52.5362, 13.3436], 'Birkenstraße': [52.5322, 13.3412], 'Turmstraße': [52.5258, 13.3417], 'Hansaplatz': [52.5180, 13.3421], 'Kurfürstendamm': [52.5038, 13.3315], 'Spichernstraße': [52.4964, 13.3307],
  'Gneisenaustraße': [52.4913, 13.3957], 'Südstern': [52.4893, 13.4078], 'Rathaus Neukölln': [52.4812, 13.4350], 'Kleistpark': [52.4904, 13.3600], 'Eisenacher Straße': [52.4894, 13.3503], 'Bayerischer Platz': [52.4886, 13.3401],
};
/** pasa: cruza bajo el Este y, con el Muro, no para. desde: cuándo se estrena (la línea entera o, con un número delante, desde esa parada). */
export const LINEAS = [
  { id: 'S', clase: 's', color: '#3f9a57', nombre: 'Tren elevado, este a oeste', p: ['Savignyplatz', 'Zoologischer Garten', 'Tiergarten', 'Bellevue', 'Lehrter Bahnhof', 'Friedrichstraße', 'Hackescher Markt', 'Alexanderplatz', 'Jannowitzbrücke', 'Ostbahnhof', 'Warschauer Straße', 'Ostkreuz'], corte: 'Friedrichstraße' },
  { id: 'S Norte-Sur', clase: 's', color: '#7fb35a', nombre: 'Tren bajo tierra, norte a sur', pasa: 1, agua: ['Nordbahnhof', 'Oranienburger Straße', 'Friedrichstraße', 'Unter den Linden', 'Potsdamer Platz', 'Anhalter Bahnhof'], p: ['Gesundbrunnen', 'Humboldthain', 'Nordbahnhof', 'Oranienburger Straße', 'Friedrichstraße', 'Unter den Linden', 'Potsdamer Platz', 'Anhalter Bahnhof', 'Yorckstraße'] },
  { id: 'U1', clase: 'u', color: '#7dad4c', nombre: 'Metro sobre pilares', p: ['Wittenbergplatz', 'Nollendorfplatz', 'Kurfürstenstraße', 'Gleisdreieck', 'Möckernbrücke', 'Hallesches Tor', 'Prinzenstraße', 'Kottbusser Tor', 'Görlitzer Bahnhof', 'Schlesisches Tor', 'Warschauer Straße'] },
  { id: 'U2', clase: 'u', color: '#d8492f', nombre: 'Metro del centro', p: ['Zoologischer Garten', 'Wittenbergplatz', 'Nollendorfplatz', 'Bülowstraße', 'Gleisdreieck', 'Potsdamer Platz', 'Mohrenstraße', 'Stadtmitte', 'Hausvogteiplatz', 'Spittelmarkt', 'Märkisches Museum', 'Klosterstraße', 'Alexanderplatz', 'Rosa-Luxemburg-Platz', 'Senefelderplatz', 'Eberswalder Straße', 'Schönhauser Allee'] },
  { id: 'U5', clase: 'u', color: '#a06a45', nombre: 'Metro de la avenida grande', p: ['Alexanderplatz', 'Schillingstraße', 'Strausberger Platz', 'Weberwiese', 'Frankfurter Tor', 'Samariterstraße'] },
  { id: 'U6', clase: 'u', color: '#8f76b8', nombre: 'Metro de norte a sur', pasa: 1, p: ['Seestraße', 'Leopoldplatz', 'Wedding', 'Reinickendorfer Straße', 'Schwartzkopffstraße', 'Naturkundemuseum', 'Oranienburger Tor', 'Friedrichstraße', 'Französische Straße', 'Stadtmitte', 'Kochstraße', 'Hallesches Tor', 'Mehringdamm', 'Platz der Luftbrücke', 'Paradestraße'] },
  { id: 'U7', clase: 'u', color: '#4fa3c7', nombre: 'Metro del sur', p: ['Bayerischer Platz', 'Eisenacher Straße', 'Kleistpark', 'Yorckstraße', 'Möckernbrücke', 'Mehringdamm', 'Gneisenaustraße', 'Südstern', 'Hermannplatz', 'Rathaus Neukölln'], tarde: [[4, c(1971, 1, 29)], [5, c(1966, 2, 26)]] },
  { id: 'U8', clase: 'u', color: '#3f66a8', nombre: 'Metro del Wedding a Neukölln', pasa: 1, p: ['Gesundbrunnen', 'Voltastraße', 'Bernauer Straße', 'Rosenthaler Platz', 'Weinmeisterstraße', 'Alexanderplatz', 'Jannowitzbrücke', 'Heinrich-Heine-Straße', 'Moritzplatz', 'Kottbusser Tor', 'Schönleinstraße', 'Hermannplatz', 'Boddinstraße'] },
  { id: 'U9', clase: 'u', color: '#d68a2e', nombre: 'Metro nuevo del Oeste', desde: c(1961, 8, 28), p: ['Leopoldplatz', 'Amrumer Straße', 'Westhafen', 'Birkenstraße', 'Turmstraße', 'Hansaplatz', 'Zoologischer Garten', 'Kurfürstendamm', 'Spichernstraße'] },
];
const SECO = c(1947, 11, 16), PUENTE = 48;
/** Dónde cae una parada en el plano del juego. */
export const lugar = (n) => { const [la, lo, e] = SITIO[n]; return { x: (lo - 13.3777) * 21676.8, y: (la - 52.5163) * 35622.4, este: e ? 1 : 0 }; };
const MURO = (P) => !P.unida && P.muro === 1;
/** Cuándo existe la parada i de una línea. */
const estrena = (L, i) => Math.max(L.desde ?? 0, ...(L.tarde ?? []).filter(([n]) => i < n).map(([, m]) => m), 0);
/** Cómo está una parada en una línea: sin (no existe aún), agua, fantasma (se pasa sin parar), cerrada, paso (solo para cruzar) o abierta. */
export function parada(P, L, i) {
  const n = L.p[i], s = lugar(n); if (P.mes < estrena(L, i)) return 'sin'; if (L.agua?.includes(n) && P.mes < SECO) return 'agua';
  if (!P.unida && !MURO(P)) return 'abierta'; const tarde = P.unida && P.mes - P.unida.desde < PUENTE;
  if (L.id === 'U2' && n === 'Potsdamer Platz' && (MURO(P) || (tarde && P.m.muro !== undefined))) return 'cerrada'; if (L.id === 'U1' && s.este && (MURO(P) || (tarde && P.m.muro !== undefined))) return 'cerrada';
  if (MURO(P)) { if (n === 'Friedrichstraße') return 'paso'; if (L.pasa && s.este) return 'fantasma'; } return 'abierta';
}
/** El trozo entre la parada i y la siguiente: sin, agua, cortado, pasa (sin parar en alguna punta) o va. */
export function trozo(P, L, i) {
  const a = parada(P, L, i), b = parada(P, L, i + 1), A = lugar(L.p[i]), B = lugar(L.p[i + 1]); if (a === 'sin' || b === 'sin') return 'sin'; if (a === 'agua' || b === 'agua') return 'agua'; if (a === 'cerrada' || b === 'cerrada') return 'cortado';
  if (MURO(P) && A.este !== B.este && !L.pasa && L.p[i] !== L.corte && L.p[i + 1] !== L.corte) return 'cortado'; return a === 'fantasma' || b === 'fantasma' ? 'pasa' : 'va';
}
/** Todas las paradas, una vez cada una, con las líneas que pasan y lo mejor que se puede decir de ellas. */
export function paradas(P) {
  const M = new Map(); for (const L of LINEAS) L.p.forEach((n, i) => { const e = parada(P, L, i); if (e === 'sin') return; const q = M.get(n) ?? M.set(n, { n, ...lugar(n), l: [] }).get(n); q.l.push({ L, e }); });
  return [...M.values()].map((q) => ({ ...q, clase: q.l.some((x) => x.L.clase === 's') ? (q.l.some((x) => x.L.clase === 'u') ? 'su' : 's') : 'u', e: ['paso', 'abierta', 'fantasma', 'cerrada', 'agua'].find((e) => q.l.some((x) => x.e === e)) }));
}
/** Avenidas por las que va el tranvía: hacen falta cocheras de ese lado, y el Oeste lo quitó en octubre de 1967. */
export function tranvias(P) {
  const tiene = [0, 1].map((k) => (P.A[k].tranvia > 0 || (!!P.unida && P.A[1 - k].tranvia > 0)) && (k === 1 || P.mes < c(1967, 10, 2))); return [...P.red.tramos.values()].filter((t) => (t.tipo === 2 || t.tipo === 3) && tiene[t.l ?? 0]);
}
