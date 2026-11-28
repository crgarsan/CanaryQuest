import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { cargarRecursos } from './recursos';
import { crearMaqueta } from './maqueta';
import {
  alturaPaseo,
  camino,
  muelle,
  umbral,
  rutaPuerto,
  transitable,
  type PuntoPuerto,
} from './paseo';
import { CUADERNO, LUGARES, PUERTO as t, PASEO as guia, TRAMO } from '../data/dialogos';
import { PUEBLOS, type Pueblo, type CasaPuerto, type Rincon } from '../data/pueblos';
import { ISLAS } from '../data/islas';
import { destinosDesde } from '../sistemas/viajes';
import { crearInterior, sueloInterior } from './interior';
import { CURSOR, type Gesto } from '../cursores';
import { abrirLugares } from '../lugares';
import type { Partida } from '../sistemas/SaveManager';
import { esLugarTramo } from '../sistemas/TramoCanario';
import { crearVistaTramo } from './tramo/vista';
import { crearRetratosDialogo } from './retratosDialogo';
import { crearCuaderno, nombreObjeto } from './cuaderno';
import './puerto.css';

export async function abrirPuerto(
  hablar: (npc?: string) => void,
  salir: () => void,
  objetivo: () => string,
  pueblo: Pueblo,
  viajar: (destino: Pueblo | 'ferry', porMar?: boolean) => void,
  llegada?: PuntoPuerto,
  /** Mientras la misión del pastor pasa por aquí: lleva al mapa de tiles tras el rastro de las cabras. */
  seguirRastro?: () => void,
  /** Eventos de misión de los rincones: hablar con el personaje que espera en uno, o llegar a él. */
  avisar?: (evento: 'npc-hablar' | 'llegar', datos: { npc: string } | { poi: string }) => void,
  /** Fondo de la portada: sin interfaz ni viajero, la cámara gira despacio alrededor del lugar. */
  escaparate = false,
  datosPartida?: { partida: Partida; guardar: () => void },
) {
  const barrio = PUEBLOS[pueblo];
  const { plano, salidas } = barrio;
  /** Con playa o tercer barrio, la cámara, las sombras y el horizonte abarcan más. */
  const grande = !!plano.playa || plano.orillas.length > 2 || !!plano.suelos;
  /** Un lugar sin casas (un faro, unas piscinas) no es un pueblo: sus textos hablan de rincones. */
  const textoLugares = barrio.casas.length ? guia.lugares : guia.rincones;
  const recursos = await cargarRecursos();
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
  const root = document.createElement('section');
  root.className = escaparate ? 'puerto escaparate' : 'puerto';
  root.innerHTML = `<header><div class="marca"><span class="rosa" aria-hidden="true">✥</span>${t.marca}</div>
    <div class="acciones"><button data-accion="luz" aria-label="${t.luz}">☀ ${t.dia}</button><button data-accion="lugares">${LUGARES.boton}</button><button data-accion="mapa">${t.mapa} ↗</button>
    ${datosPartida ? `<button data-accion="inventario">${CUADERNO.inventario}</button><button data-accion="misiones">${CUADERNO.misiones}</button>` : ''}
    <details><summary aria-label="${t.controles}">?</summary><p>${t.ayuda}</p></details></div></header>
    <aside><small>${barrio.municipio} · ${ISLAS[barrio.isla].nombre}</small><h1>${barrio.nombre}</h1></aside>
    <select class="destinos" aria-label="${textoLugares}"><option value="">${textoLugares}</option></select>
    <footer><article aria-live="polite"><small>${t.jornada}</small><h2>${barrio.personaje?.encargo ?? ''}</h2><p></p><button data-accion="recoger" hidden></button><button data-accion="accion"></button></article>
    <div class="camara"><button aria-label="${t.izquierda}" data-accion="izq">↶</button><button aria-label="${t.derecha}" data-accion="der">↷</button>
    <button aria-label="${t.lejos}" data-accion="menos">−</button><button aria-label="${t.cerca}" data-accion="mas">+</button></div></footer>`;
  const cuaderno = datosPartida && crearCuaderno(datosPartida.partida);
  if (cuaderno) document.body.append(cuaderno.dialogo);
  root.prepend(renderer.domElement);
  document.body.append(root);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-label', barrio.nombre);
  const escena = new T.Scene(),
    camara = new T.PerspectiveCamera(37, 1, 0.5, 175);
  /** Alta montaña: aire limpio y luz fría de día; de noche, cielo oscuro de observatorio. */
  const cumbre = !!plano.cumbre;
  const tinteNoche = new T.Color(cumbre ? 0x1b2646 : 0x43567d);
  // El fondo pintado es un atardecer: en la cumbre se enfría hacia el azul.
  const tinteDia = new T.Color(cumbre ? 0xa2c2f0 : 0xffffff);
  const dia = new T.Color(cumbre ? '#bdd5ec' : '#efd6b9'),
    noche = new T.Color(cumbre ? '#070d1f' : '#344e70');
  const cielo = new T.Color();
  escena.background = cielo;
  escena.fog = new T.Fog(cielo, plano.bruma?.[0] ?? (grande ? 44 : 26), plano.bruma?.[1] ?? (grande ? 150 : 68));
  const ambiente = new T.HemisphereLight(cumbre ? 0xe2edff : 0xffedd4, 0x8199ae, 1.5);
  const sol = new T.DirectionalLight(cumbre ? 0xfff4e4 : 0xffdcaa, 2.4);
  sol.castShadow = true;
  if (grande) {
    // Más lejos en la misma dirección, para que la playa también quede delante del foco.
    sol.position.set(-41.6, 33.8, 20.8);
    Object.assign(sol.shadow.camera, { left: -42, right: 42, top: 26, bottom: -26, far: 140 });
    if (plano.suelos) {
      // Un trazado propio se extiende mar adentro: el foco apunta al centro de la bahía, o al que pida el lugar.
      const [fx, fz] = plano.foco ?? [4, 12];
      sol.target.position.set(fx, 0, fz);
      sol.position.set(fx - 41.6, 33.8, fz + 20.8);
      Object.assign(sol.shadow.camera, { left: -50, right: 50, top: 38, bottom: -38, far: 170 });
    }
    sol.shadow.mapSize.set(2048, 2048);
  } else {
    sol.position.set(-16, 13, 8);
    Object.assign(sol.shadow.camera, { left: -19, right: 19, top: 16, bottom: -16, far: 65 });
    sol.shadow.mapSize.set(1024, 1024);
  }
  sol.shadow.normalBias = 0.035;
  sol.shadow.radius = 1.65;
  sol.shadow.autoUpdate = false;
  sol.shadow.needsUpdate = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  escena.add(ambiente, sol, sol.target);
  const exterior = new T.Group();
  escena.add(exterior);
  const habitacion = crearInterior();
  escena.add(habitacion.grupo);
  const paisaje = new T.MeshBasicMaterial({ map: recursos.horizonte, side: T.BackSide, fog: false });
  // El fondo pintado es una costa de acantilados: puesto todo alrededor, el mar parecía un lago.
  // Con mar, la pintura queda del lado de tierra y hacia el mar abierto se abre un horizonte de océano.
  const giroPintura = -0.82,
    haciaMar = plano.marAbierto ?? 0,
    // Medio arco de mar abierto, en radianes.
    medioMar = plano.sinMar ? 0 : 1.45,
    arcoTierra = Math.PI * 2 - medioMar * 2;
  const horizonte = new T.Mesh(
    new T.CylinderGeometry(50, 50, 44, 96, 1, true, haciaMar + medioMar - giroPintura, arcoTierra),
    paisaje,
  );
  recursos.horizonte.repeat.x = (4 * arcoTierra) / (Math.PI * 2);
  horizonte.scale.setScalar(grande ? 1.6 : 1);
  horizonte.position.y = (grande ? 24 : 15) - (plano.cuesta?.desnivel ?? plano.horizonte ?? 0);
  horizonte.rotation.y = giroPintura;
  exterior.add(horizonte);
  const oceano = new T.MeshBasicMaterial({ map: horizonteOceano(), side: T.BackSide, fog: false, transparent: true, depthWrite: false });
  if (medioMar) {
    // Se solapa un poco con la pintura y se funde en los extremos, como una punta que se pierde en la bruma.
    const solape = 0.35;
    const mar = new T.Mesh(
      new T.CylinderGeometry(49.6, 49.6, 44, 64, 1, true, haciaMar - medioMar - solape, (medioMar + solape) * 2),
      oceano,
    );
    mar.scale.copy(horizonte.scale);
    mar.position.copy(horizonte.position);
    exterior.add(mar);
  }
  // Estrellas y Vía Láctea sobre el mar de nubes, delante del fondo pintado: salen con la noche.
  let estrellas: T.PointsMaterial | undefined;
  if (cumbre) {
    const puntos: number[] = [],
      brillos: number[] = [];
    for (let i = 0; i < 1500; i++) {
      const a = Math.random() * Math.PI * 2,
        lactea = i % 5 < 2;
      const y = lactea ? 4 + 9 * Math.sin(a + 1) + (Math.random() - 0.5) * 5 : -12 + Math.random() * 31;
      const r = 76 + Math.random() * 2;
      puntos.push(Math.sin(a) * r, Math.min(19, Math.max(-12, y)), Math.cos(a) * r);
      const b = 0.45 + Math.random() * 0.55;
      brillos.push(b, b, b * (0.9 + Math.random() * 0.2));
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(brillos, 3));
    estrellas = new T.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, fog: false });
    exterior.add(new T.Points(geo, estrellas));
  }
  const luces = (plano.sinFaroles ? [] : [-8.5, -3, 3, 8.5]).map((x) => {
    const luz = new T.PointLight(0xffab52, 0, 6, 1.7);
    luz.position.set(x, 1.96, 3.35);
    escena.add(luz);
    return luz;
  });
  const { jugador, pastor, barcos, cristal, fachadas } = crearMaqueta(exterior, recursos, pueblo);
  const barcosVisibles = barcos.filter((barco) => barco.visible);
  escena.add(jugador);
  if (llegada) jugador.position.set(llegada.x, 0, llegada.z);
  jugador.visible = !escaparate;
  // El personaje del lugar, si tiene: el pescador de Mogán, el pastor de las dunas…
  const personaje = barrio.personaje;
  pastor.visible = !!personaje;
  if (personaje) pastor.position.set(personaje.x, alturaPaseo(personaje.x, personaje.z, pueblo), personaje.z);
  const mar = new Reflector(new T.PlaneGeometry(240, 240), {
    textureWidth: 512,
    textureHeight: 512,
    multisample: 0,
    clipBias: 0.002,
    shader: {
      name: 'Agua del puerto',
      uniforms: {
        color: { value: null },
        tDiffuse: { value: null },
        textureMatrix: { value: null },
        tiempo: { value: 0 },
        oscuridad: { value: 0 },
        costaZ: { value: plano.costa ?? 3.7 },
        orilla: {
          value: plano.suelos
            ? new T.Vector2(-32, 14)
            : grande
              ? new T.Vector2(-31, Math.max(...plano.orillas) + 8.1)
              : new T.Vector2(-8, 8),
        },
      },
      vertexShader: `uniform mat4 textureMatrix; varying vec4 reflejado; varying vec3 pos; void main(){reflejado=textureMatrix*vec4(position,1.);vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `uniform sampler2D tDiffuse; varying vec4 reflejado; varying vec3 pos; uniform float tiempo; uniform float oscuridad; uniform vec2 orilla; uniform float costaZ;
      void main(){vec2 p=pos.xz; float a=sin(p.y*5.+sin(p.x*1.8+tiempo*.5)*.6-tiempo*.85);
        float b=sin(p.y*8.+p.x*.4+sin(p.x*3.-tiempo*.33)-tiempo);
        float costa=exp(-max(0.,p.y-costaZ)*.28)*smoothstep(orilla.x-4.,orilla.x,p.x)*(1.-smoothstep(orilla.y,orilla.y+4.,p.x));
        vec3 c=mix(vec3(.025,.34,.39),vec3(.12,.60,.55),costa*.72+.16*sin(p.x*.18+p.y*.21));
        c+=vec3(.19,.22,.18)*smoothstep(.88,1.,a)*smoothstep(.45,.95,b);
        c=mix(c,c*vec3(.23,.34,.49),oscuridad);
        float reflejo=exp(-abs(abs(p.x)-3.)*2.)*exp(-abs(p.y-4.)*.48);
        c+=vec3(.8,.38,.08)*reflejo*smoothstep(.45,1.,a)*oscuridad;
        float bruma=smoothstep(25.,90.,length(p));
        c=mix(c,mix(vec3(.49,.75,.74),vec3(.04,.08,.16),oscuridad),bruma);
        vec2 uv=reflejado.xy/reflejado.w;
        vec2 onda=vec2(sin(p.y*3.+tiempo*.8)+a,b+a)*.0027;
        vec3 espejo=texture2D(tDiffuse,uv+onda).rgb;
        c=mix(c,espejo,.37+.25*oscuridad);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
    },
  });
  const aguaMaterial = mar.material as T.ShaderMaterial;
  mar.rotation.x = -Math.PI / 2;
  mar.position.y = -0.84;
  mar.visible = !plano.sinMar;
  exterior.add(mar);
  // Una señal suspendida distingue al personaje con el que se puede hablar.
  const marca = new T.Mesh(new T.OctahedronGeometry(0.16), new T.MeshBasicMaterial({ color: 0xffd17c }));
  marca.position.copy(pastor.position);
  exterior.add(marca);
  marca.visible = pastor.visible;
  const abort = new AbortController(),
    opts = { signal: abort.signal };
  const teclas = new Set<string>();
  let angulo = -0.36,
    distancia = escaparate ? 40 : 28.5,
    luz = 0,
    destinoLuz = 0,
    animacion = 0,
    previo = performance.now(),
    tiempo = 0;
  let ruta: PuntoPuerto[] = [],
    alLlegar: (() => void) | undefined,
    quienHabla = personaje?.nombre ?? '',
    dialogo: string[] = [],
    finDialogo: (() => void) | undefined,
    /** Dónde está quien habla: su diálogo sale en un bocadillo encima. Sin él, en el panel. */
    hablante: T.Vector3 | undefined,
    npcRincon: Rincon | undefined,
    retratos: HTMLElement | undefined;
  const centro = new T.Vector3(0, 2.2, -1.9);
  const accion = root.querySelector<HTMLButtonElement>('[data-accion="accion"]')!;
  const cabecera = root.querySelector('header')!,
    pie = root.querySelector('footer')!,
    parrafo = pie.querySelector('article p')!,
    titulo = root.querySelector('h2')!;
  const bocadillo = document.createElement('div');
  bocadillo.className = 'bocadillo';
  bocadillo.hidden = true;
  bocadillo.innerHTML = '<small></small><p></p><span aria-hidden="true">▸</span>';
  const nombreBocadillo = bocadillo.querySelector('small')!,
    textoBocadillo = bocadillo.querySelector('p')!,
    siguienteBocadillo = bocadillo.querySelector('span')!;
  let semianchoBocadillo = 0,
    altoBocadillo = 0,
    margenSuperiorBocadillo = 0,
    margenInferiorBocadillo = 0;
  root.append(bocadillo);
  bocadillo.addEventListener('click', () => interactuar(), opts);
  let casaActual: CasaPuerto | undefined,
    puntoRetorno: PuntoPuerto = { x: 0, z: 0 };
  const nombre = root.querySelector('h1')!,
    selector = root.querySelector('select')!;
  const pos = jugador.position;
  const lugares: { nombre: string; punto: PuntoPuerto; activar: () => void; gesto: Gesto }[] = [];
  let anguloCalle=angulo;
  let giroRincon: number | undefined;
  const recoger = root.querySelector<HTMLButtonElement>('[data-accion="recoger"]')!;
  function objetoDisponible() {
    const id = casaActual?.objeto;
    return id && datosPartida && !datosPartida.partida.inventario.includes(id) ? id : undefined;
  }
  function recogerObjeto() {
    const id = objetoDisponible();
    if (!id || !casaActual || !datosPartida || dialogo.length) return;
    datosPartida.partida.inventario.push(id);
    datosPartida.guardar();
    habitacion.decorar(casaActual, false);
    sol.shadow.needsUpdate = true;
    quienHabla = CUADERNO.guardado;
    dialogo = [nombreObjeto(id)];
    refrescar();
    accion.focus();
  }
  function entrar(c: CasaPuerto) {
    if (c.llegar) avisar?.('llegar', { poi: c.llegar });
    anguloCalle=angulo;angulo=-0.18;
    puntoRetorno = umbral(c);
    casaActual = c;
    habitacion.decorar(c, !!objetoDisponible());
    sol.shadow.needsUpdate = true;
    habitacion.grupo.visible = true;
    exterior.visible = false;
    selector.hidden = true;
    root.querySelector<HTMLButtonElement>('[data-accion="luz"]')!.hidden=true;
    pos.set(0, 0, 2.25);
    nombre.textContent = c.nombre;
    teclas.clear();
    ruta = [];
    alLlegar = undefined;
    refrescar();
    // Quien recibe en la casa habla en cuanto se entra.
    if (c.anfitrion) hablar(c.anfitrion.npc);
  }
  function volverCalle() {
    angulo=anguloCalle;
    casaActual = undefined;
    habitacion.grupo.visible = false;
    sol.shadow.needsUpdate = true;
    exterior.visible = true;
    selector.hidden = false;
    root.querySelector<HTMLButtonElement>('[data-accion="luz"]')!.hidden=false;
    pos.set(puntoRetorno.x, 0, puntoRetorno.z);
    nombre.textContent = barrio.nombre;
    ruta = [];
    alLlegar = undefined;
    refrescar();
  }
  barrio.casas.forEach((c) =>
    lugares.push({ nombre: guia.entrar + ' ' + c.nombre, punto: umbral(c), activar: () => entrar(c), gesto: c.anfitrion ? 'hablar' : 'usar' }),
  );
  // Salidas del pueblo, cada una con su cartel: el barco del muelle y la carretera.
  const carteles: { indice: number; texto: string }[] = [];
  let indiceBarco = -1;
  let indiceTramo = -1;
  let indiceEspigon = -1;
  function sugerirLugar(destino: Pueblo) {
    abrirLugares().querySelector<HTMLButtonElement>(`[data-pueblo="${destino}"]`)?.focus();
  }
  const tramo = datosPartida && esLugarTramo(pueblo) ? crearVistaTramo(
    pueblo,
    datosPartida.partida,
    () => { datosPartida.guardar(); refrescar(); },
    (destino) => {
      if (destino === 'agaete' && pueblo === 'mogan' && indiceBarco >= 0) visitar(indiceBarco);
      else sugerirLugar(destino);
    },
    sugerirLugar,
    () => { if (indiceEspigon >= 0) visitar(indiceEspigon); },
  ) : undefined;
  const pistaTramo = document.createElement('p');
  const botonTramo = document.createElement('button');
  if (tramo) {
    pistaTramo.className = 'tramo-siguiente';
    botonTramo.type = 'button';
    botonTramo.dataset.accion = 'tramo';
    botonTramo.textContent = TRAMO.nombre;
    root.querySelector('article')?.append(pistaTramo, botonTramo);
  }
  const { mar: porMar, tierra } = salidas;
  if (porMar) {
    indiceBarco = lugares.length;
    // El ferry anuncia las islas a las que llevan las líneas de su terminal.
    // Cada isla una vez, y en lista: «Tenerife, La Gomera y El Hierro».
    const islas = [...new Set(destinosDesde(barrio.poi).map((d) => ISLAS[d.isla].nombre))];
    const lista = islas.length > 1 ? `${islas.slice(0, -1).join(', ')} y ${islas.at(-1)}` : (islas[0] ?? '');
    const texto = porMar === 'ferry' ? `${guia.ferry} ${lista}` : guia.lancha;
    carteles.push({ indice: indiceBarco, texto });
    lugares.push({ nombre: texto, punto: muelle(pueblo), activar: () => viajar(porMar, true), gesto: 'salir' });
  }
  if (tierra) {
    carteles.push({ indice: lugares.length, texto: PUEBLOS[tierra].nombre + ' →' });
    lugares.push({
      nombre: guia.ir + ' ' + PUEBLOS[tierra].nombre,
      punto: camino(pueblo),
      activar: () => viajar(tierra),
      gesto: 'salir',
    });
  }
  // Rincones a los que se pasea: al llegar se describen, como en una aventura gráfica.
  function contar(r: Rincon, luego?: () => void) {
    limpiarInterlocutor();
    quienHabla = r.nombre;
    dialogo = [r.texto];
    finDialogo = luego;
    if (r.llegar) window.game.events.emit('llegar', { poi: r.llegar });
    // Gira por el camino más corto hacia el encuadre del rincón.
    if (r.vista !== undefined) giroRincon = angulo + Math.atan2(Math.sin(r.vista - angulo), Math.cos(r.vista - angulo));
    // Su personaje responde con sus propias líneas; un punto de misión cuenta al cerrar el texto.
    const { npc, poi } = r;
    npcRincon = npc ? r : undefined;
    if (npc) avisar?.('npc-hablar', { npc });
    else if (poi)
      finDialogo = () => {
        luego?.();
        avisar?.('llegar', { poi });
      };
    refrescar();
  }
  for (const r of barrio.rincones) {
    if (r.tramo && !tramo) continue;
    if (r.tramo === 'encargo') {
      indiceTramo = lugares.length;
    }
    if (r.cartel || r.tramo === 'encargo') carteles.push({ indice: lugares.length, texto: r.nombre });
    if (r.tramo === 'espigon') indiceEspigon = lugares.length;
    lugares.push({
      nombre: r.nombre,
      punto: r,
      activar: () => {
        if (r.tramo && tramo) {
          teclas.clear();
          ruta = [];
          alLlegar = undefined;
          tramo.abrir(r.tramo === 'espigon');
        } else contar(r);
      },
      gesto: r.npc || r.tramo === 'encargo' ? 'hablar' : 'mirar',
    });
  }
  // El rastro de la misión, con su cartel: al leerlo se sigue a las cabras.
  const { rastro } = barrio;
  if (rastro && seguirRastro) {
    carteles.push({ indice: lugares.length, texto: rastro.nombre });
    lugares.push({ nombre: rastro.nombre, punto: rastro, activar: () => contar(rastro, seguirRastro), gesto: 'mirar' });
  }
  if (personaje)
    lugares.push({
      nombre: `${t.hablar} ${personaje.nombre.toLowerCase()}`,
      punto: { x: personaje.x - 0.75, z: personaje.z },
      activar: () => hablar(),
      gesto: 'hablar',
    });
  const senales = carteles.map(({ indice, texto }) => {
    const l = lugares[indice],
      lienzo = document.createElement('canvas');
    lienzo.width = 512;
    lienzo.height = 92;
    const ctx = lienzo.getContext('2d')!;
    ctx.fillStyle = '#204f50';
    ctx.fillRect(0, 0, 512, 92);
    ctx.strokeStyle = '#e0c493';
    ctx.lineWidth = 5;
    ctx.strokeRect(4, 4, 504, 84);
    ctx.fillStyle = '#fff0ce';
    ctx.font = '600 32px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText(texto, 256, 57, 472);
    const mapa = new T.CanvasTexture(lienzo);
    mapa.colorSpace = T.SRGBColorSpace;
    const cartel = new T.Sprite(new T.SpriteMaterial({ map: mapa }));
    cartel.position.set(l.punto.x, 1.45 + alturaPaseo(l.punto.x, l.punto.z, pueblo), l.punto.z);
    cartel.scale.set(3, 0.54, 1);
    exterior.add(cartel);
    return cartel;
  });
  lugares.forEach((l, i) => selector.add(new Option(l.nombre, String(i))));
  selector.addEventListener(
    'change',
    () => {
      if (selector.value !== '') visitar(Number(selector.value));
      selector.value = '';
    },
    opts,
  );
  const cercano = () =>
    lugares.reduce((mejor, l, i) => {
      const dist = Math.hypot(pos.x - l.punto.x, pos.z - l.punto.z);
      return dist < 1.12 &&
        (mejor < 0 || dist < Math.hypot(pos.x - lugares[mejor].punto.x, pos.z - lugares[mejor].punto.z))
        ? i
        : mejor;
    }, -1);
  function refrescar() {
    const i = cercano();
    const id = objetoDisponible();
    recoger.hidden = !id || !!dialogo.length;
    if (id) recoger.textContent = `${CUADERNO.recoger} ${nombreObjeto(id)}`;
    if (!dialogo.length) hablante = undefined;
    const enBocadillo = !!hablante;
    root.classList.toggle('dialogo-en-bocadillo', enBocadillo);
    bocadillo.hidden = !enBocadillo;
    if (enBocadillo) {
      nombreBocadillo.textContent = quienHabla;
      textoBocadillo.textContent = dialogo[0];
      siguienteBocadillo.hidden = dialogo.length < 2;
    }
    titulo.textContent = dialogo.length && !enBocadillo
      ? quienHabla
      : casaActual
        ? casaActual.nombre
        : personaje
          ? personaje.encargo
          : plano.sitio
            ? barrio.nombre
            : guia.muelle;
    parrafo.textContent =
      (enBocadillo ? undefined : dialogo[0]) ??
      (casaActual
        ? guia.enCasa
        : personaje
          ? objetivo() || personaje.buscar
          : seguirRastro
            ? objetivo()
            : barrio.casas.length
              ? guia.explorar
              : guia.recorrer);
    accion.textContent = dialogo.length
      ? dialogo.length === 1
        ? t.cerrar
        : t.seguir
      : casaActual
        ? guia.puerta
        : i >= 0
          ? lugares[i].nombre
          : personaje && !objetivo()
            ? `${t.hablar} ${personaje.nombre.toLowerCase()}`
            : textoLugares;
    if (dialogo.length && document.activeElement === selector) accion.focus();
    selector.disabled = !!dialogo.length;
    if (enBocadillo) medirBocadillo();
    if (tramo) {
      pistaTramo.textContent = tramo.objetivo();
      botonTramo.disabled = !!dialogo.length || !!casaActual;
    }
  }
  function ir(p: PuntoPuerto, luego?: () => void) {
    ruta = rutaPuerto(pos, p, pueblo);
    alLlegar = ruta.length ? luego : undefined;
  }
  function visitar(i: number) {
    if (dialogo.length || casaActual) return;
    const l = lugares[i];
    if (cercano() === i) l.activar();
    else ir(l.punto, l.activar);
  }
  function limpiarInterlocutor() {
    hablante = undefined;
    retratos?.remove();
    retratos = undefined;
  }
  function cerrarDialogo() {
    dialogo = [];
    limpiarInterlocutor();
    npcRincon = undefined;
    const fin = finDialogo;
    finDialogo = undefined;
    fin?.();
    refrescar();
  }
  function interactuar() {
    if (dialogo.length === 1) {
      cerrarDialogo();
      return;
    }
    if (dialogo.length) {
      dialogo.shift();
      refrescar();
      return;
    }
    if (casaActual) {
      volverCalle();
      return;
    }
    const i = cercano();
    if (i >= 0) lugares[i].activar();
    else if (pastor.visible && !objetivo()) visitar(lugares.length - 1);
    else {
      selector.focus();
      try {
        selector.showPicker();
      } catch {
        /* El select conserva su control nativo. */
      }
    }
  }
  root.addEventListener(
    'click',
    (e) => {
      const boton = (e.target as HTMLElement).closest('button')?.dataset.accion;
      switch (boton) {
        case 'accion':
          interactuar();
          break;
        case 'mapa':
          salir();
          break;
        case 'lugares':
          abrirLugares();
          break;
        case 'recoger':
          recogerObjeto();
          break;
        case 'inventario':
        case 'misiones':
          teclas.clear();
          ruta = [];
          alLlegar = undefined;
          cuaderno?.abrir(boton);
          break;
        case 'tramo':
          if (indiceTramo >= 0) visitar(indiceTramo);
          break;
        case 'luz': {
          destinoLuz = 1 - destinoLuz;
          const btn = root.querySelector<HTMLButtonElement>('[data-accion="luz"]')!;
          btn.textContent = destinoLuz ? '☾ ' + t.noche : '☀ ' + t.dia;
          btn.setAttribute('aria-pressed', String(!!destinoLuz));
          break;
        }
        case 'izq':
          angulo -= Math.PI / 8;
          break;
        case 'der':
          angulo += Math.PI / 8;
          break;
        case 'menos':
          acercar(distancia + 3);
          break;
        case 'mas':
          acercar(distancia - 3);
          break;
      }
    },
    opts,
  );
  const ray = new T.Raycaster(),
    suelo = new T.Plane(new T.Vector3(0, 1, 0), 0);
  let inicioX = 0,
    inicioY = 0,
    ultimoX = 0,
    arrastre = false;
  /** Distancia de la cámara, dentro de lo que permite el lugar. */
  function acercar(nueva: number) {
    distancia = Math.min(grande ? 58 : 42, Math.max(16, nueva));
  }
  const dedos = new Map<number, { x: number; y: number }>();
  let pellizco: { separacion: number; distancia: number } | undefined;
  function separacionDedos() {
    const [a, b] = [...dedos.values()];
    return Math.hypot(a.x - b.x, a.y - b.y) || 1;
  }
  const soltarDedo = (e: PointerEvent) => {
    dedos.delete(e.pointerId);
    if (dedos.size < 2) pellizco = undefined;
  };
  canvas.addEventListener('pointerup', soltarDedo, opts);
  canvas.addEventListener('pointercancel', soltarDedo, opts);
  // La rueda del ratón también acerca y aleja.
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      acercar(distancia * Math.exp(e.deltaY * 0.0015));
    },
    { ...opts, passive: false },
  );
  // Safari en el iPhone amplía la página entera con el pellizco si no se le para.
  root.addEventListener('gesturestart', (e) => e.preventDefault(), opts);
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      // Dos dedos: se pellizca para acercar o alejar, como en un mapa; ni se anda ni se gira.
      if (dedos.size === 2) {
        pellizco = { separacion: separacionDedos(), distancia };
        arrastre = true;
        return;
      }
      if (e.button !== 0 || !e.isPrimary) return;
      inicioX = ultimoX = e.clientX;
      inicioY = e.clientY;
      arrastre = false;
      canvas.setPointerCapture(e.pointerId);
    },
    opts,
  );
  /** Lo que hay bajo el puntero: el gesto del cursor y lo que hará el clic, como en una aventura gráfica. */
  function apuntar(e: PointerEvent): { gesto: Gesto; hacer?: () => void } {
    const rect = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        1 - ((e.clientY - rect.top) / rect.height) * 2,
      ),
      camara,
    );
    const punto = ray.ray.intersectPlane(suelo, new T.Vector3());
    if (casaActual) {
      if (objetoDisponible() && ray.intersectObjects(habitacion.objeto.children).some(({ object }) => object.visible))
        return { gesto: 'usar', hacer: recogerObjeto };
      if (!punto || !sueloInterior(punto.x, punto.z)) return { gesto: 'andar' };
      const puerta = Math.abs(punto.x) < 0.85 && punto.z > 2.45;
      return {
        gesto: puerta ? 'salir' : 'andar',
        hacer: () => {
          ruta = [{ x: 0, z: pos.z }, { x: 0, z: punto.z }, punto];
          alLlegar = puerta ? volverCalle : undefined;
        },
      };
    }
    const elegido = ray.intersectObjects(
      [...fachadas, barcos[0], ...senales, ...(pastor.visible ? [pastor] : [])],
      true,
    )[0];
    for (let obj: T.Object3D | null = elegido?.object ?? null; obj; obj = obj.parent) {
      const i = fachadas.indexOf(obj as T.Mesh);
      const cartel = senales.indexOf(obj as T.Sprite);
      const indice =
        i >= 0
          ? i
          : cartel >= 0
            ? carteles[cartel].indice
            : obj === barcos[0]
              ? indiceBarco
              : obj === pastor
                ? lugares.length - 1
                : -1;
      if (indice >= 0) return { gesto: lugares[indice].gesto, hacer: () => visitar(indice) };
    }
    if (!punto) return { gesto: 'andar' };
    // Un rincón no tiene objeto propio: se señala el suelo de alrededor.
    const rincon = lugares.findIndex(
      (l) => l.gesto === 'mirar' && Math.hypot(punto.x - l.punto.x, punto.z - l.punto.z) < 1.3,
    );
    if (rincon >= 0) return { gesto: 'mirar', hacer: () => visitar(rincon) };
    return transitable(punto.x, punto.z, pueblo) ? { gesto: 'andar', hacer: () => ir(punto) } : { gesto: 'andar' };
  }
  canvas.style.cursor = CURSOR.andar;
  let sobre: PointerEvent | undefined;
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (dedos.has(e.pointerId)) dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pellizco && dedos.size >= 2) {
        acercar((pellizco.distancia * pellizco.separacion) / separacionDedos());
        // Que el dedo que quede al soltar el otro no dé un tirón al girar.
        if (e.isPrimary) ultimoX = e.clientX;
        return;
      }
      if (!canvas.hasPointerCapture(e.pointerId)) {
        // El ratón cambia de gesto al pasar por encima; en pantallas táctiles no hay cursor.
        if (e.pointerType !== 'mouse') return;
        if (!sobre)
          requestAnimationFrame(() => {
            canvas.style.cursor = dialogo.length ? CURSOR.andar : CURSOR[apuntar(sobre!).gesto];
            sobre = undefined;
          });
        sobre = e;
        return;
      }
      if (Math.hypot(e.clientX - inicioX, e.clientY - inicioY) > 5) {
        arrastre = true;
        canvas.style.cursor = 'grabbing';
      }
      if (arrastre) angulo -= (e.clientX - ultimoX) * 0.007;
      ultimoX = e.clientX;
    },
    opts,
  );
  canvas.addEventListener(
    'lostpointercapture',
    () => {
      if (arrastre) canvas.style.cursor = CURSOR.andar;
      arrastre = false;
    },
    opts,
  );
  canvas.addEventListener(
    'pointerup',
    (e) => {
      if (!canvas.hasPointerCapture(e.pointerId) || arrastre) return;
      // Tocar fuera del diálogo lo cierra del todo; no se retoma.
      if (dialogo.length) return cerrarDialogo();
      apuntar(e).hacer?.();
    },
    opts,
  );
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.target === selector || escaparate || tramo?.abierta || cuaderno?.dialogo.open) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
      teclas.add(e.code);
      if (!e.repeat && e.code === 'KeyE') interactuar();
    },
    opts,
  );
  window.addEventListener('keyup', (e) => teclas.delete(e.code), opts);
  window.addEventListener('blur', () => teclas.clear(), opts);
  let ancho = 0,
    alto = 0;
  function medirBocadillo() {
    semianchoBocadillo = bocadillo.offsetWidth / 2;
    altoBocadillo = bocadillo.offsetHeight;
    margenSuperiorBocadillo = cabecera.offsetTop + cabecera.offsetHeight + 12;
    margenInferiorBocadillo = pie.offsetTop - 12;
  }
  function tamano() {
    ancho = root.clientWidth;
    alto = root.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    renderer.setSize(ancho, alto, false);
    camara.aspect = ancho / alto;
    camara.updateProjectionMatrix();
    if (!bocadillo.hidden) medirBocadillo();
  }
  window.addEventListener('resize', tamano, opts);
  tamano();
  refrescar();
  const pulsada = (...codigos: string[]) => Number(codigos.some((c) => teclas.has(c)));
  const posicionSombra = new T.Vector3();
  let giroSombra = 0;
  function frame(ahora: number) {
    const dt = Math.min(0.06, (ahora - previo) / 1000);
    previo = ahora;
    tiempo += dt;
    if (escaparate) angulo += dt * 0.05;
    const antes = cercano(),
      pos = jugador.position;
    let dx = 0,
      dz = 0;
    if (!dialogo.length) {
      const h = pulsada('KeyD', 'ArrowRight') - pulsada('KeyA', 'ArrowLeft'),
        v = pulsada('KeyS', 'ArrowDown') - pulsada('KeyW', 'ArrowUp');
      angulo += (pulsada('KeyR') - pulsada('KeyQ')) * dt * 1.4;
      if (h || v) {
        ruta = [];
        alLlegar = undefined;
        const giro = angulo;
        dx = h * Math.cos(giro) + v * Math.sin(giro);
        dz = -h * Math.sin(giro) + v * Math.cos(giro);
      } else if (ruta.length) {
        dx = ruta[0].x - pos.x;
        dz = ruta[0].z - pos.z;
        if (Math.hypot(dx, dz) < 0.008) {
          ruta.shift();
          dx = dz = 0;
        }
      }
      const largo = Math.hypot(dx, dz);
      if (largo > 0) {
        const paso = Math.min(largo, dt * 3.8);
        const nx = pos.x + (dx / largo) * paso,
          nz = pos.z + (dz / largo) * paso;
        const libre = (x: number, z: number) =>
          casaActual ? sueloInterior(x, z) : transitable(x, z, pueblo);
        if (libre(nx, pos.z)) pos.x = nx;
        if (libre(pos.x, nz)) pos.z = nz;
        jugador.rotation.y = Math.atan2(dx, dz);
      }
      if (alLlegar && !ruta.length) {
        const activar = alLlegar;
        alLlegar = undefined;
        activar();
      }
    }
    if (antes !== cercano()) refrescar();
    jugador.caminar(tiempo * 11, dx || dz ? 0.48 : 0);
    pos.y =
      (casaActual ? 0 : alturaPaseo(pos.x, pos.z, pueblo)) +
      (dx || dz ? Math.abs(Math.sin(tiempo * 11)) * 0.055 : 0);
    marca.position.y = 1.83 + Math.sin(tiempo * 2.4) * 0.07;
    marca.rotation.y = tiempo;
    barcosVisibles.forEach((b, i) => {
      b.position.y = -1.03 + 0.045 * Math.sin(tiempo * 1.6 + i);
      b.rotation.z = 0.035 * Math.sin(tiempo + i);
      b.rotation.y = b.userData.rumbo ?? 1.15 + i * 0.55;
    });
    luz = T.MathUtils.damp(luz, casaActual ? 0 : destinoLuz, 2.8, dt);
    paisaje.color.copy(tinteDia).lerp(tinteNoche, luz);
    oceano.color.copy(paisaje.color);
    if (estrellas) estrellas.opacity = luz;
    for (const farol of luces) farol.intensity = luz * 11;
    cristal.emissiveIntensity = 0.2 + luz * 2.2;
    ambiente.intensity = 1.42 - luz * 1.05;
    sol.intensity = 2.45 - luz * 2.12;
    cielo.copy(dia).lerp(noche, luz);
    (escena.fog as T.Fog).color.copy(cielo);
    aguaMaterial.uniforms.tiempo.value = tiempo;
    aguaMaterial.uniforms.oscuridad.value = luz;
    if (giroRincon !== undefined) {
      angulo = T.MathUtils.damp(angulo, giroRincon, 2.6, dt);
      if (Math.abs(giroRincon - angulo) < 0.005) giroRincon = undefined;
    }
    if(casaActual)angulo=T.MathUtils.clamp(angulo,-0.85,0.85);
    const radio = (casaActual ? distancia/3 : distancia) * (camara.aspect < 1 ? 1.13 : 1);
    // En un lugar en cuesta la cámara va pegada al viajero y sube y baja con la calle.
    const cuesta = !casaActual && !!plano.cuesta;
    centro.x = T.MathUtils.damp(
      centro.x,
      casaActual ? pos.x * 0.2 : cuesta ? pos.x : pos.x * (grande ? 0.86 : camara.aspect < 1 ? 0.78 : 0.5),
      5,
      dt,
    );
    centro.z = T.MathUtils.damp(centro.z, casaActual ? 0 : cuesta ? pos.z : pos.z * 0.55 - 2.5, 5, dt);
    centro.y = casaActual
      ? 0.75
      : cuesta
        ? T.MathUtils.damp(centro.y, 5 + alturaPaseo(pos.x, pos.z, pueblo), 5, dt)
        : 2.2;
    const giro = angulo;
    // Con `mirada`, la cámara va baja a ras del mar y recobra su inclinación al subir un par de metros.
    const mirada = plano.cuesta?.mirada,
      // En la cumbre la cámara se tumba un poco más, para que asomen el horizonte y el mar de nubes.
      picado = plano.cuesta?.picado ?? (plano.cumbre ? 0.42 : 0.54);
    const inclinacion =
      mirada === undefined ? picado : mirada + (picado - mirada) * T.MathUtils.clamp((centro.y - 5) / 2.2, 0, 1);
    const elevacion = casaActual
      ? 0.77
      : (cuesta ? inclinacion : 0.32) + Math.max(0, -Math.cos(giro)) * 0.58 + (cuesta ? 0 : Math.max(0, -pos.z) * 0.09);
    camara.position.set(
      centro.x + Math.sin(giro) * radio,
      centro.y + radio * elevacion,
      centro.z + Math.cos(giro) * radio,
    );
    camara.lookAt(centro);
    // Los barcos y el viajero son los únicos objetos animados que proyectan sombra.
    if ((!casaActual && barcosVisibles.length) || (jugador.visible && (dx || dz || !posicionSombra.equals(pos) || giroSombra !== jugador.rotation.y))) {
      sol.shadow.needsUpdate = true;
      posicionSombra.copy(pos);
      giroSombra = jugador.rotation.y;
    }
    renderer.render(escena, camara);
    if (hablante && !bocadillo.hidden) {
      const p = hablante.clone().setY(hablante.y + 2.3).project(camara);
      const margenLateral = semianchoBocadillo + 12,
        minimoVertical = altoBocadillo + margenSuperiorBocadillo;
      bocadillo.style.left = `${T.MathUtils.clamp(((p.x + 1) / 2) * ancho, margenLateral, ancho - margenLateral)}px`;
      bocadillo.style.top = `${T.MathUtils.clamp(((1 - p.y) / 2) * alto, minimoVertical, Math.max(minimoVertical, margenInferiorBocadillo))}px`;
    }
    animacion = requestAnimationFrame(frame);
  }
  animacion = requestAnimationFrame(frame);
  return {
    mostrar(lineas: string[], alTerminar?: () => void, npc?: string) {
      ruta = [];
      alLlegar = undefined;
      limpiarInterlocutor();
      if (npc && lineas.length) {
        const anfitrion = casaActual?.anfitrion;
        const rincon = npcRincon?.npc === npc ? npcRincon : undefined;
        const vecino = personaje?.npc === npc ? personaje : undefined;
        quienHabla = (anfitrion?.npc === npc ? anfitrion.nombre : undefined) ?? rincon?.nombre ?? vecino?.nombre ?? npc;
        if (!casaActual) {
          if (rincon) hablante = new T.Vector3(rincon.x, alturaPaseo(rincon.x, rincon.z, pueblo), rincon.z);
          else if (vecino && pastor.visible && pos.distanceTo(pastor.position) < 3) hablante = pastor.position.clone();
        }
        retratos = crearRetratosDialogo(npc, quienHabla);
        (hablante ? textoBocadillo : parrafo).before(retratos);
      } else quienHabla = casaActual?.nombre ?? barrio.nombre;
      dialogo = [...lineas];
      finDialogo = alTerminar;
      refrescar();
    },
    destruir() {
      tramo?.cerrar();
      cuaderno?.dialogo.close();
      cuaderno?.dialogo.remove();
      cancelAnimationFrame(animacion);
      abort.abort();
      const materiales = new Set<T.Material>();
      escena.traverse((obj) => {
        if (obj instanceof T.Mesh || obj instanceof T.Points) {
          obj.geometry.dispose();
          for (const m of [obj.material].flat()) materiales.add(m);
        }
      });
      materiales.forEach((m) => {
        if (m instanceof T.MeshStandardMaterial) m.map?.dispose();
        m.dispose();
      });
      for (const cartel of senales) {
        cartel.material.map?.dispose();
        cartel.material.dispose();
      }
      recursos.horizonte.dispose();
      mar.getRenderTarget().dispose();
      sol.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      root.remove();
    },
  };
}

