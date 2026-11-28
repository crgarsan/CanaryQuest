import * as T from 'three';
import { PUEBLOS } from '../../data/pueblos';
import { alturaPaseo } from '../paseo';
import type { Sitio, Taller } from '../maqueta';
import { losa, terreno } from './terreno';

type Punto = [number, number];
const LUGAR = 'ajuy';
const suave = (v: number) => {
  const k = Math.min(1, Math.max(0, v));
  return k * k * (3 - 2 * k);
};
/** Valor de una tabla de puntos (x, valor) en x, interpolado en línea recta. */
function perfil(tabla: Punto[], x: number) {
  if (x <= tabla[0][0]) return tabla[0][1];
  for (let i = 1; i < tabla.length; i++) {
    const [x1, v1] = tabla[i];
    if (x <= x1) {
      const [x0, v0] = tabla[i - 1];
      return v0 + ((v1 - v0) * (x - x0)) / (x1 - x0);
    }
  }
  return tabla[tabla.length - 1][1];
}
/** Orilla de la playa: la bahía del Puerto de la Peña se mete hacia el pueblo en el centro. */
const orilla = (x: number) => 6 + 0.012 * (x - 18.5) ** 2;
/**
 * Costa, de norte (−x) a sur (+x): la punta de más allá de la Caleta Negra, la caleta con su rasa al
 * pie de las cuevas (z = 2,5), el acantilado del sendero, la punta blanca, la playa y la punta baja del sur.
 */
const COSTA: Punto[] = [
  [-90, 13],
  [-54, 13.5],
  [-51.6, 9],
  [-50.6, 4],
  [-50, 2.5],
  [-34, 2.5],
  [-33.2, 6],
  [-32, 9.5],
  [-28, 10.8],
  [-20, 10.2],
  [-12, 11.2],
  [-4, 11.8],
  [2, 12.6],
  [4.6, 13.6],
  [5.8, 11],
  [6.6, 7.6],
  [7.4, orilla(7.4)],
  [29.6, orilla(29.6)],
  [30.5, 9],
  [32.5, 11.6],
  [34.5, 11],
  [36, 7.5],
  [40, 5],
  [90, 4.5],
];
const costa = (x: number) => (x > 7.4 && x < 29.6 ? orilla(x) : perfil(COSTA, x));
/** Cauce del barranco de Ajuy, que llega a la playa por su extremo sur. */
const cauce = (z: number) => 29 - 0.15 * z + 1.5 * Math.sin(z * 0.15);
/** Altura del terreno sin la costa: meseta del acantilado al norte, valle del barranco y lomas del sur. */
function alto(x: number, z: number) {
  const fondo = Math.max(0, -z - 6);
  // Tierra adentro la meseta sube en lomos hacia los montes de Pájara, surcada de barranquillos.
  const meseta =
    4.6 + 0.24 * fondo + 0.25 * Math.sin(x * 0.3 + z * 0.2) + (1.4 * Math.sin(x * 0.17 + 0.8) + 0.8 * Math.sin(x * 0.41 - z * 0.05)) * suave((fondo - 2) / 8);
  let valle = 0.1 + 0.24 * Math.max(0, -z - 17) + 0.25 * Math.sin(x * 0.37 + z * 0.21) * suave((-z - 18) / 4);
  if (z < -3) valle -= Math.max(0, valle - 0.15) * 0.85 * Math.exp(-(((x - cauce(z)) / 3.2) ** 2));
  const sur = 1.1 + 0.15 * Math.max(0, -z - 2) + 0.2 * Math.sin(x * 0.5 + z * 0.3);
  const norte = suave((x - 4) / 5);
  const y = meseta * (1 - norte) + valle * norte;
  const s = suave((x - 31) / 4);
  return y * (1 - s) + sur * s;
}
/** Ladera natural: fondo del mar, acantilados, la playa y la rasa de la Caleta Negra. */
function ladera(x: number, z: number) {
  const d = costa(x) - z;
  if (d <= 0) return -1.6 - Math.min(2.5, -d * 0.35);
  const a = alto(x, z);
  if (x > -50 && x < -34) {
    // Caleta Negra: rasa baja de roca y, detrás, la pared de las cuevas.
    if (z > -3.5) return -1.6 + 1.8 * suave(d / 0.6);
    return 0.2 + (a - 0.2) * suave((-3.5 - z) / 0.8);
  }
  let y: number;
  if (x > 7 && x < 30.5) y = Math.min(a, -0.95 + d * 0.13);
  else if (x >= 30.5) y = -1.6 + (a + 1.6) * suave(d / 2.5);
  else y = -1.6 + (a + 1.6) * suave(d / 1.3);
  // Repisa de los hornos de cal, a media altura del acantilado.
  const repisa = suave((x + 21) / 1.5) * suave((-11 - x) / 1.5) * suave((z - 3.6) / 1.2) * suave((d - 1) / 0.5);
  return y * (1 - repisa) + 2.3 * repisa;
}

