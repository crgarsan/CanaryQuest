import * as T from 'three';
import { PUEBLOS } from '../../data/pueblos';
import type { Sitio, Taller } from '../maqueta';
import { ferry } from './ferry';

type Rect = [number, number, number, number];

/**
 * Puerto del Rosario (Fuerteventura), trazado sobre la ortofoto PNOA. El Atlántico queda al este, así
 * que el plano va girado: +z es el este, mar adentro, y +x el norte. De norte a sur la escala es de
 * unos 14 m por unidad y de oeste a este de unos 20 m, para que el muelle grande no se aleje tanto
 * del pueblo. Al norte de la bahía, el muelle grande con el ferry, las navieras y los contenedores;
 * en su fondo, el puerto deportivo y la avenida marítima con esculturas; tierra adentro, la iglesia
 * del Rosario, la Casa Museo Unamuno, el Cabildo y la plaza de Las Cabras; al sur, el muelle chico,
 * el dique con el esqueleto del rorcual, Playa Chica y los hornos de cal. Detrás, la ciudad baja y
 * blanca y el llano pardo con sus lomas peladas. Las zonas pisables están en
 * `PUEBLOS['puerto-del-rosario'].plano.suelos`: si se mueve una pieza por la que se camina, hay que
 * mover allí su rectángulo.
 */
