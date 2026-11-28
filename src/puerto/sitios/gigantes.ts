import * as T from 'three';
import type { Sitio, Taller } from '../maqueta';

/**
 * Puerto de Los Gigantes (Santiago del Teide, Tenerife), trazado sobre la ortofoto PNOA a unos 7 m por
 * unidad y girado 135° respecto al mapa para que el mar abierto del noroeste quede delante (+z): el
 * nordeste real apunta a −x y el suroeste a +x. A la izquierda, la playa de Los Guíos al pie de los
 * acantilados, que siguen hacia el norte y doblan mar adentro; en medio, la dársena con sus pantalanes,
 * cerrada por el dique; detrás, los soportales de tejas rojas y el pueblo de apartamentos blancos que
 * trepa por la ladera hasta el escarpe. Al oeste, sobre el horizonte, La Gomera.
 * Las zonas pisables están en `PUEBLOS['los-gigantes'].plano.suelos`.
 */
export function trazarGigantes(t: Taller): Sitio {
  const { pieza, superficie, casa, farol, azar, ventanas, blanco } = t;
  const { caja, esfera, poste, piramide } = t.formas;
  const { cal, adoquin, basalto, teja } = t.materiales;
  const tenido = (base: T.MeshStandardMaterial, color: string) => {
    const m = base.clone();
    m.color.set(color);
    return m;
  };
  const hormigon = tenido(cal, '#c9c1b4'),
    asfalto = tenido(cal, '#6f6b67'),
    arena = tenido(basalto, '#3b3633');
  const suave = (v: number) => {
    const k = Math.min(1, Math.max(0, v));
    return k * k * (3 - 2 * k);
  };

  // --- Los acantilados: una malla de facetas que cae a pico al mar ---
  // Pie de la pared: baja por detrás del pueblo, pasa tras la playa de Los Guíos y sigue hacia el norte
  // (−x) para doblar mar adentro hacia la punta de Teno, comprimido para que quepa en el cuadro.
  const pie: [number, number][] = [
    [-10, -62],
    [-12, -40],
    [-14, -22],
    [-15.5, -10.5],
    [-24, -9.8],
    [-32, -6.5],
    [-42, -1],
    [-50, 8],
    [-56, 20],
    [-59, 34],
    [-60, 52],
  ];
  /** Distancia con signo al pie de la pared (positiva tierra adentro) y avance a lo largo de él. */
  const alPie = (x: number, z: number): [number, number] => {
    let mejor = Infinity,
      signo = 1,
      avance = 0,
      recorrido = 0;
    for (let i = 1; i < pie.length; i++) {
      const [ax, az] = pie[i - 1],
        [bx, bz] = pie[i];
      const dx = bx - ax,
        dz = bz - az,
        largo = Math.hypot(dx, dz);
      const k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (largo * largo)));
      const d = Math.hypot(x - ax - dx * k, z - az - dz * k);
      if (d < mejor) {
        mejor = d;
        signo = dx * (z - az) - dz * (x - ax) > 0 ? 1 : -1;
        avance = recorrido + k * largo;
      }
      recorrido += largo;
    }
    return [mejor * signo, avance];
  };
  /** Lejos, el macizo se hunde antes de tocar el horizonte pintado. */
  const lejos = (x: number, z: number) => suave((76 - Math.hypot(x, z)) / 12);
  /** Ladera del pueblo: llana tras los soportales, sube con la calle y, arriba, hasta el escarpe. */
  const ladera = (z: number) =>
    z > -8.5 ? 0 : z > -24 ? (-8.5 - z) * 0.29 : z > -28 ? 4.5 : 4.5 + (-28 - z) * 0.3;
  /** Altura del borde de la pared: de unos 300 m sobre la playa a más de 600 mar adentro (7 m por unidad). */
  const cresta = (s: number) =>
    (30 + 12 * suave((s - 42) / 16) + 20 * suave((s - 70) / 30) + 2.5 * Math.sin(s * 0.5) + 1.5 * Math.sin(s * 1.3 + 1)) *
    // Barrancos que cortan la pared y bajan a calas de callaos.
    (1 - 0.35 * Math.exp(-(((s - 84) / 2.2) ** 2)) - 0.3 * Math.exp(-(((s - 112) / 2.6) ** 2)));
  const altura = (x: number, z: number) => {
    const [d, s] = alPie(x, z);
    // La meseta de arriba empieza tras la pared, que se levanta aparte en capas (ver más abajo).
    const pared =
      d > 0
        ? (cresta(s) * suave((d - 1.5) / 1.6) + 0.35 * Math.sin(x * 0.7 + z * 0.4) * Math.min(1, d / 3) + Math.max(0, d - 6) * 0.22) *
          lejos(x, z)
        : -1.6 + d * 0.6;
    // Detrás del pueblo, el escarpe por el que baja la carretera.
    const tras = -46 - 0.12 * x - z;
    const escarpe =
      tras > 0 ? (6 + 20 * (1 - Math.exp(-tras / 3.5)) + tras * 0.3 + 1.2 * Math.sin(x * 0.4)) * lejos(x, z) : -9;
    // El pueblo, de los soportales al escarpe; al suroeste la ladera sigue hasta la costa baja.
    const costa = 3.2 - Math.max(0, x - 15.5) * 0.35;
    const pueblo = x > -16 && z < costa ? (z < -3.2 ? ladera(z) - 0.15 : -0.15) - Math.max(0, z - costa + 1.5) * 1.2 : -9;
    return Math.max(pared, escarpe, pueblo);
  };
  {
    const paso = 1.2,
      [x0, z0, x1, z1] = [-78, -78, 50, 56];
    const nx = Math.ceil((x1 - x0) / paso),
      nz = Math.ceil((z1 - z0) / paso);
    const p: T.Vector3[] = [];
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = x0 + (i + (azar() - 0.5) * 0.35) * paso,
          z = z0 + (j + (azar() - 0.5) * 0.35) * paso;
        p.push(new T.Vector3(x, altura(x, z), z));
      }
    // Basalto oscuro en capas, con franjas de almagre y ceniza; matorral seco donde la roca se tumba.
    const estratos = ['#3d3835', '#4a423d', '#574c44', '#5a4f47', '#6e5848', '#4f4743', '#655a50', '#7a614c', '#5c524a', '#6b6056'];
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
          if (Math.max(u.y, v.y, w.y) < -1 || Math.hypot(u.x, u.z) > 77) continue;
          const y = (u.y + v.y + w.y) / 3,
            cx = (u.x + v.x + w.x) / 3,
            cz = (u.z + v.z + w.z) / 3;
          normal.subVectors(v, u).cross(lado.subVectors(w, u)).normalize();
          const enPueblo = cx > -15 && cz < 3 && cz > -46 - 0.12 * cx && y < ladera(cz) + 0.6;
          const color = enPueblo
            ? cz > -3.4
              ? '#9b928a'
              : '#b3a48f'
            : Math.abs(normal.y) > 0.78 && y > 3
              ? y > 20 ? '#7c7650' : '#8c8058'
              : y < 0.4
                ? '#3a3431'
                : estratos[Math.abs(Math.floor((y + 1.1 * Math.sin(cx * 0.31 + cz * 0.17)) / 2.6)) % estratos.length];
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
  // La pared: una cinta a lo largo del pie que sube casi a plomo, fila a fila, con una capa de basalto
  // por fila. Cada colada deja una cornisa y la roca se inclina apenas hacia atrás al subir.
  {
    const tramos = pie.slice(1).map(([bx, bz], i) => {
      const [ax, az] = pie[i],
        largo = Math.hypot(bx - ax, bz - az);
      // Normal hacia tierra adentro: a la izquierda del sentido del pie, que lleva la pared a su derecha.
      return { ax, az, dx: (bx - ax) / largo, dz: (bz - az) / largo, largo };
    });
    const total = tramos.reduce((t, q) => t + q.largo, 0);
    const enPie = (s: number) => {
      let resto = s,
        i = 0;
      while (i < tramos.length - 1 && resto > tramos[i].largo) resto -= tramos[i++].largo;
      const q = tramos[i];
      let nx = -q.dz,
        nz = q.dx;
      // Junto a cada vértice, la normal se funde con la del tramo vecino para no abrir grietas.
      const vecino = resto < 2 && i > 0 ? tramos[i - 1] : resto > q.largo - 2 && i < tramos.length - 1 ? tramos[i + 1] : undefined;
      if (vecino) {
        const k = 0.5 * (1 - Math.min(resto, q.largo - resto) / 2);
        nx = nx * (1 - k) - vecino.dz * k;
        nz = nz * (1 - k) + vecino.dx * k;
        const n = Math.hypot(nx, nz);
        nx /= n;
        nz /= n;
      }
      // El signo de `alPie` pone la tierra a la derecha del sentido del pie: se gira la normal si hace falta.
      const px = q.ax + q.dx * resto,
        pz = q.az + q.dz * resto;
      if (alPie(px + nx, pz + nz)[0] < 0) {
        nx = -nx;
        nz = -nz;
      }
      return [px, pz, nx, nz];
    };
    const filas = 16,
      paso = 1.3,
      columnas = Math.ceil(total / paso);
    const capasPared = ['#5a5049', '#6d6056', '#4d4642', '#7e6a58', '#665b53', '#91765c', '#5d544e', '#76695f', '#9c8266', '#6a625a', '#837568', '#554e49', '#8f8070', '#72675d', '#7e7064', '#a08d76'];
    const red: T.Vector3[][] = [];
    for (let c = 0; c <= columnas; c++) {
      const s = Math.min(total, c * paso),
        [px, pz, nx, nz] = enPie(s);
      const alto = cresta(s) * lejos(px, pz);
      const columna: T.Vector3[] = [];
      for (let f = 0; f <= filas; f++) {
        const t = f / filas;
        // Retranqueo hasta 2,6 al llegar arriba, con cornisas y un temblor para que no sea un muro liso.
        const fondo =
          0.15 + 2.45 * t ** 1.5 + (f > 0 && f < filas ? 0.25 * Math.sin(f * 1.7 + s * 0.21) + (azar() - 0.5) * 0.35 : 0);
        const y = f === 0 ? -1.2 : alto * t + (f < filas ? (azar() - 0.5) * 0.3 : 0);
        columna.push(new T.Vector3(px + nx * fondo + (azar() - 0.5) * 0.3, y, pz + nz * fondo + (azar() - 0.5) * 0.3));
      }
      red.push(columna);
    }
    const capas = new Map<string, number[]>();
    for (let c = 0; c < columnas; c++)
      for (let f = 0; f < filas; f++) {
        const [a, b, d, e] = [red[c][f], red[c + 1][f], red[c][f + 1], red[c + 1][f + 1]];
        if (Math.hypot(a.x, a.z) > 77 || Math.max(d.y, e.y) < 0.5) continue;
        // Cada banda horizontal es una colada; de vez en cuando cambia de tono a lo largo de la pared.
        const color = f === 0 ? '#2f2a28' : capasPared[(f + Math.floor((c + 3 * Math.sin(f)) / 9)) % capasPared.length];
        if (!capas.has(color)) capas.set(color, []);
        capas.get(color)!.push(a.x, a.y, a.z, b.x, b.y, b.z, d.x, d.y, d.z, b.x, b.y, b.z, e.x, e.y, e.z, d.x, d.y, d.z);
      }
    for (const [color, vertices] of capas) {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
      geo.computeVertexNormals();
      pieza(geo, color, 0, 0, 0, 1, 1, 1);
      geo.dispose();
    }
  }
  // Callaos y espuma al pie de la pared, del final de la playa a la punta.
  for (let i = 0; i < 170; i++) {
    const k = 4 + azar() * (pie.length - 5.2),
      n = Math.floor(k),
      f = k - n;
    const [ax, az] = pie[n],
      [bx, bz] = pie[n + 1];
    const x = ax + (bx - ax) * f,
      z = az + (bz - az) * f;
    // Hacia el mar: normal del tramo, del lado contrario al de la pared.
    const largo = Math.hypot(bx - ax, bz - az),
      mx = (bz - az) / largo,
      mz = -(bx - ax) / largo;
    const fuera = 0.3 + azar() * 1.6;
    const r = 0.3 + azar() * 0.6;
    if (i % 3)
      pieza(esfera, azar() > 0.5 ? '#2f2a28' : '#45403c', x + mx * fuera, -0.75 + azar() * 0.3, z + mz * fuera, r * 1.3, r * 0.7, r);
    else pieza(esfera, '#eef3f1', x + mx * (fuera + 1), -0.82, z + mz * (fuera + 1), 0.9 + azar(), 0.05, 0.3, 0, Math.atan2(mx, mz));
  }

  // --- Suelos del puerto: paseo, muelles, dique y explanada ---
  const muelle = '#8f877c';
  pieza(caja, muelle, 0.25, -0.75, -0.35, 30.5, 1.4, 5.7); // paseo
  pieza(caja, muelle, -13.25, -0.75, 10, 3.5, 1.4, 15); // muelle de las excursiones
  pieza(caja, muelle, 13.75, -0.75, 11.5, 3.5, 1.4, 18); // muelle de poniente
  pieza(caja, muelle, -2.75, -0.75, 22, 36.5, 1.4, 3); // dique
  pieza(caja, muelle, -22.5, -0.75, 21.75, 3, 1.4, 4.5); // morro
  pieza(caja, '#958b7d', 18.75, -0.75, 0.15, 6.5, 1.4, 6.7); // explanada
  superficie(caja, adoquin, 0.25, -0.04, -0.35, 30.5, 0.1, 5.7, 3.4);
  superficie(caja, hormigon, -13.25, -0.03, 10, 3.5, 0.08, 15, 4);
  superficie(caja, asfalto, 13.75, -0.03, 11.5, 3.5, 0.08, 18, 5);
  superficie(caja, asfalto, -2.75, -0.04, 22, 36.5, 0.1, 3, 5);
  superficie(caja, hormigon, -22.5, -0.03, 21.75, 3, 0.08, 4.5, 4);
  superficie(caja, tenido(adoquin, '#c9b9a0'), 18.75, -0.03, 0.15, 6.5, 0.08, 6.7, 3);
  // Aparcamiento a lo largo del muelle de poniente y del dique, como en la ortofoto.
  for (let z = 4; z < 20; z += 1.3) pieza(caja, '#e8e4da', 14.9, 0.02, z, 1.1, 0.02, 0.06);
  for (let x = -18; x < 13; x += 1.3) pieza(caja, '#e8e4da', x, 0.02, 21.3, 0.06, 0.02, 1.1);
  const coches = ['#d8d4cc', '#9aa3ab', '#2f3f5c', '#b23a2e', '#f1efe9', '#3a3a3a'];
  for (let i = 0; i < 16; i++) {
    const enDique = i < 9,
      x = enDique ? -17.4 + i * 3.4 + azar() : 14.9,
      z = enDique ? 21.3 : 4.6 + (i - 9) * 2.2 + azar() * 0.4;
    const color = coches[Math.floor(azar() * coches.length)];
    pieza(caja, color, x, 0.3, z, enDique ? 0.85 : 1.6, 0.42, enDique ? 1.6 : 0.85);
    pieza(caja, '#33414d', x, 0.62, z, enDique ? 0.75 : 0.9, 0.28, enDique ? 0.9 : 0.75);
  }
  // Escalón del paseo: a su izquierda la arena queda más baja.
  pieza(caja, '#7d746a', -15.15, -0.25, -0.25, 0.3, 1, 3.5);
  // Bolardos al borde de la dársena.
  for (let x = -10.5; x <= 11; x += 2.3) pieza(poste, '#353a3c', x, 0.18, 2.3, 0.2, 0.36, 0.2);

  // --- Dique: espaldón de hormigón y escollera de bloques cúbicos frente al mar abierto ---
  pieza(caja, '#d4cbbc', -4.25, 0.75, 23.8, 39.5, 1.6, 0.6);
  pieza(caja, '#e6dfd1', -4.25, 1.6, 23.8, 39.5, 0.1, 0.8);
  for (let x = -22; x <= 14; x += 4.5) pieza(caja, '#c3baab', x, 0.75, 23.48, 0.12, 1.5, 0.12);
  // La escollera abraza el dique por fuera y dobla por el morro y por la raíz.
  for (let fila = 0; fila < 3; fila++)
    for (let x = -25 + (fila % 2) * 0.6; x < 17; x += 1.3) {
      const s = 1.05 + azar() * 0.25;
      pieza(
        caja,
        ['#a19c94', '#8f8a83', '#b0aba2'][Math.floor(azar() * 3)],
        x + (azar() - 0.5) * 0.3,
        0.7 - fila * 0.6 + azar() * 0.15,
        24.8 + fila * 1.1 + (azar() - 0.5) * 0.3,
        s,
        s,
        s,
        (azar() - 0.5) * 0.5,
        (azar() - 0.5) * 0.6,
        (azar() - 0.5) * 0.5,
      );
    }
  for (let i = 0; i < 46; i++) {
    const a = Math.PI * 0.45 + azar() * Math.PI * 1.1,
      r = 2.6 + azar() * 2;
    const s = 0.9 + azar() * 0.35;
    pieza(caja, '#aaa49a', -23 + Math.cos(a) * r, 0.3 - (r - 2.6) * 0.5, 21.8 - Math.sin(a) * r * 0.9, s, s, s, azar(), azar(), azar());
  }
  for (let i = 0; i < 36; i++) {
    const s = 0.9 + azar() * 0.3;
    pieza(caja, '#a39d93', 16.4 + azar() * 2.2, 0.2 - azar() * 0.6, 3 + azar() * 22, s, s, s, azar(), azar(), azar());
  }
  // Espuma contra la escollera.
  for (let i = 0; i < 40; i++)
    pieza(esfera, '#f1f5f3', -26 + azar() * 44, -0.8, 28.2 + azar() * 1.2, 0.8 + azar() * 0.8, 0.05, 0.25);
  // Baliza roja en el morro del dique y verde en la punta del muelle de las excursiones.
  for (const [x, z, color] of [
    [-23.2, 22.6, '#c23a2e'],
    [-13.25, 17, '#2e8b57'],
  ] as [number, number, string][]) {
    for (let j = 0; j < 4; j++)
      pieza(poste, j % 2 ? blanco : color, x, 0.4 + j * 0.65, z, 0.75 - j * 0.06, 0.65, 0.75 - j * 0.06);
    ventanas.push([x, 3.05, z, 0.3, 0.36, 0.3]);
    pieza(piramide, color, x, 3.45, z, 0.36, 0.36, 0.36, 0, Math.PI / 4);
  }
  // Espigón interior de la gasolinera, en ele desde el dique.
  pieza(caja, muelle, -2.5, -0.5, 18.4, 1.4, 0.9, 4);
  pieza(caja, muelle, -0.6, -0.5, 17, 3.2, 0.9, 1.3);
  pieza(caja, '#d9d2c4', -2.5, 0, 18.4, 1.4, 0.06, 4);
  pieza(caja, '#d9d2c4', -0.6, 0, 17, 3.2, 0.06, 1.3);
  pieza(caja, '#e0a82e', 0.2, 0.45, 17, 0.4, 0.9, 0.4);

  // --- Dársena: pantalanes flotantes que salen de los soportales hacia el dique ---
  const pantalanes = [-5.5, 2.5, 10.5];
  for (const x of pantalanes) {
    pieza(caja, '#5d6b72', x, -0.72, 9.2, 0.9, 0.2, 13);
    pieza(caja, '#c2b6a2', x, -0.57, 9.2, 1, 0.08, 13.1);
    for (let z = 4; z <= 15; z += 2.2) {
      pieza(poste, '#55606a', x, -0.4, z, 0.14, 1.1, 0.14);
      // Fingers entre amarre y amarre.
      for (const lado of [-1, 1]) pieza(caja, '#b9ad99', x + lado * 1.2, -0.6, z + 1.1, 1.5, 0.06, 0.28);
    }
    pieza(caja, '#9a9184', x, -0.28, 2.85, 0.9, 0.08, 1.1, 0.4); // pasarela desde el paseo
  }

  // --- Los soportales: dos plantas blancas, arcos abajo y tejados rojos a cuatro aguas ---
  const tejado = tenido(teja, '#c06a4a');
  for (const [xa, xb] of [
    [-10.5, 1.5],
    [5, 14.5],
  ]) {
    const w = xb - xa,
      x = (xa + xb) / 2,
      z = -5.95,
      d = 5.1,
      h = 3.6;
    superficie(caja, cal, x, h / 2, z, w, h, d, 2.6);
    pieza(caja, '#c9b9a5', x, 0.1, z + d / 2 + 0.02, w, 0.2, 0.1);
    pieza(caja, blanco, x, 1.95, z + d / 2 + 0.06, w + 0.1, 0.16, 0.2); // cornisa entre plantas
    // Arcos de los soportales: huecos oscuros con pilares blancos, y escaparates encendidos.
    for (let xi = xa + 0.9; xi < xb - 0.5; xi += 1.8) {
      pieza(caja, '#3a3029', xi, 0.85, z + d / 2 + 0.01, 1.35, 1.5, 0.06);
      pieza(poste, '#3a3029', xi, 1.6, z + d / 2 + 0.01, 1.35, 0.06, 1.35, Math.PI / 2);
      ventanas.push([xi, 0.8, z + d / 2 + 0.05, 0.9, 0.7, 0.03]);
      // Ventanas de la planta alta, con contraventanas verdes.
      pieza(caja, '#2f5d4a', xi, 2.75, z + d / 2 + 0.03, 0.85, 0.95, 0.06);
      pieza(caja, '#4c3a2c', xi, 2.75, z + d / 2 + 0.06, 0.5, 0.75, 0.04);
    }
    // Toldos de las terrazas.
    for (let xi = xa + 1.8; xi < xb - 0.5; xi += 3.6)
      pieza(caja, ['#d8c9a8', '#a64a36', '#e6dccb'][Math.floor(azar() * 3)], xi, 1.75, z + d / 2 + 0.75, 2.4, 0.06, 1.5, 0.22);
    // Mesas de las terrazas.
    for (let xi = xa + 1; xi < xb - 0.5; xi += 2.4) {
      pieza(poste, '#e9e4da', xi, 0.38, -2.4, 0.5, 0.05, 0.5);
      pieza(poste, '#6c6c6c', xi, 0.18, -2.4, 0.05, 0.38, 0.05);
    }
    // Cubierta de teja a cuatro aguas: dos faldones y dos limatesas.
    for (const lado of [-1, 1])
      superficie(caja, tejado, x, h + 0.55, z + lado * d * 0.26, w + 0.3, 0.12, d * 0.58, 1.85, lado * 0.42);
    for (const lado of [-1, 1]) pieza(piramide, '#b3613f', x + lado * (w / 2 - 0.4), h + 0.55, z, 1.4, 1.2, d * 0.72, 0, Math.PI / 4);
  }
  // Pasaje entre los dos edificios: suelo claro y un arco de entrada.
  superficie(caja, tenido(adoquin, '#d3c7b4'), 3.25, -0.03, -5.85, 3.5, 0.08, 5.3, 3);
  for (const x of [1.6, 4.9]) pieza(caja, blanco, x, 1.9, -3.4, 0.25, 3.8, 0.3);
  pieza(caja, blanco, 3.25, 3.6, -3.4, 3.6, 0.4, 0.3);
  // Faroles del paseo.
  for (const x of [-11, -6, 0, 6.5, 11]) farol(x, 1.9);
  for (const x of [-16, -8, 0, 8]) farol(x, 23);

  // --- Playa de Los Guíos: arena negra bajo la pared, con sombrillas y hamacas ---
  superficie(caja, arena, -19.5, -0.08, -6.15, 9.5, 0.12, 8.3, 3);
  superficie(caja, arena, -19.5, -0.41, -0.25, 9.5, 0.12, 3.6, 3, 0.2);
  pieza(caja, '#34302d', -19.5, -0.85, 2.2, 9.5, 0.3, 2);
  for (let i = 0; i < 160; i++) {
    const x = -23.8 + azar() * 8.6,
      z = -9 + azar() * 10.4;
    const y = z < -2 ? 0 : -0.2 * (z + 2);
    pieza(esfera, ['#2a2624', '#3c3734', '#4a4440'][i % 3], x, y - 0.02, z, 0.12 + azar() * 0.1, 0.05, 0.12);
  }
  for (let i = 0; i < 26; i++) pieza(esfera, '#f1f5f3', -24 + azar() * 9, -0.8, 1.8 + azar() * 0.8, 0.7 + azar() * 0.5, 0.05, 0.2);
  // Sombrillas de rafia y hamacas en filas.
  for (let i = 0; i < 8; i++) {
    const x = -22.8 + (i % 4) * 2.2,
      z = -5.6 + Math.floor(i / 4) * 2.4;
    pieza(poste, '#c8b58e', x, 1, z, 0.06, 2, 0.06);
    pieza(piramide, i % 2 ? '#d9b46a' : '#c9a35a', x, 2.05, z, 1.1, 0.45, 1.1);
    for (const dx of [-0.55, 0.55]) pieza(caja, i % 3 ? '#e9e4da' : '#2f7fa0', x + dx, 0.18, z + 0.4, 0.5, 0.1, 1.4);
  }
  // Terraza del bar, bajo la pared.
  for (const x of [-21.6, -18.4]) {
    pieza(poste, '#e9e4da', x, 0.38, -6.1, 0.5, 0.05, 0.5);
    pieza(poste, '#6c6c6c', x, 0.18, -6.1, 0.05, 0.38, 0.05);
  }

  // --- Explanada de poniente, al pie del dique ---
  for (const z of [-1.5, 1.5]) {
    pieza(caja, blanco, 21.5, 0.34, z, 0.45, 0.09, 1.6);
    pieza(caja, '#2a6d8c', 21.7, 0.6, z, 0.07, 0.4, 1.6);
  }
  pieza(caja, blanco, 22.2, 0.3, 0.15, 0.25, 0.6, 6.7);

  // --- El pueblo: bloques de apartamentos blancos en terrazas, del paseo al escarpe ---
  const carpinteria = ['#2a6d8c', '#3b7d63', '#7a5a3a', '#4a6f8a', '#b0603d'];
  // Hileras a los dos lados de la calle que sube, escalonadas como en la ladera.
  for (const lado of [-1, 1])
    for (let k = 0; k < 4; k++) {
      const z = -11.5 - k * 3.6;
      const n = 3;
      for (let j = 0; j < n; j++) {
        const w = 3.4 + azar() * 0.6;
        const x = lado < 0 ? 0.3 - j * 4.2 - w / 2 : 6.2 + j * 4.2 + w / 2;
        // Ladera(z) da la altura de la calle: el bloque apoya su fachada en ella y entierra la trasera.
        const base = ladera(z + 1.4) - 0.1;
        casa(x, z, w, 3.3 + (azar() > 0.5 ? 1.72 : 0), 2.8, carpinteria[(k + j) % carpinteria.length], base);
      }
    }
  // Más arriba, sobre la calle alta, otra hilera con piscina comunitaria.
  [-10, -5.5, -1, 8, 12.5].forEach((x, j) =>
    casa(x, -31, 3.8, 5.04, 3, carpinteria[j % carpinteria.length], ladera(-29.5) - 0.1),
  );
  // El gran bloque escalonado contra el escarpe: cada planta retranqueada sobre la de abajo.
  let base = 0;
  for (let p = 0; p < 6; p++) {
    const z = -40 - p * 1.4;
    base = Math.max(altura(9, z + 1.5), base + 1.5);
    superficie(caja, cal, 9, base - 2.1, z, 22, 3.9, 3, 2.6);
    pieza(caja, blanco, 9, base + 0.85, z + 1.55, 22.2, 0.12, 0.5);
    pieza(caja, '#4a6f8a', 9, base + 1.1, z + 1.78, 22, 0.05, 0.05);
    for (let x = -1; x <= 19; x += 1.6) {
      pieza(caja, '#5b7d8f', x, base + 0.15, z + 1.51, 0.7, 0.8, 0.04);
      ventanas.push([x, base + 0.15, z + 1.53, 0.5, 0.6, 0.03]);
    }
  }
  // Al suroeste el pueblo sigue ladera arriba, hacia la urbanización del acantilado.
  for (let k = 0; k < 6; k++)
    for (let j = 0; j < 4; j++) {
      const z = -8 - k * 4.4 - (j % 2) * 0.8,
        x = 25 + j * 4.6 + (k % 2) * 1.5;
      if (Math.hypot(x, z) > 50 || z > 3.2 - (x - 15.5) * 0.35 - 3) continue;
      casa(x, z, 3.6, 3.3 + (azar() > 0.6 ? 1.72 : 0), 3, carpinteria[(k * 2 + j) % carpinteria.length], ladera(z + 1.5) - 0.1);
    }
  // Piscinas entre los bloques, como en la ortofoto.
  for (const [x, z, w, d] of [
    [3.5, -30.5, 4.4, 2],
    [20.5, -13, 2.6, 2],
  ]) {
    const y = ladera(z) + 0.05;
    pieza(caja, '#e8e2d6', x, y - 0.3, z, w + 0.6, 0.64, d + 0.6);
    pieza(caja, '#3fb4c8', x, y + 0.03, z, w, 0.04, d);
  }
  // Calle que sube y calle alta: losas sobre el terreno.
  const subida = 4.5 / 15.5;
  superficie(caja, asfalto, 3.25, 2.25, -16.25, 3.5, 0.12, Math.hypot(15.5, 4.5), 5, Math.atan(subida));
  for (let z = -23; z < -9; z += 1.6) pieza(caja, '#e8e4da', 3.25, ladera(z) + 0.04, z, 0.08, 0.02, 0.7);
  superficie(caja, hormigon, 3, 4.44, -26, 18, 0.12, 4, 4);
  pieza(caja, blanco, 3, 4.85, -23.9, 18, 0.6, 0.2); // pretil del mirador
  for (const x of [-4.5, 3, 10.5]) {
    pieza(poste, '#345558', x, 5.4, -24.3, 0.095, 1.9, 0.095);
    ventanas.push([x, 6.5, -24.3, 0.23, 0.31, 0.23]);
  }
  // Palmeras y jardines entre los bloques.
  for (let i = 0; i < 18; i++) {
    const x = -14 + azar() * 34,
      z = -10 - azar() * 24;
    if (Math.abs(x - 3.25) < 2.4) continue;
    const y = ladera(z);
    pieza(esfera, i % 2 ? '#5f8a4a' : '#7a9a52', x, y + 0.35, z, 0.7, 0.6, 0.6);
  }

  // --- La Gomera en el horizonte, al oeste: una mesa larga con la cumbre de Garajonay ---
  {
    const rumbo = 1.4,
      radio = 76,
      vertices: number[] = [];
    const perfil = (u: number) => {
      const borde = suave(Math.min(u, 1 - u) * 5);
      return borde * (3.4 + 0.3 * Math.sin(u * 9) + 1.2 * Math.exp(-(((u - 0.55) / 0.16) ** 2)));
    };
    const pasos = 40,
      arco = 0.55,
      base = -0.9;
    for (let i = 0; i < pasos; i++) {
      const u0 = i / pasos,
        u1 = (i + 1) / pasos;
      const a0 = rumbo - arco / 2 + arco * u0,
        a1 = rumbo - arco / 2 + arco * u1;
      const [x0, z0, x1, z1] = [Math.sin(a0) * radio, Math.cos(a0) * radio, Math.sin(a1) * radio, Math.cos(a1) * radio];
      vertices.push(x0, base, z0, x1, base, z1, x1, base + perfil(u1), z1);
      vertices.push(x0, base, z0, x1, base + perfil(u1), z1, x0, base + perfil(u0), z0);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    geo.computeVertexNormals();
    pieza(geo, '#a7b6c6', 0, 0, 0, 1, 1, 1);
    geo.dispose();
  }

  // --- Barcos de avistamiento de cetáceos amarrados al muelle de las excursiones ---
  for (const [z, color] of [
    [6.5, '#1f6f9a'],
    [13, '#e0a82e'],
  ] as [number, string][]) {
    const x = -10.4;
    for (const dx of [-0.75, 0.75]) pieza(caja, blanco, x + dx, -0.6, z, 0.55, 0.6, 6.2);
    pieza(caja, '#f4f1ea', x, -0.15, z, 2.2, 0.2, 6.4);
    pieza(caja, color, x, -0.42, z, 2.25, 0.1, 6.45);
    pieza(caja, '#f4f1ea', x, 0.55, z - 0.6, 1.8, 1.1, 2.8);
    pieza(caja, '#2b3a46', x, 0.65, z - 0.6, 1.84, 0.4, 2.6);
    pieza(caja, color, x, 1.15, z - 0.6, 2, 0.1, 3.2);
    pieza(poste, '#d9d6cf', x, 2.6, z - 0.2, 0.08, 4.2, 0.08);
    // Barandilla de la proa.
    for (const dx of [-1, 1]) pieza(caja, '#c9cdd1', x + dx, 0.2, z + 1.9, 0.04, 0.3, 2.4);
  }
  // Cartel de la taquilla: una ballena pintada sobre el mostrador.
  pieza(caja, '#f4f1ea', -13.2, 2.85, -3.2, 2.2, 0.55, 0.08);
  pieza(esfera, '#1f6f9a', -13.4, 2.85, -3.14, 0.6, 0.18, 0.04);
  pieza(piramide, '#1f6f9a', -12.6, 2.85, -3.14, 0.22, 0.4, 0.04, 0, 0, Math.PI / 2);

  return {
    // Lanchas y veleros a los dos lados de cada pantalán, y yates contra el muelle de poniente.
    amarres: [
      // Junto al muelle de las excursiones, solo pesqueros y botes: los catamaranes ocupan el resto.
      ...[4.9, 9.3, 13.7].map((z, k): [number, number, number, number] => [k % 2 ? 2 : 0, -7.45, z, -Math.PI / 2]),
      ...pantalanes.flatMap((x, i) =>
        [4.9, 7.1, 9.3, 11.5, 13.7]
          .filter((_, k) => (k + i) % 4 !== 3)
          .flatMap((z, k): [number, number, number, number][] => [
            ...(i ? [[(k + i) % 3 === 1 ? 1 : 0, x - 1.95, z, -Math.PI / 2] as [number, number, number, number]] : []),
            ...(i < 2 ? [[(k + i) % 2 ? 2 : 0, x + 1.95, z, Math.PI / 2] as [number, number, number, number]] : []),
          ]),
      ),
    ],
    enSeco: [],
  };
}
