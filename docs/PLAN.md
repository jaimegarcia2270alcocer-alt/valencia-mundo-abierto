# Plan

## Estado

Fase 1 jugable: Ciudad de las Artes y alrededores (unos 2 × 1,5 km), en coche y a pie.

## Fase 1: prototipo (hecho, falta tu opinión)

- [x] Datos reales de la zona y proyecto web con Three.js
- [x] Relieve del cauce del Turia, calles, aceras, pasos de peatones, puentes, agua con reflejos
- [x] Edificios con su planta real, 5.800 árboles y siete monumentos modelados por código
- [x] Coche con choques, coches aparcados que se pueden coger, y personaje a pie
- [x] Mapa, nombres de calles, sonido, mando y controles táctiles
- [ ] Medir el ritmo en un ordenador normal (tecla F). El juego baja la resolución solo si va lento
- [ ] Probar los controles táctiles en un móvil de verdad

## Siguiente (plan revisado, propuesto y pendiente de tu visto bueno)

1. **Cerrar la UPV.** Las fachadas ya siguen las fotos del plano oficial, por familias de edificios. Falta aclarar los cristales demasiado oscuros, la prueba de juego completa y actualizar la página jugable.
2. **Prueba corta del Hemisfèric en Blender.** Un solo intento. Si no mejora claramente al actual, se queda el actual.
3. **Escuchar tu opinión** jugando, y medir el ritmo en tu ordenador (tecla F).
4. **Una sola Valencia por cuadrículas.** Sustituye al menú de dos zonas sueltas: el juego carga lo que tienes cerca y suelta lo que queda lejos. Va antes de añadir más barrios.
5. **Alturas reales** con las plantas del Catastro (comprobar antes la licencia).
6. **Unir la UPV y la Ciudad de las Artes** con los barrios que hay entre medias, por familias de fachadas y sin trabajo a mano.
7. **Vida y diversión:** tráfico, tranvía, peatones y el primer minijuego.

Fuera de la lista por ahora: túneles, retocar edificios corrientes uno a uno y la barca de la Albufera.

## Qué hacen otros proyectos

Solo se han leído sus descripciones; no se ha copiado nada.

- **Vilnius Tycoon:** clasifica los edificios corrientes en familias y reserva el trabajo a mano para lo conocido. Igual haremos aquí.
- **city3d-skill:** cada edificio es una pieza sustituible y el terreno crece por cuadrículas. Es la idea del punto 4 y de los monumentos en Blender.
- **Streets GL:** sirve OpenStreetMap troceado en cuadrículas. Necesita una buena tarjeta gráfica; nosotros buscamos que vaya en ordenadores normales.
- **OSM2World:** convierte OpenStreetMap a 3D ya hecho. No se adopta: ya tenemos esa parte, con el estilo y los choques del juego.
- **Rhyflitzer, OpenStreetDrive:** juegos de conducir sobre datos abiertos, el mismo camino que este.

## Decisiones

- Empezar por una zona pequeña: la ciudad entera es grande y densa, y el rendimiento es el mayor riesgo.
- Ciudad de las Artes primero: reconocible y con avenidas anchas para conducir.
- Relieve inventado a partir del mapa: el cauce está 5 m por debajo de las calles, que son llanas.
- Física propia y sencilla en `src/coche.js` y `src/persona.js`, sin motor externo.
- Coches, mobiliario y personaje de Kenney (decisión del usuario).
- Three.js: funciona en el navegador sin instalar nada.

## Por decidir

- Licencia del código (sin ella, otros no tienen permiso claro para reutilizarlo)
- Alojamiento web para jugar con un enlace fijo
- Nombre definitivo del juego