/**
 * Ajuy (Pájara, Fuerteventura), trazado sobre la ortofoto PNOA y comprimido a escala de maqueta.
 * La costa corre de norte a sur con el Atlántico al oeste; se gira para que el mar quede delante
 * (+z), así que la izquierda (−x) es el norte. De izquierda a derecha: la Caleta Negra con las cuevas
 * en su pared del fondo y la escalera que baja a su rasa; el sendero por lo alto del acantilado, con
 * los hornos de cal en una repisa; la punta de roca blanca con el mirador y el viejo embarcadero del
 * Puerto de la Peña; la playa de arena negra con el caserío detrás, y el barranco que llega por el sur.
 * Las zonas pisables están en `PUEBLOS.ajuy.plano.suelos`; si se mueve un camino, hay que moverlo allí.
 */
export function trazarAjuy(t: Taller): Sitio {
  const { pieza, superficie, casa, azar, madera } = t;
  const { caja, esfera, poste } = t.formas;
  const suelos = PUEBLOS[LUGAR].plano.suelos!;
  const paseo = (x: number, z: number) => alturaPaseo(x, z, LUGAR);
  const cilindro = new T.CylinderGeometry(1, 1.1, 1, 16);
  const par = (x: number, z: number) => Math.abs(Math.floor(x * 7.13 + z * 3.71)) % 2 === 0;

  // --- Terreno: arena negra, la roca blanca de la punta, la meseta parda y el cauce de callaos ---
  // Sin textura: el color de cada faceta manda (la del basalto tiñe de almagre la roca blanca).
  const tierra = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 });
  const color = new T.Color();
  const pendiente = (x: number, z: number) =>
    Math.hypot(ladera(x + 0.5, z) - ladera(x - 0.5, z), ladera(x, z + 0.5) - ladera(x, z - 0.5));
  const altura = terreno(t, LUGAR, [-76, -70, 70, 40], ladera, tierra, 1.3, (x, y, z) => {
    const p = par(x, z);
    if (y < -1.1) return color.set('#2c3236');
    if (x > 7 && x < 30.8 && z > -2.6 && y < 0.5) return color.set(y < -0.62 ? '#24211f' : p ? '#2f2b29' : '#3a3532');
    if (x > -50 && x < -34 && z > -3.6 && y < 0.8) return color.set(p ? '#4d4844' : '#57514b');
    if (z < -3 && Math.abs(x - cauce(z)) < 2.2 && y < 3) return color.set(p ? '#6b655c' : '#5d5850');
    if (pendiente(x, z) > 1.1) {
      if (x >= 30) return color.set(p ? '#3e3a38' : '#4a4440');
      if (x > -26 && x < 8) return color.set(['#efe8da', '#e0d3b6', '#cdb58c', '#f5f1e8'][Math.abs(Math.floor(y * 2.2)) % 4]);
      if (x < -26) return color.set(['#e9e4d8', '#8b8580', '#c99a5b', '#5f5d5c', '#d8cfbf'][Math.abs(Math.floor(y * 1.6 + x * 0.45)) % 5]);
      return color.set(p ? '#8b7b67' : '#837360');
    }
    const campo = Math.sin(x * 0.21 + z * 0.13) + 0.8 * Math.sin(x * 0.07 - z * 0.19);
    if (x > -13 && x < 7 && z > -14) return color.set(campo > 0.5 ? '#cfc3aa' : p ? '#d8cdb6' : '#d3c8b0');
    if (x >= 7 && x < 30 && z > -20) return color.set(p ? '#b3a58f' : '#ab9d87');
    if (x >= 30) return color.set(campo > 0 ? '#6d6157' : '#75685c');
    return color.set(campo > 0.9 ? '#857661' : campo < -0.8 ? '#9a8a73' : p ? '#a8977c' : '#a1907a');
  });

  // --- Firmes: losas del paseo y las calles, tierra apisonada en el sendero ---
  suelos.forEach((s, i) => {
    if (i === 1) losa(t, s, '#c2bcb0', 0.05);
    else if (i === 2 || i === 3) losa(t, s, '#9b958c', 0.02);
    else if (i === 5 || i === 6) losa(t, s, '#cbbd9c', 0.2);
  });
  /** Escalones de piedra a lo largo de una rampa en x: cada uno es un bloque macizo hasta el suelo. */
  function escalones(i: number, tono: string) {
    const [x0, z0, x1, z1] = suelos[i].r;
    const n = Math.round((x1 - x0) / 0.42);
    for (let k = 0; k < n; k++) {
      const x = x0 + ((k + 0.5) * (x1 - x0)) / n,
        y = paseo(x, (z0 + z1) / 2) + 0.08;
      pieza(caja, k % 2 ? tono : '#b9ab92', x, (y - 0.4) / 2, (z0 + z1) / 2, (x1 - x0) / n + 0.02, y + 0.4, z1 - z0);
    }
  }
  escalones(4, '#c9bc9f');
  escalones(7, '#8d8478');
  /** Barandilla de madera del sendero: postes y dos largueros. */
  function barandilla(puntos: [number, number][]) {
    for (let i = 1; i < puntos.length; i++) {
      const [ax, az] = puntos[i - 1],
        [bx, bz] = puntos[i];
      const largo = Math.hypot(bx - ax, bz - az),
        n = Math.max(1, Math.round(largo / 1.6)),
        giro = Math.atan2(-(bz - az), bx - ax);
      for (let k = 0; k <= n; k++) {
        const x = ax + ((bx - ax) * k) / n,
          z = az + ((bz - az) * k) / n;
        pieza(caja, madera, x, paseo(x, z) + 0.45, z, 0.09, 0.9, 0.09);
      }
      for (let k = 0; k < n; k++) {
        const xa = ax + ((bx - ax) * k) / n,
          za = az + ((bz - az) * k) / n,
          xb = ax + ((bx - ax) * (k + 1)) / n,
          zb = az + ((bz - az) * (k + 1)) / n;
        const ya = paseo(xa, za),
          yb = paseo(xb, zb),
          tramo = Math.hypot(xb - xa, zb - za);
        for (const h of [0.45, 0.86])
          pieza(caja, '#8a6448', (xa + xb) / 2, (ya + yb) / 2 + h, (za + zb) / 2, Math.hypot(tramo, yb - ya), 0.07, 0.07, 0, giro, Math.atan2(yb - ya, tramo));
      }
    }
  }
  barandilla([
    [-30, 2.6],
    [-9.1, 2.6],
    [-9.1, 6.1],
    [-3.9, 6.1],
    [-3.9, 0.6],
  ]);
  barandilla([
    [-37.8, 1.6],
    [-30, 1.6],
  ]);
  // Muro de mampostería que sostiene la escalera por el lado de la caleta.
  for (let x = -37.8; x < -30; x += 0.5) {
    const y = paseo(x, 0);
    pieza(caja, azar() > 0.5 ? '#6f6760' : '#7d746b', x, (y - 0.3) / 2, 1.62, 0.52, y + 0.3, 0.3);
  }

  // --- Estratos: el acantilado en capas blancas, ocres y grises, más inclinadas cuanto más viejas ---
  const BLANCA = ['#efe8da', '#e2d6bc', '#f5f1e8', '#d3bd95', '#e9e1cf', '#c8ad82'];
  const ANTIGUA = ['#e6e0d2', '#8c8680', '#c39255', '#5d5b5a', '#d4cab8', '#a26d3a', '#76716b', '#bcb3a4'];
  const NEGRA = ['#3d3936', '#4a4440', '#353231', '#55504b'];
  /**
   * Pared de roca a lo largo de una línea, en columnas de capas de colores. `inclinacion` tuerce las
   * capas a lo largo de la pared; `huecos` son bocas de cueva (centro a lo largo de la pared, ancho, alto).
   */
  function estratos(puntos: Punto[], paleta: string[], banda: number, inclinacion: number, huecos: [number, number, number][] = []) {
    let recorrido = 0;
    for (let i = 1; i < puntos.length; i++) {
      const [ax, az] = puntos[i - 1],
        [bx, bz] = puntos[i];
      const largo = Math.hypot(bx - ax, bz - az),
        n = Math.max(1, Math.round(largo / 0.6)),
        giro = Math.atan2(-(bz - az), bx - ax),
        [nx, nz] = [-(bz - az) / largo, (bx - ax) / largo];
      for (let k = 0; k < n; k++) {
        const s = recorrido + ((k + 0.5) * largo) / n,
          x = ax + ((bx - ax) * (k + 0.5)) / n,
          z = az + ((bz - az) * (k + 0.5)) / n;
        const techo = Math.max(0.3, ladera(x - nx * 1.1, z - nz * 1.1)) + azar() * 0.08;
        let suelo = -1.6;
        for (const [centro, ancho, altoHueco] of huecos) {
          const u = (2 * (s - centro)) / ancho;
          if (Math.abs(u) < 1) suelo = Math.max(suelo, 0.2 + altoHueco * Math.sqrt(1 - u * u));
        }
        for (let b = Math.floor((suelo + inclinacion * s) / banda); ; b++) {
          const y0 = Math.max(suelo, b * banda - inclinacion * s),
            y1 = Math.min(techo, (b + 1) * banda - inclinacion * s);
          if (y0 >= techo) break;
          if (y1 <= y0) continue;
          const salida = (Math.sin(b * 2.7) * 0.5 + 0.5) * 0.1 + azar() * 0.03;
          pieza(caja, paleta[((b % paleta.length) + paleta.length) % paleta.length], x + nx * salida, (y0 + y1) / 2, z + nz * salida, largo / n + 0.04, y1 - y0, 1.6, 0, giro);
        }
      }
      recorrido += largo;
    }
  }
  // Punta norte y pared norte de la caleta.
  estratos(
    [
      [-76, 12.6],
      [-54, 13],
      [-51.4, 8.6],
      [-50.6, 4],
      [-50.6, -3.6],
    ],
    ANTIGUA,
    0.5,
    0.45,
  );
  // Pared del fondo, con las bocas de las cuevas: la grande y otra menor más al sur.
  const CUEVAS: [number, number, number][] = [
    [5, 4.2, 3.3],
    [10, 2.6, 2.2],
    [13.2, 1.4, 1.2],
  ];
  estratos(
    [
      [-50.6, -3.6],
      [-34, -3.6],
    ],
    ANTIGUA,
    0.42,
    0.38,
    CUEVAS,
  );
  for (const [s, ancho, altoHueco] of CUEVAS) {
    const x = -50.6 + s;
    pieza(caja, '#0d0b0a', x, 0.2 + altoHueco / 2, -5.3, ancho * 0.95, altoHueco, 2);
    pieza(caja, '#1c1916', x, 0.12, -4.1, ancho * 0.9, 0.16, 1.4);
  }
  // Pared sur de la caleta y acantilado del sendero.
  estratos(
    [
      [-33.6, 2.7],
      [-33, 6],
      [-31.6, 9.4],
      [-28, 10.4],
      [-24, 10.2],
    ],
    ANTIGUA,
    0.46,
    0.3,
  );
  estratos(
    [
      [-24, 10.2],
      [-20, 9.8],
      [-12, 10.8],
      [-4, 11.4],
      [2, 12.2],
      [4.4, 13.2],
      [5.5, 10.8],
      [6.3, 7.4],
    ],
    BLANCA,
    0.34,
    0.015,
  );
  // Punta baja del sur, de basalto oscuro.
  estratos(
    [
      [30.2, 8.6],
      [32.5, 11.2],
      [34.5, 10.6],
      [36, 7.1],
      [40, 4.6],
      [62, 4.1],
    ],
    NEGRA,
    0.3,
    0,
  );
  // Bolos y lajas al pie de los acantilados, en la rasa y a los lados de la playa.
  const roca = (x: number, y: number, z: number, r: number, tono: string) =>
    pieza(esfera, tono, x, y, z, r, r * (0.45 + azar() * 0.4), r * (0.7 + azar() * 0.3), 0, azar() * 3);
  for (let i = 0; i < 70; i++) {
    const x = -74 + azar() * 140;
    if (x > 8 && x < 29) continue;
    if (x > -50 && x < -34) continue;
    roca(x, -0.9, costa(x) + 0.4 + azar() * 1.8, 0.4 + azar() * 0.7, ['#4a4541', '#5e5852', '#3a3633'][i % 3]);
  }
  for (let i = 0; i < 16; i++) roca(-49 + azar() * 14, -0.6, 2.6 + azar() * 2.5, 0.4 + azar() * 0.6, i % 2 ? '#3e3a37' : '#55504b');
  for (let i = 0; i < 10; i++) roca(-48 + azar() * 9, 0.15, -3 + azar() * 1.2, 0.2 + azar() * 0.3, '#5b554f');
  // Arrecife que asoma frente a la punta blanca.
  for (let i = 0; i < 14; i++) roca(-6 + i * 0.9 + azar() * 0.4, -0.85, 15 + azar() * 1.2, 0.5 + azar() * 0.5, '#4f4a45');

  // --- Hornos de cal: torres redondas de mampostería en la repisa, con la boca hacia el mar ---
  function horno(x: number, z: number, alto: number, radio: number) {
    const y0 = altura(x, z) - 0.3;
    pieza(cilindro, '#b49d7e', x, y0 + alto / 2, z, radio, alto, radio);
    for (let i = 0; i < 70; i++) {
      const a = azar() * Math.PI * 2,
        h = y0 + 0.2 + azar() * (alto - 0.3);
      pieza(caja, ['#8f7c65', '#c4b096', '#a08a6e'][i % 3], x + Math.sin(a) * radio * 1.04, h, z + Math.cos(a) * radio * 1.04, 0.34, 0.2, 0.12, 0, a);
    }
    pieza(cilindro, '#2a2421', x, y0 + alto, z, radio * 0.7, 0.08, radio * 0.7);
    pieza(cilindro, '#d1c2a6', x, y0 + alto + 0.05, z, radio * 1.02, 0.1, radio * 1.02);
    // Boca de tiro: hueco oscuro con su arco de piedra clara.
    pieza(caja, '#17130f', x, y0 + 0.65, z + radio * 0.92, 0.85, 1.1, 0.5);
    for (let k = 0; k <= 6; k++) {
      const a = (k / 6) * Math.PI;
      pieza(caja, '#e0d3ba', x + Math.cos(a) * 0.5, y0 + 1.2 + Math.sin(a) * 0.36, z + radio * 1.06, 0.2, 0.18, 0.2, 0, 0, a - Math.PI / 2);
    }
  }
  horno(-14.5, 5.6, 2.9, 1.35);
  horno(-18.4, 5.2, 2.6, 1.15);
  // Cartel del monumento natural en el mirador.
  pieza(caja, madera, -8.4, 5.1, 2.6, 0.1, 1.2, 0.1);
  pieza(caja, '#5b3f2d', -8.4, 5.6, 2.62, 1.2, 0.7, 0.08);
  pieza(caja, '#efe6d2', -8.4, 5.6, 2.67, 1.05, 0.55, 0.02);

  // --- Puerto de la Peña: el viejo embarcadero de piedra bajo la punta blanca ---
  for (let z = 6; z < 10.6; z += 0.5) {
    pieza(caja, azar() > 0.5 ? '#9b8f80' : '#a99c8b', 6.9, -0.35, z, 1.5, 1.2, 0.52);
    pieza(caja, '#c4b8a6', 6.9, 0.3, z, 1.5, 0.12, 0.52);
  }
  for (const z of [7, 9.6]) pieza(poste, '#4b4540', 7.45, 0.5, z, 0.16, 0.3, 0.16);

  // --- El caserío: casas blancas de azotea, con carpintería azul, verde u ocre ---
  const azul = '#2f6fb3',
    verde = '#3c7a5a',
    ocre = '#b8863b';
  const casas: [number, number, number, number, number, string][] = [
    [10.5, -6.5, 4, 2.4, 3, azul],
    [21, -6.5, 4.4, 3.6, 3, verde],
    [25.4, -6.5, 3.6, 2.4, 3, azul],
    [28.6, -6.5, 2.4, 2.2, 3, ocre],
    [10.4, -11.7, 3.8, 2.4, 3.4, verde],
    [20.4, -11.7, 3.8, 3.4, 3.4, ocre],
    [24.6, -11.7, 3.6, 2.4, 3.4, azul],
    [28.4, -11.7, 3, 2.6, 3.4, verde],
    [10.8, -16.5, 4, 2.6, 3, azul],
    [21, -16.5, 4.2, 2.4, 3, verde],
    [25.6, -16.5, 3.4, 3.2, 3, ocre],
    [12.6, -21, 4, 2.4, 3, verde],
    [19.6, -21.4, 4, 2.4, 3, azul],
    [24.4, -21.2, 3.4, 2.6, 3, azul],
  ];
  for (const [x, z, w, h, d, tinte] of casas) casa(x, z, w, h, d, tinte, Math.min(altura(x, z), 0.2));
  // Terraza del restaurante frente a la playa: mesas y sombrillas.
  for (const x of [19.6, 22.4]) {
    pieza(poste, '#f0ece4', x, 0.38, -4.5, 0.5, 0.06, 0.5);
    pieza(poste, '#d8d2c8', x, 0.19, -4.5, 0.06, 0.38, 0.06);
    pieza(poste, '#e9e3d6', x, 1.05, -4.5, 0.05, 1.4, 0.05);
    pieza(cilindro, x > 20 ? '#2f6fb3' : '#f2eee6', x, 1.78, -4.5, 0.9, 0.08, 0.9);
  }

  // --- Carretera de Pájara, cauce del barranco y tarajales ---
  /** Cinta que sigue el terreno a lo largo de una línea: carretera o cauce. */
  function cinta(puntos: Punto[], ancho: number, tono: string, alzado: number) {
    const vertices: number[] = [];
    let previo: number[][] | undefined;
    for (let i = 1; i < puntos.length; i++) {
      const [ax, az] = puntos[i - 1],
        [bx, bz] = puntos[i],
        largo = Math.hypot(bx - ax, bz - az),
        [nx, nz] = [((bz - az) / largo) * (ancho / 2), (-(bx - ax) / largo) * (ancho / 2)];
      const pasos = Math.ceil(largo / 0.6);
      for (let k = i === 1 ? 0 : 1; k <= pasos; k++) {
        const x = ax + ((bx - ax) * k) / pasos,
          z = az + ((bz - az) * k) / pasos;
        const borde = [1, -1].map((s) => [x + s * nx, altura(x + s * nx, z + s * nz) + alzado, z + s * nz]);
        if (previo) vertices.push(...previo[0], ...borde[0], ...previo[1], ...previo[1], ...borde[0], ...borde[1]);
        previo = borde;
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geo.computeVertexNormals();
    pieza(geo, tono, 0, 0, 0, 1, 1, 1);
    geo.dispose();
  }
  cinta(
    [
      [16, -17.2],
      [16.4, -24],
      [13.4, -32],
      [9.6, -44],
      [6.4, -62],
    ],
    2.6,
    '#55524f',
    0.12,
  );
  cinta(
    Array.from({ length: 15 }, (_, i): Punto => {
      const z = -3.5 - i * 4;
      return [cauce(z), z];
    }),
    3.4,
    '#6f685e',
    0.06,
  );
  function tarajal(x: number, z: number, h: number) {
    const y = altura(x, z);
    pieza(poste, '#5e4d3f', x, y + h * 0.3, z, 0.16, h * 0.6, 0.16);
    for (let i = 0; i < 4; i++)
      pieza(esfera, ['#76866f', '#8a977f', '#6a7a63', '#7f8a72'][i], x + (azar() - 0.5) * 1.1, y + h * (0.6 + azar() * 0.35), z + (azar() - 0.5) * 1.1, 0.9 + azar() * 0.4, 0.6 + azar() * 0.3, 0.9 + azar() * 0.4);
  }
  for (let i = 0; i < 22; i++) tarajal(4 + azar() * 4.6, -7 - i * 1.3 - azar(), 2 + azar() * 1.2);
  for (let i = 0; i < 10; i++) {
    const z = -24 - i * 3.6;
    tarajal(cauce(z) + (i % 2 ? 2.4 : -2.4), z, 1.8 + azar());
  }
  // Aulagas y matorral ralo por la meseta y las laderas.
  for (let i = 0; i < 160; i++) {
    const x = -70 + azar() * 130,
      z = -60 + azar() * 60;
    if (x > 7 && x < 30 && z > -24) continue;
    if (suelos.some(({ r }) => x > r[0] - 1 && x < r[2] + 1 && z > r[1] - 1 && z < r[3] + 1)) continue;
    const y = altura(x, z);
    if (y < 0.5 || z > costa(x) - 2) continue;
    pieza(esfera, i % 3 ? '#8c8a62' : '#a59a6c', x, y + 0.15, z, 0.35 + azar() * 0.3, 0.25, 0.35 + azar() * 0.3);
  }

  // --- Rompientes: olas que llegan a la playa y espuma al pie de los acantilados ---
  const datos = new Uint8Array(512);
  for (let i = 0; i < 512; i++) datos[i] = Math.round((Math.min(20.4, costa(-80 + (i * 160) / 511)) + 5) * 10);
  const tablaCosta = new T.DataTexture(datos, 512, 1, T.RedFormat, T.UnsignedByteType);
  tablaCosta.magFilter = tablaCosta.minFilter = T.LinearFilter;
  tablaCosta.needsUpdate = true;
  const tiempo = { value: 0 };
  const espuma = new T.MeshStandardMaterial({ color: '#f6f8f6', transparent: true, depthWrite: false, roughness: 0.7 });
  espuma.onBeforeCompile = (s) => {
    s.uniforms.tiempo = tiempo;
    s.uniforms.tablaCosta = { value: tablaCosta };
    s.vertexShader =
      'varying vec2 vMar;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMar = (modelMatrix * vec4(transformed, 1.0)).xz;');
    s.fragmentShader =
      `uniform float tiempo;
uniform sampler2D tablaCosta;
varying vec2 vMar;
float orillaZ(float x) { return texture2D(tablaCosta, vec2((x + 80.0) / 160.0, 0.5)).r * 25.5 - 5.0; }
float playa(vec2 p) { return smoothstep(6.5, 8.5, p.x) * smoothstep(30.5, 28.5, p.x); }
float espuma(vec2 p) {
  float d = p.y - orillaZ(p.x);
  float ruido = 0.5 + 0.5 * sin(p.x * 0.43 + sin(p.x * 0.13 + tiempo * 0.2) * 3.0 + d * 0.3);
  float trozos = smoothstep(0.15, 0.6, ruido);
  float fase = d * 1.1 + tiempo * 1.3 + sin(p.x * 0.09) * 1.4;
  float rotura = smoothstep(0.82, 0.99, sin(fase)) * trozos;
  float franja = smoothstep(9.0, 2.0, d) * smoothstep(-0.6, 0.3, d);
  float orilla = smoothstep(1.8, 0.0, d) * smoothstep(-0.6, 0.0, d) * (0.5 + 0.3 * sin(tiempo * 0.9 + p.x * 0.2));
  float ola = clamp(rotura * franja + orilla, 0.0, 0.95);
  // Al pie de la roca el mar revienta en borbotones que van y vienen.
  float roca = smoothstep(2.4, 0.0, d) * smoothstep(-0.8, 0.0, d) * (0.45 + 0.45 * sin(tiempo * 1.5 - d * 2.2 + sin(p.x * 0.7) * 2.0)) * trozos;
  return mix(roca, ola, playa(p));
}
float turquesa(vec2 p) {
  float d = p.y - orillaZ(p.x);
  return 0.6 * smoothstep(12.0, 2.0, d) * smoothstep(-0.6, 0.5, d) * playa(p);
}
` +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
  float blanco = espuma(vMar), tinte = turquesa(vMar);
  float cubre = blanco + tinte * (1.0 - blanco);
  diffuseColor.rgb = mix(vec3(0.02, 0.3, 0.32), diffuseColor.rgb, blanco / max(cubre, 0.001));
  diffuseColor.a *= cubre;`,
      );
  };
  const plano = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const rompiente = superficie(plano, espuma, -6, -0.8, 11, 148, 1, 30, 8);
  plano.dispose();
  rompiente.castShadow = rompiente.receiveShadow = false;
  rompiente.renderOrder = 1;
  rompiente.onBeforeRender = () => {
    tiempo.value = performance.now() / 1000;
  };
  cilindro.dispose();

  // Un pesquero fondeado frente a la playa y barcas varadas en la arena.
  const varada = (x: number, z: number, giro: number): [number, number, number, number, number] => [2, x, paseo(x, z) - 0.12, z, giro];
  return {
    amarres: [
      [0, 15, 16, 0.4],
      [1, -20, 30],
    ],
    enSeco: [varada(25.6, 2.6, 1.3), varada(27.4, 1.2, 1.6), varada(11.8, 4.4, -1.2)],
  };
}
