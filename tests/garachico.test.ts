import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'garachico');

describe('Garachico', () => {
  it('se pisan las avenidas, El Caletón, la plaza y el parque, no el mar ni los monumentos', () => {
    expect(pisa(-4.5, 10)).toBe(true); // avenida junto al Caletón
    expect(pisa(-30, 18.5)).toBe(true); // avenida de la costa norte
    expect(pisa(6.5, 10)).toBe(true); // pasarela sobre la lava
    expect(pisa(15, 0)).toBe(true); // punta del muelle
    expect(pisa(-22, -2.5)).toBe(true); // plaza de la Libertad
    expect(pisa(-11.75, -29)).toBe(true); // bajo el arco de la Puerta de Tierra
    expect(pisa(2.2, -4.2)).toBe(false); // el castillo
    expect(pisa(-0.6, 5.2)).toBe(false); // un charco del Caletón
    expect(pisa(-20, 25)).toBe(false); // el mar
    expect(pisa(-19, -9)).toBe(false); // Santa Ana
    expect(pisa(-37, -4)).toBe(false); // San Francisco
    expect(pisa(-24, 0.4)).toBe(false); // el quiosco
    expect(pisa(-13.5, -29)).toBe(false); // muro de la Puerta de Tierra
  });

  it('del inicio se llega a pie a cada rincón', () => {
    for (const r of PUEBLOS.garachico.rincones)
      expect(rutaPuerto(inicio('garachico'), r, 'garachico').at(-1)).toEqual(r);
  });
});
