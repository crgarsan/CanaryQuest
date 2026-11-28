import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PUEBLOS } from '../../data/pueblos';
import { alturaPaseo } from '../paseo';
import type { Sitio, Taller } from '../maqueta';
import { losa } from './terreno';

/** Hacia dónde mira una fachada; el norte es −z. */
type Frente = 'n' | 's' | 'e' | 'o';
type Rect = [number, number, number, number];
const NORMAL: Record<Frente, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] };
/** Cauce del barranco, entre sus dos muros de piedra. */
const CAUCE: [number, number] = [12.3, 21.7];
/** Lecho del barranco: baja de norte a sur, valle abajo. */
const lecho = (z: number) => -2.4 - Math.min(0, z) * 0.035;

interface Vivienda {
  x: number;
  z: number;
  /** Ancho de la fachada y fondo de la casa. */
  w: number;
  d: number;
  h: number;
  /** Altura del suelo ante la puerta. */
  base: number;
  frente: Frente;
  /** Color de la carpintería: verde o madera. */
  tinte: string;
  piedra?: boolean;
  azotea?: boolean;
  balcon?: boolean;
  /** Sillares de cantería en las esquinas. */
  esquinas?: boolean;
}

/**
 * Betancuria (Fuerteventura), la villa que fundó Jean de Béthencourt en un valle escondido del macizo
 * occidental, trazada sobre la ortofoto PNOA y comprimida a escala de maqueta, con el norte hacia −z.
 * En el centro, la iglesia de Santa María: nave encalada con esquinas de cantería, torre al noroeste
 * junto a la portada de poniente y portada lateral sobre la plaza, que queda al sur. Al este corre el
 * barranco, encajado entre muros de piedra, con palmeras y tarajales; un puente lo cruza hacia el
 * Museo Arqueológico. Valle arriba, al norte, las ruinas sin techo del convento de San Buenaventura
 * y la ermita de San Diego. Alrededor, lomas peladas pardas y ocres.
 * Las calles pisables están en `PUEBLOS.betancuria.plano.suelos`; si se mueve una, hay que mover
 * allí su rectángulo.
 */
