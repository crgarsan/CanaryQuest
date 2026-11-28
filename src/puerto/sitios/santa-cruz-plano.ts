import type { Suelo } from '../../data/pueblos';

/**
 * Plano de Santa Cruz de Tenerife, sin Three.js: lo usan `PUEBLOS['santa-cruz']` para caminar y
 * `santa-cruz.ts` para dibujar. Trazado sobre la ortofoto PNOA a unos 10 m por unidad en el centro,
 * más comprimido hacia las afueras. El mar, que en la realidad queda al este, va hacia +z, como en
 * los demás lugares; así el norte (el puerto y Anaga) cae hacia +x y el sur (el Auditorio) hacia −x.
 * El origen está en el centro del lago de la plaza de España.
 */
type Rect = [number, number, number, number];

/** Lago redondo de la plaza de España: centro y radio. */
export const LAGO = { x: 1.5, z: -2, r: 4.4 };
/** Monumento a los Caídos, al sur del lago, frente al Cabildo. */
export const MONUMENTO = { x: -6, z: -2 };
/** Triunfo de la Candelaria, en medio de su plaza. */
export const TRIUNFO = { x: -4.5, z: -11 };
/** Fuente del parque García Sanabria. */
export const FUENTE = { x: 14.5, z: -28 };

export const SUELOS: Suelo[] = [
  { r: [-47, 3, 41, 9] }, // avenida marítima y explanada del puerto
  { r: [6, 9, 41, 12.6] }, // muelle de Ribera, donde atraca el ferry
  { r: [-9, -7, 10, 3] }, // plaza de España
  { r: [-22, -4, -9, 3] }, // acera del Cabildo, hacia la Concepción
  { r: [-8, -15, -1, -7] }, // plaza de la Candelaria
  { r: [-5, -42, -2, -15] }, // calle del Castillo
  { r: [-22, -21, -17, -4] }, // calle de la Iglesia
  { r: [-22, -21, -14, -12.6] }, // plaza de la Iglesia, frente a la Concepción
  { r: [3, -24, 6.5, -7] }, // calle hacia el parque
  { r: [6.5, -36, 22, -20] }, // parque García Sanabria
];

/** Palmeras de la avenida y de la plaza: x, z y altura. */
export const PALMERAS: [number, number, number][] = [
  ...[-43, -37, -31, -25, -19, -13, -7, 13, 19, 25].map((x, i): [number, number, number] => [x, 8.3, 4.6 + (i % 3) * 0.5]),
  [9.2, -6.2, 5.2],
  [9.2, 2.2, 4.8],
  [-21, -20, 4.4],
];
/** Laureles de indias, en sus alcorques: en la plaza, en la Candelaria y en el parque. */
export const LAURELES: [number, number][] = [
  [8.6, -3.6],
  [-4.2, -5.8],
  [-1.5, -14],
  [9, -32],
  [19.5, -32],
  [9, -23.5],
  [19.5, -23.5],
  [15, -34.5],
];

const alcorque = ([x, z]: [number, number], r: number): Rect => [x - r, z - r, x + r, z + r];
export const VALLAS: Rect[] = [
  [LAGO.x - LAGO.r * 0.92, LAGO.z - LAGO.r * 0.92, LAGO.x + LAGO.r * 0.92, LAGO.z + LAGO.r * 0.92], // el lago
  [MONUMENTO.x - 1.2, MONUMENTO.z - 1.2, MONUMENTO.x + 1.2, MONUMENTO.z + 1.2], // pedestal del monumento
  [TRIUNFO.x - 0.9, TRIUNFO.z - 0.9, TRIUNFO.x + 0.9, TRIUNFO.z + 0.9], // el Triunfo
  [FUENTE.x - 1.8, FUENTE.z - 1.8, FUENTE.x + 1.8, FUENTE.z + 1.8], // fuente del parque
  [29.8, 5, 38.2, 9], // estación marítima
  ...PALMERAS.map(([x, z]) => alcorque([x, z], 0.4)),
  ...LAURELES.map((p) => alcorque(p, 0.5)),
];

/** Huecos de la ciudad que no se rellenan de bloques: monumentos, iglesia, Cabildo, Auditorio. */
export const RESERVADOS: Rect[] = [
  [-17.5, -12.5, -9.2, -4.2], // Palacio Insular
  [-31.5, -21, -21.8, -12.5], // iglesia de la Concepción
  [-47, -11, -32, 2.6], // Auditorio
  [-60, -14, -46, 2.6], // castillo de San Juan y su explanada
];
