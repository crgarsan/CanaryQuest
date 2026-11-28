# Créditos y licencias de assets

| Asset | Ruta en el juego | Origen | Licencia |
|---|---|---|---|
| Ilustraciones de islas (7) | `public/assets/islas/*.jpg` | Generadas con IA para este proyecto (Ernesto) | Propias |
| Mapa original del archipiélago | `public/assets/islas/mapa-mundo.jpg` | Generada con IA para este proyecto | Propia |
| Vista aérea (título) | `public/assets/titulo/archipielago-aereo.jpg` | Generada con IA (canarias.win) | Propia |
| Tileset pueblo 32 px extruido | `public/assets/tilesets/tuxemon-32px-extruido.png` | Proyecto [Tuxemon](https://github.com/Tuxemon/Tuxemon), vía plantilla phaser-rpg | CC-BY-SA 4.0 |
| Mapa del pueblo | `public/assets/maps/pueblo.tmj` | "tuxemon-town" de la plantilla [phaser-rpg](https://github.com/remarkablegames/phaser-rpg) (remarkablemark) | MIT (mapa), tiles CC-BY-SA 4.0 |
| Tilesets Wang dunas/plaza/ciudad 32 px | `public/assets/tilesets/pixellab-*.png` | Generados con [PixelLab API](https://www.pixellab.ai/) para este proyecto | Propios (cuenta CanaryQuest) |
| Props mapa (casas, catedral…) | `public/assets/sprites/pixellab-*.png` | Generados con PixelLab (`map-objects`) | Propios |
| Mapas dunas y Las Palmas | `public/assets/maps/*.tmj` | Layout propio sobre tilesets PixelLab | Propio |
| Tilesets Wang cumbre (camino, risco, presa) y casa-cueva 32 px | `public/assets/tilesets/pixellab-cumbre-*.png`, `pixellab-casa-cueva-32.png` | PixelLab (`scripts/pixellab-generate.py roque-nublo`) | Propios |
| Pino canario | `public/assets/sprites/pixellab-pino-canario.png` | PixelLab (`map-objects`) | Propio |
| Terrenos Wang LPC (lava, picón, tierra roja, arena, camino, agua, hierba) y props (arbusto, agujas volcánicas, roca de malpaís) | `public/assets/tilesets/lpc-*.png`, `public/assets/sprites/lpc-*.png` (fuentes en `art/lpc/`, recoloreados por `scripts/lpc-a-wang.py`) | [Liberated Pixel Cup](https://opengameart.org/content/liberated-pixel-cup-lpc-base-assets-sprites-map-tiles), Lanea «Sharm» Zimmerman (ver `art/lpc/CREDITS.TXT`) | CC-BY-SA 3.0 / GPL 3.0 (también OGA-BY 3.0) |
| Logo, favicon e imagen Open Graph | `public/logo.png`, `public/favicon.png`, `public/og-image.jpg` | Generados por `scripts/generar-logo.py` a partir del mapa del archipiélago (fuente bitmap de Pillow) | Propios |
| Mapas Timanfaya, Jameos, Garajonay y Betancuria | `public/assets/maps/*.tmj` | Generados por `scripts/generar-mapas-islas.py` | Propios |
| Mapas Roque Nublo y casa-cueva | `public/assets/maps/roque-nublo.tmj`, `casa-cueva.tmj` | Generados por `scripts/generar-mapas-cumbre.py` | Propios |
| Atlas del héroe "misa" | `public/assets/sprites/atlas.png/.json` | Tutorial oficial de Phaser 3 / plantilla phaser-rpg | Libre uso en juegos Phaser |
| Sprite héroe RPG-Maker | `public/assets/sprites/hero.png` | Intento previo canarias-rpg (formato RPG Maker 3×4) | Verificar antes de publicar |
| Enemigos (cangrejo, culebra, rata, murciélago, goblin, esqueleto, espectro), NPCs, cofre, espada y humo | `public/assets/sprites/bq/` (imágenes a escala 2 + JSON de animación) | [BrowserQuest](https://github.com/mozilla/BrowserQuest) (Mozilla / Little Workshop) | CC-BY-SA 3.0 |
| Música (título, mapa, isla) | `public/assets/audio/*.ogg` | BrowserQuest | CC-BY-SA 3.0 |
| Efectos de sonido | `public/assets/audio/*.mp3` | BrowserQuest | CC-BY-SA 3.0 |

## Cartografía y visitas

- Carta de Canarias y ocho relieves insulares en `public/assets/islas/*.webp`. Obra derivada del MDT200 del Instituto Geográfico Nacional de España (IGN), mediante el servicio de coberturas del Sistema Cartográfico Nacional. La proyección del paseo exagera las alturas. Vegetación, edificios, embarcaciones y caminos se ilustran a escala de juego. [Servicio MDT](https://www.idee.es/csw-codsi-idee/srv/api/records/spaignwcs_mdt) · [Condiciones de uso IGN, CC BY 4.0](https://www.ign.es/resources/licencia/Condiciones_licenciaUso_IGN.pdf).
- Suelo y trazado de las visitas en `public/assets/visitas/*-pnoa.webp`. Obra derivada de las ortofotos PNOA de máxima actualidad, © Instituto Geográfico Nacional y productores del PNOA, consultadas el 26 de noviembre de 2026. Recortes del servicio WMS en longitud/latitud, con el norte arriba. La Caleta abarca de (−17.8890, 27.7997) a (−17.8863, 27.8015). Vegueta abarca de (−15.4170, 28.09955) a (−15.41385, 28.1014). [Servicio PNOA](https://pnoa.ign.es/web/portal/pnoa-imagen/visualizadores-y-servicios-web) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
- Referencias locales para las piscinas, la plaza, los perros de Santa Ana y los edificios que la cierran. [Turismo de El Hierro, La Caleta](https://elhierro.travel/piscinas-naturales/el-hierro/piscinas-de-la-caleta/) · [Turismo de Las Palmas de Gran Canaria, plaza de Santa Ana](https://lpavisit.com/atractivo/plaza-de-santa-ana/) · [Casas Consistoriales](https://lpavisit.com/atractivo/casas-consistoriales/).

## Ferris y avión del mapa de viajes

Dibujos originales hechos con el canvas 2D en `src/sistemas/vehiculos.ts`, sin
ficheros de imagen. Cada naviera lleva sus colores y su nombre en texto, nunca
su logotipo. Baleària (Baleària Canarias, que desde mayo de 2026 opera las líneas
canarias de Naviera Armas) aparece con el casco blanco, la popa y la chimenea
verde azulado, la obra viva roja y «BALEÀRIA» a toda la banda. Fred. Olsen
Express aparece con el casco blanco, la superestructura amarilla, la franja azul,
«FRED. OLSEN» en azul y «Express» en rojo, y Líneas Romero con un catamarán turquesa con boca de
tiburón. El ATR 72-600 de Binter se ve desde arriba, con el fuselaje blanco, las
franjas verdes y azul de la cola, el morro verde y «Binter» en el techo.

- Fotografías de Wikimedia Commons consultadas para formas y colores: [Volcán de Taburiente](https://commons.wikimedia.org/wiki/File:ARMAS_Ferry_Volcan_de_Taburiente_2.jpg), [Volcán de Tindaya](https://commons.wikimedia.org/wiki/File:Vessel_Volc%C3%A1n_de_Tindaya.JPG), [Volcán de Tagoro](https://commons.wikimedia.org/wiki/File:HSC_Volc%C3%A1n_de_Tagoro,_Port_of_Las_Palmas,_Gran_Canaria,_12._January_2020,_side_view.jpg), [Bencomo Express](https://commons.wikimedia.org/wiki/File:Bencomo_Express_2021_01.jpg), [Benchijigua Express](https://commons.wikimedia.org/wiki/File:Benchijigua_Express_01_2019-12.JPG), [ATR 72-600 EC-MXQ](https://commons.wikimedia.org/wiki/File:Binter_Canarias_ATR_72-600_(EC-MXQ)_@_TFS,_Jan_2019.jpg) y [E195-E2 EC-NHA](https://commons.wikimedia.org/wiki/File:EC-NHA_Embraer_195-E2_Binter_arrecife_29-02-20.jpg). La ilustración del catamarán de [Líneas Romero](https://www.lineasromero.com/) se consultó en su web. Solo se usaron como referencia; no se incluyen en el juego.

## Recursos evaluados y no incluidos en el build

- **TongaApp** (UCTICEE, Gobierno de Canarias): ~1.200 ilustraciones canarias
  (flora, fauna, antiguos canarios, personajes, arquitectura…). Licencia
  **CC BY-NC-SA**: la cláusula *no comercial* no es compatible con distribuir
  el juego como software libre (GPLv3). `scripts/descargar-tongapp.sh` las baja
  a `art/tongapp/` (ignorado por git) como referencia de estilo/contenido. Solo
  podrían entrar en el juego con permiso expreso de sus autores para
  relicenciarlas (p. ej. CC BY-SA).
- **Zelda-like tilesets** de ArMM1998 (16 px, CC0): compatible, pero a 16 px
  choca con la decisión de 32 px (ADR-2); útil como referencia o reescalado.

## Pendiente de verificación antes de publicar

- `hero.png`: procede de un intento previo sin fichero de licencia; parece asset de RPG Maker (requiere licencia de RPG Maker para uso). **Sustituir por sprite propio** (prompt en `docs/prompts-assets.md`) antes de publicar.
- Tilesets Pipoya (si se incorporan en fase 2): gratuitos con condiciones — verificar en https://pipoya.net antes de usar en producción.

## Atribución requerida en la página del juego

> Música, efectos de sonido, enemigos y NPCs: BrowserQuest © Mozilla & Little Workshop, CC-BY-SA 3.0 · Terrenos y árboles: Liberated Pixel Cup, Lanea «Sharm» Zimmerman, CC-BY-SA 3.0 / GPL 3.0 · Tiles del pueblo: proyecto Tuxemon, CC-BY-SA 4.0 · Mapa del pueblo: plantilla phaser-rpg de remarkablemark, MIT.

## Puerto de Mogán en 3D

- Arquitectura, vegetación, personajes y sombreado del agua creados para CanaryQuest. Las cuatro texturas de superficie y la panorámica del horizonte se generaron para esta escena con ImageGen. GPL-3.0.
- Pesquero, velero, bote de remos y paleta de Kenney, **Watercraft Kit 2.1**, CC0. La licencia original acompaña a los modelos en `public/assets/puerto/License.txt`. [Pack original](https://kenney.nl/assets/watercraft-kit)
- Renderizado con Three.js, MIT.
- Retratos pixel art de los diálogos 3D y de La ruta de las señales dibujados con Canvas para CanaryQuest. GPL-3.0.

## La ruta de las señales

Ilustraciones originales dibujadas con Canvas en el juego, bajo la licencia del
repositorio. El catalejo de la pescadora es un diseño original de latón y cuero.
La vieja de Mogán sigue la descripción de [CanariWiki](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Vieja).
El comparador de Agaete es un esquema del Roque Partido que toma como referencias
la [diapositiva de Francisco Rojas Fariña en FEDAC](https://www.fotosantiguascanarias.org/oaistore/opac/ficha.php?codopac=OP003&idpag=1859668030&informatico=00198180MO&suposi=4)
y la [historia de su fractura publicada por el Ayuntamiento de Agaete](https://agaete.es/noticias/agaete-rinde-homenaje-al-dedo-de-dios-en-la-73a-romeria-ofrenda-la-virgen-del-pino).
La fotografía sirve de referencia. El tablero de Las Canteras es ficticio y se
inspira en [los sectores de la playa descritos por Ciudad de Mar](https://lpamar.laspalmasgc.es/las-playas/las-canteras/).

## Faro de Orchilla y La Restinga

Las dos son maquetas originales hechas con las piezas del puerto de Mogán
(`src/puerto/sitios/`). Su trazado sigue los recortes PNOA de
`public/assets/visitas/`, comprimido a escala de juego. En Orchilla se
representan la torre, la casa del farero en U, la pista que baja revolviendo
al embarcadero y el monumento al meridiano cero. En La Restinga, la avenida
marítima, la playa de arena negra, el pantalán, el muelle viejo, el varadero
con su pórtico y el dique rompeolas con su escollera.

- [Ficha de campo del IGN en Orchilla](https://www.ign.es/web/resources/gravimetria/absoluta/HIER_FARO.pdf) y [descripción del faro en CanariWiki](https://www3.gobiernodecanarias.org/medusa/wiki/index.php?title=Faro_de_Orchilla).
- [Ficha y visita panorámica del puerto de La Restinga, Puertos Canarios](https://puertoscanarios.es/project/la-restinga/).
- [Monumento al Meridiano Cero, El Hierro Travel](https://elhierro.travel/en/what-to-do/monumento-al-meridiano-cero) y [Embarcadero del Faro de Orchilla, Hello Canary Islands](https://www.hellocanaryislands.com/natural-pools/el-hierro/embarcadero-del-faro-de-orchilla/).

## Valverde

Maqueta original hecha con primitivas en `src/puerto/sitios/valverde.ts`, sin
assets nuevos. El trazado (calle Doctor Quintero Magdaleno de norte a sur, la
iglesia y su plaza al borde del barranco, el Ayuntamiento al sur de la plaza,
el Cabildo y la casa de las Quinteras hacia poniente) se tomó de un recorte de
la ortofoto PNOA y de las posiciones de OpenStreetMap, y se comprimió a escala
de juego. Para que las fachadas se vean desde la cámara, el Cabildo pasa a la
acera de la iglesia y la casa de las Quinteras mira al sur. El recorte PNOA, de
(−17.9180, 27.8050) a (−17.9124, 27.8090), se usó solo como consulta y no está
en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
- Posiciones de la iglesia, el Ayuntamiento, el Cabildo y la casa de las Quinteras: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con la API Overpass.
- [Valverde (El Hierro), Hispanopedia](https://es.hispanopedia.com/wiki/Valverde_(El_Hierro)): fachada de cantería con arco de medio punto, campanario octogonal con cúpula e imagen de la Virgen, y casas consistoriales de piedra levantadas tras el incendio de 1899.
- [Iglesia de Nuestra Señora de la Concepción, El Hierro Travel](https://elhierro.travel/en/museums-and-places-of-interest/el-hierro/iglesia-de-nuestra-senora-de-la-concepcion/) y [Lonely Planet](https://www.lonelyplanet.com/points-of-interest/iglesia-de-santa-maria-de-la-concepcion/1462646): torre con mirador en lo alto.
- [La villa histórica de Valverde](https://www.hellocanaryislands.com/places-full-of-charm/el-hierro/the-historical-town-of-valverde/) y [Centro Etnográfico Casa de Las Quinteras](https://www.hellocanaryislands.com/museums-and-places-of-interest/el-hierro/centro-etnografico-casa-de-las-quinteras/), Hello Canary Islands.

## Valle de Aridane (Los Llanos de Aridane)

Maqueta original hecha con primitivas en `src/puerto/sitios/aridane.ts`, sin
assets nuevos; los cuadros y el mural del «museo en la calle» se pintan por
código y son originales. El trazado del centro (plaza de España, iglesia de
Nuestra Señora de los Remedios al norte, Ayuntamiento al sur, calles Real, de la
Iglesia y del Paseo, posición de los laureles) se tomó de la ortofoto PNOA y de
OpenStreetMap, se comprimió a escala de juego y se giró 90° para que la cámara
mire valle abajo, hacia el mar. El paisaje (plataneras, Tazacorte, la pared de la
Caldera, el Bejenado, la Cumbre Nueva con El Paso, el cono de Tajogaite y las
coladas de 2021) se compuso por rumbos reales, muy comprimido. Los recortes PNOA,
alrededor de (−17.9132, 28.6590) y de (−17.98, 28.60) a (−17.84, 28.72), se usaron
solo como consulta y no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) (scne.es).
- Edificios, calles y árboles de la plaza: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con la API de OSM.
- [Los Llanos de Aridane, Wikipedia](https://es.wikipedia.org/wiki/Los_Llanos_de_Aridane): laureles de Indias traídos de Cuba a mediados del XIX, la iglesia matriz y sus imágenes, las casas consistoriales de Tomás Machado (1945), la segregación de Tazacorte (1925).
- Fotografías de Wikimedia Commons de la plaza de España, la iglesia, su torre y el Ayuntamiento (series «La Palma - Los Llanos» y «Ayuntamiento de Los Llanos de Aridane»), usadas solo como referencia visual.
- La Ciudad en el Museo (CEMFAC): [Diario de Avisos](https://diariodeavisos.elespanol.com/2019/11/el-cemfac-un-museo-que-nacio-para-estar-vivo-en-continuo-cambio/) y [eldiario.es](https://www.eldiario.es/canariasahora/lapalmaahora/municipios/los_llanos_de_aridane/llanos-aridane-amplia-museo-calle-mural-reconocido-artista-frances-3ttman_1_12326096.html).
- Erupción de 2021 (19 de septiembre – 13 de diciembre, 85 días, unas 1.219 ha): [Vozpópuli](https://www.vozpopuli.com/actualidad/volcan-la-palma-final.html) e [IGN, infografía del primer aniversario](https://www.ign.es/resources/erupcion-la-palma-2021/Infografia-primer-aniversario.pdf).

## Piscinas de La Caleta

Maqueta original con las piezas del puerto de Mogán (`src/puerto/sitios/caleta.ts`
y su plano, `caleta-plano.ts`), sin assets nuevos. El trazado se midió sobre
`public/assets/visitas/la-caleta-pnoa.webp` a 2,5 m por unidad, y los
contornos de los vasos se trazaron sobre la misma ortofoto. Se representan los
tres vasos sobre la plataforma de hormigón con su muro de rompiente, el
solárium con las cuatro jardineras redondas y sus parterres, la caseta redonda
del mirador con su escalera, la carretera en serpentina con la horquilla, los
coches aparcados y el aparcamiento, la cancha del cruce, el paseo de la orilla
y el camino de la barandilla blanca, la escalera al mar y las casas de los dos
barrios.

- [Piscinas de La Caleta, Turismo de El Hierro](https://elhierro.travel/piscinas-naturales/el-hierro/piscinas-de-la-caleta/) y [La Caleta pools, Hello Canary Islands](https://www.hellocanaryislands.com/natural-pools/el-hierro/la-caleta-pools/): escaleras al mar, duchas en los accesos, solárium y la cascada con la pleamar.
- Grabados rupestres de La Caleta, descubiertos por Aquilino Padrón y destruidos en parte en 1920 para hacer grava: [«El arqueólogo herreño prófugo del cólera que reescribió la historia de Canarias», Vozpópuli](https://www.vozpopuli.com/espana/canarias/el-arqueologo-herreno-profugo-del-colera-que-reescribio-la-historia-de-canarias.html).
## Puerto de las Nieves (Agaete)

Maqueta original hecha con primitivas en `src/puerto/sitios/agaete.ts`. El
trazado sigue el recorte PNOA `agaete-pnoa.webp`, girado un cuarto de vuelta
para que el mar abierto (al oeste) quede delante, y comprime las distancias:
las Salinas al norte, el pueblo con su playa y la ermita, la dársena tras el
dique, el ferry de Tenerife en el muelle del sur, el muelle viejo, la playa de
las Nieves y el Dedo de Dios al pie de los riscos de Tamadaba, que en realidad
queda al sur del puerto. El ferry se modela con los colores de la naviera de la
línea (casco blanco con franja azul y puente amarillo).

- Posición del Dedo de Dios (28,0964, −15,7081) y caída del pináculo con la tormenta Delta en 2005: [Wikipedia](https://es.wikipedia.org/wiki/Dedo_de_Dios) y [Gran Canaria, «El Dedo de Dios and the Roque Partido»](https://www.grancanaria.com/blog/en/article/el-dedo-de-dios-and-the-roque-partido-two-names-for-the-same-symbol).
- Las Salinas de Agaete, tres piscinas unidas por túneles volcánicos y protegidas por columnas de roca: [Hello Canary Islands](https://www.hellocanaryislands.com/natural-pools/gran-canaria/las-salinas-de-agaete/) y [Turismo de Gran Canaria](https://grancanaria.com/turismo/en/beaches/natural-pools/las-salinas-de-agaete).
- Ermita de Nuestra Señora de las Nieves y su tríptico atribuido a Joos van Cleve: [Lonely Planet](https://www.lonelyplanet.com/canary-islands/gran-canaria/agaete-and-puerto-de-las-nieves/attractions/ermita-nuestra-senora-de-las-nieves/a/poi-sig/1463261/355138) y [Destinia](https://destinia.com/que-ver-y-hacer-en-agaete/31718).
- Fotografías de Wikimedia Commons consultadas para formas y colores: [fachada de la ermita](https://commons.wikimedia.org/wiki/File:Fachada_de_la_Ermita_de_Las_Nieves.jpg), [la ermita y su jardín](https://commons.wikimedia.org/wiki/File:Puerto_de_las_Nieves_2016_11.jpg), [el Dedo de Dios desde el puerto](https://commons.wikimedia.org/wiki/File:El_Dedo_de_Dios_desde_el_Puerto_de_las_Nieves_(Agaete).jpg), [el Dedo de Dios antes de caer, septiembre de 2005](https://commons.wikimedia.org/wiki/File:Dedo_de_Dios_am_30.09.2005.jpg), [la terminal y el pueblo](https://commons.wikimedia.org/wiki/File:Puerto_de_las_Nieves_2010.jpg) y [el ferry ante los riscos de Tamadaba](https://commons.wikimedia.org/wiki/File:Ferry_a_Tenerife_(1264670907).jpg). Solo se usaron como referencia; no se incluyen en el juego.
## Vegueta (Las Palmas de Gran Canaria)

Maqueta original hecha con primitivas en `src/puerto/sitios/vegueta.ts`, sin
modelos ni texturas nuevas. La plaza de Santa Ana, sus calles, las hileras de
palmeras y la fila de perros siguen la ortofoto PNOA de
`public/assets/visitas/las-palmas-pnoa.webp` y el callejero de OpenStreetMap,
giradas 30° y comprimidas a escala de juego. Se representan la catedral (fachada
neoclásica de cantería gris con dos torres, rosetón, cimborrio y bóvedas blancas),
las Casas Consistoriales con su soportal de nueve arcos, la Casa Regental, el
Palacio Episcopal con su portada de alfiz, los ocho perros, la casa de Viera y
Clavijo, el patio de los Naranjos, el Pilar Nuevo, la Casa de Colón, la plazoleta
del Espíritu Santo con su templete y su ermita, y casas canarias con balcones de tea.

- Callejero, árboles y esculturas: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con la API Overpass.
- [Plaza de Santa Ana, Wikipedia](https://es.wikipedia.org/wiki/Plaza_de_Santa_Ana_(Las_Palmas_de_Gran_Canaria)), [Catedral de Canarias, Wikipedia](https://es.wikipedia.org/wiki/Catedral_de_Canarias) y [Las Palmas Cathedral, Wikipedia](https://en.wikipedia.org/wiki/Las_Palmas_Cathedral).
- [Santa Ana Square, LPA Visit](https://lpavisit.com/en/?p=19107) y [guía del barrio de Vegueta, eldiario.es](https://www.eldiario.es/_2d2e8a7c).

## Playa de Las Canteras (Las Palmas de Gran Canaria)

Maqueta original hecha con primitivas en `src/puerto/sitios/canteras.ts` y
`canteras-plano.ts`, sin modelos ni texturas nuevas. La orilla, el paseo, La
Barra, La Puntilla con su plaza y su varadero, Playa Chica y la Peña de la Vieja
se trazaron sobre recortes PNOA de (−15,456; 28,126) a (−15,426; 28,156) y se
«desenrollaron»: el arco de la bahía corre en línea a lo largo de x, a unos 19 m
por unidad, y de través a unos 7 m, para que la cámara lo recorra entero. La
Barra queda más cerca de la orilla que en la realidad (unos 200 m), para que se
vea con la playa. El arco de La Cícer y el Auditorio Alfredo Kraus se comprimen
al fondo, dentro del horizonte pintado. Los edificios de la primera línea, el
hotel Reina Isabel, el bloque azul, la casa antigua de dos plantas, los bloques
escalonados de La Cícer y la torre Woermann se modelan a partir de fotografías,
sin copiar sus fachadas. Los recortes PNOA se usaron solo como consulta y no están
en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
- Posiciones de la playa, La Puntilla, la heladería de la Peña de la Vieja, el hotel Reina Isabel, la torre Woermann y el Auditorio: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con Nominatim.
- [Playa de Las Canteras, Wikipedia](https://es.wikipedia.org/wiki/Playa_de_Las_Canteras) y [Las Canteras beach, Wikipedia](https://en.wikipedia.org/wiki/Las_Canteras_beach): La Barra de arenisca, de unos dos kilómetros a unos doscientos metros de la orilla; el nombre, de la piedra que se sacaba de ella; la Peña a unos 60 m; Playa Chica; el Teide que se ve en los días claros.
- [Las Canteras, LPA Mar](https://lpamar.laspalmasgc.es/las-playas/las-canteras?locale=en) y [LPA Visit](https://lpavisit.com/en/?p=18976): sectores de la playa, La Puntilla como último refugio de los pescadores, el Teide visible desde la playa.
- [Las Canteras bit by bit, Gran Canaria Info](https://gran-canaria-info.com/beaches/gran-canaria-beaches-las-canteras-bit-by-bit): barcas varadas en La Puntilla, Playa Chica sin hamacas, viejas y pejeverdes, La Cícer sin barra y con olas.
- [Auditorio Alfredo Kraus, Wikipedia](https://en.wikipedia.org/wiki/Auditorio_Alfredo_Kraus): obra de Óscar Tusquets, inaugurada en 1997; [RTVE Canarias, 25.º aniversario](https://rtvc.es/auditorio-alfredo-kraus-25-aniversario/): «Desde el principio imaginé el edificio entre una fortaleza y un faro, que protegiera la playa de Las Canteras»; [«The voice of the ocean», Gran Canaria](https://grancanaria.com/blog/en/article/the-voice-of-the-ocean): la sala sinfónica abre una ventana al mar tras el escenario.
- [El Teide desde Las Canteras, miplayadelascanteras.com](https://miplayadelascanteras.com/2019/12/15/el-teide-desde-las-canteras/) y [eldiario.es](https://www.eldiario.es/canariasahora/sociedad/fotografia-desde-gran-canaria-teide-nieve-hoy_1_9929816.html).
- Fotografías de Wikimedia Commons consultadas para formas y colores: [el Auditorio desde la entrada](https://commons.wikimedia.org/wiki/File:Auditorio_Alfredo_Kraus_01.jpg), [el Auditorio y su linterna](https://commons.wikimedia.org/wiki/File:Auditorio_alfredo_kraus_las_palmas_de_gran_canaria.jpg), [la Peña de la Vieja](https://commons.wikimedia.org/wiki/File:Las_Canteras_Beach-Pe%C3%B1a_la_Vieja.jpg), [barcas y nasas en La Puntilla](https://commons.wikimedia.org/wiki/File:Canteras_Beach-Nasas_%26_boats_in_La_Puntilla.jpg), [La Puntilla](https://commons.wikimedia.org/wiki/File:Canteras_Beach-La_Puntilla-Gran_Canaria.jpg), [el varadero](https://commons.wikimedia.org/wiki/File:La_Puntilla,_playa_de_Las_Canteras_en_Las_Palmas_de_Gran_Canaria.jpg), [La Puntilla al anochecer](https://commons.wikimedia.org/wiki/File:200214_Las_Canteras_-_Blick_auf_La_Puntilla_am_Abend.jpg), [Playa Chica](https://commons.wikimedia.org/wiki/File:Playa_las_canteras_chica_atardecer_palmas_gran_canaria.jpg), [el paseo](https://commons.wikimedia.org/wiki/File:Las_Canteras_Beach_Avenue-Las_Palmas_Gran_Canaria.jpg), [sus terrazas](https://commons.wikimedia.org/wiki/File:20150209_Strandleben_am_Paseo_des_Las_Canteras.jpg), [sus edificios](https://commons.wikimedia.org/wiki/File:Playa_las_canteras_paseo_palmas_de_gran_canaria.jpg) y [el hotel Reina Isabel](https://commons.wikimedia.org/wiki/File:Hotel_Reina_Isabel,_Las_Palmas_de_Gran_Canaria.jpg). Solo se usaron como referencia; no se incluyen en el juego.

## La Fortaleza de Chipude (La Gomera)

Maqueta original hecha con primitivas en `src/puerto/sitios/chipude.ts`, sin
assets nuevos. La cornisa de la mesa se trazó sobre las curvas de nivel del IGN
(la de 1.240 m y las que se apiñan bajo ella) y la ortofoto PNOA; la iglesia, la
plaza, Pavón, el collado (1.125 m) y la zona arqueológica, sobre las posiciones
de OpenStreetMap. Los recortes, de (−17.300, 28.090) a (−17.268, 28.118), se
usaron solo como consulta y no están en el repositorio. Licencias de
composición: el conjunto gira 131° para que la mesa quede al fondo del
encuadre y el pueblo 41° más para que la iglesia mire a la cámara; la distancia
del pueblo a la mesa se acorta a la mitad; la mesa va a escala 1:15 y algo más
ancha en la punta sur; las alturas se comprimen (la cima a 13 sobre la plaza);
se omiten la carretera a Pavón y el campo de fútbol.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma) y [curvas de nivel del MDT, servicio WMS del IGN](https://servicios.idee.es/wms-inspire/mdt), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) (scne.es).
- Posiciones de la iglesia, la plaza, Pavón, el collado, la era y la zona arqueológica: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con la API Overpass.
- [Fortaleza de Chipude, Hispanopedia (Wikipedia en español)](https://es.hispanopedia.com/wiki/Fortaleza_de_Chipude): 1.243 m, domo intrusivo, única entrada por un paso estrecho, posible Argodey de las crónicas, estudios de Bethencourt Alfonso (1874), la Universidad de La Laguna (1973), Pellicer y Navarro Mederos.
- [The historic fortress of Chipude, Jardín Tecina](https://www.jardin-tecina.com/?p=8650) y [El Cercado and the pottery tradition of La Gomera](https://www.jardin-tecina.com/?p=8507): recintos de piedra y ofrendas de cabras como creencia; loza sin torno, alisada con callao y pintada con almagre.
- [Chipude, Hispanopedia](https://es.hispanopedia.com/wiki/Chipude), [Loceras de El Cercado](https://es.hispanopedia.com/wiki/Loceras_de_El_Cercado) y [Chipude, Hello Canary Islands](https://www.hellocanaryislands.com/places-full-of-charm/la-gomera/chipude/): ermita de Candelaria hecha parroquia en el siglo XVII, cereal en las tierras altas, fiesta del 15 de agosto.
- Fotografías de referencia de [Wikimedia Commons, categoría Chipude](https://commons.wikimedia.org/wiki/Category:Chipude) (la iglesia de dos naves con su campanario de cantería) y de la [Fortaleza](https://commons.wikimedia.org/wiki/Category:Monumento_Natural_de_La_Fortaleza), solo como consulta.
- Ruta habitual desde Pavón por la canal de la arista nordeste: SummitPost y la guía Rother de La Gomera (collado de la Fortaleza, 1.125 m), vistas en resultados de búsqueda.
## Loro Parque (Puerto de la Cruz, Tenerife)

Maqueta original hecha con primitivas en `src/puerto/sitios/loro-parque.ts`, sin
modelos ni texturas nuevas; los dos letreros se pintan en un lienzo al cargar. Las
posiciones de la entrada y el pueblo tailandés, las carpas koi, los gorilas, Planet
Penguin, la Isla del Tigre, el delfinario, Orca Ocean y el café Vista Teide se
tomaron de OpenStreetMap y se contrastaron con la ortofoto PNOA, donde se ven el
estanque en forma de ocho de las orcas con la cubierta blanca de sus gradas al sur,
el estanque en riñón del delfinario, el tambor de Planet Penguin con su cubierta de
placas solares y la cubierta verde de la casa de los gorilas. El plano está girado
media vuelta para que el Teide quede al fondo y comprimido en dos paseos. Los
recortes PNOA, de (−16.5682, 28.4083) a (−16.5614, 28.4143), de (−16.5680, 28.4060)
a (−16.5635, 28.4100) y de (−16.5650, 28.4062) a (−16.5605, 28.4102), se usaron solo
como consulta y no están en el repositorio.
## Cofete y la Casa Winter

Maqueta original hecha con primitivas en `src/puerto/sitios/cofete.ts`, sin
assets nuevos. El trazado (la casa en la ladera, el caserío en el llano, la
Montañeta y el cementerio camino de la arena, la playa hasta el Roque del Moro
y la pista que baja de la degollada de Agua Oveja) se tomó de recortes de la
ortofoto PNOA y de las posiciones de OpenStreetMap, girado para que el mar quede
delante y muy comprimido: en la realidad la casa está a 1,3 km del caserío y el
roque a 4,5 km. Otras licencias: la casa mira de frente al mar (está girada unos
35°), la pared del macizo se queda en una fracción de sus 800 m y el lomo de
Agua Oveja se acerca a la playa. La planta de la casa (patio con cuatro alas,
torre redonda en la esquina norte, galería de arcos con terraza) sigue la
ortofoto y las fotos de Wikimedia Commons. Los recortes PNOA, entre (−14.44,
28.085) y (−14.35, 28.125), se usaron solo como consulta y no están en el
repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
- Posiciones de la casa, el caserío, el cementerio, el Roque del Moro, la degollada de Agua Oveja y el pico de la Zarza: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con la API Overpass.
- [Villa Winter, Wikipedia](https://en.wikipedia.org/wiki/Villa_Winter) y sus fotos de 2024 en Wikimedia Commons (fachada, costado, patio y terraza), solo como referencia visual.
- [La falsa leyenda sobre nazis y submarinos de la casa Winter, elDiario.es (2025)](https://www.eldiario.es/canariasahora/sociedad/falsa-leyenda-nazis-submarinos-casa-winter-fuerteventura_1_12510354.html): obras desde 1946, arrendamiento de Jandía en 1937, la familia vivió en Morro Jable, sin bases de submarinos documentadas.
- [Pedro, el guardián de los secretos de Winter, El Español (2021)](https://www.elespanol.com/reportajes/20210807/pedro-guardian-secretos-winter-casa-horrores-fuerteventura/602190951_0.html): la casa nunca se terminó y la habita un descendiente de los Matos.
- [Cementerio Marino de Cofete, Hello Canary Islands](https://www.hellocanaryislands.com/museums-and-places-of-interest/fuerteventura/cementerio-marino-de-cofete/) y [Playa de Cofete, Barceló](https://www.barcelo.com/guia-turismo/es/espana/fuerteventura/que-ver/playa-de-cofete/): muro bajo que salta la arena, cruces de madera, Parque Natural de Jandía.


- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) ([scne.es](https://www.scne.es/)).
- Posiciones de las atracciones, estanques y calles: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con la API de OpenStreetMap.
- [Plano oficial del parque](https://www.loroparque.com/maps/Map_ESP.pdf), para la relación entre las zonas.
- Historia y fechas (apertura en 1972 con unos 150 loros, delfinario en 1987, Isla del Tigre en 1991, gorilas a comienzos de los noventa, pueblo tailandés en 1993, Planet Penguin en 1999, Orca Ocean en 2006, unos 4.000 loros de unas 350 especies y subespecies): [Loro Parque, Wikipedia en español](https://es.wikipedia.org/wiki/Loro_Parque) y [en inglés](https://en.wikipedia.org/wiki/Loro_Parque).
- Planet Penguin, su nieve diaria y sus especies: [guía de Barceló](https://www.barcelo.com/guia-turismo/es/espana/tenerife/que-ver/loro-parque-tenerife/) y [ficha de los pingüinos de Loro Parque](https://www.loroparque.com/en/datasheet-animals-penguins/).
- Fotografías de Wikimedia Commons consultadas para formas y colores: [las casas de la entrada](https://commons.wikimedia.org/wiki/File:Visitors_flock_at_the_entrance_houses_of_a_Zoo_in_Spain_Tenerife.jpg), [el pabellón tailandés y su escalinata](https://commons.wikimedia.org/wiki/File:Pagoda_house_in_a_zoo_in_Spain_Tenerife.jpg), [sus columnas rojas con cisnes dorados](https://commons.wikimedia.org/wiki/File:Buddhist_temple_inside_a_zoo_in_Spain_Tenerife.jpg), [las gradas amarillas de las orcas](https://commons.wikimedia.org/wiki/File:Шоу_косаток_в_Лоро-парке.jpg), [la roca del delfinario](https://commons.wikimedia.org/wiki/File:Шоу_дельфинов_в_Лоро-парке.jpg) y [los pingüinos rey](https://commons.wikimedia.org/wiki/File:Pingu04.jpg). Solo se usaron como referencia; no se incluyen en el juego.
## Yaiza (Lanzarote)

Maqueta original hecha con primitivas en `src/puerto/sitios/yaiza.ts`, sin
modelos ni texturas nuevas. El trazado (la calle Vista de Yaiza de oeste a este;
al sur, la plaza de los Remedios entre la casa natal de Benito Pérez Armas y la
iglesia; detrás de la iglesia, el jardín y el Ayuntamiento; la salida hacia
Timanfaya y, al norte, una huerta enarenada) se tomó de un recorte de la
ortofoto PNOA y de OpenStreetMap, y se comprimió a escala de juego, a unas 0,12
unidades por píxel del recorte (unos 0,35 m). Licencias de composición: la calle
Vista de Yaiza, que en realidad se curva hacia el nordeste pasada la iglesia, va
recta, y por eso el Ayuntamiento y su jardín quedan al sur de ella; el
aparcamiento al sur de la plaza es un jardín de picón con tuneras, cardones y un
drago; el patio de la casa natal se abre por el sur con un portón para que se
vean la galería y la escalera; los bancales de palmeras sobre tierra roja se
acercan a la iglesia, y los volcanes del horizonte se juntan mucho más de lo que
están. El recorte PNOA, de (−13.7680, 28.9510) a (−13.7625, 28.9540), se usó solo
como consulta y no está en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
- Posiciones de la iglesia, el Ayuntamiento, la casa natal de Benito Pérez Armas (BIC, monumento), la plaza y las calles: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con la API Overpass.
- [Village of Yaiza, Hello Canary Islands](https://www.hellocanaryislands.com/places-full-of-charm/lanzarote/village-of-yaiza): casas blancas de azotea, la Casa de la Cultura con su balcón y escaleras de madera, y los premios por lo cuidado del pueblo.
- [Casa de la Cultura Benito Pérez Armas, Lanzarote Information](https://lanzaroteinformation.co.uk/?p=13732): casa natal del escritor y político (1871), con patio central y habitación alta con balcón.
- Diario de la erupción de 1730 del cura de Yaiza, Andrés Lorenzo Curbelo: [Carracedo y otros, Estudios Geológicos (1990)](https://estudiosgeol.revistas.csic.es/index.php/estudiosgeol/article/download/436/456/449) y [Pallarés Padilla, Memoria Digital de Lanzarote](https://memoriadelanzarote.com/media/docs/items/20110112092548CONSIDERACIONES-EN-TORNO-AL-MANUSCRITO-DEL-CURA-DE-YAIZA.pdf).
- Carpintería verde tierra adentro y azul en la costa, y la estética que defendió César Manrique: [La Maleta Inquieta](https://lamaletainquieta.com/pueblos-lanzarote/) y [Barceló, guía de Yaiza](https://www.barcelo.com/guia-turismo/es/espana/lanzarote/que-ver/yaiza/).
- Fotografías de Wikimedia Commons consultadas para formas y colores: [la iglesia desde el suroeste](https://commons.wikimedia.org/wiki/File:Iglesia_de_Nuestra_Se%C3%B1ora_de_los_Remedios_(Yaiza).jpg), [la iglesia y la plaza](https://commons.wikimedia.org/wiki/File:Yaiza_-_Plaza_de_los_Remedios_-_Nuestra_Se%C3%B1ora_de_los_Remedios_ex_01_ies.jpg), [la plaza hacia la iglesia](https://commons.wikimedia.org/wiki/File:ES-lanza-yaiza-plaza-igl-remedios.jpg), [la casa natal desde la plaza](https://commons.wikimedia.org/wiki/File:Casa_Natal_de_Benito_P%C3%A9rez_Armas_Plaza.jpg), [su patio](https://commons.wikimedia.org/wiki/File:Casa_Natal_de_Benito_P%C3%A9rez_Armas_-_Patio.jpg), [la plaza de los Remedios](https://commons.wikimedia.org/wiki/File:Yaiza,_the_Plaza_de_Los_Remedios.JPG) y [el Ayuntamiento y su jardín](https://commons.wikimedia.org/wiki/File:Town_of_Yaiza_-_Lanzarote_-_Spain._Y34.jpg). Solo se usaron como referencia; no se incluyen en el juego.



## Dunas de Maspalomas

Maqueta original con las piezas del puerto de Mogán (`src/puerto/sitios/dunas.ts`
y su plano sin Three.js, `dunas-plano.ts`), sin assets nuevos: los rizos de la
arena y los rótulos se pintan en un lienzo al cargar. Se representan Playa del
Inglés en su terraza (la rotonda de Tirajana y Francia, Pepe Chiringo en los
bajos del hotel Rey Carlos, el Centro Comercial CITA con sus réplicas de la
torre Eiffel, la torre de Pisa y el Arco de Triunfo, la avenida de Alemania),
el Riu Palace en media luna con el pasaje público al Mirador de las Dunas y su
escalera a la arena, el Paseo Costa Canaria por el borde, el campo de dunas con
crestas que el alisio empuja al suroeste, la hoya de matorral, los montículos de
balancones de la playa del Inglés, el sendero balizado, la Charca con sus cañas,
el palmeral del Oasis, el campo de golf y el Faro de Maspalomas con la casa del
torrero y la plaza del paseo de Meloneras. El viajero de las escenas 3D comparte
modelo con Mogán. La hoja `public/assets/sprites/viajero.png` contiene vistas del
mismo modelo para los mapas 2D.

Licencias de composición: Playa del Inglés va a unos 20 m por unidad y las dunas
a unos 33; la Charca, el palmeral y el faro, a más de 2 km del mirador, se han
acercado a la esquina suroeste y agrandado; las avenidas se ensanchan y se
enderezan; el Paseo Costa Canaria arranca en el mirador, aunque el real empieza
junto a la esquina nordeste del hotel; se omiten los hoteles entre el palmeral,
la Charca y el faro; el puente entre las dos medialunas del Riu y los colores de
Pepe Chiringo no están contrastados con fotografías.

- Trazado sobre la [ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Recortes consultados el 28 de noviembre de 2026 en longitud/latitud: el conjunto de (−15.602, 27.730) a (−15.566, 27.762), el faro y la Charca de (−15.6010, 27.7335) a (−15.5897, 27.7435) y Playa del Inglés de (−15.5810, 27.7420) a (−15.5675, 27.7540). Solo se usaron como referencia; no se incluyen en el juego.
- Geometría de las avenidas de Tirajana, Francia y Alemania, del Paseo Costa Canaria, del [Mirador Las Dunas](https://www.openstreetmap.org/node/301958026) y del [local de Pepe Chiringo](https://www.openstreetmap.org/node/719885194) © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL. Dirección del local en el [directorio de Pepe Chiringo](https://pepechiringo.es/restaurantes/).
- Faro de Maspalomas: torre troncocónica de sillería gris azulada de 56 m, obra de Juan de León y Castillo, encendida el 1 de febrero de 1890, con la casa del torrero adosada al norte y hoy centro etnográfico. [Wikipedia](https://es.wikipedia.org/wiki/Faro_de_Maspalomas).
- Reserva natural de unas 400 ha, protegida desde 1987, y origen marino de la arena: [Wikipedia, Maspalomas Dunes](https://en.wikipedia.org/wiki/Maspalomas_Dunes). Charca y aves limícolas: [Birding Places](https://birdingplaces.eu/es/birdingplaces/spain/la-charca-de-maspalomas). Balancones y dunas en montículo de la playa del Inglés: [proyecto MASDUNAS, Adaptecca](https://adaptecca.es/en/casos-practicos/environmental-restoration-maspalomas-dune-system-masdunas-project-0).
- CITA, inaugurado hacia 1970, con monumentos de cartón piedra en sus fachadas y un Volkswagen rosa en el patio: [Dunas Map](https://www.dunasmap.com/post/cita-shopping-centre-playa-del-ingles). Riu Palace Maspalomas, de estilo colonial y primer hotel Palace de la cadena: [Riu](https://www.riu.com/blog/riu-te-ensena-el-antes-y-el-despues-del-riu-palace-maspalomas/). El pasaje público que cruza el hotel hacia el mirador sigue el [Plan Director de la reserva](https://www.idecanarias.es/resources/PLA_ENP_URB/GC/AD/C-07_Las_Dunas_de_Maspalomas/RNE/TIP/pd_rne_dma_mi.pdf).
## Playa Blanca (Lanzarote)

El pueblo 3D de Playa Blanca (`src/puerto/sitios/playa-blanca.ts`) se ha
modelado para el juego con las piezas de la maqueta del puerto: el puerto del
ferry con su dársena pesquera, la playa del Pueblo, la iglesia de Nuestra Señora
del Carmen con su espadaña, el paseo sobre la lava, Playa Dorada entre sus
escolleras, la Marina Rubicón con la torrecilla de la capitanía, el Castillo de
las Coloradas (Torre del Águila) sobre la punta del Águila, la Montaña Roja, Los
Ajaches y, enfrente, Lobos y la costa norte de Fuerteventura. El ferry, compartido
con Agaete y San Sebastián (`src/puerto/sitios/ferry.ts`), lleva aquí la librea de
Baleària Canarias, que heredó de Naviera Armas el Volcán de Tindaya: casco blanco,
filetes y chimeneas verde azulado, el rótulo BALEÀRIA y la obra viva roja. En Agaete,
donde solo opera Fred. Olsen, y en San Sebastián de La Gomera, donde Fred. Olsen
tiene más salidas diarias a Los Cristianos que Baleària, amarra un fast ferry de
Fred. Olsen Express: casco blanco con la proa oscura, superestructura amarilla con
la cristalera negra, «FRED. OLSEN» en azul, «EXPRESS» en rojo y la bandera roja en la
chimenea.
No se ha copiado ninguna imagen al juego: las fotografías y ortofotos solo sirvieron de referencia.

### Referencias del trazado de Playa Blanca

- Ortofoto PNOA máxima actualidad © IGN y productores PNOA, [CC BY 4.0](https://www.scne.es/). Recortes del WMS consultados entre (−13.845, 28.848) y (−13.805, 28.868).
- Posiciones de la iglesia, las playas, los muelles, la Marina Rubicón y el castillo: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con la API Overpass.
- Fechas del Castillo de las Coloradas (1741–1744, incendio de 1749 y lápida de 1769) según [Lanzarote Information](https://lanzaroteinformation.co.uk/?p=12336), [Hispanopedia](https://es.hispanopedia.com/wiki/Playa_Blanca_(Lanzarote)) y [Burgenwelt](https://www.burgenwelt.org/spanien/coloradas/burgenwelt-coloradas-objektseite.pdf).
- Fotografías de referencia en Wikimedia Commons: iglesia del Carmen, de Frank Vincentz (CC BY-SA 3.0) y Dguendel (CC BY 4.0); Castillo de las Coloradas, de Marc Ryckaert (CC BY 3.0) y Wiki05 (CC0); Marina Rubicón, de Luis Miguel Bugallo Sánchez y Frank Vincentz (CC BY-SA 3.0); Playa Dorada, de Mark (CC BY 2.0) y Frank Vincentz (CC BY-SA 3.0).
- Ferry de Baleària (antes Naviera Armas): fotografías del Volcán de Tindaya en Playa Blanca y Corralejo, de Frank Vincentz (CC BY-SA 3.0) y Ein Dahmer (CC BY-SA 4.0), y [VOLCAN DE TINDAYA 3888](https://commons.wikimedia.org/wiki/File:VOLCAN_DE_TINDAYA_3888.JPG); librea de Baleària según [Abel Matutes](https://commons.wikimedia.org/wiki/File:Balearia_Abel_Matutes.jpg), de Bahnfisch (CC BY-SA 3.0), y [Eleanor Roosevelt](https://commons.wikimedia.org/wiki/File:Eleanor_Roosevelt_IMO_9863637.jpg), de Kengu (CC0).
- Fast ferry de Fred. Olsen Express (Agaete y San Sebastián de La Gomera): fotografías del [Bencomo Express](https://commons.wikimedia.org/wiki/File:Bencomo_Express_2021_01.jpg), de Mike Peel (CC BY-SA 4.0), y del [Benchijigua Express](https://commons.wikimedia.org/wiki/File:Benchijigua_Express_01_2019-12.JPG), de Hans-Peter Balfanz (CC BY-SA 3.0); ficha del [Bentago Express](https://www.fredolsen.es/en/fleet/bentago-express) en la web de la naviera.
- Navieras de cada puerto: [terminal de Agaete de Fred. Olsen](https://www.fredolsen.es/en/agaete-terminal) (solo Fred. Olsen, a Santa Cruz de Tenerife y, con enlace en Los Cristianos, a La Gomera, La Palma y El Hierro); [Bocayna Express, Corralejo–Playa Blanca](https://www.fredolsen.es/en/fleet/bocayna-express); nota de prensa de Baleària [«Baleària toma el control efectivo de Armas Trasmediterránea en Canarias»](https://www.balearia.com/es/sala-prensa/notas-prensa/balearia-toma-el-control-efectivo-de-armas-trasmediterranea-en-canarias-y-consolida-su-liderazgo-en-espana) (18 de mayo de 2026, marca Baleària Canarias junto a la de Armas durante la transición); [programación de verano de Baleària Canarias](https://diariodeavisos.elespanol.com/canariasenred/balearia-canarias-presenta-su-programacion-de-verano-reforzando-la-conectividad-de-las-islas-con-12-barcos/) (30 de mayo de 2026: Volcán de Tindaya en Playa Blanca–Corralejo, Los Cristianos–San Sebastián–Santa Cruz de La Palma, Las Palmas con Tenerife, Arrecife, Puerto del Rosario y Morro Jable); [plan de renovación de la flota de Baleària Canarias](https://www.balearia.com/es/web/baleariacanarias/bienvenidos-a-bordo/plan-renovacion-flota) (el Volcán de Tinamar ya lleva la imagen de Baleària en el casco); [Diario de Avisos, de Los Cristianos a San Sebastián](https://diariodeavisos.elespanol.com/canariasenred/de-los-cristianos-a-san-sebastian-de-la-gomera-guia-practica-para-cruzar-entre-islas/) (hasta 5 salidas diarias de Fred. Olsen y 4 de Baleària).
- Travesía Playa Blanca–Corralejo (unos 13 km, entre 25 y 35 minutos): [Ferryhopper](https://www.ferryhopper.com/es/ferry-routes/direct/playa-blanca-corralejo) y [Direct Ferries](https://www.directferries.es/ferry_playa_blanca_corralejo.htm). Mercadillo de la Marina Rubicón los miércoles y sábados: [mercadillos.org](https://mercadillos.org/es/playa-blanca/mercadillo-marina-rubicon). Procesión marítima de la Virgen del Carmen: [La Voz de Lanzarote](https://www.lavozdelanzarote.com/en/news/culture/playa-blanca-and-its-seafaring-tradition-surrender-to-the-virgen-carmen_236548_102.html).

## La Isleta (Las Palmas de Gran Canaria)

Maqueta original hecha con primitivas en `src/puerto/sitios/isleta.ts`, sin
modelos ni texturas nuevas. El trazado sigue la ortofoto PNOA y el callejero de
OpenStreetMap con el norte arriba, comprimido a escala de juego: la dársena con
el muelle de los pesqueros y un carguero; la avenida del puerto; el Castillo de
La Luz en su jardín (mampostería, almenas de cantería, torreones redondos al
noreste y al suroeste, garita al noroeste y las cajas de acero corten de la
reforma de 2015) con el edificio de la fundación al este; la iglesia de La Luz
con sus tres rosetones y su tejado de bóvedas al oeste; las calles Juan Rejón,
La Naval y una calle alta unidas por cuestas y escaleras, entre casas de
colores con azoteas, depósitos de agua y plantas a medio acabar; los tanques de
combustible y las grúas de la terminal de contenedores al este; los volcanes y
los cuarteles al norte, y El Confital al noroeste. Licencias de composición: la
pendiente del barrio está suavizada, la puerta del castillo se ha llevado a la
cara sur para que se vea desde el puerto, El Confital está más cerca del barrio
que en la realidad y la terminal de contenedores, frente a la dársena. Los
colores de la fachada de la iglesia y las grúas no se han verificado. La
Chistera es un local del juego; no se corresponde con ningún local real de La
Isleta. Los recortes PNOA, de (−15.450, 28.130) a (−15.395, 28.185) y sus
ampliaciones, se usaron solo como consulta y no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es).
- Calles, plazas, el castillo y las parroquias: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con la API Overpass.
- [Castillo de la Luz, Wikipedia](https://es.wikipedia.org/wiki/Castillo_de_la_Luz): construido en piedra en 1494 sobre un arrecife, incendiado por la armada de Van der Does en 1599, hoy a más de 150 m del mar y sede de la Fundación Martín Chirino desde 2015.
- [La Isleta, Wikipedia](https://es.wikipedia.org/wiki/La_Isleta_(Las_Palmas_de_Gran_Canaria)), [Paisaje protegido de La Isleta](https://es.wikipedia.org/wiki/Paisaje_protegido_de_La_Isleta) y [El Confital](https://es.wikipedia.org/wiki/El_Confital): zona militar, fiestas de La Naval, la ola de El Confital y el derribo de las chabolas en 2004.
- [La Isleta in Gran Canaria, Lopesan](https://www.lopesan.com/blog/en/?p=15158): el ataque de Drake en 1595 y el Puerto de La Luz de 1883.
- [Rehabilitación de la iglesia de La Luz, RTVC](https://rtvc.es/rehabilitacion-iglesia-de-la-luz-las-palmas-de-gran-canaria-28-septiembre-202/): inaugurada en 1914, tres rosetones, bóvedas de media naranja y la Virgen de Luján Pérez.
- Fotografías de Wikimedia Commons consultadas para formas y colores: [el castillo](https://commons.wikimedia.org/wiki/File:Castillo_de_la_Luz_D81_5344_(27910263459).jpg), [su garita](https://commons.wikimedia.org/wiki/File:Castilo_de_La_Luz-torreon_Las-Palmas-Gran-Canaria.jpg), [casas de la calle Coronel Rocha](https://commons.wikimedia.org/wiki/File:Residential_by_Calle_del_Coronel_Rocha_in_La_Isleta,_Las_Palmas_de_Gran_Canaria,_Gran_Canaria,_2023_May.jpg) y [La Isleta desde el interior de la isla](https://commons.wikimedia.org/wiki/File:Mirando_hacia_La_Isleta_-_panoramio.jpg). Solo se usaron como referencia; no se incluyen en el juego.
## Playa de Las Teresitas y San Andrés

Maqueta original hecha con primitivas en `src/puerto/sitios/teresitas.ts` y
`teresitas-plano.ts`, sin assets nuevos. La media luna de la playa, el
rompeolas exento con sus dos bocas, los espigones, el paseo azul, la mediana de
palmeras, el aparcamiento, la cofradía, el cauce del barranco, el castillo y la
avenida de San Andrés se trazaron sobre recortes de la ortofoto PNOA de
(−16.205, 28.495) a (−16.175, 28.520), usados solo como consulta y fuera del
repositorio. Licencias: la curva de la playa se aplana a la mitad de su hondura
y se ensancha; el pueblo se comprime en manzanas rectas al oeste del barranco y
el cauce se endereza; el castillo queda detrás de la avenida y no en su glorieta.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) (scne.es).
- [Playa de Las Teresitas, Wikipedia](https://es.wikipedia.org/wiki/Playa_de_Las_Teresitas): 1.300 m por 80, rompeolas de casi un kilómetro a unos 150 m con una boca en cada punta, espigones de la cofradía y de la punta de los Órganos, embarque de la Virgen del Carmen.
- Diario de Avisos sobre [la arena del Sáhara](https://diariodeavisos.elespanol.com/2022/05/las-teresitas-sahara/) (obras desde 1968, unas 270.000 toneladas en 1973), [los kioscos](https://diariodeavisos.elespanol.com/2026/03/luz-verde-quioscos-las-teresitas/) y [el castillo](https://diariodeavisos.elespanol.com/2023/04/castillo-de-san-andres/).
- [Castle of San Andrés, Wikipedia](https://en.wikipedia.org/wiki/Castle_of_San_Andr%C3%A9s): torre de hacia 1706, media torre derribada por el barranco, Bien de Interés Cultural, disparos sobre el HMS Theseus en 1797 (contado como tradición).
## San Cristóbal de La Laguna

Maqueta original hecha con primitivas en `src/puerto/sitios/laguna.ts`, sin
modelos ni texturas nuevas. La cuadrícula de la Villa de Abajo, La Carrera, la
calle San Agustín y la plaza del Adelantado siguen un recorte de la ortofoto PNOA,
de (−16,3225, 28,4845) a (−16,3075, 28,4925), y el callejero de OpenStreetMap,
girados para que La Carrera corra de sur a norte y comprimidos a escala de juego.
Se representan la plaza del Adelantado con su fuente de mármol, las Casas
Consistoriales, la Casa de los Capitanes, el convento de Santa Catalina con su
mirador de celosías, el palacio de Nava, la ermita de San Miguel, la catedral de
los Remedios con sus dragos, las ruinas de San Agustín, la iglesia de la
Concepción con su torre y la plaza del Doctor Olivera. El recorte PNOA y las
fotos de consulta no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) (scne.es).
- Callejero y posiciones de los edificios: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con la API 0.6.
- Fotos de consulta de Wikimedia Commons: fachada de la catedral (La_Laguna_2022_-_main_facade.jpg), torre y plaza de la Concepción, Casas Consistoriales, palacio de Nava, convento de Santa Catalina y calle Obispo Rey Redondo.
- [Catedral de San Cristóbal de La Laguna, Wikipedia](https://es.wikipedia.org/wiki/Catedral_de_San_Crist%C3%B3bal_de_La_Laguna) e [Iglesia de la Concepción, Wikipedia](https://es.wikipedia.org/wiki/Iglesia_de_la_Concepci%C3%B3n_(San_Crist%C3%B3bal_de_La_Laguna)).
- [Plaza del Adelantado](https://www.webtenerife.co.uk/tenerife/the-island/municipalities/laguna/places-interest/plaza-adelantado/) y [Palacio de Nava](https://www.webtenerife.co.uk/tenerife/art-and-culture/architecture/traditional/palacio-de-nava), Web Tenerife; [Convento de Santa Catalina](https://www.webtenerife.co.uk/tenerife/art-and-culture/architecture/traditional/convento-de-santa-catalina).
- [Ficha de San Cristóbal de La Laguna, Patrimonio Mundial de la UNESCO](https://whc.unesco.org/es/list/929) y [crónicas sobre el incendio de San Agustín de 1964, Diario de Avisos](https://diariodeavisos.elespanol.com/2024/06/incendio-iglesia-san-agustin-la-laguna/).

## Roque de los Muchachos (La Palma)

Maqueta original hecha con primitivas en `src/puerto/sitios/roque.ts`, sin
modelos ni texturas nuevas. La cumbre, el borde de la Caldera de Taburiente, el
aparcamiento, las carreteras y la posición de cada telescopio se tomaron de un
recorte de la ortofoto PNOA y de OpenStreetMap, y se giraron para que la cámara
mire al oeste a lo largo del borde. El trazado está comprimido, sobre todo hacia
el oeste para que el GTC entre en cuadro, y los edificios van a escala de maqueta.
Se representan los roques de la cumbre con el mirador y su pretil, la pared de la
Caldera, el mar de nubes, el GTC con su edificio de control, el Galileo, el
Nordic, el William Herschel, los telescopios solares sueco y holandés, el Isaac
Newton, las cúpulas del Liverpool y el Mercator, los dos MAGIC y la LP-4. Se
dejan fuera los LST del CTA, vecinos de los MAGIC. Los recortes PNOA, de
(−17.8965, 28.746) a (−17.8735, 28.766), se usaron solo como consulta y no están
en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) (scne.es).
- Telescopios, miradores y cumbre (2.426 m): © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con la API Overpass.
- [Gran Telescopio Canarias, presentación del GTC](https://www.gtc.iac.es/gtc/presentation.php) y [descripción óptica](https://www.gtc.iac.es/observing/GTCoptics.php): espejo de 10,4 m en 36 segmentos, primera luz en 2007, cúpula de 35 m.
- [Roque de los Muchachos, Wikipedia](https://en.wikipedia.org/wiki/Roque_de_los_Muchachos), [Hispanopedia](https://es.hispanopedia.com/wiki/Roque_de_los_Muchachos) (origen del nombre, como tradición) y [Observatorio del Roque de los Muchachos, Wikipedia](https://en.wikipedia.org/wiki/Roque_de_los_Muchachos_Observatory).
- [William Herschel Telescope](https://en.wikipedia.org/wiki/William_Herschel_Telescope), [Telescopio Nazionale Galileo](https://en.wikipedia.org/wiki/Telescopio_Nazionale_Galileo) y [MAGIC](https://en.wikipedia.org/wiki/MAGIC_(telescope)), Wikipedia; diseño del edificio del Galileo según la [tesis de ESO sobre el viento en recintos de telescopios](https://www.eso.org/gen-fac/pubs/astclim/papers/lz-thesis/node26.html).
- [Parque Nacional de la Caldera de Taburiente, Wikipedia](https://en.wikipedia.org/wiki/Caldera_de_Taburiente_National_Park) y [la Ley del Cielo, IAC](https://iac.es/en/outreach/news/law-sky-30-years-old).

## Parque Nacional de Garajonay

Maqueta original hecha con primitivas en `src/puerto/sitios/garajonay.ts`, sin
modelos ni texturas nuevas. El claro de la Laguna Grande, el Alto de Garajonay,
el Contadero, la carretera dorsal y la ermita de Lourdes de El Cedro se situaron
con la ortofoto PNOA (CC BY 4.0, scne.es) y OpenStreetMap y se comprimieron a
escala de juego, con el norte hacia −z. Se representan la laurisilva y el
fayal-brezal (troncos con musgo, barbas de liquen, helechos), la bruma, el corro de
piedras y las figuras de madera de Gara y Jonay del claro, el mirador redondo de
mampostería con las aras de la cima, la ermita blanca de puerta verde y espadaña,
el arroyo de El Cedro y el Teide asomando sobre el mar de nubes. La misión del silbo
gomero, que antes tenía un mapa de tiles propio, se juega ahora en el bosque 3D.

Licencias de composición: las distancias reales (unos 4 km entre la Laguna Grande
y El Cedro) se reducen a un paseo; el sendero de El Cedro une el corazón del bosque
con la ermita, aunque en la realidad se baja a El Cedro desde el Contadero; el
«corazón del bosque» es un rincón inventado para la misión; el Teide se pone más
cerca y más grande de lo que se ve desde la cumbre.

- Ortofoto PNOA: © Instituto Geográfico Nacional, CC BY 4.0, [scne.es](https://www.scne.es/).
- Senderos, miradores y ermita: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con la API Overpass.
- [Parque nacional de Garajonay](https://es.wikipedia.org/wiki/Parque_nacional_de_Garajonay), [Alto de Garajonay](https://es.wikipedia.org/wiki/Alto_de_Garajonay) y [Leyenda de Gara y Jonay](https://es.wikipedia.org/wiki/Leyenda_de_Gara_y_Jonay), Wikipedia.
- [Garajonay: centros de visitantes y otras instalaciones](https://www.miteco.gob.es/es/red-parques-nacionales/nuestros-parques/garajonay/guia-visitante/centros.html), MITECO.
- [La Laguna Grande](https://www.hellocanaryislands.com/leisure-centers-and-tourist-attractions/la-gomera/la-laguna-grande/), Hello Canary Islands.
- Fotos de referencia en Wikimedia Commons: la cima y su mirador, el corro de piedras y las figuras de Gara y Jonay de la Laguna Grande, y la ermita de Nuestra Señora de Lourdes de El Cedro.


## San Sebastián de La Gomera

Maqueta original hecha con primitivas en `src/puerto/sitios/san-sebastian.ts`,
sin assets nuevos. El trazado sigue la ortofoto PNOA y las posiciones de
OpenStreetMap con el norte hacia −z, comprimido a escala de juego: la plaza de
las Américas, la plaza de la Constitución con sus laureles y el quiosco, la Casa
de la Aduana con el patio y el Pozo de la Aguada, la calle Real con la iglesia de
la Asunción y la Casa de Colón, el parque de la Torre del Conde, la playa de
arena negra y su paseo, la marina, la explanada con la estación marítima, el
dique del ferry y el Parador en lo alto del lomo de la Horca. El ferry es el
compartido (`src/puerto/sitios/ferry.ts`). Los recortes PNOA, de (−17.122,
28.080) a (−17.100, 28.100), se usaron solo como consulta y no están en el
repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://www.scne.es/).
- Posiciones de la Torre del Conde, la iglesia, la Casa de Colón, la Casa de la Aduana, el pozo, las plazas, la calle Real, el Parador y la estación marítima: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con la API Overpass.
- Torre del Conde (1447–1450, Hernán Peraza el Viejo, unos 15 m, muros de dos metros encalados con esquinas de cantería roja, refugio en la rebelión de 1488): [Wikipedia](https://es.wikipedia.org/wiki/Torre_del_Conde_(Canarias)), [Lonely Planet](https://www.lonelyplanet.com/points-of-interest/torre-del-conde/1463084) y [Beatriz de Bobadilla, Wikipedia](https://en.wikipedia.org/wiki/Beatriz_de_Bobadilla).
- Iglesia de la Asunción (ermita del siglo XV, tres naves, portada central de toba roja y laterales de piedra blanca, la cartela «Aquí oró Colón» como tradición): [Wikipedia](https://es.wikipedia.org/wiki/Iglesia_matriz_de_la_Asunci%C3%B3n_(San_Sebasti%C3%A1n_de_La_Gomera)) y [elDiario.es, La Gomera Ahora](https://www.eldiario.es/lagomeraahora/cultura/iglesia-Asuncion-verdadero-museo-sacro_0_259324582.html).
- Pozo de la Aguada, su cartela «Con este agua se bautizó América» y la falta de base documental de la tradición: P. Jerez Sabater en [Quiroga](https://revistaseug.ugr.es/index.php/quiroga/article/download/16513/14044/47760) y [EcuRed](https://www.ecured.cu/San_Sebasti%C3%A1n_de_La_Gomera).
- Casa de Colón (tradición oral de que Colón pernoctó allí, planta en L de dos alturas, cerámica chimú y mochica) y Casa de la Aduana (una planta en L con patio claustral): [Museos de La Gomera](https://museos.lagomera.es/en/other-centres-to-visit/).
- Parador de La Gomera en el lomo de la Horca, casona canaria sobre el acantilado con vistas al Teide: [Paradores](https://paradores.es/en/parador-de-la-gomera).


## Teror

Maqueta original hecha con primitivas en `src/puerto/sitios/teror.ts`, sin
assets nuevos. El casco sigue la ortofoto PNOA, con el norte hacia −z y
comprimido a escala de juego: la basílica de Nuestra Señora del Pino con la
Torre Amarilla, la plaza del Pino con sus árboles grandes, la calle Real de la
Plaza con la Casa de los Patronos de la Virgen y una fábrica de chorizo de
rótulo genérico. En los bordes, acercados para llegar andando, quedan la Fuente
Agria y la planta embotelladora en el barranco, la Finca de Osorio con su casona,
el jardín y la laurisilva, y la fábrica de Donuts de la carretera de El Hoyo.
Los recortes PNOA, de (−15.551, 28.058) a (−15.546, 28.0625), se usaron solo como
consulta y no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://www.scne.es/).
- Basílica del Pino (templo de 1760–1767, tres naves a dos aguas, cantería azul en la fachada, reloj en el centro con las campanas a los lados, diez gárgolas de piedra amarilla, cúpula rematada en forma de faro, torre de sillería amarilla a la derecha de la fachada, basílica menor en 1916, aparición del 8 de septiembre de 1481 como tradición): [Wikipedia](https://es.wikipedia.org/wiki/Bas%C3%ADlica_de_Nuestra_Se%C3%B1ora_del_Pino) y [EcuRed](https://www.ecured.cu/Bas%C3%ADlica_de_Nuestra_Se%C3%B1ora_del_Pino).
- Torre Amarilla (inaugurada en 1708, resto del templo anterior), calle Real con sus balcones, Fuente Agria en el barranco a menos de un kilómetro, embotellada por una empresa municipal desde 1982, y Finca de Osorio: [Turismo de Gran Canaria](https://grancanaria.com/turismo/en/the-island/municipios-de-gran-canaria/visit-teror).
- Finca de Osorio (del Cabildo desde 1981, casona central, jardines y restos de laurisilva de laureles, barbusanos y brezos): [Turismo de Teror](https://turismo.teror.es/naturaleza/?lang=en).
- Casa de los Patronos de la Virgen, junto a la entrada de la basílica en la calle Real: [Lonely Planet](https://www.lonelyplanet.com/points-of-interest/casa-de-los-patronos-de-la-virgen/1462964) y [Gran Canaria Info](https://www.grancanariainfo.co.uk/?p=69).
- Chorizo de Teror, embutido blando para untar, rojo con pimentón o blanco sin él: [Directo al Paladar](https://www.directoalpaladar.com/viajes/este-pueblo-gran-canaria-uno-bonitos-toda-canarias-hogar-uno-embutidos-curiosos-espana) y [Turismo de Teror](https://turismo.teror.es/gastronomia/?lang=en).
- Fábrica de Donuts en Teror (reparto diario por la isla en furgonetas; compraventa de la fábrica de Teror en 2016): [Gran Canaria Info](https://www.gran-canaria-info.com/en/news/delicious-daily-doughnuts-in-gran-canaria), [CNMC](https://cnmc.es/sites/default/files/1510099_0.pdf) y [Alimarket](https://www.alimarket.es/alimentacion/noticia/212879/adam-foods-acuerda-con-bimbo-adquirir-la-marca--panrico--y-dos-fabricas).

## Los Cristianos (Arona, Tenerife)

El pueblo 3D de Los Cristianos (`src/puerto/sitios/los-cristianos.ts`) se ha
modelado para el juego con las piezas de la maqueta del puerto: el muelle largo
del ferry con su escollera, la baliza del morro y el mural del muro del dique, la
dársena de los pescadores, la playa de Los Cristianos con su paseo, la plaza y la
iglesia de Nuestra Señora del Carmen (soportal de tres arcos, cimborrio y torre
del reloj), la playa de Las Vistas con sus diques y el islote de la fuente, el cono
de la montaña Chayofita con su sendero en espiral, la montaña de Guaza y, al oeste
sobre el mar, La Gomera. El ferry es el compartido de `src/puerto/sitios/ferry.ts`.
No se ha copiado ninguna imagen al juego: las fotografías y ortofotos solo sirvieron de referencia.

### Referencias del trazado de Los Cristianos

- Ortofoto PNOA máxima actualidad © IGN y productores PNOA, [CC BY 4.0](https://www.scne.es/). Recortes del WMS consultados entre (−16.738, 28.036) y (−16.698, 28.064).
- Historia (aldea de pescadores, primer muelle de 1909, línea diaria a La Gomera desde 1975, primeros turistas suecos), mural de más de 2.500 m² del dique y líneas a San Sebastián, La Estaca y Santa Cruz de La Palma: [Wikipedia, Los Cristianos](https://es.wikipedia.org/wiki/Los_Cristianos).
- Iglesia del Carmen (ermita de 1924, parroquia en 1963, templo actual inaugurado el 23 de diciembre de 1990): [Hispanopedia](https://es.hispanopedia.com/wiki/Iglesia_de_Nuestra_Se%C3%B1ora_del_Carmen_(Los_Cristianos)); fachada según la fotografía «Church white Tenerife.JPG» de Wikimedia Commons.
- Montaña de Guaza (Monumento Natural, unos 424 m): [Cabildo de Tenerife](https://www.tenerife.es/portalcabtfe/en/component/content/article/46-temas/medio-ambiente-de-tenerife/1007-la-montana-de-guaza?Itemid=277) y [Komoot](https://www.komoot.com/highlight/118761).
- Playa de Las Vistas, artificial y protegida por diques: [spain.info](https://www.spain.info/es/playa/vistas/) y [Webtenerife](https://www.webtenerife.co.uk/what-see/beaches/las+vistas.htm).

## Ajuy y sus cuevas (Fuerteventura)

`src/puerto/sitios/ajuy.ts` traza el caserío, la playa de arena negra del
Puerto de la Peña, el sendero del acantilado con los hornos de cal y la Caleta
Negra con sus cuevas sobre recortes de la ortofoto PNOA entre (−14.162, 28.394)
y (−14.150, 28.4065). El mapa se gira para que el mar quede delante (el norte
real apunta a −x) y se comprime: de la playa a las cuevas hay unos 500 m y el
acantilado se queda en unos pocos metros de maqueta. Los recortes se usaron solo
como consulta y no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) ([scne.es](https://www.scne.es/)).
- [Cuevas de Ajuy, Hello Canary Islands](https://www.hellocanaryislands.com/nature-spaces/fuerteventura/cuevas-de-ajuy/): rocas sedimentarias de fondo oceánico del Cretácico, las más antiguas de Canarias; duna fósil y hornos de cal junto al mar.
- [Caleta Negra, Showcaves](https://showcaves.com/english/es/caves/CaletaNegra.html): sendero desde el extremo norte de la bahía, cal embarcada sobre todo hacia Gran Canaria hasta el siglo XIX, cuevas sin luz.
- [Ajuy, Wikipedia](https://en.wikipedia.org/wiki/Ajuy,_P%C3%A1jara): el Puerto de la Peña como puerto de Betancuria y el desembarco de Béthencourt cerca de Ajuy en 1402.
- Steiner et al., «Mesozoic sequence of Fuerteventura (Canary Islands): witness of Early Jurassic sea-floor spreading in the central Atlantic», *GSA Bulletin* 110 (1998), y Renz, Bernoulli y Hottinger (1992): basaltos de dorsal oceánica y sedimentos del Jurásico y el Cretácico del Complejo Basal de Fuerteventura.


## Las Cañadas del Teide

Maqueta original hecha con primitivas en `src/puerto/sitios/canadas.ts`, sin
assets nuevos. El trazado sigue la ortofoto PNOA y las posiciones de
OpenStreetMap, girado para que −z apunte al nornoroeste (al Teide) y comprimido
a unos 16 m por unidad: el mirador de La Ruleta, el Roque Cinchado, Torrotito,
La Catedral y el resto de la hilera de los Roques de García, el Llano de Ucanca,
las coladas, la TF-21, el Parador con el centro de visitantes de Cañada Blanca,
la ermita de las Nieves y la base del teleférico. El Teide y Pico Viejo están
acercados y algo realzados para que dominen la vista. Los recortes PNOA, de
(−16.641, 28.2175) a (−16.624, 28.2305), se usaron solo como consulta y no están
en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://www.scne.es/).
- Posiciones de los roques, el Llano de Ucanca, la TF-21, el Parador, la ermita, los aparcamientos y los miradores: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con la API Overpass.
- Roque Cinchado, sus apodos «Árbol de Piedra» y «Dedo de Dios» y su altura (27–30 m): [Barceló, guía de turismo](https://www.barcelo.com/guia-turismo/es/espana/tenerife/que-ver/roques-garcia/) y [Komoot](https://www.komoot.com/highlight/447636).
- Ermita de Nuestra Señora de las Nieves (una nave rectangular con pórtico de arco, tenida por el templo cristiano a más altitud de España): [Wikipedia](https://es.wikipedia.org/wiki/Ermita_de_Nuestra_Se%C3%B1ora_de_las_Nieves_(Las_Ca%C3%B1adas_del_Teide)).
- Fotos de referencia en Wikimedia Commons: el Roque Cinchado con el Teide detrás («2017-Teide eue-33»), el Parador y el centro de visitantes de Cañada Blanca («20211127.Nationalpark El Teide,Teneriffa.-059.1») y el panorama del Parador y la ermita bajo Guajara («Parador de Las Cañadas del Teide 1»).

## Puerto del Rosario (Fuerteventura)

Maqueta original hecha con primitivas en `src/puerto/sitios/puerto-del-rosario.ts`,
sin modelos ni texturas nuevas. El trazado sigue la ortofoto PNOA girada para que
el Atlántico, al este, quede en +z: el muelle grande con el ferry, las navieras y
los contenedores; el puerto deportivo; la avenida marítima con esculturas; la
iglesia de Nuestra Señora del Rosario (torre blanca con molduras grises, reloj,
campanario de dos arcos y chapitel con óculo); la Casa Museo Unamuno con su
estatua de bronce; la estatua sedente de Manuel Velázquez Cabrera; Las Cabras y el
baifo de Emiliano Hernández; el muelle chico; el dique de Playa Chica con el
esqueleto del rorcual tropical; Playa Chica (de Los Pozos) y los hornos de cal de
la familia Morales. No se ha copiado ninguna imagen al juego.

### Referencias del trazado de Puerto del Rosario

- Ortofoto PNOA máxima actualidad © IGN y productores PNOA, [CC BY 4.0](https://www.scne.es/). Recortes del WMS consultados entre (−13.872, 28.484) y (−13.850, 28.506).
- Posiciones de la iglesia, la Casa Museo Unamuno, las esculturas, el esqueleto de ballena, la playa y los hornos de cal: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con Nominatim y la API Overpass.
- Fotografías de referencia en Wikimedia Commons: iglesia de Nuestra Señora del Rosario, Casa Museo Unamuno, estatua de Unamuno y Las Cabras (serie «Puerto del Rosario … ies», de Frank Vincentz, CC BY-SA 3.0); estatuas de Unamuno y de Velázquez Cabrera (serie «20211124.Fuerteventura.Puerto del Rosario.escultura»), consultadas en [Commons](https://commons.wikimedia.org/).
- Iglesia empezada en 1824, de una sola nave: [Guía Repsol](https://www.guiarepsol.com/es/fichas/monumento/iglesia-de-nuestra-senora-del-rosario-10920/). Unamuno en el hotel Fuerteventura de marzo a julio de 1924: [Hello Canary Islands](https://www.hellocanaryislands.com/museums-and-places-of-interest/fuerteventura/unamuno-house-museum/) y [Barceló](https://www.barcelo.com/guia-turismo/es/espana/fuerteventura/que-ver/casa-museo-unamuno/). Puerto de Cabras hasta 1956 y simposio de escultura anual desde 2001: [Wikipedia](https://es.wikipedia.org/wiki/Puerto_del_Rosario). Las Cabras, de Emiliano G. Hernández: placa del Parque Escultórico. Velázquez Cabrera, de Tiscamanita, promotor de los cabildos: [Wikipedia](https://es.wikipedia.org/wiki/Manuel_Vel%C3%A1zquez_Cabrera). Playa Chica y el rorcual tropical: [Capture the Atlas](https://capturetheatlas.com/es/que-ver-en-puerto-del-rosario/).


## Pájara (Fuerteventura)

Maqueta original hecha con primitivas en `src/puerto/sitios/pajara.ts`, sin
assets nuevos. El trazado sigue la ortofoto PNOA y las posiciones de
OpenStreetMap con el norte hacia −z, comprimido a algo más de la mitad: la plaza
de Nuestra Señora de Regla con la noria sobre su pozo y los laureles de Indias,
la iglesia de dos naves con la portada labrada de la nave del evangelio y la
torre al norte, el Ayuntamiento, el barranco de Pájara con sus palmeras al norte
y las lomas peladas alrededor. Licencias de composición: la calle principal, que
en realidad cruza en diagonal al sur de la iglesia, va recta de oeste a este; el
barranco se acerca mucho a la plaza y el aparcamiento que hay entre ambos
desaparece, con el Centro Cultural de espaldas al paseo; la noria queda en el
centro de la plaza, algo más cerca de la iglesia; los laureles se apartan del
atrio para dejar ver la portada; el casco viejo, al suroeste, se reduce a una
calle y una traviesa; las huertas se acercan, y las lomas se juntan alrededor
del valle.
Los relieves de la portada (soles, serpientes, aves, cabezas con plumas) se
simplifican a discos, anillos y remates. Los recortes PNOA, de (−14.113, 28.346)
a (−14.101, 28.356), se usaron solo como consulta y no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://www.scne.es/).
- Posiciones de la iglesia, la noria y el pozo, el Ayuntamiento, la biblioteca, el Centro Cultural y el barranco de Pájara: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con la API Overpass.
- Iglesia de Nuestra Señora de Regla (BIC desde 1986; dos naves con tejados de teja, la de la epístola más reciente; fecha de 1687 en un tirante; ayuda de parroquia en 1711; portada de cantería con soles, serpientes, luna, cabezas con plumas, aves y leones; influencia azteca para unos y la *Iconología* de Cesare Ripa para otros): [Wikipedia, vía Hispanopedia](https://es.hispanopedia.com/wiki/Ermita_de_Nuestra_Se%C3%B1ora_de_Regla_(P%C3%A1jara)).
- [Pájara, Wikipedia](https://es.wikipedia.org/wiki/P%C3%A1jara): el casco a 196 m de altitud y el municipio, el más extenso de Canarias.
- [Pájara, Fuerteventura Guide](https://www.fuerteventuraguide.com/?p=948): la plaza arbolada, la noria de tiro de camello o burro, el Ayuntamiento entre la iglesia y el Centro Cultural.
- Fotografías de Wikimedia Commons consultadas para formas y colores: [la iglesia desde la plaza](https://commons.wikimedia.org/wiki/File:Fuerteventura-P%C3%A1jara-Nuestra_Se%C3%B1ora_de_Regla-02-2015-gje.jpg), [la portada](https://commons.wikimedia.org/wiki/File:Fuerteventura-P%C3%A1jara-Nuestra_Se%C3%B1ora_de_Regla-04-Portal-2015-gje.jpg), [la fachada con la torre](https://commons.wikimedia.org/wiki/File:P%C3%A1jara_village_-_Plaza_de_Nuestra_Se%C3%B1ora_de_Regla-FV-30_-_Iglesia_ex_01_ies.jpg), [el detalle de los relieves](https://commons.wikimedia.org/wiki/File:Aztekische_Kirche.jpg), [la noria y el Ayuntamiento](https://commons.wikimedia.org/wiki/File:P%C3%A1jara_village_-_Plaza_de_Nuestra_Se%C3%B1ora_de_Regla-FV-30_-_Ayuntamiento%2BNoria_01_ies.jpg) y [la noria bajo los laureles](https://commons.wikimedia.org/wiki/File:P%C3%A1jara_village_-_Plaza_de_Nuestra_Se%C3%B1ora_de_Regla-FV-30_-_Noria_01_ies.jpg). Solo se usaron como referencia; no se incluyen en el juego.

## Garachico (Tenerife)

Maqueta original hecha con primitivas en `src/puerto/sitios/garachico.ts`, sin
assets nuevos. El trazado sigue la ortofoto PNOA y las posiciones de
OpenStreetMap, girado 180° para que el mar abierto quede al norte, delante de la
cámara, y comprimido a escala de juego: el castillo de San Miguel junto a la
avenida, las piscinas de El Caletón sobre la lava de 1706, el muelle del oeste,
la plaza de la Libertad con sus laureles de Indias, el quiosco y la estatua de
Simón Bolívar, la iglesia de Santa Ana con su torre, el convento de San
Francisco con sus dos claustros y la iglesia de los Ángeles, la calle de casas
de balcones, el parque de la Puerta de Tierra con su lagar, el risco con la
lengua de la colada de 1706 y el Roque de Garachico mar adentro. Los recortes
PNOA, de (−16.778, 28.365) a (−16.758, 28.383), se usaron solo como consulta y
no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://www.scne.es/).
- Posiciones del castillo, El Caletón, el Roque, la plaza, Santa Ana, San Francisco y la Puerta de Tierra: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultadas con Nominatim.
- Castillo de San Miguel (planta cuadrada de unos 15 m, puerta única al sur, pretil almenado con dos garitones, 1575–1587, sin daños en 1706): [Hispanopedia](https://es.hispanopedia.com/wiki/Castillo_de_San_Miguel_(Garachico)) y [Los Pueblos Más Bonitos de España](https://lospueblosmasbonitosdeespana.org/pueblos/garachico/pois/castillo-de-san-miguel).
- Erupción del 5 de mayo de 1706 (volcán de Trevejo, el puerto sepultado, sin víctimas), El Caletón y el Roque: [Garachico, Wikipedia](https://es.wikipedia.org/wiki/Garachico).
- Santa Ana (hacia 1520, rehecha tras 1706, Cristo de caña de maíz), San Francisco (1524, dos claustros de tea, Casa de la Cultura), la Puerta de Tierra y su lagar, el Roque y la espadaña del castillo: [La Maleta Inquieta](https://lamaletainquieta.com/garachico/) e [Iglesia de Santa Ana, Wikipedia](https://es.wikipedia.org/wiki/Iglesia_de_Santa_Ana_(Garachico)).
- Plaza de la Libertad (laureles de Indias y estatua de Simón Bolívar): [Lonely Planet](https://www.lonelyplanet.com/points-of-interest/plaza-de-la-libertad/1614933) y [Los Pueblos Más Bonitos de España](https://lospueblosmasbonitosdeespana.org/pueblos/garachico/pois/plaza-de-la-libertad?lang=en).


## Los Gigantes

Maqueta original hecha con primitivas en `src/puerto/sitios/gigantes.ts`, sin
assets nuevos. El trazado sigue la ortofoto PNOA a unos 7 m por unidad, girado
135° para que el mar abierto del noroeste quede delante: la dársena con sus
pantalanes, el dique con su escollera de bloques y el espigón de la gasolinera,
el muelle de las excursiones, el edificio de soportales y tejas rojas que cierra
la dársena, la playa de Los Guíos, el pueblo de apartamentos blancos en terrazas
y el gran bloque escalonado contra el escarpe. Los acantilados son una pared de
coladas por capas de unos 30 a 62 unidades (de 210 a 430 m a escala de planta,
por debajo de los 300–600 m reales para que quepan en el encuadre), que dobla mar
adentro hacia el norte, más comprimida que en la realidad. La Gomera asoma en el
horizonte del oeste. Los recortes PNOA, de (−16.856, 28.240) a (−16.826, 28.270),
se usaron solo como consulta y no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://www.scne.es/).
- Acantilados de Los Gigantes (basalto, entre 300 y más de 600 m, el nombre guanche de «Muralla del Infierno» o «del Diablo», los barrancos que acaban en calas): [Wikipedia](https://es.wikipedia.org/wiki/Acantilados_de_Los_Gigantes).
- Playa de Los Guíos (arena negra y rocas, junto al dique que cierra el puerto deportivo): [Spain.info](https://www.spain.info/es/playa/guios/) y [Canarias Lovers](https://canarias-lovers.com/es/mejores-playas-los-gigantes-tenerife).
- Excursiones de avistamiento de cetáceos desde el puerto: [Capture the Atlas](https://capturetheatlas.com/es/los-gigantes-tenerife/).

## Santa Cruz de Tenerife

La capital 3D (`src/puerto/sitios/santa-cruz.ts`, con su plano en
`santa-cruz-plano.ts`) se ha modelado con las piezas de la maqueta del puerto: la
plaza de España con su lago redondo y el Monumento a los Caídos, el Palacio Insular
con su torre del reloj, la plaza de la Candelaria con el Triunfo, la calle del
Castillo, la iglesia de la Concepción con su torre, el muelle de Ribera con el
ferry, la dársena, el dique del Este, el parque García Sanabria con su reloj de
flores, el Auditorio de Tenerife, el castillo de San Juan y los montes de Anaga.
El Auditorio y el castillo de San Juan, que están un kilómetro al sur, y el parque
García Sanabria se han acercado al centro por composición. No se ha copiado
ninguna imagen al juego: las ortofotos y fotografías solo sirvieron de referencia.

### Referencias del trazado de Santa Cruz de Tenerife

- Ortofoto PNOA máxima actualidad © IGN y productores PNOA, [CC BY 4.0](https://www.scne.es/). Recortes del WMS consultados entre (−16.262, 28.452) y (−16.236, 28.478).
- Monumento a los Caídos (1947, unos 25 m): [Wikipedia](https://en.wikipedia.org/wiki/Monument_to_the_Fallen_(Santa_Cruz_de_Tenerife)) y la prensa local sobre el debate de los vestigios franquistas ([eldiario.es](https://www.eldiario.es/canariasahora/tenerifeahora/sociedad/mapa-listado-completo-vestigios-franquistas-santa-cruz-tenerife_1_8732939.html), [Diario de Avisos](https://diariodeavisos.elespanol.com/2026/06/memoria-democratica-retirada-monumento-a-franco-de-santa-cruz/)).
- Palacio Insular (José Enrique Marrero Regalado, 1935–1940, reloj de la torre de 1950): [Wikipedia](https://en.wikipedia.org/wiki/Palacio_Insular_de_Tenerife) y el [Cabildo de Tenerife](https://www.tenerife.es/portalcabtfe/en/the-council-of-tenerife/la-institucion/la-sede).
- Iglesia de la Concepción (cinco naves, torre de 1786): [Wikipedia](https://en.wikipedia.org/wiki/Iglesia_de_la_Concepci%C3%B3n_(Santa_Cruz_de_Tenerife)) y [inSpain](https://www.inspain.org/es/tenerife/santa-cruz-de-tenerife/iglesia-de-la-concepcion-en-santa-cruz/).
- Muelle de Ribera como terminal de Fred. Olsen: [fredolsen.es](https://www.fredolsen.es/en/destinations/tenerife).

## Corralejo (Fuerteventura)

El pueblo 3D de Corralejo (`src/puerto/sitios/corralejo.ts`) se ha modelado
para el juego con las piezas de la maqueta del puerto: el dique del ferry con su
muro alto, la rampa y el ferry compartido (`src/puerto/sitios/ferry.ts`), la
marina, el pantalán de los barcos de Lobos, el Muelle Chico con su playita, las
estatuas del Monumento al Marinero y La mujer del pescador en la Avenida
Marítima, la calle de la Iglesia con su vitrina de aperos en el suelo, la plaza
Patricio Calero, la avenida Nuestra Señora del Carmen, un molino, la playa
grande del sur y, al fondo, las dunas blancas del Parque Natural de Corralejo,
la Montaña Roja, los volcanes de Bayuyo, el islote de Lobos con La Caldera y el
faro de Martiño, y Lanzarote con Los Ajaches y Playa Blanca. No se ha copiado
ninguna imagen al juego: las fotografías y ortofotos solo sirvieron de referencia.

### Referencias del trazado de Corralejo

- Ortofoto PNOA máxima actualidad © IGN y productores PNOA, [CC BY 4.0](https://www.scne.es/). Recortes del WMS consultados entre (−13.90, 28.69) y (−13.80, 28.77).
- Posiciones de las playas, las calles peatonales, las plazas Patricio Calero y Félix Estévez, las estatuas del paseo, el molino y los diques: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL, consultados con la API Overpass.
- Historia del pueblo de pescadores, llegada del turismo en los años setenta, peatonalización de la calle principal y patrona: [Wikipedia, Corralejo (La Oliva)](https://es.wikipedia.org/wiki/Corralejo_(La_Oliva)). Conciertos de verano en la plaza Patricio Calero y el Muelle Chico como origen del pueblo: [Capture the Atlas](https://capturetheatlas.com/es/que-ver-en-corralejo/) (resultados de búsqueda). Barcos a Lobos y playas del pueblo: [Capture the Atlas](https://capturetheatlas.com/es/playas-en-corralejo).
- Parque Natural de Corralejo (2.668,7 ha, arena organógena de conchas, hasta la Montaña Roja): [spain.info](https://www.spain.info/es/naturaleza/parque-natural-dunas-corralejo/).
- Fotografías de referencia en Wikimedia Commons: calle de la Iglesia, calle del Muelle y muelle del ferry, de Frank Vincentz (CC BY-SA 3.0); costa y Lobos, de Matt Cannella (dominio público); Corralejo desde Bayuyo, de Andy Mitchell (CC BY-SA 2.0); Lanzarote y Lobos desde las Grandes Playas, de Rita Siklosi (CC BY-SA 4.0).

## Gran Tarajal (Tuineje, Fuerteventura)

Trazado sobre la ortofoto PNOA con el norte hacia −z y sin girar, a unos 20 m
por unidad en planta: la marina tras el contradique, la explanada del puerto y
el dique con su codo, la playa de arena negra con la avenida Paco Hierro, la
plaza de la Candelaria con su fuente, la iglesia y la boca del barranco, entre
la montaña de poniente y el morro de levante. Licencias de composición: la
fachada del mar, que en la realidad corre en diagonal del puerto a la plaza, se
endereza de oeste a este; la playa se dibuja más ancha y con la orilla recta; el
barranco desemboca en el extremo este de la playa, más al este que el real; la
iglesia mira al sur, hacia el paseo; las calles del pueblo siguen una
cuadrícula alineada con los ejes, y las lomas del este se acercan al pueblo. Los
recortes PNOA, entre (−14.040, 28.195) y (−14.005, 28.225), se usaron solo como
consulta y no están en el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es) ([scne.es](https://www.scne.es/)).
- Fotografías de Wikimedia Commons consultadas para formas y colores: la [iglesia de Nuestra Señora de Candelaria y su plaza](https://commons.wikimedia.org/wiki/File:Tuineje_Gran_Tarajal_-_Plaza_de_la_Candelaria_-_Iglesia_de_Nuestra_Se%C3%B1ora_de_Candelaria_05_ies.jpg), [su campanario](https://commons.wikimedia.org/wiki/File:Tuineje_Gran_Tarajal_-_Plaza_de_la_Candelaria_-_Iglesia_de_Nuestra_Se%C3%B1ora_de_Candelaria_03_ies.jpg), [la fuente de la plaza](https://commons.wikimedia.org/wiki/File:Tuineje_Gran_Tarajal_-_Plaza_de_la_Candelaria_01_ies.jpg), [la avenida Paco Hierro](https://commons.wikimedia.org/wiki/File:Tuineje_Gran_Tarajal_-_Avenida_Paco_Hierro_08_ies.jpg) y [el puerto](https://commons.wikimedia.org/wiki/File:Tuineje_Gran_Tarajal_-_Calle_Mat%C3%ADas_L%C3%B3pez_-_port_01_ies.jpg), de Frank Vincentz (CC BY-SA 3.0); la [playa desde el oeste](https://commons.wikimedia.org/wiki/File:Gran_Tarajal_(from_the_west).jpg) y [la marina](https://commons.wikimedia.org/wiki/File:Puerto_de_Gran_Tarajal_(marina_area_wide).jpg), de Addshore (CC BY-SA 4.0). Solo se usaron como referencia; no se incluyen en el juego.
- Playa de arena negra y fina de unos 800 m: [Hello Canary Islands](https://www.hellocanaryislands.com/beaches/fuerteventura/gran-tarajal/) y [guía de Barceló](https://www.barcelo.com/guia-turismo/es/espana/fuerteventura/que-ver/gran-tarajal/), que también cuenta el origen del nombre en el tarajal y el desembarco inglés de octubre de 1740.
- El barranco lleno de tarajales a mediados del siglo XIX: [Tesoro de los diccionarios históricos, RAE, «tarajal»](https://www.rae.es/tdhle/tarajal).
- Fiestas de la Candelaria en febrero en la parroquia de Gran Tarajal: [Festivales de España](https://www.festivalesdeespana.com/festival/fiestas-de-nuestra-senora-de-la-candelaria-gran-tarajal-tuineje).

## Betancuria (Fuerteventura)

Maqueta original hecha con primitivas en `src/puerto/sitios/betancuria.ts`, sin
modelos ni texturas nuevas. La iglesia de Santa María, la plaza, el barranco, el
Museo Arqueológico, la ermita de San Diego y las ruinas del convento de San
Buenaventura se situaron con la ortofoto PNOA (© IGN y productores del PNOA,
CC BY 4.0, scne.es) y las coordenadas de OpenStreetMap (© colaboradores de
OpenStreetMap, ODbL), y se comprimieron a escala de juego con el norte hacia −z.
Datos históricos (fundación hacia 1404, capitalidad hasta 1834, convento de 1416,
saqueo de Xabán Arráez en 1593, obispado de 1424 a 1431) contrastados en
[Wikipedia, Betancuria](https://es.wikipedia.org/wiki/Betancuria),
[elDiario.es, visita a Betancuria](https://www.eldiario.es/viajes/visita-betancuria-pueblo-bonito-fuerteventura-canarias_1_8447247.html)
y [Turespaña, iglesia de Santa María](https://www.spain.info/es/destino/betancuria).
El mapa de tiles `betancuria.tmj` se conserva para la misión del queso majorero:
lo abre el rincón «Camino del malpaís» mientras la misión no está completada.

Licencias de composición: los unos 400 m entre la iglesia y el convento se
reducen a un paseo corto; la iglesia se simplifica a una nave con capilla mayor
y sacristía (la real tiene tres naves); la torre se pone junto a la portada de
poniente, al noroeste, y su remate se inventa a partir de las torres canarias de
cantería; el cauce se encauza entre muros rectos y se ensancha; la ermita de San
Diego se acerca a la puerta del convento; las casas de alrededor son genéricas.

## Puerto de la Cruz

Maqueta original hecha con primitivas en `src/puerto/sitios/puerto-de-la-cruz.ts`,
sin assets nuevos. El casco y la orilla siguen la ortofoto PNOA, girados media
vuelta para que el mar quede delante y comprimidos a escala de juego (los
extremos, la playa Jardín y el Lago Martiánez, más que el centro): el muelle
pesquero con sus barcas varadas, el dique de bloques y su explanada, la Casa de
la Aduana con su balcón de tea, la plaza de Europa con sus cañones y el
Ayuntamiento, la plaza del Charco con sus laureles de Indias, la calle Quintana,
la iglesia de la Peña de Francia con su torre de tres cuerpos, el paseo y la
ermita de San Telmo, el Lago Martiánez, el castillo de San Felipe y la playa
Jardín, y al fondo el valle de La Orotava y el Teide. Los recortes PNOA, de
(−16.564, 28.408) a (−16.535, 28.4215), se usaron solo como consulta y no están en
el repositorio.

- [Ortofoto PNOA, servicio WMS del IGN](https://www.ign.es/wms-inspire/pnoa-ma), © Instituto Geográfico Nacional y productores del PNOA, [CC BY 4.0](https://www.scne.es/).
- Puerto de la Cruz (Casa de la Real Aduana fundada en 1620; castillo de San Felipe del siglo XVII contra los piratas; Lago Martiánez de César Manrique, inaugurado en 1977; playa Jardín de Manrique; ermita de San Telmo): [Wikipedia](https://es.wikipedia.org/wiki/Puerto_de_la_Cruz).
- Iglesia de Nuestra Señora de la Peña de Francia (1697, tres naves de teja, torre de tres cuerpos adosada a la fachada): [Wikipedia](https://es.wikipedia.org/wiki/Iglesia_de_Nuestra_Se%C3%B1ora_de_la_Pe%C3%B1a_de_Francia_(Puerto_de_la_Cruz)).
- Plaza del Charco («del Charco de los Camarones») y sus laureles de Indias traídos de Cuba, que el juego cuenta como tradición: [CIT Puerto de la Cruz](https://citpuertodelacruz.com/plaza-del-charco-2/) y [Web Tenerife](https://www.webtenerife.co.uk/tenerife/the-island/municipalities/puerto-cruz/places-interest/plaza-charco).
