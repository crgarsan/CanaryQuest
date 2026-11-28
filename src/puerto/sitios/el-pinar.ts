import { PUEBLOS } from '../../data/pueblos';
import type { Sitio, Taller } from '../maqueta';
import { alturaPaseo } from '../paseo';
import { losa, terreno } from './terreno';

/** Taibique, con la Travesía del Pino en cuesta y los dos bares frente a la plaza. */
export function trazarElPinar(t: Taller): Sitio {
  const { pieza, formas: { caja, esfera, poste, piramide } } = t;
  const tierra = t.materiales.basalto.clone();
  tierra.color.set('#886c54');
  const altura = terreno(t, 'el-pinar', [-46, -48, 53, 45],
    (x, z) => -0.22 * z - 0.12 * x + 1.4 * Math.sin(x * 0.2) * Math.cos(z * 0.14), tierra);
  for (const [i, suelo] of PUEBLOS['el-pinar'].plano.suelos!.entries())
    losa(t, suelo, i === 2 ? '#bdab93' : '#746c63');

  // Fachadas bajas de la travesía. Los toldos distinguen las dos entradas desde la plaza.
  for (const [z, h, tinte] of [
    [-14, 2.6, '#61664d'], [-10, 2.8, '#844d38'], [-6, 2.8, '#34677b'],
    [-1.4, 2.6, '#9e4935'], [3.3, 2.6, '#624d37'], [7.5, 2.8, '#626647'], [12, 2.7, '#654637'],
  ] as const) {
    const y = alturaPaseo(-1.8, z, 'el-pinar');
    pieza(caja, '#eee4d1', -4.8, y + h / 2 - 0.2, z, 4, h + 0.4, 3.7);
    pieza(caja, '#a5583b', -4.8, y + h + 0.08, z, 4.3, 0.24, 4);
    pieza(caja, tinte, -2.78, y + 0.96, z, 0.08, 1.92, 0.85);
    t.ventanas.push([-2.74, y + 1.44, z + 1.01, 0.07, 0.78, 0.7]);
    if (z === -6 || z === -1.4)
      pieza(caja, tinte, -2.27, y + 2.04, z, 1.15, 0.1, 2.45, 0, 0, -0.18);
  }

  // Plaza enlosada, con bancos al sol y un árbol en un alcorque de piedra volcánica.
  for (let x = 3.2; x < 13; x += 0.8)
    for (let z = -4.6; z < 4; z += 0.8)
      pieza(caja, (Math.round((x + z) / 0.8) % 3) ? '#c6b59c' : '#b8a58b', x, 0.015, z, 0.76, 0.035, 0.76);
  pieza(caja, '#62564a', 11, 0.21, -2.5, 2.2, 0.42, 2.2);
  pieza(poste, '#67523a', 11, 1.52, -2.5, 0.34, 2.6, 0.34);
  pieza(esfera, '#668047', 11, 3.2, -2.5, 3.5, 2.1, 3);
  for (const x of [5, 8, 11]) {
    pieza(caja, '#594632', x, 0.41, 3.45, 1.8, 0.13, 0.42);
    for (const lado of [-0.63, 0.63]) pieza(caja, '#655952', x + lado, 0.18, 3.45, 0.22, 0.36, 0.38);
  }
  for (let i = 0; i < 75; i++) {
    const x = (t.azar() - 0.5) * 84, z = (t.azar() - 0.5) * 74;
    if (x > -9 && x < 15 && Math.abs(z) < 20) continue;
    const y = altura(x, z), h = 3.4 + t.azar() * 3.8;
    pieza(poste, '#6a5036', x, y + h * 0.3, z, 0.26, h * 0.6, 0.26);
    pieza(piramide, '#3d5737', x, y + h * 0.61, z, h * 0.48, h * 0.6, h * 0.48, 0, i);
    pieza(piramide, '#526b41', x, y + h * 0.83, z, h * 0.38, h * 0.57, h * 0.38, 0, i);
  }
  return { amarres: [], enSeco: [] };
}
