import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

describe('El Pinar de El Hierro', () => {
  it('conecta la plaza y los dos bares por la Travesía del Pino', () => {
    const pueblo = 'el-pinar';
    for (const rincon of PUEBLOS[pueblo].rincones)
      expect(rutaPuerto(inicio(pueblo), rincon, pueblo).at(-1)).toEqual(rincon);
    expect(transitable(-4.8, -6, pueblo)).toBe(false);
    expect(transitable(11, -2.5, pueblo)).toBe(false);
  });
});
