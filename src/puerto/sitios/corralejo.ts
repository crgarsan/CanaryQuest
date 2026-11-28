import * as T from 'three';
import type { Sitio, Taller } from '../maqueta';
import { ferry } from './ferry';

/**
 * Corralejo (La Oliva, Fuerteventura), trazado sobre la ortofoto PNOA y comprimido a escala de maqueta:
 * unos 18 m por unidad en el pueblo. El mar abierto queda hacia +z, que aquí es el este: el norte cae
 * hacia +x y el sur hacia −x. De sur a norte: la playa grande con el mirador de las dunas, el paseo de la
 * Avenida Marítima con sus terrazas, la playita y el Muelle Chico, las estatuas del paseo, la calle del
 * Muelle hasta la plaza Patricio Calero, la avenida Nuestra Señora del Carmen tierra adentro, la calle
 * de la Iglesia con su vitrina de aperos en el suelo y el molino; después la marina, la explanada del
 * puerto y el dique del ferry, con su muro alto por fuera. Enfrente, el islote de Lobos con la montaña de
 * La Caldera; al norte, al otro lado de La Bocaina, Lanzarote con Los Ajaches; al sureste, al otro lado
 * de la bahía, las dunas blancas del parque natural y la Montaña Roja; detrás, los volcanes de Bayuyo.
 * Las zonas pisables están en `PUEBLOS.corralejo.plano.suelos`: si se mueve una pieza por la que se
 * camina, hay que mover allí su rectángulo.
 */
