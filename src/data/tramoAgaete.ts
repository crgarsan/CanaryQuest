import { TRAMO_AGAETE } from './dialogos';

export const POSICIONES = [
  { valor: 'darsena', etiqueta: 'Dársena' },
  { valor: 'muelle', etiqueta: 'Muelle viejo' },
  { valor: 'playa', etiqueta: 'Playa de las Nieves' },
] as const;

export const GIROS = [
  { valor: 'izquierda', etiqueta: 'Izquierda' },
  { valor: 'centro', etiqueta: 'Centro' },
  { valor: 'derecha', etiqueta: 'Derecha' },
] as const;

export const AUMENTOS = [
  { valor: 1, etiqueta: 'Bajo 1×' },
  { valor: 1.5, etiqueta: 'Medio 1,5×' },
  { valor: 2, etiqueta: 'Alto 2×' },
] as const;

export const ZONAS = [
  { valor: 'base', etiqueta: 'La base del roque' },
  { valor: 'punta', etiqueta: 'La punta del roque' },
  { valor: 'acantilado', etiqueta: 'El borde del acantilado' },
] as const;

export type ZonaAgaete = (typeof ZONAS)[number]['valor'];

export interface EncuadreAgaete {
  posicion: (typeof POSICIONES)[number]['valor'];
  giro: (typeof GIROS)[number]['valor'];
  aumento: (typeof AUMENTOS)[number]['valor'];
}

export interface EstadoAgaete extends EncuadreAgaete {
  fase: 'visor' | 'encuadre' | 'comparacion';
  ayudas: number;
  perfil: 'actual' | 'antiguo';
}

const ENCUADRE_CORRECTO: EncuadreAgaete = { posicion: 'muelle', giro: 'derecha', aumento: 1.5 };

export function encuadreInicial(): EstadoAgaete {
  return { fase: 'visor', posicion: 'darsena', giro: 'centro', aumento: 1, ayudas: 0, perfil: 'actual' };
}

export function comprobarEncuadre(encuadre: EncuadreAgaete): boolean {
  return encuadre.posicion === ENCUADRE_CORRECTO.posicion && encuadre.giro === ENCUADRE_CORRECTO.giro &&
    encuadre.aumento === ENCUADRE_CORRECTO.aumento;
}

export function reanudarComparacion(guardado?: EstadoAgaete): EstadoAgaete {
  return { ...(guardado ?? encuadreInicial()), ...ENCUADRE_CORRECTO, fase: 'comparacion' };
}

export function pistaEncuadre(encuadre: EncuadreAgaete, nivel: number): string {
  if (comprobarEncuadre(encuadre)) return TRAMO_AGAETE.alineado;
  if (nivel >= 3) return TRAMO_AGAETE.pistaCompleta;
  if (nivel === 2) return TRAMO_AGAETE.pistaMuelle;
  if (encuadre.posicion === 'darsena') return TRAMO_AGAETE.errorDarsena;
  if (encuadre.posicion === 'playa') return TRAMO_AGAETE.errorPlaya;
  if (encuadre.giro !== 'derecha') return TRAMO_AGAETE.errorGiro;
  return encuadre.aumento === 1 ? TRAMO_AGAETE.errorPequeno : TRAMO_AGAETE.errorGrande;
}

export function comprobarZona(estado: EstadoAgaete, zona: ZonaAgaete): boolean {
  return estado.fase === 'comparacion' && comprobarEncuadre(estado) && zona === 'punta';
}
