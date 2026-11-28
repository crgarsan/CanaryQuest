# CanaryQuest — Guía para agentes y colaboradores

RPG pixel-art de las Islas Canarias para navegador (escritorio y móvil).
Estilo Zelda de SNES / juego de Stranger Things de Android. Todo en español.

## Comandos

```bash
npm run dev        # servidor de desarrollo (Vite)
npm test           # tests unitarios (Vitest)
npm run lint       # ESLint (también: make lint)
npm run fix        # ESLint --fix (también: make fix)
npm run build      # type-check + build estático en dist/
npm run preview    # servir el build
```

Añade `?debug=1` a la URL para ver los polígonos de colisión de las islas.

## Stack (decisiones cerradas — no cambiar sin leer docs/decisiones.md)

- **Phaser 4 + TypeScript strict + Vite** para el juego 2D existente. **Three.js** para los lugares 3D (pueblos para pasear y hablar, al estilo de una aventura gráfica), cargado bajo demanda desde una escena de Phaser; no iniciar escenas 3D en Babylon.js ni PlayCanvas (ADR-9).
- **Tiles de 32 px** para los mapas de detalle (pueblos/mazmorras).
- **Mapas híbridos**: las islas son ilustraciones (JPG) con polígonos de
  colisión definidos en formato Tiled; los pueblos/mazmorras son tilemaps
  Tiled normales.

## Estructura

```
src/
├── main.ts              # config Phaser + registro de escenas
├── scenes/              # Boot → Preload → Title → Island/Detail/TravelMap + UI (overlay)
├── sistemas/            # lógica: QuestManager, SaveManager, viajes (puros y testeados),
│                        #   Jugador, Enemigo, Npc, DialogueBox, Musica, Orquestador
└── data/                # islas.ts, misiones.ts, dialogos.ts (todo el contenido)
public/assets/           # islas/, maps/, tilesets/, sprites/, audio/
art/                     # ilustraciones fuente (no van al build)
docs/                    # arquitectura, decisiones, guías y créditos, en español
tests/                   # Vitest para sistemas puros
```

## Reglas del proyecto

1. **Commit tras cada feature jugable.** Los 4 intentos previos murieron sin commits.
2. **Contenido antes que andamiaje**: no crear sistemas hasta que una misión los necesite.
3. La lógica de juego (misiones, guardado, viajes) es **TypeScript puro sin Phaser**
   y se testea con Vitest. Las escenas solo orquestan.
4. Los eventos globales viajan por `game.events` (ver contratos en
   `docs/arquitectura.md`). `src/sistemas/Orquestador.ts` los conecta con el
   QuestManager y el guardado.
5. Textos de juego en `src/data/dialogos.ts` — nunca hardcodeados en escenas.
6. Al añadir assets, registrar origen y licencia en `docs/creditos.md`.
7. No añadir atribuciones de IA en commits ni código.
8. Para las visitas 3D, priorizar una apariencia cálida y cuidada: luz solar dorada, sombras suaves, agua animada en puertos, arquitectura canaria reconocible y una cámara que mantenga al viajero y el lugar en cuadro. Probar los cambios en navegador y cuidar el rendimiento en móvil.

## Cómo probar el juego como agente

Con el servidor dev corriendo y Chrome DevTools MCP: `window.game` expone la
instancia de Phaser. Patrón para playtest programático:

```js
const g = window.game;
g.scene.getScene('Title').elegir(0);           // empezar
const isla = g.scene.getScene('Island');
isla.jugador.setPosition(x, y);                // teletransporte
isla.activarPoi();                             // entrar en POI cercano
g.registry.get('quest-manager').pasoActual('pastor-roque-nublo');
```

Ojo: la automatización del navegador puede emitir clicks sintéticos que
activan el tap-to-move; verifica el estado con `evaluate_script`, no asumas
que la escena está donde la dejaste.

- `irA('Puerto', { pueblo, llegada: { x, z } })` deja al viajero en un punto transitable: capturas repetibles.
- Varios agentes en Chrome DevTools: pestaña propia con `isolatedContext`, `pageId` en cada llamada, cerrar solo la propia.
- Las capturas del MCP solo se guardan dentro del repo (p. ej. `node_modules/.capturas`), no en el scratchpad.
- Bajo carga, los tests de rutas pasan de 5 s: `npx vitest run --testTimeout=60000`.

## Estado actual y siguiente trabajo

Ver `docs/superpowers/specs/` (diseño) y `docs/superpowers/plans/` (plan del
vertical slice, completado). Pendiente en `docs/prompts-assets.md`: arte de
La Graciosa y sprites propios. Las islas sin `.tmj` propio usan colisiones
rectangulares genéricas — afinar con Tiled copiando el patrón de
`public/assets/maps/islas/gran-canaria.tmj`.

Los lugares 3D son pueblos de `src/data/pueblos.ts` montados con la maqueta
del puerto (ADR-10). En Gran Canaria: Mogán, Agaete, Las Palmas (Vegueta), La Isleta,
Las Canteras, las dunas de Maspalomas y Teror. En Tenerife: Santa Cruz, La Laguna,
Las Teresitas, Puerto de la Cruz, Loro Parque, Garachico, Las Cañadas, Los Gigantes y
Los Cristianos. En Lanzarote: Yaiza y Playa Blanca. En Fuerteventura: Puerto del
Rosario, Corralejo, Betancuria, Pájara, Ajuy, Gran Tarajal y Cofete. En La Gomera:
San Sebastián, Garajonay y La Fortaleza de Chipude. En La Palma: el valle de Aridane
y el Roque de los Muchachos. En El Hierro: La Restinga, Orchilla, La Caleta y Valverde.
Cada uno con trazado propio vive en
`src/puerto/sitios/<lugar>.ts`. En las dunas, mientras la misión de las cabras
está en curso, el rincón «Rastro de las cabras» abre su mapa de tiles.

En desarrollo (o con `?debug=1`) el desplegable «Ir a…» y `window.irA(escena,
datos)` saltan a cualquier lugar: `irA('Puerto', { pueblo: 'valverde' })`.

Lugar 3D nuevo:
- Datos: entrada al final de `PUEBLOS` (con su `municipio`, que se enseña junto a la isla), ids en las uniones `Pueblo` y `sitio`, una rama en el despacho de `maqueta.ts`.
- Mapa: punto en el `.tmj` de la isla (id único, subir `nextobjectid`), `geografia.json`, `SITIOS` y `VISITAS`; una sola línea `zonas` por isla en `islas.ts`.
- Con ferry: `poi` igual a la terminal, `salidas.mar: 'ferry'` y `embarcadero` transitable; `puebloDeTerminal()` lo enlaza y el barco sale de `sitios/ferry.ts`.
- Misiones en un rincón: `npc` habla al llegar, `poi` cuenta un `llegar` al cerrar el texto, `llegar` lo cuenta al llegar, `rastro` abre un mapa de tiles; `anfitrion` para alguien dentro de una casa.
- Cámara y relieve: `cuesta.picado`/`cuesta.mirada` (inclinación), `cumbre` (luz fría y estrellas), `horizonte` (baja el fondo pintado), `plano.cota` (altura del suelo).
- El horizonte pintado es el de Gran Canaria y lo comparten todas las islas.