export function trazarPuertoDelRosario(t: Taller): Sitio {
  const { pieza, superficie, farol, azar, ventanas, blanco, madera } = t;
  const { caja, esfera, poste, piramide } = t.formas;
  const { cal, adoquin, basalto, teja } = t.materiales;
  const datos = PUEBLOS['puerto-del-rosario'];
  const tenido = (base: T.MeshStandardMaterial, color: string) => {
    const m = base.clone();
    m.color.set(color);
    return m;
  };
  const asfalto = tenido(cal, '#5f5c5a'),
    hormigon = tenido(cal, '#c9c3b7'),
    losetaRoja = tenido(adoquin, '#c98a72'),
    losetaClara = tenido(adoquin, '#d8c8b0'),
    arena = tenido(cal, '#efd49c'),
    mamposteria = tenido(adoquin, '#b39b7c'),
    piedraNegra = tenido(adoquin, '#55504b');
  const verde = '#2f6e3b',
    azul = '#2a5f9e',
    gris = '#8d9196',
    bronce = '#4f5f52',
    muelle = '#9a9184',
    roca = ['#4a413b', '#5b5048', '#6b5e52'];
  const suave = (v: number) => {
    const k = Math.min(1, Math.max(0, v));
    return k * k * (3 - 2 * k);
  };
  const disco = new T.CylinderGeometry(1, 1, 1, 20);
  const piedra = (x: number, y: number, z: number, r: number) =>
    pieza(esfera, roca[Math.floor(azar() * 3)], x, y, z, r * (1 + azar() * 0.4), r * (0.55 + azar() * 0.4), r, 0, azar() * 3);
  const dentro = ([x0, z0, x1, z1]: Rect, x: number, z: number, m = 0) =>
    x >= x0 - m && x <= x1 + m && z >= z0 - m && z <= z1 + m;

  // --- Tierra firme: bloques con la cara de arriba a ras del paseo y muro de muelle hacia el agua ---
  const tierras: Rect[] = [
    [20, -30, 76, 11], // la ciudad al norte de la bahía
    [30, 11, 76, 16], // la costa al norte del muelle grande
    [1, -30, 20, -6], // tras el puerto deportivo
    [-11, -30, 1, -9], // hacia Playa Chica
    [-76, -30, -11, -25], // tras la playa
    [-76, -25, -32, -22], // la costa al sur de la playa
  ];
  for (const [x0, z0, x1, z1] of tierras) pieza(caja, '#a89a86', (x0 + x1) / 2, -0.72, (z0 + z1) / 2, x1 - x0, 1.4, z1 - z0);
  // Muelles de hormigón: el grande, la explanada y el espigón del muelle chico, y el dique de la playa.
  const muelles: Rect[] = [
    [-34, 11, 30, 20],
    [-7, -9, 1, -2.5],
    [-20, -3, -7, -1],
    [-20, -17, -11, -14],
  ];
  for (const [x0, z0, x1, z1] of muelles) pieza(caja, muelle, (x0 + x1) / 2, -0.74, (z0 + z1) / 2, x1 - x0, 1.4, z1 - z0);
  const enTierra = (x: number, z: number) => z < -26 || tierras.some((r) => dentro(r, x, z));

  // --- Fondo: el llano pardo de la isla, con lomas redondeadas y peladas ---
  const lomas: [number, number, number, number][] = [
    [-12, -64, 13, 7], // x, z, radio y altura
    [28, -68, 15, 9],
    [60, -52, 11, 5.5],
    [-44, -56, 12, 6],
    [-66, -40, 9, 4],
    [8, -74, 10, 6],
  ];
  const fondo = (x: number, z: number) => {
    const tras = -z - 30;
    const llano = -0.06 + Math.max(0, tras - 14) * 0.035 + 0.35 * Math.sin(x * 0.17 + z * 0.11) * suave((tras - 14) / 8);
    let monte = 0;
    for (const [cx, cz, r, h] of lomas) monte = Math.max(monte, h * Math.exp(-(((x - cx) ** 2 + (z - cz) ** 2) / (r * r))));
    return llano + monte * suave((78 - Math.hypot(x, z)) / 8);
  };
  {
    const paso = 1.8,
      [x0, z0, x1, z1] = [-78, -78, 78, -26];
    const nx = Math.ceil((x1 - x0) / paso),
      nz = Math.ceil((z1 - z0) / paso);
    const p: T.Vector3[] = [];
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = x0 + (i + (azar() - 0.5) * 0.4) * paso,
          z = Math.min(z1, z0 + (j + (azar() - 0.5) * 0.4) * paso);
        p.push(new T.Vector3(x, fondo(x, z), z));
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
          if (Math.hypot(u.x, u.z) > 77) continue; // lo que asomaría tras el horizonte pintado
          const cx = (u.x + v.x + w.x) / 3,
            cz = (u.z + v.z + w.z) / 3,
            y = (u.y + v.y + w.y) / 3;
          normal.subVectors(v, u).cross(lado.subVectors(w, u)).normalize();
          const ruido = Math.sin(cx * 0.31) + Math.sin(cz * 0.37 + cx * 0.11);
          let color: string;
          if (y > 1.2) color = Math.abs(normal.y) < 0.85 ? '#8f6a4a' : ['#a98462', '#b38d68', '#9d7656'][Math.min(2, Math.floor(y / 3))];
          else color = ruido > 0.9 ? '#b99a74' : ruido < -0.8 ? '#a78a68' : '#c2a47c';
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
    // Aulagas y tabaibas sueltas por el llano.
    for (let i = 0; i < 160; i++) {
      const x = -74 + azar() * 148,
        z = -34 - azar() * 42;
      if (Math.hypot(x, z) > 75) continue;
      pieza(esfera, i % 3 ? '#8f8a5a' : '#a79a64', x, fondo(x, z) + 0.12, z, 0.32, 0.22, 0.32);
    }
  }

  // --- Firmes ---
  superficie(caja, asfalto, -2, -0.03, 15.5, 64, 0.08, 9, 5); // muelle grande
  superficie(caja, asfalto, 22.5, -0.03, 1, 5, 0.08, 21, 5); // avenida del puerto
  superficie(caja, losetaClara, 13, -0.03, -7.75, 24, 0.08, 3.5, 2.6); // avenida marítima
  superficie(caja, losetaRoja, 26.5, -0.03, -11.5, 27, 0.08, 4, 2.6); // calle de la iglesia
  superficie(caja, losetaRoja, 32.5, -0.035, -7.75, 15, 0.08, 3.5, 2.6); // plaza del Ayuntamiento
  superficie(caja, hormigon, -3, -0.03, -5.75, 8, 0.08, 6.5, 4); // explanada del muelle chico
  superficie(caja, hormigon, -13.5, -0.03, -2, 13, 0.08, 2, 4); // muelle chico
  superficie(caja, losetaClara, -4, -0.03, -11, 14, 0.08, 4, 2.6); // paseo hacia la playa
  superficie(caja, losetaClara, -8, -0.035, -20, 6, 0.08, 14, 2.6); // plaza sobre la playa
  superficie(caja, hormigon, -15.5, -0.03, -15.5, 9, 0.08, 3, 4); // dique
  superficie(caja, losetaClara, -21.5, -0.03, -26, 21, 0.08, 2, 2.6); // paseo tras la playa
  // Calles de la ciudad entre las manzanas, hacia el interior.
  for (const x of [12.5, 26, 43, 56]) superficie(caja, asfalto, x, -0.02, -21, 1.6, 0.05, 15, 5);
  superficie(caja, asfalto, 47, -0.02, -11.5, 26, 0.05, 1.6, 5);
  superficie(caja, asfalto, 48, -0.02, 12.8, 36, 0.05, 1.6, 5); // carretera de la costa norte

  // --- Bordes de los muelles: bordillo blanco, norays y barandilla en los paseos ---
  function borde(x0: number, z0: number, x1: number, z1: number, baranda = false) {
    const largo = Math.hypot(x1 - x0, z1 - z0),
      giro = Math.atan2(z1 - z0, x1 - x0);
    const mx = (x0 + x1) / 2,
      mz = (z0 + z1) / 2;
    pieza(caja, '#e7e1d4', mx, 0.03, mz, largo, 0.1, 0.3, 0, -giro);
    const n = Math.floor(largo / (baranda ? 1.2 : 3.2));
    for (let i = 0; i <= n; i++) {
      const k = i / Math.max(1, n),
        x = x0 + (x1 - x0) * k,
        z = z0 + (z1 - z0) * k;
      if (baranda) pieza(poste, '#2c5f87', x, 0.42, z, 0.06, 0.8, 0.06);
      else pieza(poste, '#2b2b2b', x, 0.18, z, 0.24, 0.36, 0.24);
    }
    if (baranda) {
      pieza(caja, '#2c5f87', mx, 0.82, mz, largo, 0.06, 0.07, 0, -giro);
      pieza(caja, '#2c5f87', mx, 0.5, mz, largo, 0.04, 0.05, 0, -giro);
    }
  }
  borde(19.85, -6, 19.85, 11, true); // avenida del puerto
  borde(1, -6.15, 19.85, -6.15, true); // avenida marítima
  borde(-7, -9.15, -10.85, -9.15, true); // paseo hacia la playa
  borde(-10.85, -9.15, -10.85, -14, true);
  borde(-10.85, -17, -10.85, -18.4, true);
  borde(-34, 11.15, 19.8, 11.15); // muelle grande, cara de la dársena
  borde(-33.85, 11.2, -33.85, 19.8);
  borde(-7, -2.5, 1, -2.5);
  borde(-19.85, -2.85, -19.85, -1.15);
  borde(-20, -1.15, -7, -1.15);
  borde(-20, -16.85, -11, -16.85);
  borde(-20, -14.15, -11, -14.15);

  // --- El muelle grande: espaldón y escollera al mar abierto, contenedores, torres de luz y el ferry ---
  pieza(caja, '#cfc8bb', -2, 0.42, 20.3, 64.4, 0.84, 0.6);
  pieza(caja, '#e2dccf', -2, 0.88, 20.3, 64.5, 0.08, 0.7);
  for (let i = 0; i < 230; i++) {
    const tipo = i < 190,
      lejos = azar() * 2.8;
    const x = tipo ? -35 + azar() * 66 : -34.6 - lejos,
      z = tipo ? 20.8 + lejos : 10.5 + azar() * 10.5;
    const s = 0.75 + azar() * 0.5;
    pieza(caja, ['#a9a49c', '#9b968f', '#b4afa6'][i % 3], x, 0.2 - lejos * 0.42, z, s, s, s, azar(), azar(), azar());
  }
  // Escollera de la costa norte, al otro lado del arranque del muelle.
  for (let i = 0; i < 120; i++) piedra(30.5 + azar() * 45, -0.3 - azar() * 0.4, 16.2 + azar() * 1.8, 0.4 + azar() * 0.5);
  // Morro del muelle con su baliza roja.
  for (let j = 0; j < 4; j++)
    pieza(poste, j % 2 ? blanco : '#c23a2e', -33.2, 0.45 + j * 0.7, 19.2, 0.8 - j * 0.07, 0.7, 0.8 - j * 0.07);
  ventanas.push([-33.2, 3.3, 19.2, 0.34, 0.42, 0.34]);
  pieza(piramide, '#c23a2e', -33.2, 3.7, 19.2, 0.36, 0.36, 0.36, 0, Math.PI / 4);
  // Contenedores apilados en la punta, de colores de naviera.
  const colores = ['#b23b2e', '#2f5f8f', '#d9a23a', '#3f7a4a', '#8a8f94', '#c9c3b7'];
  for (let fila = 0; fila < 3; fila++)
    for (let x = -32.2; x < -21; x += 3.15) {
      const alto = 1 + Math.floor(azar() * 3);
      for (let k = 0; k < alto; k++) {
        const z = 15.8 + fila * 1.35;
        pieza(caja, colores[Math.floor(azar() * colores.length)], x + 1.5, 0.6 + k * 1.22, z, 3, 1.2, 1.25);
        pieza(caja, '#2a2a2a', x + 1.5, 0.6 + k * 1.22, z + 0.63, 2.8, 0.06, 0.02);
      }
    }
  // Rayas de los carriles de embarque, norays y defensas negras en la cara del atraque.
  for (const z of [12.6, 13.9]) pieza(caja, '#e3b53c', -17, 0.025, z, 30, 0.02, 0.08);
  for (let x = -32; x <= 18; x += 4) pieza(caja, '#1f1d1c', x, -0.35, 10.95, 1.4, 0.7, 0.25);
  // Pasarela de embarque de pasajeros, junto al ferry.
  pieza(caja, '#d8d4cc', -26, 1.4, 12.4, 1.2, 2.8, 1.2);
  pieza(caja, '#7d8a93', -26, 2.9, 12.4, 1.4, 0.2, 1.4);
  pieza(caja, '#c9c6bf', -26, 2.3, 11.3, 0.8, 0.7, 2.2, 0.25);
  ventanas.push([-25.39, 1.7, 12.4, 0.04, 0.5, 0.7]);
  // Torres de luz del puerto.
  for (const [x, z] of [
    [-30, 13],
    [-10, 19.3],
    [8, 19.3],
    [26, 19.3],
  ]) {
    pieza(poste, '#c9cbc8', x, 3, z, 0.18, 6, 0.18);
    pieza(caja, '#4e5254', x, 6.05, z, 0.9, 0.2, 0.45);
    ventanas.push([x, 5.92, z, 0.8, 0.06, 0.35]);
  }
  // Marquesina y taquillas de las navieras ante la estación marítima.
  pieza(caja, '#f4f1ea', 14, 2.55, 18.6, 7.4, 0.12, 1.2);
  for (const x of [10.6, 17.4]) pieza(poste, '#e9e6de', x, 1.25, 19.1, 0.08, 2.5, 0.08);
  for (const [x, color] of [
    [5.4, '#c3282d'],
    [6.8, azul],
  ] as [number, string][]) {
    pieza(caja, '#f4f1ea', x, 0.65, 13.2, 0.95, 1.3, 0.95);
    pieza(caja, color, x, 1.34, 13.2, 1.05, 0.12, 1.05);
    ventanas.push([x, 0.95, 13.69, 0.55, 0.32, 0.04]);
  }

  // --- Puerto deportivo: pantalanes con sus fingers en la dársena interior ---
  for (const x of [5, 9.4, 13.8]) {
    pieza(caja, '#5d6b72', x, -0.72, -1, 0.8, 0.18, 10);
    pieza(caja, '#b7ab98', x, -0.6, -1, 0.9, 0.08, 10.1);
    for (const z of [-3.5, -0.5, 2.5]) pieza(poste, '#55606a', x + 0.48, -0.25, z, 0.16, 1.3, 0.16);
  }
  pieza(caja, '#b7ab98', 9.4, -0.6, 4, 9.7, 0.08, 0.8);
  // Muelle chico: baliza verde en la punta y un tinglado de la cofradía en la explanada.
  for (let j = 0; j < 4; j++)
    pieza(poste, j % 2 ? blanco : '#2e8b57', -19.3, 0.4 + j * 0.55, -2, 0.5 - j * 0.05, 0.55, 0.5 - j * 0.05);
  ventanas.push([-19.3, 2.55, -2, 0.22, 0.3, 0.22]);
  pieza(piramide, '#2e8b57', -19.3, 2.88, -2, 0.26, 0.26, 0.26, 0, Math.PI / 4);
  for (let x = -17; x <= -9; x += 2.5) pieza(poste, '#2b2b2b', x, 0.2, -2.8, 0.2, 0.4, 0.2);

  // --- Playa Chica: arena dorada que baja al agua entre el dique y la escollera del sur ---
  {
    const giro = Math.atan2(0.85, 6.5);
    superficie(caja, arena, -21, -0.92, -20.25, 20, 0.6, 10, 4, giro);
    for (let i = 0; i < 34; i++) pieza(esfera, '#f6f8f5', -30.5 + azar() * 19, -0.83, -18.3 + azar() * 0.7, 0.5 + azar() * 0.6, 0.05, 0.16);
    // Escollera del sur, que cierra la playa.
    for (let i = 0; i < 70; i++) piedra(-32.5 + (azar() - 0.5) * 2, -0.2 - azar() * 0.5, -25 + azar() * 9, 0.4 + azar() * 0.35);
    // Escollera al pie del dique.
    for (let i = 0; i < 70; i++) {
      const norte = azar() < 0.5;
      piedra(-20.5 + azar() * 9.5, -0.45 - azar() * 0.3, norte ? -13.6 - azar() * 0.4 : -17.4 + azar() * 0.4, 0.35 + azar() * 0.3);
    }
    for (let i = 0; i < 12; i++) piedra(-20.6 - azar() * 0.6, -0.4, -17 + azar() * 3, 0.4 + azar() * 0.3);
    // Rocas de la costa sur.
    for (let i = 0; i < 90; i++) piedra(-75 + azar() * 42, -0.3 - azar() * 0.5, -21.8 + azar() * 1.6, 0.4 + azar() * 0.5);
    // Sombrillas y hamacas.
    const sombrilla = new T.ConeGeometry(1, 1, 8);
    for (const x of [-27, -24.2, -21.4, -18.6, -15.8, -13.4]) {
      const z = -23.4,
        y = (-0.85 * (z + 25)) / 6.5;
      pieza(poste, '#e9e6de', x, y + 0.85, z, 0.05, 1.7, 0.05);
      pieza(sombrilla, x % 2 ? '#e7dcc4' : '#2f6e8f', x, y + 1.72, z, 0.7, 0.26, 0.7);
      pieza(caja, '#f1ede4', x + 0.5, y + 0.12, z + 0.2, 0.38, 0.06, 1.05);
    }
    sombrilla.dispose();
  }

  // --- Iglesia de Nuestra Señora del Rosario: blanca con molduras grises y la torre sobre la portada ---
  {
    const ix = 29,
      frente = -13.6,
      alto = 3.6;
    pieza(caja, blanco, ix, alto / 2, frente - 3, 4.6, alto, 6);
    pieza(caja, gris, ix, 0.15, frente - 3, 4.7, 0.3, 6.1);
    // Tejado de teja a dos aguas, tras el frontón.
    for (const s of [-1, 1]) superficie(caja, teja, ix + s * 1.2, alto + 0.35, frente - 3.2, 2.6, 0.14, 5.6, 1.85, 0);
    for (const s of [-1, 1]) pieza(caja, '#a8553a', ix + s * 1.15, alto + 0.32, frente - 3.2, 2.5, 0.12, 5.5, 0, 0, -s * 0.28);
    // Ventanas de los costados.
    for (const s of [-1, 1])
      for (const z of [frente - 1.6, frente - 4.4]) {
        pieza(caja, '#33302d', ix + s * 2.31, 2.3, z, 0.04, 0.9, 0.42);
        pieza(caja, gris, ix + s * 2.32, 2.3, z, 0.04, 1.05, 0.6);
      }
    // Pilastras grises en las esquinas y cornisa.
    for (const s of [-1, 1]) pieza(caja, gris, ix + s * 2.18, alto / 2, frente + 0.04, 0.34, alto, 0.1);
    pieza(caja, gris, ix, alto + 0.06, frente + 0.06, 4.8, 0.14, 0.16);
    // Portada: arco de medio punto con moldura gris y puerta de madera con reja.
    pieza(caja, gris, ix, 0.95, frente + 0.05, 1.45, 1.9, 0.06);
    pieza(disco, gris, ix, 1.9, frente + 0.05, 0.73, 0.06, 0.73, Math.PI / 2);
    pieza(caja, '#4a3a2c', ix, 0.9, frente + 0.09, 1.05, 1.8, 0.05);
    pieza(disco, '#4a3a2c', ix, 1.8, frente + 0.09, 0.52, 0.05, 0.52, Math.PI / 2);
    for (let k = -2; k <= 2; k++) pieza(caja, '#2a2522', ix + k * 0.18, 1.2, frente + 0.12, 0.03, 1.4, 0.02);
    // Tres ventanas en arco sobre la puerta.
    for (const dx of [-0.6, 0, 0.6]) {
      pieza(caja, gris, ix + dx, 2.75, frente + 0.05, 0.48, 0.62, 0.05);
      pieza(disco, gris, ix + dx, 3.06, frente + 0.05, 0.24, 0.05, 0.24, Math.PI / 2);
      pieza(caja, '#4a3a2c', ix + dx, 2.72, frente + 0.08, 0.32, 0.5, 0.04);
      ventanas.push([ix + dx, 2.75, frente + 0.1, 0.24, 0.4, 0.03]);
    }
    // Remate de la fachada en escalones curvos, con el reloj en medio.
    pieza(caja, blanco, ix, alto + 0.5, frente - 0.12, 2.6, 0.9, 0.3);
    pieza(caja, gris, ix, alto + 0.98, frente - 0.12, 2.75, 0.1, 0.36);
    for (const s of [-1, 1]) {
      pieza(caja, blanco, ix + s * 1.75, alto + 0.22, frente - 0.12, 1, 0.36, 0.3);
      pieza(caja, gris, ix + s * 1.62, alto + 0.42, frente - 0.1, 1.2, 0.09, 0.34, 0, 0, s * -0.42);
    }
    pieza(disco, gris, ix, alto + 0.5, frente + 0.04, 0.34, 0.05, 0.34, Math.PI / 2);
    pieza(disco, '#f8f6f0', ix, alto + 0.5, frente + 0.07, 0.26, 0.04, 0.26, Math.PI / 2);
    pieza(caja, '#222222', ix, alto + 0.55, frente + 0.1, 0.03, 0.15, 0.02);
    pieza(caja, '#222222', ix + 0.05, alto + 0.5, frente + 0.1, 0.12, 0.03, 0.02);
    // Torre: cuerpo con cornisa gris, campanario de dos arcos con sus campanas, bolas y chapitel.
    const tz = frente - 0.95,
      base = alto + 1.03;
    pieza(caja, blanco, ix, base + 0.35, tz, 1.9, 0.7, 1.9);
    pieza(caja, gris, ix, base + 0.74, tz, 2.1, 0.12, 2.1);
    const cuerpo = base + 0.8;
    pieza(caja, blanco, ix, cuerpo + 0.7, tz, 1.75, 1.4, 1.75);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) pieza(caja, gris, ix + sx * 0.8, cuerpo + 0.7, tz + sz * 0.8, 0.2, 1.4, 0.2);
    for (const [nx, nz] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ])
      for (const d of [-0.38, 0.38]) {
        const x = ix + nx * 0.88 + nz * d,
          z = tz + nz * 0.88 + nx * d,
          w = nx ? 0.04 : 0.5,
          dd = nx ? 0.5 : 0.04;
        pieza(caja, '#2f2b28', x, cuerpo + 0.8, z, w, 0.7, dd);
        pieza(disco, gris, x, cuerpo + 1.15, z, 0.3, 0.05, 0.3, nz ? Math.PI / 2 : 0, 0, nx ? Math.PI / 2 : 0);
        pieza(caja, gris, x, cuerpo + 0.42, z, nx ? 0.06 : 0.62, 0.07, nx ? 0.62 : 0.06);
      }
    for (const d of [-0.38, 0.38]) pieza(esfera, '#4f6b5c', ix + d, cuerpo + 0.82, tz, 0.17, 0.2, 0.17);
    pieza(caja, gris, ix, cuerpo + 1.46, tz, 2.0, 0.14, 2.0);
    pieza(caja, blanco, ix, cuerpo + 1.62, tz, 1.6, 0.2, 1.6);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) pieza(esfera, blanco, ix + sx * 0.66, cuerpo + 1.85, tz + sz * 0.66, 0.14, 0.14, 0.14);
    pieza(piramide, '#f1efe8', ix, cuerpo + 2.6, tz, 0.92, 1.8, 0.92, 0, Math.PI / 4);
    pieza(disco, gris, ix, cuerpo + 2.15, tz + 0.27, 0.13, 0.04, 0.13, Math.PI / 2 - 0.42);
    pieza(disco, '#1d1b1a', ix, cuerpo + 2.15, tz + 0.29, 0.07, 0.04, 0.07, Math.PI / 2 - 0.42);
    pieza(caja, '#3a2f2a', ix, cuerpo + 3.7, tz, 0.04, 0.45, 0.04);
    pieza(caja, '#3a2f2a', ix, cuerpo + 3.78, tz, 0.24, 0.04, 0.04);
    // Atrio: muretes de piedra oscura a los lados, peldaños en medio.
    for (const [x0, x1] of [
      [25.2, 27.6],
      [30.4, 32.8],
    ]) {
      superficie(caja, piedraNegra, (x0 + x1) / 2, 0.28, -13.3, x1 - x0, 0.56, 0.4, 0.8);
      pieza(caja, '#7b746c', (x0 + x1) / 2, 0.58, -13.3, x1 - x0 + 0.04, 0.06, 0.46);
    }
    for (let k = 0; k < 2; k++) pieza(caja, '#cfc5b6', ix, 0.04 + k * 0.06, -13.4, 2.8 - k * 0.4, 0.08, 0.5);
    // La cruz de piedra junto al atrio.
    pieza(caja, '#a07a62', 26.4, 0.32, -12.4, 0.5, 0.5, 0.5);
    pieza(caja, '#a07a62', 26.4, 1.05, -12.4, 0.12, 1, 0.12);
    pieza(caja, '#a07a62', 26.4, 1.3, -12.4, 0.5, 0.12, 0.12);
  }

  // --- Estatuas de bronce ---
  /** Figura de pie, con chaqueta y un libro abierto entre las manos, como la de Unamuno. */
  function lector(x: number, z: number) {
    for (const dx of [-0.1, 0.1]) {
      pieza(poste, bronce, x + dx, 0.37, z, 0.15, 0.74, 0.16);
      pieza(caja, '#3f4c42', x + dx, 0.04, z + 0.05, 0.13, 0.08, 0.26);
    }
    pieza(caja, bronce, x, 0.98, z, 0.44, 0.56, 0.25);
    pieza(caja, '#5d6e5f', x, 1.02, z + 0.13, 0.14, 0.42, 0.02);
    for (const s of [-1, 1]) {
      pieza(poste, bronce, x + s * 0.25, 1.0, z + 0.05, 0.11, 0.42, 0.11, -0.3);
      pieza(poste, bronce, x + s * 0.17, 0.86, z + 0.2, 0.1, 0.3, 0.1, 1.3, 0, s * 0.5);
      pieza(caja, '#7d8c7a', x + s * 0.11, 0.88, z + 0.3, 0.2, 0.02, 0.24, 0, 0, -s * 0.18);
    }
    pieza(poste, bronce, x, 1.3, z, 0.09, 0.08, 0.09);
    pieza(esfera, bronce, x, 1.44, z, 0.12, 0.15, 0.12);
    pieza(esfera, '#3f4c42', x, 1.36, z + 0.07, 0.08, 0.08, 0.06);
  }
  lector(23.2, -12.8);
  // Manuel Velázquez Cabrera, sentado en una silla sobre un bloque de piedra.
  {
    const x = 25.1,
      z = -12.5,
      y = 0.55;
    superficie(caja, tenido(cal, '#a19c94'), x, y / 2, z, 1.2, y, 1.15, 1);
    pieza(caja, '#3f4c42', x, y + 0.02, z, 0.7, 0.04, 0.7);
    for (const dx of [-0.2, 0.2]) for (const dz of [-0.2, 0.2]) pieza(caja, bronce, x + dx, y + 0.2, z + dz, 0.04, 0.4, 0.04);
    pieza(caja, bronce, x, y + 0.42, z, 0.46, 0.04, 0.46);
    pieza(caja, bronce, x, y + 0.75, z - 0.22, 0.46, 0.65, 0.04);
    pieza(caja, bronce, x, y + 0.75, z - 0.05, 0.4, 0.5, 0.24);
    for (const dx of [-0.1, 0.1]) {
      pieza(caja, bronce, x + dx, y + 0.5, z + 0.12, 0.15, 0.14, 0.38);
      pieza(caja, bronce, x + dx, y + 0.27, z + 0.3, 0.13, 0.46, 0.14);
    }
    pieza(poste, bronce, x + 0.2, y + 0.82, z + 0.08, 0.09, 0.32, 0.09, -0.8);
    pieza(poste, bronce, x - 0.2, y + 0.65, z + 0.1, 0.09, 0.3, 0.09, -1.2);
    pieza(esfera, bronce, x, y + 1.15, z - 0.03, 0.11, 0.14, 0.11);
  }
  /** Cabra de bronce: cuerpo, patas, cuello y los cuernos curvados hacia atrás. */
  function cabra(x: number, y: number, z: number, giro: number, escala = 1, empinada = false) {
    const c = Math.cos(giro),
      s = Math.sin(giro);
    const p = (dx: number, dy: number, dz: number): [number, number, number] => [x + (dx * c + dz * s) * escala, y + dy * escala, z + (-dx * s + dz * c) * escala];
    const inclina = empinada ? -0.7 : 0;
    pieza(esfera, '#3c4740', ...p(0, 0.55 + (empinada ? 0.2 : 0), 0), 0.2 * escala, 0.2 * escala, 0.36 * escala, inclina, giro);
    for (const [dx, dz, delante] of [
      [-0.1, 0.24, true],
      [0.1, 0.24, true],
      [-0.1, -0.24, false],
      [0.1, -0.24, false],
    ] as [number, number, boolean][]) {
      if (empinada && delante) pieza(poste, '#3c4740', ...p(dx, 0.8, dz + 0.12), 0.06 * escala, 0.36 * escala, 0.06 * escala, -0.9, giro);
      else pieza(poste, '#3c4740', ...p(dx, 0.2, dz), 0.06 * escala, 0.42 * escala, 0.06 * escala, 0, giro);
    }
    const cuello = empinada ? 0.62 : 0.4;
    pieza(poste, '#3c4740', ...p(0, 0.62 + cuello * 0.4, 0.38 + (empinada ? 0.08 : 0)), 0.1 * escala, 0.32 * escala, 0.1 * escala, 0.5, giro);
    pieza(caja, '#46524a', ...p(0, 0.78 + cuello * 0.5, 0.5 + (empinada ? 0.06 : 0)), 0.12 * escala, 0.13 * escala, 0.26 * escala, 0.5, giro);
    for (const dx of [-0.05, 0.05]) {
      pieza(caja, '#2e3631', ...p(dx, 0.98 + cuello * 0.5, 0.43), 0.03 * escala, 0.24 * escala, 0.03 * escala, -0.7, giro);
      pieza(caja, '#2e3631', ...p(dx, 1.06 + cuello * 0.5, 0.3), 0.03 * escala, 0.16 * escala, 0.03 * escala, -1.6, giro);
    }
    pieza(caja, '#2e3631', ...p(0, 0.58 + cuello * 0.2, 0.54), 0.04 * escala, 0.12 * escala, 0.04 * escala, 0, giro);
  }
  // Las Cabras: bloques de roca con el ganado encima y alrededor.
  {
    const rocas: [number, number, number, number, number][] = [
      [34.2, -8.6, 1.3, 0.9, 1.4],
      [35.8, -8.2, 1.2, 0.6, 1.1],
      [35.2, -9, 0.9, 0.5, 0.8],
    ];
    for (const [x, z, w, h, d] of rocas) {
      superficie(caja, tenido(basalto, '#857565'), x, h / 2, z, w, h, d, 1.4, 0.05);
      pieza(caja, '#958473', x, h + 0.02, z, w * 0.9, 0.05, d * 0.9);
    }
    cabra(34.2, 0.9, -8.5, 0.6, 0.95, true);
    cabra(35.8, 0.6, -8.2, -0.8, 0.9);
    cabra(36.3, 0, -7.65, 2.4, 0.85);
  }
  cabra(14.7, 0.12, -11, 0.4, 0.6); // el baifo
  pieza(caja, '#9a948a', 14.7, 0.06, -11, 0.7, 0.12, 0.7);
  // Esculturas de la avenida: dos volúmenes de granito pulido, un arco de acero corten y una ola de mármol.
  {
    superficie(caja, tenido(cal, '#8f8e8a'), 24.1, 0.1, -2.1, 1, 0.2, 1, 1);
    pieza(esfera, '#7f7f7b', 23.88, 0.62, -2.1, 0.42, 0.45, 0.4);
    pieza(esfera, '#868682', 24.32, 0.62, -2.1, 0.42, 0.45, 0.4);
    const arco = new T.TorusGeometry(0.9, 0.11, 6, 18, Math.PI * 1.4);
    pieza(arco, '#8a4a2a', 24.1, 0.95, 2.1, 1, 1, 1, 0, Math.PI / 2, -0.7);
    arco.dispose();
    pieza(caja, '#6b3a22', 24.1, 0.04, 2.1, 1, 0.08, 1);
    for (let k = 0; k < 6; k++) pieza(caja, '#efece4', 20.9, 0.2 + k * 0.28, 4.9, 0.7 - k * 0.06, 0.26, 0.24, 0, k * 0.42);
  }
  // Esqueleto del rorcual sobre el dique: cráneo, vértebras menguantes, costillas y aletas.
  {
    const hueso = '#e9e2cf',
      y = 0.35;
    pieza(caja, '#4a4542', -16, 0.12, -16.2, 5.2, 0.24, 1.2);
    pieza(piramide, hueso, -17.9, y + 0.15, -16.2, 0.45, 1.3, 0.3, 0, 0, Math.PI / 2);
    pieza(caja, hueso, -18.6, y + 0.02, -16.2, 0.9, 0.08, 0.5);
    for (let i = 0; i < 16; i++) {
      const x = -17.1 + i * 0.24,
        r = 0.13 - i * 0.006;
      pieza(disco, hueso, x, y + 0.25 - i * 0.008, -16.2, r, 0.12, r, 0, 0, Math.PI / 2);
      pieza(caja, hueso, x, y + 0.25 + r + 0.05, -16.2, 0.04, 0.12, 0.04);
      if (i > 0 && i < 8)
        for (const s of [-1, 1]) pieza(caja, hueso, x, y + 0.03, -16.2 + s * 0.24, 0.04, 0.5 - i * 0.02, 0.04, s * 0.7);
    }
    for (const s of [-1, 1]) pieza(caja, hueso, -16.9, y - 0.05, -16.2 + s * 0.5, 0.12, 0.04, 0.5, 0, s * 0.5);
    for (const dz of [-0.5, 0.5]) pieza(poste, '#3a3532', -16, y - 0.05, -16.2 + dz * 0.4, 0.06, 0.2, 0.06);
  }

  // --- Hornos de cal tras la playa: torres troncocónicas de mampostería con su boca ---
  {
    const horno = new T.CylinderGeometry(0.95, 1.3, 2, 14);
    for (const x of [-22.4, -19.6]) {
      superficie(horno, mamposteria, x, 1, -28.9, 1, 1, 1, 0.8);
      pieza(disco, '#6b5a48', x, 2.02, -28.9, 0.82, 0.04, 0.82);
      pieza(caja, '#2d2622', x, 0.45, -27.75, 0.55, 0.8, 0.1);
      pieza(disco, '#2d2622', x, 0.85, -27.75, 0.27, 0.1, 0.27, Math.PI / 2);
    }
    superficie(caja, mamposteria, -21, 0.6, -29.6, 5.4, 1.2, 1.2, 0.8);
    horno.dispose();
  }

  // --- La ciudad baja y blanca: casas de azotea por manzanas, con algún bloque más alto en el centro ---
  const casasPueblo: Rect[] = datos.casas.map((c) => [c.x - c.ancho / 2, c.z - c.fondo / 2, c.x + c.ancho / 2, c.z + c.fondo / 2]);
  const reservado: Rect[] = [
    ...(datos.plano.suelos ?? []).map((s) => s.r),
    ...casasPueblo,
    [26.4, -20, 31.6, -13], // la iglesia
    [-23.8, -30.6, -18.2, -27], // los hornos
    [-34, 10, 30, 23], // el muelle grande
  ];
  function cubo(x: number, z: number, w: number, h: number, d: number, tinte: string, pared: string) {
    const y = z < -28 ? fondo(x, z) - 0.05 : 0;
    pieza(caja, pared, x, y + h / 2, z, w, h, d);
    pieza(caja, '#e9e3d6', x, y + h + 0.08, z, w + 0.1, 0.16, d + 0.1);
    pieza(caja, '#d6d0c4', x, y + h + 0.02, z, w - 0.2, 0.06, d - 0.2);
    for (let piso = 0; piso < Math.floor(h / 1.7); piso++) {
      const wy = y + 0.85 + piso * 1.7;
      for (const s of [-1, 1]) {
        pieza(caja, tinte, x + s * w * 0.27, wy, z + d / 2 + 0.02, 0.5, 0.62, 0.04);
        if (azar() < 0.4) ventanas.push([x + s * w * 0.27, wy, z + d / 2 + 0.05, 0.3, 0.45, 0.02]);
      }
    }
    pieza(caja, tinte, x, y + 0.45, z + d / 2 + 0.02, 0.42, 0.9, 0.04);
    // En la azotea, la caseta de la escalera y el depósito de agua.
    if (azar() < 0.6) {
      pieza(caja, pared, x - w * 0.22, y + h + 0.45, z - d * 0.2, 0.9, 0.7, 0.9);
      pieza(poste, '#e3e0d8', x + w * 0.25, y + h + 0.4, z - d * 0.15, 0.5, 0.6, 0.5);
    }
  }
  const paredes = [blanco, blanco, blanco, '#f1e6cc', blanco, '#efdcb5', blanco, '#e8e1d6'];
  const tonos = [verde, azul, madera, '#5d6670'];
  for (let x = -74; x < 74; x += 4.3)
    for (let z = -50; z < 15; z += 4.6) {
      const w = 3 + azar() * 1.2,
        d = 3 + azar() * 0.8,
        cx = x + (azar() - 0.5) * 0.6,
        cz = z + (azar() - 0.5) * 0.6;
      if (Math.hypot(cx, cz) > 66 || azar() < 0.12) continue;
      if (!enTierra(cx - w / 2, cz - d / 2) || !enTierra(cx + w / 2, cz + d / 2) || !enTierra(cx - w / 2, cz + d / 2) || !enTierra(cx + w / 2, cz - d / 2)) continue;
      const caja4: Rect = [cx - w / 2, cz - d / 2, cx + w / 2, cz + d / 2];
      if (reservado.some((r) => r[0] < caja4[2] + 0.8 && r[2] > caja4[0] - 0.8 && r[1] < caja4[3] + 0.8 && r[3] > caja4[1] - 0.8)) continue;
      // Las calles que salen del centro hacia el interior.
      if ([12.5, 26, 43, 56].some((cxCalle) => Math.abs(cx - cxCalle) < w / 2 + 0.8) && cz < -13) continue;
      const centro = Math.hypot(cx - 20, cz + 14) < 22;
      // Cerca del mar, delante de la cámara, casas de una planta para no tapar el puerto ni la plaza.
      const pisos = cz > -9 ? 1 : centro && cz < -12 ? 1 + Math.floor(azar() * 2.6) : azar() < 0.7 ? 1 : 2;
      cubo(cx, cz, w, 1.2 + pisos * 1.7, d, tonos[Math.floor(azar() * 4)], paredes[Math.floor(azar() * paredes.length)]);
    }
  // Casa junto a la iglesia, entre ella y el Ayuntamiento.
  cubo(32.8, -15.3, 2.6, 3.4, 3.6, verde, blanco);

  // --- Farolas y bancos de los paseos ---
  for (const [x, z] of [
    [20.4, -4.5],
    [20.4, 2.5],
    [20.4, 9.5],
    [4.8, -6.5],
    [12.4, -6.5],
    [18, -6.5],
    [14, -9.9],
    [20, -13.1],
    [33, -13.1],
    [39.6, -9.5],
    [-3, -9.4],
    [-10.6, -11],
    [-10.6, -16],
    [-10.6, -22],
    [-30, -26.6],
    [-25, -26.6],
    [-12.5, -26.6],
    [-12, -15.5],
    [-8, -1.5],
    [-1, -3],
    [-18, 12],
    [0, 12],
    [-20, -25.2],
  ])
    farol(x, z);
  function banco(x: number, z: number, giro = 0) {
    pieza(caja, madera, x, 0.42, z, 1.5, 0.07, 0.45, 0, giro);
    pieza(caja, madera, x - Math.sin(giro) * 0.22, 0.7, z - Math.cos(giro) * 0.22, 1.5, 0.32, 0.06, 0, giro);
    for (const dx of [-0.62, 0.62]) pieza(caja, '#2e2b2a', x + Math.cos(giro) * dx, 0.21, z - Math.sin(giro) * dx, 0.08, 0.42, 0.42, 0, giro);
  }
  banco(15, -6.6, Math.PI);
  banco(6.5, -6.6, Math.PI);
  banco(-4, -9.6, Math.PI);
  banco(-26, -25.4, Math.PI);
  banco(31, -6.5, Math.PI);
  for (const [x, z] of datos.plano.palmeras) pieza(caja, '#4a4440', x, 0.05, z, 0.85, 0.12, 0.85);

  disco.dispose();

  return {
    amarres: [
      [1, 7.2, -3.6, Math.PI / 2],
      [1, 7.3, 0.9, -Math.PI / 2],
      [1, 11.6, -2.2, Math.PI / 2],
      [1, 11.7, 1.8, -Math.PI / 2],
      [0, 3.2, -3, Math.PI / 2],
      [2, 15.8, -2, Math.PI / 2],
      [0, -10, -4.2, 0],
      [2, -14, -4.4, 0],
      [0, -16, -0.2, Math.PI],
      [2, -4, 26, 0.4], // un pesquero que vuelve a puerto por mar abierto
    ],
    enSeco: [[0, -29, -0.3, -22.6, 1.6]],
    ferry: ferry(-26, 8.9, Math.PI / 2, 'balearia'),
  };
}
