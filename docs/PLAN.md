# Plan

## Estado (22-12-2026)

**Primera versión jugable.** Su objetivo es saber si poner casas, normas e impuestos en Patraix es divertido. No se añade nada más hasta tener la opinión del usuario.

Hecho:

- [x] Patraix en 1964 sobre calles reales simplificadas, con el Turia, la costa y la Albufera
- [x] Calles en cuadrícula de cuatro tipos, zonas con tres densidades y vivienda barata, normal o cara
- [x] Edificios que crecen, vecinos, empleo, seis productos con precio, impuestos y préstamos
- [x] Tráfico con viajes reales, atascos y autobuses
- [x] Normas en tres niveles (prensa, protestas, sindicatos, fábricas, lengua), ordenanzas y ministros que aconsejan
- [x] Árbol de proyectos y árbol de fiestas
- [x] Sucesos con fecha y al azar; relaciones con Madrid, Europa, Estados Unidos, Cataluña y País Vasco
- [x] Paso a la democracia: elecciones desde junio de 1977, Parlamento y negociación de la autonomía en 1979
- [x] Ritmo más lento tras la primera opinión: un mes dura 20 segundos, la partida empieza parada, el tiempo se detiene con un panel abierto, el primer año no hay sucesos al azar y las secciones se abren de una en una
- [x] Economía en cuatro pestañas: cuentas, impuestos, trabajo (paro) y comercio (lo que llega y lo que se exporta)
- [x] Guardar, cargar y copiar la partida; guía de seis pasos

## Siguiente

1. **Volver a escuchar al usuario**: su primera opinión fue que pasaban demasiadas cosas muy rápido.
1. El paro casi nunca sube del mínimo porque sobran puestos: revisar el equilibrio si al usuario le resulta soso.
2. Medir la fluidez en un ordenador y un móvil de verdad (solo se ha probado en un navegador automático).
3. Ajustar la dificultad con personas. Las partidas automáticas que construyen llegan a 1981 con 17.000 a 23.000 vecinos; las que no construyen pierden en 1977.

## Más adelante

- **Años 80:** negociar la entrada en Europa (1986), drogas en los barrios, metro y tranvía.
- **Años 90:** el euro o seguir con la peseta. La riqueza de la Zona debe pesar en la historia de España y en lo que piden vascos y catalanes.
- **Años 2000:** Fórmula 1, Ciudad de las Artes, burbuja y corrupción. Se puede aprovechar lo archivado en `paseo-v1`.
- Más barrios, textos en valenciano, sonido.

## Decisiones

- El usuario cambió el rumbo: del juego de conducir a uno de gestión. El anterior queda en la rama `paseo-v1`.
- Mapa parecido al real, no una copia exacta: trabajar de forma eficiente.
- Dificultad media. Mercado Central como monumento. Políticos reales solo en Madrid.
- Las reglas van separadas del dibujo para probarlas solas con partidas automáticas.
- La cuadrícula gira de 45 en 45 grados y mide manzanas enteras; se puede desactivar.
- Una vivienda ya construida puede subir de densidad, pero no cambiar de clase sin derribar.

## Por decidir

- Licencia del código (sin ella, otros no tienen permiso claro para reutilizarlo)
- Alojamiento web fijo
