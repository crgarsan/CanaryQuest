import * as T from 'three';
import type { Sitio, Taller } from '../maqueta';

/**
 * Gran Tarajal (Tuineje, Fuerteventura), trazado sobre la ortofoto PNOA y comprimido a escala de
 * maqueta: unos 20 m por unidad en planta, con las casas y la iglesia a su tamaño de maqueta. Norte
 * hacia −z y sin girar: la bahía mira al sur, al Atlántico abierto. De oeste a este: la marina tras su
 * contradique de baliza roja, la explanada del puerto y el largo dique con su codo, la playa de arena
 * negra con la avenida Paco Hierro, la plaza de la Candelaria con su fuente y la iglesia, y la boca del
 * barranco al pie de los montes del este. Detrás, el pueblo llena el valle entre lomas pardas y peladas.
 * Las zonas pisables están en `PUEBLOS['gran-tarajal'].plano.suelos`: si se mueve una pieza por la que
 * se camina, hay que mover allí su rectángulo.
 */
export function trazarGranTarajal(t: Taller): Sitio {
  const { pieza, superficie, azar, ventanas, blanco } = t;
  const { caja, esfera, poste, piramide } = t.formas;
  const { cal, adoquin } = t.materiales;
  const tenido = (base: T.MeshStandardMaterial, color: string) => {
    const m = base.clone();
    m.color.set(color);
    return m;
  };
  const asfalto = tenido(cal, '#5f5c5a'),
    hormigon = tenido(cal, '#a9a7a2'),
    baldosa = tenido(adoquin, '#b9b3aa'),
    plazaRoja = tenido(adoquin, '#cfa595'),
    arenaNegra = tenido(cal, '#4a4440'),
    grava = tenido(cal, '#a8987f'),
    mamposteria = tenido(adoquin, '#4f4945');
  const naranja = '#e08a4e',
    teja = '#b8573a',
    hierro = '#2e2b2a',
    muelle = '#8a8277',
    roca = ['#2f2a28', '#3d3634', '#4a4240'];
  const suave = (v: number) => {
    const k = Math.min(1, Math.max(0, v));
    return k * k * (3 - 2 * k);
  };
  const disco = new T.CylinderGeometry(1, 1, 1, 20);
  const cono = new T.ConeGeometry(1, 1, 8);
  // Prisma triangular a lo largo de z, con la cumbrera arriba: el hastial y el tejado de la iglesia.
  const hastial = new T.BufferGeometry();
  {
    const a = [-0.5, 0, 0.5],
      b = [0.5, 0, 0.5],
      c = [0, 1, 0.5],
      d = [-0.5, 0, -0.5],
      e = [0.5, 0, -0.5],
      f = [0, 1, -0.5];
    hastial.setAttribute(
      'position',
      new T.Float32BufferAttribute([...a, ...b, ...c, ...e, ...d, ...f, ...b, ...e, ...f, ...b, ...f, ...c, ...d, ...a, ...c, ...d, ...c, ...f, ...a, ...d, ...e, ...a, ...e, ...b], 3),
    );
    hastial.computeVertexNormals();
  }
  const piedra = (x: number, y: number, z: number, r: number) =>
    pieza(esfera, roca[Math.floor(azar() * 3)], x, y, z, r * (1 + azar() * 0.4), r * (0.5 + azar() * 0.4), r, 0, azar() * 3);

  // --- Fondo: lomas pardas y peladas a los dos lados del valle y el morro que cierra la bahía al este ---
  /** z de la orilla en cada x: la costa baja de poniente, el pueblo y el puerto, y el morro de levante. */
  const orillaZ = (x: number) => (x < -52 ? 3 : x < 38 ? -3.5 : 8 + (x - 38) * 0.9);
  const fondo = (x: number, z: number) => {
    const costa = orillaZ(x);
    if (z > costa) return -2.5;
    const tierra = costa - z;
    // El valle sube despacio hacia el norte, siguiendo el barranco.
    const valle = Math.max(0, -z - 34) * 0.06;
    // La montaña de poniente, que cae sobre el puerto y el lado oeste del pueblo.
    const oeste =
      suave((-13 - x) / 14) *
      suave(tierra / 6) *
      (4.5 + 11 * suave((-z + 2) / 32) + 1.8 * Math.sin(x * 0.27 + z * 0.19) + 1.2 * Math.sin(z * 0.47 - x * 0.1));
    // Las lomas de levante y el morro que baja al mar en acantilado.
    const este =
      suave((x - 45) / 10) *
      suave(tierra / 3) *
      (4 + 8 * suave((x - 50) / 14) + 1.6 * Math.sin(z * 0.33 + x * 0.12) + Math.sin(x * 0.5));
    return valle + Math.max(oeste, este);
  };
  {
    const paso = 1.6,
      [x0, z0, x1, z1] = [-78, -78, 78, 36];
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
          if (u.y < -0.95 && v.y < -0.95 && w.y < -0.95) continue; // bajo el agua
          const cx = (u.x + v.x + w.x) / 3,
            cz = (u.z + v.z + w.z) / 3,
            y = (u.y + v.y + w.y) / 3;
          // Llano del pueblo: lo tapa el suelo de las calles.
          if (y < 0.05 && [u, v, w].every((q) => q.x > -13 && q.x < 44 && q.z > -42 && q.z < -3.5)) continue;
          normal.subVectors(v, u).cross(lado.subVectors(w, u)).normalize();
          const ruido = Math.sin(cx * 0.37) + Math.sin(cz * 0.41 + cx * 0.13);
          let color: string;
          if (y < 0.4) color = ruido > 0.6 ? '#7a6a5a' : '#8b7a66';
          else if (Math.abs(normal.y) < 0.72) color = ruido > 0 ? '#5a4a40' : '#4e4039'; // tajos y acantilados
          else color = ['#8f7559', '#7d6450', '#6e5747', '#96785a'][Math.min(3, Math.floor(y / 4.5 + ruido * 0.35 + 0.5))];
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
    // Aulagas y tabaibas sueltas por las laderas.
    for (let i = 0; i < 260; i++) {
      const x = -76 + azar() * 152,
        z = -76 + azar() * 80,
        y = fondo(x, z);
      if (y < 0.8 || Math.hypot(x, z) > 72) continue;
      pieza(esfera, i % 3 ? '#8a8656' : '#a09a68', x, y + 0.1, z, 0.25 + azar() * 0.2, 0.2, 0.25 + azar() * 0.2);
    }
  }

  // --- Suelo del pueblo, del paseo y del puerto: la tierra queda a ras del paseo (y = 0) ---
  pieza(caja, '#857c71', 15.5, -0.72, -22.75, 57, 1.4, 38.5); // el pueblo, hasta el borde del valle
  pieza(caja, '#857c71', 13.25, -0.72, -1.75, 50.5, 1.4, 3.5); // avenida
  pieza(caja, muelle, -22, -0.75, 1.75, 20, 1.4, 10.5); // explanada del puerto
  pieza(caja, muelle, -42, -0.75, -1.25, 20, 1.4, 4.5); // calle hacia la marina
  pieza(caja, muelle, -49.5, -0.75, 11, 5, 1.4, 20); // muelle de poniente
  pieza(caja, muelle, -41, -0.75, 22.25, 22, 1.4, 2.5); // contradique
  pieza(caja, muelle, -14.5, -0.75, 17.5, 4, 1.4, 21); // dique
  pieza(caja, muelle, -18.25, -0.75, 29.5, 11.5, 1.4, 3); // codo del dique
  // Firmes: baldosa gris con cenefa naranja en el paseo, losas rojas y blancas en la plaza, asfalto y
  // hormigón en el puerto.
  superficie(caja, baldosa, 10.5, -0.03, -1.75, 45, 0.08, 3.5, 2.4);
  for (let x = -11.5; x < 33; x += 1) pieza(caja, x % 2 ? '#d98a5a' : '#cf7f50', x + 0.5, 0.015, -0.3, 1, 0.02, 0.45);
  superficie(caja, plazaRoja, -1.5, -0.03, -8, 17, 0.08, 9, 2);
  for (const x of [-7.5, -4.5]) pieza(caja, '#e8e0d2', x, 0.015, -8, 0.5, 0.02, 9);
  for (const z of [-11.2, -9.6]) pieza(caja, '#e8e0d2', -6, 0.015, z, 8, 0.02, 0.45);
  superficie(caja, asfalto, -22, -0.03, 1.75, 20, 0.08, 10.5, 5);
  superficie(caja, asfalto, -42, -0.03, -1.25, 20, 0.08, 4.5, 5);
  superficie(caja, hormigon, -49.5, -0.03, 11, 5, 0.08, 20, 4);
  superficie(caja, hormigon, -41, -0.03, 22.25, 22, 0.08, 2.5, 4);
  superficie(caja, hormigon, -14.5, -0.03, 17.5, 4, 0.08, 21, 4);
  superficie(caja, hormigon, -18.25, -0.03, 29.5, 11.5, 0.08, 3, 4);
  // Calles del pueblo entre las manzanas, y la que sube al norte junto al barranco.
  superficie(caja, asfalto, 20, -0.015, -8.6, 26, 0.04, 1.2, 5);
  for (const z of [-14.1, -19.6, -25.1, -30.6]) superficie(caja, asfalto, 10, -0.015, z, 46, 0.04, 1.2, 5);
  for (const x of [-12.2, 12.6, 22.6, 32.2]) superficie(caja, asfalto, x, -0.012, -22.5, 1.2, 0.04, 27, 5);
  for (let x = -60; x < -31; x += 2.4) pieza(caja, '#e8e4da', x, 0.02, -2.2, 1.2, 0.02, 0.09);
  // Aparcamiento de la explanada.
  for (let x = -31; x < -13; x += 1.3) pieza(caja, '#e8e4da', x, 0.025, 2.6, 0.07, 0.02, 1.6);

  // --- La playa de arena negra: baja del paseo al agua, con la orilla algo más metida al este ---
  {
    const giro = Math.atan2(0.85, 8.6);
    superficie(caja, arenaNegra, 14, -0.39 - 0.3 / Math.cos(giro), 4.3, 48, 0.6, Math.hypot(8.6, 0.85), 4, giro);
    // Arena mojada y espuma en la orilla.
    pieza(caja, '#2f2a27', 14, -0.82, 8.75, 48, 0.04, 0.9);
    for (let i = 0; i < 70; i++) pieza(esfera, '#f3f5f2', -9 + azar() * 46, -0.84, 8.9 + azar() * 1.2, 0.6 + azar() * 0.7, 0.05, 0.18);
    // Bordillo de piedra entre el paseo y la arena.
    pieza(caja, '#6d6762', 10.5, 0.02, 0.02, 45, 0.1, 0.18);
    // Pasarela de tablas que cruza la arena hasta la orilla.
    for (let z = 0.4; z < 7.6; z += 0.5) {
      const y = -0.78 * (z / 8) + 0.03;
      pieza(caja, z % 1 < 0.5 ? '#9b7c5c' : '#8d6f51', 22, y, z, 1.1, 0.05, 0.46);
    }
    // Parque infantil de colores sobre la arena, con su tobogán.
    const juego = ['#d8403a', '#f0c23a', '#2f7fc1', '#3c9b4c'];
    for (const [i, [x, z]] of [
      [25, 2.4],
      [27, 2.4],
      [25, 4.2],
      [27, 4.2],
      [28.6, 3.3],
    ].entries()) {
      const y = -0.78 * (z / 8);
      pieza(poste, juego[i % 4], x, y + 0.8, z, 0.12, 1.6, 0.12);
    }
    pieza(caja, '#d8403a', 26, -0.78 * (3.3 / 8) + 1.6, 3.3, 2.2, 0.12, 2);
    pieza(caja, '#f0c23a', 26, -0.78 * (3.3 / 8) + 1.75, 3.3, 2.3, 0.12, 0.12);
    pieza(caja, '#3c9b4c', 27.6, 0.35, 3.4, 0.6, 0.06, 2.1, 0.7, 0, 0);
    pieza(caja, '#2f7fc1', 24.9, 0.3, 3.3, 0.06, 0.06, 1.8);
    // Las rocas del morro de levante, donde se acaba la arena.
    for (let i = 0; i < 70; i++) {
      const k = azar();
      piedra(37.8 + azar() * 3 + k * 2, -0.2 - k * 0.6, -0.5 + k * 10, 0.4 + azar() * 0.6);
    }
  }

  // --- Avenida Paco Hierro: farolas altas, laureles en fila, bancos y terrazas ---
  function farola(x: number, z: number) {
    pieza(poste, '#a9adae', x, 2.1, z, 0.12, 4.2, 0.12);
    pieza(caja, '#a9adae', x, 4.15, z + 0.35, 0.08, 0.08, 0.8);
    pieza(caja, '#5b5f61', x, 4.08, z + 0.72, 0.36, 0.12, 0.26);
    ventanas.push([x, 4.0, z + 0.72, 0.28, 0.05, 0.2]);
  }
  for (let x = -6; x <= 33; x += 6) farola(x, -0.6);
  for (const [x, z] of [
    [-24, 6.6],
    [-14.5, 12],
    [-14.5, 22],
    [-46, -3],
    [-49.5, 14],
    [-38, 22.8],
  ])
    farola(x, z);
  function laurel(x: number, z: number, y = 0) {
    pieza(caja, '#5c5551', x, y + 0.05, z, 0.85, 0.1, 0.85);
    pieza(poste, '#8a8078', x, y + 0.9, z, 0.17, 1.8, 0.17);
    for (let k = 0; k < 7; k++)
      pieza(esfera, k % 2 ? '#3f6b3a' : '#527d44', x + (azar() - 0.5) * 1, y + 2.1 + azar() * 0.6, z + (azar() - 0.5) * 1, 0.62, 0.5, 0.62);
  }
  for (let x = 8.6; x < 33; x += 3.2) laurel(x, -3.05);
  for (const x of [-11, -5]) laurel(x, -3.05);
  function banco(x: number, z: number, giro = 0) {
    const [dx, dz] = [Math.sin(giro), Math.cos(giro)];
    pieza(caja, '#2f6e3b', x, 0.42, z, 1.5, 0.07, 0.45, 0, giro);
    pieza(caja, '#2f6e3b', x - dx * 0.22, 0.7, z - dz * 0.22, 1.5, 0.32, 0.06, 0, giro);
  }
  for (const x of [11, 17.4, 23.8, 30.2, -7.8]) banco(x, -2.3, Math.PI);
  // Terrazas con sombrillas al pie de las casas del paseo.
  const sombrilla = new T.ConeGeometry(1, 1, 8);
  for (const [i, x] of [8.8, 13.2, 19.6, 26, 30.4].entries()) {
    const z = -3.25;
    pieza(poste, '#e9e6de', x + 1.6, 0.95, z, 0.06, 1.9, 0.06);
    pieza(sombrilla, i % 2 ? '#e8e0cc' : '#c8553f', x + 1.6, 1.98, z, 0.95, 0.32, 0.95);
  }

  // --- Plaza de la Candelaria: la fuente de piedra entre palmeras y laureles ---
  {
    const fx = 2,
      fz = -8;
    pieza(disco, '#d9c6a4', fx, 0.25, fz, 1.35, 0.5, 1.35);
    pieza(disco, '#e6d7bb', fx, 0.52, fz, 1.42, 0.06, 1.42);
    pieza(disco, '#5f9fa8', fx, 0.47, fz, 1.2, 0.04, 1.2);
    pieza(poste, '#cdb894', fx, 0.9, fz, 0.32, 1.2, 0.32);
    for (const [y, r] of [
      [1.15, 0.85],
      [1.75, 0.55],
      [2.25, 0.32],
    ] as [number, number][]) {
      pieza(disco, '#d6c29d', fx, y, fz, r, 0.12, r);
      pieza(disco, '#7fb7bf', fx, y + 0.065, fz, r * 0.85, 0.02, r * 0.85);
      pieza(poste, '#cdb894', fx, y + 0.28, fz, 0.16, 0.5, 0.16);
    }
    pieza(esfera, '#d6c29d', fx, 2.65, fz, 0.12, 0.18, 0.12);
    // Chorros que caen de taza en taza.
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      pieza(caja, '#cfe8ea', fx + Math.sin(a) * 0.82, 0.8, fz + Math.cos(a) * 0.82, 0.04, 0.7, 0.04);
    }
    for (const [x, z] of [
      [-6.8, -4.6],
      [6.2, -7.8],
      [-2.6, -7.8],
    ])
      laurel(x, z);
    for (const [x, z, g] of [
      [-0.6, -8, Math.PI / 2],
      [4.6, -8, -Math.PI / 2],
    ] as [number, number, number][])
      banco(x, z, g);
  }

  // --- Iglesia de Nuestra Señora de la Candelaria: blanca, con pilastras anaranjadas y torre de teja ---
  {
    const ix = -6,
      frente = -12.5,
      fondoNave = 6.2,
      ancho = 4.2,
      alto = 3.4,
      iz = frente - fondoNave / 2;
    pieza(caja, blanco, ix, alto / 2, iz, ancho, alto, fondoNave);
    pieza(hastial, blanco, ix, alto, iz, ancho, 1.05, fondoNave);
    // Tejado de teja a dos aguas, que vuela un poco sobre los muros.
    const pendiente = Math.atan2(1.05, ancho / 2),
      faldon = Math.hypot(1.05, ancho / 2) + 0.15;
    for (const s of [-1, 1])
      pieza(caja, teja, ix + s * (ancho / 4), alto + 0.55, iz - 0.05, faldon, 0.12, fondoNave - 0.2, 0, 0, -s * pendiente);
    // Zócalo y pilastras anaranjadas: en las esquinas, a los lados de la puerta y por los costados.
    pieza(caja, naranja, ix, 0.18, iz, ancho + 0.04, 0.36, fondoNave + 0.04);
    for (const dx of [-1.98, -0.95, 0.95, 1.98]) pieza(caja, naranja, ix + dx, alto / 2, frente + 0.04, 0.26, alto, 0.08);
    for (const s of [-1, 1])
      for (const dz of [-1.6, -3.1, -4.6]) pieza(caja, naranja, ix + s * (ancho / 2 + 0.03), alto / 2, frente + dz, 0.06, alto, 0.24);
    // Portada: marco naranja, puerta de madera en arco de medio punto y, encima, ventana en arco.
    pieza(caja, naranja, ix, 1.05, frente + 0.05, 1.5, 2.1, 0.06);
    pieza(disco, naranja, ix, 2.1, frente + 0.05, 0.75, 0.06, 0.75, Math.PI / 2);
    pieza(caja, '#8a5a32', ix, 0.95, frente + 0.09, 1.1, 1.9, 0.05);
    pieza(disco, '#8a5a32', ix, 1.9, frente + 0.09, 0.55, 0.05, 0.55, Math.PI / 2);
    pieza(caja, '#5b3c22', ix, 1.05, frente + 0.12, 0.04, 1.9, 0.02);
    pieza(caja, '#33302d', ix, 3.05, frente + 0.05, 0.32, 0.5, 0.05);
    pieza(disco, '#33302d', ix, 3.3, frente + 0.05, 0.16, 0.05, 0.16, Math.PI / 2);
    ventanas.push([ix, 3.05, frente + 0.09, 0.24, 0.4, 0.03]);
    // Dos óculos a los lados.
    for (const dx of [-1.45, 1.45]) pieza(disco, '#d9935e', ix + dx, 2.2, frente + 0.05, 0.2, 0.05, 0.24, Math.PI / 2);
    // Ventanas en arco por los costados.
    for (const s of [-1, 1])
      for (const dz of [-2.35, -3.85]) {
        pieza(caja, '#2f4a3f', ix + s * (ancho / 2 + 0.02), 2.2, frente + dz, 0.04, 0.7, 0.5);
        pieza(disco, '#2f4a3f', ix + s * (ancho / 2 + 0.02), 2.55, frente + dz, 0.25, 0.04, 0.25, 0, 0, Math.PI / 2);
      }
    // Campanario a la derecha de la fachada: caña blanca con pilastras, dos huecos con sus campanas,
    // la fila de cinco arquillos, cornisa y tejadillo de teja a cuatro aguas con la cruz de hierro.
    const tx = ix + ancho / 2 + 0.68,
      tz = frente - 0.7,
      lado = 1.4;
    pieza(caja, blanco, tx, 2.9, tz, lado, 5.8, lado);
    pieza(caja, naranja, tx, 0.18, tz, lado + 0.04, 0.36, lado + 0.04);
    for (const dx of [-0.6, 0.6]) pieza(caja, naranja, tx + dx, 1.9, tz + lado / 2 + 0.03, 0.2, 3.8, 0.06);
    pieza(caja, naranja, tx, 1.6, tz + lado / 2 + 0.03, 0.22, 2.4, 0.06);
    pieza(disco, '#d9935e', tx, 3.4, tz + lado / 2 + 0.03, 0.2, 0.05, 0.28, Math.PI / 2);
    for (const dx of [-0.33, 0.33]) {
      pieza(caja, '#2b2a2c', tx + dx, 4.4, tz + lado / 2 + 0.01, 0.42, 0.9, 0.06);
      pieza(disco, '#2b2a2c', tx + dx, 4.85, tz + lado / 2 + 0.01, 0.21, 0.06, 0.21, Math.PI / 2);
      pieza(cono, '#4a5a48', tx + dx, 4.4, tz + lado / 2 - 0.15, 0.17, 0.32, 0.17);
    }
    for (const s of [-1, 1]) {
      pieza(caja, '#2b2a2c', tx + s * (lado / 2 + 0.01), 4.5, tz, 0.06, 0.8, 0.42);
      pieza(cono, '#4a5a48', tx + s * 0.4, 4.5, tz, 0.15, 0.28, 0.15);
    }
    pieza(caja, '#f2ede4', tx, 5.25, tz, lado + 0.1, 0.1, lado + 0.1);
    for (let k = -2; k <= 2; k++) pieza(caja, '#2b2a2c', tx + k * 0.24, 5.55, tz + lado / 2 + 0.01, 0.13, 0.32, 0.05);
    pieza(caja, '#f2ede4', tx, 5.9, tz, lado + 0.24, 0.12, lado + 0.24);
    pieza(piramide, teja, tx, 6.32, tz, (lado + 0.3) * 0.72, 0.75, (lado + 0.3) * 0.72, 0, Math.PI / 4);
    pieza(caja, hierro, tx, 7.0, tz, 0.04, 0.7, 0.04);
    pieza(caja, hierro, tx, 7.15, tz, 0.34, 0.04, 0.04);
    ventanas.push([tx, 4.4, tz, 0.7, 0.6, 0.7]);
    // A la izquierda, la nave baja con arcos: dos arcadas abajo y dos ventanas en arco arriba.
    const ax = ix - ancho / 2 - 1.4;
    pieza(caja, blanco, ax, 1.6, frente - 1.6, 2.8, 3.2, 3.2);
    pieza(caja, teja, ax, 3.26, frente - 1.6, 2.9, 0.1, 3.3);
    pieza(caja, naranja, ax, 0.18, frente - 1.6, 2.84, 0.36, 3.24);
    for (const dx of [-1.32, 0, 1.32]) pieza(caja, naranja, ax + dx, 1.6, frente + 0.02, 0.22, 3.2, 0.06);
    for (const dx of [-0.66, 0.66]) {
      pieza(caja, '#3b3a36', ax + dx, 0.75, frente + 0.01, 0.9, 1.1, 0.05);
      pieza(disco, '#3b3a36', ax + dx, 1.3, frente + 0.01, 0.45, 0.05, 0.45, Math.PI / 2);
      pieza(caja, '#2f6e5a', ax + dx, 2.45, frente + 0.01, 0.7, 0.45, 0.05);
      pieza(disco, '#2f6e5a', ax + dx, 2.68, frente + 0.01, 0.35, 0.05, 0.35, Math.PI / 2);
      ventanas.push([ax + dx, 2.45, frente + 0.04, 0.5, 0.35, 0.02]);
    }
  }

  // --- Casas: bloques de tres y cuatro plantas en colores de fachada, con azotea ---
  const colores = ['#f1ece2', '#e9a06d', '#f0c766', '#f4efe6', '#e7b48c', '#d97a4a', '#efe1c4', '#f2d38f', '#c9dbe0'];
  const carpinterias = ['#7a5a3e', '#3f5a6e', '#e8e4da', '#4b6b50'];
  function bloque(x: number, z: number, w: number, d: number, plantas: number, color: string, comercio = false, base = 0) {
    const h = 0.4 + plantas * 1.55;
    pieza(caja, color, x, base + h / 2, z, w, h, d);
    pieza(caja, '#8f857a', x, base + 0.2, z, w + 0.03, 0.4, d + 0.03);
    // Azotea con su pretil, el cuarto de la escalera y un depósito de agua.
    pieza(caja, '#f3eee4', x, base + h + 0.14, z, w + 0.08, 0.28, d + 0.08);
    pieza(caja, '#bfb6a8', x, base + h + 0.2, z, w - 0.25, 0.2, d - 0.25);
    if (azar() < 0.7) pieza(caja, color, x - w * 0.22, base + h + 0.55, z - d * 0.2, 1, 0.8, 1);
    if (azar() < 0.6) pieza(poste, '#e9e6de', x + w * 0.25, base + h + 0.6, z - d * 0.15, 0.55, 0.65, 0.55);
    const frente = z + d / 2,
      tinte = carpinterias[Math.floor(azar() * carpinterias.length)];
    const n = Math.max(1, Math.round(w / 1.25));
    for (let k = 0; k < plantas; k++) {
      const y = base + 0.4 + k * 1.55 + 0.8;
      for (let i = 0; i < n; i++) {
        const wx = x - w / 2 + (w / n) * (i + 0.5);
        if (k === 0 && comercio) continue;
        pieza(caja, tinte, wx, y, frente + 0.03, 0.62, 0.86, 0.05);
        pieza(caja, '#3a4650', wx, y, frente + 0.05, 0.46, 0.7, 0.03);
        if ((i + k) % 2 === 0) ventanas.push([wx, y, frente + 0.07, 0.4, 0.6, 0.02]);
      }
      // Balcón corrido en algunas plantas altas.
      if (k > 0 && (k + Math.round(x)) % 3 === 0) {
        pieza(caja, '#efe9dd', x, y - 0.5, frente + 0.3, w * 0.86, 0.08, 0.6);
        pieza(caja, tinte, x, y - 0.06, frente + 0.58, w * 0.86, 0.05, 0.04);
        for (let j = -4; j <= 4; j++) pieza(caja, tinte, x + j * w * 0.1, y - 0.27, frente + 0.58, 0.04, 0.42, 0.04);
      }
    }
    if (comercio) {
      // Bajo de tiendas y bares: escaparate, puerta y toldo.
      pieza(caja, '#33404a', x, base + 0.95, frente + 0.03, w * 0.82, 1.1, 0.05);
      ventanas.push([x, base + 0.95, frente + 0.06, w * 0.78, 1, 0.02]);
      pieza(caja, ['#c8553f', '#2f6e3b', '#2a5f9e', '#e8b33a'][Math.floor(azar() * 4)], x, base + 1.7, frente + 0.4, w * 0.86, 0.06, 0.8, 0.3);
    }
  }
  const tono = () => colores[Math.floor(azar() * colores.length)];
  // Primera línea, de cara al paseo: más alta y con bajos comerciales.
  for (let x = 7.6; x < 32.5; ) {
    const w = 3 + azar() * 1.4;
    if (x + w > 33) break;
    bloque(x + w / 2, -5.9, w, 4.4, 3 + Math.floor(azar() * 2), tono(), true);
    x += w + 0.05;
  }
  bloque(-11.5, -6.2, 3, 4.6, 3, '#e9a06d', true);
  // Detrás de la plaza: las casas que la cierran por el norte.
  for (const [x, w] of [
    [-0.9, 3.2],
    [2.4, 3.2],
    [5.6, 3],
  ])
    bloque(x, -14.8, w, 4.2, 2 + Math.floor(azar() * 2), tono(), true);
  // Las demás manzanas, en cuadrícula, con calles entre ellas.
  const calles = [-12.2, 12.6, 22.6, 32.2];
  for (const zf of [-11.35, -16.85, -22.35, -27.85, -33.35]) {
    for (let x = -13; x < 31.6; ) {
      const w = 2.8 + azar() * 1.4;
      const x0 = x,
        x1 = x + w;
      x = x1 + 0.05;
      if (x1 > 31.6) break;
      if (calles.some((c) => c > x0 - 0.7 && c < x1 + 0.7)) continue;
      // Hueco de la iglesia, de la plaza y de la primera línea.
      if (zf > -20 && x1 > -11.2 && x0 < -2.4) continue;
      if (zf > -12 && x0 < 7.4) continue;
      if (zf === -16.85 && x0 > -2.4 && x1 < 7.4) continue;
      bloque((x0 + x1) / 2, zf, w, 4.2, 1 + Math.floor(azar() * 3), tono(), azar() < 0.25);
    }
  }
  // Al otro lado del barranco y por la vega hacia el norte, casas más bajas y sueltas.
  for (let i = 0; i < 46; i++) {
    const x = i < 16 ? 39 + azar() * 6 : -10 + azar() * 50,
      z = i < 16 ? -5 - azar() * 30 : -38 - azar() * 26;
    if (Math.abs(x - 35.5) < 3.5) continue;
    const y = fondo(x, z);
    if (y > 2.5) continue;
    bloque(x, z, 2.6 + azar(), 2.6 + azar(), 1 + Math.floor(azar() * 2), tono(), false, Math.max(0, y) - 0.1);
  }

  // --- El barranco de Gran Tarajal: cauce de grava encauzado entre muros, con sus tarajales ---
  {
    superficie(caja, grava, 35.5, -0.02, -8, 5, 0.06, 16, 3);
    for (const x of [32.85, 38.15]) superficie(caja, mamposteria, x, 0.2, -10, 0.3, 0.8, 20, 0.9);
    // Más arriba sigue el cauce, ya entre huertas y casas.
    for (let z = -18; z > -74; z -= 2) {
      const x = 35.5 + Math.sin(z * 0.08) * 2.5;
      pieza(caja, '#a8987f', x, fondo(x, z) + 0.02, z, 4.2, 0.05, 2.1, 0, Math.cos(z * 0.08) * 0.2);
    }
    // Tarajales: matas plumosas de un verde grisáceo.
    function tarajal(x: number, z: number, y = 0) {
      pieza(poste, '#6b5a4a', x, y + 0.45, z, 0.1, 0.9, 0.1, 0.15, 0, 0.1);
      for (let k = 0; k < 6; k++)
        pieza(esfera, k % 2 ? '#7f8f74' : '#94a184', x + (azar() - 0.5) * 1.1, y + 1 + azar() * 0.7, z + (azar() - 0.5) * 1.1, 0.45, 0.6, 0.45);
    }
    for (const [x, z] of [
      [33.8, -14],
      [37.2, -12.6],
      [37.3, -5.5],
      [33.7, -3.5],
      [37.4, -15.4],
    ])
      tarajal(x, z);
    for (let z = -20; z > -70; z -= 3.5) {
      const x = 35.5 + Math.sin(z * 0.08) * 2.5 + (azar() - 0.5) * 3;
      tarajal(x, z, fondo(x, z));
    }
  }

  // --- El puerto: explanada, nave, dique con espaldón y escollera, marina y contradique ---
  // Nave blanca del puerto sobre la explanada.
  pieza(caja, '#f1eee8', -23, 1.3, -1, 7.6, 2.6, 2.8);
  pieza(caja, '#c9c3b7', -23, 2.66, -1, 7.8, 0.12, 3);
  pieza(caja, '#2a5f9e', -23, 0.2, -1, 7.64, 0.4, 2.84);
  for (const dx of [-2.6, 0, 2.6]) {
    pieza(caja, '#5d6b72', -23 + dx, 1, 0.42, 1.6, 1.8, 0.05);
    ventanas.push([-23 + dx, 2.1, 0.44, 1.2, 0.3, 0.02]);
  }
  // Defensas y norays en el cantil de la explanada y del dique.
  for (let x = -31; x <= -17; x += 2.2) pieza(poste, hierro, x, 0.18, 6.75, 0.24, 0.36, 0.24);
  for (let z = 8; z <= 27; z += 2.4) pieza(poste, hierro, -16.25, 0.18, z, 0.24, 0.36, 0.24);
  for (let x = -40; x <= -32; x += 2.6) pieza(caja, '#1f1d1c', x, -0.35, 0.95, 0.9, 0.5, 0.15);
  // Espaldón: muro alto de hormigón por el lado del mar abierto, del arranque del dique a su codo.
  pieza(caja, '#cfc8bb', -12.2, 0.6, 15.5, 0.6, 1.2, 31);
  pieza(caja, '#e2dccf', -12.2, 1.24, 15.5, 0.72, 0.08, 31);
  pieza(caja, '#cfc8bb', -18.25, 0.6, 31.3, 12.7, 1.2, 0.6);
  pieza(caja, '#e2dccf', -18.25, 1.24, 31.3, 12.8, 0.08, 0.72);
  // Escollera de bloques de basalto y hormigón por fuera.
  for (let i = 0; i < 260; i++) {
    const sur = i > 170,
      lejos = azar() * 2.8;
    const x = sur ? -24.5 + azar() * 13 : -11.6 + lejos,
      z = sur ? 31.8 + lejos : -0.2 + azar() * 32;
    const s = 0.6 + azar() * 0.6;
    if (azar() < 0.5) piedra(x, 0.1 - lejos * 0.45, z, s);
    else pieza(caja, ['#a9a49c', '#9b968f', '#b4afa6'][i % 3], x, 0.15 - lejos * 0.45, z, s, s, s, azar(), azar(), azar());
  }
  // Baliza verde en la punta del codo.
  for (let j = 0; j < 4; j++)
    pieza(poste, j % 2 ? blanco : '#2e8b57', -23.3, 0.4 + j * 0.6, 29.5, 0.6 - j * 0.05, 0.6, 0.6 - j * 0.05);
  ventanas.push([-23.3, 2.75, 29.5, 0.26, 0.32, 0.26]);
  pieza(piramide, '#2e8b57', -23.3, 3.1, 29.5, 0.3, 0.3, 0.3, 0, Math.PI / 4);
  // Contradique: escollera por el sur y torre roja de la baliza en su punta.
  for (let i = 0; i < 120; i++) {
    const lejos = azar() * 2.6;
    piedra(-52 + azar() * 22, 0.05 - lejos * 0.45, 23.9 + lejos, 0.5 + azar() * 0.5);
  }
  for (let i = 0; i < 26; i++) {
    const a = azar() * Math.PI - Math.PI / 2,
      r = 1.4 + azar() * 1.4;
    piedra(-30 + Math.cos(a) * r, 0 - (r - 1.4) * 0.4, 22.25 + Math.sin(a) * r, 0.45 + azar() * 0.35);
  }
  pieza(poste, '#c23a2e', -30.8, 1.6, 22.25, 0.7, 3.2, 0.7);
  pieza(poste, blanco, -30.8, 2.4, 22.25, 0.74, 0.4, 0.74);
  pieza(poste, '#2b2b2b', -30.8, 3.25, 22.25, 0.9, 0.1, 0.9);
  ventanas.push([-30.8, 3.55, 22.25, 0.36, 0.45, 0.36]);
  pieza(cono, '#c23a2e', -30.8, 4, 22.25, 0.4, 0.35, 0.4);
  for (let x = -50; x <= -33; x += 2.4) pieza(poste, hierro, x, 0.18, 21.2, 0.22, 0.36, 0.22);
  // Pantalanes flotantes de la marina, con sus fingers, y el pantalán que se pisa.
  for (const x of [-44, -39.5, -35, -31, -27]) {
    pieza(caja, '#5d6b72', x, -0.62, 13.5, 1, 0.2, 9);
    pieza(caja, '#d8d2c6', x, -0.49, 13.5, 1.2, 0.08, 9.1);
    for (let z = 10; z < 18; z += 1.8)
      for (const s of [-1, 1]) pieza(caja, '#d8d2c6', x + s * 1.2, -0.5, z, 1.3, 0.06, 0.3);
    for (const z of [9, 13, 17]) pieza(poste, '#55606a', x + 0.55, -0.25, z, 0.14, 1.2, 0.14);
  }
  // Pasarela con barandilla blanca, del cantil al pantalán.
  pieza(caja, '#d8d2c6', -27, -0.2, 8, 1.2, 0.07, 2.05, Math.atan2(0.45, 2));
  for (const s of [-1, 1]) pieza(caja, blanco, -27 + s * 0.6, 0.3, 8, 0.04, 0.05, 2.05, Math.atan2(0.45, 2));
  // Torres de luz del puerto.
  for (const [x, z] of [
    [-31, -2.8],
    [-13.6, 6],
    [-50.5, 2],
  ]) {
    pieza(poste, '#c9cbc8', x, 2.6, z, 0.16, 5.2, 0.16);
    pieza(caja, '#4e5254', x, 5.25, z, 0.7, 0.18, 0.4);
    ventanas.push([x, 5.12, z, 0.6, 0.06, 0.3]);
  }
  // La costa baja de poniente, tras la marina: piedras y espuma.
  for (let i = 0; i < 80; i++) {
    const x = -76 + azar() * 24,
      z = 1 + azar() * 4;
    piedra(x, -0.4 - azar() * 0.4, z, 0.4 + azar() * 0.6);
  }
  for (let i = 0; i < 40; i++) pieza(esfera, '#f3f5f2', -76 + azar() * 24, -0.84, 4.5 + azar() * 1.4, 0.6 + azar() * 0.6, 0.05, 0.18);
  // Al pie del morro de levante, bloques caídos y espuma a lo largo del acantilado.
  for (let i = 0; i < 90; i++) {
    const x = 40 + azar() * 30,
      z = orillaZ(x) + azar() * 1.6;
    piedra(x, -0.6 - azar() * 0.3, z, 0.5 + azar() * 0.7);
    if (i % 2) pieza(esfera, '#f3f5f2', x + 0.4, -0.84, z + 0.8, 0.7 + azar() * 0.6, 0.05, 0.18);
  }

  for (const geo of [disco, cono, hastial, sombrilla]) geo.dispose();

  return {
    // Barcos de pesca en el cantil de la explanada y veleros abarloados a los pantalanes de la marina.
    amarres: [
      [0, -29.5, 7.8, 0],
      [2, -21, 7.8, 0],
      [0, -18, 9.6, Math.PI / 2],
      [1, -45.5, 10, Math.PI / 2],
      [1, -42.5, 12.6, -Math.PI / 2],
      [0, -41, 16, Math.PI / 2],
      [1, -38, 10.6, -Math.PI / 2],
      [1, -36.5, 14.6, Math.PI / 2],
      [2, -33.5, 11, -Math.PI / 2],
      [1, -32.5, 16.2, Math.PI / 2],
      [0, -29.4, 12.4, -Math.PI / 2],
      [1, -25.6, 14.8, Math.PI / 2],
      [0, -48.5, 19.6, 0],
      [2, -2, 12.5, 0.4],
    ],
    // Dos barquillos varados en la arena junto al dique.
    enSeco: [
      [0, -8, -0.15, 1.6, 1.4],
      [2, -6.4, -0.2, 2.4, 1.9],
    ],
  };
}
