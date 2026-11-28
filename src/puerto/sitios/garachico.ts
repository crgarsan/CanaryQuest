import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PUEBLOS } from '../../data/pueblos';
import type { Sitio, Taller } from '../maqueta';

type Rect = [number, number, number, number];
interface Opciones {
  color?: string;
  postigo?: string;
  piedra?: string;
  /** Altura del suelo ante la casa: las de la ladera se asientan sobre el terreno. */
  base?: number;
  balcon?: boolean;
  azotea?: boolean;
}

const suave = (v: number) => {
  const k = Math.min(1, Math.max(0, v));
  return k * k * (3 - 2 * k);
};
const roca = (x: number, z: number) => 0.7 * Math.sin(x * 0.8 + z * 0.35) + 0.5 * Math.sin(x * 0.27 - z * 0.9);
/** Pie del risco: al oeste del muelle se acerca al mar. */
const pie = (x: number) => -35 + Math.max(0, x - 14) * 0.9 + 1.2 * Math.sin(x * 0.21);
/** Lengua de la colada de 1706 que baja por el risco, detrás de la villa. */
const enColada = (x: number, z: number) => Math.abs(x + 22 + 2.5 * Math.sin(z * 0.15)) < 7 + (pie(x) - z) * 0.06;
/** Piscinas de El Caletón: charcos entre los dedos de lava, centro y radios. */
const CHARCOS: [number, number, number, number][] = [
  [-0.6, 5.2, 2.2, 1.6],
  [2.6, 8.6, 1.8, 2.4],
  [-1.4, 10.2, 1.4, 1.5],
  [3.2, 4.6, 1.2, 1],
  [9.6, 4, 1.6, 3.2],
  [9.2, 10.8, 1.3, 2.6],
];
const CASTILLO = { x: 2.2, z: -4.2, lado: 5, alto: 3.7 };
const ROQUE = { x: -28, z: 58 };
const suelos = PUEBLOS.garachico.plano.suelos ?? [];
/** Distancia a la zona pisable más cercana: junto a ella, la lava se allana. */
function aSuelo(x: number, z: number): number {
  let d = Infinity;
  for (const { r } of suelos) d = Math.min(d, Math.hypot(x - Math.min(Math.max(x, r[0]), r[2]), z - Math.min(Math.max(z, r[1]), r[3])));
  return d;
}

/**
 * Relieve: la plataforma de lava donde se asienta la villa, llana hasta el muro del mar; al oeste,
 * los dedos de lava de El Caletón con sus charcos; al sur, el risco de la Isla Baja con la colada de
 * 1706, y mar adentro el Roque. Donde no hay tierra queda el fondo del mar.
 */
function altura(x: number, z: number): number {
  let y = -3;
  const rugosa = Math.abs(Math.sin(x * 1.9 + z * 0.7) + Math.sin(x * 0.6 - z * 1.7)) * 0.3;
  if (x < -5.5) {
    // La villa, hasta el muro de la avenida; fuera, el callao negro.
    const muro = 20.4;
    y = z < muro ? -0.06 : 0.1 - (z - muro) * 0.75 + rugosa;
  } else if (x <= 11) {
    // El Caletón: lava rugosa que se adentra en el mar, con charcos entre los dedos.
    const borde = 18 - Math.max(0, x - 6) * 1.5 + Math.sin(x * 1.3) * 0.8;
    if (z < -10.3) y = -0.06;
    else if (z < borde) {
      y = 0.12 + rugosa * 1.4 + 0.25 * Math.sin(x * 0.9 + z * 1.6);
      for (const [cx, cz, rx, rz] of CHARCOS) {
        const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
        if (d < 1.25) y = Math.min(y, -1.6 + (d - 0.8) * 4);
      }
      // Hacia el mar, la lava se hunde en el agua.
      y -= Math.max(0, x - 9) * 0.9;
    } else y = 0.2 - (z - borde) * 0.9 + rugosa;
    // Pasarelas, explanada y castillo, en llano.
    const d = aSuelo(x, z);
    if (d < 0.7 || (Math.abs(x - CASTILLO.x) < 3.2 && Math.abs(z - CASTILLO.z) < 3.2)) y = -0.06;
    else if (d < 1.5 && y > -0.06) y = -0.06 + (y + 0.06) * suave((d - 0.7) / 0.8);
  } else if (x < 26) {
    // Al oeste, la avenida baja al muelle sobre su muro; el resto es bahía.
    y = z < -10.3 ? -0.06 : 0.1 - (z + 10.3) * 0.9 + rugosa;
  }
  // El risco: sube a pico tras la villa, más tumbado arriba.
  const p = pie(x);
  if (z < p + 1.5) {
    const t = p + 1.5 - z;
    const h = Math.min(36, t < 4 ? t * 0.9 : 3.6 + (t - 4) * 1.75) + roca(x, z) * suave(t / 4);
    y = Math.max(y, h);
  }
  // El Roque de Garachico, alargado y abrupto.
  {
    const a = 0.5,
      lx = (x - ROQUE.x) * Math.cos(a) - (z - ROQUE.z) * Math.sin(a),
      lz = (x - ROQUE.x) * Math.sin(a) + (z - ROQUE.z) * Math.cos(a);
    const d = Math.hypot(lx / 8.5, lz / 4.6);
    if (d < 1.3) y = Math.max(y, -3 + 15 * Math.pow(Math.max(0, 1.12 - d), 0.55) + roca(x * 2, z * 2) * 0.6 * suave(1 - d));
  }
  // Lejos, el relieve baja antes de llegar al horizonte pintado.
  return y > -3 ? -3 + (y + 3) * suave((86 - Math.hypot(x, z)) / 10) : y;
}

/**
 * Garachico, en la Isla Baja de Tenerife, trazado sobre la ortofoto PNOA y las posiciones de
 * OpenStreetMap, girado 180° para que el mar abierto quede al norte, delante de la cámara (+z),
 * con el oeste a la derecha (+x), y comprimido a escala de maqueta (una unidad, unos 6 m en el
 * trazado; las casas, a unos 2,5 m por unidad). El castillo de San Miguel guarda la avenida junto a
 * los charcos de El Caletón; al oeste, el muelle. Tierra adentro, la plaza de la Libertad con sus
 * laureles, Santa Ana al suroeste y el convento de San Francisco al este; una calle de balcones
 * baja hasta el parque de la Puerta de Tierra, al pie del risco por el que bajó la lava de 1706.
 * Las zonas pisables están en `PUEBLOS.garachico.plano.suelos`: si se mueve una calle, hay que
 * moverla también allí.
 */
