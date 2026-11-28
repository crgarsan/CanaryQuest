import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Sitio, Taller } from '../maqueta';

type Rect = [number, number, number, number];

const suave = (v: number) => {
  const k = Math.min(1, Math.max(0, v));
  return k * k * (3 - 2 * k);
};
// El Teide queda al suroeste del pueblo: con el plano girado, al fondo y a la derecha.
const TEIDE = { x: 30, z: -60 },
  PICO_VIEJO = { x: 40, z: -57 };
/**
 * Altura del valle de La Orotava, que sube detrás del casco hacia Las Cañadas y el Teide, y del
 * risco de Martiánez, que cierra el pueblo por el este (−x) detrás de los hoteles.
 */
function alturaValle(x: number, z: number) {
  const dentro = -22 - z;
  let y = 0;
  if (dentro > 0) {
    y = dentro * 0.055 + Math.sin(x * 0.37 + z * 0.29) * 0.25 * Math.min(1, dentro / 8);
    // Laderas de Tigaiga (oeste, +x) y de Santa Úrsula (este, −x).
    const lado = Math.abs(x - 6) - 26;
    if (lado > 0) y += lado * 0.13 * Math.min(1, dentro / 14);
    const dT = Math.hypot(x - TEIDE.x, z - TEIDE.z);
    y = Math.max(y, 6.6 - dT * 0.12, 14 - dT * 1.05);
    const dV = Math.hypot(x - PICO_VIEJO.x, z - PICO_VIEJO.z);
    y = Math.max(y, 8.6 - dV * 0.45 - Math.max(0, 1.4 - dV) * 0.8);
    y *= Math.min(1, dentro / 3);
  }
  const risco = (6.5 + Math.sin(x * 0.5) * 0.8) * suave((-12.5 - z) / 3) * suave((-46 - x) / 5);
  return Math.max(y, risco) - 0.06;
}

/**
 * Puerto de la Cruz (Tenerife): el casco y la orilla, trazados sobre la ortofoto PNOA y comprimidos a
 * escala de maqueta, más los extremos que los centros. Está girado media vuelta: el norte real (el mar)
 * apunta a +z y el oeste a +x, para que la cámara, que mira hacia −z, tenga el Teide al fondo. De
 * derecha a izquierda (de oeste a este): la playa Jardín con el castillo de San Felipe sobre la arena,
 * la explanada del dique, el muelle pesquero con sus barcas, la Casa de la Aduana, la plaza de Europa
 * con el Ayuntamiento, el paseo de San Telmo con su ermita y el Lago Martiánez. Tierra adentro, la
 * plaza del Charco con sus laureles de Indias, la calle Quintana y la iglesia de la Peña de Francia.
 * Las zonas pisables están en `PUEBLOS['puerto-de-la-cruz'].plano.suelos`.
 */
