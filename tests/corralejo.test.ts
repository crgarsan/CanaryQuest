import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, inicio, muelle, puebloDeTerminal, rutaPuerto, transitable } from '../src/puerto/paseo';
import { destinosDesde } from '../src/sistemas/viajes';

const pisa = (x: number, z: number) => transitable(x, z, 'corralejo');
const alto = (x: number, z: number) => alturaPaseo(x, z, 'corralejo');

describe('Corralejo', () => {
  it('es la terminal del ferry de Fuerteventura a Playa Blanca: se entra en el pueblo y se desembarca en su muelle', () => {
    expect(puebloDeTerminal('fv-corralejo')).toBe('corralejo');
    expect(PUEBLOS.corralejo.salidas.mar).toBe('ferry');
    expect(destinosDesde('fv-corralejo').some((d) => puebloDeTerminal(d.terminal.id) === 'playa-blanca')).toBe(true);
    expect(destinosDesde('lz-playa-blanca').some((d) => puebloDeTerminal(d.terminal.id) === 'corralejo')).toBe(true);
    const { x, z } = muelle('corralejo');
    expect(pisa(x, z)).toBe(true);
  });

  it('se camina por el paseo, el casco y el dique sin pisar el agua ni las casas', () => {
    expect(pisa(0.2, 5)).toBe(true); // punta del Muelle Chico
    expect(pisa(-4, 3)).toBe(true); // playita
    expect(pisa(-23, 4)).toBe(true); // playa grande
    expect(pisa(-0.5, -11)).toBe(true); // plaza Patricio Calero
    expect(pisa(-25, -11)).toBe(true); // avenida
    expect(pisa(18, 28)).toBe(true); // punta del dique
    expect(pisa(5, 4)).toBe(false); // el agua de la marina
    expect(pisa(14, 20)).toBe(false); // el ferry amarrado
    expect(pisa(-10, 3)).toBe(false); // el mar entre las playas
    expect(pisa(21, 15)).toBe(false); // el muro del dique
    expect(pisa(7.75, -13)).toBe(false); // el molino
  });

  it('las playas bajan al agua y el paseo queda a ras', () => {
    expect(alto(-4, 4.3)).toBeLessThan(-0.6);
    expect(alto(-23, 4.5)).toBeLessThan(-0.6);
    expect(alto(5, -1)).toBe(0);
  });

  it('del inicio se llega al ferry, a la playa grande y a la plaza del molino', () => {
    const mirador = PUEBLOS.corralejo.rincones.find((r) => r.nombre === 'Mirador de las Grandes Playas')!;
    const molino = PUEBLOS.corralejo.rincones.find((r) => r.nombre === 'Molino de Corralejo')!;
    expect(rutaPuerto(inicio('corralejo'), muelle('corralejo'), 'corralejo').at(-1)).toEqual(muelle('corralejo'));
    expect(rutaPuerto(muelle('corralejo'), mirador, 'corralejo').at(-1)).toEqual(mirador);
    expect(rutaPuerto(mirador, molino, 'corralejo').at(-1)).toEqual(molino);
  });
});
