# Lista de pulido

La pasó el usuario el 1-1-2027 («Estas cosas vas puliendo»). Estado: **sí** está, **a medias**, **falta**. Orden de trabajo: carreteras, cámara e interfaz primero.

| Punto | Estado | Detalle |
| --- | --- | --- |
| Coste y mantenimiento antes de colocar | sí | Calles y servicios dicen los dos precios junto al ratón o en la barra del móvil |
| Presupuesto desglosado con gráfica | sí | Economía → Cuentas |
| Gastos que crecen con la ciudad | sí | Ayuntamiento, limpieza, colegios y médicos |
| Impuestos con efecto visible | sí | Mueven la demanda; al tocar las barras se lee el motivo |
| Un problema distinto en cada fase | a medias | Los atascos y la vivienda pesan más al crecer, pero nadie lo ha medido |
| Demanda con motivo | sí | `motivosDemanda` en `motivos.js` |
| Edades variadas entre los que llegan | falta | Cambia toda la población: escuelas, paro y pensiones. Decidir antes con el usuario |
| Servicios que circulan por las calles | a medias | Los atascos acortan el alcance de bomberos, médicos y policía (`alcance` en `economia.js`). Los vehículos no se ven salir |
| Ajuste a ángulos y curvas, vista previa y precio | sí | También ángulo recto y «a la altura de otro cruce» |
| Calles paralelas con ayuda | falta | Siguiente paso |
| Cruces limpios | sí | Rotondas de cuatro tamaños con ocho centros, lista de cruces que la piden, ceda el paso, semáforos y pasos de peatones |
| Coches que usan todos los carriles | a medias | Dos por sentido en avenidas. No cambian de carril |
| Recalcular la ruta al borrar una calle | sí | Los viajes se reparten otra vez con las calles que hay |
| Mapas que se abren solos | a medias | Agua, luz y tráfico sí. Ruido no |
| Avisos agrupados con causa y solución | sí | `avisos.js`: tres como mucho, se pueden callar |
| Deshacer | sí | Botón y Ctrl+Z, doce obras, un mes de juego |
| Mover edificios | falta | |
| Construir en pausa | sí | |
| Zoom suave hacia el cursor | sí | |
| Sonido según la altura | sí | |
| Obras con grúas | sí | Sin polvo |
| Ventanas que se encienden poco a poco | falta comprobar | |
| Edificios que se adaptan a la pendiente | no aplica | La huerta de Valencia es llana. Importa en Bilbao |
| Colores y decoración variados | sí | |
| Detalle según la distancia | sí | |
| Simulación independiente de los fotogramas | a medias | Va por semanas con el reloj; con muy pocos fotogramas se alarga |
| Prueba con ciudad enorme | a medias | Probado hasta 73.000 vecinos |
| Autoguardado sin parones y partidas compatibles | sí | Unos 6 ms |

## Lo que han aprendido otros

Solo se han podido leer los resúmenes del buscador, no las páginas enteras.

- *Total War Saga: Troy* escondió los avisos en una lista y la gente no los veía: [los agruparon y dejaron lo urgente arriba](https://www.gamedeveloper.com/production/deep-dive-evolving-the-ux-ui-of-i-a-total-war-saga-troy-i-using-player-feedback).
- [Estudio de 108 críticas de juegos](https://dl.acm.org/doi/10.1145/1357054.1357282): doce clases de problema y diez reglas de manejo.
- *SimCity BuildIt*: un jugador [atascado en el 99 % de felicidad sin saber por qué](https://forums.ea.com/discussions/simcity-buildit-en/how-can-l-find-out-why-1-of-my-sims-aren%e2%80%99t-happy/10431602).
- *Cities: Skylines II* [desglosa la felicidad por causas](https://cs2.paradoxwikis.com/Citizens).

## Comparación con Cities: Skylines

| | Cities: Skylines | Este juego |
| --- | --- | --- |
| Motor | [Unity](https://habr.com/en/news/770354), se instala | Three.js para dibujar y simulación propia en JavaScript; se abre en el navegador, también en el móvil |
| Habitantes | Cada uno es un personaje con su viaje. El primero tenía un [tope de 65.536](https://gamesradar.com/cities-skylines-2-removes-the-agent-limit-finally-letting-city-builder-fans-utterly-melt-their-machines); el segundo [no tiene](https://pcgamer.com/cities-skylines-2-has-no-cap-on-the-number-of-people-it-can-track-and-its-basically-the-matrix) | Grupos por edificio y nivel de vida, y unas pocas familias con nombre |
| Tráfico | En el segundo, cada conductor [elige por tiempo, comodidad, dinero y conducta](https://www.paradoxinteractive.com/games/cities-skylines-ii/features/traffic-ai), reparte carriles y se aparta ante una ambulancia | Se reparten los viajes entre casas y trabajos por la ruta más rápida con atascos. Los coches que se ven representan esos números |
| Tiempo e historia | Ciudad sin época ni historia propia | De 1964 en adelante, con sucesos, prensa y tecnología de cada año |
| Política | Impuestos, presupuesto y normas | Parlamento, ministros, Madrid, elecciones, sindicatos y corrupción |
| Mapa | Inventado o hecho por jugadores | Calles y huerta reales de Valencia |

Su [salida con problemas de rendimiento](https://www.pcgamer.com/uk/games/sim/cities-skylines-2-boss-says-they-completely-overestimated-the-unity-engines-capabilities/) es un aviso: seguir a cada persona cuesta mucho, y en un móvil más.

**Qué adaptar, por orden:** 1) ver salir bomberos y ambulancias y que los coches se aparten; 2) tocar un coche o un vecino y ver adónde va y por dónde; 3) más mapas de colores (ruido, valor del suelo, servicios); 4) edades. **Qué no copiar:** un personaje por habitante.