export function trazarBetancuria(t: Taller): Sitio {
  const { pieza, superficie, azar, ventanas, madera } = t;
  const { caja, esfera, poste, piramide } = t.formas;
  const { cal, adoquin, teja } = t.materiales;
  const tenido = (base: T.MeshStandardMaterial, color: string) => {
    const m = base.clone();
    m.color.set(color);
    return m;
  };
  const encalado = cal.clone();
  encalado.color.setRGB(1.4, 1.42, 1.48); // por encima de 1: la cal tira a blanco
  const mamposteria = tenido(adoquin, '#a48d70'), // piedra parda del macizo
    losas = tenido(adoquin, '#cbbca4');
  const suelos = PUEBLOS.betancuria.plano.suelos!;
  const calle = (x: number, z: number) => alturaPaseo(x, z, 'betancuria');
  const canteria = '#6d6157',
    cornisa = '#eee8dc',
    blanco = '#f4f1ea';

  // Los muros encalados, los de piedra y los tejados se juntan en tres mallas, una por material.
  const muros: T.BufferGeometry[] = [],
    piedra: T.BufferGeometry[] = [],
    tejados: T.BufferGeometry[] = [];
  const bloque = (lista: T.BufferGeometry[], x: number, y: number, z: number, w: number, h: number, d: number) =>
    lista.push(new T.BoxGeometry(w, h, d).translate(x, y, z));
  /** Tejado a cuatro aguas, o a dos con los hastiales del material de los muros. */
  function tejado(x: number, y: number, z: number, w: number, d: number, alto: number, aguas: 2 | 4 = 4, hastial = muros) {
    const largo = w >= d,
      L = Math.max(w, d) / 2,
      S = Math.min(w, d) / 2,
      r = aguas === 2 ? L : L - S;
    const p = (l: number, h: number, s: number) => (largo ? [x + l, y + h, z + s] : [x + s, y + h, z + l]);
    const faldon = [
      ...[p(-L, 0, S), p(L, 0, S), p(r, alto, 0), p(-L, 0, S), p(r, alto, 0), p(-r, alto, 0)],
      ...[p(L, 0, -S), p(-L, 0, -S), p(-r, alto, 0), p(L, 0, -S), p(-r, alto, 0), p(r, alto, 0)],
    ];
    const testeros = [p(L, 0, S), p(L, 0, -S), p(r, alto, 0), p(-L, 0, -S), p(-L, 0, S), p(-r, alto, 0)];
    const geo = (puntos: number[][]) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(puntos.flat(), 3));
      g.computeVertexNormals();
      return g;
    };
    if (aguas === 4) tejados.push(geo([...faldon, ...testeros]));
    else {
      tejados.push(geo(faldon));
      hastial.push(geo(testeros));
    }
  }
  function cocer(lista: T.BufferGeometry[], material: T.MeshStandardMaterial, escala: number) {
    const planas = lista.map((g) => {
      const n = g.index ? g.toNonIndexed() : g;
      n.deleteAttribute('uv');
      if (n !== g) g.dispose();
      return n;
    });
    const geo = mergeGeometries(planas);
    superficie(geo, material, 0, 0, 0, 1, 1, 1, escala);
    for (const g of [...planas, geo]) g.dispose();
  }

  /** Piezas sobre una fachada: u corre a lo largo de ella, n hacia fuera, y desde el suelo. */
  function fachada(x: number, z: number, fondo: number, base: number, frente: Frente) {
    const [nx, nz] = NORMAL[frente];
    const donde = (u: number, n: number) => [x + nx * (fondo + n) + nz * u, z + nz * (fondo + n) - nx * u];
    return {
      giro: nx ? Math.PI / 2 : 0,
      donde,
      pieza(color: string, u: number, y: number, n: number, a: number, alto: number, b: number) {
        const [px, pz] = donde(u, n);
        pieza(caja, color, px, base + y, pz, nx ? b : a, alto, nx ? a : b);
      },
      luz(u: number, y: number, n: number, a: number, alto: number, b: number) {
        const [px, pz] = donde(u, n);
        ventanas.push([px, base + y, pz, nx ? b : a, alto, nx ? a : b]);
      },
      base,
    };
  }
  type Fachada = ReturnType<typeof fachada>;
  function ventana(f: Fachada, u: number, y: number, tinte: string, marco = cornisa) {
    f.pieza(marco, u, y, 0.02, 0.8, 1.06, 0.08);
    f.pieza(tinte, u, y, 0.05, 0.58, 0.86, 0.06);
    f.luz(u, y + 0.03, 0.09, 0.42, 0.68, 0.04);
    f.pieza(tinte, u, y + 0.03, 0.12, 0.04, 0.68, 0.02);
    f.pieza('#d6d0c4', u, y - 0.57, 0.1, 0.88, 0.09, 0.22);
  }
  function puerta(f: Fachada, u: number, tinte: string, marco = '#8a8178') {
    f.pieza(marco, u, 0.97, 0.02, 1.08, 1.98, 0.08);
    f.pieza(tinte, u, 0.88, 0.06, 0.8, 1.76, 0.06);
    // Puerta canaria de dos hojas con postigo: la línea del medio y el tirador.
    f.pieza('#3a2a1e', u, 0.88, 0.1, 0.03, 1.7, 0.02);
    f.pieza('#c9a85a', u + 0.18, 0.92, 0.1, 0.05, 0.05, 0.05);
  }
  /** Balcón de madera: piso volado, balaustres, pies derechos y tejaroz. */
  function balcon(f: Fachada, u: number, y: number, ancho: number, tinte: string) {
    f.pieza(tinte, u, y + 1, 0.04, 0.8, 1.95, 0.06);
    f.luz(u, y + 1.15, 0.08, 0.52, 1.15, 0.04);
    f.pieza(madera, u, y, 0.4, ancho, 0.1, 0.8);
    f.pieza(madera, u, y + 0.9, 0.78, ancho, 0.07, 0.08);
    for (let a = -ancho / 2 + 0.12; a < ancho / 2 - 0.05; a += 0.19) f.pieza(madera, u + a, y + 0.46, 0.78, 0.05, 0.8, 0.05);
    for (const s of [-1, 1]) {
      f.pieza(madera, u + (s * ancho) / 2, y + 0.9, 0.4, 0.07, 0.07, 0.8);
      f.pieza(madera, u + (s * (ancho - 0.06)) / 2, y + 1.05, 0.78, 0.08, 2.1, 0.08);
    }
    f.pieza('#5b3a24', u, y + 2.12, 0.44, ancho + 0.24, 0.09, 0.96);
  }
  /** Sillares de cantería en las esquinas, a soga y tizón. */
  function esquinas(x0: number, z0: number, x1: number, z1: number, y0: number, y1: number) {
    for (const [x, z, sx, sz] of [
      [x0, z0, 1, 1],
      [x1, z0, -1, 1],
      [x0, z1, 1, -1],
      [x1, z1, -1, -1],
    ])
      for (let k = 0, y = y0 + 0.17; y < y1 - 0.12; k++, y += 0.34) {
        const a = k % 2 ? 0.58 : 0.34,
          b = k % 2 ? 0.34 : 0.58;
        pieza(caja, canteria, x + sx * (a / 2 - 0.04), y, z + sz * (b / 2 - 0.04), a, 0.3, b);
      }
  }
  /**
   * Arco apuntado de dovelas, de luz `luz` y arranque en y0: dos arcos de radio igual a la luz, cada uno
   * con el centro en el arranque contrario. Sobre una fachada que mira a z (`porX`) o a x.
   */
  function ojiva(cx: number, y0: number, cz: number, luz: number, grosor: number, porX: boolean, color = canteria) {
    for (const s of [-1, 1]) {
      const a0 = s < 0 ? Math.PI : 0,
        a1 = s < 0 ? (2 * Math.PI) / 3 : Math.PI / 3;
      for (let i = 0; i < 5; i++) {
        const a = a0 + ((a1 - a0) * (i + 0.5)) / 5;
        const u = -s * (luz / 2) + luz * Math.cos(a),
          v = luz * Math.sin(a),
          largo = (luz * Math.abs(a1 - a0)) / 5 + 0.03;
        if (porX) pieza(caja, color, cx + u, y0 + v, cz, largo, 0.24, grosor, 0, 0, a + Math.PI / 2);
        else pieza(caja, color, cx, y0 + v, cz - u, largo, 0.24, grosor, 0, Math.PI / 2, a + Math.PI / 2);
      }
    }
  }

  // --- Casas: encaladas o de piedra vista, de teja o de azotea, con carpintería verde o de madera ---
  const ocupado: Rect[] = suelos.map(({ r }) => [r[0] - 0.4, r[1] - 0.4, r[2] + 0.4, r[3] + 0.4]);
  ocupado.push([CAUCE[0] - 0.6, -200, CAUCE[1] + 0.6, 200]);
  const libre = ([a, b, c, d]: Rect) => !ocupado.some(([e, f, g, h]) => a < g && c > e && b < h && d > f);
  function vivienda(c: Vivienda) {
    const [nx] = NORMAL[c.frente];
    const sx = nx ? c.d : c.w,
      sz = nx ? c.w : c.d;
    ocupado.push([c.x - sx / 2, c.z - sz / 2, c.x + sx / 2, c.z + sz / 2]);
    bloque(c.piedra ? piedra : muros, c.x, c.base + (c.h - 3) / 2, c.z, sx, c.h + 3, sz);
    pieza(caja, '#8a7d6c', c.x, c.base - 0.12, c.z, sx + 0.06, 0.84, sz + 0.06);
    if (!c.piedra && c.esquinas) esquinas(c.x - sx / 2, c.z - sz / 2, c.x + sx / 2, c.z + sz / 2, c.base, c.base + c.h);
    pieza(caja, cornisa, c.x, c.base + c.h + 0.04, c.z, sx + 0.16, 0.12, sz + 0.16);
    if (c.azotea) {
      for (const s of [-1, 1]) {
        pieza(caja, cornisa, c.x, c.base + c.h + 0.3, c.z + (s * sz) / 2, sx + 0.1, 0.4, 0.12);
        pieza(caja, cornisa, c.x + (s * sx) / 2, c.base + c.h + 0.3, c.z, 0.12, 0.4, sz + 0.1);
      }
      pieza(caja, '#c9c0b2', c.x, c.base + c.h + 0.12, c.z, sx - 0.1, 0.06, sz - 0.1);
    } else tejado(c.x, c.base + c.h + 0.1, c.z, sx + 0.36, sz + 0.36, Math.min(sx, sz) * 0.3);
    const f = fachada(c.x, c.z, c.d / 2, c.base, c.frente);
    const ancha = c.w >= 3.4,
      huecos = ancha ? [-1.05, 1.05] : [0.7],
      entrada = ancha ? 0 : -0.7;
    puerta(f, entrada, c.tinte, c.piedra ? canteria : '#8a8178');
    for (const u of huecos) ventana(f, u, 1.2, c.tinte, c.piedra ? canteria : cornisa);
    if (c.h >= 3.6) {
      const y = c.h - 1.25;
      if (c.balcon) balcon(f, ancha ? 0 : -0.55, y - 0.95, ancha ? 1.5 : 1.3, c.tinte);
      const altas = c.balcon ? (ancha ? [-1.2, 1.2] : [0.8]) : ancha ? [-1.05, 1.05] : [-0.7, 0.7];
      for (const u of altas) ventana(f, u, y, c.tinte);
    }
    return f;
  }
  const tintes = ['#2f6b45', '#6b4528', '#3d7a4f', '#7a5232', '#24573a', '#5b3a24'];
  let cuenta = 0;
  const ficha = (frente: Frente, x: number, z: number, w: number, d: number, base: number): Vivienda => {
    const i = cuenta++;
    const h = [2.8, 4.2, 3.0, 2.7, 4.0, 3.1][i % 6];
    return {
      x,
      z,
      w,
      d,
      h,
      base,
      frente,
      tinte: tintes[(i * 5) % tintes.length],
      piedra: i % 4 === 2,
      azotea: i % 7 === 5,
      balcon: h >= 3.6 && i % 2 === 0,
      esquinas: i % 3 === 0,
    };
  };
  /** Hilera de casas con la fachada en la línea `fijo`, de `desde` a `hasta`, sobre la calle de enfrente. */
  function hilera(frente: Frente, fijo: number, desde: number, hasta: number, d = 3.6) {
    const [nx, nz] = NORMAL[frente];
    for (let a = desde; ; ) {
      const w = Math.min([3.4, 2.9, 3.8, 3.1, 3.6][cuenta % 5], hasta - a);
      if (w < 2.6) break;
      const u = a + w / 2,
        x = nx ? fijo - (nx * d) / 2 : u,
        z = nx ? u : fijo - (nz * d) / 2;
      const suelo = nx ? calle(fijo + nx * 1.5, u) : calle(u, fijo + nz * 1.5);
      vivienda(ficha(frente, x, z, w, d, suelo));
      a += w + 0.04;
    }
  }
  hilera('e', -12.4, -10.4, 1.4); // calle de poniente, frente a la portada
  hilera('s', -10.4, -7, 8.6); // tras la iglesia, al norte
  hilera('o', 28.4, -1.4, 0.9, 3.4); // junto al museo
  hilera('o', 28.4, 9.2, 12.4, 3.4);
  hilera('s', -1.4, 22.4, 28.4, 3.4); // explanada del museo, al norte

  // --- Firme: losas en la plaza; piedra en las calles y el camino; tierra en la explanada del convento ---
  superficie(caja, losas, -1.5, -0.09, 5.5, 21, 0.18, 9, 2.6);
  suelos.forEach((s, i) => {
    if (i === 0 || i === 4) return; // la plaza va enlosada y el puente lleva su propio firme
    losa(t, s, i >= 6 ? '#a58f72' : '#8f8577', 0.02);
  });
  // Laureles de Indias en la plaza, con su alcorque encalado, y la cruz de piedra.
  for (const x of [-5, 3]) {
    pieza(caja, blanco, x, 0.2, 5, 1.1, 0.4, 1.1);
    pieza(poste, '#6e5a48', x, 1.1, 5, 0.3, 1.8, 0.3);
    for (let k = 0; k < 7; k++) {
      const a = k * 0.9;
      pieza(esfera, k % 2 ? '#3b5d36' : '#4a6d3c', x + Math.cos(a) * 0.7, 2.5 + (k % 3) * 0.25, 5 + Math.sin(a) * 0.7, 1.1, 0.8, 1.1);
    }
  }
  // Pretil encalado al sur de la plaza, que se asoma a las huertas de palmeras valle abajo.
  pieza(caja, blanco, -1.7, 0.35, 10.3, 20.6, 0.7, 0.3);
  pieza(caja, canteria, -1.7, 0.74, 10.3, 20.8, 0.08, 0.4);
  ocupado.push([-12.4, 10, 9, 15]);
  pieza(caja, canteria, -1, 0.25, 9, 1.1, 0.5, 1.1);
  pieza(caja, canteria, -1, 0.6, 9, 0.7, 0.3, 0.7);
  pieza(caja, '#8a7d70', -1, 1.6, 9, 0.18, 1.9, 0.18);
  pieza(caja, '#8a7d70', -1, 2.1, 9, 0.8, 0.16, 0.18);
  for (const [x, z, giro] of [
    [-8, 1.6, 0],
    [6, 1.6, 0],
    [-10.6, 8, Math.PI / 2],
  ]) {
    pieza(caja, blanco, x, 0.22, z, 1.5, 0.44, 0.45, 0, giro);
    pieza(caja, madera, x, 0.47, z, 1.5, 0.06, 0.45, 0, giro);
  }

  // --- Iglesia de Santa María: nave encalada, cantería en esquinas y portadas, torre al noroeste ---
  const nx0 = -6.6,
    nx1 = 7,
    nz0 = -5.1,
    nz1 = 0.4,
    ncx = (nx0 + nx1) / 2,
    ncz = (nz0 + nz1) / 2,
    alto = 6.2;
  bloque(muros, ncx, (alto - 2) / 2, ncz, nx1 - nx0, alto + 2, nz1 - nz0);
  esquinas(nx0, nz0, nx1, nz1, 0, alto);
  pieza(caja, cornisa, ncx, alto + 0.06, ncz, nx1 - nx0 + 0.3, 0.16, nz1 - nz0 + 0.3);
  tejado(ncx, alto + 0.12, ncz, nx1 - nx0 + 0.5, nz1 - nz0 + 0.6, 2.1, 2);
  // Canecillos de madera bajo el alero: el exterior anuncia la techumbre de madera de dentro.
  for (let x = nx0 + 0.5; x < nx1 - 0.3; x += 0.62)
    for (const z of [nz0 - 0.12, nz1 + 0.12]) pieza(caja, '#6b4a30', x, alto - 0.12, z, 0.12, 0.14, 0.3);
  // Capilla mayor, más baja, a levante.
  bloque(muros, 8, 1.6, -2.35, 2, 7.2, 4);
  esquinas(7, -4.35, 9, -0.35, 0, 5.2);
  pieza(caja, cornisa, 8, 5.26, -2.35, 2.2, 0.14, 4.2);
  tejado(8.05, 5.32, -2.35, 2.5, 4.5, 1.4);
  // Sacristía adosada al norte.
  bloque(muros, 2.5, 1.1, -6.05, 4.4, 6.2, 1.9);
  esquinas(0.3, -7, 4.7, -5.1, 0, 4.1);
  pieza(caja, cornisa, 2.5, 4.16, -6.05, 4.6, 0.12, 2.1);
  tejado(2.5, 4.22, -6.05, 4.8, 2.3, 0.7);
  // Ventanas altas de la nave, recercadas de cantería, y los ojos de buey de los hastiales.
  for (const x of [-3.6, 1.6, 4.8]) {
    pieza(caja, canteria, x, 4.4, nz1 + 0.03, 0.72, 1.3, 0.1);
    ventanas.push([x, 4.4, nz1 + 0.07, 0.44, 1, 0.06]);
  }
  for (const x of [-3, 0.8, 5.6]) {
    pieza(caja, canteria, x, 4.4, nz0 - 0.03, 0.72, 1.3, 0.1);
    ventanas.push([x, 4.4, nz0 - 0.07, 0.44, 1, 0.06]);
  }
  const ojo = new T.TorusGeometry(0.42, 0.1, 5, 12);
  pieza(ojo, canteria, nx0 - 0.04, 5.1, -1.3, 1, 1, 1, 0, Math.PI / 2);
  ventanas.push([nx0 - 0.05, 5.1, -1.3, 0.04, 0.6, 0.6]);
  const arco = new T.TorusGeometry(1, 0.15, 5, 12, Math.PI);
  /** Portada de cantería: pilastras, arco de medio punto, hojas de madera y entablamento. */
  function portada(f: Fachada, u: number, ancho: number, altura: number, remate: boolean) {
    for (const s of [-1, 1]) {
      f.pieza(canteria, u + (s * (ancho / 2 + 0.3)), altura / 2 + 0.3, 0.05, 0.32, altura + 0.6, 0.16);
      f.pieza(canteria, u + (s * (ancho / 2 + 0.3)), altura + 0.7, 0.08, 0.42, 0.14, 0.2);
    }
    f.pieza('#4a3122', u, altura / 2, 0.02, ancho, altura, 0.06);
    f.pieza('#2e1f16', u, altura / 2, 0.06, 0.03, altura, 0.02);
    const [x, z] = f.donde(u, 0.04);
    pieza(arco, canteria, x, f.base + altura, z, ancho / 2, ancho / 2, 1, 0, f.giro);
    pieza(poste, '#4a3122', x, f.base + altura, z, ancho * 0.9, 0.05, ancho * 0.9, f.giro ? 0 : Math.PI / 2, 0, f.giro);
    f.pieza(canteria, u, altura + ancho / 2 + 0.35, 0.06, ancho + 1.3, 0.2, 0.22);
    if (!remate) return;
    // Hornacina sobre el entablamento, entre pináculos, como en las portadas barrocas de cantería.
    f.pieza(canteria, u, altura + ancho / 2 + 1.05, 0.04, 0.9, 1.2, 0.14);
    f.pieza('#3b302a', u, altura + ancho / 2 + 1.0, 0.08, 0.5, 0.8, 0.06);
    f.pieza('#e8e1d2', u, altura + ancho / 2 + 0.95, 0.1, 0.18, 0.56, 0.06);
    for (const s of [-1, 1]) {
      const [px, pz] = f.donde(u + s * (ancho / 2 + 0.3), 0.08);
      pieza(esfera, canteria, px, f.base + altura + ancho / 2 + 0.62, pz, 0.14, 0.2, 0.14);
    }
  }
  portada(fachada(ncx, ncz, (nx1 - nx0) / 2, 0, 'o'), 1.1, 1.5, 2.3, true); // portada principal, a poniente
  // Portada lateral sobre la plaza: el arco apuntado que recuerda la primera iglesia gótica.
  const sur = fachada(ncx, ncz, (nz1 - nz0) / 2, 0, 's');
  for (const s of [-1, 1]) sur.pieza(canteria, -1.25 + s * 0.78, 1.0, 0.05, 0.26, 2, 0.16);
  sur.pieza('#4a3122', -1.25, 1.2, 0.02, 1.3, 2.4, 0.06);
  ojiva(ncx - 1.25, 2, nz1 + 0.06, 1.56, 0.18, true);
  sur.pieza('#4a3122', -1.25, 2.3, 0.02, 0.7, 0.6, 0.05);
  sur.pieza('#b3a998', -1.25, 0.03, 0.35, 2.2, 0.08, 0.6); // umbral de piedra

  // Torre: tres cuerpos con impostas de cantería, campanario con arcos y chapitel de piedra.
  const tx = -5.2,
    tz = -6.5,
    lado = 2.8;
  bloque(muros, tx, 3.5, tz, lado, 11, lado);
  esquinas(tx - lado / 2, tz - lado / 2, tx + lado / 2, tz + lado / 2, 0, 9);
  for (const y of [3.6, 6.8]) pieza(caja, canteria, tx, y, tz, lado + 0.14, 0.16, lado + 0.14);
  pieza(caja, canteria, tx, 9.05, tz, lado + 0.24, 0.2, lado + 0.24);
  for (const frente of ['o', 's', 'n', 'e'] as Frente[]) {
    const cara = fachada(tx, tz, lado / 2, 0, frente);
    // Saeteras en el fuste y, arriba, el hueco de la campana.
    cara.pieza(canteria, 0, 5.2, 0.02, 0.36, 0.8, 0.08);
    cara.luz(0, 5.2, 0.05, 0.16, 0.6, 0.04);
    cara.pieza('#2a2522', 0, 10.15, 0.02, 0.9, 1.5, 0.06);
    const [x, z] = cara.donde(0, 0.04);
    pieza(arco, canteria, x, 10.9, z, 0.47, 0.47, 0.8, 0, cara.giro);
    for (const s of [-1, 1]) cara.pieza(canteria, s * 0.55, 10.15, 0.04, 0.16, 1.5, 0.12);
    const [bx, bz] = cara.donde(0, 0.06);
    pieza(poste, '#8a6a33', bx, 10.2, bz, 0.34, 0.42, 0.1, 0, cara.giro);
  }
  bloque(muros, tx, 10.3, tz, lado, 2.3, lado);
  pieza(caja, canteria, tx, 11.55, tz, lado + 0.3, 0.22, lado + 0.3);
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    pieza(esfera, canteria, tx + sx * 1.35, 11.85, tz + sz * 1.35, 0.16, 0.26, 0.16);
  pieza(piramide, '#8b7e70', tx, 12.55, tz, lado * 0.62, 1.8, lado * 0.62, 0, Math.PI / 4);
  pieza(caja, '#3b3430', tx, 13.75, tz, 0.07, 0.75, 0.07);
  pieza(caja, '#3b3430', tx, 13.85, tz, 0.42, 0.07, 0.07);
  ocupado.push([nx0 - 0.3, -7.9, 9.1, nz1 + 0.6]);

  // --- Casa Santa María: piedra vista, balcón de madera y macetas, frente a la iglesia ---
  const santa = vivienda({ x: -14.4, z: 5.9, w: 7.6, d: 4, h: 5, base: 0, frente: 'e', tinte: '#5b3a24', piedra: true, balcon: true });
  balcon(santa, -2.6, 2.8, 1.4, '#5b3a24');
  for (const u of [-3.2, -2.2, 2.4, 3.2]) {
    const [x, z] = santa.donde(u, 0.3);
    pieza(poste, '#9b5b3a', x, 0.22, z, 0.42, 0.44, 0.42);
    pieza(esfera, u > 0 ? '#5d7f3f' : '#c2485c', x, 0.62, z, 0.36, 0.3, 0.36);
  }
  santa.pieza('#6b4528', 2.3, 2.55, 0.05, 1.5, 0.4, 0.05);
  santa.pieza('#e8dcc0', 2.3, 2.55, 0.08, 1.3, 0.24, 0.02);

  // --- Museo Arqueológico: casa de dos plantas al otro lado del barranco ---
  const museo = vivienda({ x: 31.2, z: 5, w: 7.4, d: 5.4, h: 4.8, base: 0, frente: 'o', tinte: '#2f6b45', esquinas: true });
  museo.pieza(canteria, 0, 1.15, 0.03, 1.5, 2.3, 0.1);
  museo.pieza('#4a3122', 0, 1.0, 0.06, 1.0, 2.0, 0.06);
  museo.pieza('#6b3f26', 2.4, 2.4, 0.06, 1.6, 0.5, 0.05); // cartel pardo de los museos del Cabildo
  museo.pieza('#efe9dc', 2.4, 2.4, 0.09, 1.3, 0.08, 0.02);
  for (const u of [-2.6, 2.6]) ventana(museo, u, 3.6, '#2f6b45');

  // --- El barranco: muros de piedra, lecho de grava, puente de un ojo, palmeras y tarajales ---
  const palmeras: [number, number, number, number][] = [],
    tarajales: [number, number, number][] = [];
  for (let z = -64; z < 60; z += 3.1) {
    if (z > 1 && z < 8) continue; // bajo el puente
    const y = lecho(z);
    if (azar() < 0.55) palmeras.push([CAUCE[0] + 1 + azar() * 7.4, y, z + azar() * 2, 4 + azar() * 3]);
    if (azar() < 0.6) tarajales.push([CAUCE[0] + 1 + azar() * 7.4, y, z + azar() * 2]);
  }
  // El puente: losa sobre un ojo de medio punto, pretiles encalados.
  const yb = lecho(5.25);
  bloque(piedra, (CAUCE[0] + CAUCE[1]) / 2, (yb - 0.1) / 2, 5.25, CAUCE[1] - CAUCE[0], -yb + 0.1, 2.9);
  for (const z of [3.78, 6.72]) {
    pieza(poste, '#2c2620', 17, yb, z, 4.2, 0.05, 4.2, Math.PI / 2);
    pieza(arco, canteria, 17, yb, z, 2.1, 2.1, 0.6);
  }
  pieza(caja, '#9a8f80', 17, -0.06, 5.25, CAUCE[1] - CAUCE[0] + 0.4, 0.12, 2.5);
  for (const z of [3.85, 6.65]) {
    pieza(caja, blanco, 17, 0.32, z, CAUCE[1] - CAUCE[0] + 0.2, 0.64, 0.24);
    pieza(caja, canteria, 17, 0.67, z, CAUCE[1] - CAUCE[0] + 0.3, 0.08, 0.32);
  }
  ocupado.push([12, 3.4, 22, 7.1]);

  // --- Valle arriba: ruinas del convento de San Buenaventura y ermita de San Diego ---
  const yc = 1.6;
  // Muros de mampostería sin techo, con el coronamiento desigual de la ruina.
  function ruina(x0: number, z0: number, x1: number, z1: number, base: number, alto: number, hueco?: [number, number]) {
    const porX = Math.abs(x1 - x0) > Math.abs(z1 - z0),
      largo = porX ? x1 - x0 : z1 - z0;
    for (let a = 0; a < largo - 0.01; a += 0.8) {
      const b = Math.min(largo, a + 0.8),
        m = (a + b) / 2;
      if (hueco && m > hueco[0] && m < hueco[1]) {
        // Sobre la puerta el muro sigue, por encima del arco.
        const hs = alto - 0.3;
        if (porX) bloque(piedra, x0 + m, base + 4.3 + (hs - 4.3) / 2, z0, b - a, hs - 4.3, 0.7);
        else bloque(piedra, x0, base + 4.3 + (hs - 4.3) / 2, z0 + m, 0.7, hs - 4.3, b - a);
        continue;
      }
      // Coronamiento roto en ondas suaves, más bajo hacia las esquinas caídas.
      const borde = Math.max(0, 1.4 - Math.min(m, largo - m)) * 0.7;
      const h = alto - borde - 1.3 * (0.5 + 0.5 * Math.sin(m * 0.62 + x0 * 0.7 + z0)) - azar() * 0.25;
      if (porX) bloque(piedra, x0 + m, base + (h - 1) / 2, z0, b - a + 0.02, h + 1, 0.7);
      else bloque(piedra, x0, base + (h - 1) / 2, z0 + m, 0.7, h + 1, b - a + 0.02);
    }
  }
  ruina(-1.4, -50, 9.4, -50, yc, 5, [4.6, 6.4]); // muro sur, con la puerta
  ruina(-1.4, -57.4, 9.4, -57.4, yc, 5.2); // muro norte
  ruina(-1.4, -57.4, -1.4, -50, yc, 6); // hastial de poniente
  // Puerta del muro sur y gran arco toral que abría a la capilla mayor, en cantería.
  for (const s of [-1, 1]) pieza(caja, canteria, 4 + s * 0.85, yc + 1.3, -50, 0.3, 2.6, 0.8);
  ojiva(4, yc + 2.6, -50, 1.7, 0.8, true);
  for (const s of [-1, 1]) {
    bloque(piedra, 9.4, yc + 2.3, -53.7 + s * 2.6, 0.8, 6.6, 2.2);
    pieza(caja, canteria, 9.4, yc + 1.4, -53.7 + s * 1.5, 0.9, 2.8, 0.3);
  }
  ojiva(9.4, yc + 2.8, -53.7, 3, 0.9, false);
  bloque(piedra, 9.4, yc + 6.1, -53.7, 0.8, 1, 7.3);
  // La capilla mayor, más baja y aún más arruinada.
  ruina(9.8, -56.2, 12, -56.2, yc, 3.6);
  ruina(9.8, -51.2, 12, -51.2, yc, 3.4);
  ruina(12, -56.2, 12, -51.2, yc, 3.2);
  // Piedras caídas en el suelo de la nave y matas que crecen entre ellas.
  for (let i = 0; i < 16; i++) {
    const x = -0.4 + azar() * 9,
      z = -57 + azar() * 6.5;
    if (Math.abs(x - 4) < 1.6 && z > -54) continue;
    pieza(esfera, i % 2 ? '#8f7a60' : '#a08a6c', x, yc + 0.12, z, 0.3 + azar() * 0.3, 0.2, 0.3 + azar() * 0.25, 0, azar() * 3);
  }
  ocupado.push([-2, -58, 14, -49.4]);
  // Ermita de San Diego: blanca, de teja, con espadaña y portada de cantería mirando al convento.
  const ex = -14.2,
    ez = -45.2;
  bloque(muros, ex, yc + 1.2, ez, 5, 4.4, 4);
  esquinas(ex - 2.5, ez - 2, ex + 2.5, ez + 2, yc, yc + 3.4);
  pieza(caja, cornisa, ex, yc + 3.44, ez, 5.2, 0.12, 4.2);
  tejado(ex, yc + 3.5, ez, 5.4, 4.4, 1.3, 2);
  const ermita = fachada(ex, ez, 2.5, yc, 'e');
  for (const s of [-1, 1]) ermita.pieza(canteria, s * 0.62, 1.05, 0.04, 0.22, 2.1, 0.14);
  ermita.pieza('#4a3122', 0, 1, 0.02, 1.0, 2.0, 0.06);
  const [ax, az] = ermita.donde(0, 0.04);
  pieza(arco, canteria, ax, yc + 2.05, az, 0.62, 0.62, 1, 0, ermita.giro);
  // Espadaña sobre el hastial, con su campana.
  ermita.pieza(blanco, 0, 5.5, -0.15, 1.5, 1.9, 0.3);
  ermita.pieza('#2a2522', 0, 5.45, -0.1, 0.56, 0.9, 0.32);
  const [hx, hz] = ermita.donde(0, -0.1);
  pieza(esfera, '#2a2522', hx, yc + 5.9, hz, 0.08, 0.28, 0.28); // remate en arco del hueco de la campana
  ermita.pieza('#8a6a33', 0, 5.35, -0.15, 0.32, 0.42, 0.2);
  for (const s of [-1, 1]) ermita.pieza(canteria, s * 0.75, 6.5, -0.15, 0.2, 0.3, 0.34);
  ermita.pieza(canteria, 0, 6.5, -0.15, 0.6, 0.12, 0.34);
  ocupado.push([ex - 2.8, ez - 2.3, ex + 2.8, ez + 2.3]);
  // Pared de piedra seca a lo largo del camino del convento, del lado de las huertas.
  for (let z = -39; z < -11; z += 1.6) pieza(caja, '#968167', 8.6, calle(9.2, z) + 0.3, z + 0.8, 0.5, 0.75, 1.62);

  // --- Terreno: el valle llano en el fondo y lomas peladas que suben a los lados ---
  const ladera = (x: number, z: number) => {
    const oeste = Math.max(0, -17 - x),
      este = Math.max(0, x - 36),
      norte = Math.max(0, -z - 78),
      sur = Math.max(0, z - 42);
    const subida = oeste * 0.5 + oeste * oeste * 0.011 + este * 0.55 + este * este * 0.012 + norte * 0.4 + sur * 0.35;
    // Lomos y barranquillos que bajan por las laderas.
    const surcos = (Math.sin(x * 0.21 + z * 0.09) * Math.sin(z * 0.17 - x * 0.06) + 0.5 * Math.sin(x * 0.07 - z * 0.13)) * (0.3 + subida * 0.12);
    return -Math.min(0, z) * 0.035 + subida + surcos + 0.25 * Math.sin(x * 0.33 + z * 0.27);
  };
  const tramos = suelos.filter((_, i) => i !== 4).map((s) => s.r);
  const altura = (x: number, z: number): number => {
    if (x > CAUCE[0] && x < CAUCE[1]) return lecho(z);
    let cerca = Infinity,
      camino = 0;
    for (const r of tramos) {
      const cx = Math.min(Math.max(x, r[0]), r[2]),
        cz = Math.min(Math.max(z, r[1]), r[3]),
        d = Math.hypot(x - cx, z - cz);
      if (d < cerca) {
        cerca = d;
        camino = calle(cx, cz);
      }
    }
    const k = Math.min(1, Math.max(0, cerca - 0.9) / 5),
      suave = k * k * (3 - 2 * k);
    return (camino - 0.1) * (1 - suave) + ladera(x, z) * suave;
  };
  const color = new T.Color();
  /** Color de cada faceta: grava en el cauce, huertas en el llano y tierras pardas, ocres y rojizas arriba. */
  function tono(x: number, y: number, z: number) {
    const ruido = Math.sin(x * 0.29 + z * 0.13) + Math.sin(x * 0.08 - z * 0.21) + (azar() - 0.5) * 0.7;
    if (x > CAUCE[0] && x < CAUCE[1]) color.set(ruido > 0.3 ? '#b4a07e' : '#a69276');
    else if (y < 2.4) color.set(ruido > 0.8 ? '#8a7f50' : ruido > -0.4 ? '#9a7656' : '#8d6a4c');
    else {
      const banda = Math.floor((y + ruido * 2.5) / 7);
      color.set(['#94664a', '#a3744f', '#86583e', '#ad8a62', '#7c5240', '#9d7a58'][((banda % 6) + 6) % 6]);
      if (ruido > 1.3) color.set('#6e4a38'); // vetas rojizas del macizo
    }
    return color.multiplyScalar(0.92 + azar() * 0.16);
  }
  {
    const [x0, z0, x1, z1] = [-104, -118, 116, 96],
      paso = 1.8;
    const nx = Math.ceil((x1 - x0) / paso),
      nz = Math.ceil((z1 - z0) / paso),
      fila = nx + 1;
    const p: T.Vector3[] = [];
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = x0 + (i + (azar() - 0.5) * 0.5) * paso,
          z = z0 + (j + (azar() - 0.5) * 0.5) * paso;
        p.push(new T.Vector3(x, altura(x, z), z));
      }
    const vertices: number[] = [],
      colores: number[] = [];
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const a = j * fila + i,
          b = a + 1,
          c = a + fila,
          d = c + 1;
        const tri = (i + j) % 2 ? [a, c, b, b, c, d] : [a, c, d, a, d, b];
        for (let k = 0; k < 6; k += 3) {
          const [u, v, w] = [p[tri[k]], p[tri[k + 1]], p[tri[k + 2]]];
          tono((u.x + v.x + w.x) / 3, (u.y + v.y + w.y) / 3, (u.z + v.z + w.z) / 3);
          for (const q of [u, v, w]) {
            vertices.push(q.x, q.y, q.z);
            colores.push(color.r, color.g, color.b);
          }
        }
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
    geo.computeVertexNormals();
    const tierra = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, map: cal.map });
    superficie(geo, tierra, 0, 0, 0, 1, 1, 1, 6);
    geo.dispose();
  }
  // Muros del cauce, de mampostería, desde el lecho hasta el borde de cada orilla.
  for (let z = -66; z < 62; z += 2) {
    if (z > 2.6 && z < 7.6) continue; // el puente
    for (const x of CAUCE) {
      const fondo = lecho(z + 1) - 0.3,
        borde = altura(x + (x < 17 ? -0.6 : 0.6), z + 1) + 0.25;
      bloque(piedra, x, (fondo + borde) / 2, z + 1, 0.6, borde - fondo, 2.02);
    }
  }
  // Grava y cantos rodados en el lecho.
  for (let i = 0; i < 70; i++) {
    const x = CAUCE[0] + 0.6 + azar() * 8.2,
      z = -64 + azar() * 124;
    pieza(esfera, i % 3 ? '#9b8e7e' : '#7d736a', x, lecho(z) + 0.08, z, 0.25 + azar() * 0.3, 0.16, 0.22 + azar() * 0.3, 0, azar() * 3);
  }

  // --- Plantas: palmeras canarias, tarajales, tuneras y aulagas ---
  const hoja = (() => {
    const a = new T.BoxGeometry(0.5, 0.04, 1.2).rotateX(-0.31).translate(0, 0.17, 0.55),
      b = new T.BoxGeometry(0.36, 0.04, 1.3).rotateX(0.66).translate(0, -0.1, 1.62);
    const g = mergeGeometries([a, b]);
    a.dispose();
    b.dispose();
    return g;
  })();
  function palmera(x: number, y: number, z: number, h: number) {
    const ladeo = (azar() - 0.5) * 0.24,
      giro = azar() * 6;
    for (let j = 0; j < 8; j++)
      pieza(poste, j % 2 ? '#8f7150' : '#7d6146', x + ladeo * h * (j / 8) ** 2, y + (h * (j + 0.5)) / 8, z, 0.44 - j * 0.02, h / 8 + 0.03, 0.46 - j * 0.02);
    const cx = x + ladeo * h,
      cy = y + h;
    pieza(esfera, '#7a6a3a', cx, cy, z, 0.46, 0.38, 0.46);
    for (let k = 0; k < 13; k++) {
      const a = giro + (k * Math.PI * 2) / 13,
        s = 0.95 + (k % 3) * 0.12;
      pieza(hoja, k % 2 ? '#4d7a3c' : '#5f8a45', cx, cy + 0.1, z, s, s, s, 0, a, 0);
    }
  }
  function tarajal(x: number, y: number, z: number) {
    const h = 1.6 + azar() * 1.2,
      lean = (azar() - 0.5) * 0.5;
    pieza(poste, '#6a5644', x + lean * 0.5, y + h / 2, z, 0.22, h, 0.22, 0, 0, lean);
    for (let k = 0; k < 6; k++) {
      const a = azar() * 6.3,
        r = 0.4 + azar() * 0.6;
      pieza(esfera, k % 2 ? '#8b9a7c' : '#7c8b6e', x + lean * h * 0.5 + Math.cos(a) * r, y + h + azar() * 0.7, z + Math.sin(a) * r, 0.9, 0.62, 0.9, 0, a);
    }
  }
  const tunera = (x: number, y: number, z: number) => {
    for (let k = 0; k < 6; k++)
      pieza(esfera, '#6f8a4a', x + (azar() - 0.5) * 0.9, y + 0.35 + k * 0.26, z + (azar() - 0.5) * 0.5, 0.36, 0.42, 0.1, 0, azar() * 3);
  };
  for (const [x, y, z, h] of palmeras) palmera(x, y, z, h);
  for (const [x, y, z] of tarajales) tarajal(x, y, z);
  // Palmeras de la plaza, de las huertas y de las orillas, como las que se ven en la ortofoto.
  for (const [x, z, h] of [
    [8.2, 0.5, 6.4],
    [26.6, 13, 6],
    [7.6, -36, 5.2],
    [-12, -38.6, 6.2],
    [13.2, -40.6, 6.6],
  ])
    palmera(x, altura(x, z), z, h);
  // Casas sueltas por el fondo del valle y el pie de las laderas.
  for (let i = 0, puestas = 0; i < 600 && puestas < 42; i++) {
    const x = -44 + azar() * 90,
      z = -80 + azar() * 125;
    if (z > 10 && z < 34 && x > -24 && x < 34) continue; // al sur del pueblo, entre la cámara y la plaza
    if (Math.hypot(x - 2, z + 52) < 24) continue; // el convento queda solo, entre huertas, como en la ortofoto
    const frente: Frente = (['s', 's', 'e', 'o', 'n'] as Frente[])[Math.floor(azar() * 5)];
    const w = 3 + azar(),
      d = 3 + azar() * 0.6;
    const [nx] = NORMAL[frente],
      sx = nx ? d : w,
      sz = nx ? w : d;
    if (!libre([x - sx / 2 - 1, z - sz / 2 - 1, x + sx / 2 + 1, z + sz / 2 + 1])) continue;
    const esquinasH = [altura(x - sx / 2, z - sz / 2), altura(x + sx / 2, z + sz / 2), altura(x - sx / 2, z + sz / 2), altura(x + sx / 2, z - sz / 2)];
    const base = Math.min(...esquinasH);
    if (Math.max(...esquinasH) - base > 1.4) continue;
    vivienda(ficha(frente, x, z, w, d, base));
    const [gx, gz] = [x + (azar() - 0.5) * sx * 1.8, z + (azar() - 0.5) * sz * 1.8];
    if (libre([gx - 0.6, gz - 0.6, gx + 0.6, gz + 0.6])) {
      if (puestas % 3 === 0) palmera(gx, altura(gx, gz), gz, 4 + azar() * 2.5);
      else tunera(gx, altura(gx, gz), gz);
    }
    puestas++;
  }
  // Aulagas y matorral ralo por las laderas; tuneras junto a las paredes de las huertas.
  for (let i = 0; i < 260; i++) {
    const x = -90 + azar() * 190,
      z = -105 + azar() * 185;
    if (!libre([x - 0.6, z - 0.6, x + 0.6, z + 0.6])) continue;
    const y = altura(x, z);
    if (i % 5 === 0 && y < 6) tunera(x, y, z);
    else pieza(esfera, i % 2 ? '#a3a27a' : '#8d8f64', x, y + 0.15, z, 0.45 + azar() * 0.4, 0.35, 0.45 + azar() * 0.35);
  }

  cocer(muros, encalado, 2.6);
  cocer(piedra, mamposteria, 1.6);
  cocer(tejados, teja, 1.85);
  for (const g of [arco, ojo, hoja]) g.dispose();

  // Un pueblo de interior no tiene barcos: los de la maqueta quedan fondeados lejos de la vista.
  return {
    amarres: [
      [0, 0, -400],
      [1, 0, -400],
      [2, 0, -400],
    ],
    enSeco: [],
  };
}