export function trazarCorralejo(t: Taller): Sitio {
  const { pieza, superficie, casa, farol, azar, ventanas, blanco, madera } = t;
  const { caja, esfera, poste, piramide } = t.formas;
  const { cal, adoquin, basalto } = t.materiales;
  const tenido = (base: T.MeshStandardMaterial, color: string) => {
    const m = base.clone();
    m.color.set(color);
    return m;
  };
  const asfalto = tenido(cal, '#5f5c5a'),
    hormigon = tenido(cal, '#cbc5b9'),
    losetas = tenido(adoquin, '#c98a72'),
    gris = tenido(adoquin, '#b3ada4'),
    claro = tenido(adoquin, '#ddd3c2'),
    arena = tenido(cal, '#f1e4c6'),
    lava = tenido(basalto, '#3e3835');
  const verde = '#2f6e3b',
    azul = '#2a5f9e',
    oxido = '#7a4a32',
    roca = ['#2c2725', '#3a3330', '#463e3a'];
  const suave = (v: number) => {
    const k = Math.min(1, Math.max(0, v));
    return k * k * (3 - 2 * k);
  };
  const cono = new T.ConeGeometry(1, 1, 10);
  const disco = new T.CylinderGeometry(1, 1, 1, 20);
  const sombrilla = new T.ConeGeometry(1, 1, 8);
  const piedra = (x: number, y: number, z: number, r: number) =>
    pieza(esfera, roca[Math.floor(azar() * 3)], x, y, z, r * (1 + azar() * 0.4), r * (0.5 + azar() * 0.4), r, 0, azar() * 3);
  const enRumbo = (a: number, r: number): [number, number] => [Math.sin(a) * r, Math.cos(a) * r];

  // --- Fondo: los llanos del norte de Fuerteventura, los volcanes de Bayuyo y las dunas blancas ---
  /** z de la orilla fuera del pueblo: al norte la costa se va hacia el oeste; al sur, la bahía de las dunas. */
  const orilla = (x: number) => (x > 42 ? 6 - (x - 42) * 2.5 : x < -34 ? 4 + (-34 - x) * 0.95 : 8);
  // Conos de picón con su cráter: x, z, radio y altura. Los de Bayuyo, en fila al suroeste, y la Montaña
  // Roja, al fondo de las dunas.
  const volcanes: [number, number, number, number][] = [
    [...enRumbo(-1.92, 58), 8, 5.2],
    [...enRumbo(-2.18, 55), 9, 6.6],
    [...enRumbo(-2.44, 60), 8.5, 5.8],
    [...enRumbo(-2.7, 63), 7, 4.4],
  ] as [number, number, number, number][];
  const ROJA = enRumbo(-1.25, 70);
  volcanes.push([ROJA[0], ROJA[1], 8.5, 6.5]);
  const enDunas = (x: number, z: number) => suave((-34 - x) / 5) * suave((z + 32) / 8);
  const fondo = (x: number, z: number) => {
    let y = 0.05 + 0.18 * Math.sin(x * 0.23 + z * 0.17) * suave((-z - 18) / 6) + Math.max(0, -17 - z) * 0.025;
    // Dunas: lomos bajos y anchos, nada que ver con las crestas de Maspalomas.
    y += enDunas(x, z) * (0.35 + 0.28 * Math.sin(x * 0.33 + z * 0.21) + 0.2 * Math.sin(z * 0.52 - x * 0.17));
    for (const [cx, cz, radio, alto] of volcanes) {
      const r = Math.hypot(x - cx, z - cz);
      if (r >= radio) continue;
      let v = alto * (1 - r / radio) ** 1.2 + 0.35 * Math.sin(Math.atan2(z - cz, x - cx) * 6) * (r / radio);
      if (r < radio * 0.22) v -= (radio * 0.22 - r) * 0.9;
      y = Math.max(y, v);
    }
    // Al llegar al mar, la tierra baja bajo el agua.
    const dentro = orilla(x) - z;
    // En la bahía de las dunas la arena baja despacio: es la orilla de las Grandes Playas.
    const caida = x < -34 ? 6 : 2.5;
    return dentro > caida ? y : -1.2 + (y + 1.2) * suave(dentro / caida);
  };
  const enVolcan = (x: number, z: number) => volcanes.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r * 0.95);
  {
    const paso = 1.6,
      [x0, z0, x1, z1] = [-78, -78, 78, 46];
    const nx = Math.ceil((x1 - x0) / paso),
      nz = Math.ceil((z1 - z0) / paso);
    const p: T.Vector3[] = [];
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = x0 + (i + (azar() - 0.5) * 0.4) * paso,
          z = z0 + (j + (azar() - 0.5) * 0.4) * paso;
        p.push(new T.Vector3(x, fondo(x, z), z));
      }
    const capas = new Map<string, number[]>();
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i,
          b = a + 1,
          c = a + nx + 1,
          d = c + 1;
        for (const tri of (i + j) % 2 ? [[a, c, b], [b, c, d]] : [[a, c, d], [a, d, b]]) {
          const [u, v, w] = tri.map((n) => p[n]);
          if (Math.max(u.y, v.y, w.y) < -0.95) continue; // bajo el agua
          if ([u, v, w].some((q) => Math.hypot(q.x, q.z) > 77)) continue; // tras el horizonte pintado
          const cx = (u.x + v.x + w.x) / 3,
            cz = (u.z + v.z + w.z) / 3,
            y = (u.y + v.y + w.y) / 3;
          if (cx > -33.5 && cx < 42 && cz > -17.5 && cz < 9) continue; // el pueblo va en losas
          const ruido = Math.sin(cx * 0.37) + Math.sin(cz * 0.41 + cx * 0.13);
          let color: string;
          if (y < -0.35) color = '#d9c9a4'; // arena mojada de la orilla
          else if (enVolcan(cx, cz) && y > 0.5) color = ['#6e4031', '#84503a', '#96603f', '#a7714f'][Math.min(3, Math.floor(y / 1.9 + ruido * 0.3 + 0.4))];
          else if (enDunas(cx, cz) > 0.5) color = ['#f8f5ee', '#f1ece2', '#fbf9f4'][Math.floor((ruido + 2) * 0.75) % 3];
          else color = ruido > 1.1 ? '#86705c' : ruido < -0.8 ? '#b39a78' : ['#a98d6b', '#9c7f5e'][(i + j) % 2];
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
  // Balancones y aulagas, matas verdigrises sobre la arena blanca; la carretera que cruza las dunas
  // junto al mar y los dos hoteles que se quedaron dentro del parque.
  for (let i = 0; i < 70; i++) {
    const x = -36 - azar() * 36,
      z = -26 + azar() * 60;
    if (z > orilla(x) - 1.5 || Math.hypot(x, z) > 74 || enVolcan(x, z)) continue;
    pieza(esfera, i % 3 ? '#8a9466' : '#74825a', x, fondo(x, z) + 0.1, z, 0.3 + azar() * 0.3, 0.25, 0.3 + azar() * 0.3);
  }
  for (let x = -36; x > -72; x -= 1.4) {
    const z = orilla(x) - 4.5;
    if (Math.hypot(x, z) < 76) pieza(caja, '#6d6a66', x, fondo(x, z) + 0.03, z, 1.6, 0.05, 0.55, 0, Math.atan2(0.95, 1));
  }
  for (const [x, w] of [
    [-58, 4],
    [-64, 3.4],
  ]) {
    const z = orilla(x) - 2.6,
      y = fondo(x, z);
    pieza(caja, blanco, x, y + 0.9, z, w, 1.8, 2.4, 0, Math.atan2(0.95, 1));
    pieza(caja, '#d9d2c4', x, y + 1.85, z, w + 0.1, 0.1, 2.5, 0, Math.atan2(0.95, 1));
  }

  // --- Suelo del pueblo: la tierra queda a ras del paseo (y = 0) ---
  pieza(caja, '#8a8075', -6, -0.72, -8.5, 55, 1.4, 17); // del extremo sur a la explanada, hasta z = 0
  pieza(caja, '#8a8075', 31.5, -0.72, -5.5, 21, 1.4, 23); // al norte del puerto, hasta z = 6
  pieza(caja, '#8a8075', 16, -0.72, 2.25, 10, 1.4, 4.5); // explanada del puerto mar adentro, hasta la costa norte
  pieza(caja, '#8f877b', 18, -0.72, 17, 4, 1.4, 25); // muelle del ferry
  pieza(caja, '#8f877b', 14.25, -0.72, 8, 3.5, 1.4, 7); // rampa del ferry
  pieza(caja, '#8f877b', 0.2, -0.72, 2.75, 2, 1.4, 5.5); // Muelle Chico
  // Firmes: losetas rojizas en el paseo, grises en el casco, claras en plazas y avenida, asfalto en el puerto.
  superficie(caja, losetas, -10, -0.03, -1.25, 42, 0.08, 2.5, 2.6);
  superficie(caja, losetas, 0.2, -0.03, 2.75, 2, 0.08, 5.5, 2.6);
  superficie(caja, gris, 0, -0.03, -5.5, 2.8, 0.08, 6, 2.6);
  superficie(caja, claro, -0.5, -0.035, -11.25, 9, 0.08, 5.5, 2.4);
  superficie(caja, claro, -18, -0.03, -11.25, 26, 0.08, 2.5, 2.4);
  superficie(caja, gris, -20.5, -0.03, -6.25, 2, 0.08, 7.5, 2.6);
  superficie(caja, gris, 7.5, -0.03, -8.25, 7, 0.08, 2.5, 2.6);
  superficie(caja, claro, 7.75, -0.035, -12, 4.5, 0.08, 5, 2.4);
  superficie(caja, asfalto, 14.25, -0.03, -2.25, 6.5, 0.08, 13.5, 5);
  superficie(caja, asfalto, 18, -0.03, 16.75, 4, 0.08, 24.5, 5);
  superficie(caja, hormigon, 14.25, -0.03, 8, 3.5, 0.08, 7, 4);
  // Callejas del casco hacia el interior, entre las manzanas del fondo.
  for (const x of [-30.5, -24.8, -15.7, 11.2]) superficie(caja, asfalto, x, -0.02, -15.5, 1.2, 0.05, 6, 5);

  // --- Borde del mar: muro del paseo, pretil y costa de lava ---
  function costa(x0: number, x1: number) {
    superficie(caja, lava, (x0 + x1) / 2, -0.45, 0.15, x1 - x0, 0.9, 0.3, 1.2);
    for (let i = 0; i < (x1 - x0) * 2.4; i++) {
      const k = azar();
      piedra(x0 + azar() * (x1 - x0), -0.35 - k * 0.5, 0.45 + k * 1.6, 0.3 + azar() * 0.45);
    }
    for (let i = 0; i < (x1 - x0) * 0.8; i++)
      pieza(esfera, '#f1f4f1', x0 + azar() * (x1 - x0), -0.82, 1.7 + azar() * 0.7, 0.4 + azar() * 0.5, 0.05, 0.16);
  }
  costa(-33, -28);
  costa(-18, -6.5);
  /** Pretil de cantería clara, el muro bajo del paseo. */
  function pretil(x0: number, x1: number) {
    pieza(caja, '#cdbb9a', (x0 + x1) / 2, 0.27, 0.16, x1 - x0, 0.54, 0.3);
    pieza(caja, '#e0d2b6', (x0 + x1) / 2, 0.56, 0.16, x1 - x0 + 0.04, 0.06, 0.36);
  }
  pretil(-33, -28);
  pretil(-18, -6.5);
  pretil(1.2, 2.3);
  pretil(9.5, 11);
  // Junto a la marina el muro baja recto al agua, con defensas y escaleras de piedra.
  pieza(caja, '#9c9184', 5.9, -0.45, 0.05, 7.2, 0.9, 0.2);
  for (const x of [2.4, 6.2, 9.4]) pieza(poste, '#2b2b2b', x, 0.15, 0.2, 0.18, 0.3, 0.18);
  // Farolas, bancos y terrazas del paseo.
  for (const [x, z] of [
    [-29, -0.4],
    [-22, -0.4],
    [-15, -0.4],
    [-9, -0.4],
    [-1.7, -0.4],
    [2.3, 0.4],
    [6.5, -0.4],
    [0.2, 5.1],
    [-4, -9],
    [3, -9],
    [-10, -10.3],
    [-24, -10.3],
    [7, -7.2],
    [12, -8],
    [19.6, 8],
    [19.6, 16],
    [19.6, 24],
  ])
    farol(x, z);
  function banco(x: number, z: number, giro = 0) {
    const [c, s] = [Math.cos(giro), Math.sin(giro)];
    pieza(caja, madera, x, 0.42, z, 1.5, 0.07, 0.45, 0, giro);
    pieza(caja, madera, x - s * 0.22, 0.7, z - c * 0.22, 1.5, 0.32, 0.06, 0, giro);
  }
  for (const [x, z] of [
    [-26.5, -0.5],
    [-19.6, -0.5],
    [-13.6, -0.5],
    [-10.3, -0.5],
  ])
    banco(x, z, Math.PI);
  for (const [i, [x, z]] of [
    [-3, -2.3],
    [-5.3, -2.3],
    [-8.5, -2.3],
    [-16.4, -2.3],
    [-18, -2.3],
    [3.2, -2.3],
    [6.2, -2.3],
    [-9, -12.3],
    [-13.4, -12.3],
    [-2.5, -9],
    [2.5, -9],
  ].entries()) {
    pieza(poste, '#e9e6de', x, 0.95, z, 0.06, 1.9, 0.06);
    pieza(sombrilla, i % 3 ? '#f4efe2' : '#b8452f', x, 1.98, z, 0.95, 0.32, 0.95);
    pieza(poste, '#e9e6de', x, 0.62, z, 0.6, 0.05, 0.6);
    for (const dx of [-0.45, 0.45]) pieza(poste, madera, x + dx, 0.2, z, 0.22, 0.4, 0.22);
  }
  // Alcorques de las palmeras y jardineras de color salmón, como las del Muelle Chico.
  for (const [x, z] of [
    [-12, -2.15],
    [-24.5, -2.15],
    [-8, -2.15],
    [13, -1.5],
    [-4.4, -13.4],
    [3.4, -13.4],
    [-27, -10.4],
    [-16, -10.4],
  ])
    pieza(caja, '#3b3532', x, 0.05, z, 0.8, 0.12, 0.8);
  for (const z of [1.2, 3.2]) pieza(caja, '#d99a82', 1.05, 0.28, z, 0.3, 0.56, 1.1);

  // --- Las playas: la playita del Muelle Chico y la playa grande del sur ---
  function playa(x0: number, x1: number, fondoPlaya: number) {
    // La arena arranca a ras del paseo y baja 0,85 hasta la orilla; sigue un poco bajo el agua.
    const giro = Math.atan2(0.85, fondoPlaya),
      largo = fondoPlaya + 2.6,
      zc = largo / 2 - 0.2;
    superficie(caja, arena, (x0 + x1) / 2, -zc * Math.tan(giro) - 0.3 / Math.cos(giro), zc, x1 - x0, 0.6, largo / Math.cos(giro), 4, giro);
    for (let i = 0; i < (x1 - x0) * 2.5; i++)
      pieza(esfera, '#f6f8f5', x0 + azar() * (x1 - x0), -0.83, fondoPlaya + 1.3 + azar() * 0.8, 0.5 + azar() * 0.6, 0.05, 0.16);
    // Escalones del paseo a la arena.
    for (let k = 0; k < 3; k++) pieza(caja, '#d8cbb0', (x0 + x1) / 2, -0.12 - k * 0.14, 0.12 + k * 0.28, 2.4, 0.14, 0.3);
  }
  playa(-6.5, -1.6, 4.4);
  playa(-28, -18, 4.6);
  for (let i = 0; i < 30; i++) {
    const sur = i % 2 === 0;
    piedra(sur ? -28.6 + azar() : -18.3 + azar(), -0.35 - azar() * 0.4, 0.8 + azar() * 4.5, 0.35 + azar() * 0.5);
  }
  // Hamacas y sombrillas de palma en la playa grande.
  for (let x = -26.5; x < -19; x += 1.6) {
    const y = -0.85 * (2.4 / 4.6);
    pieza(poste, '#c9b48a', x, y + 0.85, 2.4, 0.05, 1.7, 0.05);
    pieza(sombrilla, '#b89a5e', x, y + 1.72, 2.4, 0.66, 0.26, 0.66);
    for (const dx of [-0.27, 0.27]) pieza(caja, '#f2f0ea', x + dx, y + 0.14, 2.9, 0.38, 0.06, 1.05, 0.18);
  }

  // --- Muelle Chico: losetas rojizas, norays y la escalera a la playita ---
  for (const z of [1.5, 3.5, 5.2]) for (const x of [-0.65, 1.05]) pieza(poste, '#2b2b2b', x, 0.15, z, 0.18, 0.3, 0.18);
  pieza(caja, '#9c9184', 0.2, -0.45, 5.55, 2, 0.9, 0.1);
  for (let k = 0; k < 4; k++) pieza(caja, '#cfc4af', -1.05, -0.12 - k * 0.18, 3.4 - k * 0.35, 0.5, 0.14, 0.35);

  // --- Estatuas del paseo: el marinero con su cabo y la mujer del pescador mirando al mar ---
  const bronce = '#5f4b36';
  for (const [x, mujer] of [
    [3.5, false],
    [4.8, true],
  ] as [number, boolean][]) {
    const z = -0.6;
    pieza(caja, '#cdbb9a', x, 0.3, z, 0.6, 0.6, 0.6);
    pieza(caja, '#e0d2b6', x, 0.62, z, 0.66, 0.05, 0.66);
    if (mujer) pieza(cono, bronce, x, 1.15, z, 0.28, 1, 0.28);
    else {
      for (const dx of [-0.08, 0.08]) pieza(poste, bronce, x + dx, 0.95, z, 0.1, 0.65, 0.1);
      pieza(poste, bronce, x, 1.45, z, 0.24, 0.5, 0.2);
    }
    pieza(esfera, bronce, x, 1.85, z, 0.12, 0.14, 0.12);
    for (const s of [-1, 1]) pieza(poste, bronce, x + s * 0.17, 1.4, z + 0.05, 0.07, 0.45, 0.07, 0.25, 0, s * 0.2);
    if (!mujer) pieza(disco, '#8a7651', x + 0.22, 1.15, z + 0.12, 0.16, 0.05, 0.16, Math.PI / 2);
  }

  // --- Calle de la Iglesia: suelo gris, vitrina con aperos de pesca y pérgolas de hierro oxidado ---
  {
    const vx = 7.5,
      vz = -8.25;
    pieza(caja, '#d9c9a5', vx, 0.01, vz, 2.4, 0.03, 1.6);
    for (let i = 0; i < 5; i++) pieza(esfera, '#8d8a7a', vx - 0.8 + azar() * 1.6, 0.04, vz - 0.5 + azar() * 1, 0.32, 0.04, 0.26);
    const boya = new T.TorusGeometry(0.2, 0.06, 5, 14);
    pieza(boya, '#c4422f', vx - 0.6, 0.05, vz + 0.4, 1, 1, 1, Math.PI / 2);
    boya.dispose();
    pieza(caja, '#2f62b5', vx + 0.3, 0.04, vz + 0.1, 1.4, 0.03, 0.08, 0, 0.5);
    for (let i = 0; i < 6; i++) pieza(esfera, '#3c3a38', vx + 0.6 + azar() * 0.5, 0.04, vz - 0.5 + azar() * 0.4, 0.08, 0.05, 0.08);
    // Marco de acero de los cristales.
    for (const dx of [-1.2, -0.4, 0.4, 1.2]) pieza(caja, '#4d5257', vx + dx, 0.05, vz, 0.05, 0.03, 1.62);
    for (const dz of [-0.8, 0, 0.8]) pieza(caja, '#4d5257', vx, 0.05, vz + dz, 2.42, 0.03, 0.05);
    ventanas.push([vx, 0.02, vz, 2.3, 0.01, 1.5]);
  }
  for (let x = 4.6; x < 11; x += 2.1) {
    pieza(caja, oxido, x, 1.25, -7.15, 0.1, 2.5, 0.1);
    pieza(caja, oxido, x, 2.45, -6.6, 0.08, 0.08, 1.2);
  }
  pieza(caja, oxido, 7.75, 2.5, -7.15, 6.6, 0.08, 0.08);

  // --- Plaza Patricio Calero: laureles de indias, bancos corridos y farolas ---
  for (const x of [-2, 2]) {
    pieza(caja, '#cdbb9a', x, 0.22, -11.3, 1.2, 0.44, 1.2);
    pieza(poste, '#6b5444', x, 1.1, -11.3, 0.18, 1.8, 0.18);
    for (let k = 0; k < 7; k++)
      pieza(esfera, k % 2 ? '#3f6b3a' : '#527d44', x + (azar() - 0.5) * 1.3, 2.3 + azar() * 0.6, -11.3 + (azar() - 0.5) * 1.3, 0.75, 0.6, 0.75);
  }
  for (const [x, z] of [
    [-4.2, -11],
    [3.3, -11],
  ])
    banco(x, z, Math.PI / 2);
  // Dibujo de losas oscuras en el suelo de la plaza.
  for (let i = -3; i <= 3; i++) pieza(caja, '#b7ab98', i * 1.25 - 0.5, 0.005, -11.25, 0.08, 0.02, 5.4);

  // --- Avenida Nuestra Señora del Carmen: peatonal, con toldos sobre los comercios y jardineras ---
  for (let x = -29; x < -6; x += 3.1) {
    pieza(caja, ['#b8452f', '#2a5f9e', '#e0b23c', verde][Math.abs(Math.round(x)) % 4], x, 2, -12.75, 1.6, 0.06, 0.6, -0.25);
    if (Math.abs(x + 14.5) > 1.5 && Math.abs(x + 25.5) > 1.5) pieza(caja, '#d99a82', x + 1.5, 0.25, -10.3, 0.5, 0.5, 0.5);
  }

  // --- Molino: torre troncocónica encalada, capirote de madera y cuatro aspas mirando a la plaza ---
  {
    const mx = 7.75,
      mz = -13.15;
    const torre = new T.CylinderGeometry(0.82, 1.08, 3.4, 16);
    superficie(torre, tenido(cal, '#f3efe6'), mx, 1.7, mz, 1, 1, 1, 2);
    torre.dispose();
    pieza(disco, '#d8cbb0', mx, 0.12, mz, 1.25, 0.24, 1.25);
    pieza(caja, verde, mx, 0.6, mz + 1.05, 0.55, 1.2, 0.1);
    pieza(caja, verde, mx + 0.4, 2.2, mz + 0.86, 0.3, 0.4, 0.06);
    pieza(cono, '#5a3d2a', mx, 3.85, mz, 0.92, 0.95, 0.92);
    pieza(poste, '#4a3222', mx, 3.65, mz + 0.95, 0.12, 0.7, 0.12, Math.PI / 2);
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      pieza(caja, '#6b4a32', mx + c * 1.2, 3.65 + s * 1.2, mz + 1.3, 2.4, 0.07, 0.07, 0, 0, a);
      pieza(caja, '#efe8d8', mx + c * 1.35, 3.65 + s * 1.35, mz + 1.32, 1.8, 0.42, 0.02, 0, 0, a);
    }
  }

  // --- Casas del casco: blancas, de azotea, con zócalo y carpintería azul o verde ---
  const tonos = [azul, verde, azul, madera];
  // Segunda fila tras el paseo, que da la espalda a la avenida.
  [-17.6, -14, -10.4, -7].forEach((x, i) => casa(x, -8.1, 3.4, 3.4 + ((i * 2) % 3) * 0.85, 3.6, tonos[i % 4]));
  casa(-26, -8.4, 6, 4.2, 3.2, azul);
  casa(-3.3, -7.3, 3.4, 3.4, 2.2, verde);
  // Alrededor de la plaza y en la acera sur de la avenida.
  casa(-3.6, -15.8, 3.2, 4.2, 3.4, verde);
  casa(3.6, -15.8, 3.2, 3.4, 3.4, azul);
  casa(-6.2, -14.3, 2, 3.4, 3.4, madera);
  casa(-18, -14.3, 3.6, 3.4, 3.4, azul);
  casa(-26, -14.3, 3.6, 4.2, 3.4, verde);
  casa(-29.6, -14.3, 3, 3.4, 3.4, azul);
  // Junto a la calle de la Iglesia y el molino, y el bloque frente a la explanada.
  casa(4.75, -12.5, 1.4, 3.4, 3.6, azul);
  casa(10.6, -12, 1.2, 2.7, 3.2, verde);
  casa(14.5, -11.6, 5.6, 4.2, 4, azul);
  // Al norte del puerto, bloques de apartamentos de tres y cuatro plantas.
  casa(24, 1.5, 6, 5.1, 4, verde);
  casa(31, 1.5, 5, 4.2, 4, azul);
  casa(24, -6, 6, 4.2, 5, azul);

  // Manzanas del fondo: bloques blancos de una a cuatro plantas, más altos hacia el norte y el sur.
  function bloque(x: number, z: number, w: number, h: number, d: number, tinte: string) {
    pieza(caja, blanco, x, h / 2, z, w, h, d);
    pieza(caja, '#efeae0', x, h + 0.1, z, w + 0.12, 0.2, d + 0.12);
    // Azotea: caseta de la escalera y depósito de agua, o el suelo pintado de almagre.
    if (azar() < 0.5) {
      pieza(caja, blanco, x - w * 0.22, h + 0.45, z - d * 0.15, 0.9, 0.7, 0.9);
      pieza(poste, '#e3ded4', x + w * 0.25, h + 0.4, z - d * 0.1, 0.5, 0.6, 0.5);
    } else pieza(caja, azar() < 0.5 ? '#b6553d' : '#d6d0c4', x, h + 0.21, z, w - 0.2, 0.04, d - 0.2);
    for (let y = 0.9; y < h - 0.4; y += 1.3)
      for (const s of [-1, 1]) pieza(caja, tinte, x + s * w * 0.25, y, z + d / 2 + 0.02, 0.5, 0.6, 0.04);
  }
  const solares: [number, number][] = [];
  for (let fila = 0; fila < 4; fila++)
    for (let x = -33 + (fila % 2) * 2; x < 41; x += 3.8 + azar() * 1.2) solares.push([x, -19.5 - fila * 4.2]);
  for (let fila = 0; fila < 4; fila++)
    for (let x = 20.5; x < 41; x += 4 + azar() * 1.5) solares.push([x, -15 + fila * 4]);
  for (const [x, zFila] of solares) {
    const z = zFila + (azar() - 0.5) * 0.8;
    if (azar() < 0.15 || (x > 21 && x < 34 && z > -8) || enVolcan(x, z)) continue;
    const alto = x > 18 || x < -24 ? 2.6 + azar() * 2.4 : 1.8 + azar() * 1.6;
    bloque(x, z, 2.8 + azar() * 1.2, alto, 2.6 + azar() * 0.6, azar() < 0.6 ? azul : verde);
  }

  // --- La marina: pantalanes flotantes entre el paseo y la explanada ---
  for (const x of [2.5, 6.4]) {
    pieza(caja, '#5d6b72', x, -0.72, 4.75, 0.7, 0.18, 8.5);
    pieza(caja, '#b7ab98', x, -0.6, 4.75, 0.8, 0.08, 8.6);
    for (const z of [2.5, 5.5, 8.5]) pieza(poste, '#55606a', x + 0.45, -0.3, z, 0.14, 1.2, 0.14);
  }
  // Pantalán de los barcos de Lobos, de tablones sobre pilotes, y las taquillas de las excursiones.
  pieza(caja, '#8a6a4c', 10.75, -0.06, 6.75, 2.5, 0.12, 5.5);
  for (const z of [4.5, 6.5, 8.5]) for (const x of [9.7, 11.8]) pieza(poste, '#4b3a2c', x, -0.5, z, 0.18, 0.9, 0.18);
  for (const x of [9.6, 11.9]) pieza(caja, '#e9e6de', x, 0.45, 6.75, 0.05, 0.05, 5.5);
  for (const [x, color] of [
    [12.9, '#2a7fb8'],
    [14.7, '#e0b23c'],
  ] as [number, string][]) {
    pieza(caja, '#f4f1ea', x, 0.65, 1.9, 0.95, 1.3, 0.95);
    pieza(caja, color, x, 1.36, 1.9, 1.1, 0.14, 1.1);
    ventanas.push([x, 0.95, 2.39, 0.55, 0.32, 0.04]);
  }

  // --- El dique del ferry: muro alto por fuera, escollera, pórtico de la rampa y baliza verde ---
  pieza(caja, '#cfcac0', 20.35, 1.2, 17.5, 0.7, 2.4, 25);
  pieza(caja, '#e2ddd3', 20.35, 2.44, 17.5, 0.78, 0.08, 25.1);
  for (let z = 6; z < 30; z += 2.6) pieza(caja, '#bdb7ad', 19.98, 1.2, z, 0.04, 2.38, 0.05);
  for (let i = 0; i < 170; i++) {
    const lejos = azar() * 2.6,
      z = 5.5 + azar() * 26;
    const s = 0.7 + azar() * 0.5;
    pieza(caja, ['#a9a49c', '#9b968f', '#b4afa6'][i % 3], 21 + lejos, 0.5 - lejos * 0.55, z, s, s, s, azar(), azar(), azar());
  }
  // Morro redondo con la baliza.
  pieza(poste, '#8f877b', 18.2, -0.72, 29.6, 5.2, 1.5, 3.4);
  pieza(poste, '#6a6663', 18.2, 0.03, 29.6, 5, 0.08, 3.2);
  for (let i = 0; i < 40; i++) {
    const a = azar() * Math.PI,
      r = 2.6 + azar() * 1.6;
    piedra(18.2 + Math.cos(a) * r, 0.2 - (r - 2.6) * 0.5, 30.2 + Math.sin(a) * r * 0.8, 0.5 + azar() * 0.4);
  }
  for (let j = 0; j < 4; j++)
    pieza(poste, j % 2 ? blanco : '#2e8b57', 19.6, 0.4 + j * 0.6, 30.4, 0.6 - j * 0.05, 0.6, 0.6 - j * 0.05);
  ventanas.push([19.6, 2.8, 30.4, 0.26, 0.32, 0.26]);
  pieza(piramide, '#2e8b57', 19.6, 3.15, 30.4, 0.3, 0.3, 0.3, 0, Math.PI / 4);
  // Norays, defensas y rayas de los carriles de embarque.
  for (let z = 6; z <= 28; z += 3) {
    pieza(poste, '#2b2b2b', 16.25, 0.2, z, 0.28, 0.4, 0.28);
    pieza(caja, '#1f1d1c', 15.95, -0.3, z + 1.5, 0.2, 0.7, 0.5);
  }
  for (const x of [17, 18, 19]) pieza(caja, '#e8e4da', x, 0.025, 17, 0.07, 0.02, 22);
  for (let z = -7; z < 0; z += 1.3) pieza(caja, '#e8e4da', 11.7, 0.025, z, 1.2, 0.02, 0.07);
  // Pórtico blanco de la rampa, donde el ferry atraca de popa.
  for (const x of [12.8, 15.7]) pieza(caja, '#f2f0ea', x, 1.6, 10.8, 0.24, 3.2, 0.24);
  pieza(caja, '#f2f0ea', 14.25, 3.25, 10.8, 3.3, 0.26, 0.3);
  pieza(caja, '#77736e', 14.25, -0.08, 11.75, 2.8, 0.1, 0.5);
  // Torres de luz del puerto.
  for (const [x, z] of [
    [11.5, 3.6],
    [17.2, -1],
  ]) {
    pieza(poste, '#c9cbc8', x, 2.4, z, 0.16, 4.8, 0.16);
    pieza(caja, '#4e5254', x, 4.85, z, 0.7, 0.18, 0.4);
    ventanas.push([x, 4.72, z, 0.6, 0.06, 0.3]);
  }
  // Marquesina sobre la puerta de la estación marítima.
  pieza(caja, '#f4f1ea', 15, 2.35, -3.6, 4.6, 0.12, 1);
  for (const x of [13, 17]) pieza(poste, '#e9e6de', x, 1.15, -3.25, 0.08, 2.3, 0.08);

  // --- La costa norte, tras el dique: rompientes sobre la lava ---
  for (let i = 0; i < 70; i++) piedra(21 + azar() * 20, -0.3 - azar() * 0.4, 6.3 + azar() * 2.2, 0.4 + azar() * 0.5);
  for (let i = 0; i < 26; i++) pieza(esfera, '#f6f8f5', 22 + azar() * 19, -0.82, 8.3 + azar() * 0.8, 0.7 + azar() * 0.7, 0.05, 0.2);
  pieza(caja, '#3a3431', 31.5, -0.45, 6.15, 21, 0.9, 0.3);

  // --- Enfrente, Lobos: malpaís bajo con hornitos, la montaña de La Caldera y el faro de Martiño ---
  // Mucho más cerca de lo que está (unos 4 km del puerto) para que entre en cuadro; en su rumbo real.
  {
    const [lx, lz] = enRumbo(0.28, 52);
    pieza(esfera, '#7d6a58', lx, -0.4, lz, 9, 0.95, 6.2, 0, 0.15);
    pieza(esfera, '#8f7a63', lx + 1.5, -0.25, lz + 0.5, 6.5, 0.8, 4.2, 0, 0.3);
    for (let i = 0; i < 14; i++) pieza(cono, '#6d5a4a', lx - 2 + azar() * 8, 0.45, lz - 2.5 + azar() * 5, 0.6, 0.6 + azar() * 0.5, 0.6);
    pieza(esfera, '#cdbb9d', lx - 4.6, -0.55, lz - 2.6, 2, 0.4, 1.4);
    // La Caldera, al suroeste: cono oscuro y achatado, con su cráter en lo alto.
    const tronco = new T.CylinderGeometry(0.4, 1, 1, 12);
    pieza(tronco, '#5e4a3f', lx - 4, 1, lz - 1.8, 3.6, 3.6, 3.2);
    pieza(disco, '#3f322b', lx - 4, 2.81, lz - 1.8, 1.2, 0.02, 1.05);
    tronco.dispose();
    pieza(poste, '#f4f1ea', lx + 8.2, 0.3, lz + 0.6, 0.35, 1.2, 0.35);
    pieza(poste, '#3a3431', lx + 8.2, 1, lz + 0.6, 0.3, 0.25, 0.3);
    ventanas.push([lx + 8.2, 1, lz + 0.6, 0.28, 0.2, 0.28]);
  }

  // --- Al norte, al otro lado de La Bocaina: Lanzarote, de Papagayo a Pechiguera ---
  // Los Ajaches, lomos pardos y rosados; la Montaña Roja junto a Playa Blanca, y su caserío blanco.
  {
    const capas = new Map<string, number[]>();
    const altura = (a: number, r: number) => {
      const dentro = (r - 62) / 12;
      // Los Ajaches: lomos redondeados, de unos 560 m, que la distancia aplana.
      const ajaches = 3.6 * Math.exp(-(((a - 1.07) / 0.17) ** 2)) + 1.6 * Math.exp(-(((a - 0.9) / 0.1) ** 2));
      const roja = 1.6 * Math.exp(-(((a - 1.44) / 0.04) ** 2));
      return -0.9 + suave(dentro * 1.6) * (1.1 + ajaches * dentro + roja + 0.25 * Math.sin(a * 41));
    };
    const punto = (a: number, r: number) => {
      const [x, z] = enRumbo(a, r);
      return new T.Vector3(x, altura(a, r), z);
    };
    const pasos = 48,
      [a0, a1] = [0.82, 1.72];
    for (let i = 0; i < pasos; i++)
      for (let j = 0; j < 3; j++) {
        const u0 = a0 + ((a1 - a0) * i) / pasos,
          u1 = a0 + ((a1 - a0) * (i + 1)) / pasos;
        const r0 = 62 + j * 4.5,
          r1 = Math.min(76, r0 + 4.5);
        const [p, q, u, w] = [punto(u0, r0), punto(u1, r0), punto(u0, r1), punto(u1, r1)];
        const media = (u0 + u1) / 2,
          monte = Math.abs(media - 1.06) < 0.2 && j > 0;
        // Tonos lavados por la calima: a trece kilómetros todo tira a malva.
        const color = monte ? ['#b9948c', '#ae8b86'][j - 1] : Math.abs(media - 1.44) < 0.05 && j ? '#a7766a' : ['#b5a29a', '#ab9890', '#a39089'][j];
        if (!capas.has(color)) capas.set(color, []);
        for (const v of [p, u, q, q, u, w]) capas.get(color)!.push(v.x, v.y, v.z);
      }
    for (const [color, vertices] of capas) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
      geo.computeVertexNormals();
      pieza(geo, color, 0, 0, 0, 1, 1, 1);
      geo.dispose();
    }
    // Playa Blanca, casitas blancas junto al agua entre la punta de Papagayo y la Montaña Roja.
    for (let i = 0; i < 12; i++) {
      const a = 1.24 + i * 0.016,
        r = 62.8 + (i % 3) * 0.8;
      const [x, z] = enRumbo(a, r);
      pieza(caja, '#f6f2ea', x, altura(a, r) + 0.3, z, 0.9, 0.8, 0.7);
    }
  }
  for (const geo of [cono, disco, sombrilla]) geo.dispose();

  return {
    // Veleros y lanchas en la marina, el barco de Lobos en su pantalán y barquillos junto al Muelle Chico.
    amarres: [
      [1, 4.45, 3.4, 0],
      [0, 4.45, 7.4, Math.PI],
      [2, 8.4, 7.2, 0],
      [0, 8.2, 2.6, Math.PI],
      [0, -2.3, 6.3, 1.2],
      [2, -1.5, 8.4, -0.4],
    ],
    // Dos barquillos varados en la playita.
    enSeco: [
      [0, -5.4, -0.35, 2.4, 1.3],
      [2, -2.8, -0.3, 2.1, 1.8],
    ],
    ferry: ferry(14.2, 20, 0, 'balearia'),
  };
}
