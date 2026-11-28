import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, inicio, muelle, puebloDeTerminal, rutaPuerto, transitable } from '../src/puerto/paseo';
import { destinosDesde } from '../src/sistemas/viajes';

const ID = 'puerto-del-rosario';
const pisa = (x: number, z: number) => transitable(x, z, ID);

describe('Puerto del Rosario', () => {
  it('es la terminal del ferry: se entra en la ciudad y se desembarca en su muelle grande', () => {
    expect(puebloDeTerminal('fv-puerto-rosario')).toBe(ID);
    expect(PUEBLOS[ID].salidas.mar).toBe('ferry');
    expect(destinosDesde('gc-las-palmas').some((d) => puebloDeTerminal(d.terminal.id) === ID)).toBe(true);
  });

  it('se camina por el muelle, la avenida, la plaza y la playa sin pisar el agua', () => {
    expect(pisa(-26, 12)).toBe(true); // embarcadero
    expect(pisa(22.5, 0)).toBe(true); // avenida del puerto
    expect(pisa(29, -11)).toBe(true); // ante la iglesia
    expect(pisa(-20, -23)).toBe(true); // Playa Chica
    expect(pisa(-26, 8.9)).toBe(false); // el ferry
    expect(pisa(10, 0)).toBe(false); // el agua del puerto deportivo
    expect(pisa(29, -16)).toBe(false); // la iglesia
    expect(pisa(-20, -10)).toBe(false); // el mar entre el muelle chico y el dique
  });

  it('la arena baja al agua y no se salta de la plaza a la playa', () => {
    expect(alturaPaseo(-20, -19, ID)).toBeLessThan(-0.6);
    expect(pisa(-11, -21)).toBe(false);
  });

  it('del inicio se llega al embarcadero, a la iglesia, a la playa y a los hornos', () => {
    for (const nombre of ['Iglesia de Nuestra Señora del Rosario', 'Playa Chica', 'Esqueleto de rorcual', 'Hornos de cal']) {
      const r = PUEBLOS[ID].rincones.find((x) => x.nombre === nombre)!;
      expect(rutaPuerto(inicio(ID), r, ID).at(-1)).toEqual(r);
    }
    expect(rutaPuerto(inicio(ID), muelle(ID), ID).at(-1)).toEqual(muelle(ID));
  });

  it('los textos de los rincones son cortos', () => {
    for (const r of PUEBLOS[ID].rincones) expect(r.texto.length).toBeLessThanOrEqual(140);
  });
});
