import { describe, expect, it, vi } from 'vitest';
import type Phaser from 'phaser';
import { DialogueBox } from '../src/sistemas/DialogueBox';

function objeto() {
  return {
    visible: true,
    width: 32,
    height: 64,
    setVisible(visible: boolean) { this.visible = visible; return this; },
    setDepth() { return this; },
    setStrokeStyle() { return this; },
    setInteractive() { return this; },
    setOrigin() { return this; },
    setSize() { return this; },
    setPosition() { return this; },
    setX() { return this; },
    setY() { return this; },
    setWordWrapWidth() { return this; },
    setDisplaySize() { return this; },
    setText() { return this; },
    on() { return this; },
    setTexture: vi.fn(),
  };
}

describe('Retratos en el diálogo 2D', () => {
  it('usa el sprite del interlocutor y oculta ambos retratos al cerrar o mostrar un aviso', () => {
    const imagen = vi.fn(objeto);
    const escena = {
      scale: { width: 960, height: 540 },
      add: { rectangle: objeto, text: objeto, image: imagen },
      tweens: { add: vi.fn() },
      time: { addEvent: () => ({ remove: vi.fn() }) },
    } as unknown as Phaser.Scene;
    const caja = new DialogueBox(escena);
    const terminar = vi.fn();

    caja.abrir(['Hola'], terminar, { textura: 'bq-villager', frame: 0 });
    const retratos = imagen.mock.results.map(({ value }) => value);
    expect(retratos).toHaveLength(2);
    expect(imagen).toHaveBeenNthCalledWith(1, expect.any(Number), expect.any(Number), 'viajero', 0);
    expect(retratos.every(({ visible }) => visible)).toBe(true);
    expect(retratos[1].setTexture).toHaveBeenCalledWith('bq-villager', 0);

    caja.avanzar();
    caja.avanzar();
    expect(terminar).toHaveBeenCalledOnce();
    expect(retratos.every(({ visible }) => !visible)).toBe(true);

    caja.abrir(['Otro saludo'], undefined, { textura: 'hero', frame: 7 });
    expect(retratos.every(({ visible }) => visible)).toBe(true);
    expect(retratos[1].setTexture).toHaveBeenLastCalledWith('hero', 7);
    caja.abrir(['Has encontrado un objeto.']);
    expect(retratos.every(({ visible }) => !visible)).toBe(true);
  });
});
