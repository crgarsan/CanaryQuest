import * as T from 'three';
import type { Sitio, Taller } from '../maqueta';
import { ferry } from './ferry';

/**
 * Los Cristianos (Arona, Tenerife), trazado sobre la ortofoto PNOA a unos 20 m por unidad en el
 * centro. Norte hacia −z y la bahía abierta al sur (+z). De oeste a este: la playa de Las Vistas con
 * sus diques y su islote, el muelle largo del ferry con el mural en el muro del dique, la dársena de
 * los pescadores, la playa de Los Cristianos con su paseo, la plaza y la iglesia del Carmen, y el
 * paseo de levante, que acaba al pie de la montaña de Guaza. Detrás del pueblo, el cono de la
 * montaña Chayofita entre bloques de apartamentos; al oeste, sobre el mar, La Gomera.
 *
 * Licencias: el muelle del ferry corre de norte a sur, cuando el real se abre unos 40° hacia el
 * sureste, para que se camine en línea recta; Las Vistas se ha aplanado a la mitad de su hondura;
 * la iglesia, que está unas calles tierra adentro, se asoma a una plaza junto al paseo; Guaza queda
 * a la mitad de su distancia real y La Gomera, a 40 km, a unas 72 unidades y algo más alta.
 * Las zonas pisables están en `PUEBLOS['los-cristianos'].plano.suelos`.
 */
