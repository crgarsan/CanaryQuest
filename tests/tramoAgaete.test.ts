import { describe, expect, it } from 'vitest';
import { TRAMO_AGAETE } from '../src/data/dialogos';
import {
  comprobarEncuadre,
  comprobarZona,
  encuadreInicial,
  pistaEncuadre,
  reanudarComparacion,
} from '../src/data/tramoAgaete';

describe('La silueta que falta', () => {
  it('solo valida un encuadre de las 27 combinaciones', () => {
    const validos = [];
    for (const posicion of ['darsena', 'muelle', 'playa'] as const) {
      for (const giro of ['izquierda', 'centro', 'derecha'] as const) {
        for (const aumento of [1, 1.5, 2] as const) {
          const ajustes = { posicion, giro, aumento };
          if (comprobarEncuadre(ajustes)) validos.push(ajustes);
        }
      }
    }
    expect(validos).toEqual([{ posicion: 'muelle', giro: 'derecha', aumento: 1.5 }]);
  });

  it('guía el primer fallo por el ajuste pendiente y revela la combinación con la tercera ayuda', () => {
    expect(pistaEncuadre(encuadreInicial(), 1)).toBe(TRAMO_AGAETE.errorDarsena);
    expect(pistaEncuadre({ ...encuadreInicial(), posicion: 'muelle' }, 1)).toBe(TRAMO_AGAETE.errorGiro);
    expect(pistaEncuadre({ posicion: 'muelle', giro: 'derecha', aumento: 2 }, 1)).toBe(TRAMO_AGAETE.errorGrande);
    expect(pistaEncuadre(encuadreInicial(), 2)).toBe(TRAMO_AGAETE.pistaMuelle);
    expect(pistaEncuadre(encuadreInicial(), 3)).toBe(TRAMO_AGAETE.pistaCompleta);
  });

  it('recupera el encuadre resuelto y conserva el perfil elegido al volver al muelle', () => {
    const guardado = { ...reanudarComparacion(), perfil: 'antiguo' as const, ayudas: 2 };
    expect(reanudarComparacion(guardado)).toEqual(guardado);
    expect(comprobarEncuadre(reanudarComparacion())).toBe(true);
    expect(reanudarComparacion().fase).toBe('comparacion');
  });

  it('exige encuadrar antes de elegir y validar la punta desaparecida', () => {
    const estado = encuadreInicial();
    expect(comprobarZona(estado, 'punta')).toBe(false);
    const encuadrado = { ...estado, fase: 'comparacion' as const, posicion: 'muelle' as const,
      giro: 'derecha' as const, aumento: 1.5 as const };
    expect(comprobarZona(encuadrado, 'base')).toBe(false);
    expect(comprobarZona(encuadrado, 'acantilado')).toBe(false);
    expect(comprobarZona(encuadrado, 'punta')).toBe(true);
  });
});