export function trazarPuertoDeLaCruz(t: Taller): Sitio {
  const { pieza, superficie, azar, ventanas, farol } = t;
  const { caja, esfera, poste, piramide } = t.formas;
  const { cal, adoquin, basalto, teja } = t.materiales;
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
  const cilindro = new T.CylinderGeometry(1, 1, 1, 20);
  // Prisma triangular con un vértice hacia +z: la proa de las barcas.
  const proa = new T.CylinderGeometry(1, 1, 1, 3);
  const bola = new T.SphereGeometry(1, 9, 6);
  const cupula = new T.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2);
  const arco = new T.CylinderGeometry(0.5, 0.5, 1, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2);

  const cornisa = '#f2ece0',
    canteria = '#5d5750',
    zocalo = '#6b645c',
    madera = '#5b3b27',
    hierro = '#2b2d2c',
    lava = '#3a3431',
    blanco = '#f6f3ec';
  // Fachadas del casco: cal blanca y crema, almagre, ocre, azul y verde claros.
  const paleta = ['#f4efe4', '#f1e2bf', '#e6c46c', '#d98c5f', '#9fbcd0', '#c75b48', '#a9c39a', '#e8a87c', '#f4efe4', '#d8bd92'];
  const carpinterias = ['#3d5a3c', '#5b3b27', '#2f4a5e', '#6b3326', '#2e6b55'];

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
  /** Tejado a cuatro aguas; con `dosAguas`, a dos con testeros del color `hastial`. */
  function tejado(x: number, y: number, z: number, w: number, d: number, alto: number, hastial?: string) {
    const largo = w >= d,
      L = Math.max(w, d) / 2,
      S = Math.min(w, d) / 2,
      r = hastial ? L : Math.max(0, L - S);
    const p = (l: number, h: number, s: number) => (largo ? [x + l, y + h, z + s] : [x + s, y + h, z + l]);
    const faldones = [
      ...[p(-L, 0, S), p(L, 0, S), p(r, alto, 0), p(-L, 0, S), p(r, alto, 0), p(-r, alto, 0)],
      ...[p(L, 0, -S), p(-L, 0, -S), p(-r, alto, 0), p(L, 0, -S), p(-r, alto, 0), p(r, alto, 0)],
    ];
    const testeros = [p(L, 0, S), p(L, 0, -S), p(r, alto, 0), p(-L, 0, -S), p(-L, 0, S), p(-r, alto, 0)];
    if (hastial) {
      tejados.push(triangulos(faldones));
      lista(hastial).push(triangulos(testeros));
    } else tejados.push(triangulos([...faldones, ...testeros]));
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

  /** Plano de una fachada: `u` corre a lo largo de ella, `v` sale a la calle, `y` sube. Giro 0 mira a +z. */
  const euler = new T.Euler(),
    local = new T.Euler(),
    cuaternion = new T.Quaternion();
  function frente(cx: number, cz: number, giro: number) {
    const c = Math.cos(giro),
      s = Math.sin(giro),
      deLado = Math.abs(s) > 0.5;
    const en = (u: number, v: number) => [cx + u * c + v * s, cz - u * s + v * c];
    return {
      d(forma: T.BufferGeometry, color: string, u: number, y: number, v: number, w: number, h: number, f: number, rx = 0, rz = 0) {
        const [x, z] = en(u, v);
        euler.setFromQuaternion(cuaternion.setFromEuler(local.set(rx, giro, rz, 'YXZ')), 'XYZ');
        pieza(forma, color, x, y, z, w, h, f, euler.x, euler.y, euler.z);
      },
      luz(u: number, y: number, v: number, w: number, h: number, f = 0.05) {
        const [x, z] = en(u, v);
        ventanas.push(deLado ? [x, y, z, f, h, w] : [x, y, z, w, h, f]);
      },
    };
  }
  type Frente = ReturnType<typeof frente>;

  // --- La casa portuense: cal de color, zócalo, teja y huecos con carpintería de tea pintada ---
  function ventana(p: Frente, u: number, y: number, carp: string) {
    p.d(caja, cornisa, u, y, 0.02, 0.76, 1.04, 0.06);
    if (azar() > 0.45) p.luz(u, y + 0.02, 0.055, 0.5, 0.8);
    else p.d(caja, '#3a3632', u, y + 0.02, 0.055, 0.5, 0.8, 0.03);
    p.d(caja, carp, u, y + 0.02, 0.075, 0.04, 0.82, 0.03);
    p.d(caja, carp, u, y - 0.2, 0.075, 0.52, 0.4, 0.03);
  }
  /** Balcón canario abierto: suelo sobre canes, balaustres de tea y pasamanos. */
  function balcon(p: Frente, u: number, y0: number, ancho: number) {
    const v = 0.5;
    p.d(caja, madera, u, y0, v / 2 + 0.03, ancho + 0.1, 0.09, v + 0.06);
    for (let i = 0; i <= 4; i++) p.d(caja, madera, u - ancho / 2 + (i * ancho) / 4, y0 - 0.12, 0.26, 0.07, 0.14, 0.46);
    const n = Math.max(6, Math.round(ancho / 0.18));
    for (let i = 0; i <= n; i++) p.d(poste, madera, u - ancho / 2 + (i * ancho) / n, y0 + 0.3, v, 0.045, 0.5, 0.045);
    p.d(caja, madera, u, y0 + 0.58, v, ancho + 0.08, 0.07, 0.08);
    for (const s of [-1, 1]) p.d(caja, madera, u + (s * ancho) / 2, y0 + 0.58, v / 2, 0.07, 0.07, v);
  }
  function casa(r: Rect, alto: number, giro: number, color: string, conBalcon: boolean) {
    const [x0, z0, x1, z1] = r,
      cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2,
      w = x1 - x0,
      d = z1 - z0;
    muro(color, cx, alto / 2, cz, w, alto, d);
    pieza(caja, zocalo, cx, 0.22, cz, w + 0.04, 0.44, d + 0.04);
    pieza(caja, cornisa, cx, alto - 0.07, cz, w + 0.08, 0.14, d + 0.08);
    if (azar() < 0.78) tejado(cx, alto, cz, w + 0.34, d + 0.34, Math.min(w, d) * 0.3);
    else {
      // Azotea con pretil y algún tendedero.
      pieza(caja, '#cfc6b6', cx, alto + 0.04, cz, w - 0.1, 0.08, d - 0.1);
      for (const s of [-1, 1]) {
        pieza(caja, color, cx, alto + 0.2, cz + (s * d) / 2, w, 0.3, 0.12);
        pieza(caja, color, cx + (s * w) / 2, alto + 0.2, cz, 0.12, 0.3, d);
      }
    }
    const deLado = Math.abs(Math.sin(giro)) > 0.5,
      ancho = deLado ? d : w,
      fondo = deLado ? w : d;
    const p = frente(cx + (Math.sin(giro) * fondo) / 2, cz + (Math.cos(giro) * fondo) / 2, giro);
    const carp = elige(carpinterias);
    const plantas = alto > 5.1 ? 3 : alto > 3.3 ? 2 : 1,
      ancha = ancho >= 3.3;
    const huecos = ancha ? [-ancho * 0.28, ancho * 0.28] : [ancho * 0.2];
    const pu = ancha ? 0 : -ancho * 0.22;
    p.d(caja, cornisa, pu, 1.02, 0.02, 0.96, 2.04, 0.06);
    p.d(caja, carp, pu, 0.96, 0.06, 0.72, 1.88, 0.04);
    for (const u of huecos) if (Math.abs(u - pu) > 0.7) ventana(p, u, 1.3, carp);
    for (let k = 1; k < plantas; k++) {
      const y = 1.3 + k * 1.7;
      const huecosAltos = ancha ? huecos : [pu, ...huecos];
      if (conBalcon && k === 1) {
        balcon(p, 0, y - 0.72, ancho * 0.72);
        for (const u of huecosAltos) {
          p.d(caja, cornisa, u, y - 0.05, 0.02, 0.76, 1.36, 0.06);
          p.luz(u, y - 0.05, 0.055, 0.52, 1.16);
          p.d(caja, carp, u, y - 0.05, 0.075, 0.04, 1.18, 0.03);
        }
      } else for (const u of huecosAltos) ventana(p, u, y, carp);
    }
  }
  /** Hilera de casas entre medianeras, con la fachada hacia `giro`. */
  function fila([x0, z0, x1, z1]: Rect, giro: number, bajo: number, altoMax: number, balcones = 0.35) {
    const largoX = Math.abs(Math.sin(giro)) < 0.5;
    const a0 = largoX ? x0 : z0,
      a1 = largoX ? x1 : z1;
    for (let a = a0; a1 - a > 1.6; ) {
      let w = 2.7 + azar() * 1.6;
      if (a1 - a - w < 2.3) w = a1 - a;
      const r: Rect = largoX ? [a, z0, a + w, z1] : [x0, a, x1, a + w];
      casa(r, bajo + azar() * (altoMax - bajo), giro, elige(paleta), azar() < balcones);
      a += w;
    }
  }
  /** Manzana de dos hileras espalda con espalda: una mira a +z y la otra a −z. */
  function manzana([x0, z0, x1, z1]: Rect, bajo = 3.4, alto = 5) {
    const medio = (z0 + z1) / 2;
    fila([x0, medio, x1, z1], 0, bajo, alto);
    fila([x0, z0, x1, medio], Math.PI, bajo, alto);
  }
  /** Bloque de apartamentos u hotel: cal blanca, terrazas corridas y ventanales. */
  function hotel([x0, z0, x1, z1]: Rect, alto: number, base = 0, tinte = blanco) {
    const cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2,
      w = x1 - x0,
      d = z1 - z0;
    muro(tinte, cx, base + alto / 2, cz, w, alto, d);
    pieza(caja, '#cfc6b6', cx, base + alto + 0.05, cz, w + 0.1, 0.1, d + 0.1);
    for (let y = base + 1.6; y < base + alto - 0.4; y += 1.5) {
      pieza(caja, tinte, cx, y - 0.5, z1 + 0.35, w - 0.3, 0.1, 0.7);
      pieza(caja, '#8fb6c4', cx, y - 0.2, z1 + 0.68, w - 0.3, 0.5, 0.04);
      for (let x = x0 + 0.9; x < x1 - 0.5; x += 1.3) ventanas.push([x, y, z1 + 0.03, 0.7, 0.75, 0.05]);
    }
  }
  function laurel(x: number, z: number, r: number) {
    // Laurel de Indias: tronco gris y raíces, copa ancha, densa y oscura.
    pieza(poste, '#7d776c', x, 1.8, z, 0.6, 3.6, 0.6);
    for (let i = 0; i < 4; i++) {
      const a = i * 1.6 + 0.3;
      pieza(poste, '#857e72', x + Math.cos(a) * 0.4, 0.4, z + Math.sin(a) * 0.4, 0.22, 0.8, 0.22, Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4);
    }
    for (let i = 0; i < 11; i++) {
      const a = i * 2.3,
        k = i ? r * (0.45 + (i % 3) * 0.12) : 0;
      pieza(bola, ['#2c5230', '#365f36', '#3f6b3a'][i % 3], x + Math.cos(a) * k, 4.3 + (i % 3) * 0.35, z + Math.sin(a) * k, r * 0.62, r * 0.42, r * 0.62);
    }
  }
  function banco(x: number, z: number, giro: number) {
    const p = frente(x, z, giro);
    p.d(caja, '#6e5038', 0, 0.45, 0, 1.4, 0.07, 0.4);
    p.d(caja, '#6e5038', 0, 0.72, -0.18, 1.4, 0.3, 0.06);
    for (const u of [-0.58, 0.58]) p.d(caja, hierro, u, 0.38, 0, 0.07, 0.52, 0.42);
  }
  /** Barquillo canario de colores, varado sobre sus calzos. */
  function barquillo(x: number, z: number, giro: number, casco: string, franja: string, y = 0) {
    const p = frente(x, z, giro);
    p.d(caja, casco, 0, y + 0.42, 0, 0.9, 0.48, 1.9);
    p.d(proa, casco, 0, y + 0.42, 1.4, 0.52, 0.48, 0.9);
    p.d(caja, franja, 0, y + 0.62, 0, 0.94, 0.1, 1.94);
    p.d(proa, franja, 0, y + 0.62, 1.42, 0.545, 0.1, 0.94);
    p.d(caja, '#e8e0cc', 0, y + 0.67, 0, 0.74, 0.04, 1.8);
    p.d(caja, madera, 0, y + 0.7, 0.2, 0.74, 0.05, 0.16);
    p.d(caja, '#2a2522', 0, y + 0.16, -0.6, 1, 0.16, 0.18);
    p.d(caja, '#2a2522', 0, y + 0.16, 0.6, 1, 0.16, 0.18);
  }
  /** Bolos y lajas de lava con su espuma, apenas sobre el agua. */
  function rocas([x0, z0, x1, z1]: Rect, n: number, espuma = true) {
    for (let i = 0; i < n; i++) {
      const x = x0 + azar() * (x1 - x0),
        z = z0 + azar() * (z1 - z0),
        r = 0.4 + azar() * 0.8;
      pieza(esfera, azar() > 0.5 ? lava : '#4a423e', x, -0.75 + azar() * 0.45, z, r * 1.3, r * 0.6, r, 0, azar() * 3);
      if (espuma && i % 3 === 0) pieza(esfera, '#f1f4f1', x + (azar() - 0.5), -0.8, z + 0.6, 0.7 + azar() * 0.6, 0.05, 0.25, 0, azar());
    }
  }

  // --- Suelo del casco y losas de la orilla ---
  pieza(caja, '#8b857b', 0, -0.47, -12, 146, 0.94, 24); // el casco, hasta el pie del valle
  pieza(caja, '#7e776d', -2.25, -0.47, 1.25, 132.5, 0.94, 2.5); // la orilla
  pieza(caja, '#837b70', 18.75, -0.47, 6.75, 38.5, 0.94, 8.5); // explanada del dique
  pieza(caja, '#5f5a54', -22, -0.47, 8.25, 24, 0.94, 11.5); // plaza de Europa, sobre su muralla
  pieza(caja, '#6f675f', -8.75, -0.47, 8.25, 2.5, 0.94, 11.5); // espigón viejo
  // Losa blanca del Lago Martiánez, con el hueco del lago (x −67…−59, z 6…18).
  for (const [x0, z0, x1, z1] of [
    [-68.5, 2.5, -52, 6],
    [-68.5, 18, -52, 20],
    [-68.5, 6, -67, 18],
    [-59, 6, -52, 18],
  ])
    pieza(caja, '#dedad2', (x0 + x1) / 2, -0.47, (z0 + z1) / 2, x1 - x0, 0.94, z1 - z0);
  pieza(caja, '#cfd8d4', -63, -0.62, 12, 8, 0.4, 12); // fondo del lago
  superficie(caja, adoquin, -2.25, -0.035, 1.25, 132.5, 0.1, 2.5, 3.4);
  superficie(caja, tenido(cal, '#77736e'), 18, -0.03, 6.75, 37, 0.08, 8.5, 5);
  superficie(caja, tenido(basalto, '#77716b'), -20, -0.03, 8, 20, 0.08, 11, 3);
  superficie(caja, tenido(adoquin, '#a89886'), -8.75, -0.03, 8.25, 2.5, 0.08, 11.5, 2.6);
  // Calles y plazas del casco, de adoquín y de losas claras.
  for (const [x0, z0, x1, z1] of [
    [-5, -6, -3, 0],
    [4, -6, 6, 0],
    [-24, -9, -6, -7],
    [-24, -3, -22, 0],
    [6, -10, 30, -8],
    [28, -8, 30, 0],
  ])
    superficie(caja, adoquin, (x0 + x1) / 2, -0.03, (z0 + z1) / 2, x1 - x0, 0.08, z1 - z0, 3.4);
  for (const [x0, z0, x1, z1] of [
    [-6, -18, 6, -6],
    [-30, -14, -22, -3],
  ])
    superficie(caja, tenido(cal, '#d9d0c0'), (x0 + x1) / 2, -0.025, (z0 + z1) / 2, x1 - x0, 0.08, z1 - z0, 2);
  // Pretil blanco de la orilla y del Lago, donde la tierra da al mar.
  for (const [x0, x1] of [
    [-52, -34],
    [36, 38],
  ]) {
    pieza(caja, blanco, (x0 + x1) / 2, 0.3, 2.42, x1 - x0, 0.6, 0.16);
    pieza(caja, '#d8d2c6', (x0 + x1) / 2, 0.63, 2.42, x1 - x0 + 0.05, 0.06, 0.26);
  }
  // Farolas de la orilla y de las plazas.
  for (let x = -66; x <= 62; x += 7) if (Math.abs(x + 3) > 2) farol(x, 0.25);
  for (const [x, z] of [
    [-5.7, -6.7],
    [5.7, -17.3],
    [-29.4, -3.6],
    [-12, 12.9],
    [-28.6, 12.9],
    [-9.7, 13.5],
  ])
    farol(x, z);

  // --- Playa Jardín: arena negra, jardines de lava y palmeras, y el castillo de San Felipe ---
  {
    const largo = Math.hypot(8, 0.85),
      giro = Math.atan2(0.85, 8);
    pieza(caja, '#2e2a28', 51, -0.425 - 0.3 * Math.cos(giro), 6.5 - 0.3 * Math.sin(giro), 26, 0.6, largo, giro);
    // Granos y conchas: puntos de arena gris que dan textura.
    for (let i = 0; i < 160; i++) {
      const x = 38.5 + azar() * 25,
        z = 2.7 + azar() * 7;
      pieza(caja, azar() > 0.5 ? '#45403c' : '#24201e', x, -0.1 * (z - 2.5) + 0.01, z, 0.3, 0.02, 0.2, 0, azar() * 3);
    }
    for (let i = 0; i < 40; i++)
      pieza(esfera, '#f1f4f1', 38 + azar() * 26, -0.82, 10 + azar() * 1.2, 0.8 + azar() * 0.8, 0.05, 0.28, 0, azar() * 0.4);
    // Sombrillas y hamacas.
    for (let k = 0; k < 6; k++) {
      const x = 52 + k * 2,
        z = 4 + (k % 2) * 1.6,
        y = -0.1 * (z - 2.5);
      pieza(poste, '#e9e4d8', x, y + 0.8, z, 0.05, 1.6, 0.05);
      pieza(cupula, k % 2 ? '#e8c25a' : '#2f8f8f', x, y + 1.55, z, 0.85, 0.32, 0.85);
      pieza(caja, '#f1ede4', x + 0.5, y + 0.12, z + 0.4, 0.5, 0.06, 1.3, 0.1);
    }
    // Jardines de Manrique entre el paseo y las casas: parterres de lava con plantas y flores.
    pieza(caja, '#4f4743', 51, 0.05, -3, 26, 0.1, 6);
    for (let i = 0; i < 130; i++) {
      const x = 38.5 + azar() * 25,
        z = -5.6 + azar() * 5;
      const r = 0.3 + azar() * 0.5;
      pieza(esfera, ['#3e6b3c', '#58823f', '#2f5a3a', '#c3407a', '#e48a3a'][i % 5], x, 0.3 + r * 0.4, z, r, r * 0.8, r);
    }
    for (let i = 0; i < 30; i++)
      pieza(esfera, lava, 38.5 + azar() * 25, 0.15, -5.8 + azar() * 5.4, 0.6, 0.45, 0.5, 0, azar() * 3);
    // Muro bajo del jardín, de piedra negra.
    pieza(caja, lava, 51, 0.25, -0.15, 26, 0.5, 0.3);
    // Punta de rocas al oeste, camino de Punta Brava.
    rocas([63, 0, 72, 10], 60);
    rocas([36, 2.5, 38.2, 11], 18);

    // Castillo de San Felipe: fuerte cuadrado de piedra con garitas en las esquinas y su portada.
    const cx = 46.5,
      cz = 5.5,
      piedra = tenido(basalto, '#a29e94');
    pieza(caja, '#4a4440', cx, -0.3, cz, 6, 0.9, 6);
    superficie(caja, piedra, cx, 1.25, cz, 5.2, 2.5, 5.2, 2.2);
    pieza(caja, '#d8cfbd', cx, 2.55, cz, 5.4, 0.12, 5.4);
    for (let i = 0; i < 8; i++)
      for (const s of [-1, 1]) {
        const k = -2.25 + i * 0.64;
        pieza(caja, '#8a7e70', cx + k, 2.85, cz + s * 2.52, 0.4, 0.5, 0.25);
        pieza(caja, '#8a7e70', cx + s * 2.52, 2.85, cz + k, 0.25, 0.5, 0.4);
      }
    for (const [sx, sz] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]) {
      const gx = cx + sx * 2.6,
        gz = cz + sz * 2.6;
      pieza(cilindro, '#9a8e7f', gx, 2.6, gz, 0.42, 1.2, 0.42);
      pieza(cupula, '#9a8e7f', gx, 3.2, gz, 0.44, 0.4, 0.44);
      pieza(caja, '#2a2522', gx + sx * 0.3, 2.65, gz + sz * 0.3, 0.12, 0.3, 0.12);
    }
    // Casa del castellano dentro del recinto, de teja.
    muro('#efe6d2', cx + 0.6, 3.2, cz + 0.3, 3, 1.3, 2.6);
    tejado(cx + 0.6, 3.85, cz + 0.3, 3.3, 2.9, 0.8);
    // Portada hacia el paseo: arco de cantería, escudo y puerta de tea.
    const pf = frente(cx, cz - 2.62, Math.PI);
    pf.d(caja, canteria, 0, 1.05, 0, 1.6, 2.1, 0.1);
    pf.d(arco, canteria, 0, 2.1, 0, 1.6, 0.8, 0.1);
    pf.d(caja, '#4b3524', 0, 0.95, 0.04, 1.1, 1.85, 0.06);
    pf.d(caja, '#cdbf9f', 0, 2.75, 0.03, 0.6, 0.7, 0.06);
    for (let k = -1; k <= 1; k++) pf.d(caja, '#a88f5c', k * 0.14, 2.75, 0.07, 0.08, 0.4, 0.03);
    // Escalinata del paseo a la puerta.
    for (let k = 0; k < 3; k++) pieza(caja, '#9a948a', cx, 0.1 - k * 0.12, cz - 2.95 + k * 0.35, 1.8, 0.2, 0.35);
  }

  // --- Explanada del dique: aparcamiento, varadero de las barcas y el dique de bloques ---
  {
    // Coches aparcados en dos filas.
    const coches = ['#c23a2e', '#e8e6e0', '#2f4a6e', '#3b3b3b', '#9aa3ab', '#d8b13a', '#ffffff', '#4f6b3c'];
    for (const z of [4.7, 8.3])
      for (let x = 10.8; x < 33.6; x += 1.45) {
        if (azar() < 0.15) continue;
        const c = elige(coches);
        pieza(caja, c, x, 0.32, z, 0.95, 0.42, 1.25);
        pieza(caja, c, x, 0.68, z + 0.05, 0.85, 0.3, 0.7);
        pieza(caja, '#2b3640', x, 0.68, z + 0.06, 0.88, 0.22, 0.6);
      }
    for (let x = 10.1; x < 34; x += 1.45) for (const z of [4.7, 8.3]) pieza(caja, '#eeeae2', x, 0.02, z, 0.06, 0.02, 1.4);
    // Varadero junto al muelle: barquillos de colores sobre calzos, con el nombre pintado en la proa.
    const colores: [string, string][] = [
      ['#2f6db3', '#f4f1ea'],
      ['#c0392b', '#f1c40f'],
      ['#1e8f6a', '#f4f1ea'],
      ['#f2c230', '#2f6db3'],
      ['#f4f1ea', '#2a9d8f'],
      ['#3b82c4', '#c0392b'],
      ['#f4f1ea', '#c0392b'],
      ['#2e6b55', '#e6c46c'],
    ];
    let i = 0;
    for (const z of [5, 8.1])
      for (let x = 1.2; x < 7.6; x += 1.35) {
        const [casco, franja] = colores[i++ % colores.length];
        barquillo(x, z + (azar() - 0.5) * 0.3, (azar() - 0.5) * 0.25 + (z > 6 ? 0 : Math.PI), casco, franja);
      }
    // Redes y nasas junto a las barcas.
    for (let k = 0; k < 5; k++) pieza(bola, ['#2f7a4f', '#b8463a', '#2a5fa8'][k % 3], 2 + k * 1.3, 0.2, 10.2, 0.45, 0.22, 0.35);
    // Muro de piedra del muelle hacia la dársena.
    pieza(caja, '#6d655c', -0.45, -0.3, 6.75, 0.3, 1.1, 8.5);
    // Dique: espaldón de hormigón y escollera de bloques hacia el mar abierto.
    pieza(caja, '#d2c9ba', 18.5, 0.62, 11.6, 39, 1.35, 0.9);
    pieza(caja, '#e5ddce', 18.5, 1.33, 11.6, 39, 0.1, 1.1);
    const bloques = (x: number, z: number, y: number) => {
      const s = 1 + azar() * 0.25;
      pieza(caja, elige(['#a9a49c', '#9b968f', '#b4afa6']), x, y, z, s, s, s, (azar() - 0.5) * 0.6, (azar() - 0.5) * 0.7, (azar() - 0.5) * 0.6);
    };
    for (let fila = 0; fila < 3; fila++)
      for (let x = -1 + (fila % 2) * 0.6; x < 38; x += 1.25) bloques(x, 12.7 + fila * 1.1, 0.5 - fila * 0.55);
    // El morro del dique se dobla hacia el este y cubre la boca del muelle.
    const [ax, az, bx, bz] = [-1, 11.6, -6, 18.5];
    const giro = Math.atan2(bx - ax, bz - az),
      largo = Math.hypot(bx - ax, bz - az);
    pieza(caja, '#d2c9ba', (ax + bx) / 2, 0.62, (az + bz) / 2, 0.9, 1.35, largo, 0, giro);
    pieza(caja, '#e5ddce', (ax + bx) / 2, 1.33, (az + bz) / 2, 1.1, 0.1, largo, 0, giro);
    for (let k = 0; k <= 8; k++) {
      const f = k / 8,
        x = ax + (bx - ax) * f,
        z = az + (bz - az) * f;
      for (let fila = 0; fila < 2; fila++) bloques(x + 1.2 + fila * 1, z + 0.4 + fila * 0.5, 0.4 - fila * 0.5);
    }
    // Baliza verde en el morro.
    for (let j = 0; j < 4; j++) pieza(poste, j % 2 ? blanco : '#2e8b57', bx, 1.4 + j * 0.55, bz, 0.5 - j * 0.04, 0.55, 0.5 - j * 0.04);
    ventanas.push([bx, 3.7, bz, 0.25, 0.3, 0.25]);
    pieza(piramide, '#2e8b57', bx, 4.05, bz, 0.3, 0.3, 0.3, 0, Math.PI / 4);
  }

  // --- El muelle pesquero: la playita de callaos, el espigón viejo y la Casa de la Aduana ---
  {
    const largo = Math.hypot(3, 0.85),
      giro = Math.atan2(0.85, 3);
    pieza(caja, '#34302d', -4, -0.425 - 0.3 * Math.cos(giro), 4 - 0.3 * Math.sin(giro), 7, 0.6, largo, giro);
    for (let i = 0; i < 70; i++) {
      const x = -7.3 + azar() * 6.6,
        z = 2.6 + azar() * 2.8,
        r = 0.07 + azar() * 0.08;
      pieza(esfera, ['#5d5853', '#77716a', '#46413e'][i % 3], x, -0.28 * (z - 2.5) + r * 0.3, z, r * 1.2, r * 0.6, r);
    }
    barquillo(-6.2, 3.3, 2.9, '#2f6db3', '#f4f1ea', -0.2);
    barquillo(-1.8, 3.2, -2.9, '#c0392b', '#f4f1ea', -0.2);
    // Espigón viejo: piedra, bolardos y la baliza roja de la punta.
    pieza(caja, '#7a6f66', -7.5, -0.3, 8.5, 0.12, 1.1, 11);
    for (let z = 4; z < 14; z += 1.8) {
      pieza(poste, hierro, -7.75, 0.2, z, 0.18, 0.4, 0.18);
      pieza(poste, hierro, -7.75, 0.4, z, 0.24, 0.05, 0.24);
    }
    for (let j = 0; j < 4; j++) pieza(poste, j % 2 ? blanco : '#c23a2e', -8.75, 0.35 + j * 0.55, 13.4, 0.55 - j * 0.04, 0.55, 0.55 - j * 0.04);
    ventanas.push([-8.75, 2.6, 13.4, 0.24, 0.3, 0.24]);
    pieza(piramide, '#c23a2e', -8.75, 2.95, 13.4, 0.28, 0.3, 0.28, 0, Math.PI / 4);
    // Escalera de piedra que baja al agua desde el espigón.
    for (let k = 0; k < 4; k++) pieza(caja, '#8a8077', -7.2 + k * 0.01, -0.15 - k * 0.2, 6 + k * 0.35, 0.5, 0.2, 0.35);

    // Casa de la Aduana: dos plantas de cal blanca, esquinas de cantería, teja y el balcón corrido de
    // tea hacia el muelle.
    const ax = -13.75,
      az = 5.75,
      w = 5.5,
      d = 5.5,
      alto = 4.4;
    muro('#f5f1e8', ax, alto / 2, az, w, alto, d);
    pieza(caja, canteria, ax, 0.25, az, w + 0.05, 0.5, d + 0.05);
    pieza(caja, cornisa, ax, alto - 0.07, az, w + 0.1, 0.14, d + 0.1);
    tejado(ax, alto, az, w + 0.4, d + 0.4, 1.6);
    for (const [sx, sz] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ])
      for (let k = 0, y = 0.5; y < alto - 0.3; k++, y += 0.36)
        pieza(caja, canteria, ax + sx * (w / 2 - 0.1), y + 0.17, az + sz * (d / 2 - 0.1), k % 2 ? 0.26 : 0.4, 0.33, k % 2 ? 0.4 : 0.26);
    for (const giro of [Math.PI / 2, 0]) {
      const p = frente(ax + Math.sin(giro) * (w / 2), az + Math.cos(giro) * (d / 2), giro);
      p.d(caja, canteria, -1.5, 1.05, 0.02, 1.15, 2.1, 0.07);
      p.d(caja, '#3d2a1d', -1.5, 1, 0.06, 0.82, 1.9, 0.04);
      for (const u of [0.2, 1.7]) ventana(p, u, 1.3, '#3d2a1d');
      balcon(p, 0, 2.55, w * 0.86);
      for (const u of [-1.6, 0, 1.6]) {
        p.d(caja, cornisa, u, 3.25, 0.02, 0.76, 1.3, 0.06);
        p.luz(u, 3.25, 0.055, 0.52, 1.1);
        p.d(caja, '#3d2a1d', u, 3.25, 0.075, 0.04, 1.12, 0.03);
      }
      // Tejaroz sobre el balcón.
      p.d(caja, '#a65b3e', 0, 3.98, 0.42, w * 0.9, 0.07, 0.75, 0.3);
    }
  }

  // --- Plaza de Europa: losas de piedra, la rosa de los vientos, cañones al mar y el Ayuntamiento ---
  {
    // Muralla hacia el mar con su pretil y almenas bajas.
    pieza(caja, '#4f4944', -22, 0.35, 13.75, 24, 0.7, 0.5);
    superficie(caja, tenido(basalto, '#5a534d'), -22, -0.5, 14.05, 24, 1, 0.12, 2);
    pieza(caja, '#d9d2c4', -22, 0.73, 13.75, 24.1, 0.08, 0.6);
    pieza(caja, '#4f4944', -33.75, 0.35, 11.5, 0.5, 0.7, 5);
    // Rosa de los vientos de piedra clara y oscura.
    pieza(cilindro, '#d8cfbd', -22, 0.02, 7.5, 3, 0.04, 3);
    pieza(cilindro, '#4d4742', -22, 0.035, 7.5, 2.7, 0.04, 2.7);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4,
        largo = k % 2 ? 1.6 : 2.6;
      pieza(caja, k % 2 ? '#b9ad96' : '#efe6d2', -22 + (Math.sin(a) * largo) / 2, 0.06, 7.5 + (Math.cos(a) * largo) / 2, 0.3, 0.02, largo, 0, a);
    }
    // Cañones de hierro sobre cureñas de madera, apuntando al mar.
    for (const x of [-27, -21, -15]) {
      pieza(caja, '#6b4a32', x, 0.3, 12.6, 0.8, 0.35, 1.2);
      for (const s of [-1, 1]) pieza(cilindro, '#4b3324', x + s * 0.45, 0.32, 12.5, 0.32, 0.12, 0.32, 0, 0, Math.PI / 2);
      pieza(poste, '#2a2b2a', x, 0.62, 13, 0.32, 1.9, 0.32, Math.PI / 2 - 0.08);
      pieza(esfera, '#2a2b2a', x, 0.62, 12.05, 0.22, 0.22, 0.22);
    }
    // Bancos de piedra.
    for (const x of [-26, -18]) banco(x, 4, 0);
    // Ayuntamiento: dos plantas de cal, portada de cantería, balcón y el asta de las banderas.
    const yx = -32,
      yz = 5.75;
    muro('#efe2c4', yx, 2.4, yz, 4, 4.8, 6.5);
    pieza(caja, canteria, yx, 0.3, yz, 4.05, 0.6, 6.55);
    pieza(caja, cornisa, yx, 4.75, yz, 4.15, 0.16, 6.65);
    tejado(yx, 4.8, yz, 4.4, 6.9, 1.3);
    const p = frente(yx + 2, yz, Math.PI / 2);
    p.d(caja, canteria, 0, 1.25, 0.02, 1.5, 2.5, 0.08);
    p.d(caja, '#3d2a1d', 0, 1.1, 0.06, 1, 2.1, 0.04);
    for (const u of [-2.2, 2.2]) ventana(p, u, 1.3, '#3d2a1d');
    balcon(p, 0, 2.6, 2.4);
    for (const u of [-2.2, 0, 2.2]) {
      p.d(caja, cornisa, u, 3.35, 0.02, 0.8, 1.35, 0.06);
      p.luz(u, 3.35, 0.055, 0.54, 1.15);
    }
    pieza(poste, '#d8d8d8', yx + 2.6, 2.3, yz - 2.5, 0.06, 4.6, 0.06);
    pieza(caja, '#c23a2e', yx + 2.6, 4.2, yz - 2.05, 0.03, 0.5, 0.8);
    pieza(caja, '#f2c230', yx + 2.6, 4.2, yz - 2.05, 0.035, 0.18, 0.8);
    // Rocas y espuma al pie de la muralla y de la orilla de San Telmo.
    rocas([-34, 14.2, -10, 16.5], 40);
    rocas([-34.2, 9, -30, 13], 14);
    rocas([-52, 2.6, -34, 6], 70);
    rocas([-52, 2.6, -50.6, 16], 22);
  }

  // --- Plaza del Charco: laureles de Indias, palmeras, la fuente y las terrazas ---
  {
    for (const [x, z, r] of [
      [-3.7, -8.6, 2.8],
      [3.7, -8.5, 2.7],
      [-3.8, -15.6, 3],
      [3.7, -15.6, 2.9],
    ])
      laurel(x, z, r);
    // Fuente de piedra en el centro.
    pieza(cilindro, '#8c8477', 0, 0.25, -12, 1.9, 0.5, 1.9);
    pieza(cilindro, '#4fa3a6', 0, 0.46, -12, 1.65, 0.04, 1.65);
    pieza(cilindro, '#9a9285', 0, 0.8, -12, 0.25, 1.2, 0.25);
    pieza(cilindro, '#9a9285', 0, 1.35, -12, 0.65, 0.12, 0.65);
    pieza(esfera, '#b5d8da', 0, 1.6, -12, 0.15, 0.25, 0.15);
    // Parterres con bordillo y bancos a la sombra.
    for (const [x, z] of [
      [-3.7, -8.6],
      [3.7, -8.5],
      [-3.8, -15.6],
      [3.7, -15.6],
    ])
      pieza(cilindro, '#6d7f4b', x, 0.06, z, 1.2, 0.12, 1.2);
    for (const [x, z, g] of [
      [-5.3, -12, Math.PI / 2],
      [5.3, -12, -Math.PI / 2],
      [0, -7, Math.PI],
      [0, -17, 0],
    ])
      banco(x, z, g);
    // Terrazas de los cafés bajo sombrillas, en el lado de la calle Quintana.
    for (const [x, z] of [
      [-5.2, -7],
      [-5.2, -16.6],
    ]) {
      pieza(poste, '#e9e4d8', x, 1.1, z, 0.05, 2.2, 0.05);
      pieza(piramide, '#e9dcc0', x, 2.25, z, 1.1, 0.4, 1.1, 0, Math.PI / 4);
      for (const s of [-1, 1]) {
        pieza(cilindro, '#f1ede4', x + s * 0.55, 0.7, z + 0.2, 0.3, 0.04, 0.3);
        pieza(poste, '#3b3b3b', x + s * 0.55, 0.35, z + 0.2, 0.04, 0.7, 0.04);
      }
    }
  }

  // --- Iglesia de Nuestra Señora de la Peña de Francia: tres naves de teja y la torre de tres cuerpos ---
  {
    const x0 = -40,
      x1 = -30.5,
      fx = x1,
      cx = (x0 + x1) / 2,
      largo = x1 - x0;
    const naves: [number, number, number][] = [
      [-12, 3, 4.6],
      [-9, 4, 6.2],
      [-6, 2, 4.6],
    ];
    for (const [z, d, h] of naves) {
      muro('#f6f2ea', cx, h / 2, z, largo, h, d);
      pieza(caja, canteria, cx, 0.3, z, largo + 0.04, 0.6, d + 0.04);
      pieza(caja, cornisa, cx, h - 0.08, z, largo + 0.1, 0.16, d + 0.1);
      tejado(cx, h, z, largo + 0.3, d + 0.3, d * 0.3, '#f6f2ea');
    }
    // Esquinas de cantería de la fachada.
    for (const z of [-13.5, -10.5, -7.5, -5]) for (let y = 0.6; y < (Math.abs(z + 9) < 2 ? 6 : 4.4); y += 0.5) pieza(caja, canteria, fx, y + 0.22, z, 0.22, 0.44, 0.34);
    // Fachada a poniente: portada de cantería con arco y frontón, hornacina y óculo.
    const p = frente(fx + 0.01, -9, Math.PI / 2);
    p.d(caja, canteria, 0, 1.45, 0.02, 2.2, 2.9, 0.12);
    p.d(caja, '#4b3524', 0, 1.15, 0.08, 1.3, 2.3, 0.05);
    p.d(arco, '#4b3524', 0, 2.3, 0.08, 1.3, 0.7, 0.05);
    p.d(caja, canteria, 0, 3.05, 0.06, 2.6, 0.18, 0.18);
    p.d(caja, canteria, 0, 3.55, 0.04, 0.8, 0.9, 0.08);
    p.d(caja, '#3b4a5a', 0, 3.55, 0.08, 0.5, 0.65, 0.04);
    p.d(cilindro, canteria, 0, 4.8, 0.04, 0.8, 0.08, 0.8, Math.PI / 2);
    p.luz(0, 4.8, 0.09, 0.5, 0.5);
    for (const u of [-3, 3]) {
      p.d(caja, canteria, u, 1.2, 0.02, 1.1, 2.4, 0.08);
      p.d(caja, '#4b3524', u, 1.1, 0.06, 0.8, 2.1, 0.04);
    }
    // La torre, adosada al comienzo de la nave del norte (hacia el mar): tres cuerpos que se estrechan.
    const tx = x1 - 1.1,
      tz = -3.8;
    const cuerpos: [number, number, number][] = [
      [2.3, 0, 6.4],
      [1.95, 6.4, 2.4],
      [1.6, 8.8, 2],
    ];
    for (const [a, y0, h] of cuerpos) {
      muro('#f6f2ea', tx, y0 + h / 2, tz, a, h, a);
      pieza(caja, canteria, tx, y0 + h - 0.08, tz, a + 0.2, 0.16, a + 0.2);
      for (const [sx, sz] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ])
        pieza(caja, canteria, tx + (sx * a) / 2, y0 + h / 2, tz + (sz * a) / 2, 0.2, h - 0.1, 0.2);
    }
    pieza(caja, canteria, tx, 0.3, tz, 2.35, 0.6, 2.35);
    // Huecos de las campanas en el segundo cuerpo y reloj en el primero.
    for (let k = 0; k < 4; k++) {
      const g = (k * Math.PI) / 2,
        q = frente(tx + Math.sin(g) * 0.99, tz + Math.cos(g) * 0.99, g);
      q.d(caja, '#2a2522', 0, 7.5, 0.01, 0.75, 1.1, 0.04);
      q.d(arco, '#2a2522', 0, 8.05, 0.01, 0.75, 0.4, 0.04);
      q.d(esfera, '#a07a3a', 0, 7.45, -0.2, 0.22, 0.28, 0.22);
      const r = frente(tx + Math.sin(g) * 0.81, tz + Math.cos(g) * 0.81, g);
      r.d(caja, '#2a2522', 0, 9.75, 0.01, 0.5, 0.9, 0.04);
      if (k === 1) {
        const s = frente(tx + Math.sin(g) * 1.16, tz + Math.cos(g) * 1.16, g);
        s.d(cilindro, '#f1ece0', 0, 5.4, 0.02, 0.7, 0.05, 0.7, Math.PI / 2);
        s.d(caja, '#2a2522', 0, 5.5, 0.06, 0.04, 0.3, 0.02);
        s.d(caja, '#2a2522', 0.08, 5.4, 0.06, 0.2, 0.04, 0.02);
      }
    }
    pieza(piramide, '#a65b3e', tx, 11.3, tz, 1.3, 0.9, 1.3, 0, Math.PI / 4);
    pieza(caja, hierro, tx, 12.05, tz, 0.05, 0.7, 0.05);
    pieza(caja, hierro, tx, 12.15, tz, 0.35, 0.05, 0.05);

    // Plaza de la Iglesia: parterres con flores y la fuente.
    for (const [x, z] of [
      [-26, -12],
      [-26, -5],
    ]) {
      pieza(caja, '#6d7f4b', x, 0.1, z, 5, 0.2, 2.6);
      pieza(caja, '#d8d0c0', x, 0.12, z, 5.15, 0.16, 2.75);
      for (let i = 0; i < 14; i++) pieza(esfera, ['#3e6b3c', '#c3407a', '#58823f', '#e9c84a'][i % 4], x + (azar() - 0.5) * 4.4, 0.35, z + (azar() - 0.5) * 2, 0.35, 0.3, 0.35);
    }
    pieza(cilindro, '#8c8477', -25.5, 0.22, -8.5, 1.2, 0.44, 1.2);
    pieza(cilindro, '#4fa3a6', -25.5, 0.42, -8.5, 1.05, 0.04, 1.05);
    pieza(cilindro, '#9a9285', -25.5, 0.75, -8.5, 0.18, 1, 0.18);
  }

  // --- Paseo de San Telmo y su ermita ---
  {
    const ex = -48.25,
      ez = -1.9,
      w = 3.5,
      d = 3.2;
    muro('#f8f5ee', ex, 1.6, ez, w, 3.2, d);
    pieza(caja, '#4a4440', ex, 0.2, ez, w + 0.05, 0.4, d + 0.05);
    tejado(ex, 3.2, ez, w + 0.3, d + 0.3, 1.1, '#f8f5ee');
    const p = frente(ex, ez + d / 2, 0);
    // Espadaña con su campana sobre la fachada que da al mar.
    p.d(caja, '#f8f5ee', 0, 4.3, -0.1, 1.2, 1.6, 0.3);
    p.d(arco, '#f8f5ee', 0, 5.1, -0.1, 1.2, 0.6, 0.3);
    p.d(caja, '#2a2522', 0, 4.4, 0.06, 0.5, 0.7, 0.02);
    p.d(esfera, '#a07a3a', 0, 4.35, -0.05, 0.18, 0.22, 0.18);
    p.d(caja, hierro, 0, 5.75, -0.1, 0.04, 0.5, 0.04);
    p.d(caja, hierro, 0, 5.85, -0.1, 0.28, 0.04, 0.04);
    p.d(caja, '#6b4a32', 0, 0.95, 0.03, 1, 1.9, 0.05);
    p.d(arco, '#6b4a32', 0, 1.9, 0.03, 1, 0.5, 0.05);
    p.d(caja, '#3c5f8a', 0, 2.55, 0.03, 0.4, 0.4, 0.04);
    for (const x of [-36, -42, -54]) banco(x, 2.05, Math.PI);
  }

  // --- Lago Martiánez: lago de agua de mar con islas blancas y de lava, piscinas y muros de picón ---
  {
    // El vaso del lago: un hueco claro en la losa blanca, con su agua turquesa.
    pieza(caja, '#2fa9bb', -63, -0.3, 12, 8, 0.1, 12);
    pieza(caja, '#57cdd3', -63, -0.24, 12, 6.4, 0.02, 10.4);
    // Bordes redondeados: rellenos blancos en las esquinas del vaso.
    for (const [x, z] of [
      [-66.2, 6.8],
      [-59.8, 6.8],
      [-66.2, 17.2],
      [-59.8, 17.2],
    ])
      pieza(cilindro, '#dedad2', x, -0.24, z, 1.6, 0.48, 1.6);
    for (const [x, z, w, d] of [
      [-63, 6.05, 8.1, 0.12],
      [-63, 17.95, 8.1, 0.12],
      [-66.95, 12, 0.12, 12],
      [-59.05, 12, 0.12, 12],
    ])
      pieza(caja, '#f4f2ec', x, 0.03, z, w, 0.08, d);
    // Isla central de lava con su loma blanca y palmeras, y dos islotes.
    pieza(bola, lava, -62.8, -0.1, 12.2, 2.6, 0.9, 2.3);
    pieza(bola, '#f4f2ec', -63, 0.25, 12.4, 1.9, 0.75, 1.7);
    pieza(bola, '#4a423e', -63.6, 0.6, 13.1, 0.9, 0.7, 0.8);
    for (let i = 0; i < 10; i++) pieza(esfera, ['#3e6b3c', '#58823f'][i % 2], -63 + (azar() - 0.5) * 3, 0.65, 12 + (azar() - 0.5) * 3, 0.45, 0.35, 0.45);
    for (const [x, z, r] of [
      [-60.6, 8.4, 0.9],
      [-65.4, 16.2, 1.1],
      [-65.6, 8, 0.7],
    ]) {
      pieza(bola, lava, x, -0.15, z, r * 1.2, 0.5, r);
      pieza(bola, '#f4f2ec', x, 0.05, z, r * 0.8, 0.35, r * 0.65);
    }
    // Escultura blanca en el islote del norte.
    pieza(poste, '#f4f2ec', -65.4, 1, 16.2, 0.18, 1.8, 0.18);
    for (let k = 0; k < 3; k++) pieza(caja, '#f4f2ec', -65.4, 1.4 + k * 0.4, 16.2, 1.2 - k * 0.3, 0.08, 0.3, 0, k * 0.9);
    // Las piscinas de la entrada, de bordes redondeados.
    for (const [x, z, w, d] of [
      [-54.75, 8.2, 3.7, 4.4],
      [-54.75, 14.5, 3.7, 5],
    ]) {
      pieza(cilindro, '#f4f2ec', x, -0.05, z, w / 2 + 0.15, 0.12, d / 2 + 0.15);
      pieza(cilindro, '#6fd0d8', x, 0.02, z, w / 2, 0.04, d / 2);
      pieza(cilindro, '#4cb7c4', x, 0.03, z, w / 2 - 0.5, 0.04, d / 2 - 0.5);
    }
    // Muros de picón y lava que separan los paseos, como en las obras de Manrique.
    for (const [x, z, w, d] of [
      [-58, 11.5, 0.5, 4],
      [-53, 18.8, 2.2, 0.5],
      [-68, 19.5, 1, 0.6],
    ])
      superficie(caja, tenido(basalto, '#3f3936'), x, 0.35, z, w, 0.7, d, 1.6);
    // Tumbonas blancas en los solárium.
    for (let k = 0; k < 6; k++) pieza(caja, '#ffffff', -57.6 + (k % 2) * 0.9, 0.14, 5.6 + Math.floor(k / 2) * 0.8, 0.55, 0.08, 1.2, 0.08);
    for (let k = 0; k < 5; k++) pieza(caja, '#ffffff', -66 + k * 1.4, 0.14, 19.1, 0.55, 0.08, 1.2, 0.08);
    // Escollera de lava alrededor del lago, hacia el mar abierto.
    superficie(caja, tenido(basalto, '#3d3734'), -60.25, -0.4, 20.25, 17, 0.8, 0.5, 2);
    superficie(caja, tenido(basalto, '#3d3734'), -68.75, -0.4, 11.25, 0.5, 0.8, 17.5, 2);
    rocas([-70, 20.3, -51, 23], 60);
    rocas([-71.5, 2.5, -68.8, 21], 30);
    // Hoteles al pie del risco de Martiánez.
    hotel([-68, -11, -61, -3.5], 8.5);
    hotel([-59.5, -12, -52.5, -4.5], 7);
    hotel([-51, -11.5, -46.4, -5], 5.6, 0, '#efe2c4');
  }

  // --- Las casas del casco ---
  manzana([-21.8, -6.8, -5.2, -0.2]); // entre la orilla y la calle Quintana
  manzana([-2.8, -5.8, 3.8, -0.2], 3.4, 4.6); // entre las dos bajadas a la plaza
  manzana([6.2, -7.8, 27.8, -0.2]); // La Ranilla, junto a la orilla
  fila([-30, -2.8, -24.2, -0.2], 0, 3.4, 4.8); // al norte de la plaza de la Iglesia
  fila([-40, -2.6, -32.6, -0.2], 0, 3.2, 3.8); // entre la iglesia y el mar
  fila([-46.2, -4.4, -40.2, -0.2], 0, 3.4, 5); // San Telmo
  fila([-46.2, -12, -40.2, -4.6], 0, 4.6, 6); // y sus casas de detrás, más altas
  fila([-21.8, -12.6, -9.2, -9.2], 0, 3.6, 5.2); // a la calle Quintana
  fila([-9.2, -20, -6.2, -9.2], Math.PI / 2, 3.4, 5); // a la plaza del Charco, por el este
  fila([-21.8, -20, -9.2, -16.4], Math.PI, 3.6, 4.6);
  fila([-6, -22, 6, -18.2], 0, 3.6, 5.2); // a la plaza del Charco, por el sur
  fila([6.2, -20, 9.2, -10.2], -Math.PI / 2, 3.4, 5); // y por el oeste
  fila([9.4, -14, 30, -10.2], 0, 3.4, 5); // calle de La Ranilla
  fila([9.4, -20, 30, -14.2], Math.PI, 3.6, 5.6);
  fila([-30, -20, -22.2, -14.2], 0, 3.6, 5.2); // al sur de la plaza de la Iglesia
  fila([-40, -20, -30.2, -14.2], 0, 3.4, 4.6);
  fila([30.2, -4.2, 38, -0.2], 0, 3.4, 4.6); // al final de La Ranilla
  fila([30.2, -20, 38, -4.4], -Math.PI / 2, 3.4, 5.4);
  fila([-56, -4, -51.2, -0.2], 0, 3.4, 4.4); // frente al Lago
  // Patios y azoteas entre las hileras de detrás.
  pieza(caja, '#7b8558', -15.5, 0.03, -14.5, 12.6, 0.06, 3.8);
  // Hoteles y bloques blancos detrás de la playa Jardín, entre plataneras.
  hotel([40, -16, 49, -8], 6);
  hotel([52, -19, 61, -10], 5);
  for (let i = 0; i < 90; i++) {
    const x = 38.5 + (i % 15) * 1.75 + azar() * 0.4,
      z = -7 - Math.floor(i / 15) * 2.4;
    if ((x > 39.5 && x < 49.5 && z < -7.5 && z > -16.5) || (x > 51.5 && x < 61.5 && z < -9.5)) continue;
    pieza(poste, '#8a7a55', x, 0.4, z, 0.14, 0.8, 0.14);
    pieza(esfera, i % 2 ? '#5f8a3e' : '#6f9a48', x, 1.05, z, 0.85, 0.6, 0.85);
  }

  // --- El valle de La Orotava sube detrás del casco hacia Las Cañadas y el Teide ---
  {
    const paso = 2.2,
      [x0, z0, x1, z1] = [-84, -84, 84, -12];
    const nx = Math.ceil((x1 - x0) / paso),
      nz = Math.ceil((z1 - z0) / paso);
    const p: T.Vector3[] = [];
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = x0 + (i + (j > 0 && j < nz ? (azar() - 0.5) * 0.4 : 0)) * paso,
          z = Math.min(z1, z0 + j * paso);
        p.push(new T.Vector3(x, alturaValle(x, z), z));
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
          const [u, v, w] = tri.map((n) => p[n]);
          if (Math.hypot(u.x, u.z) > 79 && Math.hypot(v.x, v.z) > 79 && Math.hypot(w.x, w.z) > 79) continue;
          if (Math.max(u.y, v.y, w.y) < 0.02) continue; // bajo el casco: lo cubre la losa
          const y = (u.y + v.y + w.y) / 3;
          normal.subVectors(v, u).cross(lado.subVectors(w, u)).normalize();
          const empinado = Math.abs(normal.y) < 0.8;
          const color =
            y > 12.4
              ? '#e9e7e1'
              : y > 7.2
                ? empinado
                  ? '#6d5547'
                  : '#7d6352'
                : y > 4
                  ? empinado
                    ? '#86684f'
                    : '#9a7b5d'
                  : y > 2.3
                    ? empinado
                      ? '#4a4038'
                      : '#44653a'
                    : empinado
                      ? '#564a40'
                      : '#6f8f45';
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
  // El pitón del Teide, que la malla deja demasiado romo.
  pieza(piramide, '#e3e0d8', TEIDE.x, 13.7, TEIDE.z, 1.7, 1.6, 1.7, 0, 0.3);
  // Casas sueltas y plataneras por las laderas bajas del valle.
  for (let i = 0; i < 70; i++) {
    const x = -44 + azar() * 84,
      z = -23 - azar() * 18,
      y = alturaValle(x, z);
    if (y > 2.6 || Math.hypot(x, z) > 74) continue;
    if (i % 3) {
      pieza(esfera, i % 2 ? '#5f8a3e' : '#6f9a48', x, y + 0.6, z, 1.1, 0.6, 1.1);
      continue;
    }
    const w = 2 + azar(),
      h = 2.2 + azar() * 1.6,
      c = elige(paleta);
    muro(c, x, y + h / 2 - 0.3, z, w, h + 0.6, 2.2);
    tejado(x, y + h - 0.3, z, w + 0.3, 2.5, 0.7);
  }
  // Pinar en lo alto, y el mar de nubes contra las laderas.
  for (let i = 0; i < 140; i++) {
    const x = -70 + azar() * 140,
      z = -76 + azar() * 46,
      y = alturaValle(x, z);
    if (y < 2.4 || y > 4 || Math.hypot(x, z) > 77) continue;
    pieza(piramide, elige(['#2f4a2b', '#38553a', '#2a4227']), x, y + 0.7, z, 0.5, 1.4, 0.5);
  }
  for (let i = 0; i < 8; i++) {
    const x = -38 + i * 10 + (azar() - 0.5) * 4,
      z = -42 - azar() * 8,
      y = alturaValle(x, z) + 1 + azar() * 0.5;
    if (Math.hypot(x, z) > 74) continue;
    for (let k = 0; k < 5; k++) pieza(bola, '#f4f1ea', x + (k - 2) * 1.9, y + (k % 2) * 0.12, z + (azar() - 0.5) * 1.5, 2.4 + azar() * 1.2, 0.3 + azar() * 0.15, 1.4);
  }
  // Verde en lo alto del risco de Martiánez.
  for (let i = 0; i < 50; i++) {
    const x = -72 + azar() * 24,
      z = -18 - azar() * 10,
      y = alturaValle(x, z);
    if (y < 5 || Math.hypot(x, z) > 76) continue;
    pieza(esfera, i % 2 ? '#4f7a3f' : '#6a8a4c', x, y + 0.3, z, 0.9, 0.5, 0.9);
  }

  for (const [color, geos] of muros) cocer(geos, tenido(cal, color), 2.6);
  cocer(tejados, teja, 1.85);
  for (const g of [cilindro, proa, bola, cupula, arco]) g.dispose();

  return {
    // Barcas de pesca en la dársena del muelle y una fondeada frente a la playa Jardín.
    amarres: [
      [0, -4.2, 8.5, 0.2],
      [2, -2.6, 10.6, -0.3],
      [0, -5.6, 12.2, 0.5],
      [2, -3.4, 6.4, 2.8],
      [0, 54, 15, 1.2],
      // Un velero de paso frente al Lago.
      [1, -40, 18, 1.9],
    ],
    enSeco: [],
  };
}