export function trazarLosCristianos(t: Taller): Sitio {
  const { pieza, superficie, casa, farol, azar, ventanas, blanco, madera } = t;
  const { caja, esfera, poste, piramide } = t.formas;
  const { cal, adoquin, basalto } = t.materiales;
  const tenido = (base: T.MeshStandardMaterial, color: string) => {
    const m = base.clone();
    m.color.set(color);
    return m;
  };
  const asfalto = tenido(cal, '#5f5c5a'),
    hormigon = tenido(cal, '#c9c3b7'),
    losetas = tenido(adoquin, '#cf9b7c'),
    plaza = tenido(adoquin, '#d8c6a6'),
    arenaDorada = tenido(cal, '#e9cf98'),
    arenaClara = tenido(cal, '#f0dcae'),
    roca = tenido(basalto, '#4a4441');
  const verde = '#2f6e3b',
    azul = '#2a5f9e',
    muelle = '#8a8277',
    rocas = ['#3a3330', '#4a4240', '#5b524c'];
  const suave = (v: number) => {
    const k = Math.min(1, Math.max(0, v));
    return k * k * (3 - 2 * k);
  };
  const cono = new T.ConeGeometry(1, 1, 10);
  const disco = new T.CylinderGeometry(1, 1, 1, 20);
  const cupula = new T.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  const sombrilla = new T.ConeGeometry(1, 1, 8);
  const piedra = (x: number, y: number, z: number, r: number) =>
    pieza(esfera, rocas[Math.floor(azar() * 3)], x, y, z, r * (1 + azar() * 0.4), r * (0.5 + azar() * 0.4), r, 0, azar() * 3);
  const espuma = (x: number, z: number, largo = 1) =>
    pieza(esfera, '#f3f6f3', x, -0.83, z, (0.5 + azar() * 0.6) * largo, 0.05, 0.16);

  // --- Relieve: la montaña de Guaza al este, la Chayofita detrás del pueblo y los llanos de Arona ---
  const GUAZA = { x: 52, z: 12 },
    CHAYOFITA = { x: -2, z: -27 };
  /** Tierra firme fuera del centro: el norte, la falda de Guaza que baja al mar y Las Américas. */
  const tierra = (x: number, z: number) => z < -12 || x > 30 + Math.max(0, z - 14) * 0.35 || (x < -30 && z < -3);
  const guaza = (x: number, z: number) => {
    const d = Math.hypot((x - GUAZA.x) / 22, (z - GUAZA.z) / 34) + 0.05 * Math.sin(x * 0.6 + z * 0.35);
    // Un domo pelado y pardo, con barranquillos que bajan de la cumbre.
    return d < 1 ? 20 * (1 - d) ** 1.1 * (1 + 0.06 * Math.sin(Math.atan2(z - GUAZA.z, x - GUAZA.x) * 9)) : 0;
  };
  const chayofita = (x: number, z: number) => {
    const r = Math.hypot(x - CHAYOFITA.x, (z - CHAYOFITA.z) * 1.15);
    if (r > 9.5) return 0;
    let h = 6 * (1 - r / 9.5) ** 1.2;
    // La herradura del cráter, abierta al sur.
    if (r < 2.6 && z > CHAYOFITA.z - 1) h -= (2.6 - r) * 0.5;
    return h;
  };
  const fondo = (x: number, z: number) => {
    if (!tierra(x, z)) return -2.4;
    const llano = -0.08 + Math.max(0, -14 - z) * 0.05 + Math.max(0, -40 - z) * 0.25 + 0.25 * Math.sin(x * 0.2 + z * 0.15) * suave((-16 - z) / 6);
    return Math.max(llano, llano + chayofita(x, z), guaza(x, z) + Math.min(0, llano));
  };
  {
    const paso = 1.6,
      [x0, z0, x1, z1] = [-78, -78, 78, 52];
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
          if (u.y < -0.9 && v.y < -0.9 && w.y < -0.9) continue; // bajo el mar
          const cx = (u.x + v.x + w.x) / 3,
            cz = (u.z + v.z + w.z) / 3,
            y = (u.y + v.y + w.y) / 3;
          if (cx > -30.5 && cx < 30.5 && cz > -12.5 && cz < 16) continue; // el pueblo lleva su propio suelo
          normal.subVectors(v, u).cross(lado.subVectors(w, u)).normalize();
          const ruido = Math.sin(cx * 0.37) + Math.sin(cz * 0.41 + cx * 0.13);
          let color: string;
          if (y < -0.3) color = '#4a413c'; // la roca que se mete en el agua
          else if (guaza(cx, cz) > 0.6)
            color = Math.abs(normal.y) < 0.75 ? '#6f5642' : ['#8f7152', '#9d7d5a', '#a98a64', '#b29470'][Math.min(3, Math.floor(y / 5 + ruido * 0.3))];
          else if (chayofita(cx, cz) > 0.4) color = Math.abs(normal.y) < 0.8 ? '#5a4232' : ruido > 0.5 ? '#6e5240' : '#634a39';
          else color = ruido > 0.8 ? '#a08a6e' : '#9a8366';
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
    // El sendero que sube en espiral por la Chayofita, como se ve en la ortofoto.
    for (let k = 0; k < 150; k++) {
      const a = k * 0.1,
        r = 9 - k * 0.05;
      const x = CHAYOFITA.x + Math.cos(a) * r,
        z = CHAYOFITA.z + (Math.sin(a) * r) / 1.15;
      pieza(caja, '#b79f80', x, fondo(x, z) + 0.04, z, 0.32, 0.05, 1.1, 0, -a);
    }
    // Tabaibas y cardones salpicando la falda de Guaza.
    for (let i = 0; i < 160; i++) {
      const x = 32 + azar() * 40,
        z = -20 + azar() * 60;
      const y = fondo(x, z);
      if (y < 0.3 || Math.hypot(x, z) > 74) continue;
      pieza(esfera, i % 3 ? '#7c8148' : '#5f7040', x, y + 0.15, z, 0.35, 0.3, 0.35);
    }
  }

  // --- Bloques de apartamentos y hoteles: blancos y crema, con balcones corridos y algunas tejas ---
  const fachadas = ['#f4efe3', '#efe2c8', '#f6f1e8', '#ead7b8', '#f2e6d0'];
  function bloque(x: number, z: number, w: number, d: number, pisos: number, tinte: string, teja = false) {
    const y = Math.max(-0.05, fondo(x, z) - 0.15),
      h = pisos * 0.95 + 0.3;
    pieza(caja, fachadas[Math.floor(azar() * fachadas.length)], x, y + h / 2, z, w, h, d);
    for (let k = 0; k < pisos; k++) {
      const yk = y + 0.75 + k * 0.95;
      // Balcón corrido y la franja oscura de los ventanales detrás.
      pieza(caja, '#3a4146', x, yk, z + d / 2 + 0.01, w * 0.86, 0.42, 0.04);
      pieza(caja, blanco, x, yk - 0.3, z + d / 2 + 0.18, w * 0.9, 0.08, 0.36);
      pieza(caja, tinte, x, yk - 0.12, z + d / 2 + 0.35, w * 0.9, 0.05, 0.04);
      if (k % 2 === 0) ventanas.push([x - w * 0.2, yk, z + d / 2 + 0.04, w * 0.25, 0.3, 0.04]);
    }
    if (teja) {
      pieza(piramide, '#b3563a', x, y + h + 0.45, z, w * 0.74, 0.9, d * 0.74, 0, Math.PI / 4);
    } else {
      pieza(caja, '#e7e1d5', x, y + h + 0.1, z, w + 0.1, 0.2, d + 0.1);
      if (azar() < 0.4) pieza(caja, '#5e9fc4', x + w * 0.2, y + h + 0.21, z, w * 0.3, 0.03, d * 0.4); // piscina en la azotea
    }
  }
  // Detrás del casco y de Las Vistas, en filas; se apartan de la Chayofita.
  for (let fila = 0; fila < 8; fila++)
    for (let x = -60 + (fila % 2) * 2.5; x < 34; x += 4.2 + azar() * 2 + fila * 0.4) {
      const z = -14.5 - fila * 4.6 + (azar() - 0.5);
      if (Math.hypot(x - CHAYOFITA.x, (z - CHAYOFITA.z) * 1.15) < 11.5 || Math.hypot(x, z) > 68 || azar() < 0.15) continue;
      bloque(x, z, 3 + azar() * 1.8, 2.8 + azar() * 0.8, 3 + Math.floor(azar() * (fila < 2 ? 4 : 6)), [verde, azul, madera][fila % 3], azar() < 0.35);
    }
  // La orilla de levante, hasta la falda de Guaza: hoteles escalonados frente a la bahía.
  for (let z = -10; z < 30; z += 4 + azar() * 1.5)
    for (const dx of [0, 5]) {
      const x = 32.5 + Math.max(0, z - 14) * 0.6 + dx + azar();
      if (guaza(x, z) > 2.5 || (z > 8 && z < 13 && dx === 0)) continue;
      bloque(x, z, 3.4 + azar(), 3.2, 2 + Math.floor(azar() * 4), azul, azar() < 0.3);
    }
  // Al oeste, pasada Las Vistas, el perfil de Playa de las Américas.
  for (let i = 0; i < 16; i++) {
    const x = -33 - azar() * 30,
      z = -5 - azar() * 14;
    if (Math.hypot(x, z) < 70) bloque(x, z, 3 + azar() * 2, 3 + azar(), 4 + Math.floor(azar() * 5), azul, azar() < 0.3);
  }
  // Un hotel alto en la punta de Las Vistas, como los que la cierran por poniente.
  bloque(-31.5, -8, 5, 3.6, 9, verde);

  // --- Suelo del pueblo: la tierra queda a ras del paseo (y = 0) ---
  pieza(caja, '#a8987f', 0, -0.72, -9.8, 61, 1.4, 5.6); // detrás de los paseos
  pieza(caja, '#a8987f', -17, -0.72, -5.75, 27, 1.4, 2.5); // paseo de Las Vistas
  pieza(caja, '#a8987f', 12, -0.72, -5, 36, 1.4, 5); // casco y plaza
  pieza(caja, '#a8987f', 15.25, -0.72, -1, 27.5, 1.4, 3); // paseo de la playa
  pieza(caja, '#a8987f', 30, -0.72, 6.75, 2, 1.4, 18.5); // tierra tras el paseo de levante
  pieza(caja, '#a8987f', 27.5, -0.72, 6.75, 3, 1.4, 12.5); // paseo de levante
  pieza(caja, '#a8987f', 29.5, -0.72, 14.25, 7, 1.4, 2.5); // mirador
  pieza(caja, muelle, -2.25, -0.75, 2.25, 7.5, 1.4, 13.5); // explanada del puerto
  pieza(caja, muelle, -1, -0.75, 18.5, 5, 1.4, 19); // muelle del ferry
  pieza(caja, muelle, 8.75, -0.75, 5.25, 1.5, 1.4, 9.5); // muelle de los pescadores
  pieza(caja, muelle, 7, -0.75, 9.3, 3, 1.4, 1.4); // su morro
  // Firmes: asfalto en el puerto, losetas en los paseos, adoquín claro en la plaza.
  superficie(caja, asfalto, -2.25, -0.03, 2.25, 7.5, 0.08, 13.5, 5);
  superficie(caja, asfalto, -1, -0.03, 18.5, 5, 0.08, 19, 5);
  superficie(caja, hormigon, 8.75, -0.03, 5.25, 1.5, 0.08, 9.5, 4);
  superficie(caja, hormigon, 7, -0.03, 9.3, 3, 0.08, 1.4, 4);
  superficie(caja, losetas, 15.25, -0.03, -1, 27.5, 0.08, 3, 2.6);
  superficie(caja, losetas, 27.5, -0.03, 6.75, 3, 0.08, 12.5, 2.6);
  superficie(caja, losetas, 29.5, -0.03, 14.25, 7, 0.08, 2.5, 2.6);
  superficie(caja, losetas, -16, -0.03, -5.75, 24, 0.08, 2.5, 2.6);
  superficie(caja, plaza, 11, -0.035, -6, 8, 0.08, 7, 2.2);
  // Calles del casco hacia el interior.
  for (const x of [1, 16.2, 27.4, -26.5, -14.5]) superficie(caja, asfalto, x, -0.02, -10, 1.3, 0.05, 4.4, 5);
  // Avenida que corre detrás de todo, de Las Vistas a Guaza.
  superficie(caja, asfalto, 0, -0.02, -11.6, 61, 0.06, 1.3, 5);
  for (let x = -28; x <= 28; x += 4) pieza(caja, '#e8e4da', x, 0.02, -11.6, 1.4, 0.02, 0.08);

  // --- Playas: arena que baja del paseo al agua, con su espuma, hamacas y sombrillas ---
  /** Arena en rampa de z0 (a ras del paseo) a z1 (y = −0,85, ya en el agua). */
  function arena(x0: number, x1: number, z0: number, z1: number, material: T.MeshStandardMaterial) {
    const largo = z1 - z0,
      giro = Math.atan2(0.85, largo),
      zc = (z0 + z1) / 2 + 0.65;
    const yc = -0.425 - 0.3 / Math.cos(giro) + ((z0 + z1) / 2 - zc) * Math.tan(giro);
    superficie(caja, material, (x0 + x1) / 2, yc, zc, x1 - x0, 0.6, largo + 1.5, 4, giro);
    for (let i = 0; i < (x1 - x0) * 1.6; i++) espuma(x0 + 0.4 + azar() * (x1 - x0 - 0.8), z1 + 0.3 + azar() * 0.8);
  }
  /** Filas de hamacas y sombrillas sobre una arena que baja `caida` por unidad desde `borde`. */
  function hamacas(x0: number, x1: number, z0: number, z1: number, lona: string, paso: number, borde: number, caida: number) {
    for (let z = z0; z <= z1; z += 1.5)
      for (let x = x0; x <= x1; x += paso) {
        const y = -caida * (z - borde) - 0.02;
        pieza(poste, '#e9e6de', x, y + 0.85, z, 0.05, 1.7, 0.05);
        pieza(sombrilla, lona, x, y + 1.72, z, 0.62, 0.24, 0.62);
        for (const dx of [-0.27, 0.27]) pieza(caja, '#f4f1ea', x + dx, y + 0.14, z + 0.45, 0.38, 0.06, 1.05, caida);
      }
  }
  arena(9.8, 22, 0.5, 5.5, arenaDorada);
  hamacas(11, 20.5, 1.6, 3.1, '#e8c25a', 1.3, 0.5, 0.17);
  // Las Vistas, más ancha y de arena más clara.
  arena(-26, -6.5, -4.5, 1, arenaClara);
  hamacas(-24.5, -8, -3.3, -1.8, '#2b5fa8', 1.25, -4.5, 0.155);
  // Juntas con el muro del puerto y con el muelle de los pescadores.
  pieza(caja, muelle, -6.25, -0.4, -1.75, 0.5, 1.2, 5.5);
  pieza(caja, muelle, 9.65, -0.4, 3, 0.3, 1.2, 5);

  // --- Costa de roca: bajo el paseo de levante y en las puntas ---
  function costa(x0: number, x1: number, z0: number, z1: number, n: number) {
    for (let i = 0; i < n; i++) {
      const k = azar();
      piedra(x0 + azar() * (x1 - x0), -0.2 - k * 0.6, z0 + azar() * (z1 - z0), 0.3 + azar() * 0.5);
    }
  }
  costa(24.5, 26, 1, 13, 70);
  costa(22, 26, 0.6, 2, 18);
  costa(26, 33, 15.6, 17, 40);
  superficie(caja, roca, 25.3, -0.45, 7, 1.6, 0.9, 12.5, 4);
  for (let z = 1.5; z < 15; z += 0.9) espuma(24.2, z);
  /** Pretil blanco con remate de piedra, a lo largo de x o de z. */
  function pretil(x0: number, z0: number, x1: number, z1: number) {
    const w = Math.max(0.3, x1 - x0),
      d = Math.max(0.3, z1 - z0);
    pieza(caja, '#f1ece2', (x0 + x1) / 2, 0.3, (z0 + z1) / 2, w, 0.6, d);
    pieza(caja, '#b9a184', (x0 + x1) / 2, 0.63, (z0 + z1) / 2, w + 0.06, 0.07, d + 0.06);
  }
  pretil(25.85, 0.5, 26.15, 13);
  pretil(26, 15.35, 33, 15.65);
  pretil(22, 0.35, 26, 0.65);

  // --- El puerto: explanada, estación, muelle del ferry con su dique y el mural ---
  // Escollera de bloques por fuera del muelle, al oeste y en la punta, y el muro del dique.
  pieza(caja, '#d8d1c3', -3.75, 0.7, 17.5, 0.5, 1.4, 22);
  pieza(caja, '#ebe4d6', -3.75, 1.45, 17.5, 0.62, 0.1, 22.1);
  for (let i = 0; i < 170; i++) {
    const punta = i > 130,
      lejos = azar() * 2.6;
    const x = punta ? -3.5 + azar() * 5.5 : -4.4 - lejos,
      z = punta ? 28.3 + lejos * 0.8 : 6 + azar() * 22.5;
    const s = 0.7 + azar() * 0.45;
    pieza(caja, ['#a9a49c', '#9b968f', '#b4afa6'][i % 3], x, 0.3 - lejos * 0.45, z, s, s, s, azar(), azar(), azar());
  }
  // El mural en la cara de dentro del muro: fondo marino azul con peces, algas y un pulpo.
  pieza(caja, '#2d6f9a', -3.47, 0.72, 17.5, 0.04, 1.3, 21.6);
  pieza(caja, '#1f5880', -3.46, 0.25, 17.5, 0.04, 0.36, 21.6);
  for (let z = 7.2; z < 28.2; z += 0.9) {
    pieza(cono, ['#3f9a63', '#5fb071', '#2f7f55'][Math.floor(azar() * 3)], -3.44, 0.35 + azar() * 0.2, z + azar() * 0.4, 0.15, 0.6 + azar() * 0.5, 0.04);
    if (azar() < 0.55) {
      const y = 0.75 + azar() * 0.5,
        zc = z + azar() * 0.6;
      const color = ['#f2a23a', '#f4d34a', '#e0573c', '#9fd3e6'][Math.floor(azar() * 4)];
      pieza(esfera, color, -3.43, y, zc, 0.03, 0.12, 0.26);
      pieza(piramide, color, -3.43, y, zc - 0.3, 0.03, 0.16, 0.16, Math.PI / 2, 0, 0);
    }
  }
  for (let k = 0; k < 6; k++) pieza(esfera, '#c64d79', -3.43, 0.9 - (k % 2) * 0.2, 21.4 + k * 0.18, 0.03, 0.3 - k * 0.03, 0.05);
  pieza(esfera, '#c64d79', -3.43, 1.1, 21.8, 0.04, 0.3, 0.35);
  // Morro del muelle con su baliza roja.
  pieza(poste, muelle, -1, -0.72, 28, 5, 1.5, 2.4);
  for (let j = 0; j < 4; j++)
    pieza(poste, j % 2 ? blanco : '#c23a2e', -2.6, 0.45 + j * 0.7, 28.2, 0.8 - j * 0.07, 0.7, 0.8 - j * 0.07);
  ventanas.push([-2.6, 3.3, 28.2, 0.34, 0.42, 0.34]);
  pieza(piramide, '#c23a2e', -2.6, 3.72, 28.2, 0.36, 0.38, 0.36, 0, Math.PI / 4);
  // Norais y defensas negras del atraque, rayas de los carriles y la rampa de los coches.
  for (let z = 10.5; z <= 27; z += 2.5) {
    pieza(poste, '#2b2b2b', 1.25, 0.2, z, 0.28, 0.4, 0.28);
    pieza(caja, '#1f1d1c', 1.6, -0.3, z + 1.2, 0.2, 0.7, 0.5);
  }
  for (const x of [-2.6, -1.4, -0.2]) pieza(caja, '#e3b53c', x, 0.025, 15.5, 0.08, 0.02, 9);
  for (let z = 10; z < 27; z += 2.4) pieza(caja, '#e8e4da', 1, 0.025, z, 0.09, 0.02, 1.2);
  pieza(caja, '#77736e', 1.9, -0.1, 12.2, 1, 0.12, 2.6, 0, 0, -0.14);
  for (const z of [10.8, 13.6]) pieza(caja, '#b8322b', 1.2, 1.3, z, 0.18, 2.6, 0.18);
  pieza(caja, '#b8322b', 1.2, 2.55, 12.2, 0.18, 0.18, 3);
  // Marquesina sobre la cola de embarque y torres de luz.
  for (const x of [-3, -0.4]) for (const z of [9.5, 12.5]) pieza(poste, '#e9e6de', x, 1.15, z, 0.1, 2.3, 0.1);
  pieza(caja, '#f4f1ea', -1.7, 2.35, 11, 3.2, 0.14, 4);
  for (const [x, z] of [
    [-5.5, -3],
    [-3, 25],
    [-5.5, 8.5],
  ]) {
    pieza(poste, '#c9cbc8', x, 2.4, z, 0.16, 4.8, 0.16);
    pieza(caja, '#4e5254', x, 4.85, z, 0.7, 0.18, 0.4);
    ventanas.push([x, 4.72, z, 0.6, 0.06, 0.3]);
  }
  // Taquillas de las navieras y marquesina de la estación marítima.
  for (const [x, color] of [
    [-0.75, '#c3282d'],
    [0.15, azul],
  ] as [number, string][]) {
    pieza(caja, '#f4f1ea', x, 0.65, 7.7, 0.85, 1.3, 0.9);
    pieza(caja, color, x, 1.34, 7.7, 0.95, 0.12, 1);
    ventanas.push([x, 0.95, 8.17, 0.5, 0.32, 0.04]);
  }
  pieza(caja, '#f4f1ea', -3, 2.3, 5, 6.2, 0.12, 1.1);
  for (const x of [-5.7, -0.3]) pieza(poste, '#e9e6de', x, 1.15, 5.4, 0.08, 2.3, 0.08);
  // Coches aparcados en la explanada, esperando el barco.
  for (let i = 0; i < 9; i++) {
    const x = -5.3 + (i % 3) * 1.2,
      z = -3 + Math.floor(i / 3) * 1.7;
    const color = ['#c9c6c0', '#3c4a5c', '#a33a32', '#e9e6de', '#2f2f31'][i % 5];
    pieza(caja, color, x, 0.25, z, 0.7, 0.32, 1.3);
    pieza(caja, color, x, 0.5, z + 0.05, 0.62, 0.24, 0.75);
  }

  // --- La dársena de los pescadores: pantalanes y la baliza verde en el morro ---
  for (const x of [3.3, 5.8]) {
    pieza(caja, '#5d6b72', x, -0.72, 4.5, 0.7, 0.18, 6);
    pieza(caja, '#b7ab98', x, -0.6, 4.5, 0.8, 0.08, 6.1);
    for (const z of [2.5, 4.5, 6.6]) pieza(poste, '#55606a', x + 0.45, -0.35, z, 0.12, 1.1, 0.12);
  }
  for (let j = 0; j < 4; j++)
    pieza(poste, j % 2 ? blanco : '#2e8b57', 5.9, 0.4 + j * 0.5, 9.4, 0.5 - j * 0.05, 0.5, 0.5 - j * 0.05);
  ventanas.push([5.9, 2.35, 9.4, 0.22, 0.28, 0.22]);
  pieza(piramide, '#2e8b57', 5.9, 2.65, 9.4, 0.26, 0.26, 0.26, 0, Math.PI / 4);
  for (let z = 2; z <= 8; z += 2) pieza(poste, '#2b2b2b', 8.15, 0.2, z, 0.2, 0.4, 0.2);
  // Escollera por fuera del muelle de los pescadores, del lado de la playa.
  for (let i = 0; i < 26; i++) piedra(9.7 + azar() * 0.9, -0.35 - azar() * 0.3, 6 + azar() * 4.5, 0.35 + azar() * 0.3);
  // Nasas y cajas de pescado en el muelle.
  for (const [x, z] of [
    [8.6, 3],
    [8.9, 3.6],
    [8.6, 6.4],
  ]) pieza(disco, '#3f5a4f', x, 0.2, z, 0.3, 0.4, 0.3);
  pieza(caja, '#4a8fc2', 8.8, 0.15, 5, 0.5, 0.3, 0.4);

  // --- Las Vistas: el dique que nace del puerto, el de poniente y el islote de la fuente ---
  const escollera = (ax: number, az: number, bx: number, bz: number) => {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) * 2.8);
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      for (let j = 0; j < 3; j++)
        piedra(ax + (bx - ax) * k + (azar() - 0.5) * 0.9, -0.25 + azar() * 0.3 - j * 0.22, az + (bz - az) * k + (azar() - 0.5) * 0.9, 0.35 + azar() * 0.3);
    }
  };
  escollera(-6.5, 9.5, -15, 6);
  escollera(-27, -3.5, -27.5, 6.5);
  escollera(-27.5, 6.5, -24, 8);
  {
    const fx = -17,
      fz = 3.6;
    for (let i = 0; i < 14; i++) piedra(fx + (azar() - 0.5) * 2, -0.3 + azar() * 0.3, fz + (azar() - 0.5) * 1.4, 0.45 + azar() * 0.3);
    pieza(disco, '#e9e4d8', fx, 0.05, fz, 0.6, 0.3, 0.6);
    pieza(poste, '#e6f3f5', fx, 0.6, fz, 0.12, 1, 0.12);
    pieza(esfera, '#eef8fa', fx, 1.15, fz, 0.42, 0.3, 0.42);
    pieza(esfera, '#f3fafb', fx, 0.25, fz, 0.8, 0.18, 0.8);
  }
  for (let i = 0; i < 12; i++) espuma(-15 + i * 0.75, 6.6 + azar() * 0.4);

  // --- Paseos: farolas, bancos y alcorques de las palmeras ---
  for (const [x, z] of [
    [2.5, 0.3],
    [8, 0.3],
    [15.5, 0.3],
    [22, 0.3],
    [28.6, 4],
    [28.6, 10],
    [-6, -6.8],
    [-13, -4.7],
    [-21, -4.7],
    [-27, -4.7],
    [7.4, -9.2],
    [14.6, -9.2],
    [1.3, 16],
    [1.3, 24],
  ])
    farol(x, z);
  function banco(x: number, z: number, giro = 0) {
    const c = Math.cos(giro),
      s = Math.sin(giro);
    pieza(caja, madera, x, 0.42, z, 1.5, 0.07, 0.45, 0, giro);
    pieza(caja, madera, x - s * 0.22, 0.7, z - c * 0.22, 1.5, 0.32, 0.06, 0, giro);
    pieza(caja, '#2e2b2a', x, 0.21, z, 1.3, 0.42, 0.4, 0, giro);
  }
  for (const [x, z, g] of [
    [6, 0.2, 0],
    [10, -8.8, 0],
    [12.5, -8.8, 0],
    [-11, -4.8, 0],
    [-19.5, -4.8, 0],
    [28.6, 7, Math.PI / 2],
    [29.5, 15.2, 0],
  ])
    banco(x, z, g);
  for (const [x, z] of [
    [4.2, 0.1],
    [12, 0.1],
    [19, 0.1],
    [25, 0.1],
    [8, -4],
    [14.2, -4],
    [-9, -4.9],
    [-17, -4.9],
    [-24, -4.9],
    [-5.4, -3.6],
    [28.4, 6],
  ])
    pieza(caja, '#6b5a4a', x, 0.05, z, 0.85, 0.12, 0.85);
  // Terrazas del paseo, con sombrillas.
  for (const [i, [x, z]] of [
    [16.8, -2],
    [20.2, -2],
    [-13.2, -6.6],
    [-9, -6.6],
    [3.4, -2],
  ].entries()) {
    pieza(poste, '#e9e6de', x, 0.95, z, 0.06, 1.9, 0.06);
    pieza(sombrilla, i % 2 ? verde : '#f4efe2', x, 1.98, z, 0.95, 0.32, 0.95);
    pieza(poste, '#e9e6de', x, 0.62, z, 0.7, 0.05, 0.7);
  }

  // --- Casco: casas bajas y blancas detrás del paseo, más altas hacia la avenida ---
  const tonos = [verde, azul, verde, madera];
  [1.5, 27.5].forEach((x, i) => casa(x, -4.4, 3, 3.4 + i * 1.7, 3.2, tonos[i]));
  [-2.5, 2, 16.5, 20.5, 24.5, 28.5].forEach((x, i) => casa(x, -8.4, 3.6, 3.4 + ((i * 5) % 3) * 1.7, 3.4, tonos[i % 4]));
  [-27, -15.5, -6.5].forEach((x, i) => casa(x, -8.6, 3.6, 3.4 + (i % 2) * 1.7, 3, tonos[(i + 1) % 4]));
  // A los lados de la iglesia, la plaza se cierra con dos casas de dos plantas.
  casa(7, -11.2, 2.8, 3.4, 3, azul);
  casa(16.5, -11.4, 3, 5.1, 3, verde);

  // --- Iglesia de Nuestra Señora del Carmen: blanca, con soportal de tres arcos y torre del reloj ---
  {
    const ix = 11,
      frente = -9.8,
      fondoNave = 5.2,
      iz = frente - fondoNave / 2,
      ocre = '#d8b35a',
      puerta = '#7a4a2c';
    pieza(caja, blanco, ix, 1.7, iz, 5, 3.4, fondoNave);
    pieza(caja, ocre, ix, 3.45, iz, 5.1, 0.12, fondoNave + 0.1);
    // Soportal: un arco grande en el centro y dos menores, sobre pilares; detrás, las puertas.
    pieza(caja, blanco, ix, 2.55, frente + 0.55, 5, 0.9, 1.1);
    pieza(caja, ocre, ix, 3.05, frente + 1.1, 5, 0.1, 0.12);
    for (const dx of [-2.3, -0.95, 0.95, 2.3]) pieza(caja, blanco, ix + dx, 1.05, frente + 0.95, 0.32, 2.1, 0.32);
    pieza(disco, blanco, ix, 2.1, frente + 1.08, 0.95, 0.05, 0.95, Math.PI / 2);
    for (const s of [-1, 1]) pieza(disco, blanco, ix + s * 1.62, 1.75, frente + 1.08, 0.66, 0.05, 0.66, Math.PI / 2);
    pieza(caja, puerta, ix, 1, frente + 0.03, 1.5, 2, 0.08);
    pieza(disco, puerta, ix, 2, frente + 0.03, 0.75, 0.08, 0.75, Math.PI / 2);
    for (const s of [-1, 1]) pieza(caja, puerta, ix + s * 1.62, 0.8, frente + 0.03, 0.8, 1.6, 0.08);
    ventanas.push([ix, 1.6, frente + 0.1, 0.5, 0.6, 0.04]);
    // Rejas negras entre los pilares y escalinata.
    for (const s of [-1, 1]) pieza(caja, '#1f1d1c', ix + s * 1.62, 0.45, frente + 1.05, 1.0, 0.9, 0.03);
    pieza(caja, '#e2dccf', ix, 0.06, frente + 1.6, 5.4, 0.12, 0.9);
    // Cimborrio sobre el crucero: tambor con arquillos de teja roja y una linterna con la cruz.
    pieza(disco, blanco, ix, 3.9, iz - 0.6, 1.3, 0.9, 1.3);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      pieza(disco, '#b4523a', ix + Math.sin(a) * 1.15, 4.4, iz - 0.6 + Math.cos(a) * 1.15, 0.3, 0.06, 0.3, Math.PI / 2, a);
    }
    pieza(cupula, '#b4523a', ix, 4.35, iz - 0.6, 1.2, 0.5, 1.2);
    pieza(caja, blanco, ix, 5, iz - 0.6, 0.6, 0.8, 0.6);
    pieza(piramide, blanco, ix, 5.55, iz - 0.6, 0.45, 0.35, 0.45, 0, Math.PI / 4);
    pieza(caja, '#3a2f2a', ix, 6, iz - 0.6, 0.05, 0.55, 0.05);
    pieza(caja, '#3a2f2a', ix, 6.1, iz - 0.6, 0.3, 0.05, 0.05);
    // Ventanales en arco de los costados.
    for (const s of [-1, 1])
      for (const z of [iz + 1.2, iz - 1.2]) pieza(caja, puerta, ix + s * 2.51, 1.9, z, 0.04, 1.1, 0.5);
    // Torre: fuste blanco y esbelto, el reloj, el campanario abierto y el chapitel pardo.
    const tx = ix + 3.1,
      tz = frente - 0.9;
    pieza(caja, blanco, tx, 3.3, tz, 1.2, 6.6, 1.2);
    pieza(caja, ocre, tx, 4.6, tz, 1.3, 0.1, 1.3);
    pieza(disco, '#f8f6f0', tx, 5.4, tz + 0.61, 0.32, 0.04, 0.32, Math.PI / 2);
    pieza(disco, '#2a2725', tx, 5.4, tz + 0.63, 0.06, 0.02, 0.06, Math.PI / 2);
    pieza(caja, '#2a2725', tx, 5.48, tz + 0.64, 0.03, 0.18, 0.02);
    pieza(caja, ocre, tx, 6.65, tz, 1.3, 0.1, 1.3);
    for (const dx of [-0.48, 0.48]) for (const dz of [-0.48, 0.48]) pieza(caja, blanco, tx + dx, 7.3, tz + dz, 0.22, 1.2, 0.22);
    pieza(esfera, '#8a6a2e', tx, 7.25, tz, 0.22, 0.28, 0.22);
    pieza(caja, blanco, tx, 7.95, tz, 1.2, 0.14, 1.2);
    pieza(poste, blanco, tx, 8.2, tz, 0.9, 0.36, 0.9);
    pieza(cono, '#7d5534', tx, 8.75, tz, 0.62, 0.8, 0.62);
    pieza(esfera, '#c9a64a', tx, 9.2, tz, 0.08, 0.08, 0.08);
    ventanas.push([tx, 5.4, tz + 0.63, 0.28, 0.28, 0.03]);
  }

  // --- Bloques caídos al pie de Guaza, donde su falda entra en el mar ---
  for (let i = 0; i < 60; i++) {
    const z = 17 + azar() * 30,
      x = 30 + Math.max(0, z - 14) * 0.35 + (azar() - 0.3) * 1.5;
    if (Math.hypot(x, z) < 74) piedra(x, -0.5, z, 0.5 + azar() * 0.6);
    if (i % 2) espuma(x - 0.8, z);
  }

  // --- Al oeste, a unos 40 km de mar: La Gomera, redonda y alta, con su meseta en el centro ---
  // Más cerca y algo más alta de lo que se vería, en su rumbo real (el oeste); la calima la aclara.
  {
    const enRumbo = (a: number, r: number) => [Math.sin(a) * r, Math.cos(a) * r];
    const centro = -1.5,
      medio = 0.3;
    const capas = new Map<string, number[]>();
    const punto = (a: number, r: number): T.Vector3 => {
      const [x, z] = enRumbo(a, r);
      const s = Math.min(1, Math.abs(a - centro) / medio);
      // Flancos empinados, meseta alta y los barrancos que la muerden.
      const alto = 4.2 * (1 - s ** 2.6) ** 0.7 + 0.35 * Math.sin(a * 60) * (1 - s);
      const dentro = (r - 70) / 6;
      return new T.Vector3(x, -0.9 + Math.max(0, alto) * Math.min(1, dentro * 1.6), z);
    };
    const pasos = 48;
    for (let i = 0; i < pasos; i++)
      for (let j = 0; j < 3; j++) {
        const a0 = centro - medio + (2 * medio * i) / pasos,
          a1 = centro - medio + (2 * medio * (i + 1)) / pasos;
        const r0 = 70 + j * 2,
          r1 = r0 + 2;
        const [p, q, u, w] = [punto(a0, r0), punto(a1, r0), punto(a0, r1), punto(a1, r1)];
        const color = ['#a9b6bb', '#9eadb4', '#94a4ac'][j];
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
  }
  for (const geo of [cono, disco, cupula, sombrilla]) geo.dispose();

  return {
    // Barquillos en la dársena y un barco de excursiones junto al muelle de los pescadores.
    amarres: [
      [0, 2.6, 3, Math.PI / 2],
      [2, 2.6, 5.6, Math.PI / 2],
      [0, 4.1, 4.2, -Math.PI / 2],
      [2, 5.1, 3, Math.PI / 2],
      [0, 6.6, 5.8, -Math.PI / 2],
      [1, 7.2, 3.4, Math.PI / 2],
      [0, 14, 10, 0.5],
      [1, -12, 9.5, 2.1],
    ],
    // Dos barquillos varados en la arena, junto al muelle.
    enSeco: [
      [0, 10.7, -0.3, 2.2, 1.3],
      [2, 11.6, -0.4, 3.2, 1.6],
    ],
    ferry: ferry(3.5, 19.5, 0, 'fred-olsen'),
  };
}
