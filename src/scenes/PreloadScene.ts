import Phaser from 'phaser';
import { NPCS_BQ, SPRITES_BQ } from '../data/enemigos';
import { iniciarOrquestador } from '../sistemas/Orquestador';
import { SaveManager } from '../sistemas/SaveManager';
import { crearTexturasVehiculos } from '../sistemas/vehiculos';
import { ISLAS } from '../data/islas';
import { PORTADA } from '../data/dialogos';

interface SpriteBq {
  width: number;
  height: number;
  animations: Record<string, { row: number; length: number }>;
}

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('Preload');
  }

  preload(): void {
    // La barra es la de la pantalla de carga de index.html, que sigue a la vista hasta la portada.
    const carga = document.getElementById('carga');
    const barra = carga?.querySelector<HTMLElement>('.barra i');
    const estado = carga?.querySelector<HTMLElement>('.estado');
    carga?.classList.add('medida');
    this.load.on('progress', (v: number) => {
      if (barra) barra.style.width = `${Math.round(v * 100)}%`;
    });
    this.load.on('fileprogress', (file: Phaser.Loader.File) => {
      const isla = Object.values(ISLAS).find((i) => file.key.endsWith(i.id));
      if (estado && isla) estado.textContent = `${PORTADA.cargando} ${isla.nombre}…`;
    });
    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      if (estado) estado.textContent = `${PORTADA.error}: ${file.key}`;
    });

    // Ilustraciones de islas y mapas
    for (const isla of Object.values(ISLAS)) {
      this.load.image(`isla-${isla.id}`, `assets/islas/${isla.id}.webp`);
      this.load.tilemapTiledJSON(`map-${isla.id}`, `assets/maps/islas/${isla.id}.tmj`);
    }
    this.load.image('mapa-mundo', 'assets/islas/carta-canarias.webp');
    this.load.image('titulo-fondo', 'assets/titulo/archipielago-aereo.jpg');

    // Mapas de detalle (tilemap Tiled + tilesets) e islas
    this.load.tilemapTiledJSON('map-pueblo', 'assets/maps/pueblo.tmj');
    this.load.tilemapTiledJSON('map-dunas', 'assets/maps/dunas.tmj');
    this.load.tilemapTiledJSON('map-las-palmas', 'assets/maps/las-palmas.tmj');
    this.load.tilemapTiledJSON('map-roque-nublo', 'assets/maps/roque-nublo.tmj');
    this.load.tilemapTiledJSON('map-casa-cueva', 'assets/maps/casa-cueva.tmj');
    for (const m of ['timanfaya', 'jameos', 'betancuria']) {
      this.load.tilemapTiledJSON(`map-${m}`, `assets/maps/${m}.tmj`);
    }
    // Terrenos LPC (scripts/lpc-a-wang.py): la clave es el nombre del tileset en el .tmj
    for (const t of ['lava', 'picon', 'tierra-roja', 'arena', 'camino', 'agua', 'hierba']) {
      this.load.image(`lpc-${t}`, `assets/tilesets/lpc-${t}-32.png`);
    }
    this.load.image('tiles-pueblo', 'assets/tilesets/tuxemon-32px-extruido.png');
    this.load.image('tiles-dunas', 'assets/tilesets/pixellab-dunas-32.png');
    this.load.image('tiles-plaza', 'assets/tilesets/pixellab-pueblo-32.png');
    this.load.image('tiles-ciudad', 'assets/tilesets/pixellab-ciudad-32.png');
    for (const ts of ['cumbre-camino', 'cumbre-risco', 'cumbre-presa', 'casa-cueva']) {
      this.load.image(`tiles-${ts}`, `assets/tilesets/pixellab-${ts}-32.png`);
    }

    // Personajes
    this.load.spritesheet('viajero','assets/sprites/viajero.png',{frameWidth:32,frameHeight:64});
    this.load.spritesheet('hero', 'assets/sprites/hero.png', {
      frameWidth: 32,
      frameHeight: 32,
    });
    // Sprites de BrowserQuest a escala 2: el JSON original trae tamaño de frame y animaciones
    for (const s of [...SPRITES_BQ, ...NPCS_BQ, 'item-sword1', 'death']) {
      this.load.json(`bqjson-${s}`, `assets/sprites/bq/${s}.json`);
      this.load.once(`filecomplete-json-bqjson-${s}`, (_k: string, _t: string, d: SpriteBq) => {
        this.load.spritesheet(`bq-${s}`, `assets/sprites/bq/${s}.png`, {
          frameWidth: d.width * 2,
          frameHeight: d.height * 2,
        });
      });
    }
    this.load.image('bq-chest', 'assets/sprites/bq/chest.png');
    // Decor PixelLab (props de mapa)
    this.load.image('decor-palmera', 'assets/sprites/pixellab-palmera.png');
    this.load.image('decor-roca-duna', 'assets/sprites/pixellab-roca-duna.png');
    this.load.image('decor-casa-canaria', 'assets/sprites/pixellab-casa-canaria.png');
    this.load.image('decor-catedral-lp', 'assets/sprites/pixellab-catedral-lp.png');
    this.load.image('decor-casa-vegueta', 'assets/sprites/pixellab-casa-vegueta.png');
    this.load.image('decor-casa-triana', 'assets/sprites/pixellab-casa-triana.png');
    this.load.image('decor-pino-canario', 'assets/sprites/pixellab-pino-canario.png');
    for (const p of ['arbusto', 'aguja-volcanica', 'aguja-ocre', 'roca-malpais']) {
      this.load.image(`decor-${p}`, `assets/sprites/lpc-${p}.png`);
    }

    // Audio
    this.load.audio('musica-titulo', 'assets/audio/title-music.ogg');
    this.load.audio('musica-mapa', 'assets/audio/overworld-music.ogg');
    this.load.audio('musica-isla', 'assets/audio/island-music.ogg');
    this.load.audio('sfx-npc', 'assets/audio/npc.mp3');
    this.load.audio('sfx-chest', 'assets/audio/chest.mp3');
    this.load.audio('sfx-loot', 'assets/audio/loot.mp3');
    this.load.audio('sfx-teleport', 'assets/audio/teleport.mp3');
    this.load.audio('sfx-achievement', 'assets/audio/achievement.mp3');
    this.load.audio('sfx-hit', 'assets/audio/hit1.mp3');
    this.load.audio('sfx-hurt', 'assets/audio/hurt.mp3');
  }

  create(): void {
    this.crearAnimaciones();
    this.crearTexturasGeneradas();
    if (SaveManager.cargar()) {
      this.scene.start('Title');
      return;
    }
    this.registry.set('partida', SaveManager.nueva());
    iniciarOrquestador(this.game);
    document.getElementById('carga')?.remove();
    this.scene.start('Puerto');
  }

  private crearAnimaciones(): void {
    const dirs = ['front', 'back', 'left', 'right'] as const;
    for (const [fila,dir] of dirs.entries()) {
      this.anims.create({
        key: `viajero-${dir}-walk`,
        frames: this.anims.generateFrameNumbers('viajero',{start:fila*5+1,end:fila*5+4}),
        frameRate:10, repeat:-1,
      });
    }
    // BrowserQuest: <sprite>-<animación> (walk_right, idle_down, death…); la izquierda es flipX
    for (const s of [...SPRITES_BQ, ...NPCS_BQ, 'item-sword1', 'death']) {
      const d = this.cache.json.get(`bqjson-${s}`) as SpriteBq;
      const columnas = this.textures.get(`bq-${s}`).getSourceImage().width / (d.width * 2);
      for (const [nombre, a] of Object.entries(d.animations)) {
        const inicio = a.row * columnas;
        this.anims.create({
          key: `${s}-${nombre}`,
          frames: this.anims.generateFrameNumbers(`bq-${s}`, { start: inicio, end: inicio + a.length - 1 }),
          frameRate: nombre === 'death' ? 12 : 6,
          repeat: nombre === 'death' ? 0 : -1,
        });
      }
    }
  }

  /** Texturas simples generadas en runtime para lo que aún no tiene sprite. */
  private crearTexturasGeneradas(): void {
    const g = this.make.graphics({ x: 0, y: 0 }, false);

    // Cabra: cuerpo blanco, cabeza con cuernos (24×24)
    g.clear();
    g.fillStyle(0xf5f0e6).fillRoundedRect(2, 8, 16, 11, 4); // cuerpo
    g.fillStyle(0xf5f0e6).fillRect(14, 3, 8, 8); // cabeza
    g.fillStyle(0x8a6d3b).fillRect(14, 1, 2, 3).fillRect(20, 1, 2, 3); // cuernos
    g.fillStyle(0x333333).fillRect(19, 5, 2, 2); // ojo
    g.fillStyle(0xd9cfc0).fillRect(4, 18, 3, 5).fillRect(12, 18, 3, 5); // patas
    g.generateTexture('cabra', 24, 24);

    // Ferris de cada naviera y el ATR de Binter del mapa de viajes
    crearTexturasVehiculos(this);

    // Corazón que sueltan los enemigos (Zelda)
    g.clear();
    g.fillStyle(0xe63946).fillCircle(4, 4, 4).fillCircle(10, 4, 4).fillTriangle(0, 5, 14, 5, 7, 13);
    g.fillStyle(0xffffff).fillRect(3, 2, 2, 2);
    g.generateTexture('corazon', 14, 14);

    // Tajo de espada (arco blanco)
    g.clear();
    g.fillStyle(0xffffff, 0.9).fillRoundedRect(0, 0, 30, 10, 5);
    g.generateTexture('slash', 30, 10);

    // Símbolo guanche (espiral dorada simplificada)
    g.clear();
    g.lineStyle(3, 0xf4c542);
    g.strokeCircle(12, 12, 9);
    g.strokeCircle(12, 12, 4);
    g.generateTexture('simbolo', 24, 24);

    g.destroy();
  }
}
