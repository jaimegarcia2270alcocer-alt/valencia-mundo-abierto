# Plan

## Estado

Fase 1 sin empezar. No hay código.

## Fase 1: prototipo conducible (siguiente)

Zona: Ciudad de las Artes y el tramo cercano del Jardín del Turia, alrededor de 1 km².

- [ ] Permitir el acceso a las webs de datos desde el entorno de trabajo
- [ ] Confirmar licencias y cobertura (ver `DATOS.md`)
- [ ] Crear el proyecto web con Three.js
- [ ] Script que descarga y procesa calles y edificios de la zona
- [ ] Mostrar terreno, calles y edificios en 3D
- [ ] Un coche con choques y cámara que lo sigue
- [ ] Medir el rendimiento en un ordenador normal

Terminada cuando se pueda cruzar la zona en coche, de forma fluida y sin atravesar edificios.

## Fases siguientes

2. **Que parezca Valencia:** fachadas, naranjos, luz mediterránea, cauce del Turia y monumentos modelados a mano.
3. **Que esté viva:** tráfico, peatones, EMT, tranvía, bici y barco.
4. **Que sea divertida:** minijuegos (repartir paellas, montar una falla antes de la cremà, mascletà con ritmo, puesto de horchata, navegar por la Albufera).
5. **Ampliar y publicar:** resto de la ciudad cargada por zonas, en una web pública.

## Decisiones

- Empezar por una zona pequeña: la ciudad entera es grande y densa, y el rendimiento es el mayor riesgo.
- Ciudad de las Artes primero (propuesta de Claude, el usuario puede cambiarla): reconocible y con avenidas anchas para conducir.
- Three.js: funciona en el navegador sin instalar nada.

## Por decidir

- Motor de física
- Licencia del código (sin ella, otros no tienen permiso claro para reutilizarlo)
- Alojamiento web para jugar con un enlace fijo
- Nombre definitivo del juego