/**
 * Horizonte de mar abierto con los colores de la pintura: cielo, bruma de atardecer y océano.
 * Los extremos se desvanecen para fundirse con la costa pintada.
 */
function horizonteOceano(): T.CanvasTexture {
  const lienzo = document.createElement('canvas');
  lienzo.width = 256;
  lienzo.height = 256;
  const ctx = lienzo.getContext('2d')!;
  // La línea del horizonte cae donde la pinta el cuadro (un 23 % desde abajo).
  const vertical = ctx.createLinearGradient(0, 0, 0, 256);
  vertical.addColorStop(0, '#4f9fd8');
  vertical.addColorStop(0.45, '#8fb6e0');
  vertical.addColorStop(0.68, '#e8b9a6');
  vertical.addColorStop(0.765, '#f3cfa4');
  vertical.addColorStop(0.77, '#5a79a8');
  vertical.addColorStop(1, '#2f5b90');
  ctx.fillStyle = vertical;
  ctx.fillRect(0, 0, 256, 256);
  // Extremos transparentes.
  ctx.globalCompositeOperation = 'destination-in';
  const lados = ctx.createLinearGradient(0, 0, 256, 0);
  lados.addColorStop(0, 'rgba(0,0,0,0)');
  lados.addColorStop(0.14, 'rgba(0,0,0,1)');
  lados.addColorStop(0.86, 'rgba(0,0,0,1)');
  lados.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lados;
  ctx.fillRect(0, 0, 256, 256);
  const textura = new T.CanvasTexture(lienzo);
  textura.colorSpace = T.SRGBColorSpace;
  return textura;
}
