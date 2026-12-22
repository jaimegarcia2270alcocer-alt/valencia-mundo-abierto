// Empresas con nombre. «real»: solo se cuentan hechos documentados; su efecto en el juego siempre es inventado.
export const EMPRESAS = {
  sanchis: { nombre: 'Naranjas Sanchis', dueno: 'Batiste Sanchis, exportador', tipo: 'inventado', pob: 700, dinero: 220, m: { mundo_naranja: 1.08 }, g: { huerta: 4 }, efecto: 'Tu naranja se vende fuera un 8 % más cara.', texto: 'Se sabe de memoria el precio de la caja en Hamburgo. Quiere un almacén junto al camino.' },
  ferrando: { nombre: 'Transportes Ferrando', dueno: 'Asunción Ferrando, camionera y jefa', tipo: 'inventado', pob: 1100, dinero: 380, m: { carga: 1.35 }, g: { empresa: 3 }, efecto: 'Los camiones llevan un 35 % más de carga.', texto: 'Empezó con el camión de su padre. Ahora tiene once y ninguna paciencia.' },
  lladro: { nombre: 'Lladró', dueno: 'los hermanos Lladró', tipo: 'real', pob: 1700, dinero: 450, m: { turismo: 14, mundo_azulejo: 1.06 }, g: { comercio: 4, vecinos: 2 }, efecto: 'Atrae visitantes, y la cerámica de la Zona se vende algo mejor fuera.', texto: 'Tres hermanos de Almàssera que cuecen figuras de porcelana.', real: 'Juan, José y Vicente Lladró empezaron en Almàssera en 1953. En 1969 se inauguró su ciudad de la porcelana en Tavernes Blanques.' },
  belloch: { nombre: 'Hermanos Belloch, S. A.', dueno: 'los hermanos Belloch, constructores', tipo: 'inventado', pob: 1400, dinero: 100, m: { obras: 1.22, sospecha: 0.8 }, g: { empresa: 6, vecinos: -3 }, efecto: 'Las obras van un 22 % más rápidas. La corrupción sube cada mes.', texto: 'Construyen antes de que se seque el plano. Y siempre invitan ellos.' },
  naviera: { nombre: 'Naviera Llevantina', dueno: 'Consuelo Marí, armadora', tipo: 'inventado', pob: 3200, cap: 'puerto', dinero: 900, m: { flete: 0.7, puerto: 1.1 }, g: { comercio: 3, empresa: 3 }, efecto: 'Las líneas del puerto cuestan un 30 % menos al mes.', texto: 'Heredó dos barcos oxidados y los ha hecho rentables. No sonríe en las fotos.' },
  carnicas: { nombre: 'Cárnicas Roig', dueno: 'Francisco Roig y Trinidad Alfonso', tipo: 'real', pob: 2600, dinero: 520, m: { compra: 0.97, demandaT: 5 }, g: { comercio: 2, huerta: 2 }, efecto: 'La compra sale un 3 % más barata.', texto: 'Una familia con carnicerías que quiere crecer.', real: 'De este grupo familiar nació Mercadona en 1977.' },
  mercadona: { nombre: 'Mercadona', dueno: 'la familia Roig', tipo: 'real', desde: 1977, pide: 'carnicas', pob: 5000, dinero: 900, m: { compra: 0.94, ventas: 1.03 }, g: { vecinos: 5, comercio: -7 }, efecto: 'La compra sale un 6 % más barata. Las tiendas pequeñas se enfadan.', texto: 'Quieren abrir supermercados en los barrios.', real: 'Mercadona nació en 1977. En 1981 Juan Roig y sus hermanos se la compraron a sus padres: tenía ocho tiendas de unos 300 metros cuadrados.' },
  ford: { nombre: 'Ford', dueno: 'Henry Ford II', tipo: 'real', desde: 1973, pob: 7000, hecho: 'trensur', dinero: 5200, m: { demandaT: 34, mundo_maquina: 1.2, empleo: 1.35, gasto: 70 }, g: { empresa: 14, vecinos: 8, eeuu: 10, huerta: -8 }, efecto: 'Miles de puestos y mucha más industria. Les perdonas impuestos: 70.000 pts al mes.', texto: 'La fábrica más grande que se ha visto por aquí. Piden suelo, tren y silencio sindical.', real: 'Ford eligió Almussafes. La primera piedra se puso en marzo de 1974, con Henry Ford II, y el primer Fiesta salió en octubre de 1976.' },
  estudio: { nombre: 'Estudi Pilar Montalt', dueno: 'Pilar Montalt, diseñadora', tipo: 'inventado', desde: 1980, pob: 6000, dinero: 700, m: { mundo_mueble: 1.14, mundo_seda: 1.1 }, g: { catalunya: 3, europa: 4 }, efecto: 'Muebles y seda se venden fuera entre un 10 y un 14 % más caros.', texto: 'Sillas que salen en revistas de Milán. En casa de su madre no quieren ninguna.' },
};
export function pegaEmpresa(P, k) {
  const E = EMPRESAS[k];
  if (P.empresas.includes(k)) return 'Ya está aquí';
  if (E.desde && P.anyo() < E.desde) return `Desde ${E.desde}`;
  if (P.pob < E.pob) return `Con ${E.pob.toLocaleString('es', { useGrouping: 'always' })} vecinos`;
  if (E.pide && !P.empresas.includes(E.pide)) return `Antes: ${EMPRESAS[E.pide].nombre}`;
  if (E.cap && !P.abierto(E.cap)) return 'Cuando se abran las líneas del puerto';
  if (E.hecho && !P.hechos.includes(E.hecho)) return 'Hace falta tren hasta Madrid';
  return P.dinero < E.dinero ? 'Te falta dinero' : P.puntos.desarrollo < 6 ? 'Te faltan 6 puntos de desarrollo' : '';
}
export function traerEmpresa(P, k) {
  const mal = pegaEmpresa(P, k); if (mal) return mal;
  const E = EMPRESAS[k]; P.dinero -= E.dinero; P.gastar('desarrollo', 6); P.empresas.push(k); P.efecto(E.g);
  P.diario.unshift({ mes: P.mes(), titulo: `Se instala ${E.nombre}`, tipo: 'proyecto' }); return '';
}
