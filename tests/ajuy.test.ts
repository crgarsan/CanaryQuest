import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'ajuy');
const alto = (x: number, z: number) => alturaPaseo(x, z, 'ajuy');

describe('Ajuy y sus cuevas', () => {
  it('se pisan la playa, el caserío, el sendero y la rasa de las cuevas, no el mar ni la caleta', () => {
    expect(pisa(18, 3)).toBe(true); // playa
    expect(pisa(16, -12)).toBe(true); // calle del caserío
    expect(pisa(-16, 1)).toBe(true); // sendero junto a los hornos
    expect(pisa(-44, -2)).toBe(true); // rasa de las cuevas
    expect(pisa(18, 8)).toBe(false); // el mar frente a la playa
    expect(pisa(-42, 5)).toBe(false); // el agua de la Caleta Negra
    expect(pisa(-16, 6)).toBe(false); // la repisa de los hornos, acantilado abajo
  });

  it('el sendero va por lo alto y la escalera baja a la rasa sin saltos', () => {
    expect(alto(-16, 1)).toBeGreaterThan(alto(18, 0) + 4);
    expect(alto(-44, -2)).toBeLessThan(1);
    expect(alto(18, 5.5)).toBeGreaterThan(-0.84); // la arena pisable sigue fuera del agua
    for (const [x, z] of [
      [8, -1], // escalones y paseo
      [-4, 0], // escalones y sendero
      [-30, 0], // sendero y escalera
      [-38, 0], // escalera y rasa
    ])
      expect(Math.abs(alto(x - 0.01, z) - alto(x + 0.01, z))).toBeLessThan(0.25);
  });

  it('desde el caserío se llega a todos los rincones, también a las cuevas', () => {
    for (const r of PUEBLOS.ajuy.rincones) expect(rutaPuerto(inicio('ajuy'), r, 'ajuy').at(-1)).toEqual(r);
  });
});
