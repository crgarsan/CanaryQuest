import { describe, expect, it } from 'vitest';
import { avanzarMogan } from '../src/puerto/tramo/mogan';

describe('La primera picada', () => {
  const espigon = { fase: 'espigon' } as const;
  const captura = { fase: 'identificar', pistas: 0 } as const;

  it('requiere aceptar y esperar la picada en agua abierta', () => {
    expect(avanzarMogan(undefined, { tipo: 'recoger', punto: 'abierta', ondas: 3 })).toBeUndefined();
    expect(avanzarMogan(undefined, { tipo: 'aceptar' })).toEqual(espigon);
    expect(avanzarMogan(espigon, { tipo: 'recoger', punto: 'piedras', ondas: 3 })).toBe(espigon);
    expect(avanzarMogan(espigon, { tipo: 'recoger', punto: 'abierta', ondas: 2 })).toBe(espigon);
    expect(avanzarMogan(espigon, { tipo: 'recoger', punto: 'abierta', ondas: 3 })).toEqual(captura);
  });

  it('aumenta la ayuda al equivocarse y al pedir pista, hasta la segunda pista', () => {
    const conPista = avanzarMogan(captura, { tipo: 'identificar', especie: 'Salema' });
    expect(conPista).toEqual({ fase: 'identificar', pistas: 1 });
    const conGuia = avanzarMogan(conPista, { tipo: 'pista' });
    expect(conGuia).toEqual({ fase: 'identificar', pistas: 2 });
    expect(avanzarMogan(conGuia, { tipo: 'identificar', especie: 'Bocinegro' })).toBe(conGuia);
  });

  it('solo completa después de identificar la vieja y soltarla', () => {
    expect(avanzarMogan(captura, { tipo: 'soltar' })).toBe(captura);
    const identificada = avanzarMogan(captura, { tipo: 'identificar', especie: 'Vieja' });
    expect(identificada).toEqual({ fase: 'soltar' });
    expect(avanzarMogan(identificada, { tipo: 'soltar' })).toBe('completada');
    expect(avanzarMogan('completada', { tipo: 'soltar' })).toBe('completada');
  });
});
