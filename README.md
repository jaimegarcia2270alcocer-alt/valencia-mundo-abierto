# Esto lo arreglo yo

Juego de gestión de ciudades en 3D para el navegador. **1964, realidad alternativa: Valencia no existe.** Franco crea una zona económica en el este de España y se la da al cuñado de un amigo, que lleva años diciendo en las comidas familiares que él lo arreglaba en cuatro días. Ese eres tú, y empiezas en Patraix.

![Patraix al empezar la partida](docs/capturas/inicio.jpg)

- **Construye:** calles rectas, curvas o por manzanas y zonas de casas, comercios, industria y huerta, con tres densidades y vivienda barata, normal o cara.
- **Recupera la Ciutat Vella:** una muralla en ruinas que puedes derribar o rehabilitar.
- **Gobierna:** impuestos, normas para las fábricas, qué se puede decir y qué no, ministros (economistas o tu primo) y proyectos.
- **Aguanta:** riadas, protestas, corrupción, atascos, Madrid y el resto del mundo.
- **Mueve la ciudad:** autobús, tren, metro, tranvía, carril bici y aeropuerto; y distritos con sus propias normas.
- **Convence:** en 1975 muere Franco y en 1977 se vota. Si pierdes, te vas. Si aguantas, la historia llega a 2026 y sigue por donde tú digas.

## Jugar en tu ordenador

Necesitas [Node.js](https://nodejs.org) 22 o posterior.

```bash
npm install
npm run dev
```

Pruebas: `npm test`. Un robot que juega y busca fallos: `npm run robot`. Cómo va la economía a lo largo de los años: `npm run equilibrio`. Que la partida no se pierda al cerrar de mala manera: `npm run build` y `npm run guardado`.

## Cómo está ordenado

| Carpeta | Qué hay |
|---|---|
| `src/simulacion/` | Las reglas, sin dibujar nada: calles, tráfico, economía, política, sucesos y partida |
| `src/vista/` | Lo que se ve en 3D |
| `src/interfaz/` | Paneles, herramientas y estilos |
| `src/modelos/` | Modelos 3D y sus licencias |
| `src/main.js` | Une las tres partes |
| `public/datos/` | El mapa, generado por `tools/` |
| `tools/` | Descarga y prepara el mapa; modelo del Mercado Central en Blender; miniaturas del menú |
| `pruebas/` | Pruebas automáticas de las reglas |
| `docs/` | [Plan](docs/PLAN.md), [diseño e historia](docs/JUEGO.md) y [fuentes y licencias](docs/DATOS.md) |

El juego anterior, de conducir por la Ciudad de las Artes y la UPV, está archivado en la rama `paseo-v1`.

## Si quieres continuar el proyecto

1. Lee [docs/PLAN.md](docs/PLAN.md): qué está hecho y qué sigue.
2. Trabaja en una rama y abre un pull request. El dueño del proyecto lo revisa.
3. Al terminar, actualiza el estado en `docs/PLAN.md`.

Con Claude Code: abre una sesión con este repositorio y escribe «Lee docs/PLAN.md y continúa con la siguiente tarea».

Mapa: © OpenStreetMap contributors, a través de Overture Maps.
