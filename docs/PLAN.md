# Plan

## Estado (22-12-2026)

**Segunda versión jugable**, rehecha con las respuestas del usuario.

- [x] Empieza desde cero; agua y luz por las calles; tres niveles de gente; chabolas; salarios y alquileres de mercado
- [x] Historia por puntos, logros que abren cosas, compra de terreno, expropiación, industria por ramos
- [x] Curvas, rotondas, semáforos; sonido hecho por código; ficha de cada edificio con lo que le falta
- [x] Ciutat Vella: muralla en ruinas que se derriba o se rehabilita, y calles viejas vacías
- [x] Gráficos «Mediterráneo realista»: tejas, balcones, azoteas, coches aparcados, gente; tres calidades y automático (`src/vista/calidad.js`)
- [x] Ciudad grande: con las calles principales reales caben 13.000 edificios; una semana de juego se calcula en unos 0,1 s

## Siguiente

1. **Escuchar al usuario** y medir la fluidez en su Pixel 8 Pro y en su ThinkPad: solo se ha probado en un navegador automático.
2. Equilibrio de una ciudad de más de 60.000 vecinos: ya no se hunde como antes, pero la prueba grande (artificial) aún pierde población.
3. El paro casi nunca sube del mínimo.

## Más adelante

- **Años 80:** negociar la entrada en Europa (1986), drogas en los barrios, metro y tranvía.
- **Años 90:** el euro o seguir con la peseta. La riqueza de la Zona debe pesar en la historia de España y en lo que piden vascos y catalanes.
- **Años 2000:** Fórmula 1, Ciudad de las Artes, burbuja y corrupción. Se puede aprovechar lo archivado en `paseo-v1`.
- Textos en valenciano.

## Decisiones

- Al colocar un edificio se ve transparente bajo el ratón (rojo si no cabe) y el menú lleva miniaturas. Si cambia un modelo, repetir `tools/miniaturas.cjs`.
- El menú de cada herramienta se recoge al elegir o al tocar el mapa; queda una etiqueta con lo elegido y «Cambiar» (lo pidió el usuario).

- Una ciudad de más de 2.500 vecinos paga limpieza y luces, cada vez más por persona: antes sobraban millones hacia 1968. En partidas automáticas quedan ahora de 6 a 14 millones en el mes 144.
- Rumbo artístico elegido por el usuario entre tres maquetas: Mediterráneo realista, con interfaz de azulejo.
- El usuario cambió el rumbo: del juego de conducir a uno de gestión. El anterior queda en la rama `paseo-v1`.
- Mapa parecido al real, no una copia exacta: trabajar de forma eficiente.
- Dificultad media. Mercado Central como monumento. Políticos reales solo en Madrid.
- Las reglas van separadas del dibujo para probarlas solas con partidas automáticas.
- Las calles se trazan de cuatro maneras: recta (ángulos limpios y alineada con los cruces vecinos), curva suave (sigue la calle de salida), manzanas de esquina a esquina y a mano.
- Una vivienda ya construida puede subir de densidad, pero no cambiar de clase sin derribar.

## Por decidir

- Licencia del código (sin ella, otros no tienen permiso claro para reutilizarlo)
- Alojamiento web fijo
