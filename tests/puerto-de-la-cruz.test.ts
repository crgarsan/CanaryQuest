import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'puerto-de-la-cruz');

describe('Puerto de la Cruz', () => {
  it('se pisan la orilla, las plazas y el Lago, no el agua ni los edificios', () => {
    expect(pisa(0, 1)).toBe(true); // calle de la orilla
    expect(pisa(0, -10)).toBe(true); // plaza del Charco
    expect(pisa(-26, -9)).toBe(true); // plaza de la Iglesia
    expect(pisa(-20, 10)).toBe(true); // plaza de Europa
    expect(pisa(-63, 4)).toBe(true); // borde del Lago Martiánez
    expect(pisa(-4, 8)).toBe(false); // dársena del muelle
    expect(pisa(-63, 12)).toBe(false); // el lago
    expect(pisa(-13.75, 5.75)).toBe(false); // Casa de la Aduana
    expect(pisa(46.5, 5.5)).toBe(false); // castillo de San Felipe
    expect(pisa(-35, -9)).toBe(false); // iglesia
    expect(pisa(-40, 5)).toBe(false); // mar frente a San Telmo
  });

  it('se llega a cada rincón desde el muelle', () => {
    for (const r of PUEBLOS['puerto-de-la-cruz'].rincones) {
      const ruta = rutaPuerto(inicio('puerto-de-la-cruz'), r, 'puerto-de-la-cruz');
      expect(ruta.at(-1), r.nombre).toMatchObject({ x: r.x, z: r.z });
    }
  });
});
