import * as T from 'three';
import type { Sitio, Taller } from '../maqueta';
import { ferry } from './ferry';
import { FUENTE, LAGO, LAURELES, MONUMENTO, RESERVADOS, SUELOS, TRIUNFO } from './santa-cruz-plano';

type Rect = [number, number, number, number];
const suave = (v: number) => {
  const k = Math.min(1, Math.max(0, v));
  return k * k * (3 - 2 * k);
};

/**
 * Santa Cruz de Tenerife, trazada sobre la ortofoto PNOA a unos 10 m por unidad en el centro. El mar,
 * que en la realidad queda al este, va hacia +z; el norte cae hacia +x. En el centro, la plaza de
 * España con su lago redondo y el Monumento a los Caídos; al suroeste, el Palacio Insular con su torre
 * del reloj; al oeste, la Candelaria con su Triunfo y la calle del Castillo; al sur, la Concepción.
 * Frente a la plaza, la avenida marítima, la dársena deportiva y, al norte, el muelle de Ribera con el
 * ferry. Más allá, el parque García Sanabria y los montes de Anaga cayendo al mar.
 *
 * Licencias de composición: el Auditorio de Calatrava y el castillo de San Juan, que están un
 * kilómetro al sur, se acercan a la avenida; el parque García Sanabria, a unos 800 m al noroeste, se
 * acerca a la plaza; el dique del Este se acorta y la dársena de Anaga se reduce a unos pantalanes.
 * Las zonas pisables están en `santa-cruz-plano.ts`: si se mueve una pieza por la que se camina, hay
 * que mover allí su rectángulo.
 */
