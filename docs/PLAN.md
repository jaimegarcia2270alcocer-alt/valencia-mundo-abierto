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

## Siguiente

1. Hemisfèric hecho en Blender, para compararlo con el de código.
2. Zona UPV (Campus de Vera), a medias: se puede recorrer, con edificios, códigos y esculturas en su sitio real. Las fachadas y la forma de las esculturas son inventadas; falta ajustarlas con fotos, revisar los tejados de color teja y el tamaño de los bancos.
3. Túneles: ahora la calle acaba en unas vallas donde empieza cada túnel.

## Fases siguientes

2. **Que parezca Valencia:** fachadas, naranjos, luz mediterránea, cauce del Turia y monumentos modelados a mano.
3. **Que esté viva:** tráfico, peatones, EMT, tranvía, bici y barco.
4. **Que sea divertida:** minijuegos (repartir paellas, montar una falla antes de la cremà, mascletà con ritmo, puesto de horchata, navegar por la Albufera).
5. **Ampliar y publicar:** resto de la ciudad cargada por zonas, en una web pública.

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
