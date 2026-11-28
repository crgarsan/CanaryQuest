import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'gran-tarajal');
const alto = (x: number, z: number) => alturaPaseo(x, z, 'gran-tarajal');

describe('Gran Tarajal', () => {
  it('se pisan el paseo, la playa, la plaza, el puerto y el dique, no el agua, la fuente ni las casas', () => {
    expect(pisa(17, -1.8)).toBe(true); // avenida Paco Hierro
    expect(pisa(14, 5)).toBe(true); // playa
    expect(pisa(-6, -11.4)).toBe(true); // atrio de la iglesia
    expect(pisa(-14.5, 20)).toBe(true); // dique
    expect(pisa(-40, 22)).toBe(true); // contradique
    expect(pisa(2, -8)).toBe(false); // fuente de la plaza
    expect(pisa(14, -6)).toBe(false); // casas del paseo
    expect(pisa(-30, 14)).toBe(false); // agua de la marina
    expect(pisa(0, 12)).toBe(false); // mar abierto
    expect(pisa(-10.8, 4)).toBe(false); // escollera entre el dique y la arena
  });

  it('la arena baja hacia el agua sin hundirse en ella, y el pantalán flota más bajo que el muelle', () => {
    expect(alto(14, 0.5)).toBeGreaterThan(alto(14, 7.5));
    expect(alto(14, 7.9)).toBeGreaterThan(-0.84);
    expect(alto(-27, 15)).toBeLessThan(alto(-27, 5));
    // En las juntas el suelo no salta.
    for (const [x, z] of [
      [14, 0], // paseo y arena
      [-27, 9], // pasarela y pantalán
      [-27, 7], // muelle y pasarela
    ])
      expect(Math.abs(alto(x, z - 0.01) - alto(x, z + 0.01))).toBeLessThan(0.1);
  });

  it('desde el paseo se llega a todos los rincones, también a la punta del dique y al pantalán', () => {
    const { rincones } = PUEBLOS['gran-tarajal'];
    for (const r of rincones) expect(rutaPuerto(inicio('gran-tarajal'), r, 'gran-tarajal').at(-1)).toEqual(r);
  });
});
