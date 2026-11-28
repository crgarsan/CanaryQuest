import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { MISIONES } from '../src/data/misiones';
import { SITIOS } from '../src/atlas/carta';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'betancuria');
const { rincones, rastro, rastroDe, plano, poi } = PUEBLOS.betancuria;

describe('Betancuria', () => {
  it('se pisan la plaza, las calles, el puente y el convento; no la iglesia, la torre ni el cauce', () => {
    expect(pisa(-3, 6)).toBe(true); // plaza de Santa María
    expect(pisa(17, 5)).toBe(true); // puente
    expect(pisa(4, -53)).toBe(true); // nave sin techo del convento
    expect(pisa(0, -2)).toBe(false); // iglesia
    expect(pisa(-5, -6.5)).toBe(false); // torre
    expect(pisa(17, 0)).toBe(false); // lecho del barranco
    expect(pisa(1, -50)).toBe(false); // muro sur del convento, fuera de la puerta
    expect(plano.sinMar).toBe(true);
  });

  it('del pueblo se sube al convento, valle arriba, y se cruza al museo', () => {
    const [convento, museo, ermita] = ['Convento de San Buenaventura', 'Museo Arqueológico', 'Ermita de San Diego'].map(
      (n) => rincones.find((r) => r.nombre === n)!,
    );
    for (const r of [...rincones, rastro!]) expect(rutaPuerto(inicio('betancuria'), r, 'betancuria').at(-1)).toEqual(r);
    expect(alturaPaseo(convento.x, convento.z, 'betancuria')).toBeGreaterThan(alturaPaseo(-3, 6, 'betancuria'));
    expect(rutaPuerto(museo, ermita, 'betancuria').at(-1)).toEqual(ermita);
  });

  it('la misión del queso sigue: llegar a la iglesia cuenta y el rastro lleva al mapa de tiles', () => {
    const pasos = MISIONES['queso-majorero'].pasos;
    const iglesia = rincones.find((r) => r.llegar)!;
    expect(pasos).toContainEqual({ tipo: 'llegar', poi: iglesia.llegar });
    expect(iglesia.llegar).toBe(poi);
    expect(rastroDe).toEqual({ mision: 'queso-majorero', mapa: 'betancuria' });
    expect(SITIOS.betancuria.isla).toBe('fuerteventura');
  });

  it('los textos de los rincones son breves', () => {
    for (const r of [...rincones, rastro!]) expect(r.texto.length).toBeLessThanOrEqual(140);
  });
});
