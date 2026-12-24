// Lo que la ría y los astilleros guardan con la partida. Nace la primera vez que se pide: así las partidas de antes se abren igual.
export const linea = (P, k) => P.lineas?.[k]?.n ?? 0;
/** El estado de los astilleros, creado si hace falta. */
export const astillero = (P) => ((P.ria ??= {}).ast ??= { nivel: 0, obra: 0, obreros: 0, prestigio: 20, hierro: 0, madera: 0, mejoras: [], obras: {}, gradas: [], muelle: [], ofertas: [], hechos: 0, sig: 1, historia: [], huelga: 0, cansa: 0, ultimo: 0, gana: 0 });
