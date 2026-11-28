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

/**
 * Pájara (Fuerteventura), el pueblo del interior, trazado sobre la ortofoto PNOA y OpenStreetMap y
 * comprimido a escala de maqueta. En el centro, la plaza de Nuestra Señora de Regla con su noria y
 * sus laureles de Indias; a levante, la iglesia de dos naves con la portada labrada mirando a la
 * plaza y la torre al norte; al norte, el Ayuntamiento y, más allá, el barranco de Pájara con sus
 * palmeras. La calle principal cruza al sur de la plaza, entre casas bajas encaladas u ocres, y
 * lomas peladas cierran el valle. Las calles pisables están en `PUEBLOS.pajara.plano.suelos`; si
 * se mueve una, hay que mover allí su rectángulo.
 */
export function trazarPajara(t: Taller): Sitio {
  const { pieza, superficie, azar, ventanas } = t;
  const { caja, esfera, poste, piramide } = t.formas;
  const { cal, adoquin, teja } = t.materiales;
  const suelos = PUEBLOS.pajara.plano.suelos!;
  const calle = (x: number, z: number) => alturaPaseo(x, z, 'pajara');
  const tenido = (base: T.MeshStandardMaterial, color: string) => {
    const m = base.clone();
    m.color.set(color);
    return m;
  };
  const encalado = cal.clone();
  encalado.color.setRGB(1.24, 1.56, 2.1); // compensa el tono crema de la textura: cal blanca
  const ocre = cal.clone();
  ocre.color.setRGB(1.3, 1.22, 1.05); // muros pintados de ocre claro, como tantos del pueblo
  const blanco = '#f7f4ee',
    gris = '#6f6c68', // zócalo gris de la nave de la epístola
    hierro = '#2a2a2a',
    tea = '#5a3a24',
    // La cantería «cobriza» de la portada: piedra arenisca entre ocre y rosada.
    canteria = '#c4936a',
    canteriaSombra = '#a7795a',
    canteriaClara = '#d8b08a',
    basaltoPlaza = '#56524e';
  const carpinterias = ['#5a3a24', '#3e5a3a', '#6b2f24', '#5a3a24', '#2f4a5a'];

  // Muros encalados, muros ocres y tejados de teja se juntan en una malla por material.
  const muros: T.BufferGeometry[] = [],
    ocres: T.BufferGeometry[] = [],
    tejados: T.BufferGeometry[] = [];
  const bloque = (x: number, y: number, z: number, w: number, h: number, d: number, lista = muros) =>
    lista.push(new T.BoxGeometry(w, h, d).translate(x, y, z));
  /** Tejado a cuatro aguas; la cumbrera, por el lado largo. */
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
    if (!lista.length) return;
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
  // Formas propias: medio punto macizo, aro de arco, disco (soles, óculos) y anillo (serpientes).
  const arco = new T.CylinderGeometry(0.5, 0.5, 1, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2);
  const aro = new T.TorusGeometry(0.5, 0.06, 4, 14, Math.PI);
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 12).rotateX(Math.PI / 2);
  const anillo = new T.TorusGeometry(0.5, 0.12, 4, 12);

  /** Piezas sobre una fachada: u corre a lo largo de ella, n sale hacia la calle, y sube desde `base`. */
  function fachada(x: number, z: number, fondo: number, base: number, frente: Frente) {
    const [nx, nz] = NORMAL[frente];
    const giro = nx ? Math.PI / 2 : 0;
    const donde = (u: number, n: number) => [x + nx * (fondo + n) + nz * u, z + nz * (fondo + n) - nx * u];
    return {
      donde,
      pieza(color: string, u: number, y: number, n: number, a: number, alto: number, b: number, forma = caja) {
        const [px, pz] = donde(u, n);
        pieza(forma, color, px, base + y, pz, a, alto, b, 0, giro);
      },
      luz(u: number, y: number, n: number, a: number, alto: number, b: number) {
        const [px, pz] = donde(u, n);
        ventanas.push([px, base + y, pz, nx ? b : a, alto, nx ? a : b]);
      },
    };
  }
  type Fachada = ReturnType<typeof fachada>;
  /** Puerta de dos hojas de madera, con marco de piedra. */
  function puerta(f: Fachada, u: number, tinte: string, alto = 1.95, marco = canteriaClara) {
    f.pieza(marco, u, alto / 2 + 0.05, 0.02, 1.16, alto + 0.16, 0.07);
    f.pieza(tinte, u, alto / 2, 0.05, 0.88, alto, 0.06);
    f.pieza('#24180f', u, alto / 2, 0.085, 0.03, alto - 0.1, 0.02);
    for (const y of [alto * 0.3, alto * 0.72]) f.pieza('#24180f', u, y, 0.085, 0.8, 0.03, 0.02);
  }
  /** Ventana con marco de piedra, cristal y postigos de madera. */
  function ventana(f: Fachada, u: number, y: number, tinte: string, marco = canteriaClara, ancho = 0.8) {
    f.pieza(marco, u, y, 0.02, ancho + 0.2, 1.12, 0.06);
    f.pieza(tinte, u, y, 0.04, ancho, 0.95, 0.06);
    f.luz(u, y + 0.18, 0.075, ancho - 0.2, 0.42, 0.03);
    f.pieza('#24180f', u, y - 0.2, 0.08, 0.03, 0.45, 0.02);
  }
  function banco(x: number, z: number, giro = 0) {
    pieza(caja, '#8a8178', x, 0.42, z, 1.6, 0.1, 0.5, 0, giro);
    for (const s of [-1, 1]) pieza(caja, '#6f6a64', x + Math.cos(giro) * s * 0.6, 0.2, z - Math.sin(giro) * s * 0.6, 0.18, 0.4, 0.44, 0, giro);
  }
  /** Farola de la plaza: fuste negro y globo blanco que se enciende de noche. */
  function farola(x: number, z: number) {
    pieza(poste, hierro, x, 0.25, z, 0.26, 0.5, 0.26);
    pieza(poste, hierro, x, 1.9, z, 0.1, 3.4, 0.1);
    ventanas.push([x, 3.85, z, 0.44, 0.5, 0.44]);
    pieza(esfera, '#f4efe2', x, 3.85, z, 0.3, 0.3, 0.3);
    pieza(poste, hierro, x, 4.15, z, 0.14, 0.12, 0.14);
  }
  /** Laurel de Indias: tronco gris y ramoso y una copa enorme y tupida que da sombra a la plaza. */
  function laurel(x: number, z: number, r = 2.8, y = 0, arriate = true) {
    if (arriate) {
      pieza(caja, basaltoPlaza, x, y + 0.2, z, 1.9, 0.4, 1.9);
      pieza(caja, '#6e4a32', x, y + 0.36, z, 1.6, 0.1, 1.6);
    }
    pieza(poste, '#a39b8e', x, y + 1.2, z, 0.8, 2.4, 0.8);
    for (let k = 0; k < 5; k++) {
      const a = k * 1.26 + azar() * 0.5;
      pieza(poste, '#9a9286', x + Math.cos(a) * 0.75, y + 2.7, z + Math.sin(a) * 0.75, 0.3, 1.9, 0.3, Math.sin(a) * 0.75, 0, -Math.cos(a) * 0.75);
    }
    // Copa ancha y tupida, más ancha que alta, como la de los laureles de la plaza.
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4,
        d = i < 3 ? r * 0.2 : r * (0.55 + (i % 3) * 0.15);
      pieza(esfera, ['#2f5a2e', '#3a6935', '#466f3a', '#2a4f2a'][i % 4], x + Math.cos(a) * d, y + 3.9 + (i % 3) * 0.4 + (i < 3 ? 0.6 : 0), z + Math.sin(a) * d, r * 0.62, r * 0.36, r * 0.62);
    }
  }
  /** Palmera canaria con base propia, para las del barranco, que nacen más abajo que la calle. */
  function palmera(x: number, z: number, h: number, base: number) {
    const inclina = (azar() - 0.5) * 0.4;
    for (let j = 0; j < 8; j++)
      pieza(poste, j % 2 ? '#9a7952' : '#856449', x + inclina * (j / 8) ** 2, base + (h * (j + 0.5)) / 8, z, 0.5 - j * 0.02, h / 8 + 0.03, 0.5 - j * 0.02);
    const cx = x + inclina,
      cy = base + h;
    pieza(esfera, '#7a6a3a', cx, cy, z, 0.5, 0.4, 0.5);
    for (let j = 0; j < 13; j++) {
      const a = j * 2.4 + azar(),
        caida = 0.25 + (j % 3) * 0.3;
      pieza(caja, j % 2 ? '#4f7a3e' : '#6a8f48', cx + Math.cos(a) * 1.05, cy + 0.15 - caida * 0.6, z + Math.sin(a) * 1.05, 2.3, 0.05, 0.42, 0, -a, -caida);
    }
  }
  function tunera(x: number, z: number, y = 0) {
    for (let k = 0; k < 6; k++)
      pieza(esfera, k % 2 ? '#6f8f4a' : '#7d9b55', x + (azar() - 0.5) * 0.7, y + 0.3 + k * 0.2, z + (azar() - 0.5) * 0.4, 0.3, 0.36, 0.09, 0, azar() * 3);
  }
  function cica(x: number, z: number, y = 0) {
    pieza(poste, '#a0582e', x, y + 0.3, z, 0.6, 0.6, 0.6);
    for (let k = 0; k < 10; k++) {
      const a = k * 0.63;
      pieza(caja, '#3f6b34', x + Math.cos(a) * 0.4, y + 0.95, z + Math.sin(a) * 0.4, 0.9, 0.04, 0.16, 0, -a, 0.6);
    }
  }

  // --- Casas de Fuerteventura: bajas, encaladas o de ocre, de azotea, con esquinas de piedra ---
  const ocupado: Rect[] = suelos.map(({ r }) => [r[0] - 0.3, r[1] - 0.3, r[2] + 0.3, r[3] + 0.3]);
  const libre = ([a, b, c, d]: Rect) => !ocupado.some(([e, f, g, h]) => a < g && c > e && b < h && d > f);
  interface Opciones {
    tinte?: string;
    ocre?: boolean;
    teja?: boolean;
    sillares?: boolean;
  }
  /** Casa de una o dos plantas: `w` es el ancho de la fachada y `d` el fondo. */
  function casa(x: number, z: number, w: number, d: number, h: number, frente: Frente, base = 0, o: Opciones = {}) {
    const [nx] = NORMAL[frente];
    const sx = nx ? d : w,
      sz = nx ? w : d;
    const tinte = o.tinte ?? carpinterias[0];
    ocupado.push([x - sx / 2, z - sz / 2, x + sx / 2, z + sz / 2]);
    bloque(x, base + (h - 3) / 2, z, sx, h + 3, sz, o.ocre ? ocres : muros);
    if (o.teja) {
      // Casa vieja de tejado a cuatro aguas, con su alero de cal.
      pieza(caja, blanco, x, base + h - 0.05, z, sx + 0.12, 0.14, sz + 0.12);
      tejado(x, base + h + 0.02, z, sx + 0.4, sz + 0.4, Math.min(sx, sz) * 0.28);
    } else {
      // Azotea con pretil corrido.
      pieza(caja, '#d9d2c6', x, base + h + 0.02, z, sx - 0.2, 0.04, sz - 0.2);
      for (const s of [-1, 1]) {
        pieza(caja, o.ocre ? '#e0c49a' : blanco, x, base + h + 0.14, z + (s * (sz - 0.14)) / 2, sx, 0.28, 0.14);
        pieza(caja, o.ocre ? '#e0c49a' : blanco, x + (s * (sx - 0.14)) / 2, base + h + 0.14, z, 0.14, 0.28, sz);
      }
    }
    const f = fachada(x, z, d / 2, base, frente);
    const ancha = w >= 4;
    const marco = o.ocre ? '#efe6d6' : canteriaClara;
    puerta(f, ancha ? 0 : -w * 0.2, tinte, 1.95, marco);
    const huecos = ancha ? [-w * 0.3, w * 0.3] : [w * 0.25];
    for (const u of huecos) ventana(f, u, 1.35, tinte, marco);
    if (h >= 4.2) for (const u of ancha ? [-w * 0.3, 0, w * 0.3] : [-w * 0.2, w * 0.25]) ventana(f, u, h - 1.25, tinte, marco);
    if (o.sillares) {
      // Esquinas de sillares de piedra, alternando largos y cortos.
      for (let k = 0, y = 0.2; y < h - 0.2; k++, y += 0.36)
        for (const s of [-1, 1]) f.pieza(k % 2 ? canteria : canteriaSombra, s * (w / 2 - (k % 2 ? 0.28 : 0.18)), y, 0.01, k % 2 ? 0.56 : 0.36, 0.32, 0.05);
    }
  }
  /** Tapia entre dos casas, con algo verde asomando. */
  function tapia(x: number, z: number, largo: number, frente: Frente, base = 0) {
    const [nx, nz] = NORMAL[frente];
    const w = nx ? 0.24 : largo,
      d = nx ? largo : 0.24;
    pieza(caja, blanco, x, base + 0.75, z, w, 1.5, d);
    pieza(caja, canteriaClara, x, base + 1.54, z, w + 0.08, 0.08, d + 0.08);
    pieza(esfera, '#4c7440', x - nx * 0.9, base + 1.7, z - nz * 0.9, 0.8, 0.7, 0.8);
  }
  const anchos = [4.4, 3.6, 5.2, 3.9, 4.8, 3.4],
    altos = [3, 3.3, 2.9, 4.8, 3.1, 2.8, 4.6];
  let cuenta = 0;
  const estilo = (i: number): Opciones => ({
    tinte: carpinterias[i % carpinterias.length],
    ocre: i % 3 === 1,
    teja: i % 5 === 3,
    sillares: i % 4 === 0,
  });
  /** Hilera de casas con la fachada en la línea `fijo`, de `desde` a `hasta`. */
  function hilera(frente: Frente, fijo: number, desde: number, hasta: number, d = 3.8, bajas = false) {
    const [nx, nz] = NORMAL[frente];
    for (let a = desde; ; ) {
      const i = cuenta++;
      const w = Math.min(anchos[i % anchos.length], hasta - a);
      if (w < 2.8) break;
      const u = a + w / 2;
      const x = nx ? fijo - (nx * d) / 2 : u,
        z = nx ? u : fijo - (nz * d) / 2;
      const h = bajas ? [2.8, 3.1, 2.9][i % 3] : altos[i % altos.length];
      casa(x, z, w, d, h, frente, 0, estilo(i));
      const hueco = i % 2 ? 0.04 : 1.3;
      if (hueco > 1 && a + w + hueco + 2.8 < hasta) {
        const m = a + w + hueco / 2;
        tapia(nx ? fijo - nx * 0.3 : m, nx ? m : fijo - nz * 0.3, hueco, frente);
      }
      a += w + hueco;
    }
  }
  hilera('s', 7, -44, -15); // calle principal, acera norte, a poniente de la plaza
  hilera('s', 7, 38, 52); // y a levante de la calle del barranco
  hilera('n', 11, -44, -5, 3.8, true); // acera sur, entre la cámara y la calle
  hilera('n', 11, -2, 34, 3.8, true);
  hilera('n', 11, 38, 52, 3.8, true);
  hilera('e', -15, -20, 3); // callejón del barranco, acera de poniente
  hilera('o', 38, -20, 3); // calle del barranco, acera de levante
  hilera('n', -20, -44, -15, 3.4); // frente al barranco
  hilera('n', -20, 16, 34, 3.4);
  hilera('n', -20, 38, 52, 3.4);
  hilera('s', 22, -34, -5.4, 3.6, true); // calle traviesa
  hilera('s', 22, -1.6, 24, 3.6, true);
  hilera('n', 25, -34, 24, 3.6, true);

  // --- Firme: asfalto en la calle principal y la del barranco, losas en las calles del casco ---
  suelos.forEach((s, i) => {
    if (i === 0 || i === 1) return; // la plaza y el paseo de los laureles llevan su propio suelo
    losa(t, s, [2, 3].includes(i) ? '#5f5d5b' : '#b7ab98', 0.02);
  });
  // Aceras de la calle principal y rayas del centro.
  for (const z of [7.3, 10.7]) pieza(caja, '#c9c2b6', 4, 0.03, z, 96, 0.06, 0.6);
  for (let x = -42; x < 51; x += 2.4) if (Math.abs(x - 36) > 2.5) pieza(caja, '#e9e4d6', x, 0.035, 9, 1.2, 0.02, 0.1);

  // --- Plaza de Nuestra Señora de Regla: losas de piedra oscura con fajas claras ---
  superficie(caja, tenido(cal, '#8f8a84'), 2, -0.04, -1.75, 28, 0.1, 17.5, 2.2);
  for (const x of [-12, -6, 6, 12]) pieza(caja, '#c2b29a', x, 0.015, -1.75, 0.3, 0.02, 17.5);
  for (const z of [-10.4, 6.9]) pieza(caja, '#c2b29a', 2, 0.015, z, 28, 0.02, 0.3);
  // Atrio ante la iglesia: lajas grises con un camino de piedra más oscura hacia cada puerta.
  pieza(caja, '#a39d95', 14, 0.012, -4.5, 4, 0.02, 9);
  for (const z of [-6.75, -2.25]) pieza(caja, '#4f4b48', 14, 0.02, z, 4, 0.02, 1.4);
  // Paseo de los laureles, al sur de la iglesia.
  superficie(caja, tenido(adoquin, '#a89c88'), 25, -0.04, 3.8, 18, 0.1, 6.4, 1.8);
  // Las cuatro farolas del centro coinciden con las luces que la vista enciende de noche.
  for (const x of [-8.5, -3, 3, 8.5]) farola(x, 3.35);
  farola(-8.5, -8);
  farola(5.5, -9.8);
  for (const [x, z, g] of [
    [-5.5, 5.6, 0],
    [5.5, 5.6, 0],
    [-10.6, -3, Math.PI / 2],
    [10.6, 1.5, Math.PI / 2],
  ])
    banco(x, z, g);
  // Laureles de Indias de la plaza y del paseo, en arriates de piedra.
  for (const [x, z, r] of [
    [-8.5, -6, 3],
    [9.6, -9.3, 2.6],
    [-9, 1, 2.6],
    [10, 5, 2.6],
    [19.5, 4.6, 2.9],
    [25.5, 3.4, 3.2],
    [31.2, 4.6, 2.8],
  ])
    laurel(x, z, r);
  // Y los del jardín al norte de la iglesia, fuera del paso.
  laurel(24.5, -13.2, 2.4, 0, false);
  pieza(caja, '#6e5a40', 25, 0.04, -12.9, 12, 0.06, 6.6);
  // Macetas de cícadas, como las que rodean la noria.
  for (const [x, z] of [
    [-4.5, -2],
    [4.5, -2],
    [-2.2, -4.2],
    [2.2, -4.2],
  ])
    cica(x, z);

  // --- La noria: pozo de piedra, rueda de cangilones, engranaje y el mayal para el animal ---
  // Corral circular de piedra clara, con el borde de basalto, por donde daba vueltas el animal.
  pieza(poste, '#c9a77e', 0, 0.02, 0, 9.4, 0.05, 9.4);
  pieza(poste, basaltoPlaza, 0, 0.015, 0, 10, 0.03, 10);
  // Brocal del pozo: muro bajo de piedra seca oscura.
  for (const [x, z, w, d] of [
    [0, -1.15, 3.6, 0.5],
    [0, 1.15, 3.6, 0.5],
    [-1.55, 0, 0.5, 1.8],
    [1.55, 0, 0.5, 1.8],
  ]) {
    pieza(caja, '#4a4541', x, 0.32, z, w, 0.64, d);
    pieza(caja, '#5e5852', x, 0.67, z, w + 0.06, 0.08, d + 0.06);
  }
  pieza(caja, '#141210', 0, 0.2, 0, 2.6, 0.1, 1.8); // la boca oscura del pozo
  // Rueda vertical de madera, con radios y cangilones de metal, girando sobre el pozo.
  const rueda = new T.TorusGeometry(1, 0.08, 4, 18);
  pieza(rueda, '#5a3e28', 0, 0.85, 0.1, 1, 1, 1, 0, Math.PI / 2);
  for (let k = 0; k < 4; k++) pieza(caja, '#5a3e28', 0, 0.85, 0.1, 0.08, 2, 0.08, k * 0.785);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    pieza(caja, '#8a8378', 0, 0.85 + Math.sin(a) * 1.05, 0.1 + Math.cos(a) * 1.05, 0.34, 0.22, 0.22, a);
  }
  // Canal de madera que recoge el agua de los cangilones.
  pieza(caja, '#8a6a4a', 0.9, 0.95, 0.1, 1.6, 0.26, 0.5);
  // Bastidor: dos pies derechos y el travesaño, con el eje vertical y la rueda dentada encima.
  for (const z of [-1.15, 1.15]) pieza(caja, '#4f3624', 0.9, 1.25, z, 0.22, 1.9, 0.22);
  pieza(caja, '#4f3624', 0.9, 2.2, 0, 0.26, 0.22, 2.6);
  pieza(poste, '#4f3624', 0.9, 1.85, 0, 0.3, 1.3, 0.3);
  const dientes = new T.TorusGeometry(0.75, 0.09, 4, 16).rotateX(Math.PI / 2);
  pieza(dientes, '#5a3e28', 0.9, 2.05, 0, 1, 1, 1);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    pieza(caja, '#6b4a30', 0.9 + Math.cos(a) * 0.8, 2.12, Math.sin(a) * 0.8, 0.1, 0.16, 0.1);
  }
  // El mayal: un tronco curvo que sale del eje; de su punta tiraba el camello o el burro.
  for (let k = 0; k < 6; k++) {
    const s = k / 5;
    pieza(poste, '#6b5038', 0.9 - 0.45 * k - 0.2, 2.15 - s * s * 0.9, -0.12 * k, 0.16, 0.6, 0.16, 0, 0.26, Math.PI / 2 - 0.3 - s * 0.4);
  }

  // --- Iglesia de Nuestra Señora de Regla: dos naves encaladas, tejados de teja y la torre ---
  // Nave del evangelio, al norte, con la portada labrada; nave de la epístola, al sur, más sencilla.
  const x0 = 16,
    x1 = 33,
    alto = 5;
  const naves = [
    { z: -6.75, ancho: 4.5 },
    { z: -2.25, ancho: 4.5 },
  ];
  for (const n of naves) {
    bloque((x0 + x1) / 2, (alto - 3) / 2, n.z, x1 - x0, alto + 3, n.ancho);
    pieza(caja, blanco, (x0 + x1) / 2, alto - 0.06, n.z, x1 - x0 + 0.16, 0.14, n.ancho + 0.16);
    tejado((x0 + x1) / 2, alto + 0.02, n.z, x1 - x0 + 0.5, n.ancho + 0.5, 1.45);
  }
  ocupado.push([x0, -9.2, x1, 0.2]);
  // Sacristía baja, adosada al norte junto a la cabecera.
  bloque(x1 - 2.2, 0.6, -10.4, 4, 4.2, 2.6);
  pieza(caja, '#d9d2c6', x1 - 2.2, 2.72, -10.4, 3.8, 0.04, 2.4);
  ocupado.push([x1 - 4.2, -11.7, x1, -9]);
  // Contrafuerte encalado entre las dos naves, en la fachada.
  pieza(caja, blanco, x0 - 0.3, alto / 2 - 0.2, -4.5, 0.7, alto - 0.4, 0.8);
  pieza(caja, blanco, x0 - 0.15, alto - 0.5, -4.5, 0.4, 0.6, 0.8, 0, 0, 0.5);
  // Zócalo gris de la nave de la epístola.
  const epistola = fachada(x0 + 9, -2.25, 9, 0, 'o');
  epistola.pieza(gris, 0.3, 0.4, 0.005, 3.6, 0.8, 0.02);
  // Su puerta: arco de medio punto de piedra ocre sobre el muro blanco, y un óculo encima.
  epistola.pieza(tea, 0, 1.15, 0.03, 1.5, 2.3, 0.06);
  epistola.pieza(tea, 0, 2.3, 0.03, 1.5, 1.5, 0.06, arco);
  epistola.pieza('#24180f', 0, 1.3, 0.07, 0.04, 2.5, 0.02);
  for (const s of [-1, 1]) epistola.pieza(canteria, s * 0.95, 1.15, 0.05, 0.4, 2.3, 0.14);
  epistola.pieza(canteria, 0, 2.3, 0.05, 2.3, 2.3, 3.2, aro);
  epistola.pieza(canteria, 0, 3.85, 0.04, 0.85, 0.85, 0.08, disco);
  epistola.pieza('#3a2e26', 0, 3.85, 0.07, 0.5, 0.5, 0.05, disco);
  epistola.luz(0, 3.85, 0.09, 0.34, 0.34, 0.02);
  epistola.pieza('#cfc4b2', 1.55, 2.2, 0.03, 0.5, 0.3, 0.03); // la lápida junto a la puerta

  // La portada labrada de la nave del evangelio: cantería cobriza hasta el alero. Puerta de
  // medio punto entre parejas de pilastras estriadas; encima, entablamento y frontón partido con
  // un óculo. Los relieves son los que describen las fuentes: soles, serpientes enroscadas,
  // aves y cabezas con plumas, aquí simplificados a discos, anillos y remates.
  const portada = fachada(x0 + 9, -6.75, 9, 0, 'o');
  const P = 3.9; // ancho total
  portada.pieza(canteriaClara, 0, alto / 2 - 0.05, 0.02, P, alto - 0.1, 0.06); // fondo de sillería
  portada.pieza(canteriaSombra, 0, 0.2, 0.08, P + 0.1, 0.4, 0.18); // basamento
  // Puerta y su arco.
  portada.pieza(tea, 0, 1.2, 0.07, 1.5, 2.4, 0.06);
  portada.pieza(tea, 0, 2.4, 0.07, 1.5, 1.5, 0.06, arco);
  portada.pieza('#24180f', 0, 1.4, 0.11, 0.04, 2.6, 0.02);
  for (const y of [0.7, 1.6]) portada.pieza('#3a2616', 0, y, 0.11, 1.4, 0.04, 0.02);
  for (const s of [-1, 1]) portada.pieza(canteria, s * 0.92, 1.2, 0.1, 0.34, 2.4, 0.1);
  portada.pieza(canteria, 0, 2.4, 0.1, 2.25, 2.25, 3, aro);
  // Rombos labrados en las enjutas, a los lados del arco.
  for (const s of [-1, 1])
    for (const [du, y] of [
      [0.22, 2.75],
      [0.5, 2.45],
      [0.22, 2.2],
    ])
      portada.pieza(canteriaSombra, s * (1.05 + du), y, 0.1, 0.2, 0.2, 0.04, caja);
  // Pilastras pareadas sobre pedestales, con estrías y capiteles.
  for (const s of [-1, 1])
    for (const du of [1.45, 1.82]) {
      const u = s * du;
      portada.pieza(canteriaSombra, u, 0.6, 0.12, 0.34, 0.8, 0.2);
      portada.pieza(canteria, u, 2.05, 0.12, 0.3, 2.1, 0.16);
      for (const e of [-0.07, 0.07]) portada.pieza(canteriaSombra, u + e, 2.05, 0.2, 0.03, 1.9, 0.02);
      portada.pieza(canteriaClara, u, 3.17, 0.13, 0.38, 0.16, 0.22);
    }
  // Entablamento con su friso de soles y las dos serpientes enroscadas en el centro.
  portada.pieza(canteria, 0, 3.32, 0.14, P, 0.14, 0.24);
  portada.pieza(canteriaClara, 0, 3.6, 0.12, P - 0.1, 0.42, 0.18);
  portada.pieza(canteria, 0, 3.86, 0.15, P + 0.1, 0.12, 0.26);
  for (const u of [-1.7, -1.25, -0.8, 0.8, 1.25, 1.7]) {
    portada.pieza(canteria, u, 3.6, 0.22, 0.34, 0.34, 0.04, disco);
    portada.pieza(canteriaSombra, u, 3.6, 0.25, 0.14, 0.14, 0.03, disco);
  }
  for (const s of [-1, 1]) portada.pieza(canteriaSombra, s * 0.24, 3.6, 0.23, 0.36, 0.36, 0.5, anillo);
  // Frontón partido: dos ramas inclinadas y el óculo con su rosetón en el centro.
  for (const s of [-1, 1]) portada.pieza(canteria, s * 0.75, 4.25, 0.16, 1.1, 0.12, 0.22, caja);
  {
    const [px, pz] = portada.donde(0, 0.16);
    for (const s of [-1, 1]) pieza(caja, canteria, px, 4.22, pz + s * 0.72, 0.22, 0.12, 1.15, s * 0.45);
  }
  portada.pieza(canteria, 0, 4.25, 0.17, 0.7, 0.7, 0.08, disco);
  portada.pieza('#2a1e16', 0, 4.25, 0.2, 0.46, 0.46, 0.05, disco);
  portada.luz(0, 4.25, 0.22, 0.3, 0.3, 0.02);
  for (let k = 0; k < 6; k++) portada.pieza(canteria, 0, 4.25, 0.23, 0.05, 0.42, 0.03, caja);
  // Cuerpo alto: soles grandes sobre las pilastras y la cruz de piedra en el centro.
  for (const s of [-1, 1])
    for (const du of [1.45, 1.82]) {
      portada.pieza(canteria, s * du, 4.4, 0.16, 0.36, 0.36, 0.05, disco);
      portada.pieza(canteriaSombra, s * du, 4.4, 0.2, 0.16, 0.16, 0.03, disco);
    }
  // Cabezas con penacho de plumas, a los lados del frontón.
  for (const s of [-1, 1]) {
    portada.pieza(canteria, s * 1.1, 4.62, 0.17, 0.18, 0.2, 0.12, esfera);
    for (const a of [-0.5, 0, 0.5]) portada.pieza(canteriaClara, s * 1.1 + a * 0.16, 4.82, 0.17, 0.06, 0.22, 0.04, caja);
  }
  portada.pieza(canteria, 0, alto + 0.25, 0.1, 0.08, 0.5, 0.08);
  portada.pieza(canteria, 0, alto + 0.32, 0.1, 0.3, 0.08, 0.08);
  // Rombo de piedra en el muro, junto a la portada, como el de las fotos.
  portada.pieza(canteriaClara, -2.35, 1.1, 0.02, 0.32, 0.32, 0.04, piramide);
  for (const s of [-1, 1]) portada.pieza(canteriaSombra, s * 2.4, 0.3, 0.03, 0.7, 0.6, 0.06); // sillares del zócalo

  // Torre del campanario, al norte de la fachada y algo retrasada: blanca, con campana y chapitel.
  const tx = 18.4,
    tz = -10.6,
    ta = 2.8,
    th = 9;
  bloque(tx, (th - 3) / 2, tz, ta, th + 3, ta);
  ocupado.push([tx - ta / 2, tz - ta / 2, tx + ta / 2, tz + ta / 2]);
  pieza(caja, blanco, tx, th, tz, ta + 0.24, 0.2, ta + 0.24);
  for (const f of ['o', 's', 'n', 'e'] as Frente[]) {
    const cara = fachada(tx, tz, ta / 2, 0, f);
    cara.pieza('#2a2420', 0, 7.3, 0.01, 0.7, 1.2, 0.04);
    cara.pieza('#2a2420', 0, 7.9, 0.01, 0.7, 0.7, 0.04, arco);
    if (f === 'o') cara.pieza('#8a6a33', 0, 7.35, -0.25, 0.42, 0.5, 0.42, poste);
    if (f !== 'e') {
      cara.pieza('#2a2420', 0.3, 4.6, 0.01, 0.3, 0.6, 0.04); // saeteras de la escalera
      cara.pieza('#2a2420', 0.3, 4.93, 0.01, 0.3, 0.3, 0.04, arco);
    }
  }
  pieza(piramide, blanco, tx, th + 0.75, tz, ta * 0.72, 1.3, ta * 0.72, 0, Math.PI / 4);
  for (const [dx, dz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ])
    pieza(esfera, blanco, tx + dx * (ta / 2 - 0.05), th + 0.24, tz + dz * (ta / 2 - 0.05), 0.14, 0.14, 0.14);
  pieza(caja, '#7a5a3a', tx, th + 1.75, tz, 0.07, 0.7, 0.07);
  pieza(caja, '#7a5a3a', tx, th + 1.88, tz, 0.36, 0.07, 0.07);

  // --- Ayuntamiento: casa blanca de dos plantas, porche de pilares y carpintería de madera ---
  const ax = -2,
    az = -13.75,
    aw = 15,
    ad = 6.5,
    ah = 6.6;
  bloque(ax, (ah - 3) / 2, az - 0.5, aw, ah + 3, ad - 1);
  // Planta alta volada sobre el porche, apoyada en pilares cuadrados.
  bloque(ax, ah - 1.6, az + ad / 2 - 0.6, aw, 3.2, 1.2);
  for (let k = 0; k < 6; k++) pieza(caja, blanco, ax - aw / 2 + 0.3 + k * ((aw - 0.6) / 5), 1.65, az + ad / 2 - 0.2, 0.42, 3.3, 0.42);
  pieza(caja, '#d9d2c6', ax, ah + 0.02, az, aw - 0.2, 0.04, ad - 0.2);
  for (const s of [-1, 1]) {
    pieza(caja, blanco, ax, ah + 0.16, az + (s * (ad - 0.14)) / 2, aw, 0.32, 0.14);
    pieza(caja, blanco, ax + (s * (aw - 0.14)) / 2, ah + 0.16, az, 0.14, 0.32, ad);
  }
  ocupado.push([ax - aw / 2, az - ad / 2, ax + aw / 2, az + ad / 2]);
  const fondoPorche = fachada(ax, az - 0.5, (ad - 1) / 2, 0, 's');
  const madera = '#8a4a26';
  for (const u of [-4.5, 0, 4.5]) {
    fondoPorche.pieza(madera, u, 1.2, 0.03, 2.2, 2.2, 0.06);
    fondoPorche.luz(u, 1.35, 0.07, 1.9, 1.5, 0.02);
    for (const du of [-0.55, 0.55]) fondoPorche.pieza(madera, u + du, 1.35, 0.08, 0.06, 1.6, 0.03);
  }
  const alta = fachada(ax, az + ad / 2 - 0.6, 0.6, 0, 's');
  for (const u of [-4.8, -1.6, 1.6, 4.8]) {
    alta.pieza(madera, u, 4.9, 0.02, 1.5, 1.3, 0.06);
    alta.luz(u, 4.95, 0.06, 1.3, 1.1, 0.02);
    alta.pieza(madera, u, 4.95, 0.08, 0.06, 1.1, 0.03);
  }
  // Mástiles con las banderas de España, Canarias y Europa en el balcón.
  for (const [u, colores] of [
    [-0.8, ['#c60b1e', '#ffc400', '#c60b1e']],
    [0, ['#f4f1ea', '#0768a9', '#ffcc00']],
    [0.8, ['#1f3d8f', '#1f3d8f', '#1f3d8f']],
  ] as [number, string[]][]) {
    const [px, pz] = alta.donde(u, 0.3);
    pieza(poste, '#dedad2', px, 6.2, pz, 0.05, 2.6, 0.05, 0.35);
    colores.forEach((c, k) => pieza(caja, c, px + 0.18 + k * 0.2, 7, pz + 0.4, 0.2, 0.6, 0.02));
  }
  // Escalinata y la jardinera de plataneras y cícadas ante el porche.
  for (let k = 0; k < 2; k++) pieza(caja, '#cfc6b6', ax, 0.08 + k * 0.08, az + ad / 2 + 0.25 - k * 0.3, 4, 0.16, 0.5);

  // --- Centro Cultural, entre el Ayuntamiento y la iglesia, de espaldas al paseo del barranco ---
  casa(11, -18.3, 9, 3.4, 5.6, 'n', 0, { tinte: madera, teja: true, sillares: true });
  ocupado.push([-12, -20, 34, -16]);

  // --- Barranco de Pájara: cauce seco al norte del paseo, con palmeras canarias ---
  const cauce = (x: number, z: number) => {
    const d = Math.abs(z + 31 + 2.5 * Math.sin(x * 0.07)) / 7.5;
    if (d >= 1) return 0;
    const s = 1 - d;
    return -2.4 * Math.min(1, s * 1.8) ** 2;
  };
  // Muro de piedra del paseo, que se asoma al cauce.
  pieza(caja, '#7b6a58', 4, 0.4, -24.2, 96, 0.8, 0.4);
  pieza(caja, '#cdbfa8', 4, 0.84, -24.2, 96, 0.08, 0.5);
  for (let x = -44; x < 52; x += 3.2) {
    for (const lado of [-1, 1]) {
      const z = -31 + 2.5 * Math.sin(x * 0.07) + lado * (3.2 + azar() * 1.6),
        px = x + azar() * 1.6;
      if (azar() > 0.82) continue;
      palmera(px, z, 4.6 + azar() * 2.8, -2.3);
    }
  }
  // Cantos rodados y tarajales en el fondo del cauce.
  for (let i = 0; i < 70; i++) {
    const x = -60 + azar() * 130,
      z = -31 + 2.5 * Math.sin(x * 0.07) + (azar() - 0.5) * 5;
    pieza(esfera, azar() > 0.5 ? '#9a8a74' : '#7d6f60', x, -2.3, z, 0.3 + azar() * 0.4, 0.22, 0.3 + azar() * 0.3, 0, azar() * 3);
  }

  // --- Terreno: tierra parda alrededor del pueblo y lomas peladas cerrando el valle ---
  // Lomas: x, z, radio y altura. Al norte, tras el barranco, y al sur, más cerca; el valle se abre
  // al este y al oeste, siguiendo el barranco.
  const lomas: [number, number, number, number][] = [
    [-60, -64, 22, 12],
    [-28, -72, 26, 16],
    [6, -70, 24, 13],
    [40, -72, 26, 17],
    [74, -60, 20, 11],
    [-72, 38, 26, 14],
    [-42, 62, 26, 20],
    [-8, 68, 24, 23],
    [26, 60, 26, 19],
    [58, 56, 24, 16],
    [86, 18, 20, 11],
    [-90, -20, 20, 10],
    [70, 30, 14, 8],
  ];
  const ladera = (x: number, z: number) => {
    const lejos = Math.min(1, Math.max(0, (Math.hypot(x * 0.8, z) - 58) / 18)),
      a = Math.atan2(z, x);
    let monte = lejos * lejos * (3 - 2 * lejos) * (5 + 2 * Math.sin(a * 5) + 1.2 * Math.sin(a * 13 + 1));
    for (const [cx, cz, r, h] of lomas) {
      const d = Math.hypot(x - cx, z - cz) / r;
      if (d >= 1) continue;
      // Lomas redondeadas por la erosión, con barranquillos que las surcan.
      const surco = 1 - 0.1 * Math.abs(Math.sin(Math.atan2(z - cz, x - cx) * 6 + cx));
      // Perfil de loma vieja: cima ancha y redonda, faldas tendidas.
      const s = 1 - d * d;
      monte = Math.max(monte, h * s * Math.sqrt(s) * surco);
    }
    return -0.1 + 0.18 * Math.sin(x * 0.19 + z * 0.11) * Math.sin(z * 0.15 - x * 0.06) + monte + cauce(x, z);
  };
  const altura = (x: number, z: number): number => {
    let cerca = Infinity,
      camino = 0;
    for (const { r } of suelos) {
      const cx = Math.min(Math.max(x, r[0]), r[2]),
        cz = Math.min(Math.max(z, r[1]), r[3]),
        d = Math.hypot(x - cx, z - cz);
      if (d < cerca) {
        cerca = d;
        camino = calle(cx, cz);
      }
    }
    const k = Math.min(1, Math.max(0, cerca - 0.9) / 3.5),
      suave = k * k * (3 - 2 * k);
    return (camino - 0.1) * (1 - suave) + ladera(x, z) * suave;
  };
  const color = new T.Color();
  /** Color de cada faceta: tierra parda en el llano, arena gris en el cauce, ocres y rojizos en las lomas. */
  function tono(x: number, y: number, z: number) {
    const ruido = Math.sin(x * 0.29 + z * 0.17) + Math.sin(x * 0.07 - z * 0.21) + (azar() - 0.5) * 0.6;
    if (y < -1.2) return color.set(ruido > 0.3 ? '#a08c70' : '#94826a').multiplyScalar(0.92 + azar() * 0.12);
    if (y < 0.7) return color.set(ruido > 0.9 ? '#8c5a3c' : ruido > -0.4 ? '#a9845c' : '#9a7650').multiplyScalar(0.92 + azar() * 0.12);
    const banda = y > 12 ? 0 : y > 5 ? 1 : 2;
    const paleta = ruido > 1 ? ['#8a4e36', '#96583c', '#8c5a40'] : ['#9a7552', '#a8825a', '#8f6a4a'];
    return color.set(paleta[banda]).multiplyScalar(0.88 + azar() * 0.2);
  }
  {
    const [x0, z0, x1, z1] = [-104, -110, 108, 96],
      paso = 2;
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

  // --- Huertas de bancales con muretes de piedra y árboles frutales, al este y al oeste del pueblo ---
  for (const [cx, cz, w, d] of [
    [64, -1, 16, 18],
    [-62, -3, 14, 16],
  ]) {
    for (let k = 0; k < 4; k++) {
      const z = cz - d / 2 + (k + 0.5) * (d / 4),
        y = altura(cx, z);
      pieza(caja, '#6e5a46', cx, y + 0.2, z + d / 8, w, 0.5, 0.3);
      for (let x = cx - w / 2 + 1.5; x < cx + w / 2; x += 3) {
        const px = x + (azar() - 0.5),
          py = altura(px, z);
        pieza(poste, '#6b5038', px, py + 0.5, z, 0.14, 1, 0.14);
        pieza(esfera, azar() > 0.5 ? '#6a7a3e' : '#5a6e3a', px, py + 1.3, z, 0.8, 0.6, 0.8);
      }
    }
    ocupado.push([cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2]);
  }

  // --- Barrios: casas sueltas por las laderas bajas, con alguna tunera ---
  for (let i = 0, puestas = 0; i < 500 && puestas < 34; i++) {
    const a = azar() * Math.PI * 2,
      r = 34 + azar() * 20;
    const x = 4 + Math.cos(a) * r * 1.25,
      z = -6 + Math.sin(a) * r * 0.9;
    if (z < -21 && z > -42) continue; // ni en el cauce
    const frente: Frente = (['s', 's', 'e', 'o', 'n'] as Frente[])[Math.floor(azar() * 5)];
    const w = 3.6 + azar() * 1.6,
      d = 3.4 + azar() * 0.8;
    const [nx] = NORMAL[frente],
      sx = nx ? d : w,
      sz = nx ? w : d;
    if (!libre([x - sx / 2 - 1.2, z - sz / 2 - 1.2, x + sx / 2 + 1.2, z + sz / 2 + 1.2])) continue;
    const base = Math.min(altura(x - sx / 2, z - sz / 2), altura(x + sx / 2, z + sz / 2), altura(x, z));
    if (Math.max(altura(x - sx / 2, z - sz / 2), altura(x + sx / 2, z + sz / 2)) - base > 1.4) continue;
    const k = cuenta++;
    casa(x, z, w, d, k % 4 === 0 ? 4.6 : 2.9 + azar() * 0.4, frente, base, estilo(k));
    const [gx, gz] = [x + (azar() - 0.5) * sx * 1.6, z + (azar() - 0.5) * sz * 1.6];
    if (libre([gx - 0.6, gz - 0.6, gx + 0.6, gz + 0.6])) tunera(gx, gz, altura(gx, gz));
    puestas++;
  }
  // Aulagas y piedras sueltas por las lomas.
  for (let i = 0; i < 160; i++) {
    const x = -90 + azar() * 190,
      z = -96 + azar() * 180;
    if (!libre([x - 0.6, z - 0.6, x + 0.6, z + 0.6])) continue;
    const y = altura(x, z);
    if (y < -1) continue;
    if (i % 3) pieza(esfera, i % 2 ? '#8a8a5a' : '#9a9060', x, y + 0.15, z, 0.4 + azar() * 0.3, 0.3, 0.4 + azar() * 0.3);
    else pieza(esfera, '#7a6450', x, y + 0.1, z, 0.4 + azar() * 0.5, 0.3, 0.4, 0, azar() * 3);
  }
  cocer(muros, encalado, 2.6);
  cocer(ocres, ocre, 2.6);
  cocer(tejados, teja, 1.85);
  for (const g of [arco, aro, disco, anillo, rueda, dientes]) g.dispose();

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
