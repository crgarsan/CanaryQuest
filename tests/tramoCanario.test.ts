import { describe, expect, it } from 'vitest';
import { faltaParaTramo, premiarTramo, siguienteTramo } from '../src/sistemas/TramoCanario';
import { SaveManager } from '../src/sistemas/SaveManager';

describe('La ruta de las señales', () => {
  it('desbloquea cada reto en orden y conserva las herramientas', () => {
    const partida = SaveManager.nueva();
    expect(siguienteTramo(partida.inventario)).toBe('mogan');
    expect(faltaParaTramo('agaete', partida.inventario)).toBe('catalejo-pescadora');
    expect(premiarTramo('las-canteras', partida.inventario)).toBe(false);
    expect(premiarTramo('mogan', partida.inventario)).toBe(true);
    expect(siguienteTramo(partida.inventario)).toBe('agaete');
    expect(faltaParaTramo('las-canteras', partida.inventario)).toBe('filtro-antirreflejos');
    expect(premiarTramo('agaete', partida.inventario)).toBe(true);
    expect(siguienteTramo(partida.inventario)).toBe('las-canteras');
    expect(premiarTramo('las-canteras', partida.inventario)).toBe(true);
    expect(siguienteTramo(partida.inventario)).toBe('isleta');
    expect(partida.inventario).toEqual(['catalejo-pescadora', 'filtro-antirreflejos', 'cuerda-fina']);
  });

  it('solo concede una unidad de cada premio, también al volver de un guardado', () => {
    const inventario = ['espada', 'catalejo-pescadora'];
    expect(premiarTramo('mogan', inventario)).toBe(false);
    expect(premiarTramo('agaete', inventario)).toBe(true);
    expect(premiarTramo('agaete', inventario)).toBe(false);
    expect(inventario).toEqual(['espada', 'catalejo-pescadora', 'filtro-antirreflejos']);
  });
});
