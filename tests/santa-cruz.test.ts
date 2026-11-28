import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { inicio, muelle, puebloDeTerminal, rutaPuerto, transitable } from '../src/puerto/paseo';
import { destinosDesde } from '../src/sistemas/viajes';

const pisa = (x: number, z: number) => transitable(x, z, 'santa-cruz');

describe('Santa Cruz de Tenerife', () => {
  it('es terminal del ferry: se entra desde el puerto de la isla y el barco de Agaete desembarca en su muelle', () => {
    expect(puebloDeTerminal('tf-santa-cruz')).toBe('santa-cruz');
    expect(PUEBLOS['santa-cruz'].salidas.mar).toBe('ferry');
    expect(destinosDesde('gc-agaete').some((d) => puebloDeTerminal(d.terminal.id) === 'santa-cruz')).toBe(true);
    expect(destinosDesde('tf-santa-cruz').some((d) => d.terminal.id === 'gc-agaete')).toBe(true);
  });

  it('se pasea por la plaza, las calles y el muelle sin pisar el lago, los monumentos ni el agua', () => {
    expect(pisa(8, 0.5)).toBe(true); // plaza de España
    expect(pisa(-3.5, -38)).toBe(true); // calle del Castillo
    expect(pisa(-19.5, -18)).toBe(true); // plaza de la Iglesia
    expect(pisa(12, -30)).toBe(true); // parque García Sanabria
    expect(pisa(38, 11)).toBe(true); // punta del muelle de Ribera
    expect(pisa(1.5, -2)).toBe(false); // el lago
    expect(pisa(-6, -2)).toBe(false); // Monumento a los Caídos
    expect(pisa(-13, -8)).toBe(false); // Palacio Insular
    expect(pisa(-26, -16)).toBe(false); // la Concepción
    expect(pisa(24, 15)).toBe(false); // el ferry amarrado
    expect(pisa(-3, 14)).toBe(false); // la dársena
    expect(pisa(-39, -4)).toBe(false); // el Auditorio
  });

  it('del inicio se llega al embarcadero y al Auditorio', () => {
    const auditorio = PUEBLOS['santa-cruz'].rincones.find((r) => r.nombre === 'Auditorio de Tenerife')!;
    expect(rutaPuerto(inicio('santa-cruz'), muelle('santa-cruz'), 'santa-cruz').at(-1)).toEqual(muelle('santa-cruz'));
    expect(rutaPuerto(muelle('santa-cruz'), auditorio, 'santa-cruz').at(-1)).toEqual(auditorio);
  });
});
