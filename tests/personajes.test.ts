import { describe, expect, it } from 'vitest';
import { PUEBLOS, type Pueblo } from '../src/data/pueblos';
import { MISIONES } from '../src/data/misiones';
import { inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

describe('personajes de los pueblos', () => {
  for (const [id, p] of Object.entries(PUEBLOS)) {
    const personaje = p.personaje;
    if (!personaje) continue;
    it(`a ${personaje.nombre.toLowerCase()} de ${p.nombre} se llega andando y lleva una misión que existe`, () => {
      const pueblo = id as Pueblo;
      const sitio = { x: personaje.x - 0.75, z: personaje.z };
      expect(transitable(sitio.x, sitio.z, pueblo)).toBe(true);
      expect(rutaPuerto(inicio(pueblo), sitio, pueblo).at(-1)).toEqual(sitio);
      expect(MISIONES[personaje.mision]).toBeDefined();
    });
  }

  it('la pesca de Mogán se hace en el propio puerto: la lonja y el taller cuentan al entrar', () => {
    const llegadas = PUEBLOS.mogan.casas.map((c) => c.llegar).filter(Boolean);
    const pasos = MISIONES['pesca-de-mogan'].pasos.flatMap((p) => (p.tipo === 'llegar' ? [p.poi] : []));
    expect(llegadas).toEqual(expect.arrayContaining(pasos));
  });
});
