import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'pajara');

describe('Pájara', () => {
  it('se pisan la plaza, las calles y el paseo del barranco, no la noria, la iglesia ni el Ayuntamiento', () => {
    expect(pisa(-6, 1.5)).toBe(true); // plaza de Nuestra Señora de Regla
    expect(pisa(14, -6.75)).toBe(true); // atrio, ante la portada
    expect(pisa(0, 9)).toBe(true); // calle principal
    expect(pisa(5, -22)).toBe(true); // paseo del barranco
    expect(pisa(0, 0)).toBe(false); // noria y pozo
    expect(pisa(24, -4)).toBe(false); // iglesia
    expect(pisa(-2, -14)).toBe(false); // Ayuntamiento
    expect(pisa(5, -31)).toBe(false); // cauce del barranco
    expect(pisa(25.5, 3.4)).toBe(false); // laurel del paseo
  });

  it('los textos de los rincones son breves', () => {
    for (const r of PUEBLOS.pajara.rincones) expect(r.texto.length).toBeLessThanOrEqual(140);
  });

  it('se llega del inicio a cada rincón', () => {
    for (const r of PUEBLOS.pajara.rincones) expect(rutaPuerto(inicio('pajara'), r, 'pajara').at(-1)).toEqual(r);
  });
});
