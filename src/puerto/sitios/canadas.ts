import * as T from 'three';
import { PUEBLOS } from '../../data/pueblos';
import { alturaPaseo } from '../paseo';
import type { Sitio, Taller } from '../maqueta';
import { losa, terreno } from './terreno';

type Punto = [number, number];
const LUGAR = 'canadas';
/** Cumbre del Teide y centro del cráter de Pico Viejo, acercados para que dominen la vista. */
const TEIDE: Punto = [24, -62];
const VIEJO: Punto = [-18, -58];

const suave = (a: number, b: number, v: number) => {
  const k = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
/** Distancia del punto al segmento a-b. */
function aSegmento(x: number, z: number, [x0, z0]: Punto, [x1, z1]: Punto) {
  const dx = x1 - x0,
    dz = z1 - z0,
    k = Math.min(1, Math.max(0, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(x - x0 - k * dx, z - z0 - k * dz);
}
/** Línea de los Roques de García, de La Ruleta hacia el noroeste. */
const ROQUES: [Punto, Punto] = [
  [1, -4],
  [-9, -52],
];

/** El Teide: ladera cóncava, el rellano de La Rambleta y el Pilón con su cráter. */
function teide(x: number, z: number) {
  const r = Math.hypot(x - TEIDE[0], z - TEIDE[1]),
    a = Math.atan2(x - TEIDE[0], z - TEIDE[1]);
  if (r < 0.9) return 25.4 + 0.6 * r; // cráter del Pilón
  if (r < 3.5) return 26 - (r - 0.9) * 1.05;
  if (r < 7) return 23.3 - (r - 3.5) * 0.3;
  const k = Math.max(0, (40 - r) / 33);
  // Canales de lava y de piroclastos que bajan de la Rambleta.
  return 22.25 * k ** 1.7 + 0.6 * Math.sin(a * 15) * k * (1 - k) * 4;
}
/** Pico Viejo: más bajo y ancho, con su gran cráter abierto arriba. */
function viejo(x: number, z: number) {
  const r = Math.hypot(x - VIEJO[0], z - VIEJO[1]);
  if (r < 5) return 14 + 0.02 * r * r; // fondo del cráter
  if (r < 6.5) return 14.5 + (r - 5) * 1.6;
  return 17 * Math.max(0, (34 - r) / 27.5) ** 1.3;
}
/** Pared de la caldera: rodea el llano por el este, el sur y el oeste; al norte quedan los volcanes. */
function pared(x: number, z: number) {
  const fi = Math.atan2(x, z),
    d = Math.hypot(x, z);
  const abre = suave(-2.3, -1.95, fi) * (1 - suave(1.85, 2.15, fi));
  if (!abre) return 0;
  const radio = 60 + 5 * Math.sin(2 * fi + 0.6) + 2.5 * Math.sin(5 * fi),
    // Guajara, el punto más alto de la pared, al sureste del Parador.
    alto = 15 + 7 * Math.exp(-((fi - 0.65) ** 2) / 0.08) + 2 * Math.sin(7 * fi + 1);
  return abre * alto * suave(radio - 5, radio + 2, d) + Math.max(0, d - radio - 2) * 0.15 * abre;
}
/** Llano de Ucanca: al suroeste de los roques, unos metros por debajo de La Ruleta. */
const llano = (x: number, z: number) => suave(-7, -17, x) * suave(-6, 3, z);
/** Coladas negras: al norte, al pie de los volcanes, y al oeste de los roques. */
const colada = (x: number, z: number) =>
  Math.max(
    suave(-34, -42, z) * (1 - suave(32, 40, x)),
    suave(-20, -26, x) * (1 - suave(-48, -56, x)) * suave(-2, -10, z) * suave(-48, -40, z),
  );

function suelo(x: number, z: number) {
  const roca = Math.exp(-(aSegmento(x, z, ...ROQUES) ** 2) / 10) * (z < -4 ? 1.3 : 0);
  const rugoso = colada(x, z) * (0.55 * Math.sin(x * 0.9 + z * 0.4) * Math.sin(z * 0.8 - x * 0.3) + 0.4);
  const base = -3.2 * llano(x, z) + roca + rugoso + 0.25 * Math.sin(x * 0.23 + z * 0.17);
  // Fuera de su falda, los volcanes no levantan el llano.
  const t = teide(x, z),
    v = viejo(x, z);
  return Math.max(base, t > 0 ? t : base, v > 0 ? v : base) + pared(x, z);
}

/**
 * Las Cañadas del Teide (Tenerife), trazado sobre la ortofoto PNOA y OpenStreetMap, con −z hacia el
 * nornoroeste para que la cámara mire de entrada al Teide por encima de los Roques de García, como en
 * la foto clásica desde La Ruleta; +x apunta al estenordeste. Una unidad son unos 16 m en planta; los
 * roques y los edificios van a escala de maqueta, unas cuatro veces más altos. Desde La Ruleta, el
 * sendero de los Roques sube por el este junto al Roque Cinchado, rodea por el norte al pie de las
 * coladas y baja por el oeste junto a La Catedral al Llano de Ucanca, de donde unos escalones vuelven
 * a la rotonda. Al este, la TF-21 pasa entre el aparcamiento y el Parador con su ermita, y sube al norte
 * hasta la base del teleférico. Las zonas pisables están en `PUEBLOS.canadas.plano.suelos`.
 */
export function trazarCanadas(t: Taller): Sitio {
  const { pieza, superficie, azar, ventanas, madera } = t;
  const { caja, esfera, poste, piramide } = t.formas;
  const { adoquin } = t.materiales;
  const suelos = PUEBLOS[LUGAR].plano.suelos!;
  const paseo = (x: number, z: number) => alturaPaseo(x, z, LUGAR);
  const cono = new T.ConeGeometry(1, 1, 7),
    disco = new T.CylinderGeometry(1, 1, 1, 30);

  // --- Relieve: llano de piedra pómez, coladas negras, la pared rojiza y los dos volcanes ---
  // Sin textura: las facetas lisas leen mejor la luz limpia de la cumbre.
  const tierra = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 });
  const color = new T.Color();
  const altura = terreno(t, LUGAR, [-80, -80, 80, 80], suelo, tierra, 1.5, (x, y, z) => {
    const mancha = Math.sin(x * 0.37 + z * 0.21) + Math.sin(x * 0.11 - z * 0.33);
    const rt = Math.hypot(x - TEIDE[0], z - TEIDE[1]),
      rv = Math.hypot(x - VIEJO[0], z - VIEJO[1]);
    // El Pilón, de pómez clara; la Rambleta, parda; las laderas, gris oscuro con regueros.
    if (rt < 3.7) return color.set(rt < 1 ? '#a8957a' : mancha > 0 ? '#ddd0b4' : '#cbbb9b');
    if (rt < 7.3 && y > 21) return color.set(mancha > 0 ? '#857a6e' : '#776d63');
    if (y > 4 && rt < 40 && rt < rv + 6) {
      const reguero = Math.sin(Math.atan2(x - TEIDE[0], z - TEIDE[1]) * 15 + rt * 0.08);
      return color.set(reguero > 0.55 ? '#77706a' : reguero < -0.6 ? '#3a393b' : y > 13 ? '#5a595d' : '#4b494c');
    }
    if (rv < 6.5 && y > 13) return color.set('#5a3f35'); // cráter de Pico Viejo
    if (y > 4 && rv < 34) return color.set(mancha > 0.6 ? '#6b5246' : mancha < -0.6 ? '#4b3c37' : '#5c4a42');
    const p = pared(x, z);
    if (p > 1.5) {
      const franja = Math.floor(y / 2.2 + 0.5 * Math.sin(x * 0.2 + z * 0.15));
      return color.set(['#9a6447', '#84553f', '#ab7653', '#73493a', '#93705a'][Math.abs(franja) % 5]);
    }
    if (colada(x, z) > 0.5) return color.set(mancha > 0.8 ? '#4c3e38' : '#3d3330');
    // Los Azulejos: roca alterada de tonos verdes al pie de la pared, al sur.
    if (Math.hypot(x + 3, z - 39) < 6 && p > 0.2) return color.set(mancha > 0 ? '#6f9583' : '#5d8070');
    if (llano(x, z) > 0.6) return color.set(mancha > 0.9 ? '#b09c7c' : '#c2b192');
    return color.set(mancha > 1 ? '#8f7a66' : mancha < -1 ? '#6a5a4e' : '#7c6858');
  });

  // --- Firmes: losas en el mirador, tierra batida en los senderos, asfalto en el aparcamiento ---
  suelos.forEach((s, i) => {
    if (i === 0) return;
    losa(t, s, i === 1 ? '#4b4a4f' : i === 2 ? '#a59684' : i === 6 ? '#b8a27e' : '#9c8166', 0.02);
  });
  const losas = adoquin.clone();
  losas.color.set('#a99b8c');
  superficie(caja, losas, 0, -0.06, 0, 8, 0.12, 6, 2.2);
  // La Ruleta: la rotonda de asfalto y, en medio, su isleta de piedra con un tajinaste.
  pieza(disco, '#4b4a4f', 0, 0.005, -0.5, 3.4, 0.02, 3.4);
  pieza(disco, '#e9e6de', 0, 0.02, -0.5, 1.35, 0.03, 1.35);
  pieza(disco, '#6f5d52', 0, 0.2, -0.5, 1.2, 0.4, 1.2);
  // Bordillo de piedra que separa el mirador del pedregal.
  function pretil(x0: number, z0: number, x1: number, z1: number, y = 0) {
    const largo = Math.hypot(x1 - x0, z1 - z0),
      n = Math.ceil(largo / 0.6);
    for (let k = 0; k < n; k++) {
      const x = x0 + ((x1 - x0) * (k + 0.5)) / n,
        z = z0 + ((z1 - z0) * (k + 0.5)) / n,
        h = 0.32 + azar() * 0.14;
      pieza(caja, azar() > 0.5 ? '#5a4a42' : '#6e5a4f', x, y + h / 2, z, 0.62, h, 0.42, 0, Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2 + (azar() - 0.5) * 0.2);
    }
  }
  pretil(-4.2, -3.2, -4.2, 0.8);
  pretil(-4.2, -3.2, 2.8, -3.2);
  pretil(-24.2, 10.2, -8, 10.2, -3);
  pretil(-24.2, 3.8, -24.2, 10.2, -3);
  // Paneles del parque nacional, de madera oscura.
  for (const [x, z, giro] of [
    [-3.2, -2.6, 0.4],
    [-21, 9.6, 0],
    [15, 0, -0.6],
  ]) {
    const y = paseo(x, z);
    pieza(poste, madera, x - 0.35, y + 0.45, z, 0.1, 0.9, 0.1);
    pieza(poste, madera, x + 0.35, y + 0.45, z, 0.1, 0.9, 0.1);
    pieza(caja, '#4a3527', x, y + 1, z, 1, 0.6, 0.08, -0.2, giro);
    pieza(caja, '#d9ceb0', x, y + 1, z + 0.045, 0.86, 0.48, 0.02, -0.2, giro);
  }
  // Coches en el aparcamiento de los Roques.
  for (const [x, tinte] of [
    [6, '#f1f1ee'],
    [8.5, '#b8322c'],
    [11, '#7d8a96'],
  ] as [number, string][]) {
    pieza(caja, tinte, x, 0.36, -0.6, 1.25, 0.44, 0.62);
    pieza(caja, '#3a4754', x - 0.05, 0.72, -0.6, 0.7, 0.32, 0.56);
    for (const dx of [-0.42, 0.42]) for (const dz of [-0.3, 0.3]) pieza(poste, '#25272b', x + dx, 0.17, -0.6 + dz, 0.34, 0.14, 0.34, Math.PI / 2);
  }

  // --- La TF-21: entra por el sur, pasa entre el aparcamiento y el Parador y sube hacia el teleférico ---
  const carretera: Punto[] = [
    [3, 62],
    [5, 23],
    [11, 8],
    [13.4, 1],
    [17.5, -9],
    [27, -21],
    [36, -31],
    [44, -42],
    [52, -60],
  ];
  const orden = new T.Euler(),
    inclina = new T.Euler(),
    q = new T.Quaternion();
  for (let i = 1; i < carretera.length; i++) {
    const [x0, z0] = carretera[i - 1],
      [x1, z1] = carretera[i];
    const largo = Math.hypot(x1 - x0, z1 - z0),
      n = Math.ceil(largo / 1.1),
      rumbo = Math.atan2(x1 - x0, z1 - z0);
    for (let k = 0; k < n; k++) {
      const x = x0 + ((x1 - x0) * (k + 0.5)) / n,
        z = z0 + ((z1 - z0) * (k + 0.5)) / n,
        paso = largo / n,
        y = altura(x, z),
        // Cada tramo se inclina con la cuesta, para que la carretera no suba a escalones.
        cabeceo = Math.atan2(altura(x - ((x1 - x0) / largo) * paso * 0.5, z - ((z1 - z0) / largo) * paso * 0.5) - altura(x + ((x1 - x0) / largo) * paso * 0.5, z + ((z1 - z0) / largo) * paso * 0.5), paso);
      inclina.setFromQuaternion(q.setFromEuler(orden.set(cabeceo, rumbo, 0, 'YXZ')), 'XYZ');
      pieza(caja, '#47464b', x, y + 0.03, z, 2.3, 0.1, paso + 0.15, inclina.x, inclina.y, inclina.z);
      if (k % 2 === 0) pieza(caja, '#ecebe4', x, y + 0.09, z, 0.1, 0.02, 0.55, inclina.x, inclina.y, inclina.z);
    }
  }
  const junto = (x: number, z: number, margen: number) =>
    carretera.some((p, i) => i > 0 && aSegmento(x, z, carretera[i - 1], p) < margen);

  // --- Los Roques de García: columnas de lava y de toba con franjas, gastadas por la erosión ---
  const tonosRoque = ['#7d5040', '#87594a', '#734a3c', '#96705a', '#80553f'];
  /** Columna de prismas apilados: un radio por tramo, de abajo arriba. */
  function columna(x: number, z: number, alto: number, radios: number[], tonos: string[], inclina = 0, giro = azar() * 3) {
    const y0 = altura(x, z) - 0.4,
      h = alto / radios.length;
    radios.forEach((r, k) => {
      const sube = h * (k + 0.5),
        dx = Math.sin(giro) * inclina * sube,
        dz = Math.cos(giro) * inclina * sube;
      const encima = radios[k + 1] ?? r * 0.8,
        tramo = new T.CylinderGeometry(encima / r, 1, 1, 7);
      pieza(tramo, tonos[k % tonos.length], x + dx, y0 + sube, z + dz, r * (0.94 + azar() * 0.12), h * 1.02, r * (0.8 + azar() * 0.12), (azar() - 0.5) * 0.06, giro + (azar() - 0.5) * 0.25, (azar() - 0.5) * 0.06);
      tramo.dispose();
    });
  }
  // Roque Cinchado: el cuello estrecho de toba blanda bajo la cabeza ancha de lava, con su franja clara.
  columna(0.8, -12.5, 7.2, [1.15, 0.72, 0.5, 0.48, 0.58, 0.82, 1.1, 1.36, 1.52, 1.6, 1.56, 1.42], ['#6a3f33', '#74463a', '#7c4b3c', '#86543f', '#7a4838', '#8f5e47', '#9b6c50', '#b08a68', '#c19d78', '#8a5a45', '#7a4a3b', '#6d4135'], 0.03, 0.4);
  pieza(esfera, '#5e3c31', 0.8, altura(0.8, -12.5) + 0.2, -12.5, 2, 0.8, 1.7); // derrubios al pie
  /** Crestón de roca: bloques altos de paredes verticales, apretados y algo girados entre sí. */
  function creston(x: number, z: number, alto: number, ancho: number, tonos: string[], bloques = 5) {
    const y0 = altura(x, z) - 0.5,
      giro = azar() * 3;
    for (let k = 0; k < bloques; k++) {
      const a = giro + k * 2.4,
        lejos = k ? ancho * (0.25 + azar() * 0.25) : 0,
        h = alto * (k ? 0.5 + azar() * 0.4 : 1),
        w = ancho * (0.45 + azar() * 0.3),
        bx = x + Math.sin(a) * lejos,
        bz = z + Math.cos(a) * lejos,
        ry = giro + (azar() - 0.5) * 0.9,
        rx = (azar() - 0.5) * 0.1,
        rz = (azar() - 0.5) * 0.1;
      // Base de paredes rectas y, encima, la aguja facetada que deja la erosión.
      pieza(caja, tonos[k % tonos.length], bx, y0 + h * 0.3, bz, w, h * 0.6, w * (0.7 + azar() * 0.3), rx, ry, rz);
      pieza(esfera, tonos[(k + 1) % tonos.length], bx, y0 + h * 0.62, bz, w * 0.62, h * 0.42, w * 0.5, rx, ry + 0.4, rz);
    }
  }
  // La Catedral: el mayor de los roques, un bloque de paredes lisas rematado en agujas.
  const tonosCatedral = ['#b39074', '#a6836a', '#bf9d80', '#9c7a62'];
  creston(-18, -14, 12.5, 5.6, tonosCatedral, 7);
  for (const [dx, dz, h] of [
    [1.6, 1.2, 14],
    [-1.4, -1.6, 13],
    [-0.4, 2.2, 11],
  ])
    columna(-18 + dx, -14 + dz, h, [1.5, 1.4, 1.3, 1.1, 0.8], tonosCatedral, 0, azar() * 3);
  // Torrotito, junto a la rotonda, y el resto de la hilera hacia el norte.
  creston(0.6, -5.4, 2.6, 1.6, tonosRoque, 3);
  for (const [x, z, alto, ancho] of [
    [-1.4, -24, 6.5, 2.6], // Félix Méndez
    [-6.5, -9, 4.5, 2],
    [-8, -19, 5.5, 2.2],
    [-3, -17, 3.4, 1.5],
    [1.6, -19, 3, 1.4],
    [-4.5, -37, 6, 2.6],
  ])
    creston(x, z, alto, ancho * 1.5, tonosRoque);
  // Pedregal de bloques caídos al pie de la hilera.
  for (let i = 0; i < 90; i++) {
    const k = azar(),
      x = ROQUES[0][0] + (ROQUES[1][0] - ROQUES[0][0]) * k + (azar() - 0.5) * 9,
      z = ROQUES[0][1] + (ROQUES[1][1] - ROQUES[0][1]) * k + (azar() - 0.5) * 6;
    if (suelos.some(({ r }) => x > r[0] - 0.6 && x < r[2] + 0.6 && z > r[1] - 0.6 && z < r[3] + 0.6)) continue;
    const r = 0.3 + azar() * 0.7;
    pieza(esfera, tonosRoque[i % 5], x, altura(x, z) + r * 0.2, z, r, r * 0.7, r * 0.9, 0, azar() * 3);
  }

  // --- Parador de Las Cañadas: muros color crema, tejados pardos a cuatro aguas y terraza acristalada ---
  const crema = '#d8c29f',
    tejado = '#7e4f36';
  function bloque(x: number, z: number, w: number, h: number, d: number) {
    pieza(caja, crema, x, h / 2, z, w, h, d);
    pieza(caja, '#c5ad8a', x, 0.15, z, w + 0.04, 0.3, d + 0.04);
    pieza(piramide, tejado, x, h + 0.45, z, w * 0.74, 0.9, d * 0.74, 0, Math.PI / 4);
    // Ventanas de la fachada sur, por plantas.
    for (let y = 1.3; y < h - 0.3; y += 1.1)
      for (let k = x - w / 2 + 0.6; k < x + w / 2 - 0.3; k += 0.9) {
        pieza(caja, '#4e4a46', k, y, z + d / 2 + 0.01, 0.34, 0.42, 0.03);
        ventanas.push([k, y, z + d / 2 + 0.02, 0.32, 0.4, 0.02]);
      }
  }
  bloque(25, 1.3, 8.4, 2.9, 3.2);
  bloque(20.9, 1.1, 2.4, 3.9, 3.6); // la torre de tres plantas del oeste
  // Balcón corrido de madera en la torre y terraza acristalada en la planta baja.
  pieza(caja, madera, 20.9, 2.7, 2.95, 2.5, 0.1, 0.5);
  for (let k = 19.8; k < 22.1; k += 0.3) pieza(caja, '#5d4330', k, 3.02, 3.15, 0.05, 0.55, 0.05);
  pieza(caja, '#6f5a49', 25.2, 0.6, 3.2, 6.6, 1.2, 0.08);
  pieza(caja, '#7f97a8', 25.2, 0.65, 3.26, 6.4, 0.9, 0.04);
  ventanas.push([25.2, 0.65, 3.28, 6.4, 0.9, 0.02]);
  pieza(caja, tejado, 25.2, 1.28, 3.5, 6.8, 0.08, 0.9, 0.18);
  // Centro de visitantes de Cañada Blanca: volumen anguloso color óxido con la cubierta en pendiente.
  pieza(caja, '#9b5a3a', 31.8, 1.2, 1.6, 3.6, 2.4, 3);
  pieza(caja, '#8a4b30', 31.8, 2.75, 1.6, 3.8, 0.12, 3.6, 0.32);
  pieza(caja, '#3d3a38', 33.9, 1.1, 1.6, 0.6, 2.2, 2.6);
  // Abetos plantados junto al Parador.
  for (const [x, z, h] of [
    [18.6, -0.5, 5.4],
    [30.4, 4.6, 4.2],
  ]) {
    pieza(poste, '#5a4232', x, h * 0.2, z, 0.25, h * 0.4, 0.25);
    for (let k = 0; k < 4; k++) pieza(cono, k % 2 ? '#2f4a33' : '#355438', x, h * (0.35 + k * 0.17), z, 1.3 - k * 0.25, h * 0.32, 1.3 - k * 0.25);
  }

  // --- Ermita de las Nieves: nave blanca, cubierta gris a dos aguas, pórtico de arco y espadaña ---
  const ex = 16.5,
    ez = 7.5;
  pieza(caja, '#f2f0ea', ex, 1, ez, 2, 2, 3.2);
  pieza(caja, '#d6d2c8', ex, 0.12, ez, 2.06, 0.24, 3.26);
  for (const s of [-1, 1]) pieza(caja, '#5e5b59', ex + s * 0.56, 2.32, ez, 1.28, 0.1, 3.5, 0, 0, s * -0.52);
  // Pórtico de arco a los pies, mirando al sur.
  pieza(caja, '#f2f0ea', ex, 0.8, ez + 1.85, 1.3, 1.6, 0.5);
  pieza(caja, '#5e5b59', ex, 1.66, ez + 1.85, 1.5, 0.1, 0.62);
  pieza(caja, '#4a3a30', ex, 0.55, ez + 2.11, 0.6, 1.05, 0.03);
  pieza(disco, '#4a3a30', ex, 1.07, ez + 2.11, 0.3, 0.03, 0.3, Math.PI / 2);
  // Espadaña sobre la fachada, con su campana.
  pieza(caja, '#f2f0ea', ex, 2.85, ez + 1.5, 0.8, 1, 0.22);
  pieza(caja, '#3b3532', ex, 2.8, ez + 1.5, 0.34, 0.46, 0.24);
  pieza(esfera, '#8a6a3a', ex, 2.75, ez + 1.5, 0.13, 0.15, 0.13);
  pieza(caja, '#5e5b59', ex, 3.38, ez + 1.5, 0.9, 0.06, 0.3);
  pieza(caja, '#d9d4c8', ex, 3.62, ez + 1.5, 0.05, 0.4, 0.05);
  pieza(caja, '#d9d4c8', ex, 3.7, ez + 1.5, 0.22, 0.05, 0.05);
  // Ventanas de arco en los costados.
  for (const s of [-1, 1])
    for (const dz of [-0.8, 0.6]) {
      pieza(caja, '#5b6670', ex + s * 1.01, 1.1, ez + dz, 0.03, 0.5, 0.3);
      ventanas.push([ex + s * 1.02, 1.1, ez + dz, 0.02, 0.5, 0.3]);
    }

  // --- El teleférico: estación base junto a la TF-21 y cable hasta La Rambleta ---
  const bx = 39.5,
    bz = -34,
    by = altura(bx, bz);
  pieza(caja, '#6a625c', bx, by + 1.1, bz, 3.4, 2.2, 2.4);
  pieza(caja, '#8e8a84', bx, by + 2.3, bz, 3.7, 0.2, 2.7);
  pieza(caja, '#c9c5bb', bx - 1, by + 1.6, bz - 0.9, 1.2, 1.6, 0.9);
  const arriba = new T.Vector3(0, 1, 0),
    giro = new T.Euler();
  function barra(a: T.Vector3, b: T.Vector3, grosor: number, tono: string) {
    const d = b.clone().sub(a),
      largo = d.length();
    giro.setFromQuaternion(q.setFromUnitVectors(arriba, d.normalize()));
    pieza(caja, tono, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, grosor, largo, grosor, giro.x, giro.y, giro.z);
  }
  const cima = new T.Vector3(28.6, teide(28.6, -57.4) + 0.9, -57.4);
  pieza(caja, '#8b8680', cima.x, cima.y - 0.3, cima.z, 1.6, 1.2, 1.2);
  const torres = [0.3, 0.62].map((k) => {
    const x = bx + (cima.x - bx) * k,
      z = bz + (cima.z - bz) * k,
      y = altura(x, z);
    barra(new T.Vector3(x, y, z), new T.Vector3(x, y + 3.4, z), 0.22, '#a3a6a8');
    return new T.Vector3(x, y + 3.4, z);
  });
  const tramos = [new T.Vector3(bx + 1, by + 2, bz - 1.2), ...torres, cima];
  for (let i = 1; i < tramos.length; i++)
    for (const s of [-0.18, 0.18]) barra(tramos[i - 1].clone().setX(tramos[i - 1].x + s), tramos[i].clone().setX(tramos[i].x + s), 0.05, '#3b3d40');

  // --- Matorral de cumbre: retamas redondas y, en primavera, las espigas rojas del tajinaste ---
  function tajinaste(x: number, z: number, alto: number) {
    const y = altura(x, z);
    // Roseta de hojas plateadas y la espiga, roja de flores, que se afina hacia arriba.
    for (let k = 0; k < 5; k++) pieza(esfera, '#9aa69a', x + Math.sin(k * 1.3) * 0.25, y + 0.15, z + Math.cos(k * 1.3) * 0.25, 0.4, 0.18, 0.4, 0, k);
    pieza(poste, '#8d9a7e', x, y + alto * 0.12, z, 0.2, alto * 0.24, 0.2);
    pieza(cono, '#a92a35', x, y + alto * 0.6, z, 0.24, alto * 0.8, 0.24);
    pieza(cono, '#cf4b57', x + 0.03, y + alto * 0.68, z + 0.03, 0.16, alto * 0.72, 0.16);
  }
  const libre = (x: number, z: number, margen: number) =>
    !suelos.some(({ r }) => x > r[0] - margen && x < r[2] + margen && z > r[1] - margen && z < r[3] + margen) &&
    !junto(x, z, 1.8) &&
    aSegmento(x, z, ...ROQUES) > 3.5 &&
    Math.hypot(x + 18, z + 14) > 5 &&
    !(x > 17 && x < 36 && z > -3 && z < 5) &&
    !(Math.abs(x - bx) < 3 && Math.abs(z - bz) < 3);
  // Tajinastes: el corro junto al sendero y otros sueltos cerca del Parador y de la ermita.
  for (const [x, z, h] of [
    [7, -18, 2.6],
    [7.8, -20.5, 3],
    [6.8, -22.4, 2.3],
    [8.6, -17, 2.1],
    [9, -22, 2.7],
    [7.4, -14.5, 1.9],
    [13, 10.5, 2.4],
    [12.6, 13, 2],
    [-2.6, 4.6, 2.2],
    [2.4, 5.2, 1.8],
    [-6.6, -2, 2.4],
    [8, 5, 2.1],
  ])
    tajinaste(x, z, h);
  for (let i = 0, puestos = 0; i < 4000 && puestos < 620; i++) {
    const x = -70 + azar() * 130,
      z = -46 + azar() * 112;
    if (!libre(x, z, 0.7) || pared(x, z) > 1 || teide(x, z) > 4 || viejo(x, z) > 4) continue;
    const y = altura(x, z);
    puestos++;
    const enLava = colada(x, z) > 0.5,
      enLlano = llano(x, z) > 0.7;
    if (enLava && i % 3) {
      const r = 0.3 + azar() * 0.5;
      pieza(esfera, i % 2 ? '#33292a' : '#43363a', x, y + 0.1, z, r, r * 0.8, r * 0.9, azar(), azar() * 3);
    } else if (enLlano && i % 4) {
      continue;
    } else if (i % 37 === 0 && !enLava) {
      tajinaste(x, z, 1.6 + azar() * 1.2);
    } else {
      // Retama del Teide: mata redonda, de tono pajizo y verde oliva.
      const r = 0.45 + azar() * 0.55;
      pieza(esfera, ['#bdae6e', '#a89c63', '#8f8a5c', '#c9b97f'][i % 4], x, y + r * 0.25, z, r, r * 0.6, r * 0.95, 0, azar() * 3);
    }
  }

  for (const g of [cono, disco]) g.dispose();
  // En la caldera no hay barcos: los de la maqueta quedan lejos de la vista.
  return {
    amarres: [
      [0, 0, -400],
      [1, 0, -400],
      [2, 0, -400],
    ],
    enSeco: [],
  };
}
