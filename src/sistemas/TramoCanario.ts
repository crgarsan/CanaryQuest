import type { EstadoMogan } from '../puerto/tramo/mogan';
import type { EstadoAgaete } from '../puerto/tramo/agaete';
import type { EstadoCanteras } from '../puerto/tramo/canteras';

export interface ProgresoTramo {
  mogan?: EstadoMogan;
  agaete?: EstadoAgaete;
  'las-canteras'?: EstadoCanteras;
}

export const PREMIOS_TRAMO = {
  mogan: 'catalejo-pescadora',
  agaete: 'filtro-antirreflejos',
  'las-canteras': 'cuerda-fina',
} as const;

export type LugarTramo = keyof typeof PREMIOS_TRAMO;
export type ObjetoTramo = (typeof PREMIOS_TRAMO)[LugarTramo];

const ORDEN_TRAMO: LugarTramo[] = ['mogan', 'agaete', 'las-canteras'];

export function esLugarTramo(lugar: string): lugar is LugarTramo {
  return Object.hasOwn(PREMIOS_TRAMO, lugar);
}

export function faltaParaTramo(lugar: LugarTramo, inventario: readonly string[]): ObjetoTramo | undefined {
  const previos = ORDEN_TRAMO.slice(0, ORDEN_TRAMO.indexOf(lugar));
  return previos.map((previo) => PREMIOS_TRAMO[previo]).find((objeto) => !inventario.includes(objeto));
}

export function premiarTramo(lugar: LugarTramo, inventario: string[]): boolean {
  const premio = PREMIOS_TRAMO[lugar];
  if (inventario.includes(premio) || faltaParaTramo(lugar, inventario)) return false;
  inventario.push(premio);
  return true;
}

export function siguienteTramo(inventario: readonly string[]): LugarTramo | 'isleta' {
  return ORDEN_TRAMO.find((lugar) => !inventario.includes(PREMIOS_TRAMO[lugar])) ?? 'isleta';
}