export function trazarGarachico(t: Taller): Sitio {
  const { pieza, superficie, farol, azar, ventanas, blanco, madera } = t;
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
  const encalado = cal.clone();
  encalado.color.setRGB(1.42, 1.44, 1.5); // por encima de 1: la cal tira a blanco
  const arco = new T.CylinderGeometry(0.5, 0.5, 1, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2);
  const prisma = new T.CylinderGeometry(1, 1, 1, 8);
  const cono = new T.ConeGeometry(1, 1, 10);
  const canteria = '#6f6a63',
    piedraGris = '#857f77',
    tea = '#5b3a24',
    hierro = '#2c2f2e',
    oscuro = '#2b2724',
    bronce = '#4e5a48';
  const paleta = ['#f3eee3', '#efe0bf', '#e8cd88', '#f1e7d2', '#e3c4a8', '#ece4d4', '#f3eee3', '#d9b98c', '#f6f1e6'];
  const postigos = ['#3e6b4d', '#6b4632', '#2f5d48', '#5a3a28', '#5b3a24'];
  const elige = <C>(lista: C[]) => lista[Math.floor(azar() * lista.length)];

  // Muros y tejados se juntan en una malla por color: pocas llamadas para muchas casas.
  const muros = new Map<string, T.BufferGeometry[]>(),
    tejados: T.BufferGeometry[] = [];
  const muro = (color: string, x: number, y: number, z: number, w: number, h: number, d: number) => {
    if (!muros.has(color)) muros.set(color, []);
    muros.get(color)!.push(new T.BoxGeometry(w, h, d).translate(x, y, z));
  };
  /** Tejado de teja a cuatro aguas, con la cumbrera a lo largo del lado mayor. */
  function tejado(x: number, y: number, z: number, w: number, d: number, alto: number) {
    const largo = w >= d,
      L = Math.max(w, d) / 2,
      S = Math.min(w, d) / 2,
      r = L - S;
    const p = (l: number, h: number, s: number) => (largo ? [x + l, y + h, z + s] : [x + s, y + h, z + l]);
    const puntos = [
      ...[p(-L, 0, S), p(L, 0, S), p(r, alto, 0), p(-L, 0, S), p(r, alto, 0), p(-r, alto, 0)],
      ...[p(L, 0, -S), p(-L, 0, -S), p(-r, alto, 0), p(L, 0, -S), p(-r, alto, 0), p(r, alto, 0)],
      ...[p(L, 0, S), p(L, 0, -S), p(r, alto, 0), p(-L, 0, -S), p(-L, 0, S), p(-r, alto, 0)],
    ];
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(puntos.flat(), 3));
    g.computeVertexNormals();
    tejados.push(g);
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

  /**
   * Plano de una fachada: `u` corre a lo largo de ella, `v` sale hacia la calle e `y` sube desde
   * `base`. `giro` 0 mira al norte (+z), π al sur, π/2 al oeste (+x) y −π/2 al este.
   */
  const euler = new T.Euler(),
    local = new T.Euler(),
    cuaternion = new T.Quaternion();
  function frente(cx: number, cz: number, giro: number, base = 0) {
    const c = Math.cos(giro),
      s = Math.sin(giro),
      deLado = Math.abs(s) > 0.5;
    const en = (u: number, v: number) => [cx + u * c + v * s, cz - u * s + v * c];
    return {
      d(forma: T.BufferGeometry, color: string, u: number, y: number, v: number, w: number, h: number, f: number, rx = 0, rz = 0) {
        const [x, z] = en(u, v);
        euler.setFromQuaternion(cuaternion.setFromEuler(local.set(rx, giro, rz, 'YXZ')), 'XYZ');
        pieza(forma, color, x, base + y, z, w, h, f, euler.x, euler.y, euler.z);
      },
      /** Cristal que se enciende de noche. */
      luz(u: number, y: number, v: number, w: number, h: number, f = 0.05) {
        const [x, z] = en(u, v);
        ventanas.push(deLado ? [x, base + y, z, f, h, w] : [x, base + y, z, w, h, f]);
      },
    };
  }
  type Frente = ReturnType<typeof frente>;
  /** Ventana de guillotina con los postigos abiertos y poyo de piedra. */
  function ventana(p: Frente, u: number, y: number, w: number, h: number, postigo: string, marco = blanco) {
    p.d(caja, marco, u, y, 0.03, w + 0.16, h + 0.16, 0.07);
    p.luz(u, y, 0.07, w, h);
    p.d(caja, marco, u, y, 0.1, 0.035, h, 0.02);
    p.d(caja, marco, u, y + h * 0.08, 0.1, w, 0.035, 0.02);
    for (const s of [-1, 1]) p.d(caja, postigo, u + s * (w * 0.75 + 0.1), y, 0.06, w / 2, h, 0.035);
    p.d(caja, '#8c8378', u, y - h / 2 - 0.1, 0.1, w + 0.3, 0.07, 0.2);
  }
  /** Puerta de madera con jambas y dintel de cantería. */
  function puerta(p: Frente, u: number, h: number, color: string, piedra = canteria) {
    p.d(caja, piedra, u, h / 2, 0.04, 1.1, h + 0.1, 0.08);
    p.d(caja, color, u, h / 2 - 0.02, 0.08, 0.78, h - 0.1, 0.04);
    p.d(caja, piedra, u, h + 0.1, 0.06, 1.25, 0.14, 0.12);
  }
  /** Portada de arco: hoja de madera y arco de piedra. */
  function portada(p: Frente, u: number, ancho: number, alto: number, piedra: string, hoja = '#4a3122') {
    p.d(arco, piedra, u, alto, 0.03, ancho + 0.44, ancho + 0.44, 0.06);
    p.d(caja, hoja, u, alto / 2, 0.05, ancho, alto, 0.06);
    p.d(arco, hoja, u, alto, 0.06, ancho, ancho, 0.06);
    for (const s of [-1, 1]) p.d(caja, piedra, u + s * (ancho / 2 + 0.11), alto / 2, 0.06, 0.22, alto, 0.1);
  }
  /** Balcón canario de tea: suelo sobre canes, balaustres, pies derechos y tejadillo. */
  function balcon(p: Frente, u: number, y0: number, ancho: number) {
    const fondo = 0.6;
    p.d(caja, '#3a2a1f', u, y0 + 0.85, 0.03, ancho * 0.5, 1.6, 0.05);
    p.luz(u, y0 + 0.9, 0.06, ancho * 0.38, 1.3);
    p.d(caja, tea, u, y0, fondo / 2 + 0.05, ancho + 0.1, 0.1, fondo + 0.1);
    for (let i = 0; i <= 4; i++) p.d(caja, tea, u - ancho / 2 + (i * ancho) / 4, y0 - 0.13, 0.3, 0.08, 0.16, 0.55);
    const n = Math.max(6, Math.round(ancho / 0.16));
    for (let i = 0; i <= n; i++) p.d(poste, tea, u - ancho / 2 + (i * ancho) / n, y0 + 0.36, 0.66, 0.05, 0.56, 0.05);
    for (const s of [-1, 1]) p.d(caja, tea, u + (s * ancho) / 2, y0 + 0.68, fondo / 2 + 0.05, 0.08, 0.07, fondo);
    p.d(caja, tea, u, y0 + 0.68, 0.66, ancho + 0.1, 0.08, 0.1);
    for (const i of [-0.5, 0, 0.5]) p.d(caja, tea, u + i * ancho, y0 + 1.2, 0.66, 0.07, 1, 0.07);
    p.d(caja, tea, u, y0 + 1.72, 0.66, ancho + 0.12, 0.09, 0.09);
    p.d(caja, '#9a4c34', u, y0 + 1.84, fondo / 2 + 0.08, ancho + 0.36, 0.07, fondo + 0.32, 0.3);
  }
  /** Zócalo y esquinas de sillares alternos en los bordes de una fachada, y cornisa encalada. */
  function lienzo(p: Frente, ancho: number, alto: number, piedra: string) {
    p.d(caja, piedra, 0, 0.2, 0.03, ancho + 0.04, 0.4, 0.07);
    for (const s of [-1, 1])
      for (let k = 0, y = 0.4; y < alto - 0.3; k++, y += 0.38) {
        const w = k % 2 ? 0.22 : 0.34;
        p.d(caja, piedra, s * (ancho / 2 - w / 2 + 0.01), y + 0.18, 0.04, w, 0.36, 0.08);
      }
    p.d(caja, blanco, 0, alto - 0.08, 0.07, ancho + 0.14, 0.18, 0.16);
  }
  function azotea(x: number, z: number, w: number, d: number, y: number) {
    for (const s of [-1, 1]) {
      pieza(caja, blanco, x, y + 0.16, z + (s * d) / 2, w, 0.32, 0.12);
      pieza(caja, blanco, x + (s * w) / 2, y + 0.16, z, 0.12, 0.32, d);
    }
    pieza(caja, '#d8d2c6', x, y + 0.04, z, w - 0.1, 0.06, d - 0.1);
  }
  /**
   * Casona de la villa, de una o dos plantas: muros de cal o de color, cantería en zócalo y esquinas,
   * ventanas de postigos y, en la planta alta, a menudo un balcón de tea. Tejado de teja o azotea.
   */
  function casona([x0, z0, x1, z1]: Rect, alto: number, giro: number, o: Opciones = {}) {
    const base = o.base ?? 0,
      color = o.color ?? elige(paleta),
      postigo = o.postigo ?? elige(postigos),
      piedra = o.piedra ?? canteria;
    const cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2,
      w = x1 - x0,
      d = z1 - z0;
    // En la ladera, el muro baja hasta perderse en el terreno.
    const hondo = base > 0.05 ? 12 : 0;
    muro(color, cx, base + (alto - hondo) / 2, cz, w, alto + hondo, d);
    const deLado = Math.abs(Math.sin(giro)) > 0.5;
    const ancho = deLado ? d : w,
      fondo = deLado ? w : d;
    const p = frente(cx + (Math.sin(giro) * fondo) / 2, cz + (Math.cos(giro) * fondo) / 2, giro, base);
    lienzo(p, ancho, alto, piedra);
    const lado = azar() > 0.5 ? 1 : -1,
      ancha = ancho >= 3.3,
      pu = ancha ? lado * ancho * 0.24 : 0,
      hp = Math.min(2.05, alto * 0.5);
    puerta(p, pu, hp, elige(['#4a3122', '#2f4d3a', '#6b2f24', '#5b3a24']));
    if (ancha) ventana(p, -lado * ancho * 0.24, hp * 0.62, 0.56, 0.86, postigo);
    const planta = Math.min(2.2, alto * 0.53);
    if (alto > 3.2) {
      const libre = alto - planta - 0.25,
        yv = planta + libre * 0.5;
      if ((o.balcon ?? azar() > 0.45) && ancho >= 3) {
        balcon(p, 0, planta + 0.05, Math.min(2.4, ancho * 0.5));
        if (ancho >= 5) for (const s of [-1, 1]) ventana(p, s * ancho * 0.36, yv, 0.5, libre * 0.6, postigo);
      } else for (const s of ancha ? [-1, 1] : [0]) ventana(p, s * ancho * 0.24, yv, 0.56, libre * 0.62, postigo);
    }
    if (o.azotea ?? azar() > 0.78) azotea(cx, cz, w, d, base + alto);
    else tejado(cx, base + alto + 0.02, cz, w + 0.3, d + 0.3, Math.min(w, d) * 0.3);
    // Trasera: ventanas sencillas, que también se ven desde lo alto.
    const q = frente(cx - (Math.sin(giro) * fondo) / 2, cz - (Math.cos(giro) * fondo) / 2, giro + Math.PI, base);
    for (const y of alto > 3.2 ? [1.3, planta + 0.9] : [1.3])
      for (const s of ancha ? [-1, 1] : [0]) {
        q.d(caja, blanco, s * ancho * 0.24, y, 0.03, 0.62, 0.86, 0.06);
        q.luz(s * ancho * 0.24, y, 0.06, 0.46, 0.7);
      }
  }
  /** Laurel de Indias: tronco grueso y una copa ancha, densa y redonda. */
  function laurel(x: number, z: number, r = 1.8) {
    pieza(poste, blanco, x, 0.2, z, 0.95, 0.4, 0.95);
    pieza(poste, '#6b5a4a', x, 1.3, z, 0.4, 2.2, 0.4);
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4,
        d = i ? r * 0.55 : 0;
      pieza(esfera, ['#2f5a33', '#3b6638', '#466f40'][i % 3], x + Math.cos(a) * d, 3 + (i % 3) * 0.32, z + Math.sin(a) * d, r * 0.75, r * 0.55, r * 0.75);
    }
  }
  function banco(x: number, z: number, giro: number) {
    pieza(caja, blanco, x, 0.22, z, 1.5, 0.44, 0.45, 0, giro);
    pieza(caja, madera, x, 0.47, z, 1.5, 0.06, 0.45, 0, giro);
  }
  function arbusto(x: number, y: number, z: number, r: number, color = '#5d7a45') {
    pieza(esfera, color, x, y + r * 0.35, z, r * 1.2, r * 0.75, r);
  }

  // --- Relieve: villa, Caletón, risco con la colada de 1706 y el Roque ---
  {
    const paso = 1.15,
      [x0, z0, x1, z1] = [-84, -84, 84, 84];
    const nx = Math.ceil((x1 - x0) / paso),
      nz = Math.ceil((z1 - z0) / paso);
    const p: T.Vector3[] = [];
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = x0 + (i + (azar() - 0.5) * 0.35) * paso,
          z = z0 + (j + (azar() - 0.5) * 0.35) * paso;
        p.push(new T.Vector3(x, altura(x, z), z));
      }
    // Verde del risco con bancales y peñas pardas donde cae a pico; negro de la lava en la colada,
    // en El Caletón y en el callao de la orilla; el Roque, pardo con manchas de liquen.
    const verdes = ['#4f6b3a', '#5a7640', '#647d45', '#4a6436', '#6d8049'];
    const pardos = ['#5e5145', '#6b5b4c', '#54493f'];
    const negros = ['#2c2927', '#35312e', '#3d3834'];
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
          if (Math.max(u.y, v.y, w.y) < -1.9 || Math.hypot(u.x, u.z) > 86) continue;
          const y = (u.y + v.y + w.y) / 3,
            cx = (u.x + v.x + w.x) / 3,
            cz = (u.z + v.z + w.z) / 3;
          normal.subVectors(v, u).cross(lado.subVectors(w, u)).normalize();
          const llano = Math.abs(normal.y) > 0.8;
          const k = (i * 7 + j * 3) % 3;
          let color: string;
          if (Math.hypot(cx - ROQUE.x, cz - ROQUE.z) < 14) color = y > 7 && llano ? '#7b7a52' : k ? '#5a4c42' : '#6a5a4d';
          else if (cz < pie(cx) + 1) {
            if (enColada(cx, cz)) color = llano && k === 0 ? '#4f5a3c' : negros[k];
            else if (!llano && y > 4 && k === 0) color = pardos[(i + j) % 3];
            // Bancales: franjas de verde más claro, en terrazas a lo largo de la ladera baja.
            else color = y < 14 && Math.floor(y / 1.6) % 2 ? '#7a8a4e' : verdes[(i + 2 * j) % 5];
          } else if (y > -0.04 || y < -0.1) color = negros[k];
          else color = '#8f887d'; // suelo de la villa, bajo las calles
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
  // Matorral y árboles por el risco; liquen y tabaibas en la colada, más escasos.
  for (let i = 0; i < 520; i++) {
    const x = -80 + azar() * 160,
      z = -84 + azar() * 52,
      y = altura(x, z);
    if (y < 1 || Math.hypot(x, z) > 82) continue;
    const colada = enColada(x, z);
    if (colada && azar() > 0.25) continue;
    const r = 0.4 + azar() * (colada ? 0.4 : 0.9);
    arbusto(x, y - 0.2, z, r, colada ? '#6f7a4a' : elige(['#3f5d34', '#4d6b3b', '#5f7a44', '#36522f']));
  }
  // --- Calles, avenidas y plazas ---
  const losas = tenido(cal, '#d3ccbf'),
    empedrado = tenido(adoquin, '#9e968b'),
    asfalto = tenido(cal, '#5f5d5a'),
    acera = tenido(adoquin, '#b9a597');
  // Avenida del oeste y avenida del Caletón: calzada con aceras rojizas.
  superficie(caja, asfalto, 1.5, 0, -11.75, 29, 0.04, 1.4, 4);
  superficie(caja, acera, 1.5, 0, -12.75, 29, 0.05, 0.6, 2.4);
  superficie(caja, acera, 6.5, 0, -10.75, 19, 0.05, 0.5, 2.4);
  superficie(caja, asfalto, -4.6, 0, 4.75, 1.6, 0.04, 30.5, 4);
  superficie(caja, acera, -3.4, 0, 4.75, 0.8, 0.05, 30.5, 2.4);
  superficie(caja, acera, -5.7, 0, 4.75, 0.6, 0.05, 30.5, 2.4);
  // Avenida de la costa norte, con el muro del mar y su pretil encalado.
  superficie(caja, asfalto, -27.5, 0, 18.1, 49, 0.04, 1.6, 4);
  superficie(caja, acera, -27.5, 0, 19.4, 49, 0.05, 1.2, 2.4);
  superficie(caja, acera, -27.5, 0, 17.2, 49, 0.05, 0.4, 2.4);
  pieza(caja, '#5a5550', -29, -0.8, 20.55, 52, 1.7, 0.4);
  pieza(caja, blanco, -27.5, 0.32, 20.15, 49, 0.64, 0.22);
  pieza(caja, canteria, -27.5, 0.67, 20.15, 49.1, 0.08, 0.32);
  for (let x = -50; x < -3; x += 4.8) farol(x, 19.6);
  // Muro de la avenida del oeste sobre la bahía.
  pieza(caja, '#5a5550', 13.5, -0.8, -10.35, 25, 1.7, 0.4);
  pieza(caja, blanco, 13.6, 0.32, -10.5, 6, 0.64, 0.2);
  pieza(caja, blanco, 20.5, 0.32, -10.5, 7.6, 0.64, 0.2);
  // Calles empedradas del casco y la plaza.
  superficie(caja, empedrado, -12.5, 0, 0.25, 13, 0.04, 2.5, 1.5); // calle de la plaza
  superficie(caja, empedrado, -11.75, 0, -11.75, 2.5, 0.04, 26.5, 1.5); // calle de balcones
  superficie(caja, empedrado, -30.25, 0, 2.5, 2.5, 0.04, 29, 1.5); // glorieta de San Francisco
  superficie(caja, losas, -24, 0, 1, 10, 0.04, 10, 2.4); // plaza de la Libertad
  superficie(caja, losas, -21, 0, -5.25, 16, 0.04, 2.5, 2.4); // costado de Santa Ana
  for (let x = -28.5; x < -19; x += 2.5) pieza(caja, '#8d877f', x, 0.025, 1, 0.06, 0.01, 10);
  for (let z = -3.5; z < 6; z += 2.5) pieza(caja, '#8d877f', -24, 0.025, z, 10, 0.01, 0.06);

  // --- Castillo de San Miguel: sillería oscura, almenas, dos garitones al mar y la espadaña ---
  {
    const { x: cx, z: cz, lado: l, alto } = CASTILLO;
    const sillar = tenido(cal, '#6b6762');
    pieza(caja, '#4f4b47', cx, 0.25, cz, l + 0.5, 0.5, l + 0.5);
    superficie(caja, sillar, cx, alto / 2, cz, l, alto, l, 1.3);
    // Cordón de piedra y pretil almenado alrededor de la plaza de armas.
    pieza(caja, '#5b5650', cx, alto + 0.04, cz, l + 0.2, 0.12, l + 0.2);
    for (const s of [-1, 1]) {
      superficie(caja, sillar, cx, alto + 0.3, cz + s * (l / 2 - 0.15), l, 0.5, 0.3, 1.3);
      superficie(caja, sillar, cx + s * (l / 2 - 0.15), alto + 0.3, cz, 0.3, 0.5, l, 1.3);
      for (let k = -2; k <= 2; k++) {
        pieza(caja, '#6c665f', cx + k * 1, alto + 0.72, cz + s * (l / 2 - 0.15), 0.55, 0.36, 0.32);
        pieza(caja, '#6c665f', cx + s * (l / 2 - 0.15), alto + 0.72, cz + k * 1, 0.32, 0.36, 0.55);
      }
    }
    pieza(caja, '#a49a8a', cx, alto + 0.08, cz, l - 0.6, 0.04, l - 0.6); // la plaza de armas
    // Garitones en las esquinas del mar, sobre ménsulas.
    for (const sx of [-1, 1]) {
      const gx = cx + sx * (l / 2 + 0.05),
        gz = cz + l / 2 + 0.05;
      pieza(cono, '#5b5650', gx, alto - 0.25, gz, 0.55, 0.7, 0.55, Math.PI);
      pieza(poste, '#77716a', gx, alto + 0.55, gz, 1, 1.3, 1);
      pieza(cono, '#5b5650', gx, alto + 1.5, gz, 0.62, 0.6, 0.62);
      for (const a of [0.6, 2.2]) pieza(caja, oscuro, gx + Math.cos(a) * sx * 0.47, alto + 0.6, gz + Math.sin(a) * 0.47, 0.08, 0.3, 0.08);
    }
    // Espadaña blanca sobre el pretil del sur, con su campana.
    const sur = frente(cx, cz - l / 2, Math.PI);
    sur.d(caja, blanco, 0.9, alto + 1.1, 0.12, 0.9, 1.3, 0.22);
    sur.d(arco, blanco, 0.9, alto + 1.75, 0.12, 0.9, 0.9, 0.22);
    sur.d(caja, oscuro, 0.9, alto + 1.05, 0.08, 0.42, 0.62, 0.24);
    sur.d(esfera, '#9a7a3a', 0.9, alto + 1, 0.12, 0.16, 0.2, 0.08);
    sur.d(caja, blanco, 0.9, alto + 2.25, 0.12, 0.08, 0.35, 0.05);
    sur.d(caja, blanco, 0.9, alto + 2.3, 0.12, 0.24, 0.06, 0.05);
    // Puerta única al sur: arco de cantería y, encima, los dos escudos.
    portada(sur, -0.4, 1, 1.7, '#8a8378');
    for (const u of [-0.85, 0.05]) {
      sur.d(caja, '#a19887', u, 2.75, 0.06, 0.62, 0.78, 0.08);
      sur.d(caja, '#7e7466', u, 2.72, 0.1, 0.42, 0.5, 0.03);
    }
    // Troneras y saeteras en las demás caras.
    for (const giro of [0, Math.PI / 2, -Math.PI / 2]) {
      const cara = frente(cx + Math.sin(giro) * (l / 2), cz + Math.cos(giro) * (l / 2), giro);
      for (const u of [-1.2, 1.2]) {
        cara.d(caja, oscuro, u, 2.4, 0.02, 0.22, 0.6, 0.04);
        cara.d(caja, '#8a8378', u, 2.4, 0.01, 0.42, 0.8, 0.03);
      }
    }
    // Explanada ajardinada al sur, con su césped y la acera de piedra.
    pieza(caja, '#5f8044', -0.2, 0.03, -8.9, 2.6, 0.04, 2.8);
    pieza(caja, '#5f8044', 4.7, 0.03, -8.9, 2.6, 0.04, 2.8);
    superficie(caja, losas, 2.2, 0, -8.85, 10.5, 0.03, 3.3, 2.4);
    for (const x of [-1.3, 5.7]) farol(x, -7.6);
  }

  // --- El Caletón: pasarelas de hormigón sobre la lava, barandillas y escaleras a los charcos ---
  {
    const hormigon = tenido(cal, '#c1b9ab');
    for (const [x0, z0, x1, z1] of [
      [-3, 0.5, 7.5, 2.5],
      [5.5, -7.2, 7.5, 15],
      [-3, 13, 7.5, 15],
    ] as Rect[]) {
      pieza(caja, '#7d766c', (x0 + x1) / 2, -0.45, (z0 + z1) / 2, x1 - x0, 0.9, z1 - z0);
      superficie(caja, hormigon, (x0 + x1) / 2, 0, (z0 + z1) / 2, x1 - x0, 0.04, z1 - z0, 3);
    }
    // Barandilla blanca al borde del mar, a lo largo de la pasarela del oeste.
    for (let z = -6.8; z < 15; z += 0.9) pieza(poste, blanco, 7.45, 0.45, z, 0.07, 0.9, 0.07);
    pieza(caja, blanco, 7.45, 0.9, 4, 0.06, 0.06, 21.8);
    pieza(caja, blanco, 7.45, 0.55, 4, 0.04, 0.04, 21.8);
    // Escaleras metálicas que bajan al agua de los charcos.
    for (const [x, z, giro] of [
      [1.5, 3.4, 0],
      [3.6, 12.3, Math.PI],
      [7.9, 4, Math.PI / 2],
      [7.9, 10.4, Math.PI / 2],
    ]) {
      const e = frente(x, z, giro);
      for (const s of [-1, 1]) e.d(caja, '#c9ccc9', s * 0.3, -0.35, 0.15, 0.05, 1.5, 0.05, -0.25);
      for (let k = 0; k < 4; k++) e.d(caja, '#c9ccc9', 0, -0.8 + k * 0.32, 0.25 - k * 0.07, 0.6, 0.04, 0.12);
    }
    // Espuma en las bocas de los charcos y al pie de la lava del oeste.
    for (let i = 0; i < 70; i++) {
      const z = -8 + azar() * 28,
        x = 10.5 - Math.max(0, z - 12) * 1.2 + azar() * 1.5;
      pieza(esfera, '#f1f4f1', x, -0.8, z, 0.4 + azar() * 0.6, 0.05, 0.18 + azar() * 0.2);
    }
    // Bañistas tomando el sol sobre la pasarela.
    for (const [x, z, c] of [
      [6.2, -1, '#e0694f'],
      [6.6, 9.4, '#2f8f8f'],
      [1.2, 14.2, '#e8a93d'],
    ] as [number, number, string][]) {
      pieza(caja, c, x, 0.03, z, 0.6, 0.03, 1.5);
      pieza(caja, '#c98d6a', x, 0.12, z, 0.3, 0.15, 1.1);
    }
  }

  // --- Muelle del oeste: espigón de piedra, bolardos y la baliza ---
  {
    pieza(caja, '#7f786e', 15, -0.45, -4.25, 3, 1.3, 12.5);
    superficie(caja, tenido(cal, '#b8b0a3'), 15, 0, -4.25, 3, 0.04, 12.5, 4);
    for (let z = -9; z <= 1.5; z += 2.1) {
      pieza(poste, hierro, 13.75, 0.2, z, 0.18, 0.4, 0.18);
      pieza(poste, hierro, 16.25, 0.2, z, 0.18, 0.4, 0.18);
    }
    for (let j = 0; j < 4; j++)
      pieza(poste, j % 2 ? blanco : '#2e8b57', 15, 0.3 + j * 0.55, 1.6, 0.55 - j * 0.04, 0.55, 0.55 - j * 0.04);
    ventanas.push([15, 2.5, 1.6, 0.24, 0.3, 0.24]);
    // Bloques de escollera al pie del espigón y bajo el muro de la avenida.
    for (let i = 0; i < 70; i++) {
      const tramo = i % 2,
        s = azar();
      const [x, z] = tramo ? [16.8 + azar() * 1.6, -9.5 + s * 12] : [17 + s * 9, -9.8 + azar() * 1.4];
      const g = 0.7 + azar() * 0.4;
      pieza(caja, ['#3d3834', '#4a4540', '#35312e'][i % 3], x, -0.5 + azar() * 0.4, z, g, g, g, azar(), azar() * 2, azar());
    }
  }

  // --- Plaza de la Libertad: laureles de Indias, el quiosco, la estatua de Bolívar y los bancos ---
  for (const [x, z] of [
    [-27.2, 3.8],
    [-24, 3.8],
    [-20.8, 3.8],
    [-27.2, -1.8],
    [-20.8, -1.8],
  ])
    laurel(x, z);
  {
    // Quiosco de la plaza, hoy cafetería: pabellón ochavado de cristal bajo un tejadillo.
    const kx = -24,
      kz = 0.4;
    pieza(prisma, '#e8e1d2', kx, 0.15, kz, 1.2, 0.3, 1.2, 0, Math.PI / 8);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + Math.PI / 8;
      pieza(poste, '#2f5d48', kx + Math.cos(a) * 1.05, 1.2, kz + Math.sin(a) * 1.05, 0.07, 1.9, 0.07);
    }
    pieza(prisma, '#9fc0b8', kx, 1.1, kz, 1, 1.6, 1, 0, Math.PI / 8);
    ventanas.push([kx, 1.1, kz, 1.6, 1.2, 1.6]);
    pieza(cono, '#2f5d48', kx, 2.55, kz, 1.5, 0.8, 1.5);
    pieza(esfera, '#c9a85a', kx, 3.05, kz, 0.1, 0.14, 0.1);
    // Mesas de la terraza.
    for (const [x, z] of [
      [-22.2, -0.3],
      [-22.4, 1.6],
      [-25.8, 1.8],
    ]) {
      pieza(poste, hierro, x, 0.37, z, 0.06, 0.74, 0.06);
      pieza(poste, '#f2efe6', x, 0.76, z, 0.7, 0.04, 0.7);
    }
  }
  {
    // Simón Bolívar en bronce, en pie sobre su pedestal de piedra.
    const bx = -27.5,
      bz = 0.4;
    pieza(caja, '#c8c0b2', bx, 0.15, bz, 0.9, 0.3, 0.9);
    pieza(caja, '#d6cfc2', bx, 0.85, bz, 0.6, 1.1, 0.6);
    pieza(caja, '#c8c0b2', bx, 1.45, bz, 0.72, 0.1, 0.72);
    const figura = frente(bx, bz, Math.PI / 2, 1.5);
    for (const s of [-1, 1]) figura.d(poste, bronce, s * 0.09, 0.3, 0, 0.12, 0.6, 0.12);
    figura.d(poste, bronce, 0, 0.82, 0, 0.3, 0.55, 0.22);
    figura.d(caja, bronce, -0.02, 0.62, -0.06, 0.4, 0.6, 0.18, 0.12); // capa
    figura.d(esfera, bronce, 0, 1.2, 0, 0.12, 0.14, 0.12);
    figura.d(poste, bronce, 0.2, 0.85, 0.12, 0.07, 0.4, 0.07, -0.8);
  }
  for (const [x, z, g] of [
    [-26, -3.4, 0],
    [-22, -3.4, 0],
    [-25.6, 5.6, 0],
    [-22.4, 5.6, 0],
    [-28.6, 2.4, Math.PI / 2],
    [-19.4, 2.4, Math.PI / 2],
  ])
    banco(x, z, g);
  for (const [x, z] of [
    [-28.6, -3.6],
    [-19.4, -3.6],
    [-28.6, 5.6],
    [-19.4, 5.6],
    [-12.8, 0.25],
    [-30.25, -9],
    [-30.25, 10],
    [-11.75, -15],
    [-11.75, -21],
    [-2.8, 8],
    [-2.8, -2],
  ])
    farol(x, z);

  // --- Iglesia de Santa Ana: nave encalada, portada de cantería al oeste y torre de piedra ---
  {
    const x0 = -25,
      x1 = -14,
      z0 = -11.5,
      z1 = -6.7,
      cx = (x0 + x1) / 2,
      cz = (z0 + z1) / 2,
      alto = 4.6;
    muro('cal', cx, alto / 2, cz, x1 - x0, alto, z1 - z0);
    pieza(caja, blanco, cx, alto + 0.05, cz, x1 - x0 + 0.1, 0.14, z1 - z0 + 0.15);
    for (const s of [-1, 1]) superficie(caja, teja, cx, alto + 0.62, cz + s * 1.2, x1 - x0 + 0.3, 0.12, 2.75, 1.85, s * 0.42);
    // Hastial de la fachada, sobre la calle de balcones.
    pieza(piramide, blanco, x1, alto + 0.6, cz, 0.15, 1.2, 2.45);
    const fachada = frente(x1, cz, Math.PI / 2);
    lienzo(fachada, z1 - z0, alto, piedraGris);
    portada(fachada, 0, 1.25, 2.3, piedraGris);
    fachada.d(caja, piedraGris, 0, 3.05, 0.04, 2.1, 0.16, 0.12); // entablamento
    for (const s of [-1, 1]) fachada.d(poste, piedraGris, s * 0.98, 1.5, 0.1, 0.18, 3, 0.18);
    fachada.d(poste, piedraGris, 0, 4.05, 0.04, 0.6, 0.06, 0.6, Math.PI / 2);
    fachada.luz(0, 4.05, 0.08, 0.32, 0.32);
    // Puerta lateral sobre la plaza.
    const lateral = frente(-18.5, z1, 0);
    portada(lateral, 0, 1, 1.9, piedraGris);
    for (const u of [-4.2, 2.8, 4.6]) {
      lateral.d(caja, piedraGris, u, 3.5, 0.02, 0.6, 0.9, 0.05);
      lateral.luz(u, 3.5, 0.05, 0.38, 0.66);
    }
    // Torre en la cabecera, junto a la plaza: fuste encalada con esquinas de piedra gris y, arriba,
    // el cuerpo de campanas de cantería con su balaustrada y el chapitel.
    const tx = -23.6,
      tz = -8,
      tl = 2.4,
      fuste = 7.4;
    muro('cal', tx, fuste / 2, tz, tl, fuste, tl);
    for (const [sx, sz] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ])
      for (let k = 0, y = 0.2; y < fuste; k++, y += 0.36) {
        const a = k % 2 ? 0.46 : 0.3,
          b = k % 2 ? 0.3 : 0.46;
        pieza(caja, piedraGris, tx + sx * (tl / 2 - a / 2 + 0.03), y, tz + sz * (tl / 2 - b / 2 + 0.03), a, 0.32, b);
      }
    pieza(caja, piedraGris, tx, fuste + 0.08, tz, tl + 0.3, 0.16, tl + 0.3);
    pieza(caja, piedraGris, tx, fuste + 1.15, tz, tl - 0.1, 2, tl - 0.1);
    for (const giro of [0, Math.PI / 2, -Math.PI / 2, Math.PI]) {
      const cara = frente(tx + Math.sin(giro) * ((tl - 0.1) / 2), tz + Math.cos(giro) * ((tl - 0.1) / 2), giro);
      cara.d(caja, oscuro, 0, fuste + 0.95, 0.01, 0.8, 1.1, 0.04);
      cara.d(arco, oscuro, 0, fuste + 1.5, 0.01, 0.8, 0.8, 0.04);
      cara.d(esfera, '#9a7a3a', 0, fuste + 1.05, 0.04, 0.24, 0.3, 0.1);
      cara.d(caja, piedraGris, 0, 3.4, 0.02, 0.42, 0.7, 0.06);
      cara.luz(0, 3.4, 0.05, 0.26, 0.5);
      // Balaustrada sobre el cuerpo de campanas.
      for (let u = -1; u <= 1; u += 0.25) cara.d(poste, '#a39b8f', u, fuste + 2.38, 0.08, 0.07, 0.36, 0.07);
    }
    pieza(caja, piedraGris, tx, fuste + 2.2, tz, tl + 0.2, 0.12, tl + 0.2);
    pieza(caja, '#a39b8f', tx, fuste + 2.6, tz, tl + 0.2, 0.08, tl + 0.2);
    pieza(prisma, '#e8e1d2', tx, fuste + 2.85, tz, 0.8, 0.5, 0.8);
    pieza(cono, '#9a4c34', tx, fuste + 3.5, tz, 0.85, 0.9, 0.85);
    pieza(caja, hierro, tx, fuste + 4.15, tz, 0.05, 0.5, 0.05);
    pieza(caja, hierro, tx, fuste + 4.25, tz, 0.28, 0.05, 0.05);
  }

  // --- Convento de San Francisco: alas encaladas alrededor de dos claustros, y su iglesia ---
  {
    const x0 = -43,
      x1 = -31.6,
      alto = 4.4,
      blancoConvento = '#f4efe4';
    const alas: Rect[] = [
      [-34, -11.5, x1, 2.5], // ala de la fachada, sobre la glorieta
      [x0, -11.5, -40.6, 2.5],
      [-40.6, 0.1, -34, 2.5],
      [-40.6, -11.5, -34, -9.1],
      [-40.6, -5.7, -34, -3.7], // crujía entre los dos claustros
    ];
    for (const [a, b, c, d] of alas) {
      muro(blancoConvento, (a + c) / 2, alto / 2, (b + d) / 2, c - a, alto, d - b);
      tejado((a + c) / 2, alto + 0.02, (b + d) / 2, c - a + 0.3, d - b + 0.3, Math.min(c - a, d - b) * 0.32);
    }
    // Los dos claustros: patio con jardín y galerías de tea en dos alturas.
    for (const [a, b, c, d] of [
      [-40.6, -9.1, -34, -5.7],
      [-40.6, -3.7, -34, 0.1],
    ] as Rect[]) {
      const mx = (a + c) / 2,
        mz = (b + d) / 2;
      pieza(caja, '#cbbfa9', mx, 0.02, mz, c - a, 0.04, d - b);
      pieza(caja, '#5f8044', mx, 0.05, mz, c - a - 2, 0.04, d - b - 1.8);
      pieza(poste, '#9a9188', mx, 0.35, mz, 0.6, 0.7, 0.6);
      for (const y of [0, 2.2]) {
        for (let x = a + 0.5; x <= c - 0.4; x += 1.1)
          for (const z of [b + 0.5, d - 0.5]) pieza(caja, tea, x, y + 1.1, z, 0.14, 2.2, 0.14);
        for (let z = b + 0.5; z <= d - 0.4; z += 1.1)
          for (const x of [a + 0.5, c - 0.5]) pieza(caja, tea, x, y + 1.1, z, 0.14, 2.2, 0.14);
      }
      for (const z of [b + 0.5, d - 0.5]) {
        pieza(caja, tea, mx, 2.25, z, c - a - 0.8, 0.14, 0.18);
        for (let x = a + 0.6; x < c - 0.5; x += 0.22) pieza(caja, tea, x, 2.65, z, 0.05, 0.6, 0.05);
      }
      for (const x of [a + 0.5, c - 0.5]) pieza(caja, tea, x, 2.25, mz, 0.18, 0.14, d - b - 0.8);
      for (const lado of [-1, 1])
        superficie(caja, teja, mx, alto - 0.4, mz + lado * ((d - b) / 2 - 0.45), c - a, 0.1, 1.1, 1.85, -lado * 0.35);
    }
    // Fachada a la glorieta: sillares en las esquinas, portada de cantería y ventanas de tea.
    const fachada = frente(x1, -4.5, Math.PI / 2);
    lienzo(fachada, 14, alto, piedraGris);
    portada(fachada, 0, 1.1, 2.1, piedraGris);
    fachada.d(caja, piedraGris, 0, 3.05, 0.05, 1.8, 0.14, 0.12);
    for (const u of [-5.2, -3.2, -1.6, 1.6, 3.2, 5.2]) {
      ventana(fachada, u, 1.35, 0.5, 0.8, tea);
      ventana(fachada, u, 3.3, 0.5, 0.8, tea);
    }
    // Iglesia de Nuestra Señora de los Ángeles, al norte, con la espadaña sobre su fachada.
    const ix = (x0 + x1) / 2,
      iz = 5,
      largo = x1 - x0;
    muro('cal', ix, 2.4, iz, largo, 4.8, 4.6);
    for (const s of [-1, 1]) superficie(caja, teja, ix, 5.3, iz + s * 1.15, largo + 0.3, 0.12, 2.6, 1.85, s * 0.42);
    pieza(piramide, blanco, x1, 5.35, iz, 0.15, 1.1, 2.35);
    const iglesia = frente(x1, iz, Math.PI / 2);
    lienzo(iglesia, 4.6, 4.8, piedraGris);
    portada(iglesia, 0, 1.15, 2.2, piedraGris);
    iglesia.d(poste, piedraGris, 0, 3.7, 0.04, 0.55, 0.06, 0.55, Math.PI / 2);
    iglesia.luz(0, 3.7, 0.08, 0.3, 0.3);
    // Espadaña de dos vanos.
    iglesia.d(caja, blanco, 0, 6.6, -0.2, 2, 1.8, 0.35);
    iglesia.d(piramide, blanco, 0, 7.8, -0.2, 1.42, 0.6, 0.35, 0, 0);
    for (const u of [-0.5, 0.5]) {
      iglesia.d(caja, oscuro, u, 6.5, -0.02, 0.48, 0.8, 0.02);
      iglesia.d(arco, oscuro, u, 6.9, -0.02, 0.48, 0.48, 0.02);
      iglesia.d(esfera, '#9a7a3a', u, 6.55, -0.15, 0.17, 0.22, 0.1);
    }
    iglesia.d(caja, hierro, 0, 8.25, -0.2, 0.05, 0.4, 0.05);
  }

  // --- Parque de la Puerta de Tierra: la puerta del antiguo puerto, jardines y el lagar ---
  {
    pieza(caja, '#c8b48c', -11.5, 0.01, -29, 11, 0.02, 8);
    for (const [x0, z0, x1, z1] of [
      [-16.6, -32.6, -13.2, -29.8],
      [-10.2, -32.6, -6.4, -29.4],
      [-16.6, -26, -14.6, -25.2],
    ] as Rect[])
      pieza(caja, '#5c8443', (x0 + x1) / 2, 0.04, (z0 + z1) / 2, x1 - x0, 0.05, z1 - z0);
    for (const [x, z] of [
      [-14.6, -26.4],
      [-7.4, -27.2],
    ])
      laurel(x, z, 1.4);
    for (let i = 0; i < 14; i++) arbusto(-16.2 + azar() * 9.6, 0, -32.8 + azar() * 0.6, 0.35 + azar() * 0.25, elige(['#4f7a3c', '#c2456b', '#e08a3c', '#5d8a46']));
    // Muro bajo de piedra alrededor del jardín.
    pieza(caja, canteria, -17.1, 0.3, -29, 0.25, 0.6, 8);
    pieza(caja, canteria, -11.5, 0.3, -33.1, 11.4, 0.6, 0.25);
    // La Puerta de Tierra: arco de medio punto de cantería entre dos lienzos de muralla.
    const p = frente(-11.75, -29, 0);
    for (const s of [-1, 1]) {
      p.d(caja, '#8a8174', s * 1.9, 1.1, 0, 2.5, 2.2, 0.6);
      p.d(caja, '#6f675c', s * 1.9, 2.25, 0, 2.6, 0.1, 0.7);
      p.d(caja, '#8a8174', s * 0.95, 1.4, 0, 0.6, 2.8, 0.7);
    }
    p.d(arco, '#8a8174', 0, 2.3, 0, 2.2, 2.2, 0.7);
    p.d(caja, '#8a8174', 0, 3.25, 0, 2.5, 0.55, 0.7);
    p.d(caja, '#6f675c', 0, 3.57, 0, 2.7, 0.1, 0.8);
    p.d(caja, '#b3a690', 0, 3.25, 0.37, 0.8, 0.35, 0.03); // la lápida
    // El lagar: viga de tea apoyada en sus pies, el husillo y la piedra que la carga.
    pieza(caja, '#7d7468', -15.2, 0.3, -31.3, 2.2, 0.6, 2.2);
    pieza(caja, '#6b5a3a', -15.2, 0.62, -31.3, 1.9, 0.04, 1.9);
    for (const s of [-1, 1]) pieza(caja, tea, -16 + s * 0.35, 1.1, -31.3, 0.25, 2.2, 0.3);
    pieza(caja, tea, -14.8, 1.35, -31.3, 5.2, 0.34, 0.4, 0, 0, -0.08);
    pieza(poste, tea, -12.6, 0.9, -31.3, 0.16, 1.4, 0.16);
    pieza(poste, '#7d7468', -12.6, 0.25, -31.3, 0.8, 0.5, 0.8);
    for (const [x, z, g] of [
      [-8.2, -26, 0],
      [-14.6, -32.4, 0],
      [-6.6, -30, Math.PI / 2],
    ])
      banco(x, z, g);
  }

  // --- Casas del casco ---
  // Al este de la avenida del Caletón, mirándola.
  [
    [2, 5.2],
    [5.4, 8.6],
    [8.8, 12],
  ].forEach(([z0, z1], i) => casona([-10, z0, -6.4, z1], [4.2, 3.4, 4.4][i], Math.PI / 2, { balcon: i !== 1 }));
  casona([-10, 12.2, -6.4, 16.4], 4.4, 0, { balcon: true, azotea: false });
  // Hilera de la costa norte, mirando al mar.
  [-14, -17.8, -21.6, -25.4, -28.8].forEach((x0, i, xs) => casona([x0, 13, i ? xs[i - 1] - 0.2 : -10.2, 16.4], 3.4 + (i % 2) * 1, 0, { azotea: i === 3 }));
  // Hilera de la calle de la plaza, mirando al sur.
  casona([-14, 1.8, -10.2, 5], 4.2, Math.PI, { balcon: true, azotea: false });
  casona([-18.6, 1.8, -14.2, 5], 3.6, Math.PI, { azotea: false });
  // Cara norte de la plaza.
  [
    [-28.8, -25.6],
    [-25.4, -22.2],
    [-22, -18.8],
  ].forEach(([x0, x1], i) => casona([x0, 6.4, x1, 9.6], [4.4, 3.4, 4.2][i], Math.PI, { balcon: i !== 1, azotea: false }));
  // Manzana de dentro, que se ve desde lo alto.
  for (const r of [
    [-18.6, 5.4, -14.2, 8.6],
    [-18.6, 9.8, -14.2, 12.8],
    [-14, 5.4, -10.2, 12],
    [-28.8, 9.8, -24, 12.8],
    [-23.8, 9.8, -18.8, 12.8],
  ] as Rect[])
    casona(r, 3 + azar() * 1.2, 0);
  // Entre la avenida y la calle de balcones.
  casona([-10.3, -10.3, -6.4, -7.2], 4.2, Math.PI / 2, { balcon: true });
  casona([-10.3, -7, -6.4, -4], 4.4, -Math.PI / 2, { balcon: true, azotea: false });
  casona([-10.3, -3.8, -6.4, -1.2], 3.4, Math.PI / 2);
  // La calle de balcones, a los dos lados: casas de dos plantas, casi todas con balcón de tea.
  [
    [-24.6, -21.4],
    [-21.2, -17.8],
    [-17.6, -13.4],
  ].forEach(([z0, z1], i) => {
    casona([-10.3, z0, -6.5, z1], [3.4, 4.6, 4.2][i], -Math.PI / 2, { balcon: true, azotea: false });
    casona([-17, z0, -13.2, z1], [3.4, 4.2, 4.4][i], Math.PI / 2, { balcon: i !== 2, azotea: false });
  });
  casona([-21.5, -24.6, -17.2, -20.2], 3.4, Math.PI / 2);
  casona([-21.5, -20, -17.2, -15.8], 3.8, Math.PI / 2);
  casona([-23.4, -15.6, -17.2, -12.2], 3.6, 0);
  // Frente al castillo, al sur de la avenida del oeste.
  [-6.2, -2.4, 1.6, 5.8, 9.8].forEach((x0, i) => casona([x0, -17, x0 + [3.6, 3.8, 4, 3.8, 3.6][i], -13.4], [4.2, 3.4, 4.6, 3.6, 4][i], 0, { balcon: i % 2 === 0 }));
  [-6.2, -2.4, 1.8].forEach((x0) => casona([x0, -21.2, x0 + 3.8, -17.4], 3 + azar() * 1.2, 0));
  casona([-5.8, -28, -2, -24.8], 3.4, -Math.PI / 2);
  casona([-5.8, -24.4, -2, -21.6], 3.2, -Math.PI / 2);
  // Junto a la glorieta: tras la cabecera de Santa Ana y cerrándola por el sur.
  casona([-28.8, -12, -25.3, -6.8], 4.2, -Math.PI / 2, { balcon: true, azotea: false });
  casona([-31.4, -16, -27.6, -12.4], 3.6, 0);
  casona([-27.4, -16, -23.6, -12.4], 3.2, 0);
  casona([-21.5, -33, -17.4, -29.2], 3.4, Math.PI / 2);
  casona([-21.5, -28.8, -17.4, -25.2], 3.8, Math.PI / 2, { balcon: true });
  // Al norte y al sur del convento.
  casona([-35.6, 8, -31.7, 12.8], 4.2, Math.PI / 2, { balcon: true, azotea: false });
  casona([-43.6, 8, -35.8, 12.8], 3.4, 0);
  [-35.6, -39.6, -43.6].forEach((x0) => casona([x0, 13, x0 + 3.9, 16.4], 3.4 + azar(), 0));
  casona([-35.4, -16, -31.7, -12.2], 3.8, Math.PI / 2, { balcon: true });
  casona([-43, -16, -35.6, -12.2], 3.4, 0);
  // Más casas hacia el este, hasta el pie del risco.
  for (let x0 = -56; x0 < -47; x0 += 4)
    for (let z0 = -32; z0 < 16; z0 += 4.4) {
      if (z0 > 12) casona([x0, 13, x0 + 3.8, 16.4], 3.2 + azar(), 0);
      else if (azar() > 0.12) casona([x0, z0, x0 + 3.6, z0 + 3.8], 2.9 + azar() * 1.4, 0);
    }
  for (let x0 = -43; x0 < -25; x0 += 4.2)
    for (const z0 of [-25, -20.5])
      if (azar() > 0.15) casona([x0, z0, x0 + 3.8, z0 + 4], 3 + azar() * 1.2, 0);
  for (let x0 = -43; x0 < -22; x0 += 4.4) casona([x0, -33.2, x0 + 3.8, -29.4], 3 + azar(), 0);
  // Casas sueltas encaramadas al pie del risco, a los lados de la colada.
  {
    const puestas: Rect[] = [];
    for (let i = 0, n = 0; i < 400 && n < 16; i++) {
      const x = -66 + azar() * 84,
        z = -46 + azar() * 12;
      const w = 2.8 + azar() * 1.2,
        d = 2.8 + azar() * 0.8;
      const r: Rect = [x - w / 2, z - d / 2, x + w / 2, z + d / 2];
      if (enColada(x, z) || puestas.some(([a, b, c, e]) => r[0] < c + 0.8 && r[2] > a - 0.8 && r[1] < e + 0.8 && r[3] > b - 0.8)) continue;
      const alturas = [altura(r[0], r[1]), altura(r[2], r[1]), altura(r[0], r[3]), altura(r[2], r[3])];
      const base = Math.min(...alturas) + 0.5;
      if (base < 1 || Math.max(...alturas) - base > 1.8) continue;
      puestas.push(r);
      casona(r, 2.8 + azar() * 1.2, 0, { base, balcon: false });
      n++;
    }
  }

  // Muros de cal, de color y de las casas de la villa; tejados de teja.
  for (const [color, lista] of muros) cocer(lista, color === 'cal' ? encalado : tenido(cal, color), 2.6);
  cocer(tejados, teja, 1.85);
  for (const g of [arco, prisma, cono]) g.dispose();

  return {
    // Barcas de pesca fondeadas en la bahía del muelle.
    amarres: [
      [0, 11.8, -6.5, 0.2],
      [2, 12, -2, 0],
      [1, 18.6, -5, 1.6],
      [2, 19.4, -1, 0.4],
      [0, 22.5, -6, 2.4],
    ],
    // Un barquillo varado en el espigón.
    enSeco: [[2, 15, -0.02, -7.4, 0]],
  };
}
