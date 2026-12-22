# Valencia, mundo abierto

Un mundo abierto de Valencia para jugar en el navegador, hecho a partir de datos abiertos: conducir, caminar y navegar por la ciudad, con minijuegos valencianos.

Inspirado en la idea de [Ruhrside](https://ruhrside.com/) (Mülheim an der Ruhr). El código, los textos y el arte son propios: no se copia nada de aquel juego.

## Estado

Prototipo jugable de la Ciudad de las Artes y alrededores, en coche y a pie. Lo que sigue está en [docs/PLAN.md](docs/PLAN.md).

## Jugar en tu ordenador

Necesitas [Node.js](https://nodejs.org) 22 o posterior.

```bash
npm install
npm run dev
```

Pruebas: `npm test`. Para capturas automáticas, abre el juego con `?prueba` (ver el final de `src/main.js`).

| Carpeta | Qué hay |
|---|---|
| `src/mapa.js`, `coche.js`, `persona.js` | Mapa, choques y movimiento, sin gráficos |
| `src/ciudad.js`, `monumentos.js`, `modelos.js` | Lo que se ve |
| `src/main.js` | Cámara, controles y partida |
| `tools/` | Descarga y procesado de los datos |

## Si quieres continuar el proyecto

1. Lee [docs/PLAN.md](docs/PLAN.md): qué se hace ahora y qué queda por decidir.
2. Lee [docs/DATOS.md](docs/DATOS.md): de dónde sale la ciudad y qué falta comprobar.
3. Trabaja en una rama y abre un pull request. El dueño del proyecto lo revisa.
4. Al terminar, actualiza el estado en `docs/PLAN.md`.

Con Claude Code: abre una sesión con este repositorio y escribe «Lee docs/PLAN.md y continúa con la siguiente tarea». Claude lee `CLAUDE.md` al empezar.
