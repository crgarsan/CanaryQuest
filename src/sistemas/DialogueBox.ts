import type Phaser from 'phaser';

const CPS = 30; // caracteres por segundo del efecto máquina de escribir
const MARGEN_RETRATO = 150;

export interface RetratoDialogo {
  textura: string;
  frame: string | number;
}

export interface EventoDialogo {
  clave: string;
  alTerminar?: () => void;
  npc?: string;
  retrato?: RetratoDialogo;
}

/**
 * Caja de diálogo inferior con efecto máquina de escribir.
 * Vive en la UIScene. Mientras está abierta, `enCurso` es true y la
 * UIScene marca `dialogo-abierto` en el registry para bloquear al jugador.
 */
export class DialogueBox {
  private escena: Phaser.Scene;
  private fondo: Phaser.GameObjects.Rectangle;
  private texto: Phaser.GameObjects.Text;
  private indicador: Phaser.GameObjects.Text;
  private viajero: Phaser.GameObjects.Image;
  private interlocutor: Phaser.GameObjects.Image;
  private marcos: Phaser.GameObjects.Rectangle[];
  private lineas: string[] = [];
  private lineaActual = 0;
  private caracteres = 0;
  private temporizador: Phaser.Time.TimerEvent | null = null;
  private alTerminar: (() => void) | null = null;

  constructor(escena: Phaser.Scene) {
    this.escena = escena;
    const { width, height } = escena.scale;
    this.fondo = escena.add
      .rectangle(width / 2, height - 70, width - 80, 110, 0x0a1a3a, 0.92)
      .setStrokeStyle(3, 0xf4c542)
      .setDepth(200)
      .setVisible(false)
      .setInteractive();
    this.texto = escena.add
      .text(60, height - 116, '', {
        fontFamily: 'monospace',
        fontSize: '19px',
        color: '#ffffff',
        wordWrap: { width: width - 140 },
      })
      .setDepth(201)
      .setVisible(false);
    this.indicador = escena.add
      .text(width - 60, height - 36, '▼', {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#f4c542',
      })
      .setOrigin(1)
      .setDepth(201)
      .setVisible(false);
    const izquierda = 94;
    const derecha = width - izquierda;
    const centroRetratos = height - 82;
    this.marcos = [izquierda, derecha].map((x) =>
      escena.add.rectangle(x, centroRetratos, 84, 100, 0x193749)
        .setStrokeStyle(2, 0xc4a255)
        .setDepth(201)
        .setVisible(false),
    );
    this.viajero = escena.add.image(izquierda, centroRetratos, 'viajero', 0)
      .setDepth(202)
      .setVisible(false);
    this.interlocutor = escena.add.image(derecha, centroRetratos, 'viajero', 0)
      .setDepth(202)
      .setVisible(false);
    this.ajustarRetrato(this.viajero);
    escena.tweens.add({
      targets: this.indicador,
      y: height - 30,
      duration: 400,
      yoyo: true,
      repeat: -1,
    });
    this.fondo.on('pointerdown', () => this.avanzar());
  }

  get enCurso(): boolean {
    return this.fondo.visible;
  }

  abrir(lineas: string[], alTerminar?: () => void, retrato?: RetratoDialogo): void {
    this.lineas = lineas;
    this.lineaActual = 0;
    this.alTerminar = alTerminar ?? null;
    const { width, height } = this.escena.scale;
    this.mostrarRetratos(retrato !== undefined);
    if (retrato) {
      this.interlocutor.setTexture(retrato.textura, retrato.frame);
      this.ajustarRetrato(this.interlocutor);
    }
    this.fondo.setY(height - (retrato ? 82 : 70)).setSize(width - 80, retrato ? 134 : 110);
    const margen = retrato ? MARGEN_RETRATO : 60;
    this.texto.setPosition(margen, height - (retrato ? 133 : 116))
      .setWordWrapWidth(width - (retrato ? 2 * margen : 140));
    this.indicador.setX(width - margen);
    this.fondo.setVisible(true);
    this.texto.setVisible(true);
    this.mostrarLinea();
  }

  private ajustarRetrato(imagen: Phaser.GameObjects.Image): void {
    const escala = Math.min(70 / imagen.width, 84 / imagen.height);
    imagen.setDisplaySize(imagen.width * escala, imagen.height * escala);
  }

  private mostrarRetratos(visible: boolean): void {
    this.viajero.setVisible(visible);
    this.interlocutor.setVisible(visible);
    for (const marco of this.marcos) marco.setVisible(visible);
  }

  avanzar(): void {
    if (!this.enCurso) return;
    const linea = this.lineas[this.lineaActual];
    if (this.caracteres < linea.length) {
      // Saltar el typewriter y mostrar la línea completa
      this.caracteres = linea.length;
      this.texto.setText(linea);
      this.indicador.setVisible(true);
      this.temporizador?.remove();
      return;
    }
    this.lineaActual += 1;
    if (this.lineaActual >= this.lineas.length) {
      this.cerrar();
    } else {
      this.mostrarLinea();
    }
  }

  private mostrarLinea(): void {
    this.caracteres = 0;
    this.texto.setText('');
    this.indicador.setVisible(false);
    this.temporizador?.remove();
    const linea = this.lineas[this.lineaActual];
    this.temporizador = this.escena.time.addEvent({
      delay: 1000 / CPS,
      repeat: linea.length - 1,
      callback: () => {
        this.caracteres += 1;
        this.texto.setText(linea.slice(0, this.caracteres));
        if (this.caracteres >= linea.length) this.indicador.setVisible(true);
      },
    });
  }

  private cerrar(): void {
    this.fondo.setVisible(false);
    this.texto.setVisible(false);
    this.indicador.setVisible(false);
    this.mostrarRetratos(false);
    this.temporizador?.remove();
    const cb = this.alTerminar;
    this.alTerminar = null;
    cb?.();
  }
}
