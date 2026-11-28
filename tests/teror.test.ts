import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'teror');
const rincon = (nombre: string) => PUEBLOS.teror.rincones.find((r) => r.nombre === nombre)!;

describe('Teror', () => {
  it('se pisan la plaza, las calles y los bordes, no los edificios', () => {
    expect(pisa(0, 7.5)).toBe(true); // plaza del Pino
    expect(pisa(27, 11.25)).toBe(true); // calle Real de la Plaza
    expect(pisa(-38, 10)).toBe(true); // explanada de la Fuente Agria
    expect(pisa(0, -40)).toBe(true); // paseo central del jardín de Osorio
    expect(pisa(0, -43)).toBe(true); // ante la casona de Osorio
    expect(pisa(0, -10)).toBe(false); // la basílica
    expect(pisa(8.3, -1.7)).toBe(false); // la Torre Amarilla
    expect(pisa(30, 6)).toBe(false); // casas de la calle Real
    expect(pisa(51, 0)).toBe(false); // fábrica de Donuts
    expect(pisa(-52, 8)).toBe(false); // planta embotelladora
    expect(pisa(-4, -38)).toBe(false); // parterre del jardín
  });

  it('la fuente queda abajo, en el barranco, y la finca arriba', () => {
    expect(alturaPaseo(-38, 10, 'teror')).toBe(-3);
    expect(alturaPaseo(0, -40, 'teror')).toBe(2.5);
    expect(alturaPaseo(0, 7, 'teror')).toBe(0);
  });

  it('desde la plaza se llega andando a la Fuente Agria, a Osorio y a la fábrica de Donuts', () => {
    for (const nombre of ['Fuente Agria', 'Finca de Osorio', 'Laurisilva de Osorio', 'Fábrica de Donuts']) {
      const destino = rincon(nombre);
      expect(rutaPuerto(inicio('teror'), destino, 'teror').at(-1)).toEqual(destino);
    }
  });

  it('los textos de los rincones son breves', () => {
    for (const r of PUEBLOS.teror.rincones) expect(r.texto.length).toBeLessThanOrEqual(140);
  });
});
