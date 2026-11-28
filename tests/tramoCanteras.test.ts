import { describe, expect, it } from 'vitest';
import {
  type EstadoCanteras,
  acoplarFiltro,
  abrirMando,
  marcarBajo,
  moverBarquilla,
  puedeEntregar,
  salidaCanteras,
  type CasillaCanteras,
  type DireccionCanteras,
} from '../src/puerto/tramo/canteras';

const mapaInicial: EstadoCanteras = { fase: 'visor', filtro: false, bajos: [], boya: false };

describe('barquilla de Las Canteras', () => {
  it('requiere acoplar el filtro y marcar dos bajos distintos antes de abrir el mando', () => {
    expect(marcarBajo(mapaInicial, 'B3')).toBe(mapaInicial);
    const filtrado = acoplarFiltro(mapaInicial);
    const primerBajo = marcarBajo(filtrado, 'B3');
    expect(marcarBajo(primerBajo, 'B3')).toBe(primerBajo);
    expect(abrirMando(primerBajo)).toBe(primerBajo);
    expect(abrirMando(marcarBajo(primerBajo, 'D3'))).toEqual({
      fase: 'mando', filtro: true, bajos: ['B3', 'D3'], boya: false,
    });
  });

  it('conserva la posición al intentar salir del tablero o atravesar un obstáculo', () => {
    expect(moverBarquilla('A4', 'izquierda')).toEqual({ casilla: 'A4', aviso: 'borde' });
    expect(moverBarquilla('B4', 'arriba')).toEqual({ casilla: 'B4', aviso: 'bajo' });
    expect(moverBarquilla('A3', 'arriba')).toEqual({ casilla: 'A3', aviso: 'obstaculo' });
    expect(moverBarquilla('C2', 'arriba')).toEqual({ casilla: 'C2', aviso: 'obstaculo' });
  });

  it('puede reanudar el circuito desde su boya intermedia y entregar solo en E2', () => {
    const ruta: DireccionCanteras[] = ['derecha', 'derecha', 'arriba', 'arriba', 'derecha', 'derecha'];
    const mando = abrirMando(marcarBajo(marcarBajo(acoplarFiltro(mapaInicial), 'B3'), 'D3'));
    const recorrido = ruta.reduce<CasillaCanteras[]>((casillas, rumbo) => {
      return [...casillas, moverBarquilla(casillas.at(-1)!, rumbo).casilla];
    }, [salidaCanteras(mando)]);
    expect(recorrido).toEqual(['A4', 'B4', 'C4', 'C3', 'C2', 'D2', 'E2']);
    expect(salidaCanteras({ ...mando, boya: true })).toBe('C3');
    expect(puedeEntregar(mando, 'C3')).toBe(false);
    expect(puedeEntregar(mapaInicial, 'E2')).toBe(false);
    expect(puedeEntregar(mando, 'E2')).toBe(true);
  });
});