export function trazarSantaCruz(t: Taller): Sitio {
  const { pieza, superficie, farol, azar, ventanas, blanco, madera } = t;
  const { caja, esfera, poste, piramide } = t.formas;
  const { cal, adoquin } = t.materiales;
  const tenido = (base: T.MeshStandardMaterial, color: string) => {
    const m = base.clone();
    m.color.set(color);
    return m;
  };
  const cupula = new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  const disco = new T.CylinderGeometry(1, 1, 1, 28);
  const cuadrada = new T.CylinderGeometry(0.62, 0.8, 1, 4).rotateY(Math.PI / 4);
  const elige = <C>(lista: C[]) => lista[Math.floor(azar() * lista.length)];
  const piedra = '#cdc4b1',
    canteria = '#6d665d',
    hueco = '#2e343c',
    tea = '#5b3a24';

  // --- Suelo de la ciudad, a ras de la avenida, y el muro del muelle ---
  pieza(caja, '#6f6b66', -8, -0.72, -19, 104, 1.4, 56); // x de −60 a 44, z de −47 a 9
  pieza(caja, '#b5ada0', -8, -0.48, 9.04, 104, 0.95, 0.12);
  pieza(caja, '#b9b2a6', 25, -0.72, 10.8, 38, 1.4, 3.6); // muelle de Ribera
  pieza(caja, '#a39c90', 25, -0.48, 12.62, 38, 0.95, 0.1);
  // La avenida marítima: calzada, mediana y el paseo junto al agua.
  superficie(caja, tenido(cal, '#4f4c4a'), -8, -0.02, 4.2, 104, 0.06, 2.4, 5);
  for (let x = -58; x < 44; x += 2.4) pieza(caja, '#e8e4da', x, 0.015, 4.2, 1.2, 0.02, 0.08);
  superficie(caja, tenido(cal, '#d8d2c8'), -8, -0.03, 7.2, 104, 0.08, 3.6, 2.6);
  superficie(caja, tenido(cal, '#c3bcb0'), 25, -0.03, 10.8, 38, 0.08, 3.6, 4);
  // Losas claras en la plaza de España; adoquín en la Candelaria y en el Castillo.
  superficie(caja, tenido(cal, '#dcd9d3'), 0.5, -0.025, -2, 19, 0.08, 10, 3);
  superficie(caja, tenido(cal, '#d3ccc0'), -15.5, -0.025, -0.5, 13, 0.08, 7, 2.6);
  superficie(caja, tenido(adoquin, '#bfae95'), -4.5, -0.025, -11, 7, 0.08, 8, 2.4);
  superficie(caja, tenido(adoquin, '#b9a78f'), -3.5, -0.025, -28.5, 3, 0.08, 27, 2.4);
  superficie(caja, tenido(adoquin, '#c9bba4'), -19.5, -0.025, -12.5, 5, 0.08, 17, 2.6);
  superficie(caja, tenido(adoquin, '#c3b6a3'), 4.75, -0.025, -15.5, 3.5, 0.08, 17, 2.6);

  // --- La plaza de España: el lago redondo, sus bordes de piedra oscura y el surtidor ---
  {
    const { x, z, r } = LAGO;
    pieza(disco, '#55524d', x, 0.02, z, r + 0.25, 0.1, r + 0.25);
    pieza(disco, '#78c4b7', x, 0.06, z, r, 0.04, r);
    // Reflejos y fondos más claros y oscuros, como lo pinta la ortofoto.
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9,
        d = 0.8 + azar() * 1.8;
      pieza(disco, i % 2 ? '#8fd2c4' : '#63b0a6', x + Math.cos(a) * d, 0.065, z + Math.sin(a) * d, 0.5 + azar() * 0.6, 0.01, 0.3 + azar() * 0.4, 0, a);
    }
    pieza(poste, '#e9f4f2', x, 0.7, z, 0.12, 1.3, 0.12);
    pieza(esfera, '#f2f8f7', x, 1.4, z, 0.32, 0.4, 0.32);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      pieza(esfera, '#e3f1ef', x + Math.cos(a) * 0.45, 0.12, z + Math.sin(a) * 0.45, 0.2, 0.08, 0.2);
    }
  }
  // Bancos y farolas de la plaza, mirando al lago.
  function banco(x: number, z: number, giro: number) {
    pieza(caja, '#57534e', x, 0.22, z, 1.5, 0.44, 0.5, 0, giro);
    pieza(caja, madera, x, 0.47, z, 1.5, 0.06, 0.5, 0, giro);
  }
  banco(7.6, -6.2, 0);
  banco(-4, 2.4, 0);
  banco(-8.4, -4, Math.PI / 2);
  for (const [x, z] of [
    [7.6, 2.4],
    [8, -6.4],
    [-3.5, 2.5],
    [-8.4, -6.4],
    [-1.5, -6.5],
  ])
    farol(x, z);
  for (let x = -44; x <= 40; x += 6) farol(x, 5.7);
  for (let z = -40; z <= -16; z += 6) farol(-2.2, z);

  // --- Monumento a los Caídos: torre de piedra en cruz sobre un pedestal con grupos escultóricos ---
  {
    const { x, z } = MONUMENTO;
    pieza(caja, '#bdb4a3', x, 0.15, z, 2.4, 0.3, 2.4);
    pieza(caja, piedra, x, 0.45, z, 1.9, 0.3, 1.9);
    // Fuste troncopiramidal, con el escalonado de su base.
    pieza(caja, piedra, x, 1.05, z, 1.4, 0.9, 1.4);
    pieza(cuadrada, piedra, x, 4.6, z, 1.6, 6.2, 1.6);
    // Los brazos de la cruz, de cara al mar y a la plaza, y el remate.
    pieza(caja, piedra, x, 6.6, z, 3.4, 0.85, 0.8);
    pieza(caja, piedra, x, 6.6, z, 0.8, 0.85, 3.4);
    pieza(caja, '#b9b09f', x, 7.95, z, 0.6, 0.35, 0.6);
    // Estrías verticales que marcan las aristas del fuste.
    for (const [dx, dz] of [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ])
      pieza(caja, '#b3aa98', x + dx * 0.42, 4.1, z + dz * 0.42, 0.08, 5, 0.08);
    // Grupos de bronce al pie, en dos de sus caras.
    for (const [dx, dz] of [
      [1, 0],
      [0, 1],
    ]) {
      const bx = x + dx * 0.95,
        bz = z + dz * 0.95;
      pieza(caja, '#4f534c', bx, 1.15, bz, 0.5 + dz * 0.4, 1.1, 0.5 + dx * 0.4);
      pieza(esfera, '#4f534c', bx, 1.85, bz, 0.2, 0.24, 0.2);
      pieza(esfera, '#5c6158', bx + dz * 0.3, 1.55, bz + dx * 0.3, 0.17, 0.22, 0.17);
    }
  }

  // --- Ayudas para fachadas: huecos en una cara de un bloque ---
  /** Cara de un rectángulo: 0 mira a +x (norte), 1 a −x, 2 a +z (el mar), 3 a −z. */
  type Cara = 0 | 1 | 2 | 3;
  function vano([x0, z0, x1, z1]: Rect, cara: Cara, u: number, y: number, w: number, h: number, marco = '#f3efe6', luz = true) {
    const enX = cara < 2,
      s = cara % 2 ? -1 : 1;
    const px = enX ? (s > 0 ? x1 : x0) : x0 + u * (x1 - x0),
      pz = enX ? z0 + u * (z1 - z0) : s > 0 ? z1 : z0;
    const fuera = (d: number) => (enX ? [px + s * d, pz] : [px, pz + s * d]);
    const [mx, mz] = fuera(0.03),
      [hx, hz] = fuera(0.06);
    pieza(caja, marco, mx, y, mz, enX ? 0.06 : w + 0.14, h + 0.14, enX ? w + 0.14 : 0.06);
    pieza(caja, hueco, hx, y, hz, enX ? 0.04 : w, h, enX ? w : 0.04);
    if (luz) {
      const [lx, lz] = fuera(0.085);
      ventanas.push(enX ? [lx, y, lz, 0.02, h * 0.8, w * 0.8] : [lx, y, lz, w * 0.8, h * 0.8, 0.02]);
    }
  }
  function filaVanos(r: Rect, cara: Cara, y: number, n: number, w: number, h: number, marco?: string, luz = true) {
    for (let i = 0; i < n; i++) vano(r, cara, (i + 0.5) / n, y, w, h, marco, luz);
  }
  const largoCara = ([x0, z0, x1, z1]: Rect, cara: Cara) => (cara < 2 ? z1 - z0 : x1 - x0);

  // --- Palacio Insular: piedra parda, cuatro plantas y la torre del reloj sobre la plaza ---
  {
    const r: Rect = [-17, -12, -9.5, -4.5];
    const ocre = '#c9b48d',
      zocalo = '#8f8577';
    pieza(caja, ocre, -13.25, 3.1, -8.25, 7.5, 6.2, 7.5);
    pieza(caja, zocalo, -13.25, 0.6, -8.25, 7.6, 1.2, 7.6);
    pieza(caja, '#b7a27c', -13.25, 6.3, -8.25, 7.8, 0.22, 7.8);
    pieza(caja, '#d7c7a6', -13.25, 6.55, -8.25, 7.3, 0.3, 7.3);
    for (const cara of [0, 2, 3] as Cara[]) {
      const n = Math.round(largoCara(r, cara) / 1.05);
      filaVanos(r, cara, 0.75, n, 0.45, 0.7, '#7a7166');
      for (const y of [2.1, 3.5, 4.9]) filaVanos(r, cara, y, n, 0.42, 0.95, '#e4d8bf');
      // Pilastras entre los huecos, que dan su ritmo vertical a la fachada.
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        if (cara === 0) pieza(caja, '#bda882', -9.47, 3.6, -12 + u * 7.5, 0.08, 4.8, 0.16);
        else pieza(caja, '#bda882', -17 + u * 7.5, 3.6, cara === 2 ? -4.47 : -12.03, 0.16, 4.8, 0.08);
      }
    }
    // Portada de tres arcos a la plaza, bajo la torre.
    for (const dz of [-1, 0, 1]) {
      pieza(caja, '#3b2f27', -9.45, 0.95, -8.25 + dz * 0.9, 0.06, 1.7, 0.6);
      pieza(disco, '#3b2f27', -9.45, 1.8, -8.25 + dz * 0.9, 0.3, 0.06, 0.3, 0, 0, Math.PI / 2);
    }
    // La torre: fuste de piedra, el reloj en sus cuatro caras y un templete con su cupulín.
    const tx = -10.7,
      tz = -8.25;
    pieza(caja, ocre, tx, 7.5, tz, 2.4, 15, 2.4);
    for (const y of [6.4, 10.4, 13.2]) pieza(caja, '#b7a27c', tx, y, tz, 2.6, 0.18, 2.6);
    for (let k = 0; k < 4; k++) {
      const y = 7.4 + k * 0.85;
      for (const [dx, dz] of [
        [1.22, 0],
        [-1.22, 0],
        [0, 1.22],
      ])
        pieza(caja, hueco, tx + dx, y, tz + dz, dx ? 0.04 : 0.32, 0.5, dz ? 0.04 : 0.32);
    }
    for (const [dx, dz] of [
      [1.23, 0],
      [-1.23, 0],
      [0, 1.23],
      [0, -1.23],
    ]) {
      const rot = dx ? Math.PI / 2 : 0;
      pieza(disco, '#efe8d6', tx + dx, 11.8, tz + dz, 0.72, 0.05, 0.72, Math.PI / 2, rot);
      pieza(disco, '#6b5a3e', tx + dx * 1.01, 11.8, tz + dz * 1.01, 0.78, 0.03, 0.78, Math.PI / 2, rot);
      const sx = dx ? 0 : 1,
        sz = dx ? 1 : 0;
      pieza(caja, '#2b2622', tx + dx * 1.03 + sx * 0.12, 11.95, tz + dz * 1.03 + sz * 0.12, 0.05 + sx * 0.04, 0.42, 0.05 + sz * 0.04);
      ventanas.push([tx + dx, 11.8, tz + dz, dx ? 0.02 : 1, 1, dz ? 0.02 : 1]);
    }
    // Templete abierto de cuatro pilares con su cupulín y la veleta.
    for (const dx of [-0.8, 0.8]) for (const dz of [-0.8, 0.8]) pieza(caja, ocre, tx + dx, 14.2, tz + dz, 0.32, 2, 0.32);
    pieza(caja, '#b7a27c', tx, 15.25, tz, 2.1, 0.2, 2.1);
    pieza(cupula, '#a7774f', tx, 15.35, tz, 1, 0.9, 1);
    pieza(poste, '#3a3530', tx, 16.6, tz, 0.05, 0.8, 0.05);
  }

  // --- Plaza de la Candelaria: el Triunfo, columna de mármol con la Virgen y cuatro menceyes ---
  {
    const { x, z } = TRIUNFO;
    const marmol = '#eeebe4';
    pieza(caja, '#c9c3b8', x, 0.12, z, 1.8, 0.24, 1.8);
    pieza(caja, marmol, x, 0.75, z, 1.05, 1.1, 1.05);
    pieza(caja, '#dcd7cd', x, 1.38, z, 1.2, 0.16, 1.2);
    pieza(poste, marmol, x, 3.1, z, 0.42, 3.4, 0.42);
    pieza(caja, '#dcd7cd', x, 4.85, z, 0.62, 0.2, 0.62);
    // La Virgen de Candelaria, con su manto en cono y la corona.
    pieza(piramide, marmol, x, 5.5, z, 0.32, 1.1, 0.32, 0, Math.PI / 4);
    pieza(esfera, marmol, x, 6.15, z, 0.15, 0.17, 0.15);
    pieza(poste, '#c7a75a', x, 6.36, z, 0.12, 0.1, 0.12);
    for (const dx of [-0.7, 0.7])
      for (const dz of [-0.7, 0.7]) {
        pieza(caja, marmol, x + dx, 0.45, z + dz, 0.36, 0.42, 0.36);
        pieza(poste, marmol, x + dx, 0.95, z + dz, 0.2, 0.6, 0.2);
        pieza(esfera, marmol, x + dx, 1.36, z + dz, 0.12, 0.14, 0.12);
      }
  }

  // --- Iglesia de la Concepción: cinco naves blancas con cantería y su torre de 1786 ---
  {
    const blancoIglesia = '#f3eee2';
    // Nave central más alta, a dos aguas, y las laterales escalonadas a un agua.
    pieza(caja, blancoIglesia, -26.7, 2.8, -16.5, 8.6, 5.6, 2.4);
    for (const [dz, h] of [
      [-1.7, 4.2],
      [1.7, 4.2],
      [-2.7, 3.2],
      [2.7, 3.2],
    ]) {
      pieza(caja, blancoIglesia, -26.7, h / 2, -16.5 + dz, 8.6, h, 1);
      // Faldón de teja a un agua sobre cada nave lateral.
      superficie(caja, t.materiales.teja, -26.7, h + 0.18, -16.5 + dz, 8.7, 0.12, 1.15, 1.8, Math.sign(dz) * 0.32);
    }
    for (const s of [-1, 1])
      superficie(caja, t.materiales.teja, -26.7, 6.05, -16.5 + s * 0.68, 8.8, 0.12, 1.55, 1.8, s * 0.55);
    // Esquinas, zócalo y cornisas de piedra oscura.
    for (const z of [-19.5, -13.5]) for (const x of [-22.4, -31]) pieza(caja, canteria, x, 1.6, z, 0.3, 3.2, 0.3);
    pieza(caja, canteria, -26.7, 0.2, -16.5, 8.7, 0.4, 6.1);
    // Fachada a la plaza (+x): portada de cantería en arco, ventanal y el óculo.
    const fx = -22.38;
    pieza(caja, canteria, fx, 1.3, -16.5, 0.08, 2.6, 1.6);
    pieza(disco, canteria, fx, 2.6, -16.5, 0.8, 0.08, 0.8, 0, 0, Math.PI / 2);
    pieza(caja, '#4a3122', fx + 0.04, 1.15, -16.5, 0.06, 2.2, 1.1);
    pieza(disco, '#4a3122', fx + 0.04, 2.25, -16.5, 0.55, 0.06, 0.55, 0, 0, Math.PI / 2);
    pieza(disco, canteria, fx, 4.2, -16.5, 0.5, 0.08, 0.5, 0, 0, Math.PI / 2);
    pieza(disco, hueco, fx + 0.03, 4.2, -16.5, 0.34, 0.06, 0.34, 0, 0, Math.PI / 2);
    ventanas.push([fx + 0.06, 4.2, -16.5, 0.02, 0.4, 0.4]);
    for (const dz of [-2.2, 2.2]) {
      pieza(caja, canteria, fx, 1, -16.5 + dz, 0.08, 1.8, 0.9);
      pieza(caja, '#4a3122', fx + 0.04, 0.9, -16.5 + dz, 0.06, 1.6, 0.6);
    }
    // Hastial de la nave central con su espadañita y la cruz.
    pieza(piramide, blancoIglesia, fx - 0.2, 6.1, -16.5, 0.35, 1, 1.7, 0, Math.PI / 4);
    pieza(caja, '#2f2a26', fx, 7.1, -16.5, 0.06, 0.7, 0.06);
    pieza(caja, '#2f2a26', fx, 7.25, -16.5, 0.06, 0.06, 0.4);
    // Ventanas altas en los costados.
    for (const cara of [2, 3] as Cara[]) filaVanos([-31, -19.5, -22.4, -13.5], cara, 2.3, 4, 0.4, 0.9, '#d9d0bd');
    // La torre: blanca, con esquinas y cornisas de cantería, el cuerpo de campanas en arcos y,
    // arriba, el balcón de madera y el chapitel.
    const tx = -23.5,
      tz = -18.8,
      lado = 2.2;
    pieza(caja, blancoIglesia, tx, 4, tz, lado, 8, lado);
    for (const dx of [-1, 1])
      for (const dz of [-1, 1])
        for (let k = 0; k < 13; k++) {
          const w = k % 2 ? 0.26 : 0.38;
          pieza(caja, canteria, tx + dx * (lado / 2 - w / 2 + 0.02), 0.3 + k * 0.6, tz + dz * (lado / 2 - w / 2 + 0.02), w, 0.55, w);
        }
    for (const y of [2.8, 5.4, 8]) pieza(caja, canteria, tx, y, tz, lado + 0.2, 0.2, lado + 0.2);
    for (const y of [1.6, 4.1]) {
      pieza(caja, hueco, tx + lado / 2 + 0.01, y, tz, 0.04, 0.6, 0.35);
      pieza(caja, hueco, tx, y, tz + lado / 2 + 0.01, 0.35, 0.6, 0.04);
    }
    // Cuerpo de campanas: un arco en cada cara, con la campana dentro.
    pieza(caja, blancoIglesia, tx, 8.9, tz, 1.9, 1.6, 1.9);
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      pieza(caja, '#2b2622', tx + dx * 0.96, 8.75, tz + dz * 0.96, dx ? 0.04 : 0.7, 1, dz ? 0.04 : 0.7);
      pieza(disco, '#2b2622', tx + dx * 0.96, 9.25, tz + dz * 0.96, 0.35, 0.04, 0.35, Math.PI / 2, dx ? Math.PI / 2 : 0);
      pieza(esfera, '#8a6a2e', tx + dx * 0.6, 8.75, tz + dz * 0.6, 0.2, 0.26, 0.2);
    }
    pieza(caja, canteria, tx, 9.8, tz, 2.1, 0.18, 2.1);
    // Balcón corrido de tea alrededor del remate.
    pieza(caja, tea, tx, 9.95, tz, 2.5, 0.1, 2.5);
    for (const s of [-1, 1]) {
      pieza(caja, tea, tx + s * 1.22, 10.25, tz, 0.06, 0.5, 2.5);
      pieza(caja, tea, tx, 10.25, tz + s * 1.22, 2.5, 0.5, 0.06);
      for (let i = -5; i <= 5; i++) {
        pieza(caja, tea, tx + s * 1.22, 10.2, tz + i * 0.22, 0.04, 0.4, 0.04);
        pieza(caja, tea, tx + i * 0.22, 10.2, tz + s * 1.22, 0.04, 0.4, 0.04);
      }
    }
    pieza(caja, blancoIglesia, tx, 10.55, tz, 1.4, 1.1, 1.4);
    for (const [dx, dz] of [
      [1, 0],
      [0, 1],
    ])
      pieza(caja, '#2b2622', tx + dx * 0.71, 10.55, tz + dz * 0.71, dx ? 0.04 : 0.4, 0.6, dz ? 0.04 : 0.4);
    pieza(piramide, '#9a5a3c', tx, 11.55, tz, 1.05, 0.9, 1.05, 0, Math.PI / 4);
    pieza(caja, '#2f2a26', tx, 12.25, tz, 0.05, 0.5, 0.05);
    pieza(caja, '#2f2a26', tx, 12.35, tz, 0.28, 0.05, 0.07);
  }

  // --- La ciudad: manzanas de bloques de cuatro a ocho plantas, con bajos comerciales a la calle ---
  const paleta = ['#efe4cf', '#e9d3a6', '#e4c07e', '#d99a6c', '#f1ece2', '#c9d3cf', '#dcb9a0', '#e6dcc4', '#b7c4cc', '#e2a98f', '#f4efe6', '#cfc3ad', '#a9b8a4'];
  const toldos = ['#2f6e5b', '#9a2f2a', '#2a4f7a', '#c78a2a', '#5a5a5a'];
  const pisable = (x: number, z: number) => SUELOS.some(({ r }) => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]);
  function bloque(r: Rect, alto: number, color: string) {
    const [x0, z0, x1, z1] = r,
      cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2,
      w = x1 - x0,
      d = z1 - z0;
    pieza(caja, color, cx, alto / 2, cz, w, alto, d);
    pieza(caja, '#f3efe6', cx, alto + 0.08, cz, w + 0.16, 0.16, d + 0.16);
    pieza(caja, '#cfc8bc', cx, alto + 0.2, cz, w - 0.25, 0.06, d - 0.25);
    for (const s of [-1, 1]) {
      pieza(caja, color, cx, alto + 0.32, cz + (s * (d - 0.1)) / 2, w, 0.3, 0.1);
      pieza(caja, color, cx + (s * (w - 0.1)) / 2, alto + 0.32, cz, 0.1, 0.3, d);
    }
    if (azar() < 0.6) pieza(caja, color, cx - w * 0.2, alto + 0.6, cz - d * 0.15, 1.1, 0.9, 1.1);
    if (azar() < 0.4) pieza(poste, '#e9e6de', cx + w * 0.22, alto + 0.55, cz + d * 0.1, 0.55, 0.7, 0.55);
    const plantas = Math.max(1, Math.floor((alto - 1.9) / 1.45));
    const cerca = Math.abs(cx) < 34 && cz > -40;
    for (const cara of [0, 1, 2, 3] as Cara[]) {
      const largo = largoCara(r, cara),
        n = Math.max(1, Math.round(largo / 1.2));
      // ¿Da esta cara a una calle o plaza por la que se pasea?
      const s = cara % 2 ? -1 : 1,
        mx = cara < 2 ? (s > 0 ? x1 : x0) + s * 0.7 : cx,
        mz = cara < 2 ? cz : (s > 0 ? z1 : z0) + s * 0.7;
      const calle = pisable(mx, mz);
      const luz = calle || cara === 2;
      if (cerca || calle)
        for (let k = 0; k < plantas; k++) filaVanos(r, cara, 2.45 + k * 1.45, n, 0.5, 0.82, '#f6f2ea', luz);
      else
        for (let k = 0; k < plantas; k++) {
          const y = 2.45 + k * 1.45;
          if (cara < 2) pieza(caja, '#555b63', cara === 0 ? x1 + 0.02 : x0 - 0.02, y, cz, 0.04, 0.5, largo - 0.8);
          else pieza(caja, '#555b63', cx, y, cara === 2 ? z1 + 0.02 : z0 - 0.02, largo - 0.8, 0.5, 0.04);
        }
      if (!calle) continue;
      // Bajos: escaparates iluminados bajo un toldo, y balcones en la primera planta.
      const toldo = elige(toldos),
        viejo = azar() < 0.35;
      filaVanos(r, cara, 0.85, Math.max(1, n - 1), 0.85, 1.25, '#3b3733');
      const [ax, az] = cara < 2 ? [(s > 0 ? x1 : x0) + s * 0.35, cz] : [cx, (s > 0 ? z1 : z0) + s * 0.35];
      pieza(caja, toldo, ax, 1.72, az, cara < 2 ? 0.7 : largo * 0.8, 0.08, cara < 2 ? largo * 0.8 : 0.7, cara < 2 ? 0 : s * 0.25, 0, cara < 2 ? -s * 0.25 : 0);
      if (plantas > 0)
        for (let i = 0; i < n; i++) {
          if (!viejo && azar() < 0.5) continue;
          const u = (i + 0.5) / n,
            y = 2.05;
          const bx = cara < 2 ? (s > 0 ? x1 : x0) + s * 0.25 : x0 + u * (x1 - x0),
            bz = cara < 2 ? z0 + u * (z1 - z0) : (s > 0 ? z1 : z0) + s * 0.25;
          const ancho = viejo ? 0.95 : 0.75,
            color = viejo ? tea : '#2d2f30';
          pieza(caja, viejo ? tea : '#e8e3d9', bx, y, bz, cara < 2 ? 0.5 : ancho, 0.08, cara < 2 ? ancho : 0.5);
          const [rx, rz] = cara < 2 ? [bx + s * 0.23, bz] : [bx, bz + s * 0.23];
          pieza(caja, color, rx, y + 0.3, rz, cara < 2 ? 0.04 : ancho, 0.5, cara < 2 ? ancho : 0.04);
          if (viejo) pieza(caja, tea, rx, y + 1.05, rz, cara < 2 ? 0.5 : ancho + 0.1, 0.06, cara < 2 ? ancho + 0.1 : 0.5);
        }
    }
  }
  {
    const crece = ([a, b, c, d]: Rect, m: number): Rect => [a - m, b - m, c + m, d + m];
    const ocupado: Rect[] = [...RESERVADOS, ...SUELOS.map((s) => crece(s.r, 0.3))];
    /** Lo que queda de la manzana tras apartar un hueco: el mayor trozo útil, o nada. */
    const recorta = (c: Rect, o: Rect): Rect | null => {
      if (c[0] >= o[2] || c[2] <= o[0] || c[1] >= o[3] || c[3] <= o[1]) return c;
      const trozos: Rect[] = [
        [c[0], c[1], Math.min(c[2], o[0]), c[3]],
        [Math.max(c[0], o[2]), c[1], c[2], c[3]],
        [c[0], c[1], c[2], Math.min(c[3], o[1])],
        [c[0], Math.max(c[1], o[3]), c[2], c[3]],
      ].filter(([a, b, cc, dd]) => cc - a >= 2 && dd - b >= 2) as Rect[];
      if (!trozos.length) return null;
      return trozos.reduce((m, q) => ((q[2] - q[0]) * (q[3] - q[1]) > (m[2] - m[0]) * (m[3] - m[1]) ? q : m));
    };
    for (let gx = -59; gx < 43; gx += 5.6)
      for (let gz = -46.5; gz < 2.6; gz += 5.6) {
        let c: Rect | null = [gx, gz, Math.min(43.8, gx + 4.6), Math.min(2.6, gz + 4.6)];
        for (const o of ocupado) if (c) c = recorta(c, o);
        if (!c || c[2] - c[0] < 2 || c[3] - c[1] < 2) continue;
        // Dos o tres edificios por manzana, de alturas y colores distintos.
        const partes = c[3] - c[1] > 4 ? 2 : 1;
        for (let p = 0; p < partes; p++) {
          const z0 = c[1] + ((c[3] - c[1]) * p) / partes,
            z1 = c[1] + ((c[3] - c[1]) * (p + 1)) / partes;
          const castillo = gx > -14 && gx < 6 && gz < -12;
          let alto = castillo ? 3.6 + azar() * 1.8 : 4 + azar() * 3.4;
          if (z1 > -2) alto += 1.4; // frente a la avenida, más altos
          if (azar() < 0.05) alto = 9 + azar() * 3;
          bloque([c[0], z0, c[2], z1], alto, elige(paleta));
        }
      }
  }

  // --- Calle del Castillo: farolas y macetas; y laureles de indias en sus alcorques ---
  function laurel(x: number, z: number, r = 1.6) {
    pieza(caja, '#3b3532', x, 0.05, z, 0.85, 0.12, 0.85);
    pieza(poste, '#6b5a4a', x, 1.2, z, 0.34, 2.2, 0.34);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        d = i ? r * 0.55 : 0;
      pieza(esfera, ['#355d34', '#41693b', '#4d7644'][i % 3], x + Math.cos(a) * d, 2.8 + (i % 3) * 0.3, z + Math.sin(a) * d, r * 0.72, r * 0.5, r * 0.72);
    }
  }
  for (const [x, z] of LAURELES) laurel(x, z);

  // --- Parque García Sanabria: césped, paseos de tierra, la fuente y el reloj de flores ---
  {
    pieza(caja, '#5c7c42', 14.25, -0.02, -28, 15.5, 0.06, 16);
    for (const [x, z, w, d] of [
      [14.25, -28, 1.6, 16],
      [14.25, -28, 15.5, 1.6],
      [7.3, -28, 1.2, 16],
      [21.2, -28, 1.2, 16],
      [14.25, -20.7, 15.5, 1.2],
      [14.25, -35.3, 15.5, 1.2],
    ])
      pieza(caja, '#d2b98c', x, 0.02, z, w, 0.04, d);
    // Parterres con flores entre los paseos.
    for (let i = 0; i < 60; i++) {
      const x = 8.5 + azar() * 11.5,
        z = -34 + azar() * 12.5;
      if (Math.abs(x - 14.25) < 1.2 || Math.abs(z + 28) < 1.2) continue;
      pieza(esfera, ['#d34580', '#f0c23a', '#e8742a', '#7a3c8c', '#3f6b3a', '#527d44'][i % 6], x, 0.15, z, 0.3, 0.2, 0.3);
    }
    // La fuente: taza redonda y una figura en lo alto.
    const { x, z } = FUENTE;
    pieza(disco, '#d8d0c0', x, 0.25, z, 1.7, 0.5, 1.7);
    pieza(disco, '#6fb8ad', x, 0.48, z, 1.5, 0.06, 1.5);
    pieza(poste, '#d8d0c0', x, 1, z, 0.4, 1.1, 0.4);
    pieza(poste, '#d8d0c0', x, 1.6, z, 0.9, 0.12, 0.9);
    pieza(poste, '#e8e3d9', x, 2.1, z, 0.22, 0.9, 0.22);
    pieza(esfera, '#e8e3d9', x, 2.65, z, 0.14, 0.16, 0.14);
    // El reloj de flores, en un talud inclinado junto a la entrada del parque.
    const rx = 8.6,
      rz = -21.6;
    pieza(disco, '#3f6b3a', rx, 0.25, rz, 1.2, 0.12, 1.2, 0, 0, 0.35);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      pieza(esfera, k % 3 ? '#f0c23a' : '#d34580', rx + Math.cos(a) * 0.95 * Math.cos(0.35), 0.3 + Math.cos(a) * 0.95 * Math.sin(0.35), rz + Math.sin(a) * 0.95, 0.12, 0.08, 0.12);
    }
    pieza(caja, '#2b2622', rx + 0.15, 0.42, rz + 0.25, 0.05, 0.05, 0.6, 0, 0, 0.35);
    pieza(caja, '#2b2622', rx - 0.3, 0.27, rz, 0.8, 0.05, 0.05, 0, 0, 0.35);
    // Arboleda espesa por los bordes, como se ve en la ortofoto.
    for (let i = 0; i < 34; i++) {
      const lado = i % 4,
        k = azar();
      const tx = lado === 0 ? 5.9 : lado === 1 ? 22.6 : 6.5 + k * 15.5,
        tz = lado === 2 ? -36.6 : lado === 3 ? -19.4 : -36 + k * 16;
      if (lado === 0 && tz > -25) continue; // la entrada desde la calle
      if (lado === 3 && tz < 0 && tx < 7.5) continue;
      pieza(poste, '#6b5a4a', tx, 1.1, tz, 0.3, 2.2, 0.3);
      for (let j = 0; j < 4; j++)
        pieza(esfera, ['#2f5530', '#3c6436', '#4d7644'][j % 3], tx + (azar() - 0.5) * 1.4, 2.7 + azar() * 0.8, tz + (azar() - 0.5) * 1.4, 1.2, 0.9, 1.2);
    }
  }

  // --- El muelle de Ribera: estación marítima, la pasarela del ferry, bolardos y torres de luz ---
  {
    pieza(caja, '#f1efe9', 34, 1.6, 7, 8.4, 3.2, 4);
    pieza(caja, '#2c3a46', 34, 1.4, 9.02, 7.6, 1.8, 0.04);
    ventanas.push([34, 1.4, 9.06, 7.2, 1.6, 0.02]);
    pieza(caja, '#f7f5f0', 34, 3.3, 7.4, 9.2, 0.2, 5.2);
    pieza(caja, '#1f5a8a', 34, 2.9, 9.12, 8.4, 0.3, 0.06);
    for (const x of [30.2, 37.8]) pieza(poste, '#e9e6de', x, 1.5, 9.8, 0.1, 3, 0.1);
    // Pasarela de pasajeros hasta la popa del ferry y la rampa de los coches.
    pieza(caja, '#d6d2c8', 16, 2.2, 12.9, 2.4, 0.15, 1.1);
    for (const x of [15, 17]) pieza(poste, '#c9cbc8', x, 1.1, 12.5, 0.12, 2.2, 0.12);
    pieza(caja, '#77736e', 14, -0.1, 13.1, 2.8, 0.12, 1.2, -0.08);
    for (let x = 8; x <= 43; x += 3) pieza(poste, '#2b2b2b', x, 0.2, 12.35, 0.24, 0.4, 0.24);
    for (const x of [9, 26, 42]) {
      pieza(poste, '#c9cbc8', x, 2.6, 11, 0.16, 5.2, 0.16);
      pieza(caja, '#4e5254', x, 5.25, 11, 0.7, 0.18, 0.4);
      ventanas.push([x, 5.12, 11, 0.6, 0.06, 0.3]);
    }
    // Barandilla del paseo sobre el agua, fuera del muelle.
    for (const [a, b] of [
      [-47, 6],
    ]) {
      pieza(caja, '#d9d4ca', (a + b) / 2, 0.85, 8.9, b - a, 0.06, 0.06);
      for (let x = a; x <= b; x += 1.2) pieza(caja, '#d9d4ca', x, 0.42, 8.9, 0.05, 0.85, 0.05);
    }
  }

  // --- La dársena: pantalanes con veleros, el muelle de Enlace y el dique del Este a lo lejos ---
  for (const x of [-7, -3, 1]) {
    pieza(caja, '#5d6b72', x, -0.72, 15, 0.8, 0.18, 11.5);
    pieza(caja, '#b7ab98', x, -0.6, 15, 0.9, 0.08, 11.6);
    for (const z of [11.5, 15, 18.5]) pieza(poste, '#55606a', x + 0.48, -0.25, z, 0.16, 1.3, 0.16);
  }
  pieza(caja, '#b9b2a6', -14, -0.6, 17, 4, 1.4, 16);
  pieza(caja, '#c3bcb0', -14, 0.12, 17, 4, 0.06, 16);
  for (let z = 11; z <= 24; z += 3) pieza(poste, '#2b2b2b', -12.2, 0.3, z, 0.2, 0.4, 0.2);
  for (let j = 0; j < 4; j++) pieza(poste, j % 2 ? blanco : '#2e8b57', -14, 0.5 + j * 0.55, 24.3, 0.5 - j * 0.05, 0.55, 0.5 - j * 0.05);
  ventanas.push([-14, 2.65, 24.3, 0.22, 0.3, 0.22]);
  {
    // El dique del Este, largo y bajo, con su espaldón y la escollera por fuera.
    pieza(caja, '#cfc8bb', 30, 0.3, 36, 90, 1.6, 1.4);
    pieza(caja, '#e2dccf', 30, 1.15, 36.6, 90, 0.5, 0.4);
    for (let i = 0; i < 120; i++) {
      const s = 0.8 + azar() * 0.6;
      pieza(caja, ['#a9a49c', '#9b968f', '#b4afa6'][i % 3], -14 + azar() * 90, -0.2 - azar() * 0.4, 37.6 + azar() * 1.6, s, s, s, azar(), azar(), azar());
    }
    for (let j = 0; j < 4; j++) pieza(poste, j % 2 ? blanco : '#c23a2e', -14.5, 0.9 + j * 0.6, 36, 0.6 - j * 0.05, 0.6, 0.6 - j * 0.05);
    ventanas.push([-14.5, 3.3, 36, 0.24, 0.3, 0.24]);
  }

  // --- Auditorio de Tenerife: las conchas blancas y la ola de hormigón que se alza sobre el mar ---
  {
    const blancoA = '#f4f3ee';
    // Basamento escalonado de piedra clara.
    pieza(caja, '#d9d5cc', -39, 0.15, -3.8, 13, 0.3, 12.6);
    pieza(caja, '#e3dfd6', -39, 0.4, -4, 11.6, 0.2, 11.6);
    // La sala, encerrada en conchas alargadas y apuntadas, con la cristalera hacia el mar.
    const lente = new T.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    const pos = lente.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      // Huso de puntas afiladas: el radio decrece en línea recta hacia los extremos.
      const x = pos.getX(i),
        r = Math.hypot(pos.getY(i), pos.getZ(i)),
        k = r > 1e-4 ? (1 - Math.abs(x)) ** 0.8 / r : 0;
      pos.setXYZ(i, x, pos.getY(i) * k, pos.getZ(i) * k);
    }
    lente.computeVertexNormals();
    pieza(lente, blancoA, -39, 0.5, -4.2, 7.6, 4.6, 3.4);
    pieza(lente, '#ecebe5', -38.2, 0.5, -2.6, 5.6, 2.6, 2.6);
    pieza(caja, '#2c3a46', -38.6, 1.5, -0.95, 5.2, 1.9, 0.06);
    ventanas.push([-38.6, 1.5, -0.9, 4.8, 1.7, 0.02]);
    for (let i = 0; i < 7; i++) pieza(caja, blancoA, -41.2 + i * 0.87, 1.5, -0.9, 0.08, 1.9, 0.1);
    lente.dispose();
    // La ola: arranca del suelo en un extremo, se encarama sobre la sala y vuela hasta una punta
    // alta sobre el otro; de perfil al paseo, para que se lea su media luna desde el mar.
    const n = 48;
    const curva = (k: number) =>
      new T.Vector3(-46.5 + 15 * k, 0.4 + 11.5 * Math.sin(k * Math.PI * 0.62), -4.6 + 3.2 * k * k);
    for (let i = 0; i < n; i++) {
      const a = curva(i / n),
        b = curva((i + 1) / n);
      const largo = a.distanceTo(b),
        k = (i + 0.5) / n;
      const ancho = 4.6 * (1 - k) ** 1.1 + 0.35;
      const giro = -Math.atan2(b.z - a.z, b.x - a.x);
      pieza(caja, blancoA, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, largo + 0.1, 0.95 * (1 - k) + 0.2, ancho, 0, giro, Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)));
    }
  }
  // Castillo de San Juan, el castillo Negro: batería redonda de piedra oscura junto al Auditorio.
  {
    const cx = -51,
      cz = 3.5;
    pieza(disco, '#3b3836', cx, 1.1, cz, 2.5, 2.2, 2.5);
    pieza(disco, '#45413e', cx, 2.35, cz, 2.6, 0.3, 2.6);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      pieza(caja, '#2a2725', cx + Math.cos(a) * 2.55, 2.7, cz + Math.sin(a) * 2.55, 0.5, 0.4, 0.5, 0, -a);
    }
    pieza(caja, '#3b3836', cx - 1.5, 1.4, cz - 2.6, 1.6, 2.8, 1.4);
    pieza(caja, '#cfc6b8', cx + 2.52, 1.3, cz, 0.06, 0.3, 0.5);
  }

  // --- Fondo: los montes de Anaga al norte y la ladera que sube hacia La Laguna ---
  const fondo = (x: number, z: number) => {
    const ladera = Math.max(0, -z - 47) * 0.3 + 0.6 * Math.sin(x * 0.21 + z * 0.13) * suave((-z - 50) / 6);
    const n = suave((x - 46) / 16);
    const anaga =
      n *
      suave((26 - z) / 14) *
      (12 + 5 * Math.sin(z * 0.11 + 1) + 3 * Math.sin(x * 0.23 + z * 0.31) + 2.5 * Math.abs(Math.sin(z * 0.37 + x * 0.05)) + Math.max(0, -z - 10) * 0.12);
    return Math.max(ladera, anaga) - Math.max(0, z - 9) * 0.45;
  };
  {
    const paso = 1.6,
      [x0, z0, x1, z1] = [-78, -78, 78, 26];
    const nx = Math.ceil((x1 - x0) / paso),
      nz = Math.ceil((z1 - z0) / paso);
    const p: T.Vector3[] = [];
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = x0 + (i + (azar() - 0.5) * 0.4) * paso,
          z = z0 + (j + (azar() - 0.5) * 0.4) * paso;
        // Junto al suelo de la ciudad, a su altura, para que no asome un escalón.
        const enCiudad = x > -60 && x < 44 && z > -47 && z < 9;
        p.push(new T.Vector3(x, enCiudad ? -0.05 : fondo(x, z), z));
      }
    const capas = new Map<string, number[]>();
    const normal = new T.Vector3(),
      lado = new T.Vector3();
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i,
          b = a + 1,
          c = a + nx + 1,
          d = c + 1;
        for (const tri of (i + j) % 2 ? [[a, c, b], [b, c, d]] : [[a, c, d], [a, d, b]]) {
          const [u, v, w] = tri.map((k) => p[k]);
          const cx = (u.x + v.x + w.x) / 3,
            cz = (u.z + v.z + w.z) / 3,
            y = (u.y + v.y + w.y) / 3;
          if (Math.hypot(cx, cz) > 77 || (cx > -60 && cx < 44 && cz > -47 && cz < 9) || y < -1.2) continue;
          normal.subVectors(v, u).cross(lado.subVectors(w, u)).normalize();
          const ruido = Math.sin(cx * 0.37) + Math.sin(cz * 0.41 + cx * 0.13);
          let color: string;
          if (y < 0.4 && cz > 8) color = '#5a524b';
          else if (cx > 44 && y > 1.2)
            color =
              Math.abs(normal.y) < 0.72
                ? ruido > 0.4
                  ? '#6a5a48'
                  : ruido < -0.6
                    ? '#5e6a3e'
                    : '#76664f'
                : y > 11
                  ? ['#3f5a32', '#4a6538'][Math.floor(ruido + 2) % 2]
                  : ['#6f7448', '#7d7a50', '#66703f', '#857a55'][Math.floor(ruido * 1.5 + 3) % 4];
          else color = ruido > 0.6 ? '#8a8178' : ruido < -0.8 ? '#7b746a' : '#948a7e';
          if (!capas.has(color)) capas.set(color, []);
          for (const q of [u, v, w]) capas.get(color)!.push(q.x, q.y, q.z);
        }
      }
    for (const [color, vertices] of capas) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
      geo.computeVertexNormals();
      pieza(geo, color, 0, 0, 0, 1, 1, 1);
      geo.dispose();
    }
  }
  // Casas de colores que trepan por la ladera hacia La Laguna y por las faldas de Anaga.
  for (let i = 0; i < 420; i++) {
    const anaga = i % 3 === 0;
    const x = anaga ? 44 + azar() * 14 : -60 + azar() * 104,
      z = anaga ? -44 + azar() * 50 : -76 + azar() * 29;
    const y = fondo(x, z);
    if (Math.hypot(x, z) > 72 || y > 9 || (anaga && y < 0.4)) continue;
    const w = anaga ? 0.9 + azar() * 0.9 : 1.6 + azar() * 1.8,
      h = anaga ? 0.9 + azar() * 0.8 : 1.6 + azar() * 3.4;
    const color = elige(paleta);
    const d = anaga ? w : 1.6 + azar() * 1.4;
    pieza(caja, color, x, y + h / 2 - 0.4, z, w, h + 0.8, d);
    pieza(caja, '#efeae0', x, y + h + 0.05, z, w + 0.1, 0.1, d + 0.1);
  }

  for (const geo of [cupula, disco, cuadrada]) geo.dispose();
  return {
    // Veleros abarloados a los pantalanes de la dársena, frente a la plaza.
    amarres: [
      [1, -8.2, 13, Math.PI / 2],
      [1, -5.8, 17, Math.PI / 2],
      [0, -4.2, 12.5, -Math.PI / 2],
      [1, -1.8, 16.5, Math.PI / 2],
      [2, 0, 12, Math.PI / 2],
      [1, 2.2, 18, -Math.PI / 2],
      [0, -8.2, 18.5, Math.PI / 2],
    ],
    enSeco: [],
    ferry: ferry(24, 15, Math.PI / 2, 'fred-olsen'),
  };
}
