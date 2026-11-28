import * as T from 'three';
export function persona(x: number, z: number, pastor: boolean) {
  const grupo = new T.Group(),
    camisa = pastor ? '#c89860' : '#187d99';
  const poste = new T.CylinderGeometry(0.48, 0.55, 1, 9),
    esfera = new T.IcosahedronGeometry(1, 0),
    caja = new T.BoxGeometry();
  const piernas: T.Group[] = [], brazos: T.Group[] = [];
  function pieza(
    g: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ color, flatShading: true, roughness: 1 }));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    grupo.add(m);
    return m;
  }
  for (const lado of [-1, 1]) {
    const dx = lado * 0.13;
    const pierna = new T.Group();
    const brazo = new T.Group();
    pierna.position.set(dx, 0.49, 0);
    brazo.position.set(lado * 0.255, 0.89, 0);
    grupo.add(pierna, brazo);
    piernas.push(pierna);
    brazos.push(brazo);
    pierna.add(
      pieza(poste, '#354357', 0, -0.22, 0, 0.19, 0.46, 0.19),
      pieza(caja, '#51392a', 0, -0.39, 0.072, 0.16, 0.16, 0.29),
      pieza(caja, '#2b2625', 0, -0.47, 0.083, 0.17, 0.04, 0.29),
    );
    brazo.add(
      pieza(poste, camisa, lado * 0.027, -0.15, 0, 0.16, 0.36, 0.17, 0, 0, lado * 0.14),
      pieza(esfera, '#d5996a', lado * 0.05, -0.35, 0, 0.082, 0.092, 0.074),
    );
  }
  pieza(poste, camisa, 0, 0.69, 0, 0.49, 0.54, 0.37);
  pieza(esfera, '#d5996a', 0, 1.12, 0, 0.22, 0.26, 0.21);
  pieza(esfera, pastor ? '#d0a568' : '#513f33', 0, 1.32, -0.02, 0.23, 0.13, 0.22);
  if (pastor) {
    pieza(poste, '#cfa667', 0, 1.32, 0, 0.68, 0.07, 0.65);
    pieza(poste, '#805c42', 0.32, 0.65, 0.1, 0.045, 1.3, 0.045);
  } else {
    // Mochila de lona con solapa, correas y hebillas visibles de frente.
    pieza(caja, '#a65c35', 0, 0.73, -0.23, 0.37, 0.41, 0.22);
    pieza(caja, '#d59151', 0, 0.91, -0.27, 0.38, 0.12, 0.22);
    pieza(caja, '#d59151', 0, 0.67, -0.352, 0.25, 0.17, 0.05);
    pieza(caja, '#f1d297', 0, 0.75, -0.385, 0.055, 0.05, 0.025);
    pieza(poste, '#ed974b', 0, 0.98, 0, 0.32, 0.075, 0.33);
    pieza(caja, '#ed974b', 0.045, 0.89, 0.19, 0.105, 0.17, 0.055);
    for (const lado of [-1, 1]) {
      pieza(caja, '#654332', lado * 0.135, 0.74, 0.16, 0.058, 0.39, 0.045);
      pieza(caja, '#ecc98c', lado * 0.135, 0.7, 0.19, 0.063, 0.052, 0.023);
      pieza(esfera, '#342824', lado * 0.073, 1.16, 0.185, 0.024, 0.025, 0.022);
    }
    pieza(esfera, '#de9f70', 0, 1.105, 0.197, 0.052, 0.046, 0.055);
  }
  grupo.position.set(x, 0, z);
  return Object.assign(grupo, {
    caminar(fase: number, amplitud: number) {
      const paso = Math.sin(fase) * amplitud;
      piernas[0].rotation.x = brazos[1].rotation.x = paso;
      piernas[1].rotation.x = brazos[0].rotation.x = -paso;
    },
  });
}
