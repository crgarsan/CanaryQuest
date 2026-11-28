<p align="center">
  <img src="public/logo.png" alt="CanaryQuest" width="256" />
</p>

<h1 align="center">CanaryQuest</h1>

<p align="center">
  <strong>Una aventura gráfica por las Islas Canarias, en 3D, para navegador y móvil.</strong>
</p>

<p align="center">
  <a href="https://erseco.github.io/CanaryQuest/"><img alt="Jugar" src="https://img.shields.io/badge/%E2%96%B6%20jugar-erseco.github.io%2FCanaryQuest-f4c542?style=for-the-badge&labelColor=0a1a3a" /></a>
</p>

<p align="center">
  <a href="https://github.com/erseco/CanaryQuest/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/erseco/CanaryQuest/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="LICENSE"><img alt="Licencia GPL-3.0" src="https://img.shields.io/badge/licencia-GPL--3.0-blue" /></a>
  <img alt="Three.js" src="https://img.shields.io/badge/Three.js-3D-049ef4" />
  <img alt="Phaser 4" src="https://img.shields.io/badge/Phaser-4-8a2be2" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6" />
</p>

<p align="center">
  <img src="public/og-image.jpg" alt="El Puerto de Mogán en 3D con el título CanaryQuest" width="720" />
</p>

---

Pasea por pueblos, playas, bosques y cumbres de las ocho islas, reconocibles
como son de verdad: trazados sobre la ortofoto del PNOA, con sus iglesias, sus
puertos y sus paisajes. Habla con la gente, resuelve encargos y aprende algo de
cada sitio, de su municipio y de su historia. Viaja entre islas en **ferry** o
en **avión de Binter**.

Es un proyecto educativo: los textos cuentan datos comprobados, las leyendas se
cuentan como leyendas y se habla en castellano normal, sin inventar el habla
canaria.

## Lugares

| Isla | Lugares en 3D |
|---|---|
| Gran Canaria | Puerto de Mogán, Puerto de las Nieves (Agaete), Vegueta, Las Canteras, La Isleta, Dunas de Maspalomas, Teror |
| Tenerife | Santa Cruz, La Laguna, Las Teresitas, Puerto de la Cruz, Loro Parque, Garachico, Las Cañadas del Teide, Los Gigantes, Los Cristianos |
| Lanzarote | Yaiza, Playa Blanca |
| Fuerteventura | Puerto del Rosario, Corralejo, Betancuria, Pájara, Ajuy, Gran Tarajal, Cofete |
| La Gomera | San Sebastián, Garajonay, La Fortaleza de Chipude |
| La Palma | Valle de Aridane, Roque de los Muchachos |
| El Hierro | Valverde, La Restinga, Faro de Orchilla, Piscinas de La Caleta |

Son 34 lugares, cada uno con su municipio. Los puertos de Agaete, Santa Cruz,
Los Cristianos, San Sebastián, Playa Blanca, Corralejo y Puerto del Rosario
enlazan con el ferry (Fred. Olsen o Baleària, según la línea real).

## Misiones

| Lugar | Misión |
|---|---|
| Puerto de Mogán | **La pesca del día**: hielo de la lonja y la red del taller para el pescador |
| Dunas de Maspalomas | **Las cabras de las dunas**: el pastor ha perdido tres cabras |
| Garajonay | **El silbo del bosque**: dos lecciones de silbo gomero |
| Betancuria | **El queso majorero robado**: por el camino del malpaís |
| Jameos del Agua y Timanfaya | **El agua de los Jameos** |

## Cómo se juega

| Acción | Ratón o pantalla táctil | Teclado |
|---|---|---|
| Andar | Clic o toque en el suelo | Flechas / WASD |
| Mirar, entrar, hablar, salir | Clic en lo que se ve; el cursor cambia (ojo, mano, bocadillo, flecha) | `E` cerca |
| Girar la cámara | Arrastrar | `Q` / `R` |
| Cerrar un diálogo | Clic fuera | `E` |
| Saltar a otro lugar | Botón **Lugares** | — |
| Mapa de la isla, menú | Botones de arriba | `ESC` |

Los diálogos salen en un bocadillo sobre quien habla. Cada lugar muestra su
municipio y su isla.

## Desarrollo

```bash
npm install
npm run dev        # servidor de desarrollo (Vite) → http://localhost:5173
npm test           # tests unitarios (Vitest)
npm run lint       # ESLint
npm run build      # type-check + build estático en dist/
```

`make help` lista los atajos. Con `?debug=1` en la URL aparecen el menú «Ir a…» y
las colisiones de las islas.

Cada push a `main` pasa lint, tests y build en GitHub Actions y se publica en
**GitHub Pages**. El build es 100 % estático y funciona en cualquier hosting
(`make package` genera un zip listo para itch.io).

Stack: **Three.js** para los lugares 3D y **Phaser 4** para los mapas de las islas,
el viaje y los menús, con **TypeScript estricto + Vite**. Cada lugar es un trazado
propio en `src/puerto/sitios/` (ver [`AGENTS.md`](AGENTS.md)). En desarrollo, el
desplegable «Ir a…» salta a cualquier escena.

## Documentación

- [`AGENTS.md`](AGENTS.md): guía rápida para colaboradores y agentes.
- [`docs/arquitectura.md`](docs/arquitectura.md): escenas, sistemas y eventos.
- [`docs/decisiones.md`](docs/decisiones.md): por qué Phaser, 32 px, mapas híbridos… (ADRs).
- [`docs/como-anadir-contenido.md`](docs/como-anadir-contenido.md): nueva misión, zona, isla o lugar 3D.
- [`docs/creditos.md`](docs/creditos.md): origen y licencia de cada asset.

## Licencia y créditos

Código bajo **GPL-3.0**. Los lugares 3D están modelados para el juego con
primitivas, sobre la ortofoto PNOA del IGN (CC BY 4.0) y datos de
OpenStreetMap (ODbL); algunos modelos de barcos son de Kenney (CC0). Los mapas de
las islas usan el MDT200 del IGN. Música, sonidos y personajes 2D vienen de
[BrowserQuest](https://github.com/mozilla/BrowserQuest) (CC-BY-SA 3.0), terrenos
de [Liberated Pixel Cup](https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles)
(CC-BY-SA 3.0 / GPL 3.0) y tiles de [Tuxemon](https://github.com/Tuxemon/Tuxemon)
(CC-BY-SA 4.0). Las ilustraciones de las islas son propias. Detalle completo, con
las referencias de cada lugar, en [`docs/creditos.md`](docs/creditos.md).
