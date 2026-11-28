import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, inicio, muelle, puebloDeTerminal, rutaPuerto, transitable } from '../src/puerto/paseo';
import { destinosDesde } from '../src/sistemas/viajes';

const pisa = (x: number, z: number) => transitable(x, z, 'los-cristianos');

describe('Los Cristianos', () => {
  it('es la terminal del sur de Tenerife: se entra en el pueblo y se desembarca en su muelle', () => {
    expect(puebloDeTerminal('tf-los-cristianos')).toBe('los-cristianos');
    expect(PUEBLOS['los-cristianos'].salidas.mar).toBe('ferry');
    const destinos = destinosDesde('tf-los-cristianos').map((d) => d.terminal.id);
    expect(destinos).toEqual(expect.arrayContaining(['lg-san-sebastian', 'lp-santa-cruz', 'eh-la-estaca']));
    expect(destinosDesde('lg-san-sebastian').some((d) => puebloDeTerminal(d.terminal.id) === 'los-cristianos')).toBe(true);
  });

  it('se camina por el muelle, los paseos y las playas sin pisar el agua', () => {
    expect(pisa(-1, 27)).toBe(true); // punta del muelle del ferry
    expect(pisa(8.75, 6)).toBe(true); // muelle de los pescadores
    expect(pisa(16, 4)).toBe(true); // playa de Los Cristianos
    expect(pisa(11, -8)).toBe(true); // plaza del Carmen
    expect(pisa(-16, -2)).toBe(true); // playa de Las Vistas
    expect(pisa(30, 14)).toBe(true); // mirador de Guaza
    expect(pisa(3.5, 19.5)).toBe(false); // el ferry amarrado
    expect(pisa(4, 5)).toBe(false); // agua de la dársena
    expect(pisa(16, 8)).toBe(false); // el mar frente a la playa
    expect(pisa(-16, 4)).toBe(false); // el mar de Las Vistas
    expect(pisa(11, -12)).toBe(false); // la iglesia
  });

  it('las playas bajan al agua', () => {
    expect(alturaPaseo(16, 5.4, 'los-cristianos')).toBeLessThan(-0.8);
    expect(alturaPaseo(-16, 0.9, 'los-cristianos')).toBeLessThan(-0.8);
  });

  it('del inicio se llega al ferry y a la montaña de Guaza', () => {
    const guaza = PUEBLOS['los-cristianos'].rincones.find((r) => r.nombre === 'Montaña de Guaza')!;
    expect(rutaPuerto(inicio('los-cristianos'), muelle('los-cristianos'), 'los-cristianos').at(-1)).toEqual(muelle('los-cristianos'));
    expect(rutaPuerto(muelle('los-cristianos'), guaza, 'los-cristianos').at(-1)).toEqual(guaza);
  });
});
