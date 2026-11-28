import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Sitio, Taller } from '../maqueta';

type Rect = [number, number, number, number];
/** Hacia dónde mira una fachada; el norte es −z. */
type Lado = 'n' | 's' | 'e' | 'o';
/** Giro de una fachada: 0 mira al sur (+z), π al norte, π/2 al este y −π/2 al oeste. */
const GIRO: Record<Lado, number> = { s: 0, n: Math.PI, e: Math.PI / 2, o: -Math.PI / 2 };

/**
 * Teror (Gran Canaria): la plaza del Pino ante la basílica y su Torre Amarilla, la calle Real de la
 * Plaza al este con sus casas de balcones y, comprimidos en los bordes para que se lleguen andando,
 * la Fuente Agria y la planta embotelladora abajo en el barranco (oeste), la Finca de Osorio con su
 * casona, el jardín y la laurisilva arriba (norte) y la fábrica de Donuts en la carretera de El Hoyo
 * (este). La cámara mira al norte, a la fachada de la basílica. Las zonas pisables están en
 * `PUEBLOS.teror.plano.suelos`: si se mueve una calle, hay que moverla también allí.
 */
export function trazarTeror(t: Taller): Sitio {
  const { pieza, superficie, azar, ventanas, farol } = t;
  const { caja, esfera, poste, piramide } = t.formas;
  const { cal, adoquin, teja } = t.materiales;
  const tintes = new Map<string, T.MeshStandardMaterial>();
  const tenido = (base: T.MeshStandardMaterial, color: string) => {
    const clave = base.uuid + color;
    if (!tintes.has(clave)) {
      const m = base.clone();
      m.color.set(color);
      tintes.set(clave, m);
    }
    return tintes.get(clave)!;
  };
  const elige = <C>(lista: C[]) => lista[Math.floor(azar() * lista.length)];

  const arco = new T.CylinderGeometry(0.5, 0.5, 1, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2);
  const octogono = new T.CylinderGeometry(0.5, 0.5, 1, 8);
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const aguja = new T.ConeGeometry(0.5, 1, 8);
  const cupula = new T.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  const rosca = new T.TorusGeometry(0.5, 0.2, 6, 16);

  const azul = '#6c7880', // cantería azul de las portadas y pilastras
    amarilla = '#d2a24a', // sillería amarilla de la torre
    juntaAmarilla = '#a57a33',
    blanco = '#f3eee2',
    madera = '#4b2f1f',
    verdeMadera = '#3f5a3a',
    hierro = '#2b2d2c',
    oscuro = '#2a2725';
  const paleta = ['#f3eee3', '#e2b45a', '#d98c5f', '#efe0b8', '#b9c99a', '#e9c98a', '#c56b4a', '#f6f1e4', '#a9c2b6', '#e7d3a0'];
  const carpinterias = [madera, verdeMadera, '#5b3b27', '#6b3326'];

  // --- Muros y tejados: una malla por color de cal y otra para toda la teja ---
  const muros = new Map<string, T.BufferGeometry[]>();
  const tejados: T.BufferGeometry[] = [];
  const lista = (color: string) => {
    if (!muros.has(color)) muros.set(color, []);
    return muros.get(color)!;
  };
  const muro = (color: string, x: number, y: number, z: number, w: number, h: number, d: number) =>
    lista(color).push(new T.BoxGeometry(w, h, d).translate(x, y, z));
  const triangulos = (puntos: number[][]) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(puntos.flat(), 3));
    g.computeVertexNormals();
    return g;
  };
  /** Tejado a cuatro aguas o, con `hastial`, a dos con los testeros del color del muro. */
  function tejado(x: number, y: number, z: number, w: number, d: number, alto: number, hastial?: string) {
    const largo = w >= d,
      L = Math.max(w, d) / 2,
      S = Math.min(w, d) / 2,
      r = hastial ? L : L - S;
    const p = (l: number, h: number, s: number) => (largo ? [x + l, y + h, z + s] : [x + s, y + h, z + l]);
    const faldon = [
      ...[p(-L, 0, S), p(L, 0, S), p(r, alto, 0), p(-L, 0, S), p(r, alto, 0), p(-r, alto, 0)],
      ...[p(L, 0, -S), p(-L, 0, -S), p(-r, alto, 0), p(L, 0, -S), p(-r, alto, 0), p(r, alto, 0)],
    ];
    const testeros = [p(L, 0, S), p(L, 0, -S), p(r, alto, 0), p(-L, 0, -S), p(-L, 0, S), p(-r, alto, 0)];
    if (hastial) {
      tejados.push(triangulos(faldon));
      lista(hastial).push(triangulos(testeros));
    } else tejados.push(triangulos([...faldon, ...testeros]));
  }
  function cocer(geos: T.BufferGeometry[], material: T.MeshStandardMaterial, escala: number) {
    const planas = geos.map((g) => {
      const n = g.index ? g.toNonIndexed() : g;
      if (n !== g) g.dispose();
      n.deleteAttribute('uv');
      return n;
    });
    const geo = mergeGeometries(planas);
    superficie(geo, material, 0, 0, 0, 1, 1, 1, escala);
    for (const g of [...planas, geo]) g.dispose();
  }

  /** Plano de una fachada: `u` corre a lo largo de ella, `v` sale a la calle, `y` sube desde `y0`. */
  const euler = new T.Euler(),
    local = new T.Euler(),
    cuaternion = new T.Quaternion();
  function frente(cx: number, cz: number, giro: number, y0 = 0) {
    const c = Math.cos(giro),
      s = Math.sin(giro),
      deLado = Math.abs(s) > 0.5;
    const en = (u: number, v: number) => [cx + u * c + v * s, cz - u * s + v * c];
    return {
      en,
      d(forma: T.BufferGeometry, color: string, u: number, y: number, v: number, w: number, h: number, f: number, rx = 0, rz = 0) {
        const [x, z] = en(u, v);
        euler.setFromQuaternion(cuaternion.setFromEuler(local.set(rx, giro, rz, 'YXZ')), 'XYZ');
        pieza(forma, color, x, y0 + y, z, w, h, f, euler.x, euler.y, euler.z);
      },
      /** Cristal que se enciende de noche. */
      luz(u: number, y: number, v: number, w: number, h: number, f = 0.05) {
        const [x, z] = en(u, v);
        ventanas.push(deLado ? [x, y0 + y, z, f, h, w] : [x, y0 + y, z, w, h, f]);
      },
    };
  }
  type Frente = ReturnType<typeof frente>;
  function fachada([x0, z0, x1, z1]: Rect, lado: Lado, y0 = 0) {
    const g = GIRO[lado],
      fondo = lado === 'e' || lado === 'o' ? x1 - x0 : z1 - z0;
    return frente((x0 + x1) / 2 + (Math.sin(g) * fondo) / 2, (z0 + z1) / 2 + (Math.cos(g) * fondo) / 2, g, y0);
  }

  // --- Piezas de la casa terorense ---
  function puerta(p: Frente, u: number, alto: number, carp: string) {
    p.d(caja, azul, u, alto / 2, 0.02, 1.15, alto + 0.1, 0.07);
    p.d(caja, carp, u, alto / 2 - 0.02, 0.06, 0.8, alto - 0.12, 0.04);
    p.d(caja, oscuro, u, alto * 0.48, 0.085, 0.02, alto * 0.8, 0.01);
  }
  function ventana(p: Frente, u: number, y: number, carp: string) {
    p.d(caja, azul, u, y, 0.02, 0.8, 1.1, 0.06);
    p.luz(u, y + 0.04, 0.055, 0.54, 0.86);
    p.d(caja, carp, u, y - 0.18, 0.075, 0.58, 0.46, 0.03);
    p.d(caja, azul, u, y - 0.6, 0.07, 0.9, 0.08, 0.16);
  }
  function puertaBalcon(p: Frente, u: number, y: number, carp: string) {
    p.d(caja, '#efe8d8', u, y + 0.78, 0.02, 0.82, 1.6, 0.06);
    p.luz(u, y + 0.82, 0.055, 0.58, 1.34);
    p.d(caja, carp, u, y + 0.82, 0.075, 0.04, 1.34, 0.03);
  }
  /**
   * Balcón de Teror: largo, de madera tallada, con balaustres torneados, pies derechos y un
   * tejaroz de teja sobre zapatas. `cerrado` le pone celosías en lugar del antepecho abierto.
   */
  function balcon(p: Frente, u: number, y: number, ancho: number, carp: string, cerrado = false) {
    const v = 0.62;
    for (let i = 0; i <= Math.round(ancho / 0.7); i++)
      p.d(caja, carp, u - ancho / 2 + (i * ancho) / Math.round(ancho / 0.7), y - 0.14, v / 2, 0.09, 0.16, v - 0.04);
    p.d(caja, carp, u, y, v / 2 + 0.03, ancho + 0.12, 0.1, v + 0.06);
    if (cerrado) {
      p.d(caja, carp, u, y + 0.34, v, ancho, 0.6, 0.05);
      p.luz(u, y + 1.05, v - 0.02, ancho - 0.12, 0.7, 0.03);
      const n = Math.round(ancho / 0.3);
      for (let i = 1; i < n; i++) p.d(caja, carp, u - ancho / 2 + (i * ancho) / n, y + 1.05, v + 0.02, 0.035, 0.76, 0.03);
      for (const s of [-1, 1]) p.d(caja, carp, u + (s * ancho) / 2, y + 0.8, v / 2, 0.06, 1.5, v);
    } else {
      const n = Math.max(6, Math.round(ancho / 0.15));
      for (let i = 0; i <= n; i++) {
        const bu = u - ancho / 2 + (i * ancho) / n;
        p.d(poste, carp, bu, y + 0.33, v, 0.05, 0.52, 0.05);
        p.d(esfera, carp, bu, y + 0.33, v, 0.05, 0.08, 0.05);
      }
      p.d(caja, carp, u, y + 0.64, v, ancho + 0.08, 0.07, 0.09);
      for (const s of [-1, 1]) p.d(caja, carp, u + (s * ancho) / 2, y + 0.64, v / 2, 0.07, 0.07, v);
      // Pies derechos que sostienen el tejaroz.
      for (const s of [-1, 0, 1]) if (s || ancho > 3) p.d(caja, carp, u + (s * (ancho - 0.1)) / 2, y + 0.95, v - 0.02, 0.08, 1.8, 0.08);
    }
    p.d(caja, carp, u, y + 1.86, v / 2 + 0.02, ancho + 0.1, 0.08, v + 0.08);
    p.d(caja, '#a65b3e', u, y + 1.98, v / 2 + 0.1, ancho + 0.3, 0.07, v + 0.34, 0.3);
  }
  function farolPared(p: Frente, u: number, y: number) {
    p.d(caja, hierro, u, y + 0.22, 0.13, 0.04, 0.04, 0.26);
    p.d(caja, hierro, u, y + 0.08, 0.27, 0.2, 0.04, 0.2);
    p.luz(u, y - 0.08, 0.27, 0.15, 0.24, 0.15);
    p.d(piramide, hierro, u, y + 0.17, 0.27, 0.17, 0.14, 0.17, 0, Math.PI / 4);
  }

  /**
   * Casa canaria de Teror: cal de color, zócalo y portada de cantería azul, tejado de teja a cuatro
   * aguas y, en las de dos plantas, el balcón de madera. Las de fondo solo llevan sus huecos.
   */
  function casa(r: Rect, alto: number, lado: Lado, color: string, detalle: boolean, y0 = 0, pie = y0) {
    const [x0, z0, x1, z1] = r,
      cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2,
      w = x1 - x0,
      d = z1 - z0;
    const ancho = lado === 'e' || lado === 'o' ? d : w;
    // Desde `pie` (el fondo del barranco o la calle de abajo) hasta el alero.
    muro(color, cx, (pie + y0 + alto) / 2, cz, w, y0 + alto - pie, d);
    tejado(cx, y0 + alto, cz, w + 0.4, d + 0.4, Math.min(w, d) * 0.3);
    const p = fachada(r, lado, y0);
    const dos = alto > 3.6,
      ancha = ancho >= 3.4;
    const huecos = ancha ? [-ancho * 0.28, ancho * 0.28] : [ancho * 0.2];
    if (!detalle) {
      for (const y of dos ? [1.25, alto - 1.2] : [1.25])
        for (const u of huecos) {
          p.d(caja, '#efe8da', u, y, 0.02, 0.62, 0.86, 0.04);
          if (azar() > 0.55) p.luz(u, y, 0.04, 0.44, 0.68);
          else p.d(caja, '#3d3a36', u, y, 0.04, 0.44, 0.68, 0.03);
        }
      return;
    }
    const carp = elige(carpinterias);
    pieza(caja, azul, cx, y0 + 0.2, cz, w + 0.04, 0.4, d + 0.04);
    pieza(caja, '#efe8d8', cx, y0 + alto - 0.07, cz, w + 0.08, 0.14, d + 0.08);
    for (const s of [-1, 1])
      for (let k = 0, y = 0.4; y < alto - 0.35; k++, y += 0.36) {
        const a = k % 2 ? 0.2 : 0.34;
        p.d(caja, azul, s * (ancho / 2 - a / 2 + 0.01), y + 0.17, 0.02, a, 0.33, 0.06);
      }
    const pu = ancha ? 0 : -ancho * 0.2;
    puerta(p, pu, Math.min(2.2, alto * 0.55), carp);
    for (const u of huecos) if (Math.abs(u - pu) > 0.7) ventana(p, u, 1.3, carp);
    if (dos) {
      const y = alto - 1.95;
      if (ancha && azar() < 0.8) {
        balcon(p, 0, y, ancho * 0.8, carp, azar() < 0.25);
        for (const u of huecos) puertaBalcon(p, u, y, carp);
      } else for (const u of [pu, ...huecos]) ventana(p, u, alto - 1.1, carp);
    }
    if (azar() > 0.5) farolPared(p, pu + 0.75, Math.min(2.7, alto - 0.8));
  }
  /** Hilera de casas a lo largo de un lado: corta el tramo en solares de 3 a 5 de ancho. */
  function hilera(a0: number, a1: number, solar: (a: number, b: number) => void) {
    for (let a = a0; a1 - a > 1.6; ) {
      let w = 3.2 + azar() * 1.8;
      if (a1 - a - w < 2.6) w = a1 - a;
      solar(a, a + w);
      a += w;
    }
  }

  // --- Árboles ---
  /** Laurel o til de la laurisilva: tronco oscuro y copa densa en varias bolas. */
  function laurel(x: number, z: number, y: number, h: number, r: number) {
    pieza(poste, '#4e4030', x, y + h / 2, z, 0.3, h, 0.3);
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4 + x,
        dd = i ? r * 0.55 : 0;
      pieza(esfera, ['#2f5230', '#3a6136', '#466e3c', '#2a4a2c'][i % 4], x + Math.cos(a) * dd, y + h + (i % 3) * 0.35, z + Math.sin(a) * dd, r * 0.7, r * 0.55, r * 0.7);
    }
  }
  /** Árbol grande de la plaza, de copa ancha y oscura. */
  function frondoso(x: number, z: number) {
    pieza(poste, '#6e5c4a', x, 1.5, z, 0.55, 3.0, 0.55);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.3,
        dd = i ? 1.6 : 0;
      pieza(esfera, ['#2f5a34', '#3b6a3c', '#46773f'][i % 3], x + Math.cos(a) * dd, 4.0 + (i % 3) * 0.5, z + Math.sin(a) * dd, 1.8, 1.2, 1.8);
    }
  }
  function banco(x: number, z: number, giro: number, y0 = 0) {
    const p = frente(x, z, giro, y0);
    p.d(caja, '#7a5a3f', 0, 0.48, 0, 1.5, 0.07, 0.42);
    p.d(caja, '#7a5a3f', 0, 0.75, -0.2, 1.5, 0.32, 0.06);
    for (const u of [-0.62, 0.62]) p.d(caja, hierro, u, 0.4, 0, 0.07, 0.56, 0.44);
  }

  // --- El terreno: el pueblo a cota 0, la bajada y el barranco al oeste, la finca arriba al norte ---
  superficie(caja, tenido(adoquin, '#9a9083'), 29, -0.05, 5, 82, 0.1, 70, 1.5); // el casco
  const rampaX = (x0: number, x1: number, z0: number, z1: number, y: number, y2: number, color: string, alto = 0.1) => {
    const L = x1 - x0;
    pieza(caja, color, (x0 + x1) / 2, (y + y2) / 2 - alto / 2, (z0 + z1) / 2, Math.hypot(L, y2 - y), alto, z1 - z0, 0, 0, Math.atan2(y2 - y, L));
  };
  rampaX(-32, -12, -30, 40, -3, 0, '#6f7f4a', 0.2); // ladera del barranco
  rampaX(-32, -12, 9.5, 13, -3, 0, '#8d8478', 0.24); // la bajada, empedrada
  pieza(caja, '#62763f', -56, -3.1, 5, 48, 0.2, 70); // fondo del barranco
  superficie(caja, tenido(adoquin, '#9d9486'), -39, -2.98, 9.5, 14, 0.06, 13, 1.5); // explanada de la fuente
  pieza(caja, '#4f6b3a', 0, 2.4, -60, 160, 0.2, 60); // suelo del monte, arriba
  // Muro de contención bajo la finca, de mampostería con musgo.
  pieza(caja, '#6d6a5e', 0, -0.3, -30.15, 160, 5.6, 0.3);
  for (let i = 0; i < 60; i++) pieza(esfera, i % 2 ? '#56703f' : '#6b7f48', -78 + i * 2.6 + azar(), -1 + azar() * 3.2, -29.95, 0.5, 0.3, 0.12);
  // Callejón empedrado que sube a Osorio entre muros.
  {
    const L = 30,
      a = Math.atan2(2.5, L);
    pieza(caja, '#8d8478', -10.25, 1.25 - 0.12, -15, 3.5, 0.24, Math.hypot(L, 2.5), a);
    pieza(caja, '#d9cdb4', -8.35, 1.3, -15, 0.3, 2.2, 30, a); // tapia hacia la basílica
  }
  // Pretil de piedra en lo alto del muro, con la entrada de la finca.
  for (const [x0, x1] of [
    [-80, -12.5],
    [-8, 80],
  ])
    pieza(caja, '#7d786a', (x0 + x1) / 2, 2.9, -29.75, x1 - x0, 0.8, 0.4);
  for (const x of [-12.8, -7.7]) {
    pieza(caja, blanco, x, 3.6, -29.75, 0.7, 2.4, 0.7);
    pieza(piramide, '#a65b3e', x, 5.0, -29.75, 0.6, 0.5, 0.6, 0, Math.PI / 4);
  }

  // --- Plaza de Nuestra Señora del Pino: losas, árboles grandes, bancos y farolas ---
  superficie(caja, tenido(cal, '#bdb2a0'), 0, 0, 7, 24, 0.04, 14, 2.4);
  for (const z of [0.2, 13.8]) pieza(caja, '#6f6a63', 0, 0.03, z, 24, 0.02, 0.24);
  for (const x of [-4, 4]) pieza(caja, '#6f6a63', x, 0.03, 7, 0.24, 0.02, 14);
  for (const [x, z] of [
    [-9, 4],
    [9, 4],
    [-9, 10.5],
    [9, 10.5],
  ]) {
    pieza(octogono, '#8a8279', x, 0.2, z, 1.6, 0.4, 1.6);
    frondoso(x, z);
  }
  for (const [x, z, g] of [
    [-6.5, 7.2, Math.PI / 2],
    [6.5, 7.2, -Math.PI / 2],
  ] as [number, number, number][])
    banco(x, z, g);
  for (const [x, z] of [
    [-11.5, 0.6],
    [11.5, 0.6],
    [-11.5, 13.4],
    [11.5, 13.4],
  ])
    farol(x, z);
  // La calle Real, empedrada, con su cinta de losas por el medio.
  superficie(caja, tenido(adoquin, '#8f8579'), 28, 0.0, 11.25, 32, 0.04, 3.5, 1.1);
  pieza(caja, '#b5ab9b', 28, 0.035, 11.25, 32, 0.02, 0.9);

  // --- Basílica de Nuestra Señora del Pino: tres naves a dos aguas, fachada encalada con pilastras
  // de cantería azul, tres portadas, balaustrada con florones y el reloj entre las campanas ---
  const naves = '#f1ece0';
  muro(naves, 0, 4.4, -12, 6, 8.8, 24);
  tejado(0, 8.8, -12, 6.4, 24.2, 1.9, naves);
  for (const s of [-1, 1]) {
    muro(naves, s * 4.75, 3.2, -12, 3.5, 6.4, 24);
    tejado(s * 4.75, 6.4, -12, 3.9, 24.2, 1.1, naves);
  }
  pieza(caja, azul, 0, 0.25, -12, 13.1, 0.5, 24.1);
  // Gárgolas de piedra amarilla en los costados, cinco por lado, y los ventanales.
  for (const s of [-1, 1]) {
    const p = frente(s * 6.5, -12, (s * Math.PI) / 2);
    for (const u of [-9, -4.5, 0, 4.5, 9]) {
      p.d(caja, amarilla, u, 6.15, 0.45, 0.3, 0.3, 0.9);
      p.d(esfera, amarilla, u, 6.15, 0.95, 0.2, 0.22, 0.22);
    }
    for (const u of [-6.75, -2.25, 2.25, 6.75]) {
      p.d(caja, azul, u, 3.4, 0.02, 0.9, 1.9, 0.06);
      p.d(arco, azul, u, 4.35, 0.02, 0.9, 0.9, 0.06);
      p.luz(u, 3.45, 0.06, 0.6, 1.7);
      p.d(arco, '#e8b36a', u, 4.33, 0.055, 0.6, 0.6, 0.02);
    }
    for (const u of [-11.9, -4.5, 4.5, 11.9]) p.d(caja, azul, u, 3.2, 0.04, 0.36, 6.4, 0.1);
  }
  {
    const f = frente(0, 0, 0);
    // Muro de la fachada: el cuerpo central, más alto, y los laterales.
    muro(blanco, 0, 5.1, 0.25, 6, 10.2, 0.5);
    for (const s of [-1, 1]) muro(blanco, s * 4.75, 3.6, 0.25, 3.5, 7.2, 0.5);
    for (const u of [-6.4, -3.05, 3.05, 6.4]) f.d(caja, azul, u, Math.abs(u) > 4 ? 3.6 : 5.1, 0.55, 0.4, Math.abs(u) > 4 ? 7.2 : 10.2, 0.14);
    f.d(caja, azul, 0, 0.3, 0.55, 13.1, 0.6, 0.14);
    f.d(caja, azul, 0, 7.2, 0.6, 13.2, 0.3, 0.24);
    // Portadas: la mayor, de medio punto con pilastras y frontón; las laterales, más sencillas.
    for (const [u, w, h] of [
      [0, 1.7, 3.2],
      [-4.75, 1.2, 2.5],
      [4.75, 1.2, 2.5],
    ]) {
      f.d(caja, '#4a3122', u, h / 2, 0.52, w, h, 0.04);
      f.d(arco, '#4a3122', u, h, 0.52, w, w, 0.04);
      for (const s of [-1, 1]) f.d(caja, azul, u + s * (w / 2 + 0.16), h / 2 + 0.2, 0.6, 0.32, h + 0.4, 0.14);
      f.d(caja, azul, u, h + w / 2 + 0.2, 0.62, w + 0.8, 0.2, 0.18);
      f.d(caja, oscuro, u, h * 0.48, 0.55, 0.03, h * 0.85, 0.01);
    }
    f.d(caja, azul, 0, 5.15, 0.62, 2.6, 0.18, 0.18);
    f.d(piramide, azul, 0, 5.5, 0.6, 1.5, 0.5, 0.12, 0, 0);
    // Ventanas altas.
    f.d(caja, azul, 0, 6.2, 0.53, 1.0, 1.2, 0.06);
    f.d(arco, azul, 0, 6.8, 0.53, 1.0, 1.0, 0.06);
    f.luz(0, 6.25, 0.57, 0.7, 1.0);
    for (const u of [-4.75, 4.75]) {
      f.d(caja, azul, u, 4.6, 0.53, 0.8, 1.0, 0.06);
      f.luz(u, 4.6, 0.57, 0.55, 0.8);
    }
    // Balaustrada con florones sobre los cuerpos laterales.
    for (const s of [-1, 1]) {
      f.d(caja, azul, s * 4.75, 7.45, 0.5, 3.4, 0.12, 0.4);
      for (let k = 0; k < 12; k++) f.d(poste, '#e9e3d4', s * (3.25 + k * 0.27), 7.7, 0.5, 0.1, 0.4, 0.1);
      f.d(caja, azul, s * 4.75, 7.95, 0.5, 3.4, 0.1, 0.36);
      for (const u of [3.2, 6.4]) {
        f.d(caja, azul, s * u, 8.15, 0.5, 0.3, 0.3, 0.3);
        f.d(esfera, azul, s * u, 8.5, 0.5, 0.2, 0.3, 0.2);
      }
    }
    // Cuerpo central: el reloj en medio y una campana a cada lado, bajo un remate con la cruz.
    f.d(caja, azul, 0, 10.25, 0.6, 6.3, 0.22, 0.26);
    f.d(disco, '#f6f2e8', 0, 8.6, 0.55, 1.05, 0.06, 1.05, Math.PI / 2);
    f.d(disco, azul, 0, 8.6, 0.52, 1.25, 0.04, 1.25, Math.PI / 2);
    f.d(caja, oscuro, 0.08, 8.72, 0.6, 0.04, 0.34, 0.02, 0, -0.5);
    f.d(caja, oscuro, -0.06, 8.6, 0.6, 0.04, 0.24, 0.02, 0, 1.2);
    for (const s of [-1, 1]) {
      f.d(caja, oscuro, s * 2, 8.5, 0.52, 0.8, 1.2, 0.04);
      f.d(arco, oscuro, s * 2, 9.1, 0.52, 0.8, 0.8, 0.04);
      f.d(cupula, '#8a6a3a', s * 2, 8.35, 0.35, 0.28, 0.45, 0.28);
    }
    muro(blanco, 0, 11.0, 0.25, 3.0, 1.3, 0.5);
    f.d(caja, azul, 0, 11.7, 0.55, 3.2, 0.16, 0.2);
    for (const s of [-1, 1]) f.d(esfera, azul, s * 1.5, 12.0, 0.5, 0.18, 0.28, 0.18);
    f.d(caja, hierro, 0, 12.4, 0.5, 0.08, 0.9, 0.08);
    f.d(caja, hierro, 0, 12.55, 0.5, 0.45, 0.07, 0.07);
  }
  // Cúpula del crucero, austera y rematada como un faro.
  pieza(octogono, naves, 0, 10.0, -18, 4.2, 2.6, 4.2);
  for (let k = 0; k < 8; k++) {
    const a = ((k + 0.5) * Math.PI) / 4;
    pieza(caja, oscuro, Math.sin(a) * 1.96, 10.1, -18 + Math.cos(a) * 1.96, 0.45, 1.0, 0.06, 0, a);
    ventanas.push([Math.sin(a) * 1.98, 10.1, -18 + Math.cos(a) * 1.98, 0.3, 0.8, 0.3]);
  }
  pieza(octogono, azul, 0, 11.35, -18, 4.5, 0.16, 4.5);
  pieza(cupula, '#d9cfbb', 0, 11.4, -18, 2.1, 1.4, 2.1);
  pieza(octogono, naves, 0, 13.1, -18, 0.9, 0.9, 0.9);
  ventanas.push([0, 13.1, -18, 0.6, 0.6, 0.6]);
  pieza(aguja, azul, 0, 13.85, -18, 1.0, 0.6, 1.0);
  pieza(caja, hierro, 0, 14.5, -18, 0.06, 0.7, 0.06);

  // --- Torre Amarilla: sillería amarilla, caña cuadrada con balconcillos, cuerpo octogonal de
  // campanas y chapitel de piedra con pináculos ---
  const tx = 8.3,
    tz = -1.7;
  pieza(caja, amarilla, tx, 4.5, tz, 3.4, 9, 3.4);
  for (let y = 0.4; y < 9; y += 0.4) pieza(caja, juntaAmarilla, tx, y, tz, 3.42, 0.025, 3.42);
  for (const y of [3, 6, 9]) pieza(caja, '#b88a3a', tx, y, tz, 3.6, 0.2, 3.6);
  pieza(caja, azul, tx, 0.3, tz, 3.5, 0.6, 3.5);
  for (const g of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const c = frente(tx + Math.sin(g) * 1.7, tz + Math.cos(g) * 1.7, g);
    c.d(caja, '#b88a3a', 0, 1.6, 0.02, 0.6, 0.9, 0.05);
    c.d(caja, oscuro, 0, 1.6, 0.04, 0.4, 0.7, 0.03);
    for (const y of [4.4, 7.4]) {
      c.d(caja, '#b88a3a', 0, y, 0.02, 0.7, 1.15, 0.05);
      c.d(arco, '#b88a3a', 0, y + 0.58, 0.02, 0.7, 0.7, 0.05);
      c.luz(0, y, 0.05, 0.48, 0.95);
      c.d(caja, '#b88a3a', 0, y - 0.62, 0.16, 0.9, 0.07, 0.3);
      c.d(caja, hierro, 0, y - 0.25, 0.3, 0.9, 0.035, 0.025);
      for (let k = -3; k <= 3; k++) c.d(caja, hierro, k * 0.13, y - 0.42, 0.3, 0.02, 0.34, 0.02);
    }
  }
  // Cuerpo de campanas, octogonal, con un arco por cara.
  pieza(octogono, amarilla, tx, 10.6, tz, 3.2, 3.2, 3.2, 0, Math.PI / 8);
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    const c = frente(tx + Math.sin(a) * 1.48, tz + Math.cos(a) * 1.48, a);
    c.d(caja, oscuro, 0, 10.35, 0.01, 0.62, 1.3, 0.03);
    c.d(arco, oscuro, 0, 11.0, 0.01, 0.62, 0.62, 0.03);
    if (k % 2 === 0) c.d(cupula, '#8a6a3a', 0, 10.25, -0.3, 0.22, 0.38, 0.22);
    c.d(caja, juntaAmarilla, 0, 11.35, 0.02, 0.8, 0.05, 0.06);
  }
  pieza(octogono, '#b88a3a', tx, 12.3, tz, 3.7, 0.24, 3.7, 0, Math.PI / 8);
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4 + Math.PI / 8;
    const [px, pz] = [tx + Math.sin(a) * 1.65, tz + Math.cos(a) * 1.65];
    pieza(caja, amarilla, px, 12.65, pz, 0.24, 0.5, 0.24);
    pieza(aguja, amarilla, px, 13.15, pz, 0.24, 0.5, 0.24);
  }
  pieza(aguja, amarilla, tx, 14.3, tz, 2.6, 3.4, 2.6, 0, Math.PI / 8);
  pieza(esfera, '#b88a3a', tx, 16.05, tz, 0.16, 0.2, 0.16);
  pieza(caja, hierro, tx, 16.5, tz, 0.07, 0.8, 0.07);
  pieza(caja, hierro, tx, 16.65, tz, 0.4, 0.06, 0.06);

  // --- Alrededor de la plaza ---
  // Al este de la torre, el caserón que cierra la plaza.
  muro('#efe0b8', 18, 3, -5.5, 12, 6, 17);
  tejado(18, 6, -5.5, 12.4, 17.4, 1.6);
  {
    const p = fachada([12, -14, 24, 3], 'o');
    for (const u of [-6, -3, 3, 6]) ventana(p, u, 1.4, madera);
    puerta(p, 0, 2.4, madera);
    balcon(p, 0, 3.1, 6.5, madera);
    for (const u of [-6, -3, 3, 6]) puertaBalcon(p, u, 3.1, madera);
    const q = fachada([12, -14, 24, 3], 's');
    for (const u of [-4, 0, 4]) {
      ventana(q, u, 1.4, madera);
      ventana(q, u, 4.4, madera);
    }
  }
  // Al oeste, la manzana del callejón de Osorio, con las fachadas hacia él.
  hilera(-30, 9.5, (a, b) => {
    const m = (a + b) / 2;
    casa([-20, a, -12.4, b], 3.6 + azar() * 1.6, 'e', elige(paleta), true, m < 0 ? (-2.5 * m) / 30 : 0, 0);
  });
  // Al sur, entre la plaza y la cámara, no hay casas: un pretil bajo y huertos, para no tapar al viajero.
  function pretil(x0: number, x1: number, z: number, y0 = 0) {
    pieza(caja, '#7d786a', (x0 + x1) / 2, y0 + 0.3, z, x1 - x0, 0.6, 0.35);
    pieza(caja, '#e9e2d2', (x0 + x1) / 2, y0 + 0.63, z, x1 - x0 + 0.06, 0.06, 0.45);
    pieza(caja, '#6f8a48', (x0 + x1) / 2, y0 - 0.02, z + 3.2, x1 - x0, 0.06, 6);
    for (let x = x0 + 1.5; x < x1 - 1; x += 3 + azar() * 2) t.maceta(x, z + 0.6);
  }
  pretil(-12, 12, 14.4);
  // Detrás de la basílica, casas sencillas hasta el muro de la finca.
  for (const [x0, x1, z1] of [
    [6.6, 12, -3.8],
    [12, 24, -14.4],
  ])
    hilera(-29.5, z1, (a, b) => casa([x0 + 0.2, a, x1 - 0.2, b], 3 + azar() * 1.5, 'o', elige(paleta), false));

  // --- Calle Real de la Plaza: la acera norte, de dos plantas y balcones, mira a la cámara ---
  // Casa de los Patronos de la Virgen: casa solariega con portada de cantería y balcón corrido.
  muro('#efe2bf', 15.75, 3.2, 6.25, 7.5, 6.4, 6.5);
  tejado(15.75, 6.4, 6.25, 7.9, 6.9, 1.6);
  {
    const p = fachada([12, 3, 19.5, 9.5], 's');
    pieza(caja, azul, 15.75, 0.25, 6.25, 7.54, 0.5, 6.54);
    p.d(caja, '#3f2a1c', -1.6, 1.25, 0.03, 1.3, 2.5, 0.05);
    for (const s of [-1, 1]) p.d(caja, azul, -1.6 + s * 0.85, 1.35, 0.07, 0.36, 2.7, 0.14);
    p.d(caja, azul, -1.6, 2.85, 0.1, 2.3, 0.24, 0.24);
    p.d(caja, azul, -1.6, 3.35, 0.06, 0.8, 0.7, 0.1);
    p.d(caja, '#a39070', -1.6, 3.35, 0.12, 0.5, 0.45, 0.03);
    for (const u of [0.9, 2.6]) ventana(p, u, 1.4, verdeMadera);
    balcon(p, 0.4, 4.0, 6.2, verdeMadera);
    for (const u of [-2.3, -0.2, 1.8]) puertaBalcon(p, u, 4.0, verdeMadera);
    for (const s of [-1, 1])
      for (let k = 0, y = 0.5; y < 6.1; k++, y += 0.36) p.d(caja, azul, s * (3.75 - (k % 2 ? 0.1 : 0.17)), y + 0.17, 0.02, k % 2 ? 0.2 : 0.34, 0.33, 0.06);
    farolPared(p, -3.0, 2.9);
  }
  // Fábrica y tienda de chorizo: casa de dos plantas con el rótulo, el escaparate y las ristras.
  muro('#f4ecd9', 36, 2.6, 6.25, 5, 5.2, 6.5);
  tejado(36, 5.2, 6.25, 5.4, 6.9, 1.3);
  {
    const p = fachada([33.5, 3, 38.5, 9.5], 's');
    pieza(caja, azul, 36, 0.2, 6.25, 5.04, 0.4, 6.54);
    p.d(caja, '#7a2a1e', 0, 2.75, 0.08, 4.0, 0.55, 0.08); // rótulo
    for (let k = 0; k < 7; k++) p.d(esfera, '#c0392b', -1.5 + k * 0.5, 2.75, 0.14, 0.16, 0.12, 0.04);
    p.d(caja, '#8f3a22', 0, 2.38, 0.5, 4.4, 0.08, 1.0, 0.25); // toldo
    p.d(caja, azul, -1.0, 1.15, 0.03, 2.0, 1.8, 0.05);
    p.luz(-1.0, 1.2, 0.07, 1.7, 1.4);
    for (let k = 0; k < 6; k++)
      for (let j = 0; j < 3; j++) p.d(esfera, j % 2 ? '#b8442a' : '#9e3220', -1.7 + k * 0.28, 1.6 - j * 0.28, 0.12, 0.07, 0.13, 0.07);
    puerta(p, 1.3, 2.1, '#5b3b27');
    balcon(p, 0, 3.25, 3.6, '#5b3b27');
    for (const u of [-1.2, 1.2]) puertaBalcon(p, u, 3.25, '#5b3b27');
  }
  hilera(19.5, 33.5, (a, b) => casa([a, 3, b, 9.5], elige([4.6, 5.0, 5.4]), 's', elige(paleta), true));
  hilera(38.5, 44, (a, b) => casa([a, 3, b, 9.5], elige([4.6, 5.0]), 's', elige(paleta), true));
  // Detrás, hasta la torre y el caserón, tejados y patios.
  hilera(24, 44, (a, b) => casa([a, -6, b, 3], 3.2 + azar() * 1.2, 's', elige(paleta), false));
  // Más allá, el resto del casco: hileras de casas sencillas con su callejón entre una y otra.
  function relleno(x0: number, x1: number, z0: number, z1: number) {
    for (let z = z0; z1 - z > 4; z += 7.5) hilera(x0, x1, (a, b) => casa([a, z, b, Math.min(z + 6, z1)], 3 + azar() * 1.6, 's', elige(paleta), false));
  }
  relleno(24.2, 44, -29.5, -6.5);
  relleno(44, 58, -29.5, -8.5);
  relleno(58.5, 76, -29.5, 7.5);
  relleno(-6.3, 6.3, -29.5, -24.5);
  // La acera sur, del lado de la cámara, queda abierta con su pretil.
  pretil(12, 44, 13.4);

  // --- Fábrica de Donuts, en la carretera de El Hoyo: nave con muelles de carga y furgonetas ---
  muro('#efe6d6', 51, 3, -0.25, 14, 6, 15.5);
  pieza(caja, '#d9d2c4', 51, 6.08, -0.25, 14.2, 0.16, 15.7);
  for (const x of [46, 50, 54]) pieza(caja, '#b9b4ab', x, 6.5, -2, 1.2, 0.8, 1.2);
  {
    const p = fachada([44, -8, 58, 7.5], 's');
    p.d(caja, '#c98a4b', 0, 4.9, 0.03, 14, 0.5, 0.05); // franja de color
    // Rótulo con un dónut: un aro tostado con su glaseado.
    p.d(caja, '#f6efe0', -3.2, 4.9, 0.08, 3.2, 1.2, 0.06);
    p.d(rosca, '#b7783c', -4.2, 4.9, 0.14, 0.8, 0.8, 0.5);
    p.d(rosca, '#5a3626', -4.2, 4.98, 0.18, 0.78, 0.7, 0.3);
    p.d(caja, '#8a5a32', -2.6, 4.9, 0.12, 1.6, 0.22, 0.03);
    for (const u of [1.5, 4.5]) {
      p.d(caja, '#8f9498', u, 1.6, 0.03, 2.4, 3.2, 0.05); // portones de carga
      for (let k = 0; k < 10; k++) p.d(caja, '#7a7f83', u, 0.2 + k * 0.32, 0.06, 2.4, 0.03, 0.02);
      p.d(caja, '#5d5f60', u, 0.5, 0.4, 2.8, 1.0, 0.8);
    }
    p.d(caja, '#3d4f5e', -5.4, 1.15, 0.03, 1.2, 2.3, 0.05);
    for (const u of [-6, -3.5, -1]) p.luz(u, 3.2, 0.05, 1.2, 0.6);
  }
  for (const [x, z] of [
    [52.5, 12.5],
    [54.6, 12.5],
  ]) {
    pieza(caja, '#f4f4f0', x, 1.15, z, 0.9, 1.5, 1.9);
    pieza(caja, '#f4f4f0', x, 0.8, z - 1.25, 0.9, 0.9, 0.7);
    pieza(caja, '#2e3b46', x, 0.95, z - 1.58, 0.8, 0.4, 0.05);
    pieza(caja, '#c98a4b', x + 0.46, 1.0, z, 0.02, 0.3, 1.8);
    for (const dz of [-1.2, 0.6]) for (const s of [-1, 1]) pieza(disco, '#1f1f1f', x + s * 0.42, 0.22, z + dz, 0.44, 0.12, 0.44, 0, Math.PI / 2);
  }
  // La carretera sigue hacia El Hoyo.
  pieza(caja, '#4a4a4c', 68, 0.02, 11, 24, 0.04, 6);
  for (let x = 58; x < 80; x += 2.2) pieza(caja, '#e8e4da', x, 0.05, 11, 1.1, 0.01, 0.12);

  // --- Fuente Agria, abajo en el barranco: los caños en un muro de cantería, el pilar y garrafas ---
  const yb = -3;
  {
    const p = frente(-38, 2.6, 0, yb);
    p.d(caja, '#6d6458', 0, 1.0, -0.3, 5.4, 2.0, 0.6);
    p.d(caja, azul, 0, 2.1, -0.2, 5.8, 0.2, 0.8);
    p.d(caja, '#a65b3e', 0, 2.35, -0.2, 5.9, 0.15, 0.9, 0.12);
    p.d(caja, '#efe8d8', 0, 1.55, 0.02, 1.4, 0.45, 0.04); // lápida
    for (const u of [-1.6, 0, 1.6]) {
      p.d(poste, '#b08d4a', u, 1.0, 0.25, 0.08, 0.5, 0.08, Math.PI / 2);
      p.d(caja, '#bfe0e6', u, 0.62, 0.48, 0.06, 0.62, 0.06);
    }
    p.d(caja, '#7d7468', 0, 0.3, 0.55, 5.0, 0.6, 0.9);
    p.d(caja, '#8fc5cc', 0, 0.58, 0.55, 4.7, 0.04, 0.7);
    for (const u of [-2.6, 2.4, 2.9]) {
      p.d(poste, '#5e8fc0', u, 0.25, 1.3, 0.3, 0.5, 0.3);
      p.d(poste, '#2f5b8a', u, 0.55, 1.3, 0.1, 0.1, 0.1);
    }
  }
  banco(-42, 14.5, Math.PI, yb);
  banco(-35, 14.5, Math.PI, yb);
  farol(-46.4, 15.5);
  // Planta embotelladora de Aguas de Teror: nave blanca con franja azul, portones y palés.
  muro('#f4f3ef', -52, yb + 3, 8.5, 11, 6, 13);
  pieza(caja, '#d9dcdc', -52, yb + 6.08, 8.5, 11.2, 0.16, 13.2);
  {
    const p = fachada([-57.5, 2, -46.5, 15], 'e', yb);
    p.d(caja, '#2f6fa8', 0, 4.8, 0.03, 13, 0.5, 0.05);
    p.d(caja, '#f6f8fa', -3, 4.8, 0.07, 3.4, 0.9, 0.04);
    for (let k = 0; k < 5; k++) p.d(disco, '#2f6fa8', -4.3 + k * 0.62, 4.8, 0.1, 0.22, 0.02, 0.22, Math.PI / 2);
    for (const u of [1, 4]) {
      p.d(caja, '#8f9498', u, 1.6, 0.03, 2.4, 3.2, 0.05);
      for (let k = 0; k < 10; k++) p.d(caja, '#7a7f83', u, 0.2 + k * 0.32, 0.06, 2.4, 0.03, 0.02);
    }
    p.d(caja, '#3d4f5e', -4.5, 1.15, 0.03, 1.2, 2.3, 0.05);
    for (const u of [-5.5, -3, -1.2]) p.luz(u, 3.2, 0.05, 1.0, 0.6);
  }
  // Palés de agua envasada junto a la puerta y el depósito de acero.
  for (const [x, z] of [
    [-46.2, 1.4],
    [-47.6, 1.4],
  ]) {
    pieza(caja, '#a88a62', x, yb + 0.08, z, 1.1, 0.16, 1.1);
    for (let j = 0; j < 3; j++) pieza(caja, j % 2 ? '#3d7fbf' : '#5b97cf', x, yb + 0.35 + j * 0.36, z, 1.0, 0.34, 1.0);
  }
  pieza(poste, '#c9cdd0', -55, yb + 3.5, 0.5, 2.2, 7, 2.2);
  pieza(cupula, '#c9cdd0', -55, yb + 7, 0.5, 1.1, 0.5, 1.1);
  // Casas que bajan con la calle hacia el barranco: la acera norte mira a la cámara.
  const cotaBajada = (x: number) => -3 + (3 * (x + 32)) / 20;
  hilera(-32, -20, (a, b) => casa([a, 4, b, 9.3], 4.4 + azar() * 0.8, 's', elige(paleta), true, cotaBajada((a + b) / 2), yb));

  // --- Finca de Osorio, arriba: casona de dos plantas, jardín de parterres y la laurisilva ---
  const yf = 2.5;
  superficie(caja, tenido(adoquin, '#b7a98c'), -9, yf + 0.03, -37, 42, 0.06, 14, 1.2); // paseos de tierra
  muro('#f6f1e4', 0, yf + 3.3, -48.75, 16, 6.6, 8.5);
  tejado(0, yf + 6.6, -48.75, 16.4, 8.9, 2.0);
  muro('#f6f1e4', -10.5, yf + 2.2, -50, 5, 4.4, 6);
  tejado(-10.5, yf + 4.4, -50, 5.4, 6.4, 1.4);
  {
    const p = fachada([-8, -53, 8, -44.5], 's', yf);
    pieza(caja, '#c9a14e', 0, yf + 0.3, -48.75, 16.06, 0.6, 8.56);
    for (const s of [-1, 1])
      for (let k = 0, y = 0.6; y < 6.4; k++, y += 0.36) p.d(caja, '#c9a14e', s * (8 - (k % 2 ? 0.1 : 0.17)), y + 0.17, 0.02, k % 2 ? 0.2 : 0.34, 0.33, 0.06);
    puerta(p, 0, 2.6, verdeMadera);
    for (const u of [-6, -3.5, 3.5, 6]) ventana(p, u, 1.5, verdeMadera);
    // Galería de madera en la planta alta, de punta a punta del cuerpo central.
    balcon(p, 0, 3.9, 9, verdeMadera);
    for (const u of [-3.4, -1.2, 1.2, 3.4]) puertaBalcon(p, u, 3.9, verdeMadera);
    for (const u of [-6.2, 6.2]) ventana(p, u, 5.1, verdeMadera);
    farolPared(p, -1.2, 2.9);
    farolPared(p, 1.2, 2.9);
  }
  // Parterres de boj con hortensias, la fuente del jardín y los bancos.
  for (const x0 of [-6.5, 1.5]) {
    pieza(caja, '#3f6a35', x0 + 2.5, yf + 0.3, -38, 5, 0.6, 8);
    pieza(caja, '#5b8a45', x0 + 2.5, yf + 0.62, -38, 4.2, 0.06, 7.2);
    for (let i = 0; i < 12; i++)
      pieza(esfera, ['#8fa8d8', '#d68fb8', '#b9a2d8', '#f0f0f4'][i % 4], x0 + 0.8 + (i % 3) * 1.7, yf + 0.85, -41 + Math.floor(i / 3) * 2, 0.42, 0.34, 0.42);
  }
  pieza(octogono, '#8a8279', 0, yf + 0.25, -32.5, 2.2, 0.5, 2.2);
  pieza(octogono, '#8fc5cc', 0, yf + 0.48, -32.5, 1.9, 0.04, 1.9);
  pieza(poste, '#8a8279', 0, yf + 0.9, -32.5, 0.25, 0.8, 0.25);
  banco(-8, -43.5, 0, yf);
  banco(8, -43.5, 0, yf);
  farol(-14, -31);
  farol(10, -31);
  // La laurisilva: espesa alrededor de la finca, con laureles sueltos junto al sendero.
  laurel(-22.5, -36.5, yf, 3.4, 2.4);
  laurel(-27.5, -42.5, yf, 3.0, 2.2);
  for (let i = 0; i < 170; i++) {
    const x = -78 + azar() * 156,
      z = -32 - azar() * 50;
    // Ni en el paseo ni entre él y la cámara, donde taparían al viajero.
    const enPaseo = x > -46 && x < 13 && z > -45;
    const enCasa = x > -14 && x < 9 && z > -54;
    if (enPaseo || enCasa) continue;
    laurel(x, z, yf, 3 + azar() * 2.4, 2 + azar() * 1.2);
  }
  // Árboles y cañas en las laderas del barranco.
  for (let i = 0; i < 40; i++) {
    const x = -78 + azar() * 46,
      z = -28 + azar() * 66;
    if (z > -3) continue; // delante, tapaban la explanada y al viajero
    laurel(x, z, x < -32 ? yb : cotaBajada(x), 2.4 + azar() * 2, 1.6 + azar());
  }
  // Montes del fondo, verdes, que se pierden en la bruma.
  for (const [x, z, w, h] of [
    [-60, -105, 70, 22],
    [0, -115, 80, 30],
    [65, -100, 70, 20],
  ])
    pieza(esfera, '#557a46', x, 0, z, w, h, 30);

  cocer(tejados, teja, 1.85);
  for (const [color, geos] of muros) cocer(geos, tenido(cal, color), 2.6);
  for (const g of [arco, octogono, disco, aguja, cupula, rosca]) g.dispose();
  return { amarres: [], enSeco: [] };
}
