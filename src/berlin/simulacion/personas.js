// Quién puede sentarse en el despacho. Todos inventados. «don» es lo que hace bien y se ve antes de nombrarlo; el vicio se reparte en cada partida y hay que averiguarlo.
/** en: el cargo donde el don vale el doble. */
export const DONES = {
  obra: { nombre: 'Levanta deprisa', texto: 'Las cuadrillas trabajan más.', en: 'obras', brig: 0.035 },
  ladrillo: { nombre: 'Encuentra ladrillo', texto: 'Llega material sin que nadie pregunte de dónde.', en: 'obras', mat: 0.5 },
  cuentas: { nombre: 'Cuadra las cuentas', texto: 'Se pierde menos dinero por el camino.', en: 'dinero', pufo: -0.1 },
  negocio: { nombre: 'Huele el dinero', texto: 'Entra algo más en caja cada mes.', en: 'dinero', din: 0.16 },
  taller: { nombre: 'Entiende de máquinas', texto: 'Cada año se produce un poco mejor.', en: 'dinero', prd: 0.0005 },
  calma: { nombre: 'Baja la voz', texto: 'La tensión con el otro lado sube menos y se vive con menos miedo.', en: 'orden', ten: -0.05, miedo: -0.05 },
  oido: { nombre: 'Lo oye todo', texto: 'Junta hilos más deprisa. No dice cómo.', en: 'orden', hilos: 0.03 },
  calle: { nombre: 'Cae bien', texto: 'La gente está algo más contenta.', en: 'prensa', ani: 0.05 },
  telefono: { nombre: 'Tiene línea directa', texto: 'Los de arriba te miran mejor.', en: 'prensa', pat: 0.035 },
};
// l: mitad. f: mujer. de: de qué viene. foto: retrato de src/berlin/interfaz/caras/
export const PERSONAS = [
  { n: 'Leopold Zwirn', l: 0, foto: 'zwirn', don: 'obra', de: 'Maestro de obras', bio: 'Levantó tres puentes y ha visto caer dos. Del tercero no habla para no gafarlo.' },
  { n: 'Adelheid Moosbach', l: 0, f: 1, foto: 'moosbach', don: 'cuentas', de: 'Contable de una cervecera', bio: 'Encontró un error de cuatro céntimos en 1938. Sigue buscando al responsable.' },
  { n: 'Korbinian Fettweis', l: 0, foto: 'fettweis', don: 'negocio', de: 'Importador de café', bio: 'Durante dos inviernos el café fue la moneda de la ciudad. Él era, por así decirlo, el banco central.' },
  { n: 'Theodora Glimm', l: 0, f: 1, foto: 'glimm', don: 'calle', de: 'Locutora de radio', bio: 'Leyó el parte del tiempo durante las tormentas y la gente salía sin paraguas.' },
  { n: 'Severin Kaltwasser', l: 0, foto: 'kaltwasser', don: 'calma', de: 'Juez de guardia', bio: 'Resolvió un duelo por agotamiento: a la sexta hora de atestado nadie recordaba el motivo.' },
  { n: 'Ruprecht Haselnuss', l: 0, foto: 'haselnuss', don: 'oido', de: 'Conserje del hotel grande', bio: 'Sabe quién durmió con quién, en qué habitación y qué pidieron para desayunar.' },
  { n: 'Winifred Osterloh', l: 0, f: 1, foto: 'osterloh', don: 'telefono', de: 'Intérprete de los aliados', bio: 'Traduce «ni hablar» por «con mucho gusto lo estudiaremos». Ha evitado dos crisis y un matrimonio.' },
  { n: 'Balduin Schrott', l: 0, foto: 'schrott', don: 'ladrillo', de: 'Chatarrero con carné', bio: 'Vendió la misma viga a tres distritos. Los tres quedaron contentos con el precio.' },
  { n: 'Cornelius Ampfer', l: 0, foto: 'ampfer', don: 'taller', de: 'Ingeniero de bombillas', bio: 'Inventó una que no se fundía nunca. La empresa le dio las gracias y un despacho sin luz.' },
  { n: 'Philippine Rausch', l: 0, f: 1, foto: 'rausch', don: 'calle', de: 'Dueña de un cabaret', bio: 'Tuvo en primera fila a todos los gobiernos. Asegura que el público de ahora ríe con más cuidado.' },
  { n: 'Gottlieb Pranke', l: 0, foto: 'pranke', don: 'calma', de: 'Boxeador retirado', bio: 'Perdió treinta combates sin caer al suelo. Dice que gobernar es eso con corbata.' },
  { n: 'Erasmus von Tütz', l: 0, foto: 'tuetz', don: 'negocio', de: 'Barón sin castillo', bio: 'El castillo quedó al otro lado. Pide un crédito para echarlo de menos en condiciones.' },
  { n: 'Heinz Ruhland', l: 1, foto: 'ruhland', don: 'obra', de: 'Albañil condecorado', bio: 'Puso cinco mil ladrillos en un turno. El récord incluye, por un error de copia, los de la semana siguiente.' },
  { n: 'Käthe Brandvogel', l: 1, f: 1, foto: 'brandvogel', don: 'ladrillo', de: 'Jefa de una brigada de escombro', bio: 'Reconoce un ladrillo aprovechable por el sonido. A los comisarios también.' },
  { n: 'Traugott Sülze', l: 1, foto: 'suelze', don: 'cuentas', de: 'Estadístico', bio: 'Una vez dio una cifra exacta. Le hicieron repetirla en voz más baja.' },
  { n: 'Ludmilla Piontek', l: 1, f: 1, foto: 'piontek', don: 'taller', de: 'Tornera e ingeniera', bio: 'Arregló una prensa con la hebilla del director. El director asistió al acto sujetándose el pantalón.' },
  { n: 'Arno Dunkelmann', l: 1, foto: 'dunkelmann', don: 'oido', de: 'Afinador de pianos', bio: 'Afinó los pianos de media ciudad. En algunos tardó mucho y se dejó cosas dentro.' },
  { n: 'Hedwig Samtleben', l: 1, f: 1, foto: 'samtleben', don: 'calle', de: 'Maestra', bio: 'Consigue que cuarenta personas se callen solo con quitarse las gafas. En el Comité son veintiséis.' },
  { n: 'Ottokar Preiss', l: 1, foto: 'preiss', don: 'telefono', de: 'Profesor de ruso', bio: 'Es el único que entiende lo que dice Moscú. Cuando le preguntan, pide un vaso de agua.' },
  { n: 'Valentin Kröger', l: 1, foto: 'kroeger', don: 'negocio', de: 'Capitán de barcaza', bio: 'Pasó carbón por el canal con tres banderas distintas y la misma factura.' },
  { n: 'Emmerich Tauber', l: 1, foto: 'tauber', don: 'calma', de: 'Relojero', bio: 'Ha conseguido que la torre del ayuntamiento marque la hora oficial, que va cuatro minutos por delante de la real.' },
  { n: 'Selma Irrgang', l: 1, f: 1, foto: 'irrgang', don: 'telefono', de: 'Telegrafista', bio: 'Durante años lo supo todo dos minutos antes que nadie. Aún mira el reloj antes de alegrarse.' },
  { n: 'Fridolin Backhaus', l: 1, foto: 'backhaus', don: 'calle', de: 'Panadero', bio: 'Hizo pan con harina, serrín y optimismo. Nadie ha preguntado nunca por las proporciones.' },
  { n: 'Meinhard Stolpe-Zack', l: 1, foto: 'stolpezack', don: 'obra', de: 'Arquitecto de plazas', bio: 'Proyectó una avenida tan ancha que hubo que inventar un desfile.' },
];
export const persona = Object.fromEntries(PERSONAS.map((p) => [p.n, p]));
