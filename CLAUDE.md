# Esto lo arreglo yo

Juego de gestión de ciudades en el navegador, en una realidad alternativa que empieza en Patraix en 1964. Empieza por `docs/PLAN.md` (estado y siguiente tarea); el diseño y la historia están en `docs/JUEGO.md` y las fuentes en `docs/DATOS.md`.

- Habla con el usuario en español y sin jerga: prueba el juego y da su opinión, no revisa código.
- Los textos del juego van en español; más adelante, también en valenciano.
- No copies código, textos ni arte de otros juegos (Ruhrside, Cities: Skylines, Hearts of Iron). Solo son referencias de ideas.
- Marca siempre qué es real, qué está basado en la historia y qué es inventado. A personas reales solo se les atribuyen cargos y hechos documentados; la única excepción es el encargo de Franco que abre la partida.
- Antes de usar un dato o recurso, comprueba su licencia y apúntala en `docs/DATOS.md`. El juego debe mostrar «© OpenStreetMap contributors».
- No subas al repositorio los datos originales descargados (van en `data/raw/`, ignorado por git). Sube el script que los descarga y procesa.
- `src/simulacion/` no puede depender de la vista ni de la interfaz. Si cambias lo que se guarda, sube `VERSION` en `partida.js`.
- Lanza `npm test`, prueba los cambios visuales en un navegador y enseña capturas antes de darlos por hechos. Con `?prueba` en la dirección se controla el juego desde fuera (`window.juego`).
- Antes de entregar, lanza también `npm run robot` (juega solo y busca fallos) y, si has tocado la economía, `npm run equilibrio`.
- Al terminar una tarea, actualiza `docs/PLAN.md`: qué está hecho, qué sigue y las decisiones tomadas.
- Tras tocar algo que se ve en el mapa, pasa también `npm run inspector`: mira metro a metro que nada ocupe el sitio de otra cosa (edificios, calzada, vía, farolas, paradas) y que el tren no atropelle a nadie. Con `FOTOS=carpeta` guarda una foto de cada fallo.
