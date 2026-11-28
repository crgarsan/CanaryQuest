import { describe, expect, it } from 'vitest';
import { alturaPaseo, transitable } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'los-gigantes');
const alto = (x: number, z: number) => alturaPaseo(x, z, 'los-gigantes');

describe('Los Gigantes', () => {
  it('se pisan el paseo, los muelles, el dique y la playa, no el agua de la dársena', () => {
    expect(pisa(0, 0)).toBe(true); // paseo
    expect(pisa(-13, 12)).toBe(true); // muelle de las excursiones
    expect(pisa(0, 22)).toBe(true); // dique
    expect(pisa(-22.5, 21.8)).toBe(true); // morro
    expect(pisa(-19.5, -3)).toBe(true); // playa de Los Guíos
    expect(pisa(3, -26)).toBe(true); // calle alta
    expect(pisa(0, 10)).toBe(false); // dársena
    expect(pisa(-19.5, 3)).toBe(false); // mar ante la playa
    expect(pisa(-5, -6)).toBe(false); // dentro de los soportales
    expect(pisa(-30, -10)).toBe(false); // la pared del acantilado
  });

  it('la calle sube del pasaje a la calle alta y la arena baja hacia la orilla', () => {
    expect(alto(3, -8.5)).toBeCloseTo(0);
    expect(alto(3, -24)).toBeCloseTo(4.5);
    expect(alto(3, -26)).toBeCloseTo(4.5);
    expect(alto(-19.5, 1.4)).toBeLessThan(-0.6);
  });
});
