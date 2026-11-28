import type { IslaId } from './islas';
import { TRAMO } from './dialogos';
import { SUELOS as SUELOS_CALETA, VALLAS as VALLAS_CALETA } from '../puerto/sitios/caleta-plano';
import { PALMERAS as PALMERAS_CANTERAS, SUELOS as SUELOS_CANTERAS, VALLAS as VALLAS_CANTERAS } from '../puerto/sitios/canteras-plano';
import {
  SUELOS as SUELOS_TERESITAS,
  VALLAS as VALLAS_TERESITAS,
  PALMERAS as PALMERAS_TERESITAS,
  CASTILLO,
  LARGO,
  enPlaya,
  enMuelle,
} from '../puerto/sitios/teresitas-plano';
import * as DUNAS from '../puerto/sitios/dunas-plano';
import * as SANTA_CRUZ from '../puerto/sitios/santa-cruz-plano';

export type Pueblo = 'el-pinar' | 'mogan' | 'agaete' | 'la-restinga' | 'orchilla' | 'valverde' | 'la-caleta' | 'las-palmas' | 'playa-blanca' | 'las-canteras' | 'isleta' | 'las-teresitas' | 'chipude' | 'dunas' | 'loro-parque' | 'yaiza' | 'cofete' | 'san-sebastian' | 'la-laguna' | 'roque-de-los-muchachos' | 'aridane' | 'garajonay' | 'teror' | 'los-cristianos' | 'ajuy' | 'canadas' | 'puerto-del-rosario' | 'pajara' | 'garachico' | 'los-gigantes' | 'santa-cruz' | 'corralejo' | 'gran-tarajal' | 'betancuria' | 'puerto-de-la-cruz';
/** Trazado del pueblo: con qué piezas de la maqueta se monta. */
export interface Plano {
  /** Centro de cada orilla de mampostería, de 13,4 de ancho. */
  orillas: number[];
  /** Centro de cada canal; su puente lo cruza a la altura de z = 1. */
  canales: number[];
  /** Playa al oeste del muelle. */
  playa?: boolean;
  /** Posición del espigón con faro. */
  espigon?: number;
  /** Arcos de buganvilla sobre la calle, en estas x. */
  arcos?: number[];
  /** Costa de lava negra en lugar de bolos ocres. */
  lava?: boolean;
  /** Palmeras: x, z y altura. */
  palmeras: [number, number, number][];
  /** Lugar con trazado propio en `src/puerto/sitios`, en vez del pueblo de orillas y canales. */
  sitio?: 'el-pinar' | 'restinga' | 'orchilla' | 'valverde' | 'caleta' | 'agaete' | 'vegueta' | 'playa-blanca' | 'canteras' | 'isleta' | 'teresitas' | 'chipude' | 'dunas' | 'loro' | 'yaiza' | 'cofete' | 'san-sebastian' | 'laguna' | 'roque' | 'aridane' | 'garajonay' | 'teror' | 'los-cristianos' | 'ajuy' | 'canadas' | 'puerto-del-rosario' | 'pajara' | 'garachico' | 'gigantes' | 'santa-cruz' | 'corralejo' | 'gran-tarajal' | 'betancuria' | 'puerto-de-la-cruz';
  /** Casas blancas de azotea, por plantas, en lugar de las de teja y buganvilla. */
  estilo?: 'blanca';
  /** Zonas pisables de un trazado propio: rectángulo x0, z0, x1, z1 y su altura. */
  suelos?: Suelo[];
  /** Recintos cerrados dentro de esas zonas: naves, vallados. */
  vallas?: [number, number, number, number][];
  /** z de la orilla, donde el agua clarea; 3,7 (el borde del muelle) si se omite. */
  costa?: number;
  /** Lugar sin alumbrado: de noche no se encienden farolas. */
  sinFaroles?: boolean;
  /** Lugar de interior (una plaza, un casco viejo): no se dibuja el agua del puerto. */
  sinMar?: boolean;
  /** Dirección del mar abierto vista desde el centro (radianes, 0 = +z); allí el fondo pintado no muestra costa. */
  marAbierto?: number;
  /**
   * Lugar en cuesta: la cámara mira más desde arriba y sigue de cerca al viajero, también en altura.
   * `desnivel` baja el horizonte pintado: el mar queda lejos, abajo. `mirada` es la inclinación
   * de la cámara a ras del mar, más baja que la normal (0,54) para dejar ver los montes de detrás;
   * al subir por las calles vuelve a la normal.
   * `picado` cambia esa inclinación normal: más baja, deja ver lo que se alza al fondo.
   */
  cuesta?: { desnivel: number; mirada?: number; picado?: number };
  /** Bruma propia: distancia a la que empieza la niebla y a la que ya lo cubre todo. */
  bruma?: [number, number];
  /** Altura del suelo en un lugar que no es de losas ni rampas, como unas dunas: manda sobre `suelos`. */
  cota?: (x: number, z: number) => number;
  /** Cuánto baja el horizonte pintado sin tocar la cámara: tierra adentro, los montes propios tapan su mar. */
  horizonte?: number;
  /** Centro (x, z) del recuadro de sombras de un trazado propio; (4, 12) si se omite. */
  foco?: [number, number];
  /** Cumbre de alta montaña: luz fría, cielo limpio y, de noche, estrellas. */
  cumbre?: boolean;
}
export interface Suelo {
  r: [number, number, number, number];
  /** Altura del suelo; 0 si se omite. Con `y2`, la del borde norte u oeste de una rampa. */
  y?: number;
  /** Altura en el borde opuesto: el suelo sube o baja de uno a otro a lo largo de `eje`. */
  y2?: number;
  /** Eje de la rampa: 'z' (de norte a sur) si se omite. */
  eje?: 'x' | 'z';
  /** Pendiente con la que baja hacia el mar a partir del borde de la avenida (z = 3,7). */
  baja?: number;
}
/** Pueblos vecinos a los que se sale por mar o por carretera. */
export interface Salidas {
  mar?: Pueblo | 'ferry';
  tierra?: Pueblo;
}
export interface CasaPuerto {
  nombre: string;
  x: number;
  z: number;
  ancho: number;
  alto: number;
  fondo: number;
  color: string;
  interior?: 'marinero' | 'alfareria' | 'taberna';
  objeto?: string;
  /** Quien recibe dentro: el personaje con el que se habla al entrar y cómo se le nombra. */
  anfitrion?: { npc: string; nombre: string };
  /** Punto de misión que cuenta como alcanzado al entrar (`llegar`). */
  llegar?: string;
}
function casa(
  nombre: string,
  x: number,
  z: number,
  ancho: number,
  alto: number,
  fondo: number,
  color: string,
): CasaPuerto {
  return { nombre, x, z, ancho, alto, fondo, color };
}
/** Lugar del pueblo al que se puede pasear y que se describe al llegar. */
export interface Rincon {
  nombre: string;
  /** Muestra un cartel interactivo en la maqueta. */
  cartel?: boolean;
  x: number;
  z: number;
  texto: string;
  tramo?: 'encargo' | 'espigon';
  /** Giro de la cámara al llegar, para encuadrar lo que se describe; si se omite, no gira. */
  vista?: number;
  /** Punto de misión que se alcanza al llegar aquí: se avisa con el evento `llegar`. */
  llegar?: string;
  /** Personaje de misión que espera en el rincón: al llegar se habla con él (evento `npc-hablar`). */
  npc?: string;
  /** Punto de misión: tras leer el texto, cuenta como haber llegado a él (evento `llegar`). */
  poi?: string;
}
export interface Personaje {
  /** Id de NPC con el que habla el orquestador (`npc-hablar`). */
  npc: string;
  nombre: string;
  x: number;
  z: number;
  /** Título del encargo en el diario de viaje. */
  encargo: string;
  /** Pista mientras no se ha hablado con él. */
  buscar: string;
  /** Misión que lleva: su paso actual da el objetivo del diario. */
  mision: string;
}
export interface DatosPueblo {
  nombre: string;
  isla: IslaId;
  /** Personaje del lugar con el que se habla de una misión: su figura, su nombre y lo que se pide. */
  personaje?: Personaje;
  /** Municipio al que pertenece: se muestra junto a la isla, que el juego es también para aprender. */
  municipio: string;
  /** Punto del mapa de la isla por el que se entra y se sale. */
  poi: string;
  plano: Plano;
  salidas: Salidas;
  casas: CasaPuerto[];
  rincones: Rincon[];
  /** Dónde aparece el viajero; junto al embarcadero si se omite. */
  inicio?: { x: number; z: number };
  /** Punto del muelle donde se coge y se deja el barco de `salidas.mar`. */
  embarcadero?: { x: number; z: number };
  /** Punto por el que se sale por carretera hacia `salidas.tierra`, y se llega desde allí. */
  carretera?: { x: number; z: number };
  /**
   * Rincón que solo aparece mientras la misión del pastor pasa por el lugar: al cerrar su texto
   * se sigue el rastro hasta el mapa de tiles donde andan las cabras.
   */
  rastro?: Rincon;
  /**
   * Misión del rastro y mapa de tiles al que lleva; la del pastor y las dunas si se omite.
   * Con `pasos`, el rastro sale solo en esos pasos; sin ellos, mientras la misión no esté completada.
   */
  rastroDe?: { mision: string; mapa: string; pasos?: string[] };
}
export const PUEBLOS: Record<Pueblo, DatosPueblo> = {
  mogan: {
    nombre: 'Puerto de Mogán',
    isla: 'gran-canaria',
    municipio: 'Mogán',
    personaje: {
      npc: 'pescador-mogan',
      nombre: 'El pescador',
      x: 4.5,
      z: 1,
      encargo: 'La pesca del día',
      buscar: 'El pescador espera junto al puente.',
      mision: 'pesca-de-mogan',
    },
    poi: 'pueblo',
    plano: {
      orillas: [-8.3, 8.3, 24.9],
      canales: [0, 16.6],
      playa: true,
      espigon: 24.9,
      arcos: [-7.6, 6.35, 22.4, 26.8],
      palmeras: [
        [-9.3, 0, 3.6],
        [9.2, 0, 4.4],
        [-2.5, -4.7, 4.1],
        [5, -5.5, 4.8],
        [-9, -8.5, 4],
        [19.6, 0.2, 4.2],
        [30.4, 0, 3.8],
        [27.3, -8.9, 4.4],
        [-17.6, -2.4, 4.6],
        [-25.2, -3.4, 4],
        [-29, -0.8, 4.4],
        [-23.4, -6.4, 3.8],
      ],
    },
    salidas: { mar: 'agaete', tierra: 'agaete' },
    casas: [
      { ...casa('Casa del pescador', -8, -2.25, 3.3, 2.6, 3.1, '#16697a'), interior: 'marinero', objeto: 'cuaderno-de-mareas' },
      casa('Casa de las buganvillas', -4.4, -2.6, 3.1, 3.5, 3.1, '#b96943'),
      { ...casa('Taller de redes', 3.6, -2.7, 2.9, 2.4, 3.1, '#16697a'), llegar: 'taller-redes-mogan', interior: 'marinero', objeto: 'lanzadera-de-redes' },
      { ...casa('Lonja del muelle', 7.3, -2.6, 3.4, 3.3, 3, '#bc7642'), llegar: 'lonja-mogan', interior: 'marinero' },
      casa('Casa de la plaza', -10, -7.7, 3.4, 2.7, 2.6, '#678e85'),
      { ...casa('Casa del alfarero', -5.4, -7.9, 3, 3.4, 2.6, '#a86e4c'), interior: 'alfareria', objeto: 'cuenco-de-barro' },
      casa('Casa del reloj', -1.6, -7.7, 3, 3.6, 2.8, '#b89553'),
      casa('Casa del mirador', 4, -7.8, 3.2, 2.8, 2.4, '#658b82'),
      casa('Casa del patio', 9, -7.4, 3.8, 3, 3, '#16697a'),
      casa('Casa de la huerta', 12, -2.7, 2.7, 2, 2.6, '#79885c'),
      // Barrio del espigón, al otro lado del segundo canal.
      { ...casa('Bodega del puerto', 20.6, -2.6, 3.2, 3.4, 3.1, '#b96943'), interior: 'taberna' },
      casa('Casa del farero', 24.7, -2.5, 3.2, 2.5, 3, '#16697a'),
      casa('Posada de las barcas', 28.9, -2.6, 3.4, 3.5, 3.1, '#bc7642'),
      casa('Panadería del barranco', 20.2, -7.7, 3.2, 2.8, 2.6, '#678e85'),
      casa('Casa de los arcos', 24.6, -7.8, 3.3, 3.5, 2.7, '#a86e4c'),
      casa('Casa de la parra', 29, -7.6, 3.4, 2.7, 2.8, '#b89553'),
      // Sobre la arena.
      casa('Chiringuito de la playa', -20.5, -4.2, 3.4, 2.3, 2.6, '#c9824a'),
    ],
    rincones: [
      { nombre: 'Playa de Mogán', x: -23, z: 1.6, texto: 'La arena dorada baja mansa hasta el agua, al abrigo del espigón.' },
      { nombre: 'Faro del espigón', x: 24.9, z: 12.2, texto: 'Desde la punta del espigón se ve todo el puerto, con sus arcos de buganvilla.' },
      { nombre: TRAMO.lonja, x: 7.3, z: 2.05, texto: TRAMO.destinos.mogan, tramo: 'encargo' },
      { nombre: TRAMO.espigon, x: 24.9, z: 10.6, texto: TRAMO.espigon, tramo: 'espigon' },
    ],
  },
  // Gran Canaria, costa noroeste. Trazado sobre la ortofoto PNOA y girado para que el mar abierto quede
  // delante: de izquierda a derecha (de norte a sur) las Salinas, el pueblo con su playa y la ermita, la
  // dársena tras el dique, el ferry de Tenerife, el muelle viejo, la playa de las Nieves y el Dedo de Dios.
  agaete: {
    nombre: 'Puerto de las Nieves',
    isla: 'gran-canaria',
    municipio: 'Agaete',
    poi: 'gc-agaete',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'agaete',
      estilo: 'blanca',
      palmeras: [
        [-10.7, -1.5, 4.2],
        [-10.7, 3.5, 3.8],
        [-10.7, 8.8, 4.4],
        [-10.6, -7.8, 4.6],
        [-2.6, -9, 4],
        [-27.5, 12.2, 4],
        [-21.8, 9.2, 4.6],
        [-14.6, 12.2, 3.8],
        [-46, -7.2, 4.4],
        [-42.5, -6.8, 3.8],
        [-38.8, -7.4, 4.8],
        [-48.2, -12, 4],
        [-34.5, -6.9, 4.6],
      ],
      suelos: [
        { r: [-30, 13, 10, 17.5] }, // dique, con la avenida del puerto
        { r: [9.6, 13.5, 26, 17.5] }, // muelle del ferry
        { r: [26, 12.8, 29.5, 17.5] }, // morro del dique
        { r: [8, 4.5, 9.6, 13.5] }, // contradique de la dársena
        { r: [-30, 6, -11, 13] }, // explanada
        { r: [-11, -4, -7, 13] }, // paseo de la playa
        { r: [-11, -4, -3, 1.5] }, // plaza de la ermita
        { r: [-3, 0, 6.5, 1.5] }, // muelle viejo
        { r: [6.5, -0.3, 9, 1.8] }, // su punta
        { r: [-30, -2, -11, 0.5] }, // calle de atrás
        { r: [-22, -2, -19.5, 6] }, // travesía
        { r: [-12.5, -13, -11, -2] }, // carretera de Agaete
        { r: [-45.5, -5.5, -30, 6.5] }, // las Salinas
        { r: [-3.8, -7.5, -2, -4] }, // bajada a la playa de las Nieves
        { r: [-7, 0, -3, 9.5], y: 0, y2: -0.7, eje: 'x' }, // playa del puerto
        { r: [-3, -7, 19.5, -3.5], y: 0.05, y2: -0.7 }, // playa de las Nieves
      ],
      vallas: [
        [-45.5, 1.5, -41, 5.5], // piscinas de las Salinas
        [-45.5, -4.5, -41, 0.5],
        [-40, -4.5, -36.5, -0.5],
      ],
    },
    salidas: { mar: 'ferry', tierra: 'mogan' },
    casas: [
      casa('Estación marítima', -3.75, 11.25, 6, 2.9, 3.5, '#1d5aa8'),
      casa('Casa de los callaos', -27.5, 4.2, 4.2, 3.4, 3.4, '#1f4f9a'),
      casa('Pescadería de las Nieves', -23.7, 4.2, 3, 3.4, 3.4, '#2a5fa8'),
      casa('Casa del patrón', -17, 4.2, 4, 5.1, 3.4, '#1b4a8c'),
      casa('Heladería del paseo', -13.2, 4.2, 3.2, 3.4, 3.4, '#2f6db3'),
      casa('Casa de la Rama', -27.5, -3.9, 4.2, 5.1, 3.4, '#2a5fa8'),
      { ...casa('Taller de redes', -23.7, -3.9, 3, 3.4, 3.4, '#1f4f9a'), interior: 'marinero' },
      { ...casa('Cofradía de pescadores', -16.6, -3.9, 4, 3.4, 3.4, '#1b4a8c'), interior: 'marinero' },
    ],
    inicio: { x: -5.5, z: -1.5 },
    embarcadero: { x: 9.1, z: 11.3 },
    carretera: { x: -11.75, z: -12 },
    rincones: [
      {
        nombre: 'Dedo de Dios',
        x: 18.5,
        z: -5.4,
        texto:
          'El roque de basalto tuvo durante siglos un dedo que apuntaba al cielo. La tormenta tropical Delta lo partió en 2005: hoy queda el muñón.',
      },
      {
        nombre: 'Las Salinas',
        x: -37.5,
        z: 2.5,
        texto: 'Tres piscinas de agua de mar excavadas en la lava y unidas por túneles volcánicos. Los pilares de roca frenan las olas del norte.',
      },
      {
        nombre: 'Ermita de las Nieves',
        x: -7,
        z: -3.3,
        texto: 'Ermita blanca de dos torres y cúpula roja. En agosto, por la Virgen de las Nieves, se golpea el mar con ramas para pedir lluvia.',
      },
      {
        nombre: 'Muelle viejo',
        x: 7.8,
        z: 0.75,
        texto: 'El muelle de piedra del puerto antiguo. Desde su punta se ve el Dedo de Dios y, los días claros, el Teide al otro lado del mar.',
      },
      { nombre: TRAMO.muelle, x: 6.4, z: 0.75, texto: TRAMO.destinos.agaete, tramo: 'encargo' },
      {
        nombre: 'Playa de las Nieves',
        x: 6,
        z: -5.3,
        texto: 'Callaos negros, redondos y lisos de tanto rodar con las olas. Suenan bajo los pies cuando el mar se retira.',
      },
      {
        nombre: 'Dársena',
        x: 3.75,
        z: 13.6,
        texto: 'Barquillos de pesca y veleros amarrados al pantalán, al abrigo del dique.',
      },
      {
        nombre: 'Punta del dique',
        x: 28,
        z: 15,
        texto: 'Los riscos de Tamadaba caen a pico sobre el mar, cientos de metros de roca. Por aquí entra el ferry que cruza a Santa Cruz de Tenerife.',
      },
    ],
  },
  // El Hierro. Trazado sobre la ortofoto PNOA: avenida al norte, playa negra y pantalán en el
  // fondo de la bahía, muelle viejo al oeste, varadero al este y el dique rompeolas cerrando el sur.
  'la-restinga': {
    nombre: 'La Restinga',
    isla: 'el-hierro',
    municipio: 'El Pinar de El Hierro',
    poi: 'la-restinga',
    plano: {
      orillas: [],
      canales: [],
      lava: true,
      sitio: 'restinga',
      estilo: 'blanca',
      palmeras: [
        [-24, 1.9, 3.8],
        [-12.6, 2, 4.2],
        [-1.4, 2.1, 3.6],
        [10.8, 1.4, 4],
      ],
      suelos: [
        { r: [-29.5, -3.1, 13, 3.4] }, // avenida marítima
        { r: [3, 3.4, 12.7, 8.6], baja: 0.141 }, // playa de arena negra
        { r: [0.1, 3.4, 2.3, 9.2], baja: 0.141 }, // rampa
        { r: [0.6, 9.2, 1.8, 19.8], y: -0.6 }, // pantalán flotante
        { r: [-3.5, 12.5, 0.6, 13.5], y: -0.6 }, // su brazo
        { r: [-19, 3.4, -17, 17.6] }, // muelle viejo
        { r: [13, -3.1, 36.5, 26.3] }, // explanada del puerto
        { r: [-26.5, 26.3, 36.5, 28.7] }, // dique rompeolas, hasta las casetas del muro
      ],
      vallas: [
        [19.5, 3, 34.5, 14.5], // varadero
        [23.8, 16.3, 34.2, 21.7], // nave de la cofradía
      ],
    },
    salidas: {},
    casas: [
      casa('Bar de la avenida', -27, -4.8, 4.2, 3.6, 3.2, '#2f6f9f'),
      casa('Apartamentos del faro', -22, -4.9, 4.6, 5.3, 3.4, '#3c8d7a'),
      casa('Centro de buceo', -16.6, -4.8, 4.2, 3.7, 3.2, '#1f6f8b'),
      casa('Casa del patrón', -11.8, -4.7, 3.6, 2.6, 3, '#b8863b'),
      casa('Tasca del mar de las Calmas', -6.9, -4.9, 4.6, 5.2, 3.4, '#2f6f9f'),
      casa('Pescadería', -1.9, -4.8, 3.8, 3.6, 3.2, '#3c8d7a'),
      casa('Apartamentos de la playa', 3.4, -4.9, 4.8, 5.3, 3.4, '#1f6f8b'),
      casa('Casa de las lapas', 8.6, -4.7, 3.8, 2.7, 3, '#b8863b'),
      casa('Cofradía de pescadores', 19.5, 22.6, 4.2, 2.8, 3.2, '#2f6f9f'),
    ],
    rincones: [
      { nombre: 'Playa de La Restinga', x: 8, z: 6, texto: 'Arena negra de volcán, al abrigo del dique. El agua aquí casi no se mueve.' },
      { nombre: 'Pantalán', x: 1.2, z: 18.6, texto: 'Las barcas de pesca y las zodiacs de los buceadores se mecen amarradas a los dos lados.' },
      { nombre: 'Muelle viejo', x: -18, z: 16.6, texto: 'El primer abrigo que tuvo el pueblo, antes de que levantaran el dique.' },
      { nombre: 'Varadero', x: 17.6, z: 9, texto: 'Aquí sacan los barcos a tierra para carenarlos. El pórtico azul los levanta del agua.' },
      { nombre: 'Dique rompeolas', x: -21, z: 28, texto: 'Al otro lado del muro rompe el mar abierto. Frente a esta punta nació en 2011 el volcán Tagoro.' },
    ],
  },
  // El Hierro, punta oeste. El faro sobre el malpaís, la pista que baja al embarcadero por el
  // que llegó su piedra y la senda al monumento del antiguo meridiano cero.
  orchilla: {
    nombre: 'Faro de Orchilla',
    isla: 'el-hierro',
    municipio: 'El Pinar de El Hierro',
    poi: 'orchilla',
    plano: {
      orillas: [],
      canales: [],
      lava: true,
      sitio: 'orchilla',
      palmeras: [],
      costa: 12,
      sinFaroles: true,
      suelos: [
        { r: [-9, -13, 9, -5], y: 3.2 }, // explanada del faro
        { r: [6, -5, 9, 1], y: 3.2, y2: 2 }, // la pista baja hacia el sur
        { r: [-8, 1, 9, 4], y: 1, y2: 2, eje: 'x' }, // revuelve al oeste
        { r: [-11, 1, -8, 9], y: 1, y2: 0.3 }, // y vuelve a bajar
        { r: [-11, 9, 2, 12], y: 0.3 }, // tramo de costa
        { r: [-2, 12, 2, 17], y: 0.3 }, // embarcadero
        { r: [-20, -10, -9, -7.5], y: 2.2, y2: 3.2, eje: 'x' }, // senda al monumento
        { r: [-24, -11.5, -20, -6], y: 2.2 }, // plazoleta del meridiano
      ],
      vallas: [
        [-6.3, -10.9, -2.7, -7.3], // torre del faro
        [-2, -12.7, 7.3, -6.4], // casa del farero
        [-22.9, -9.6, -21.1, -7.8], // monolito
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: 8, z: -5.6 },
    rincones: [
      { nombre: 'Faro de Orchilla', x: -7.4, z: -6, texto: 'Piedra gris de cantería sobre la lava. Desde 1933 es la última luz de España hacia poniente.' },
      { nombre: 'Monumento al Meridiano Cero', x: -20.6, z: -8.7, texto: 'Por aquí pasó durante siglos el meridiano cero de los mapas, antes de que se lo llevaran a Greenwich.' },
      { nombre: 'Embarcadero de Orchilla', x: 0, z: 16, texto: 'Por este muellito desembarcaron la piedra y la linterna del faro. Hoy el agua quieta invita a bañarse.' },
    ],
  },
  // El Hierro, la capital: un pueblo de interior a unos 600 m, en una ladera que mira al nordeste,
  // hacia el mar lejano. Trazado sobre la ortofoto PNOA y OpenStreetMap, comprimido: la calle
  // principal sube de norte a sur, la iglesia y su plaza se asoman al barranco por el este y la
  // calle de las Quinteras trepa hacia el oeste.
  valverde: {
    nombre: 'Valverde',
    isla: 'el-hierro',
    municipio: 'Valverde',
    poi: 'valverde',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'valverde',
      sinMar: true,
      sinFaroles: true,
      cuesta: { desnivel: 22 },
      bruma: [30, 120],
      palmeras: [
        [-9.3, 9.3, 4.4],
        [0.3, 9.3, 3.9],
      ],
      suelos: [
        { r: [-6, -9, 2, 3] }, // atrio de la iglesia
        { r: [-10, 3, 1, 10] }, // plaza del Ayuntamiento
        { r: [2, 0.6, 17, 3] }, // paseo del mirador, al pie de la iglesia
        { r: [-12.5, -4, -6, -1] }, // calle de la iglesia
        { r: [-16, -4, -12.5, -1] }, // cruce frente al Cabildo
        { r: [-16, -24, -12.5, -4], y: -3.2, y2: 0 }, // calle principal, que baja al norte hacia El Cabo
        { r: [-16, -1, -12.5, 14], y: 0, y2: 2.4 }, // calle principal, que sube al sur
        { r: [-12.5, 6, -10, 8], y: 1.28, y2: 0, eje: 'x' }, // escalinata de la plaza
        { r: [-16, 14, -12.5, 17.5], y: 2.4 }, // cruce alto
        { r: [-28, 14, -16, 17.5], y: 4.4, y2: 2.4, eje: 'x' }, // calle de las Quinteras
        { r: [-36, 12, -28, 17.5], y: 4.4 }, // plazoleta de las Quinteras
        { r: [-12.5, -20, -0.5, -17.5], y: -2.36 }, // calle baja
        { r: [-3, -17.5, -0.5, -9], y: -2.36, y2: 0 }, // callejón que sube a la plaza
        { r: [-16, 17.5, -12.5, 26], y: 2.4, y2: 3.6 }, // subida al instituto
        { r: [-12.5, 23, -5, 26], y: 3.4 }, // entrada del instituto
      ],
      vallas: [
        [-5.1, -8, -3.9, -6.8], // laureles del atrio
        [0, -8, 1.2, -6.8],
        [-9, 3.4, -7.8, 4.6], // laureles de la plaza
        [-1.2, 3.4, 0, 4.6],
        [-9.7, 8.9, -8.9, 9.7], // palmeras
        [-0.1, 8.9, 0.7, 9.7],
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: -3.5, z: -1.5 },
    rincones: [
      { nombre: 'Iglesia de la Concepción', x: -1.2, z: -3, texto: 'Cal en los muros y cantería en el arco y las esquinas. Desde la galería de la torre se vigilaba el mar por si asomaban velas piratas.' },
      { nombre: 'Plaza y Ayuntamiento', x: -4.5, z: 8.4, texto: 'La casa consistorial y su balcón de madera. Se levantó en piedra tras el incendio de 1899, que se llevó el archivo de la villa.' },
      { nombre: 'Cabildo de El Hierro', x: -14.2, z: -7.6, texto: 'Aquí se gobierna la isla. Valverde es la única capital canaria que vive de espaldas al mar, a salvo de los piratas.' },
      { nombre: 'Casa de las Quinteras', x: -32, z: 13.6, texto: 'Una casa de familia convertida en centro etnográfico: el telar, la fragua, la loza y los aperos del campo herreño.' },
      { nombre: 'IES Garoé', cartel: true, x: -8.8, z: 24.6, texto: 'El instituto de Valverde lleva el nombre del árbol sagrado de los bimbaches.' },
      { nombre: 'Bar El Chavelazo', cartel: true, x: -14.2, z: -13, texto: 'Un bar de la villa con música y pista de baile.' },
      { nombre: 'Mirador del barranco', x: 16, z: 1.8, texto: 'Bajo la plaza se abre el barranco. Cuando levanta la bruma se ve el mar del nordeste y, en los días claros, La Gomera.' },
    ],
  },
  // El Hierro, costa de Valverde. Tres vasos de agua de mar sobre la lava, el solárium con sus
  // jardineras redondas, el mirador y la carretera en serpentina que baja del pueblo.
  // El trazado está en `src/puerto/sitios/caleta-plano.ts`.
  'la-caleta': {
    nombre: 'Piscinas de La Caleta',
    isla: 'el-hierro',
    municipio: 'Valverde',
    poi: 'la-caleta',
    plano: {
      orillas: [],
      canales: [],
      lava: true,
      sitio: 'caleta',
      estilo: 'blanca',
      costa: 22,
      sinFaroles: true,
      palmeras: [
        [18, 1.6, 6.9],
        [24.2, -3.6, 7.3],
        [29, 4.7, 6.9],
        [21.4, -12.8, 8.6],
        [38.4, -4, 7.8],
      ],
      suelos: SUELOS_CALETA,
      vallas: VALLAS_CALETA,
    },
    salidas: {},
    casas: [],
    inicio: { x: 6.2, z: 10.5 },
    rincones: [
      { nombre: 'Piscinas de La Caleta', x: 5.6, z: 15.6, texto: 'Tres vasos de agua de mar sobre la lava. Con la pleamar las olas saltan el muro y se forma una cascada.' },
      { nombre: 'Mirador de las piscinas', x: 11.6, z: 4, texto: 'Desde la azotea de la caseta redonda se ven los tres vasos sobre la lava, la carretera de curvas y la rompiente del este.' },
      { nombre: 'Solárium de las jardineras', x: -11.7, z: 9.4, texto: 'Cuatro jardineras redondas, tres de picón negro y una de tierra, entre parterres de tabaibas y verodes.' },
      { nombre: 'Escalera al mar', x: -6.6, z: 22.2, texto: 'Unos peldaños bajan desde la plataforma directos al océano. Solo para los días de mar en calma.' },
      { nombre: 'Camino de la costa', x: 38, z: 5.2, texto: 'En las rocas de esta costa los bimbaches grabaron letreros líbico-bereberes; muchos acabaron hechos grava para la carretera en 1920.' },
      { nombre: 'Cancha de La Caleta', x: 12.2, z: -6.5, texto: 'La cancha del barrio, junto al cruce donde aparcan los que bajan a bañarse.' },
    ],
  },
  // Gran Canaria, Vegueta. La plaza de Santa Ana girada 30° para que su eje corra de oeste a
  // este: la catedral al este, las Casas Consistoriales al oeste, la Casa Regental y el Palacio
  // Episcopal al norte, la calle del Castillo al sur. Detrás de la catedral, el Pilar Nuevo y la
  // Casa de Colón; al oeste, la plazoleta del Espíritu Santo. Trazado en `sitios/vegueta.ts`.
  'las-palmas': {
    nombre: 'Las Palmas de Gran Canaria',
    isla: 'gran-canaria',
    municipio: 'Las Palmas de Gran Canaria',
    poi: 'las-palmas',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'vegueta',
      sinMar: true,
      palmeras: [
        // Las dos hileras de la plaza, a lo largo de sus lados mayores.
        ...[-11.2, -7.6, -4, -0.4, 3.2, 6.8, 10.4].flatMap((x, i): [number, number, number][] => [
          [x, 1.9, 6.6 + (i % 3) * 0.5],
          [x + 0.3, 10.3, 7.3 - (i % 2) * 0.6],
        ]),
        [4.4, -6.4, 4.4], // patio del Palacio Episcopal
        [26.4, 13.6, 4.8], // patio de los Naranjos
      ],
      suelos: [
        { r: [13.2, 4.9, 14.3, 7.3], y: 0.15, y2: 0, eje: 'x' }, // gradas entre los perros
        { r: [-13, 1, 13.2, 11.2], y: 0.15 }, // plaza de Santa Ana
        { r: [-27, -1.6, 13.2, 1] }, // calle Doramas, al pie del Palacio Episcopal
        { r: [13.2, -3, 17.4, 17.6] }, // calle Obispo Codina, ante la catedral
        { r: [-28, 11.2, 13.2, 14.2] }, // calle del Castillo
        { r: [-17, 1, -13, 11.2] }, // explanada de las Casas Consistoriales
        { r: [-18.6, 1.6, -17, 10.6] }, // su soportal
        { r: [-37, 7, -28, 19] }, // plazoleta del Espíritu Santo
        { r: [17.4, 15, 38, 17.6] }, // calle del Espíritu Santo
        { r: [34.6, 9, 38, 15] }, // callejón hacia el Pilar Nuevo
        { r: [33.6, 1.5, 45, 9] }, // plaza del Pilar Nuevo
      ],
      vallas: [
        [12.7, 1, 13.4, 4.9], // pedestales de los perros, al norte de las gradas
        [12.7, 7.3, 13.4, 11.2], // y al sur
        [39.7, 4.7, 41.3, 6.3], // pilar de la plaza
        [-33.7, 11.8, -31.3, 14.2], // templete del Espíritu Santo
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: 4, z: 8 },
    rincones: [
      { nombre: 'Plaza de Santa Ana', x: 0, z: 6.1, texto: 'La plaza mayor de Vegueta, el barrio donde nació la ciudad: la Iglesia y el Cabildo frente a frente, entre dos hileras de palmeras.', vista: -0.3 },
      { nombre: 'Los perros de Santa Ana', x: 12.2, z: 6.1, texto: 'Ocho perros de hierro fundido miran a la catedral. Recuerdan a los canes que, según Plinio, dieron nombre a las islas.', vista: -0.75 },
      { nombre: 'Catedral de Santa Ana', x: 16.2, z: 6.1, texto: 'Se empezó hacia 1500 y tardó casi cuatro siglos en terminarse. Por dentro es gótica, con columnas que se abren como palmeras.', vista: -0.9 },
      { nombre: 'Palacio Episcopal', x: 6, z: -0.5, texto: 'La casa del obispo. Cuando la armada holandesa quemó la ciudad en 1599, de ella solo quedó en pie esta portada de piedra, de aire mudéjar.', vista: -0.2 },
      { nombre: 'Casa Regental', x: -7.25, z: -0.5, texto: 'Casa del regente de la Real Audiencia. Su portada renacentista es de las más bellas de Canarias; hoy alberga el Tribunal Superior de Justicia.', vista: -0.2 },
      { nombre: 'Casas Consistoriales', x: -15.2, z: 6.1, texto: 'El antiguo ayuntamiento, frente a la catedral. Se rehízo tras el incendio de 1842, con un soportal de nueve arcos.', vista: 1.45 },
      { nombre: 'Calle del Castillo', x: -27.6, z: 12.7, texto: 'Empedrado, fachadas de colores y balcones de madera de tea. En una casa de esta calle vivió y murió el ilustrado Viera y Clavijo.', vista: -0.5 },
      { nombre: 'Plaza del Espíritu Santo', x: -30.4, z: 15.4, texto: 'Una plazoleta recogida, con su fuente bajo un templete neoclásico y la pequeña ermita del Espíritu Santo.', vista: -0.36 },
      { nombre: 'Casa de Colón', x: 40, z: 2.6, texto: 'La antigua casa de los gobernadores. Según la tradición, Colón se alojó aquí en 1492; hoy es un museo sobre Canarias y América.', vista: -0.2 },
    ],
  },
  // Lanzarote, la punta sur, frente a Fuerteventura. Trazado sobre la ortofoto PNOA y comprimido de
  // oeste a este: el puerto del ferry de Corralejo, la playa del Pueblo con el casco viejo y la iglesia
  // del Carmen, el paseo sobre la lava, Playa Dorada entre escolleras, la Marina Rubicón y, en la punta
  // del Águila, el Castillo de las Coloradas. Trazado en `sitios/playa-blanca.ts`.
  'playa-blanca': {
    nombre: 'Playa Blanca',
    isla: 'lanzarote',
    municipio: 'Yaiza',
    poi: 'lz-playa-blanca',
    plano: {
      orillas: [],
      canales: [],
      lava: true,
      sitio: 'playa-blanca',
      estilo: 'blanca',
      bruma: [60, 190],
      palmeras: [
        [-21.2, 0.4, 4.4],
        [-7.9, 0.4, 3.9],
        [-6.9, -7.7, 4.8],
        [0.9, -7.7, 4.2],
        [-17.6, 0.5, 4],
        [8.6, 0.4, 4.6],
        [14.5, -3.4, 3.8],
        [20.4, 0.4, 4.2],
        [28.7, 3.1, 4.4],
        [-37.3, -2.2, 4],
      ],
      suelos: [
        { r: [-17, 1, -8.5, 6.5], y: 0, y2: -0.85 }, // playa del Pueblo
        { r: [9, 2.5, 19.5, 7], y: 0, y2: -0.75 }, // Playa Dorada
        { r: [42.5, 9, 45.5, 13], y: 0, y2: 1.5, eje: 'x' }, // subida a la punta del Águila
        { r: [-46, -1.5, -38, 20] }, // explanada del puerto
        { r: [-46, 20, -19, 23.5] }, // muelle del ferry
        { r: [-38, 11, -27, 12.5] }, // muelle de la dársena pesquera
        { r: [-28.5, 6, -27, 11] }, // su codo
        { r: [-38, -1.5, -20, 1.5] }, // paseo del puerto
        { r: [-22, -2.5, -2, 1] }, // avenida de la playa
        { r: [-7.5, -8.3, 1.5, -2.5] }, // plaza del Carmen
        { r: [-2, -1, 8.5, 2.5] }, // paseo de la punta
        { r: [8, 0, 23, 2.5] }, // paseo de Playa Dorada
        { r: [22, 2.5, 42.5, 5] }, // muelle norte de la marina
        { r: [22.5, 5, 29, 13] }, // muelle de poniente
        { r: [40, 5, 42.5, 20.5] }, // muelle de levante
        { r: [22, 17, 42.5, 20.5] }, // dique de la marina
        { r: [45.5, 7, 52, 18.5], y: 1.5 }, // explanada del castillo
      ],
      vallas: [
        [-7.3, -8.1, -6.5, -7.3], // alcorques de las palmeras de la plaza
        [0.5, -8.1, 1.3, -7.3],
        [-18, 0.1, -17.2, 0.9], // y de la avenida
        [-8.3, 0, -7.5, 0.8],
        [-21.6, 0, -20.8, 0.8],
        [8.2, 0, 9, 0.8],
        [20, 0, 20.8, 0.8],
        [-5.35, -8.3, -3.65, -6.9], // murete del atrio de la iglesia
        [-2.35, -8.3, -0.65, -6.9],
        [-7, -4.8, -6.2, -4], // laureles de la plaza
        [0.2, -4.8, 1, -4],
        [-39.7, 7.7, -38.7, 9.9], // taquillas del puerto
        [28.3, 2.7, 29.1, 3.5], // palmera de la marina
        [47.2, 10.7, 51.4, 14.9], // Castillo de las Coloradas
        [45.9, 12.2, 47.2, 13.4], // su escalera
      ],
    },
    salidas: { mar: 'ferry' },
    casas: [
      casa('Estación marítima', -42.5, 4.6, 6, 2.9, 3.4, '#2a5f9e'),
      casa('Casa de los marinos', -31, -3.4, 3.4, 3.4, 3.2, '#2f6e3b'),
      casa('Bar del muelle', -27, -3.4, 3.6, 2.7, 3.2, '#2a5f9e'),
      casa('Casa del patrón', -20, -4.35, 3.6, 3.4, 3.4, '#2f6e3b'),
      casa('Heladería de la playa', -16.2, -4.35, 3.4, 2.7, 3.4, '#2a5f9e'),
      casa('Pescadería del pueblo', -12.5, -4.35, 3.4, 3.4, 3.4, '#2f6e3b'),
      casa('Casa de las celosías', -9, -4.35, 3.2, 5.1, 3.4, '#6b4a32'),
      casa('Restaurante del paseo', 4, -3, 3.8, 2.7, 3.2, '#2f6e3b'),
      casa('Apartamentos Playa Dorada', 12, -1.7, 4.6, 3.4, 3.2, '#2a5f9e'),
      casa('Chiringuito de la playa', 17.5, -1.4, 3.6, 2.4, 2.6, '#2f6e3b'),
      casa('Capitanía de la marina', 25.2, 8.4, 4.2, 3.4, 3.2, '#2f6e3b'),
      casa('Tienda náutica', 31, 0.8, 3.6, 2.7, 3.2, '#2a5f9e'),
      casa('Café de la marina', 35.5, 0.8, 3.8, 3.4, 3.2, '#2f6e3b'),
      casa('Velería', 39.6, 0.8, 3.2, 2.7, 3.2, '#6b4a32'),
    ],
    inicio: { x: -30, z: 0 },
    embarcadero: { x: -38.8, z: 17.6 },
    rincones: [
      {
        nombre: 'Muelle del ferry',
        x: -20.2,
        z: 21.75,
        texto: 'De aquí salen los ferris a Corralejo, en Fuerteventura: unos trece kilómetros de mar por La Bocaina. Enfrente asoma el islote de Lobos.',
        vista: -2.2,
      },
      {
        nombre: 'Playa del Pueblo',
        x: -12.75,
        z: 2.6,
        texto: 'La pequeña playa del antiguo pueblo de pescadores. A su alrededor creció Playa Blanca, hoy el segundo núcleo más poblado de Lanzarote.',
      },
      {
        nombre: 'Iglesia del Carmen',
        x: -3,
        z: -6.4,
        texto: 'Iglesia blanca con espadaña de dos campanas. En julio la Virgen del Carmen, patrona del pueblo, sale en procesión por el mar.',
        vista: 0,
      },
      {
        nombre: 'Paseo marítimo',
        x: 3,
        z: 1.6,
        texto: 'Unos siete kilómetros de paseo bordean la costa de lava negra, entre casas blancas de carpintería verde, terrazas y palmeras.',
      },
      {
        nombre: 'Playa Dorada',
        x: 14.5,
        z: 4,
        texto: 'Arena dorada al abrigo de dos escolleras que amansan el agua. Los días claros se ven enfrente Lobos y las dunas blancas de Corralejo.',
      },
      {
        nombre: 'Marina Rubicón',
        x: 33,
        z: 4.2,
        texto: 'Toma el nombre del Rubicón, donde Jean de Béthencourt levantó en 1402 su primera fortaleza al empezar la conquista de Canarias.',
      },
      {
        nombre: 'Dique de la marina',
        x: 23.2,
        z: 18.75,
        texto: 'En la punta del dique hay un helipuerto. Por dentro, cientos de veleros; por fuera, el mar abierto de La Bocaina.',
      },
      {
        nombre: 'Castillo de las Coloradas',
        x: 46.2,
        z: 15.8,
        texto: 'También llamado Torre del Águila. Se levantó entre 1741 y 1744 contra los piratas berberiscos, que lo incendiaron en 1749.',
        vista: -0.6,
      },
      {
        nombre: 'Punta del Águila',
        x: 50.8,
        z: 17.6,
        texto: 'Las rocas rojizas, las «coloradas», caen al mar. Al otro lado de La Bocaina se ven Lobos y la costa norte de Fuerteventura.',
        vista: 2.1,
      },
    ],
  },
  // Gran Canaria, la playa de la ciudad: tres kilómetros de arena dorada en el istmo de Guanarteme,
  // de La Puntilla al Auditorio Alfredo Kraus, con La Barra en paralelo a la orilla y una muralla
  // de edificios detrás del paseo. Se camina de La Puntilla a la Peña de la Vieja; el arco de La
  // Cícer y el Auditorio quedan al fondo. Trazado en `src/puerto/sitios/canteras-plano.ts`.
  'las-canteras': {
    nombre: 'Playa de Las Canteras',
    isla: 'gran-canaria',
    municipio: 'Las Palmas de Gran Canaria',
    poi: 'las-canteras',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'canteras',
      costa: 7.5,
      sinFaroles: true,
      palmeras: PALMERAS_CANTERAS,
      suelos: SUELOS_CANTERAS,
      vallas: VALLAS_CANTERAS,
    },
    salidas: { tierra: 'isleta' },
    casas: [],
    inicio: { x: -8, z: 1.6 },
    carretera: { x: -54.2, z: -16.5 },
    rincones: [
      { nombre: 'La Puntilla', x: -50.8, z: 2.6, vista: -1.3, texto: 'El último refugio de los pescadores de la playa: barcas varadas en la arena, entre nasas de alambre.' },
      { nombre: TRAMO.puntilla, x: -49.35, z: 2.6, vista: -1.3, texto: TRAMO.destinos['las-canteras'], tramo: 'encargo' },
      { nombre: 'Paseo de Las Canteras', x: -12, z: -5.4, texto: 'El paseo recorre la playa entera, del Auditorio a La Puntilla, entre palmeras, terrazas y una muralla de hoteles.' },
      { nombre: 'La Barra', x: 2, z: 5.6, vista: 1.2, texto: 'Un arrecife de arenisca de unos dos kilómetros frena las olas y hace del agua una laguna mansa. De sus canteras le viene el nombre.' },
      { nombre: 'Playa Chica', x: 27.5, z: 2.2, vista: 1, texto: 'Una playa pequeña dentro de la grande, entre rocas y charcos. Es la zona de las familias y de los que bucean entre viejas y pejeverdes.' },
      { nombre: 'Peña de la Vieja', x: 39, z: 4.4, vista: -1.3, texto: 'La peña más famosa de Las Canteras. La playa mira a poniente: el sol se pone en el mar y, en los días claros, se ve el Teide.' },
      { nombre: 'Hacia La Cícer', x: 47, z: 3, vista: -1.7, texto: 'Al sur la playa se abre sin la barra y llegan los surfistas. Al fondo, el Auditorio Alfredo Kraus, pensado entre fortaleza y faro.' },
    ],
  },
  // Gran Canaria, la península al norte de Las Palmas. Trazado sobre la ortofoto PNOA y
  // OpenStreetMap con el norte arriba (−z): delante, la dársena con el muelle de los pesqueros;
  // el Castillo de La Luz en su jardín y la iglesia de La Luz al oeste; las calles Juan Rejón y
  // La Naval y una calle alta que trepan hacia los volcanes; al este, los tanques y las grúas del
  // puerto, y al noroeste, El Confital. Trazado en `sitios/isleta.ts`.
  isleta: {
    nombre: 'La Isleta',
    isla: 'gran-canaria',
    municipio: 'Las Palmas de Gran Canaria',
    poi: 'isleta',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'isleta',
      estilo: 'blanca',
      costa: 0,
      cuesta: { desnivel: 0, mirada: 0.3 },
      bruma: [55, 190],
      palmeras: [
        // Jardín del castillo.
        [-7.6, -3.2, 4.6],
        [-7.4, 1.8, 4],
        [-6.6, 5.7, 4.4],
        [7.4, 5.4, 4.2],
        // Mediana de la avenida del puerto.
        ...[-22, -16, -10, -4, 9, 15, 21].map((x, i): [number, number, number] => [x, 9.9, 4.4 + (i % 3) * 0.4]),
        // Plaza de la iglesia.
        [-25.6, 5.6, 4.2],
        [-10.6, 5.6, 4.6],
      ],
      suelos: [
        { r: [-27, 7, 26, 13] }, // avenida y muelle de la dársena
        { r: [1.5, 13, 4.5, 29.5] }, // muelle de los pesqueros
        { r: [-9, -8, 13, 7] }, // jardín del castillo
        { r: [-27, -1, -9, 7] }, // plaza de la iglesia
        { r: [-27, -8, -24.5, -1] }, // callejón de la iglesia
        { r: [-38, -10.5, 30, -8] }, // calle Juan Rejón
        { r: [-32, -21, 22, -17.2], y: 2.2 }, // calle La Naval
        { r: [-36, -31.5, 14, -27.7], y: 5.4 }, // calle alta, al pie de la montaña
        { r: [-41, -33, -36, -27], y: 5.4 }, // mirador de El Confital
        { r: [-31.5, -17.2, -29, -10.5], y: 2.2, y2: 0 }, // calle del Faro, de Juan Rejón a La Naval
        { r: [-31.5, -27.7, -29, -21], y: 5.4, y2: 2.2 }, // y de La Naval a la calle alta
        { r: [-2.5, -17.2, 0, -10.5], y: 2.2, y2: 0 }, // calle del medio, cuesta abajo
        { r: [-2.5, -27.7, 0, -21], y: 5.4, y2: 2.2 }, // y en escalera hasta arriba
        { r: [17, -17.2, 19.5, -10.5], y: 2.2, y2: 0 }, // calle del este
      ],
      vallas: [
        [-5.7, -6.7, 5.7, 4.7], // el castillo y su foso
        [9.5, -5.5, 12.5, 1.5], // edificio de la fundación
      ],
    },
    salidas: { tierra: 'las-canteras' },
    casas: [
      {
        ...casa('La Chistera', -12, -12.4, 3.6, 2.6, 3.4, '#7a2f8f'),
        anfitrion: { npc: 'comico', nombre: 'El cómico' },
      },
    ],
    inicio: { x: 3, z: 9.6 },
    // Hacia La Puntilla y Las Canteras, por el oeste de Juan Rejón.
    carretera: { x: -37, z: -9.25 },
    rincones: [
      {
        nombre: 'Castillo de La Luz',
        x: 0,
        z: 5.4,
        texto: 'Se levantó en 1494 sobre un arrecife que la marea dejaba aislado. El puerto creció tanto que hoy queda a más de 150 metros del agua.',
        vista: -0.15,
      },
      {
        nombre: 'Iglesia de La Luz',
        x: -18,
        z: 0.4,
        texto: 'La parroquia del Puerto, de 1914. Guarda la Virgen de La Luz que talló Luján Pérez, patrona del puerto.',
        vista: -0.1,
      },
      {
        nombre: 'Muelle de los pesqueros',
        x: 3,
        z: 28.6,
        texto: 'Barcos de pesca y, al fondo, grúas de contenedores. El Puerto de La Luz empezó a construirse en 1883, y con él creció el barrio.',
        vista: 0.35,
      },
      {
        nombre: 'Calle La Naval',
        x: -14,
        z: -19.5,
        texto: 'Casas de colores con depósitos en las azoteas. En octubre, por La Naval, el barrio recuerda con fuegos la defensa contra Drake en 1595.',
      },
      {
        nombre: 'Lo alto del barrio',
        x: -1.25,
        z: -30,
        texto: 'Las calles se empinan hasta acabar en escaleras. Muchas casas crecieron planta a planta, y alguna aún espera la de arriba.',
        vista: Math.PI,
      },
      {
        nombre: 'Mirador de El Confital',
        x: -39.5,
        z: -30,
        texto: 'El Confital: plataformas de roca, arena gruesa y una ola de derecha que muchos surfistas cuentan entre las mejores de Europa.',
        vista: 0.4,
      },
    ],
  },
  // Tenerife, Santa Cruz. La media luna de arena del Sáhara con su rompeolas exento, los kioscos y
  // las palmeras, al pie de los riscos de Anaga; en su punta suroeste, el pueblo de pescadores de
  // San Andrés y las ruinas de su castillo junto al barranco. Trazado en `sitios/teresitas-plano.ts`.
  'las-teresitas': {
    nombre: 'Playa de Las Teresitas',
    isla: 'tenerife',
    municipio: 'Santa Cruz de Tenerife',
    poi: 'las-teresitas',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'teresitas',
      estilo: 'blanca',
      costa: 9,
      palmeras: PALMERAS_TERESITAS,
      suelos: SUELOS_TERESITAS,
      vallas: VALLAS_TERESITAS,
    },
    salidas: {},
    casas: [
      casa('Casa de comidas', -63.1, 11.1, 4.4, 3.6, 4, '#2f6f8f'),
      casa('Casa del pescador', -53.35, 11.1, 3.4, 3.4, 4, '#3d7a5a'),
    ],
    inicio: playa(33, 5.2),
    rincones: [
      { nombre: 'Playa de Las Teresitas', ...playa(36.5, 4), texto: 'Más de un kilómetro de arena rubia al pie de Anaga. En 1973 se volcaron unas 270.000 toneladas de arena traída del Sáhara.' },
      { nombre: 'El rompeolas', ...playa(43, 5.9), texto: 'A unos 150 metros de la orilla corre un rompeolas de casi un kilómetro: gracias a él el agua de la playa está casi siempre mansa.' },
      { nombre: 'Kioscos del paseo', ...playa(20.5, -0.9), texto: 'Los kioscos se asoman a la arena entre corros de palmeras canarias.' },
      { nombre: 'Macizo de Anaga', ...playa(50, -2), texto: 'Detrás de la carretera se levantan a pico las montañas de Anaga, Reserva de la Biosfera desde 2015.' },
      { nombre: 'Punta de los Órganos', ...playa(LARGO - 2, 3.5), texto: 'Aquí acaba la arena, contra el espigón de la punta de los Órganos. Más allá, la costa de Anaga sigue toda de riscos.', vista: 1 },
      { nombre: 'Muelle de los pescadores', ...punto(enMuelle(8.2)), texto: 'El muelle de la cofradía de San Andrés. Cada julio la Virgen del Carmen embarca aquí para salir en procesión por el mar.', vista: -1.1 },
      { nombre: 'Castillo de San Andrés', x: CASTILLO.x, z: CASTILLO.z + 2.8, texto: 'Torre del siglo XVIII contra los piratas; el barranco se llevó media. Se cuenta que en 1797 sus cañones alcanzaron un barco de Nelson.', vista: -0.8 },
      { nombre: 'San Andrés', x: -56, z: 15.2, texto: 'Pueblo de pescadores en la boca del barranco, con casas de colores entre la montaña y el mar. En la avenida se come el pescado del día.' },
    ],
  },
  // La Gomera, cumbre de Vallehermoso. La Fortaleza, la mesa de roca de 1.243 m, y el pueblo de
  // Chipude a sus pies, trazados sobre la ortofoto PNOA y las curvas de nivel del IGN. Todo gira
  // para que la mesa asome al fondo del encuadre: la iglesia mira a la cámara, la plaza queda tras
  // ella y el camino baja entre bancales, sube a Pavón, rodea la mesa hasta el collado y trepa por
  // la canal de la arista nordeste. Trazado en `sitios/chipude.ts`.
  chipude: {
    nombre: 'La Fortaleza de Chipude',
    isla: 'la-gomera',
    municipio: 'Vallehermoso',
    poi: 'chipude',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'chipude',
      sinMar: true,
      sinFaroles: true,
      cuesta: { desnivel: 10, picado: 0.24 },
      bruma: [45, 160],
      palmeras: [
        [6.5, 4, 5.4],
        [6.6, 9.5, 4.8],
        [13.2, -9.6, 4.6],
      ],
      suelos: [
        { r: [-8.2, 14, 9, 19] }, // atrio, ante la fachada
        { r: [3.4, -1, 9, 14] }, // costado sur de la iglesia
        { r: [-8.2, -11, 16, 1.2] }, // plaza de Chipude
        { r: [-12.5, -13, -8.2, 26] }, // carretera del pueblo
        { r: [-26, 6, -12.5, 8.4], y: -1.4, y2: 0, eje: 'x' }, // camino de El Cercado
        { r: [0.5, -19.5, 3, -11], y: -1.2, y2: 0 }, // camino que baja de la plaza al barranquillo
        { r: [0.5, -22, 3, -19.5], y: -1.2 }, // paso del barranquillo, entre pretiles de piedra
        { r: [0.5, -31, 3, -22], y: 2.4, y2: -1.2 }, // cuesta de Pavón, entre bancales
        { r: [-11, -35, 3, -31], y: 2.4 }, // Pavón, donde arranca la senda
        { r: [-5, -46, -2.5, -35], y: 4.2, y2: 2.4 }, // senda al collado
        { r: [-5.5, -50.5, 3, -46], y: 4.2 }, // collado de la Fortaleza
        { r: [3, -50.5, 10.5, -48.2], y: 4.2, y2: 7.4, eje: 'x' }, // canal de la arista nordeste
        { r: [10.5, -50.5, 12.7, -48.2], y: 7.4 },
        { r: [10.5, -48.2, 12.7, -43.6], y: 7.4, y2: 10.2 },
        { r: [10.5, -43.6, 12.7, -41.4], y: 10.2 },
        { r: [12.7, -43.6, 19, -41.4], y: 10.2, y2: 13, eje: 'x' }, // paso de la cornisa
        { r: [19, -46, 30, -37.5], y: 13 }, // cima
        { r: [22, -37.5, 28, -33], y: 13 }, // proa del norte
        { r: [30, -47, 35.5, -40], y: 13 },
        { r: [35.5, -49.3, 40.5, -44], y: 13 },
        { r: [40.5, -51.4, 43.5, -47.5], y: 13 }, // punta sur, sobre el barranco de Erque
      ],
      vallas: [
        [-3.9, 13.6, -2.1, 15.2], // campanario
        [2.2, 1.5, 4.6, 4.3], // sacristía
        [6.1, 3.6, 6.9, 4.4], // palmeras
        [6.2, 9.1, 7, 9.9],
        [12.8, -10, 13.6, -9.2],
        [-6.6, -8.4, -5.4, -7.2], // laureles de la plaza
        [6.4, -8.4, 7.6, -7.2],
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: 3, z: 17 },
    rincones: [
      { nombre: 'Iglesia de la Candelaria', x: -1, z: 16.8, texto: 'Dos naves encaladas bajo teja roja y un campanario de cantería oscura. Fue una de las primeras ermitas de la isla.' },
      { nombre: 'Plaza de Chipude', x: 6, z: -5, texto: 'La plaza del pueblo, a más de mil metros. Cada 15 de agosto se llena para la fiesta de la Virgen de Candelaria.', vista: -0.5 },
      { nombre: 'Camino de El Cercado', x: -24.5, z: 7.2, texto: 'Por aquí se baja a El Cercado, el pago de las loceras: hacen la loza a mano, sin torno, con técnicas anteriores a la Conquista.', vista: 0.5 },
      { nombre: 'Bancales del barranquillo', x: 1.75, z: -20.75, texto: 'Muros de piedra seca escalonan la ladera para sujetar la tierra. Hoy muchos bancales descansan sin cultivar.' },
      { nombre: 'Pavón', x: -6.5, z: -33, texto: 'El último caserío antes de la Fortaleza. De aquí sale la senda que rodea la mesa por el norte hasta el collado.' },
      { nombre: 'Collado de la Fortaleza', x: -1, z: -48.2, texto: 'Desde este collado, a 1.125 metros, la senda trepa por una canal. Es la única entrada a la cima: un paso estrecho y fácil de cerrar.', vista: -0.9 },
      { nombre: 'Cima de la Fortaleza', x: 24, z: -41, texto: 'Una mesa casi llana a 1.243 metros, cercada de paredes verticales. Quizá sea la Argodey de las crónicas, una fortaleza con una sola entrada.' },
      { nombre: 'Recintos de piedra', x: 33, z: -43.5, texto: 'Piedra seca de los antiguos gomeros: para unos, aras de una montaña sagrada; para otros, cabañas de pastores.' },
      { nombre: 'Punta sur', x: 42.5, z: -49.5, texto: 'La mesa acaba en proa. A sus pies se abre el barranco de Erque, cientos de metros más abajo, y al fondo brilla el mar.', vista: 0.6 },
    ],
  },
  // Gran Canaria, la punta sur. Playa del Inglés en su terraza (la rotonda de Tirajana y Francia,
  // Pepe Chiringo, el CITA y el Riu Palace en la punta, sobre el Mirador de las Dunas), el Paseo
  // Costa Canaria por el borde y el campo de dunas hasta el mar, con la Charca, el palmeral y el
  // faro acercados al suroeste. Trazado en `src/puerto/sitios/dunas-plano.ts`.
  dunas: {
    nombre: 'Dunas de Maspalomas',
    isla: 'gran-canaria',
    municipio: 'San Bartolomé de Tirajana',
    personaje: {
      npc: 'pastor',
      nombre: 'El pastor',
      x: 10.6,
      z: -4.4,
      encargo: 'Las cabras de las dunas',
      buscar: 'Un pastor busca algo junto al mirador.',
      mision: 'pastor-roque-nublo',
    },
    poi: 'dunas',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'dunas',
      sinFaroles: true,
      costa: 29,
      // La cámara sube y baja con el viajero, de la terraza a las dunas.
      cuesta: { desnivel: 0 },
      bruma: [60, 175],
      palmeras: DUNAS.PALMERAS,
      suelos: DUNAS.SUELOS,
      vallas: DUNAS.VALLAS,
      cota: DUNAS.cota,
    },
    salidas: {},
    casas: [],
    inicio: { x: 9.4, z: -4.4 },
    rincones: [
      { nombre: 'Mirador de las Dunas', x: 8, z: -4.9, texto: 'Aquí se acaba la calle y empieza la arena. Se ve todo el campo de dunas, hasta el faro, y una escalera baja a pisarlas.', vista: 3.1 },
      { nombre: 'Riu Palace Maspalomas', x: 7.6, z: -12.6, texto: 'El primer Palace de Riu, de estilo colonial, con la fachada curva abrazando un jardín de palmeras al borde de las dunas.', vista: 0.2 },
      { nombre: 'Pepe Chiringo', x: 11.6, z: -38.7, texto: 'Hamburguesas, bocadillos y terraza en la esquina de Tirajana con Francia, en los bajos del hotel Rey Carlos.', vista: 0 },
      { nombre: 'Centro Comercial CITA', x: 17.6, z: -38.7, texto: 'Uno de los centros comerciales más antiguos de Playa del Inglés: réplicas de la torre Eiffel o la de Pisa y un Volkswagen rosa.', vista: 0 },
      { nombre: 'Paseo Costa Canaria', x: 21.6, z: -22.6, texto: 'El paseo bordea las dunas desde el Riu hacia la playa del Inglés: a un lado, hoteles y apartamentos; al otro, el mar de arena.', vista: 1.2 },
      { nombre: 'Campo de dunas', x: 14, z: 8, texto: 'Unas 400 hectáreas de arena. Hay quien dice que voló desde el Sáhara, pero, según los geólogos, salió del mar en la última glaciación.', vista: 2.4 },
      { nombre: 'Balancones de Playa del Inglés', x: 44.5, z: -14, texto: 'El balancón, un arbusto de hojas carnosas, retiene la arena que trae el viento: así nacen estos montículos.', vista: 1.6 },
      { nombre: 'Playa de Maspalomas', x: 5, z: 25.6, texto: 'Arena dorada abierta al Atlántico, del faro a la punta donde empieza la playa del Inglés. A la espalda, las dunas; delante, mar abierto.', vista: -0.2 },
      { nombre: 'La Charca', x: -24.6, z: 19.5, texto: 'Laguna salobre donde acaba el barranco de Maspalomas, separada del mar por una barra de arena. Es parada de aves migratorias.', vista: 1.5 },
      { nombre: 'Palmeral del Oasis', x: -41, z: 14, texto: 'Palmeras canarias junto a la Charca: lo que queda de un palmeral mucho mayor. Por ellas a este rincón lo llaman el Oasis.', vista: 0.4 },
      { nombre: 'Faro de Maspalomas', x: -36.8, z: 24.6, texto: 'Torre de cantería gris de 56 metros, obra de Juan de León y Castillo. Se encendió el 1 de febrero de 1890.', vista: 1.1 },
    ],
    rastro: { nombre: 'Rastro de las cabras', x: -14, z: -4, texto: 'Huellas de pezuña entre los matorrales y ramas mordisqueadas. Las cabras del pastor se han metido dunas adentro: hay que seguirlas.' },
  },
  // Tenerife, Punta Brava (Puerto de la Cruz). Trazado sobre la ortofoto PNOA y OpenStreetMap y
  // girado media vuelta para que el Teide, que queda al suroeste, asome al fondo: el norte real
  // (el mar) apunta a +z y el oeste a +x. Dos paseos de oeste a este: entre ellos, los estanques
  // de las carpas, de los tigres, de los delfines y de las orcas; al sur, las gradas, el café,
  // Planet Penguin, los aviarios y los gorilas. El trazado está en `src/puerto/sitios/loro-parque.ts`.
  'loro-parque': {
    nombre: 'Loro Parque',
    isla: 'tenerife',
    municipio: 'Puerto de la Cruz',
    poi: 'loro-parque',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'loro',
      // Agua clara en todos los estanques; el Atlántico queda al norte, a la espalda de la cámara.
      costa: 40,
      sinFaroles: true,
      bruma: [60, 210],
      palmeras: [
        // Explanada y pabellón de la entrada.
        [49.2, 0.6, 5.2],
        [50.6, -2.4, 5.6],
        [39.2, -0.8, 5],
        [29, 10.6, 5.6],
        [29.2, -0.6, 5],
        // Entre los estanques, junto a las sendas.
        [22.9, 8.9, 5.2],
        [11, 1.4, 5.8],
        [11.2, 8.8, 5],
        [-0.4, 1.2, 5.4],
        [-0.4, 8.8, 4.8],
        [-4.6, 1, 6],
        [-4.6, 8.8, 5.2],
        [-16.1, 9, 4.6],
        [-32.4, 8.8, 5.6],
        [-33.8, -1, 5.2],
        // Isla del Tigre.
        [6.4, 4.8, 3.8],
        // Al sur, tras las gradas, el café y Planet Penguin.
        [-18.2, -9, 5],
        [-8.2, -11, 5.6],
        [0.4, -16, 6.2],
        [13.6, -15.4, 5.4],
        [25.2, -10.6, 5.4],
        [-33.6, -14, 5.8],
        // Jardín del norte, entre el paseo y la tapia.
        [-12, 14.4, 4.6],
        [12, 14.6, 5],
      ],
      suelos: [
        { r: [39.6, 0, 48, 13] }, // explanada de la entrada, con la parada del tren
        { r: [38, 3.5, 39.6, 6.5], y: 0.4, y2: 0, eje: 'x' }, // escalinata del pabellón tailandés
        { r: [30, 1.5, 38, 8.5], y: 0.4 }, // pabellón de la entrada
        { r: [28.4, 3.5, 30, 6.5], y: 0, y2: 0.4, eje: 'x' }, // escalinata hacia el parque
        { r: [24, -9.5, 28.4, 13] }, // plaza del pueblo tailandés, que baja hasta los gorilas
        { r: [-19.6, 10, 24, 13] }, // paseo norte, sobre los estanques
        { r: [-33, -5, 24, -2] }, // paseo sur, entre los estanques y las gradas
        { r: [-4, -2, -1, 10] }, // senda del palmeral
        { r: [-19.6, -2, -16.6, 10] }, // senda de las orcas
        { r: [-5.5, -10, -0.5, -5] }, // terraza del café Vista Teide
        { r: [2.5, -6.5, 10.5, -5] }, // portada de Planet Penguin
        { r: [15.6, -2, 18.4, 1.4] }, // tarima de la sala tailandesa, sobre el estanque
      ],
      vallas: [
        [42.2, 8, 45.8, 11.6], // fuente de la explanada
        [30.8, 1.5, 37.2, 2.9], // taquillas del pabellón
        [30.8, 7.1, 37.2, 8.5],
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: 43.5, z: 5.5 },
    rincones: [
      {
        nombre: 'Entrada tailandesa',
        x: 42,
        z: 7.5,
        texto: 'El parque abrió en 1972 con unos 150 loros. Se entra por un pabellón tailandés de tejados escalonados con remates dorados.',
      },
      {
        nombre: 'Estanque de las carpas koi',
        x: 17,
        z: -0.6,
        texto: 'Junto al pueblo tailandés, carpas koi blancas, naranjas y negras asoman entre los nenúfares, a la sombra de una sala de tejado verde.',
      },
      {
        nombre: 'Aviarios de los loros',
        x: 21,
        z: -3.4,
        texto: 'Los loros dieron nombre al parque. Hoy reúne unos 4.000, de unas 350 especies y subespecies: una de las mayores colecciones del mundo.',
      },
      {
        nombre: 'Gorilas',
        x: 27.4,
        z: -8.2,
        texto: 'Una familia de gorilas de llanura entre rocas, hierba y troncos para trepar. Su recinto se abrió a comienzos de los años noventa.',
        vista: -0.9,
      },
      {
        nombre: 'Planet Penguin',
        x: 6.5,
        z: -5.8,
        texto: 'Recrea la Antártida: dentro cae nieve de verdad cada día. Viven allí pingüinos rey, papúa, barbijo y saltarrocas.',
        vista: -0.15,
      },
      {
        nombre: 'Palmeral',
        x: -2.5,
        z: 4,
        texto: 'Palmeras, helechos y árboles tropicales cubren los senderos. El parque es tanto jardín como zoológico.',
      },
      {
        nombre: 'Isla del Tigre',
        x: 5.5,
        z: 11,
        texto: 'Los tigres viven en una isla rodeada por un foso de agua. La primera Isla del Tigre se abrió en 1991.',
      },
      {
        nombre: 'Orca Ocean',
        x: -25.5,
        z: -3.5,
        texto: 'Abrió en 2006. Las gradas, bajo una gran cubierta blanca, miran al estanque de las orcas, con forma de ocho.',
      },
      {
        nombre: 'Delfinario',
        x: -11.3,
        z: -3.5,
        texto: 'Se inauguró en 1987. Los delfines mulares nadan ante una pared de roca artificial con su cascada.',
      },
      {
        nombre: 'Café Vista Teide',
        x: -3,
        z: -8.6,
        texto: 'Desde la terraza se ve el Teide al fondo del valle de La Orotava. Con 3.718 metros es el pico más alto de España.',
        vista: -0.45,
      },
    ],
  },
  // Lanzarote, el sur. Pueblo blanco de interior trazado sobre la ortofoto PNOA: la calle Vista de
  // Yaiza corre de oeste a este; al sur, la plaza de los Remedios entre la casa natal de Benito
  // Pérez Armas y la iglesia; más allá, el Ayuntamiento y la carretera de Timanfaya.
  // Trazado en `sitios/yaiza.ts`.
  yaiza: {
    nombre: 'Yaiza',
    isla: 'lanzarote',
    municipio: 'Yaiza',
    poi: 'yaiza',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'yaiza',
      sinMar: true,
      bruma: [60, 175],
      horizonte: 20,
      palmeras: [
        [-6.6, 2, 6.6], // plaza
        [8.8, 11.6, 6],
        [31.7, 2, 6.4], // jardín del Ayuntamiento
        [31.7, 7.8, 6.8],
        [-3.2, 20.6, 4.6], // jardín de picón
        [6.8, 22.4, 5.4],
        // Bancales de tierra roja con palmeras, al sureste.
        ...[33, 37, 41, 45, 49].flatMap((x, i): [number, number, number][] => [
          [x, 17, 3.6 + (i % 3) * 0.4],
          [x + 2, 22.5, 4.4 - (i % 2) * 0.5],
          [x, 28, 3.8 + (i % 2) * 0.6],
        ]),
      ],
      suelos: [
        { r: [-13.2, 0.2, 12.4, 13.2], y: 0.4 }, // plaza de los Remedios
        { r: [-36, -4.6, 48, -0.6] }, // calle Vista de Yaiza
        { r: [-1.4, -0.6, 1.4, 0.2], y: 0, y2: 0.4 }, // escalones de la plaza a la calle
        { r: [12.4, 6.6, 13.2, 9.4], y: 0.4, y2: 0, eje: 'x' }, // escalones hacia la iglesia
        { r: [-4.8, 13.2, -1.8, 13.8], y: 0.4, y2: 0 }, // escalones al paseo
        { r: [13.2, -0.6, 15, 16.4] }, // calle ante la iglesia
        { r: [15, 7.4, 29.4, 10] }, // calle al sur de la iglesia
        { r: [26.4, -0.6, 29.4, 7.4] }, // calle al este de la iglesia
        { r: [29.4, -0.6, 36.4, 10] }, // jardín del Ayuntamiento
        { r: [-29.4, 13.8, 15, 16.4] }, // paseo al sur de la plaza
        { r: [11.8, 16.4, 15, 30] }, // calle Salida al Rubicón
        { r: [-29.4, -0.6, -26.4, 13.8] }, // callejón de poniente
        { r: [-20.4, 12.8, -19, 13.8] }, // portón del patio
        { r: [-22.4, 4.2, -17, 12.8] }, // patio de la casa natal
      ],
      vallas: [
        [-11.4, 0.8, -5.4, 3], // parterres de la plaza: laureles, palmeras y picón
        [3.4, 0.8, 9.8, 3],
        [-12, 10.4, -6, 12.6],
        [3.4, 10.4, 9.8, 12.6],
        [-1.6, 5.8, 1.6, 7.6],
        [14.2, -0.5, 15, 0.3], // laureles junto a la iglesia
        [21.4, 7.6, 22.2, 8.4],
        [30.4, 0.6, 33, 3.4], // jardín del Ayuntamiento: palmeras, araucaria y escultura
        [30.4, 6.4, 33, 9.2],
        [33.6, 0.8, 35.4, 2.6],
        [33.9, 7.1, 34.9, 8.1],
        [-22.4, 4.4, -21.2, 8.8], // escalera del sobrado
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: 4, z: 6 },
    rincones: [
      { nombre: 'Iglesia de los Remedios', x: 14.1, z: 4.4, texto: 'Encalada, con tejado de teja y espadaña de dos campanas. Está dedicada a la Virgen de los Remedios, patrona de Yaiza.', vista: -1.1 },
      { nombre: 'Plaza de los Remedios', x: 0, z: 4.4, texto: 'La plaza mayor, a la sombra de los laureles de Indias, con parterres de picón negro entre la iglesia y la casa de Benito Pérez Armas.' },
      { nombre: 'Casa de la Cultura', x: -12.4, z: 7.2, texto: 'Aquí nació en 1871 Benito Pérez Armas, escritor y político. Hoy es la Casa de la Cultura y Bien de Interés Cultural.', vista: 1.15 },
      { nombre: 'Patio de la casa natal', x: -18.2, z: 9.6, texto: 'La casa se abre a un patio, como en la arquitectura tradicional canaria. Una escalera de madera sube al sobrado, la habitación alta.', vista: 0.35 },
      { nombre: 'Ayuntamiento de Yaiza', x: 35.4, z: 4.5, texto: 'Casa consistorial baja y encalada. Delante, un jardín con dos grandes palmeras canarias, una araucaria y una escultura.', vista: -0.6 },
      { nombre: 'Jardín de picón', x: 3, z: 16, texto: 'Tuneras, cardones y pitas sobre picón negro. El picón retiene la humedad de la noche en una isla donde casi no llueve.', vista: 2.8 },
      { nombre: 'Camino de Timanfaya', x: 44, z: -2.2, texto: 'El cura de Yaiza anotó que el 1 de septiembre de 1730 la tierra se abrió cerca de Timanfaya. Los volcanes ardieron seis años.', vista: -0.1 },
      { nombre: 'Calle Vista de Yaiza', x: -22, z: -2.6, texto: 'Casas bajas y encaladas, de azotea. En Lanzarote se suele pintar la carpintería de verde tierra adentro y de azul junto al mar.' },
    ],
  },
  // Fuerteventura, la costa de barlovento de Jandía. La Casa Winter sola en la ladera, el caserío
  // de Cofete en el llano, el cementerio junto a la arena y la playa salvaje hasta el Roque del
  // Moro, con la pista de Morro Jable bajando de la degollada de Agua Oveja. Trazado sobre la
  // ortofoto PNOA y OpenStreetMap, girado para que el mar quede delante (el norte real apunta a
  // −x y +z) y muy comprimido: la casa está a 1,3 km del caserío y el roque a 4,5 km.
  // Trazado en `sitios/cofete.ts`.
  cofete: {
    nombre: 'Cofete',
    isla: 'fuerteventura',
    municipio: 'Pájara',
    poi: 'cofete',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'cofete',
      costa: 19.9,
      sinFaroles: true,
      cuesta: { desnivel: 0 },
      palmeras: [],
      suelos: [
        { r: [-40, 9, 38, 17.5], y: 0.25, y2: -0.6 }, // playa de Cofete, que baja hacia el agua
        { r: [5, 0, 7.5, 9], y: 2, y2: 0.25 }, // pista del caserío a la playa y al cementerio
        { r: [4, -4, 20, 0], y: 2 }, // calle del caserío
        { r: [-6, -4, 4, 0], y: 3.8, y2: 2, eje: 'x' }, // pista de la casa, que sube hacia el este
        { r: [-10.5, -9, -6, 0], y: 3.8 }, // rellano bajo la casa
        { r: [-26, -9, -10.5, -5.5], y: 3.8 }, // explanada al pie de la fachada
        { r: [-10.5, -16, -6, -9], y: 6, y2: 3.8 }, // rampa junto al costado de la casa
        { r: [-10.5, -23.5, -6, -16], y: 6 }, // era ante la portada lateral
        { r: [-14.5, -18.2, -10.5, -16.8], y: 6 }, // zaguán bajo el arco
        { r: [-21.7, -18.7, -14.5, -13.8], y: 6 }, // patio
        { r: [20, -4, 34, 0], y: 2, y2: 3.6, eje: 'x' }, // pista de Morro Jable, que sube a la degollada
        { r: [34, -7, 39, 0], y: 3.6 }, // mirador de Agua Oveja
      ],
      vallas: [
        [-27.9, -12.3, -24.5, -8.9], // torre
        [8.4, 9.9, 14.1, 13.6], // cementerio
        [-21.7, -18.7, -20.7, -17.7], // bomba de agua del patio
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: -22.6, z: -6 },
    carretera: { x: 38.5, z: -3.5 },
    rincones: [
      {
        nombre: 'Casa Winter',
        x: -18,
        z: -6.4,
        texto: 'La levantó a partir de 1946 el ingeniero alemán Gustav Winter, que tenía arrendada la península de Jandía. Nunca llegó a terminarse.',
        vista: 0.15,
      },
      {
        nombre: 'Torre de la casa',
        x: -23,
        z: -7.2,
        texto: 'Se cuenta que desde esta torre se hacían señales a submarinos alemanes. Son leyendas: no se ha hallado ninguna base en Jandía.',
        vista: -0.35,
      },
      {
        nombre: 'Patio de la casa',
        x: -18,
        z: -16.2,
        texto: 'Un patio rodeado de galerías. Un descendiente de los Matos, la familia que trabajó para Winter, enseña la casa como museo privado.',
        vista: 0.5,
      },
      {
        nombre: 'Caserío de Cofete',
        x: 12,
        z: -2,
        texto: 'Unas pocas casas bajas de piedra y cal al pie de la montaña. Solo se llega por pista de tierra, y las cabras majoreras pastan sueltas.',
        vista: -0.2,
      },
      {
        nombre: 'Cementerio de Cofete',
        x: 7.9,
        z: 11.75,
        texto: 'Un muro bajo que la arena salta y, dentro, tumbas y cruces de madera. Se cuenta que antes los difuntos iban en camello hasta Pájara.',
        vista: -0.9,
      },
      {
        nombre: 'Playa de Cofete',
        x: -14,
        z: 15.5,
        texto: 'Kilómetros de arena sin una casa, de cara al Atlántico. La resaca arrastra: es una playa para mirarla, no para bañarse.',
        vista: 0.7,
      },
      {
        nombre: 'Roque del Moro',
        x: 37,
        z: 16,
        texto: 'Aquí se acaba la arena. El roque oscuro aguanta las olas sobre una rasa de roca, al pie de la sierra que cae al mar.',
        vista: -0.9,
      },
      {
        nombre: 'Degollada de Agua Oveja',
        x: 36.5,
        z: -3.5,
        texto: 'Desde este collado se ve de golpe toda la playa y, detrás, el macizo de Jandía con el pico de la Zarza, techo de Fuerteventura.',
        vista: 2.4,
      },
    ],
  },
  // La Gomera, la capital y su puerto. Trazado sobre la ortofoto PNOA y OpenStreetMap con el norte
  // hacia −z y comprimido: la plaza de las Américas en el centro, la calle Real que sube al norte
  // hasta la iglesia de la Asunción y la Casa de Colón, el parque de la Torre del Conde al oeste,
  // la playa al sur, la marina y el muelle del ferry al sureste y el Parador en el risco del este.
  // El trazado está en `src/puerto/sitios/san-sebastian.ts`.
  'san-sebastian': {
    nombre: 'San Sebastián de La Gomera',
    isla: 'la-gomera',
    municipio: 'San Sebastián de La Gomera',
    poi: 'lg-san-sebastian',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'san-sebastian',
      // La villa se extiende tierra adentro: la cámara sigue de cerca al viajero.
      cuesta: { desnivel: 0 },
      costa: 13,
      palmeras: [
        // Paseo de la playa y de la marina.
        [-20.5, 6.3, 4.6],
        [-15, 6.3, 4],
        [-9.5, 6.3, 4.8],
        [-4, 6.3, 4.2],
        [5.6, 6.3, 4.4],
        [10.8, 6.3, 3.9],
        [16, 6.3, 4.6],
        // Plaza de las Américas y parque de la Torre.
        [-11.8, 3.5, 4.4],
        [4.5, 3.5, 4.9],
        [-22.3, -9.8, 5],
        [-22.3, 3.3, 4.2],
        [-13.2, -9.6, 4.6],
        // Explanada del puerto, al pie del risco.
        [23.5, 4.6, 4.2],
        [27.5, 4.6, 4.8],
        [37, 4.6, 4.4],
        // Avenida del suroeste, a lo largo de la playa.
        [-29.3, 12.4, 4.4],
        [-33.5, 19.3, 4],
        [-38.4, 29.7, 4.6],
        [-41.8, 40.8, 4.2],
      ],
      suelos: [
        { r: [-12.4, -3, 5, 4] }, // plaza de las Américas
        { r: [-27.4, 4, 21, 6.6] }, // paseo de la playa y de la marina, desde el puente del barranco
        { r: [-22, 6.6, 1.6, 13.4], y: -0.08, y2: -0.75 }, // playa de San Sebastián
        { r: [-23, -10.5, -12.4, 4] }, // parque de la Torre del Conde
        { r: [-9.5, -27.4, -7, -3] }, // calle Real
        { r: [-7, -22, -5.7, -11.6] }, // atrio de la Asunción
        { r: [-3, -11, 4.4, -3] }, // plaza de la Constitución
        { r: [1.6, 6.6, 3.4, 21.8] }, // muelle oeste de la marina
        { r: [3.4, 20, 17, 21.8] }, // muelle sur de la marina
        { r: [21, 4, 42, 21.8] }, // explanada del puerto
        { r: [21.6, 21.8, 26, 42.4] }, // dique del ferry
      ],
      vallas: [
        [-19.7, -5.6, -15.3, -1.2], // Torre del Conde
        [-1.85, -9.65, -0.95, -8.75], // laureles de la plaza de la Constitución
        [2.45, -9.65, 3.35, -8.75],
        [2.45, -5.05, 3.35, -4.15],
        [-0.2, -7.85, 1.7, -5.95], // quiosco
        [1.45, 6.7, 1.75, 13.6], // muro entre la playa y la marina
        [28.5, 9, 34, 19.5], // estación marítima
        [35.4, 8, 41.6, 17.2], // coches aparcados
      ],
    },
    salidas: { mar: 'ferry' },
    casas: [],
    inicio: { x: -0.5, z: 3 },
    embarcadero: { x: 22.6, z: 23.4 },
    rincones: [
      {
        nombre: 'Plaza de las Américas',
        x: -1.5,
        z: 1.2,
        texto: 'Aquí la villa se abre al mar y arranca la calle Real. De esta bahía zarpó Colón el 6 de septiembre de 1492, en su primer viaje.',
        vista: -0.25,
      },
      {
        nombre: 'Plaza de la Constitución',
        x: 2.6,
        z: -6.9,
        texto: 'Junto a la plaza de las Américas, unos laureles enormes dan sombra a los bancos. Es el salón de la villa.',
        vista: -0.3,
      },
      {
        nombre: 'Pozo de la Aguada',
        x: -2.3,
        z: -9.4,
        texto: 'Un pozo con una cartela: «Con este agua se bautizó América». La tradición dice que de aquí sacaron agua las naves de Colón.',
        vista: 0.6,
      },
      {
        nombre: 'Calle Real',
        x: -8.25,
        z: -12,
        texto: 'La calle Real, o del Medio, sube entre balcones de madera y portadas de cantería, camino de la iglesia y de la Casa de Colón.',
        vista: -0.2,
      },
      {
        nombre: 'Iglesia de la Asunción',
        x: -6.35,
        z: -18.2,
        texto: 'Nació como ermita en el siglo XV y creció hasta tener tres naves. Se cuenta que Colón oró aquí antes de zarpar.',
        vista: -1.3,
      },
      {
        nombre: 'Casa de Colón',
        x: -8.25,
        z: -25.3,
        texto: 'Según la tradición oral, Colón pasó aquí la noche antes de partir, aunque la casa es muy posterior. Dentro hay cerámica precolombina.',
        vista: -1.1,
      },
      {
        nombre: 'Torre del Conde',
        x: -17.5,
        z: -0.4,
        texto: 'La mandó levantar Hernán Peraza el Viejo hacia 1450. Es la única torre de la conquista que sigue en pie en Canarias.',
        vista: -0.15,
      },
      {
        nombre: 'Playa de San Sebastián',
        x: -8,
        z: 10.3,
        texto: 'La playa de la villa, de arena negra, donde el barranco de la Villa llega al mar. Los riscos pardos cierran la bahía.',
        vista: 0.55,
      },
      {
        nombre: 'Parador de La Gomera',
        x: 25.5,
        z: 5.2,
        texto: 'En el lomo de la Horca, el Parador imita una casona canaria. Desde sus jardines se ve Tenerife y, en los días claros, el Teide.',
        vista: 0.2,
      },
      {
        nombre: 'Punta del dique',
        x: 23.8,
        z: 41.2,
        texto: 'Aquí atracan los ferris que cruzan a Los Cristianos, en Tenerife. Desde la punta se ven la playa, la torre y el Parador.',
        vista: 0.05,
      },
    ],
  },
  // Tenerife, el casco de San Cristóbal de La Laguna, trazado sobre la ortofoto PNOA y OpenStreetMap.
  // La cuadrícula se gira para que La Carrera corra de sur a norte: la plaza del Adelantado queda
  // abajo, junto a la cámara, y la calle sube hasta la torre de la Concepción, como en la postal.
  // San Agustín corre paralela al este, y la catedral queda entre las dos. Trazado en `sitios/laguna.ts`.
  'la-laguna': {
    nombre: 'San Cristóbal de La Laguna',
    isla: 'tenerife',
    municipio: 'San Cristóbal de La Laguna',
    poi: 'la-laguna',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'laguna',
      sinMar: true,
      cuesta: { desnivel: 12, picado: 0.38 },
      bruma: [30, 150],
      foco: [4, 7], // la calle es larga: las sombras llegan de la plaza a la torre
      // Palmeras canarias de la plaza del Doctor Olivera, a los dos lados de la iglesia.
      palmeras: [-44.2, -40.6, -33.4, -29.8].flatMap((z, i): [number, number, number][] => [
        [-16.3, z, 6.4 + (i % 2) * 0.8],
        [-11.1, z, 7.2 - (i % 2) * 0.6],
      ]),
      suelos: [
        { r: [-1.4, -23.6, 1.4, 44] }, // La Carrera, la calle Obispo Rey Redondo
        { r: [-12, 44, 21.4, 62] }, // plaza del Adelantado
        { r: [18.6, -26, 21.4, 44] }, // calle San Agustín y, junto a la plaza, Nava y Grimón
        { r: [-14.8, -26, -12, 26] }, // calle Herradores
        { r: [-14.8, 23.6, 18.6, 26] }, // calle Viana
        { r: [-14.8, 1.2, 18.6, 3.6] }, // plaza de los Remedios y calle San Juan
        { r: [1.4, 3.6, 13.4, 6.4] }, // plaza de la Catedral, ante la fachada
        { r: [-14.8, -16.4, 18.6, -14] }, // calle Núñez de la Peña
        { r: [-17, -26, 21.4, -23.6] }, // travesía al pie de la Concepción
        { r: [-1.4, -46, 6, -23.6] }, // plaza de la Concepción
        { r: [-17, -46, -10.4, -26] }, // plaza del Doctor Olivera
        { r: [-17, -48.4, 6, -46] }, // trasera de la iglesia, bajo la torre
      ],
      vallas: [
        [-3.4, -46.6, -0.4, -43.6], // torre de la Concepción
        [3.2, 51.5, 6.2, 54.5], // fuente de la plaza del Adelantado
        [-14.9, -38.2, -12.5, -35.8], // pilar de la plaza del Doctor Olivera
        ...[-44.2, -40.6, -33.4, -29.8].flatMap((z): [number, number, number, number][] =>
          [-16.3, -11.1].map((x) => [x - 0.35, z - 0.35, x + 0.35, z + 0.35]),
        ),
        ...[
          [-9.4, 48],
          [-9.4, 53],
          [-9.4, 58],
          [18.8, 48],
          [18.8, 53],
          [18.8, 58],
        ].map(([x, z]): [number, number, number, number] => [x - 0.35, z - 0.35, x + 0.35, z + 0.35]), // árboles de la plaza
        [3.1, 4.1, 4.1, 5.1], // dragos ante la catedral
        [11.9, 4.1, 12.9, 5.1],
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: 7.4, z: 57.4 },
    rincones: [
      { nombre: 'Plaza del Adelantado', x: 4.7, z: 55.4, texto: 'La plaza mayor de la Villa de Abajo lleva el nombre del Adelantado, que conquistó Tenerife y fundó la ciudad.', vista: -0.15 },
      { nombre: 'Casas Consistoriales', x: -6.7, z: 45.6, texto: 'El Ayuntamiento, de 1822: se tiene por el mejor ejemplo de arquitectura civil neoclásica de Canarias.', vista: 0.15 },
      { nombre: 'Convento de Santa Catalina', x: 5.5, z: 45.6, texto: 'Monjas dominicas de clausura desde 1611. En su iglesia reposa sor María de Jesús, la Siervita; cada 15 de febrero se visita su cuerpo.', vista: 0 },
      { nombre: 'Palacio de Nava', x: 14.1, z: 45.6, texto: 'Fachada de cantería oscura de 1776, con columnas salomónicas. Aquí se reunía la Tertulia de Nava, foco de la Ilustración en Canarias.', vista: -0.15 },
      { nombre: 'Casa de los Capitanes', x: -0.3, z: 30.5, texto: 'Pared con pared con el Ayuntamiento. Le dicen de los Capitanes Generales porque seis vivieron en ella entre 1705 y 1723.', vista: 0.55 },
      { nombre: 'La Carrera', x: 0, z: 12, texto: 'La Carrera une la plaza del Adelantado con la Concepción: casas de colores, portadas de cantería y balcones cerrados de madera.', vista: 0 },
      { nombre: 'Catedral de los Remedios', x: 8, z: 3.4, texto: 'Del templo antiguo solo queda la fachada neoclásica de 1820; el resto se rehízo en hormigón en el siglo XX. Aquí reposa el Adelantado.', vista: 3 },
      { nombre: 'Ruinas de San Agustín', x: 20, z: -7, texto: 'La iglesia del antiguo convento de los agustinos. Ardió el 2 de junio de 1964 y solo quedaron en pie los muros y las arcadas.', vista: -0.3 },
      { nombre: 'La cuadrícula', x: 20, z: 24.8, texto: 'Trazada a cordel desde 1502, fue la primera ciudad colonial española sin murallas y modelo de muchas de América.', vista: -0.5 },
      { nombre: 'Iglesia de la Concepción', x: -13.7, z: -32.6, texto: 'La primera parroquia de Tenerife, fundada en 1511 en la Villa de Arriba. Tres naves de cal y teja con techumbre mudéjar.', vista: -1.1 },
      { nombre: 'Torre de la Concepción', x: 1.6, z: -39, texto: 'La torre, de finales del siglo XVII, guarda la campana más grande de Canarias. Se puede subir a lo alto y ver buena parte de la ciudad.', vista: 0.3 },
    ],
  },
  // La Palma, la cumbre: el Roque de los Muchachos (2.426 m) en el borde norte de la Caldera de
  // Taburiente y las cúpulas del observatorio por la ladera. Trazado sobre la ortofoto PNOA y
  // OpenStreetMap y girado para que la cámara mire al oeste, a lo largo del borde: el oeste es −z
  // y el norte, +x. La Caldera queda a la izquierda; delante, la carretera al Galileo y al GTC; a
  // la derecha, el Nordic y los MAGIC. El modelo está en `src/puerto/sitios/roque.ts`.
  'roque-de-los-muchachos': {
    nombre: 'Roque de los Muchachos',
    isla: 'la-palma',
    municipio: 'Garafía',
    poi: 'roque-de-los-muchachos',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'roque',
      sinMar: true,
      sinFaroles: true,
      cumbre: true,
      cuesta: { desnivel: 32 },
      bruma: [60, 170],
      palmeras: [],
      suelos: [
        { r: [-3, -3, 2, 3], y: 1.5 }, // mirador de la cumbre, entre los roques y el borde
        { r: [2, -3.5, 5, -1.5], y: 1.5, y2: 0, eje: 'x' }, // sendero que baja al aparcamiento
        { r: [5, -9, 12, -2] }, // aparcamiento de la cumbre
        { r: [5, -30, 8, -9], y: -1.2, y2: 0 }, // carretera del oeste, junto al Galileo
        { r: [5, -44, 11.5, -30], y: -1.2 }, // explanada del GTC
        { r: [12, -6, 18, -3], y: 0, y2: -1.2, eje: 'x' }, // carretera que baja al Nordic
        { r: [18, -7, 21, -2], y: -1.2 }, // explanada del Nordic, mirador de los telescopios
      ],
      vallas: [
        [8.65, -9.05, 10.15, -6.35], // coches aparcados
        [10.45, -9.05, 11.95, -6.35],
        [7.85, -4.75, 9.35, -2.05],
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: 0.2, z: -1.4 },
    rincones: [
      {
        nombre: 'Roque de los Muchachos',
        x: 1.2,
        z: 1.6,
        texto: 'El techo de La Palma, a 2.426 metros. Se cuenta que el nombre viene de estos roques, que de lejos parecen un corro de muchachos.',
        llegar: 'roque-de-los-muchachos',
      },
      {
        nombre: 'Borde de la Caldera',
        x: -2.4,
        z: 0.6,
        vista: -1.2,
        texto: 'Tras el pretil, la Caldera de Taburiente cae a pico cientos de metros. Muchos días el mar de nubes se queda abajo, a tus pies.',
      },
      {
        nombre: 'Gran Telescopio Canarias',
        x: 8.5,
        z: -38.5,
        vista: -1.57,
        texto: 'El GTC es el mayor telescopio óptico e infrarrojo del mundo. Su espejo de 10,4 metros está hecho de 36 piezas hexagonales.',
        llegar: 'roque-de-los-muchachos',
      },
      {
        nombre: 'Telescopio Nazionale Galileo',
        x: 7.4,
        z: -21,
        vista: -1.57,
        texto: 'El telescopio nacional de Italia observa desde 1998. En vez de abrir una cúpula, su edificio anguloso gira entero con el telescopio.',
      },
      {
        nombre: 'Mirador de los telescopios',
        x: 20,
        z: -4.5,
        vista: -2.05,
        texto: 'Ladera abajo, el William Herschel, el telescopio solar sueco, el Isaac Newton y los dos platos de los MAGIC, que cazan rayos gamma.',
      },
      {
        nombre: 'Carretera del Roque',
        x: 6.5,
        z: -11,
        texto: 'Hasta aquí sube la LP-4 desde Santa Cruz de La Palma. Desde 1988 la Ley del Cielo vigila el alumbrado para que las noches sigan oscuras.',
      },
    ],
  },
  // La Palma, Los Llanos de Aridane en el centro del valle. Trazado sobre la ortofoto PNOA y
  // OpenStreetMap y girado 90°: x apunta al norte y z al este, para que la cámara mire de entrada
  // valle abajo, hacia el mar. La plaza de España con sus laureles, la iglesia de los Remedios al
  // norte, el Ayuntamiento al sur y la calle Real de oeste a este. Trazado en `sitios/aridane.ts`.
  aridane: {
    nombre: 'Los Llanos de Aridane',
    isla: 'la-palma',
    municipio: 'Los Llanos de Aridane',
    poi: 'aridane',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'aridane',
      sinMar: true,
      cuesta: { desnivel: 2 },
      bruma: [60, 190],
      palmeras: [
        [-8, -11, 6.2],
        [-2, 12.8, 6.8],
      ],
      suelos: [
        { r: [-9, -12, 6.2, 13.6] }, // plaza de España
        { r: [6.2, -12, 20, -9.7] }, // calle de la Iglesia, ante la fachada de poniente
        { r: [-12, 13.6, 8, 16.4] }, // calle del Paseo
        { r: [-12, -32, -9, 34] }, // calle Real
        { r: [-9, 16.4, -6.5, 34] }, // calle Real hacia el este, con su hilera de laureles
        { r: [-14, -38, -2, -32] }, // mirador del valle
        { r: [-20, 30, -12, 40] }, // mirador de Tajogaite
      ],
      vallas: [
        // Troncos de los once laureles de Indias.
        ...[
          [4, -8.8],
          [-4.4, -8.7],
          [-7.4, -5],
          [-6.6, -1.2],
          [-6.7, 2.6],
          [-6.8, 6.2],
          [2.9, 7.6],
          [-7.2, 11.2],
          [-7.8, 18],
          [-7.8, 29],
          [-7.8, 33],
        ].map(([x, z]): [number, number, number, number] => [x - 0.6, z - 0.6, x + 0.6, z + 0.6]),
        [4.9, 4.6, 5.7, 5.4], // cruz de la plaza
        [0.6, 10.2, 4.6, 13.2], // terraza del café
        [-8.4, -11.4, -7.6, -10.6], // palmeras
        [-2.4, 12.4, -1.6, 13.2],
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: 0, z: 1 },
    rincones: [
      { nombre: 'Plaza de España', x: -2, z: -1, texto: 'La plaza mayor de Los Llanos, bajo laureles de Indias que trajeron de Cuba los emigrantes. Son los más viejos de la isla.' },
      { nombre: 'Iglesia de los Remedios', x: 5.6, z: -5, texto: 'La parroquia madre del valle, de comienzos del siglo XVI. Guarda un Cristo de la Salud hecho en México con pasta de caña de maíz.', vista: -1.571 },
      { nombre: 'Ayuntamiento', x: -11, z: 0.25, texto: 'Casas consistoriales de 1945, en estilo regionalista: balcones de madera bajo aleros de teja, cantería oscura y un ajimez.', vista: 1.571 },
      { nombre: 'Calle Real', x: -8.6, z: 23.3, texto: 'La calle Real sale de la plaza entre balcones de madera. «La Ciudad en el Museo» cuelga arte contemporáneo en las fachadas del casco.', vista: -1.2 },
      { nombre: 'Cumbres de la Caldera', x: 19, z: -11, texto: 'Al norte, la pared de la Caldera de Taburiente, parque nacional desde 1954. A su derecha, el pico Bejenado, de 1.854 metros.', vista: -1.571 },
      { nombre: 'Mirador del valle', x: -11, z: -36, texto: 'El valle baja al mar entre plataneras tras muros de piedra. El agua de la Caldera regó primero la caña de azúcar y después los plátanos.', vista: 0.15 },
      { nombre: 'Mirador de Tajogaite', x: -18, z: 36, texto: 'Al sur, la Cumbre Vieja. En 2021 se abrió en su ladera el volcán de Tajogaite, y en 85 días su lava cubrió unas 1.200 hectáreas.', vista: 1.8 },
    ],
  },
  // La Gomera, la cumbre. Trazado sobre la ortofoto PNOA y comprimido: el claro de la Laguna Grande
  // al noroeste, el Alto de Garajonay al sur con su mirador, el Contadero en la carretera dorsal y,
  // bosque abajo hacia el nordeste, la ermita de Lourdes de El Cedro. Al norte del claro, el corazón
  // del bosque. Trazado en `sitios/garajonay.ts`.
  garajonay: {
    nombre: 'Parque Nacional de Garajonay',
    isla: 'la-gomera',
    municipio: 'Varios municipios',
    poi: 'garajonay',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'garajonay',
      sinMar: true,
      sinFaroles: true,
      cuesta: { desnivel: 30 },
      bruma: [20, 82],
      palmeras: [],
      suelos: [
        { r: [-34, -8, -12, 6] }, // claro de la Laguna Grande
        { r: [-22, -24, -18.5, -8], y: -1.5, y2: 0 }, // sendero que baja al norte, al corazón del bosque
        { r: [-26, -32, -8, -24], y: -1.5 }, // corazón del bosque
        { r: [-8, -30, 26, -26.5], y: -1.5, y2: -4.5, eje: 'x' }, // sendero de El Cedro, entre barandillas
        { r: [26, -32, 36, -24], y: -4.5 }, // explanada de la ermita de Lourdes
        { r: [30, -24, 33.5, -2], y: -4.5, y2: 2.5 }, // subida de El Cedro al Contadero, junto al arroyo
        { r: [20, -2, 36, 4], y: 2.5 }, // el Contadero
        { r: [-12, -3, 20, 0.5], y: 0, y2: 2.5, eje: 'x' }, // carretera dorsal
        { r: [24, 4, 27.5, 22.5], y: 2.5, y2: 5.5 }, // sendero del Contadero al Alto
        { r: [24, 22.5, 27.5, 26], y: 5.5 }, // su recodo
        { r: [7.5, 22.5, 24, 26], y: 6, y2: 5.5, eje: 'x' }, // último tramo, hasta el mirador
        { r: [0.5, 22.5, 7.5, 29.5], y: 6 }, // mirador del Alto de Garajonay
        { r: [-26, 6, -22.5, 24], y: 0, y2: 3 }, // pista de la Laguna Grande al Alto
        { r: [-26, 24, -22.5, 27.5], y: 3 }, // su recodo
        { r: [-22.5, 24, 0.5, 27.5], y: 3, y2: 6, eje: 'x' }, // subida al mirador
      ],
      vallas: [
        [2.2, 24.2, 5.8, 27.8], // aras del Alto
        [-29.2, 1.2, -25.8, 2.4], // Gara y Jonay
        [-14.4, 2.4, -12.6, 5.4], // coches del aparcamiento
        [-14.4, -7.4, -12.6, -4.4],
        [-12.4, -30.4, -9.6, -27.6], // el til viejo del corazón del bosque
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: -15, z: -1.25 },
    rincones: [
      {
        nombre: 'La maestra silbadora',
        npc: 'maestra-silbo',
        x: -22.6,
        z: -6.4,
        texto: 'Una maestra de silbo gomero espera a la entrada del sendero, con los dedos listos para silbar.',
      },
      {
        nombre: 'Laguna Grande',
        x: -29,
        z: -0.5,
        texto: 'El gran claro del parque, rodeado de bosque. Cuando llueve fuerte se encharca y vuelve a ser la laguna que le da nombre.',
      },
      {
        nombre: 'Gara y Jonay',
        x: -27.5,
        z: 3.6,
        texto: 'Se cuenta que Gara, princesa gomera, y Jonay, príncipe de Tenerife, se amaron contra los suyos y prefirieron morir juntos en la cumbre.',
      },
      {
        nombre: 'Corazón del bosque',
        poi: 'corazon-garajonay',
        x: -14,
        z: -27,
        texto: 'Tiles y viñátigos forrados de musgo y helechos hasta la cintura. Bosques de laurel así cubrían el sur de Europa hace millones de años.',
      },
      {
        nombre: 'Sendero de El Cedro',
        x: 8,
        z: -28.25,
        texto: 'La niebla del alisio se queda prendida en las hojas y gotea: es la lluvia horizontal que da de beber al bosque.',
      },
      {
        nombre: 'Ermita de Lourdes',
        x: 31,
        z: -29,
        texto: 'Una ermita blanca en medio del bosque de El Cedro, con la puerta verde y una espadaña con su campana.',
        vista: -0.36,
      },
      {
        nombre: 'Arroyo de El Cedro',
        x: 33.4,
        z: -14,
        texto: 'Uno de los pocos arroyos de Canarias con agua casi todo el año. Baja hacia Hermigua y se despeña en el chorro de El Cedro.',
        vista: -1.1,
      },
      {
        nombre: 'El Contadero',
        x: 28,
        z: 1,
        texto: 'Un cruce de caminos: de aquí sube el sendero al Alto de Garajonay y baja, bosque adentro, el que lleva a El Cedro.',
      },
      {
        nombre: 'Alto de Garajonay',
        x: 4,
        z: 23.2,
        texto: 'El techo de La Gomera, a 1.487 metros. Los días claros se ve el Teide sobre el mar de nubes y, al otro lado, La Palma y El Hierro.',
        vista: -1.28,
      },
      {
        nombre: 'Aras del Alto',
        x: 4,
        z: 28.8,
        texto: 'En la cima se han hallado aras donde los antiguos gomeros quemaban ofrendas. Los arqueólogos creen que fue el gran santuario de la isla.',
      },
    ],
  },
  // Gran Canaria, medianías del norte. La basílica del Pino con su Torre Amarilla y la plaza, la calle
  // Real de la Plaza con sus balcones y, comprimidas en los bordes, la Fuente Agria con la planta de
  // Aguas de Teror (al oeste, abajo en el barranco), la Finca de Osorio con su laurisilva (al norte,
  // arriba) y la fábrica de Donuts de la carretera de El Hoyo (al este). La cámara mira al norte, a la
  // fachada de la basílica. El modelo está en `src/puerto/sitios/teror.ts`.
  teror: {
    nombre: 'Teror',
    isla: 'gran-canaria',
    municipio: 'Teror',
    poi: 'teror',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'teror',
      sinMar: true,
      cuesta: { desnivel: 16, picado: 0.42 },
      bruma: [34, 150],
      foco: [2, -12],
      palmeras: [],
      suelos: [
        { r: [-12, 0, 12, 14] }, // plaza de Nuestra Señora del Pino
        { r: [12, 9.5, 44, 13] }, // calle Real de la Plaza
        { r: [44, 8, 56, 14] }, // carretera de El Hoyo, ante la fábrica de Donuts
        { r: [-32, 9.5, -12, 13], y: -3, y2: 0, eje: 'x' }, // bajada al barranco
        { r: [-46, 3, -32, 16], y: -3 }, // explanada de la Fuente Agria
        { r: [-12, -30, -8.5, 0], y: 2.5, y2: 0 }, // callejón que sube a Osorio
        { r: [-30, -44, 12, -30], y: 2.5 }, // Finca de Osorio: jardín y linde del bosque
      ],
      vallas: [
        [-9.5, 3.5, -8.5, 4.5], // árboles de la plaza
        [8.5, 3.5, 9.5, 4.5],
        [-9.5, 10, -8.5, 11],
        [8.5, 10, 9.5, 11],
        [-6.5, -42, -1.5, -34], // parterres del jardín de Osorio
        [1.5, -42, 6.5, -34],
        [-23, -37, -22, -36], // laureles al borde del sendero
        [-28, -43, -27, -42],
        [51.9, 10.8, 55.2, 13.6], // furgonetas de reparto
        [51, 7.9, 57, 8.4], // muelles de carga de la fábrica
        [-6.6, 0, 6.6, 0.75], // fachada de la basílica
        [-6.8, 6.4, -6.2, 8], // bancos de la plaza
        [6.2, 6.4, 6.8, 8],
        [-41, 2.9, -34.8, 4.2], // pilar de la Fuente Agria y sus garrafas
        [-42.8, 14.2, -41.2, 14.8], // bancos de la explanada
        [-35.8, 14.2, -34.2, 14.8],
        [-1.1, -33.6, 1.1, -31.4], // fuente del jardín de Osorio
        [-8.8, -43.8, -7.2, -43.2], // bancos del jardín
        [7.2, -43.8, 8.8, -43.2],
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: 0, z: 12 },
    rincones: [
      { nombre: 'Plaza del Pino', x: 0, z: 7.5, texto: 'Cada 8 de septiembre, fiesta de la Virgen del Pino, patrona de Gran Canaria, esta plaza se llena de peregrinos llegados a pie.' },
      { nombre: 'Basílica del Pino', x: -2, z: 1, texto: 'Se levantó entre 1760 y 1767. Se cuenta que la Virgen se apareció aquí, sobre un pino, en 1481.' },
      { nombre: 'Torre Amarilla', x: 8.5, z: 1, texto: 'La llaman así por el color de su piedra. Se inauguró en 1708 y es de lo poco que queda del templo anterior.' },
      { nombre: 'Casa de los Patronos', x: 15.5, z: 10, texto: 'Casa solariega junto a la basílica, con patio y balcones de madera. Hoy es la casa museo de los patronos de la Virgen.' },
      { nombre: 'Calle Real de la Plaza', x: 27, z: 11.25, texto: 'Calle empedrada de casas antiguas con balcones de madera tallada. Es una de las imágenes más conocidas de la isla.' },
      { nombre: 'Fábrica de chorizo', x: 36, z: 10, texto: 'Teror es famoso por su chorizo, un embutido blando que se unta en el pan. Lo hay rojo, con pimentón, y blanco, sin él.' },
      { nombre: 'Fábrica de Donuts', x: 50, z: 9.5, texto: 'En Teror hay una fábrica de Donuts. Cada mañana salen de ella las furgonetas que los reparten por la isla.' },
      { nombre: 'Fuente Agria', x: -38, z: 5, texto: 'Un manantial de agua agria, con burbujas naturales. Abastece al pueblo desde hace siglos y aún hay quien viene a llenar garrafas.' },
      { nombre: 'Aguas de Teror', x: -44, z: 10, texto: 'La planta embotelladora. Desde 1982, una empresa municipal envasa y vende el agua de la Fuente Agria.' },
      { nombre: 'Finca de Osorio', x: 0, z: -43, texto: 'Es del Cabildo desde 1981. Tiene una casona señorial rodeada de jardines y de bosque.' },
      { nombre: 'Laurisilva de Osorio', x: -26, z: -38, texto: 'Un resto de la laurisilva que cubría el norte de la isla: sobre todo laureles, con algún barbusano y brezos.' },
    ],
  },
  // Tenerife, el puerto del sur: el muelle largo de los ferris a La Gomera, La Palma y El Hierro, la
  // dársena de los pescadores, la playa de Los Cristianos con su paseo, la iglesia del Carmen y, al
  // oeste del muelle, la playa de Las Vistas. Detrás, la montaña Chayofita; al este, la de Guaza.
  // Trazado en `src/puerto/sitios/los-cristianos.ts`.
  'los-cristianos': {
    nombre: 'Los Cristianos',
    isla: 'tenerife',
    municipio: 'Arona',
    poi: 'tf-los-cristianos',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'los-cristianos',
      estilo: 'blanca',
      bruma: [60, 190],
      // El mar abierto mira al suroeste: por allí, sobre el océano, asoma La Gomera.
      marAbierto: -0.4,
      costa: 5,
      foco: [2, 6],
      palmeras: [
        [4.2, 0.1, 4.2],
        [12, 0.1, 4.6],
        [19, 0.1, 4],
        [25, 0.1, 4.4],
        [8, -4, 4.8],
        [14.2, -4, 4.3],
        [-9, -4.9, 4.2],
        [-17, -4.9, 4.6],
        [-24, -4.9, 4],
        [-5.4, -3.6, 4.4],
        [28.4, 6, 4.2],
      ],
      suelos: [
        { r: [-6, -4.5, 1.5, 9] }, // explanada del puerto
        { r: [-3.5, 9, 1.5, 28] }, // muelle del ferry
        { r: [1.5, -2.5, 29, 0.5] }, // paseo del puerto y de la playa
        { r: [8, 0.5, 9.5, 10] }, // muelle de los pescadores
        { r: [5.5, 8.6, 9.5, 10] }, // su morro
        { r: [9.8, 0.5, 22, 5.5], y: 0, y2: -0.85 }, // playa de Los Cristianos
        { r: [7, -9.5, 15, -2.5] }, // plaza del Carmen
        { r: [26, 0.5, 29, 13] }, // paseo de levante, al pie de Guaza
        { r: [26, 13, 33, 15.5] }, // mirador de Guaza
        { r: [-28, -7, -4, -4.5] }, // paseo de Las Vistas
        { r: [-26, -4.5, -6.5, 1], y: 0, y2: -0.85 }, // playa de Las Vistas
      ],
      vallas: [
        [3.8, -0.3, 4.6, 0.5], // alcorques de las palmeras del paseo
        [11.6, -0.3, 12.4, 0.5],
        [18.6, -0.3, 19.4, 0.5],
        [24.6, -0.3, 25.4, 0.5],
        [7.6, -4.4, 8.4, -3.6], // y de la plaza
        [13.8, -4.4, 14.6, -3.6],
        [-9.4, -5.3, -8.6, -4.5], // y de Las Vistas
        [-17.4, -5.3, -16.6, -4.5],
        [-24.4, -5.3, -23.6, -4.5],
        [-5.8, -4, -5, -3.2],
        [28, 5.6, 28.8, 6.4],
        [-1.2, 7.2, 0.6, 8.2], // taquillas de las navieras
      ],
    },
    salidas: { mar: 'ferry' },
    casas: [
      casa('Estación marítima', -3, 3, 6, 2.9, 3.4, '#2a5f9e'),
      casa('Casa de los pescadores', 5.5, -4.2, 3.6, 2.7, 3, '#2f6e3b'),
      casa('Restaurante del paseo', 18.5, -4.2, 3.6, 3.4, 3, '#2a5f9e'),
      casa('Apartamentos de la playa', 23.5, -4.4, 4.2, 5.1, 3.4, '#6b4a32'),
      casa('Heladería de Las Vistas', -11, -8.5, 3.4, 2.7, 3, '#2f6e3b'),
      casa('Hotel de Las Vistas', -20, -8.8, 5, 5.1, 3.4, '#2a5f9e'),
      casa('Kiosco del mirador', 32, 11, 3, 2.7, 3, '#2f6e3b'),
    ],
    inicio: { x: -1, z: 6.5 },
    embarcadero: { x: 0.8, z: 19.5 },
    rincones: [
      {
        nombre: 'Muelle del ferry',
        x: 0.8,
        z: 22,
        texto: 'De aquí salen los ferris a La Gomera, La Palma y El Hierro. La línea diaria a San Sebastián de La Gomera empezó en 1975.',
        vista: -0.4,
      },
      {
        nombre: 'Mural del dique',
        x: -2.9,
        z: 14,
        texto: 'El muro del dique luce un mural de más de 2.500 metros cuadrados con peces, algas y otros seres del fondo del mar.',
        vista: -1.57,
      },
      {
        nombre: 'La Gomera en el horizonte',
        x: -2,
        z: 27.2,
        texto: 'Al oeste, a unos cuarenta kilómetros de mar, se alza La Gomera, la isla redonda a la que cruza el ferry cada día.',
        vista: 1.9,
      },
      {
        nombre: 'Muelle de los pescadores',
        x: 7,
        z: 9.3,
        texto: 'Los Cristianos nació como una aldea de pescadores de Arona. Su primer muelle se construyó en 1909.',
      },
      {
        nombre: 'Playa de Los Cristianos',
        x: 16,
        z: 2.5,
        texto: 'Arena dorada al abrigo del puerto. Los primeros turistas, sobre todo suecos, llegaron en el siglo XX atraídos por el clima.',
      },
      {
        nombre: 'Iglesia del Carmen',
        x: 11,
        z: -8.6,
        texto: 'Blanca, con soportal de arcos y torre del reloj. Se inauguró en 1990 donde estuvo la ermita de 1924, dedicada a la Virgen del Carmen.',
        vista: 0,
      },
      {
        nombre: 'Montaña Chayofita',
        x: -7.5,
        z: -5.8,
        texto: 'Un viejo cono volcánico que quedó en medio del pueblo, rodeado de casas. Por su ladera sube un sendero hasta la cima.',
        vista: -0.3,
      },
      {
        nombre: 'Playa de Las Vistas',
        x: -16,
        z: -2,
        texto: 'Una playa artificial de arena clara, al abrigo de sus diques. Une Los Cristianos con Playa de las Américas.',
        vista: 0.9,
      },
      {
        nombre: 'Montaña de Guaza',
        x: 31,
        z: 14.3,
        texto: 'Un antiguo volcán de más de 400 metros cierra la bahía por el este. Es Monumento Natural y la cruzan varios senderos.',
        vista: -1.57,
      },
    ],
  },
  // Fuerteventura, costa oeste de Pájara. El caserío de pescadores en la boca del barranco de Ajuy,
  // la playa de arena negra del Puerto de la Peña y, al norte, el sendero que sube por el acantilado
  // blanco, pasa junto a los hornos de cal y baja por una escalera a la Caleta Negra, donde se abren
  // las cuevas. Trazado sobre la ortofoto PNOA, girado para que el mar quede delante (el norte real
  // apunta a −x y el oeste a +z) y comprimido: de la playa a las cuevas hay unos 500 m.
  // Trazado en `sitios/ajuy.ts`.
  ajuy: {
    nombre: 'Ajuy',
    isla: 'fuerteventura',
    municipio: 'Pájara',
    poi: 'ajuy',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'ajuy',
      estilo: 'blanca',
      costa: 6,
      cuesta: { desnivel: 2, picado: 0.46 },
      foco: [-10, 0],
      palmeras: [
        [13.4, -14.2, 4.6],
        [18.4, -4.6, 4.2],
      ],
      suelos: [
        { r: [8, -1.5, 29, 5.5], y: 0, y2: -0.55 }, // playa de arena negra, que baja hacia el agua
        { r: [8, -4, 30, -1.5] }, // paseo frente a la playa
        { r: [14.5, -17, 17.5, -4] }, // calle que sube del paseo a la carretera
        { r: [8, -9.6, 28, -8.1] }, // calle trasera
        { r: [-4, -3.5, 8, 0.5], y: 4.5, y2: 0, eje: 'x' }, // escalones que suben al acantilado blanco
        { r: [-30, -1, -4, 2.5], y: 4.5 }, // sendero por lo alto del acantilado
        { r: [-9, 2, -4, 6], y: 4.5 }, // mirador sobre la playa
        { r: [-38, -1, -30, 1.5], y: 0.3, y2: 4.5, eje: 'x' }, // escalera de la Caleta Negra
        { r: [-48, -3, -38, 1.5], y: 0.3 }, // rasa al pie de las cuevas
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: 16, z: -15 },
    rincones: [
      {
        nombre: 'Playa de Ajuy',
        x: 18,
        z: 3,
        texto: 'Arena negra en la boca del barranco. Se cuenta que por esta costa desembarcó Jean de Béthencourt en 1402.',
      },
      {
        nombre: 'Puerto de la Peña',
        x: 9.5,
        z: 2.5,
        texto: 'Fue el puerto de Betancuria, la antigua capital. Hoy las barcas de los pescadores se varan en la arena.',
        vista: -0.5,
      },
      {
        nombre: 'Caserío de Ajuy',
        x: 16,
        z: -8.8,
        texto: 'Unas pocas casas blancas de pescadores y restaurantes de pescado, mirando a la playa.',
      },
      {
        nombre: 'Mirador de la Peña',
        x: -6.5,
        z: 4.5,
        texto: 'La roca blanca son arenas de antiguas playas y dunas, hoy piedra, con conchas fósiles. De ella se sacaba la cal.',
        vista: 0.6,
      },
      {
        nombre: 'Hornos de cal',
        x: -16,
        z: 2,
        texto: 'Aquí se cocía la piedra caliza. La cal salía por mar, sobre todo hacia Gran Canaria, hasta el siglo XIX.',
        vista: 0.3,
      },
      {
        nombre: 'Escalera de la Caleta Negra',
        x: -31,
        z: 0.2,
        texto: 'Los peldaños bajan por el acantilado hasta la Caleta Negra, una cala de roca oscura donde rompe el Atlántico.',
        vista: 0.8,
      },
      {
        nombre: 'Cuevas de Ajuy',
        x: -44,
        z: -1.8,
        texto: 'Grandes cuevas que el mar abrió en la roca más blanda. Dentro no hay luz: se entra con linterna y con marea baja.',
        vista: -0.35,
      },
      {
        nombre: 'Las rocas más antiguas',
        x: -39.5,
        z: 0.8,
        texto: 'Estas capas fueron fondo del Atlántico hace más de 100 millones de años y subieron con la isla: son las rocas más antiguas de Canarias.',
        vista: -0.7,
      },
    ],
  },
  // Tenerife, Las Cañadas del Teide: el suelo de la caldera, a unos 2.100 metros, con los Roques de
  // García, el Llano de Ucanca, el Parador y la ermita de las Nieves junto a la TF-21. Trazado sobre la
  // ortofoto PNOA y OpenStreetMap, girado para que la cámara mire de entrada al Teide (−z apunta al
  // nornoroeste) y comprimido: una unidad son unos 16 m. El Teide y Pico Viejo, a más de 4 km, se han
  // acercado para que dominen la vista. Trazado en `sitios/canadas.ts`.
  canadas: {
    nombre: 'Las Cañadas del Teide',
    isla: 'tenerife',
    municipio: 'La Orotava',
    poi: 'canadas',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'canadas',
      sinMar: true,
      sinFaroles: true,
      cumbre: true,
      cuesta: { desnivel: 16, picado: 0.12 },
      bruma: [80, 260],
      foco: [4, -8],
      palmeras: [],
      suelos: [
        { r: [-4, -3, 4, 3] }, // mirador de La Ruleta, junto a la rotonda
        { r: [4, -1, 14, 3] }, // aparcamiento de los Roques, hasta la TF-21
        { r: [14, -1, 30, 12] }, // explanada del Parador y de la ermita
        { r: [3, -30, 6, -3] }, // sendero de los Roques, por el este
        { r: [-14, -33, 6, -30] }, // recodo norte, al pie de las coladas
        { r: [-14, -30, -11, 4], y: 0, y2: -3 }, // sendero del oeste, que baja junto a La Catedral
        { r: [-24, 4, -8, 10], y: -3 }, // mirador del Llano de Ucanca
        { r: [-8, 1, -4, 5], y: -3, y2: 0, eje: 'x' }, // escalones de vuelta a La Ruleta
      ],
      vallas: [
        [-1.1, -1.6, 1.1, 0.6], // isleta de la rotonda
        [5.3, -1, 6.7, -0.2], // coches aparcados
        [7.8, -1, 9.2, -0.2],
        [10.3, -1, 11.7, -0.2],
        [19.6, -1, 29.4, 3.6], // Parador
        [15.3, 5.8, 17.7, 9.2], // ermita de las Nieves
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: 0, z: 2 },
    rincones: [
      {
        nombre: 'Mirador de La Ruleta',
        x: -2.5,
        z: -2,
        vista: -0.37,
        texto: 'Tras los Roques de García se alza el Teide, el pico más alto de España, con más de 3.700 metros.',
      },
      {
        nombre: 'Roque Cinchado',
        x: 4.5,
        z: -8,
        vista: 0.1,
        texto: 'Lo llaman Árbol de Piedra o Dedo de Dios. Su base, de roca más blanda, se gasta antes que la cabeza.',
      },
      {
        nombre: 'Tajinastes rojos',
        x: 4.5,
        z: -20,
        vista: -1.2,
        texto: 'En primavera el tajinaste rojo levanta espigas de flores de hasta tres metros. Solo crece en las cumbres de Tenerife y La Palma.',
      },
      {
        nombre: 'Coladas y Pico Viejo',
        x: -6,
        z: -31.5,
        vista: 0.33,
        texto: 'A la izquierda del Teide, Pico Viejo y su gran cráter. En 1798 se abrieron en su ladera las Narices del Teide.',
      },
      {
        nombre: 'La Catedral',
        x: -12.5,
        z: -14,
        vista: 1.57,
        texto: 'La Catedral es el mayor de los Roques de García. Sus paredes verticales rematadas en agujas le dan el nombre.',
      },
      {
        nombre: 'Llano de Ucanca',
        x: -20,
        z: 7,
        vista: 1.77,
        texto: 'Una llanura de arena y grava que el agua arrastra desde las paredes de la caldera. Tras las lluvias fuertes puede encharcarse.',
      },
      {
        nombre: 'Carretera TF-21',
        x: 13,
        z: 1,
        vista: -0.76,
        texto: 'La TF-21 cruza Las Cañadas. Hacia el norte sube a la base del teleférico, que lleva casi hasta la cima del Teide.',
      },
      {
        nombre: 'Parador de Las Cañadas',
        x: 24,
        z: 6,
        vista: 0,
        texto: 'El Parador es el único hotel dentro del parque nacional. A su lado, el centro de visitantes de Cañada Blanca.',
      },
      {
        nombre: 'Ermita de las Nieves',
        x: 16.5,
        z: 10.5,
        vista: 0,
        texto: 'Pequeña ermita de una sola nave, dedicada a la Virgen de las Nieves. Se tiene por el templo a más altura de España.',
      },
    ],
  },
  // Fuerteventura, la capital. Trazado sobre la ortofoto PNOA y girado para que el Atlántico, que aquí
  // queda al este, caiga en +z: el norte va hacia +x. El muelle grande con el ferry, el puerto deportivo,
  // la avenida marítima con sus esculturas, la iglesia del Rosario con la Casa Museo Unamuno y el
  // Cabildo, la plaza de Las Cabras y, al sur, Playa Chica. Trazado en `sitios/puerto-del-rosario.ts`.
  'puerto-del-rosario': {
    nombre: 'Puerto del Rosario',
    isla: 'fuerteventura',
    municipio: 'Puerto del Rosario',
    poi: 'fv-puerto-rosario',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'puerto-del-rosario',
      estilo: 'blanca',
      bruma: [60, 190],
      horizonte: 20, // el llano majorero: los montes pintados quedan tras las lomas
      foco: [0, -2],
      palmeras: [
        [20.6, -8.6, 4.4],
        [20.6, -1, 4],
        [20.6, 6.5, 4.6],
        [16, -9.2, 3.8],
        [9.2, -9.2, 4.2],
        [-1, -12.6, 4],
        [-5.6, -15, 4.4],
        [-5.6, -21, 3.9],
        [39.4, -6.6, 4.2],
        [25.6, -6.6, 3.8],
      ],
      suelos: [
        { r: [-34, 11, 30, 20] }, // muelle grande, el del ferry
        { r: [20, -9.5, 25, 11.5] }, // avenida del puerto, al pie del muelle
        { r: [1, -9.5, 25, -6] }, // avenida marítima, frente al puerto deportivo
        { r: [13, -13.5, 40, -9.5] }, // calle peatonal de la iglesia y el Cabildo
        { r: [25, -9.5, 40, -6] }, // plaza del Ayuntamiento
        { r: [-7, -9, 1, -2.5] }, // explanada del muelle chico
        { r: [-20, -3, -7, -1] }, // muelle chico
        { r: [-11, -13, 3, -9] }, // paseo hacia Playa Chica
        { r: [-11, -27, -5, -13] }, // plaza sobre la playa
        { r: [-20, -17, -11, -14] }, // dique de Playa Chica
        { r: [-32, -27, -11, -25] }, // paseo tras la playa
        { r: [-31, -25, -11, -18.5], y: 0, y2: -0.85 }, // Playa Chica
      ],
      vallas: [
        [-11.3, -24.9, -10.9, -18.4], // muro entre la plaza y la arena
        [33.5, -9.4, 36.5, -7.4], // rocas de Las Cabras
        [22.9, -13.1, 23.5, -12.5], // estatua de Unamuno
        [24.5, -13.1, 25.7, -11.9], // estatua de Velázquez Cabrera
        [14.3, -11.4, 15.1, -10.6], // el baifo de bronce
        [23.6, -2.6, 24.6, -1.6], // esculturas de la avenida
        [23.6, 1.6, 24.6, 2.6],
        [20.4, 4.4, 21.4, 5.4],
        [-18.6, -16.8, -13.4, -15.6], // esqueleto del rorcual
        [-33, 15, -20, 19.5], // contenedores
        [25.2, -13.5, 27.6, -13.1], // muretes del atrio de la iglesia
        [30.4, -13.5, 32.8, -13.1],
        [20.2, -8.9, 21, -8.3], // alcorques de las palmeras
        [20.2, -1.3, 21, -0.7],
        [20.2, 6.2, 21, 6.8],
        [39, -6.9, 39.8, -6.1],
        [25.2, -6.9, 26, -6.1],
        [-1.4, -12.9, -0.6, -12.1],
        [-6, -15.4, -5.2, -14.6],
        [-6, -21.4, -5.2, -20.6],
        [15.6, -9.6, 16.4, -8.8],
        [8.8, -9.6, 9.6, -8.8],
      ],
    },
    salidas: { mar: 'ferry' },
    casas: [
      casa('Estación marítima', 14, 16.3, 7, 3.2, 3.4, '#2a5f9e'),
      casa('Casa Museo Unamuno', 22, -15.3, 4.4, 2.5, 3.6, '#2f5a3a'),
      casa('Cabildo de Fuerteventura', 16.6, -15.5, 5.2, 4.4, 4, '#5d6670'),
      casa('Ayuntamiento', 37, -15.5, 5.4, 4.4, 4, '#5d6670'),
      casa('Heladería del paseo', 4.6, -11.3, 3.2, 2.7, 3.6, '#2f6e3b'),
      casa('Bar de la avenida', 8.1, -11.3, 3.4, 4.4, 3.6, '#6b4a32'),
      casa('Librería', 11.5, -11.3, 2.8, 3.4, 3.6, '#2a5f9e'),
      casa('Casa del paseo', -2.6, -14.8, 3.4, 3.4, 3.6, '#2f6e3b'),
      casa('Restaurante de la playa', 1.4, -14.8, 3.4, 2.7, 3.6, '#2a5f9e'),
      casa('Casa de la playa', -15.5, -28.8, 3.6, 3.4, 3.6, '#2f6e3b'),
      casa('Kiosco de Playa Chica', -27, -28.8, 3.4, 2.7, 3.6, '#2a5f9e'),
    ],
    inicio: { x: 22.5, z: -4 },
    embarcadero: { x: -26, z: 12 },
    rincones: [
      {
        nombre: 'Muelle de los ferris',
        x: -21,
        z: 12.4,
        texto: 'Aquí atracan los ferris que unen la capital de Fuerteventura con Las Palmas de Gran Canaria. El puerto mueve sobre todo mercancías.',
      },
      {
        nombre: 'Parque escultórico',
        x: 22.5,
        z: 0,
        texto: 'Desde 2001, un simposio de escultura deja cada año obras nuevas en la ciudad. Hay esculturas por calles, plazas y paseos.',
      },
      {
        nombre: 'Puerto deportivo',
        x: 8,
        z: -6.6,
        texto: 'Veleros y barcas de pesca amarrados a los pantalanes, al abrigo del muelle grande.',
      },
      {
        nombre: 'Las Cabras',
        x: 35,
        z: -6.6,
        texto: 'Cabras de bronce de Emiliano Hernández. Recuerdan el antiguo nombre de la ciudad, Puerto de Cabras, que se cambió en 1956.',
      },
      {
        nombre: 'Iglesia de Nuestra Señora del Rosario',
        x: 29,
        z: -11.6,
        texto: 'Se empezó a levantar en 1824. Tiene una sola nave y una torre blanca con reloj y dos campanas.',
      },
      {
        nombre: 'Casa Museo Unamuno',
        x: 22,
        z: -11.6,
        texto: 'Era el hotel Fuerteventura. Aquí vivió Miguel de Unamuno su destierro, de marzo a julio de 1924. Hoy es su casa museo.',
      },
      {
        nombre: 'Velázquez Cabrera',
        x: 25.1,
        z: -11.2,
        texto: 'Manuel Velázquez Cabrera, sentado en bronce. Este majorero de Tiscamanita impulsó la creación de los cabildos insulares.',
      },
      {
        nombre: 'Playa Chica',
        x: -20,
        z: -23.6,
        texto: 'Playa Chica, o de Los Pozos: arena dorada al abrigo de dos diques, con el agua casi siempre en calma.',
      },
      {
        nombre: 'Esqueleto de rorcual',
        x: -16,
        z: -14.6,
        texto: 'El esqueleto de un rorcual tropical, una ballena que vive en aguas canarias, expuesto al aire libre junto al mar.',
      },
      {
        nombre: 'Hornos de cal',
        x: -21,
        z: -26,
        texto: 'Los hornos de cal de la familia Morales. En ellos se cocía la piedra caliza para sacar cal, con la que se encalaba y se construía.',
      },
    ],
  },
  // Fuerteventura, el interior. Pueblo de Pájara trazado sobre la ortofoto PNOA y OpenStreetMap: la
  // plaza de Nuestra Señora de Regla con su noria y sus laureles de Indias, la iglesia de dos naves a
  // levante con la portada labrada mirando a la plaza, el Ayuntamiento al norte y, más allá, el
  // barranco de palmeras; la calle principal al sur, entre casas bajas, y lomas peladas alrededor.
  // Trazado en `sitios/pajara.ts`.
  pajara: {
    nombre: 'Pájara',
    isla: 'fuerteventura',
    municipio: 'Pájara',
    poi: 'pajara',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'pajara',
      sinMar: true,
      bruma: [60, 175],
      horizonte: 26,
      palmeras: [
        [-11, 6, 6.4], // esquina de la plaza
        [14.6, 6.2, 6],
        [-10.6, -9.4, 5.8], // junto al Ayuntamiento
      ],
      suelos: [
        { r: [-12, -10.5, 16, 7] }, // plaza de Nuestra Señora de Regla, con el atrio de la iglesia
        { r: [16, 0.6, 34, 7] }, // paseo de los laureles, al sur de la iglesia
        { r: [-44, 7, 52, 11] }, // calle principal
        { r: [34, -24, 38, 7] }, // calle del barranco, al este de la iglesia
        { r: [-15, -24, -12, 7] }, // callejón del barranco, al oeste de la plaza
        { r: [-44, -24, 52, -20] }, // paseo del barranco
        { r: [-5, 11, -2, 25] }, // calle que baja al casco
        { r: [-34, 22, 24, 25] }, // calle traviesa
      ],
      vallas: [
        [-2.2, -1.6, 2.2, 1.6], // la noria y su pozo
        [-9.5, -7, -7.5, -5], // arriates de los laureles
        [8.6, -10.3, 10.6, -8.3],
        [-10, 0, -8, 2],
        [9, 4, 11, 6],
        [18.5, 3.6, 20.5, 5.6],
        [24.5, 2.4, 26.5, 4.4],
        [30.2, 3.6, 32.2, 5.6],
        [-4.9, -2.4, -4.1, -1.6], // cícadas en macetas
        [4.1, -2.4, 4.9, -1.6],
        [-2.6, -4.6, -1.8, -3.8],
        [1.8, -4.6, 2.6, -3.8],
        [15.6, -4.9, 16, -4.1], // contrafuerte entre las naves
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: 6, z: 4.5 },
    rincones: [
      { nombre: 'Iglesia de Nuestra Señora de Regla', x: 11, z: -2.5, texto: 'Dos naves encaladas con tejado de teja y una torre blanca. Se levantó entre finales del siglo XVII y comienzos del XVIII.', vista: -1.1 },
      { nombre: 'Portada labrada', x: 13.6, z: -6.75, texto: 'Piedra labrada con soles, serpientes, aves y cabezas con plumas. Hay quien ve en ella influencia azteca; otros, grabados europeos.', vista: -1.3 },
      { nombre: 'La noria', x: 0, z: 3.2, texto: 'Una noria antigua sobre su pozo. Un camello o un burro, dando vueltas, hacía girar la rueda que subía el agua en cangilones.' },
      { nombre: 'Plaza de Nuestra Señora de Regla', x: -6, z: 1.5, texto: 'La plaza del pueblo, a la sombra de grandes laureles de Indias, entre la iglesia y el Ayuntamiento.' },
      { nombre: 'Ayuntamiento de Pájara', x: -2, z: -9.4, texto: 'Pájara es el municipio más extenso de Canarias: va desde estas lomas del interior hasta la punta de Jandía.' },
      { nombre: 'Barranco de Pájara', x: 5, z: -22, texto: 'El barranco pasa junto al pueblo, entre palmeras. Casi siempre está seco: solo lleva agua cuando llueve fuerte.' },
      { nombre: 'Casas del casco', x: -30, z: 9, texto: 'Casas bajas, encaladas o pintadas de ocre, casi todas de azotea. Algunas lucen esquinas y marcos de piedra.' },
      { nombre: 'Lomas peladas', x: -3.5, z: 23.5, texto: 'Lomas pardas y desnudas cierran el valle. El pueblo está en el interior de la isla, a unos 200 metros de altitud.', vista: 3.1 },
    ],
  },
  // Tenerife, la Isla Baja. Villa de Garachico trazada sobre la ortofoto PNOA y OpenStreetMap, girada
  // para que el mar abierto quede al norte, delante de la cámara (+z), y el oeste a la derecha (+x):
  // el castillo de San Miguel y El Caletón junto a la avenida, el muelle al oeste, la plaza de la
  // Libertad con Santa Ana y San Francisco, la calle de balcones que baja a la Puerta de Tierra y,
  // detrás, el risco con la colada de 1706. Trazado en `sitios/garachico.ts`.
  garachico: {
    nombre: 'Garachico',
    isla: 'tenerife',
    municipio: 'Garachico',
    poi: 'garachico',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'garachico',
      cuesta: { desnivel: 0, picado: 0.46 },
      costa: 19,
      foco: [-12, -6],
      bruma: [60, 190],
      palmeras: [
        // Avenida junto al Caletón y explanada del castillo.
        [-6.6, -9, 4.6],
        [-6.6, 6, 4.2],
        [-2.4, -9.8, 4],
        [6.8, -10, 4.8],
        // Plaza de la Libertad y glorieta de San Francisco.
        [-28.4, 5.4, 5],
        [-19.6, -3.4, 4.4],
        [-30.3, -11.4, 4.6],
        // Avenida de la costa norte.
        [-12, 16.4, 4.4],
        [-22, 16.4, 4.8],
        [-38, 16.4, 4.2],
        [-48, 16.4, 4.6],
        // Parque de la Puerta de Tierra.
        [-6.8, -32.4, 4.8],
      ],
      suelos: [
        { r: [-13, -13, 16, -10.5] }, // avenida del oeste, del muelle a la calle de balcones
        { r: [-6, -10.5, -3, 20] }, // avenida junto al Caletón
        { r: [-52, 17, -3, 20] }, // avenida de la costa norte
        { r: [-3, -10.5, 7.5, -7.2] }, // explanada del castillo
        { r: [-3, 0.5, 7.5, 2.5] }, // pasarela del Caletón, al norte del castillo
        { r: [5.5, -7.2, 7.5, 15] }, // pasarela sobre la lava, junto al mar
        { r: [-3, 13, 7.5, 15] }, // pasarela del norte, de vuelta a la avenida
        { r: [13.5, -10.5, 16.5, 2] }, // muelle
        { r: [-19, -1, -6, 1.5] }, // calle de la plaza
        { r: [-29, -4, -19, 6] }, // plaza de la Libertad
        { r: [-29, -6.5, -13, -4] }, // costado de Santa Ana
        { r: [-13, -25, -10.5, 1.5] }, // calle de balcones, hasta la Puerta de Tierra
        { r: [-31.5, -12, -29, 17] }, // glorieta de San Francisco
        { r: [-17, -33, -6, -25] }, // parque de la Puerta de Tierra
      ],
      vallas: [
        // Laureles de Indias de la plaza.
        [-27.7, 3.3, -26.7, 4.3],
        [-24.5, 3.3, -23.5, 4.3],
        [-21.3, 3.3, -20.3, 4.3],
        [-27.7, -2.3, -26.7, -1.3],
        [-21.3, -2.3, -20.3, -1.3],
        [-25, -0.6, -23, 1.4], // quiosco
        [-27.9, 0, -27.1, 0.8], // estatua de Simón Bolívar
        // Puerta de Tierra: los dos muros a los lados del arco, y el lagar.
        [-15, -29.3, -12.35, -28.7],
        [-11.15, -29.3, -8.5, -28.7],
        [-16.6, -32.6, -12.1, -30],
        [-15.1, -26.9, -14.1, -25.9], // laureles del jardín
        [-7.9, -27.7, -6.9, -26.7],
        [-9.6, -31, -7.8, -29.2], // parterre
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: -4.5, z: -4 },
    rincones: [
      {
        nombre: 'Castillo de San Miguel',
        x: 2.2,
        z: -8.6,
        texto: 'Fortaleza de planta cuadrada del siglo XVI, de tiempos de Felipe II. Resistió la erupción de 1706, pero perdió el puerto que defendía.',
        vista: 2.7,
      },
      {
        nombre: 'El Caletón',
        x: 6.5,
        z: 7.5,
        texto: 'Piscinas naturales que se formaron cuando la lava de 1706 llegó al mar y se enfrió. Pasarelas y escaleras bajan al agua.',
        vista: 1.2,
      },
      {
        nombre: 'Roque de Garachico',
        x: -26,
        z: 18.5,
        texto: 'El islote frente a la villa es su símbolo. Es monumento natural, refugio de aves marinas, y no se puede desembarcar en él.',
        vista: 3.05,
      },
      {
        nombre: 'Plaza de la Libertad',
        x: -22.5,
        z: 1.2,
        texto: 'El corazón del casco, a la sombra de laureles de Indias. Una estatua de Simón Bolívar recuerda los lazos de la villa con Venezuela.',
        vista: -0.35,
      },
      {
        nombre: 'Iglesia de Santa Ana',
        x: -18.5,
        z: -5.3,
        texto: 'Fundada hacia 1520. La lava de 1706 la dañó y se rehízo en el siglo XVIII. Guarda un Cristo de caña de maíz hecho en México.',
        vista: 0.35,
      },
      {
        nombre: 'Convento de San Francisco',
        x: -30.2,
        z: -2,
        texto: 'Fundado en 1524, tiene dos claustros con galerías de madera de tea. Hoy es la Casa de la Cultura, con biblioteca y museo.',
        vista: 1.25,
      },
      {
        nombre: 'Casas de balcones',
        x: -11.75,
        z: -17.5,
        texto: 'Casas de dos plantas con portadas de piedra y balcones de tea. El casco histórico de Garachico es Bien de Interés Cultural.',
        vista: 0.55,
      },
      {
        nombre: 'Puerta de Tierra',
        x: -11.75,
        z: -27.6,
        texto: 'Por esta puerta pasaban las mercancías del antiguo puerto. La lava lo cubrió en 1706 y hoy la puerta queda en un jardín, lejos del mar.',
        vista: 0.2,
      },
      {
        nombre: 'Colada de 1706',
        x: -8.5,
        z: -32.4,
        texto: 'El 5 de mayo de 1706 bajaron por este risco las coladas del volcán de Trevejo. Sepultaron el puerto y buena parte de la villa; no murió nadie.',
        vista: 0.6,
      },
    ],
  },
  // Tenerife, costa oeste. Puerto deportivo de Los Gigantes trazado sobre la ortofoto PNOA y girado para
  // que el mar abierto del noroeste quede delante (+z): el nordeste real apunta a −x y el suroeste a +x.
  // A la izquierda, la playa de Los Guíos y los acantilados; en medio, la dársena; detrás, el pueblo.
  // Trazado en `sitios/gigantes.ts`.
  'los-gigantes': {
    nombre: 'Los Gigantes',
    isla: 'tenerife',
    municipio: 'Santiago del Teide',
    poi: 'los-gigantes',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'gigantes',
      estilo: 'blanca',
      // El océano abierto, con La Gomera, queda al oeste: delante y a la derecha.
      marAbierto: 0.6,
      bruma: [60, 200],
      foco: [-8, 2],
      palmeras: [
        [-10, -2.6, 4.4],
        [-4, -2.6, 3.8],
        [7, -2.6, 4.6],
        [13, -2.6, 4],
        [17, -1.5, 4.8],
        [20.5, 2.5, 4.2],
        [21.5, -2, 3.8],
      ],
      suelos: [
        { r: [-15, -3.2, 15.5, 2.5] }, // paseo del puerto, ante los soportales
        { r: [-15, 2.5, -11.5, 17.5] }, // muelle de las excursiones
        { r: [12, 2.5, 15.5, 20.5] }, // muelle de poniente
        { r: [-21, 20.5, 15.5, 23.5] }, // dique
        { r: [-24, 19.5, -21, 24] }, // morro del dique
        { r: [-24, -6.5, -15, -2] }, // arena seca de la playa de Los Guíos
        { r: [-24, -2, -15, 1.5], y: 0, y2: -0.7 }, // la arena que baja a la orilla
        { r: [15.5, -3.2, 22, 3.5] }, // explanada de poniente
        { r: [1.5, -8.5, 5, -3.2] }, // pasaje entre los soportales
        { r: [1.5, -24, 5, -8.5], y: 4.5, y2: 0 }, // calle que sube entre los apartamentos
        { r: [-6, -28, 12, -24], y: 4.5 }, // calle alta, ante las terrazas
      ],
      vallas: [
        [-15.3, -2, -15, 1.5], // muro del paseo: la arena queda más baja
      ],
    },
    salidas: {},
    casas: [
      casa('Taquilla de las excursiones', -13.2, -4.6, 3, 2.4, 2.4, '#1f6f9a'),
      casa('Bar de la playa', -20, -8.2, 3.6, 2.6, 2.4, '#2a7f8c'),
    ],
    inicio: { x: -11, z: 0.5 },
    rincones: [
      {
        nombre: 'Playa de Los Guíos',
        x: -19.5,
        z: -3,
        texto: 'Una playa pequeña de arena negra entre el dique del puerto y el pie del acantilado.',
        vista: 1.2,
      },
      {
        nombre: 'Acantilados de Los Gigantes',
        x: -22.5,
        z: 21.8,
        texto: 'Paredes de basalto de 300 a más de 600 metros caen a pico al mar. Se cuenta que los guanches las llamaban Muralla del Infierno.',
        vista: 1.9,
      },
      {
        nombre: 'Muelle de las excursiones',
        x: -13.2,
        z: 13,
        texto: 'De aquí salen los barcos que van a ver calderones y delfines, que viven todo el año frente a esta costa.',
      },
      {
        nombre: 'Dique del puerto',
        x: 4,
        z: 22,
        texto: 'Bloques de hormigón frenan el oleaje del Atlántico. Los días claros se ve La Gomera al oeste, sobre el mar.',
        vista: -1.57,
      },
      {
        nombre: 'Soportales del puerto',
        x: 3.25,
        z: -5.5,
        texto: 'Tiendas y restaurantes bajo los tejados rojos del edificio que cierra la dársena.',
      },
      {
        nombre: 'Calle alta',
        x: 3,
        z: -26,
        texto: 'Los bloques de apartamentos blancos suben en terrazas por la ladera, entre el acantilado y el mar.',
        vista: 0.4,
      },
    ],
  },
  // Tenerife, la capital: la plaza de España con su lago y el Monumento a los Caídos, el Palacio
  // Insular, la Candelaria y la calle del Castillo, la Concepción, el muelle de Ribera con el ferry
  // de Agaete y, hacia el norte, el parque García Sanabria y los montes de Anaga. El Auditorio, que
  // está un kilómetro al sur, se acerca al paseo. Trazado en `src/puerto/sitios/santa-cruz.ts`.
  'santa-cruz': {
    nombre: 'Santa Cruz de Tenerife',
    isla: 'tenerife',
    municipio: 'Santa Cruz de Tenerife',
    poi: 'tf-santa-cruz',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'santa-cruz',
      // La ciudad se extiende tierra adentro: la cámara sigue de cerca al viajero.
      cuesta: { desnivel: 0, picado: 0.5 },
      costa: 9,
      bruma: [60, 190],
      foco: [-2, -6],
      palmeras: SANTA_CRUZ.PALMERAS,
      suelos: SANTA_CRUZ.SUELOS,
      vallas: SANTA_CRUZ.VALLAS,
    },
    salidas: { mar: 'ferry' },
    casas: [],
    inicio: { x: 8, z: 0.5 },
    embarcadero: { x: 17, z: 12.2 },
    rincones: [
      {
        nombre: 'Plaza de España',
        x: 7.4,
        z: -2,
        texto: 'La gran plaza abierta al puerto, con su lago redondo. Bajo ella se conservan restos del castillo de San Cristóbal.',
        vista: 1.2,
      },
      {
        nombre: 'Monumento a los Caídos',
        x: -6,
        z: 1,
        texto: 'Torre de piedra de unos 25 metros, de 1947, dedicada a los muertos de un bando de la Guerra Civil. Hoy se debate qué hacer con ella.',
        vista: 0,
      },
      {
        nombre: 'Palacio Insular',
        x: -8.3,
        z: -6.5,
        texto: 'La sede del Cabildo, obra de José Enrique Marrero Regalado, levantada entre 1935 y 1940. Su torre del reloj preside la plaza.',
        vista: 0.9,
      },
      {
        nombre: 'Plaza de la Candelaria',
        x: -3,
        z: -9,
        texto: 'El Triunfo de la Candelaria, de mármol, honra a la patrona de Canarias. En sus esquinas, cuatro menceyes guanches.',
      },
      {
        nombre: 'Calle del Castillo',
        x: -3.5,
        z: -30,
        texto: 'La calle comercial del centro, peatonal. Su nombre recuerda el castillo de San Cristóbal, que la cerraba junto al mar.',
        vista: 0,
      },
      {
        nombre: 'Iglesia de la Concepción',
        x: -18,
        z: -16.5,
        texto: 'La iglesia matriz de la ciudad, la única de Canarias con cinco naves. Su torre, de 1786, se ve desde el puerto.',
        vista: 1.57,
      },
      {
        nombre: 'Muelle de Ribera',
        x: 30,
        z: 11.6,
        texto: 'De este muelle salen los ferris a Agaete, en Gran Canaria, y a otras islas. Al fondo se alzan los montes de Anaga.',
        vista: -0.5,
      },
      {
        nombre: 'Auditorio de Tenerife',
        x: -38,
        z: 5,
        texto: 'Obra de Santiago Calatrava, inaugurada en 2003. Su ola de hormigón blanco se levanta junto al mar.',
        vista: 0.3,
      },
      {
        nombre: 'Parque García Sanabria',
        x: 10,
        z: -24,
        texto: 'El gran jardín del centro, con árboles frondosos, fuentes y un reloj de flores junto a la entrada.',
        vista: 0.6,
      },
      {
        nombre: 'Montes de Anaga',
        x: 40,
        z: 6,
        texto: 'Al norte se alzan los montes de Anaga, de crestas afiladas y laurisilva. Son Reserva de la Biosfera desde 2015.',
        vista: -1.3,
      },
    ],
  },
  // Fuerteventura, la punta norte: el pueblo de pescadores que se hizo ciudad turística. Trazado sobre
  // la ortofoto PNOA con el mar hacia +z, que aquí es el este, de modo que el norte cae hacia +x: de
  // sur a norte, la playa grande y el mirador de las dunas, la avenida, la playita y el Muelle Chico,
  // las calles del barrio marinero con su plaza, el molino, la marina y el dique del ferry. Enfrente,
  // Lobos; al norte, al otro lado de La Bocaina, Lanzarote. Trazado en `sitios/corralejo.ts`.
  corralejo: {
    nombre: 'Corralejo',
    isla: 'fuerteventura',
    municipio: 'La Oliva',
    poi: 'fv-corralejo',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'corralejo',
      estilo: 'blanca',
      bruma: [60, 190],
      costa: 1.5,
      // Desde Corralejo el mar abierto va del noroeste al sureste: al otro lado quedan las dunas y los volcanes.
      marAbierto: 0.8,
      foco: [-4, 4],
      palmeras: [
        [-12, -2.15, 4],
        [-24.5, -2.15, 4.3],
        [-8, -2.15, 3.8],
        [13, -1.5, 4.2],
        [-4.4, -13.4, 4.6],
        [3.4, -13.4, 4.2],
        [-27, -10.4, 4],
        [-16, -10.4, 4.4],
      ],
      suelos: [
        { r: [-31, -2.5, 11, 0] }, // Avenida Marítima, el paseo del borde del mar
        { r: [-0.8, 0, 1.2, 5.5] }, // Muelle Chico
        { r: [-6.5, 0, -1.6, 4.4], y: 0, y2: -0.85 }, // playita del Muelle Chico
        { r: [-28, 0, -18, 4.6], y: 0, y2: -0.85 }, // la playa grande, al sur
        { r: [11, -9, 17.5, 4.5] }, // explanada del puerto
        { r: [16, 4.5, 20, 29] }, // muelle del ferry, al abrigo del dique
        { r: [12.5, 4.5, 16, 11.5] }, // rampa del ferry, donde atraca de popa
        { r: [9.5, 4, 12, 9.5] }, // pantalán de los barcos de Lobos
        { r: [-1.4, -8.5, 1.4, -2.5] }, // calle del Muelle
        { r: [-5, -14, 4, -8.5] }, // plaza Patricio Calero
        { r: [-31, -12.5, -5, -10] }, // avenida Nuestra Señora del Carmen
        { r: [-21.5, -10, -19.5, -2.5] }, // calle que baja de la avenida al paseo
        { r: [4, -9.5, 11, -7] }, // calle de la Iglesia
        { r: [5.5, -14.5, 10, -9.5] }, // plaza del molino
      ],
      vallas: [
        [-12.4, -2.55, -11.6, -1.75], // alcorques de las palmeras
        [-24.9, -2.55, -24.1, -1.75],
        [-8.4, -2.55, -7.6, -1.75],
        [12.6, -1.9, 13.4, -1.1],
        [-4.8, -13.8, -4, -13],
        [3, -13.8, 3.8, -13],
        [-27.4, -10.8, -26.6, -10],
        [-16.4, -10.8, -15.6, -10],
        [3.15, -0.95, 3.85, -0.25], // Monumento al Marinero
        [4.45, -0.95, 5.15, -0.25], // La mujer del pescador
        [-2.6, -11.9, -1.4, -10.7], // laureles de la plaza
        [1.4, -11.9, 2.6, -10.7],
        [6.5, -14.4, 9, -11.9], // el molino
        [12.4, 1.4, 13.4, 2.4], // taquillas de los barcos
        [14.2, 1.4, 15.2, 2.4],
        [12.5, 10.5, 13.1, 11.1], // pórtico de la rampa del ferry
        [15.4, 10.5, 16, 11.1],
      ],
    },
    salidas: { mar: 'ferry' },
    casas: [
      casa('Bar del Muelle Chico', -4.2, -4.3, 3.6, 2.7, 3.4, '#2a5f9e'),
      casa('Casa de comidas', 3.2, -4.3, 2.8, 3.4, 3.4, '#2a5f9e'),
      casa('Casa del patrón', 7, -4.3, 3.4, 3.4, 3.4, '#2f6e3b'),
      casa('Pescadería', 9.6, -4.3, 1.6, 2.7, 3.4, '#2a5f9e'),
      casa('Heladería del paseo', -8.6, -4.3, 3.6, 3.4, 3.4, '#2a5f9e'),
      casa('Tienda de surf', -13, -4.3, 3.6, 4.2, 3.4, '#6b4a32'),
      casa('Restaurante de la playa', -17.3, -4.3, 3.4, 2.7, 3.4, '#2a5f9e'),
      casa('Apartamentos del paseo', -26, -4.6, 6, 5.1, 4, '#2f6e3b'),
      casa('Estación marítima', 15, -5.5, 4.4, 2.9, 3, '#2a5f9e'),
      casa('Zapatería', -9, -14.3, 3.4, 3.4, 3.4, '#2a5f9e'),
      casa('Tienda de artesanía', -13.4, -14.3, 3.6, 2.7, 3.4, '#2f6e3b'),
      casa('Farmacia', -22, -14.3, 3.6, 4.2, 3.4, '#2f6e3b'),
      casa('Casa de la plaza', 0, -15.8, 3.6, 3.4, 3.4, '#2a5f9e'),
    ],
    inicio: { x: 2, z: -1.2 },
    embarcadero: { x: 17.6, z: 19 },
    rincones: [
      {
        nombre: 'Muelle Chico',
        x: 0.2,
        z: 5,
        texto: 'El muelle viejo. Aquí empezó Corralejo, una caleta de pescadores que creció con el turismo desde los años setenta.',
      },
      {
        nombre: 'Playita del Muelle Chico',
        x: -4,
        z: 2.4,
        texto: 'Una playita de arena en pleno casco, al pie de las terrazas del paseo y con el agua mansa del puerto.',
      },
      {
        nombre: 'Estatuas del paseo',
        x: 4.15,
        z: -1.6,
        texto: 'El Monumento al Marinero y La mujer del pescador recuerdan a las familias que vivían del mar.',
        vista: -0.3,
      },
      {
        nombre: 'Calle de la Iglesia',
        x: 7.5,
        z: -8.25,
        texto: 'Bajo un cristal en el suelo se ven redes, boyas y un remo: un recuerdo de la pesca que dio vida al pueblo.',
      },
      {
        nombre: 'Molino de Corralejo',
        x: 7.75,
        z: -10.6,
        texto: 'Los molinos de viento de Fuerteventura molían el grano tostado para hacer gofio.',
        vista: 0,
      },
      {
        nombre: 'Plaza Patricio Calero',
        x: -0.5,
        z: -9.6,
        texto: 'El corazón del casco viejo, entre calles peatonales. En verano acoge conciertos al aire libre.',
      },
      {
        nombre: 'Avenida Nuestra Señora del Carmen',
        x: -13,
        z: -11.25,
        texto: 'La calle principal, peatonal desde hace pocos años, con tiendas y terrazas. Lleva el nombre de la patrona.',
      },
      {
        nombre: 'Mirador de las Grandes Playas',
        x: -30.5,
        z: -1.2,
        texto: 'Al sureste, las dunas blancas del Parque Natural de Corralejo: arena de conchas molidas que llega hasta la Montaña Roja.',
        vista: 1.85,
      },
      {
        nombre: 'Barcos a Lobos',
        x: 10.75,
        z: 9,
        texto: 'De aquí salen los barcos al islote de Lobos, a unos dos kilómetros: un parque natural con faro y una montaña volcánica.',
        vista: -3.04,
      },
      {
        nombre: 'Muelle del ferry',
        x: 18,
        z: 14.5,
        texto: 'De aquí salen los ferris a Playa Blanca, en Lanzarote, que se ve enfrente: unos trece kilómetros de mar por La Bocaina.',
        vista: -1.7,
      },
      {
        nombre: 'Punta del dique',
        x: 18,
        z: 28.4,
        texto: 'El muro alto abriga el muelle del mar del norte. Desde aquí se ven Lanzarote, al otro lado de La Bocaina, y el islote de Lobos.',
        vista: -2,
      },
    ],
  },
  // Fuerteventura, costa sureste (Tuineje). Trazado sobre la ortofoto PNOA con el norte hacia −z, sin
  // girar: la bahía mira al sur, al Atlántico abierto. De oeste a este: la marina tras el contradique,
  // el puerto con su largo dique, la playa de arena negra con la avenida Paco Hierro, la plaza y la
  // iglesia de la Candelaria, y la boca del barranco al pie de los montes del este. Trazado en
  // `src/puerto/sitios/gran-tarajal.ts`.
  'gran-tarajal': {
    nombre: 'Gran Tarajal',
    isla: 'fuerteventura',
    municipio: 'Tuineje',
    poi: 'gran-tarajal',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'gran-tarajal',
      costa: 8.4,
      foco: [-6, 6],
      bruma: [60, 190],
      palmeras: [
        // Avenida Paco Hierro, entre las farolas.
        [-9, -0.9, 4.4],
        [-3, -0.9, 4],
        [9.5, -0.9, 4.6],
        [15.5, -0.9, 4.1],
        [21.5, -0.9, 4.5],
        [27.5, -0.9, 4],
        [32, -0.9, 4.3],
        // Plaza de la Candelaria, alrededor de la fuente.
        [-1, -5.4, 4.8],
        [5.2, -5.4, 4.2],
        [-1.2, -10.6, 4.4],
        [5.6, -10.4, 5],
        // Puerto y vega del barranco.
        [-30.5, -2.9, 4],
        [-14, -2.9, 4.4],
        [27, -40, 4.2],
        [30.5, -43.5, 4.8],
        [25.5, -47, 3.9],
        [40.5, -41, 4.4],
        [33, -52, 4.1],
      ],
      suelos: [
        { r: [-12, -3.5, 33, 0] }, // avenida Paco Hierro
        { r: [-10, 0, 38, 8], y: 0, y2: -0.78 }, // playa de Gran Tarajal, que baja hacia el agua
        { r: [-10, -12.5, 7, -3.5] }, // plaza de la Candelaria y atrio de la iglesia
        { r: [33, -16, 38, 0] }, // cauce del barranco
        { r: [-32, -3.5, -12, 7] }, // explanada del puerto
        { r: [-16.5, 7, -12.5, 28] }, // dique
        { r: [-24, 28, -12.5, 31] }, // codo del dique
        { r: [-52, -3.5, -32, 1] }, // calle del puerto hacia la marina
        { r: [-52, 1, -47, 21] }, // muelle de poniente de la marina
        { r: [-52, 21, -30, 23.5] }, // contradique
        { r: [-27.6, 7, -26.4, 9], y: 0, y2: -0.45 }, // pasarela al pantalán
        { r: [-27.6, 9, -26.4, 18], y: -0.45 }, // pantalán
      ],
      vallas: [
        [0.6, -9.4, 3.4, -6.6], // fuente de la plaza
        [-9.4, -1.3, -8.6, -0.5], // alcorques de las palmeras de la avenida
        [-3.4, -1.3, -2.6, -0.5],
        [9.1, -1.3, 9.9, -0.5],
        [15.1, -1.3, 15.9, -0.5],
        [21.1, -1.3, 21.9, -0.5],
        [27.1, -1.3, 27.9, -0.5],
        [31.6, -1.3, 32.4, -0.5],
        [-1.4, -5.8, -0.6, -5], // y de la plaza
        [4.8, -5.8, 5.6, -5],
        [-1.6, -11, -0.8, -10.2],
        [5.2, -10.8, 6, -10],
        [24.6, 2, 29, 4.6], // parque infantil de la playa
        [-27, -2.6, -19, 0.6], // nave del puerto
        [-30.9, -3.3, -30.1, -2.5], // palmeras del puerto
        [-14.4, -3.3, -13.6, -2.5],
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: 2, z: -1.6 },
    rincones: [
      {
        nombre: 'Avenida Paco Hierro',
        x: 17,
        z: -1.8,
        texto: 'El paseo marítimo bordea toda la playa entre árboles, palmeras y terrazas, con casas de tres y cuatro plantas detrás.',
      },
      {
        nombre: 'Playa de Gran Tarajal',
        x: 14,
        z: 5,
        texto: 'Una playa urbana de arena negra y muy fina, de unos ochocientos metros, abierta al Atlántico.',
        vista: 0.4,
      },
      {
        nombre: 'Plaza de la Candelaria',
        x: 2,
        z: -4.6,
        texto: 'Una plaza a la sombra de palmeras y laureles, con una fuente de piedra de varias tazas en el centro.',
      },
      {
        nombre: 'Iglesia de la Candelaria',
        x: -6,
        z: -11.4,
        texto: 'Iglesia blanca con pilastras anaranjadas y campanario de dos campanas. Sus fiestas, en honor a la Candelaria, son en febrero.',
        vista: 0,
      },
      {
        nombre: 'Orilla del desembarco',
        x: -6,
        z: 5.6,
        texto: 'En octubre de 1740 desembarcaron en esta playa soldados británicos. Los vecinos los vencieron tierra adentro, en Tamasite.',
      },
      {
        nombre: 'Muelle de Gran Tarajal',
        x: -22,
        z: 5.6,
        texto: 'Barcos de pesca y una marina deportiva comparten el puerto, al abrigo de un largo dique de hormigón y escollera.',
      },
      {
        nombre: 'Pantalán de la marina',
        x: -27,
        z: 17,
        texto: 'Veleros y lanchas amarran en los pantalanes. Enfrente, la baliza roja del contradique marca la entrada.',
      },
      {
        nombre: 'Punta del dique',
        x: -22.5,
        z: 29.5,
        texto: 'Desde la punta del dique se ve toda la bahía: la playa negra, el pueblo y los montes pelados del barranco.',
        vista: 0,
      },
      {
        nombre: 'Barranco de Gran Tarajal',
        x: 35.5,
        z: -10,
        texto: 'Se dice que el pueblo toma su nombre de los tarajales que llenaban este barranco, que casi todo el año baja seco.',
      },
    ],
  },
  // Fuerteventura, la villa de Betancuria en su valle del macizo occidental. Trazado sobre la ortofoto
  // PNOA con el norte hacia −z: la iglesia de Santa María con su plaza al sur, el barranco con palmeras
  // y tarajales al este, el Museo Arqueológico al otro lado del puente y, valle arriba, las ruinas del
  // convento de San Buenaventura con la ermita de San Diego. Las piezas están en `sitios/betancuria.ts`.
  betancuria: {
    nombre: 'Betancuria',
    isla: 'fuerteventura',
    municipio: 'Betancuria',
    poi: 'betancuria',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'betancuria',
      sinMar: true,
      sinFaroles: true,
      cuesta: { desnivel: 26, picado: 0.4 },
      bruma: [70, 190],
      foco: [6, -18],
      palmeras: [],
      suelos: [
        { r: [-12, 1, 9, 10] }, // plaza de Santa María
        { r: [-12, -10, -7, 1] }, // calle de poniente, ante la portada y la torre
        { r: [-7, -10, 9, -7] }, // calle tras la iglesia
        { r: [9, -10, 12, 19] }, // calle del barranco
        { r: [12, 4, 22, 6.5] }, // puente sobre el barranco
        { r: [22, -1, 28, 12] }, // explanada del Museo Arqueológico
        { r: [9, -40, 12, -10], y: 1.6, y2: 0 }, // camino del convento, valle arriba
        { r: [-11, -50, 12, -40], y: 1.6 }, // explanada del convento
        { r: [-1, -57, 9, -50], y: 1.6 }, // nave sin techo del convento
      ],
      vallas: [
        [-6.7, -8, -3.7, -5], // torre de Santa María, junto a la portada
        [-1.4, -50.3, 3.2, -49.7], // muro sur del convento, a los lados de la puerta
        [4.8, -50.3, 9.4, -49.7],
        [-5.6, 4.4, -4.4, 5.6], // laureles de la plaza
        [2.4, 4.4, 3.6, 5.6],
        [-1.6, 8.4, -0.4, 9.6], // cruz de la plaza
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: -3, z: 7.5 },
    rincones: [
      {
        nombre: 'Plaza de Santa María',
        x: -3,
        z: 6.5,
        texto: 'Jean de Béthencourt fundó la villa hacia 1404, en un valle escondido lejos de la costa. Fue la capital de la isla hasta 1834.',
      },
      {
        nombre: 'Iglesia de Santa María',
        llegar: 'betancuria',
        x: -1,
        z: 1.6,
        texto: 'Fue catedral de un obispado efímero en el siglo XV. Los piratas de Xabán Arráez la quemaron en 1593 y se rehízo en el siglo XVII.',
        vista: 0,
      },
      {
        nombre: 'Torre y portada',
        x: -10,
        z: -1.4,
        texto: 'Torre de cal y cantería junto a la portada. Dentro, tres naves con techos de madera de tradición mudéjar y retablos barrocos.',
        vista: -0.55,
      },
      {
        nombre: 'Casa Santa María',
        x: -11.4,
        z: 5.6,
        texto: 'Casa de piedra con balcón de madera, frente a la iglesia. Hoy es restaurante y sala de artesanía.',
        vista: 1.3,
      },
      {
        nombre: 'Barranco de Betancuria',
        x: 17,
        z: 5.25,
        texto: 'Palmeras y tarajales siguen el cauce, seco casi todo el año. Baja hacia la Vega de Río Palmas.',
        vista: 0.2,
      },
      {
        nombre: 'Museo Arqueológico',
        x: 26,
        z: 5,
        texto: 'Cerámica, molinos de piedra e ídolos de los majos, los antiguos pobladores de Fuerteventura.',
        vista: -1.3,
      },
      {
        nombre: 'Montañas del macizo',
        x: 10.5,
        z: -26,
        texto: 'Lomas peladas, pardas y ocres, cierran el valle. En este macizo afloran las rocas más antiguas de Canarias.',
        vista: 0.9,
      },
      {
        nombre: 'Ermita de San Diego',
        x: -9.6,
        z: -45,
        texto: 'San Diego de Alcalá vivió en el convento. Se cuenta que rezaba en la cueva que guarda su ermita.',
        vista: 1.4,
      },
      {
        nombre: 'Convento de San Buenaventura',
        x: 4,
        z: -53,
        texto: 'Primer convento franciscano de Canarias, de 1416. Arrasado en 1593, nunca se rehízo: quedan los muros de su iglesia, sin techo.',
        vista: 0,
      },
    ],
    // Mientras se busca el queso robado, el camino lleva al mapa de tiles del malpaís, donde andan la
    // quesera, el cabrero y los ladrones.
    rastro: {
      nombre: 'Camino del malpaís',
      x: 10.5,
      z: 18,
      texto: 'Un camino sale del valle entre piedras y tuneras. Por ahí andan cabreros, queseras… y ladrones de queso.',
    },
    rastroDe: { mision: 'queso-majorero', mapa: 'betancuria' },
  },
  // Tenerife, costa norte. Casco y orilla trazados sobre la ortofoto PNOA y girados media vuelta: el
  // mar (el norte real) queda delante, en +z, y el oeste a la derecha (+x). De derecha a izquierda:
  // la playa Jardín con el castillo de San Felipe, la explanada y el dique, el muelle pesquero, la
  // Casa de la Aduana y la plaza de Europa, el paseo de San Telmo y el Lago Martiánez. Tierra adentro,
  // la plaza del Charco, la calle Quintana y la iglesia de la Peña de Francia; al fondo, el Teide.
  // Trazado en `sitios/puerto-de-la-cruz.ts`.
  'puerto-de-la-cruz': {
    nombre: 'Puerto de la Cruz',
    isla: 'tenerife',
    municipio: 'Puerto de la Cruz',
    poi: 'puerto-de-la-cruz',
    plano: {
      orillas: [],
      canales: [],
      sitio: 'puerto-de-la-cruz',
      costa: 3,
      foco: [-4, 0],
      bruma: [60, 210],
      // El fondo pintado baja para que el Teide asome por encima de sus montes.
      horizonte: 20,
      palmeras: [
        // Jardines de la playa Jardín.
        [40, -1.4, 4.6],
        [45, -4.6, 5],
        [51, -1.3, 4.2],
        [54, -4.6, 5.2],
        [58, -1.4, 4.4],
        [62, -4.2, 5],
        // Esquinas de la plaza del Charco.
        [-5.3, -17.3, 5.2],
        [5.3, -17.3, 5.6],
        [5.3, -6.7, 4.8],
        [-5.3, -6.7, 5],
        // Plaza de la Iglesia.
        [-23, -13.2, 5.4],
        [-23, -3.8, 5],
        [-29, -13.2, 5.8],
        // Paseo de San Telmo.
        [-36, 0.35, 4.4],
        [-41, 0.35, 4.8],
        [-53, 0.35, 4.2],
        // Lago Martiánez: la entrada y la isla del centro.
        [-58, 3.6, 5],
        [-53, 3.6, 4.6],
        [-67.6, 3.6, 4.8],
        [-62.4, 11.2, 4],
        [-64, 13.2, 3.6],
        [-61.6, 13.4, 3.4],
        [-53.4, 18.6, 4.4],
      ],
      suelos: [
        { r: [-68.5, 0, 64, 2.5] }, // la orilla: paseo de San Telmo, calle del muelle y paseo de la playa Jardín
        { r: [-0.5, 2.5, 36, 11] }, // explanada del dique
        { r: [-7.5, 2.5, -0.5, 4.5], y: 0, y2: -0.57 }, // playita del muelle
        { r: [-10, 2.5, -7.5, 14] }, // espigón viejo del muelle
        { r: [-30, 2.5, -10, 13.5] }, // plaza de Europa
        { r: [38, 2.5, 64, 9], y: 0, y2: -0.69 }, // playa Jardín
        { r: [-5, -6, -3, 0] }, // calle del muelle a la plaza
        { r: [4, -6, 6, 0] }, // calle de La Ranilla a la orilla
        { r: [-6, -18, 6, -6] }, // plaza del Charco
        { r: [-24, -9, -6, -7] }, // calle Quintana
        { r: [-30, -14, -22, -3] }, // plaza de la Iglesia
        { r: [-24, -3, -22, 0] }, // bajada de la plaza de la Iglesia
        { r: [6, -10, 30, -8] }, // calle de La Ranilla
        { r: [28, -8, 30, 0] }, // su bajada a la orilla
        { r: [-68.5, 2.5, -52, 20] }, // Lago Martiánez
      ],
      vallas: [
        [-16.5, 3, -11, 8.5], // Casa de la Aduana
        [43.8, 2.8, 49.2, 8.2], // castillo de San Felipe
        [-1, -13, 1, -11], // fuente de la plaza del Charco
        [-67, 6, -59, 18], // el lago
        [-56.6, 6, -52.9, 10.4], // piscinas
        [-56.6, 12, -52.9, 17],
        [0.3, 4, 8, 9.6], // barcas varadas
        [10, 4, 34, 5.4], // coches aparcados
        [10, 7.6, 34, 9],
      ],
    },
    salidas: {},
    casas: [],
    inicio: { x: -2, z: 1.2 },
    rincones: [
      {
        nombre: 'El Muelle',
        x: -4,
        z: 1.8,
        texto: 'El muelle pesquero, el puerto viejo del pueblo. Las barcas de colores se sacan a tierra cuando el mar del norte viene bravo.',
      },
      {
        nombre: 'Casa de la Aduana',
        x: -13.75,
        z: 9.6,
        texto: 'Se fundó en 1620 junto al muelle. Aquí estaban las oficinas de la aduana y la vivienda de sus administradores.',
        vista: 0.7,
      },
      {
        nombre: 'Plaza de Europa',
        x: -22,
        z: 11.5,
        texto: 'Explanada de piedra asomada al mar, con cañones antiguos frente a las olas. A su lado está el Ayuntamiento.',
      },
      {
        nombre: 'Plaza del Charco',
        x: 0,
        z: -10.2,
        texto: 'También llamada del Charco de los Camarones. Sus laureles de Indias, que según se cuenta vinieron de Cuba, dan sombra todo el día.',
      },
      {
        nombre: 'Iglesia de la Peña de Francia',
        x: -27,
        z: -9,
        texto: 'La iglesia de Nuestra Señora de la Peña de Francia se levantó a finales del siglo XVII. La torre de tres cuerpos se añadió después.',
        vista: 1.25,
      },
      {
        nombre: 'Paseo de San Telmo',
        x: -48.25,
        z: 1.5,
        texto: 'Paseo sobre las rocas del mar. La pequeña ermita blanca está dedicada a San Telmo, patrón de los marineros.',
      },
      {
        nombre: 'Lago Martiánez',
        x: -63,
        z: 4.5,
        texto: 'Piscinas de agua de mar diseñadas por César Manrique e inauguradas en 1977: islas blancas, palmeras y lava negra.',
      },
      {
        nombre: 'Castillo de San Felipe',
        x: 46.5,
        z: 1.5,
        texto: 'Fortaleza del siglo XVII levantada para defender el puerto de los piratas. Hoy es un espacio cultural.',
      },
      {
        nombre: 'Playa Jardín',
        x: 56,
        z: 4.5,
        texto: 'Playa de arena negra con jardines y palmeras entre la lava, otro diseño de César Manrique.',
      },
      {
        nombre: 'El Teide',
        x: 20,
        z: 1.2,
        texto: 'Al fondo del valle de La Orotava se alza el Teide. Con 3.718 metros es el pico más alto de España.',
        vista: -0.1,
      },
    ],
  },
  'el-pinar': {
    nombre: 'El Pinar de El Hierro',
    isla: 'el-hierro',
    municipio: 'El Pinar de El Hierro',
    poi: 'el-pinar',
    plano: {
      sitio: 'el-pinar',
      orillas: [],
      canales: [],
      palmeras: [],
      sinMar: true,
      sinFaroles: true,
      bruma: [32, 120],
      suelos: [
        { r: [-2.6, -18, 2.6, 0], y: 2.25, y2: 0 },
        { r: [-2.6, 0, 2.6, 17], y: 0, y2: -2.1 },
        { r: [2.6, -5, 13, 4], y: 0 },
      ],
      vallas: [[9.9, -3.6, 12.1, -1.4]],
    },
    salidas: {},
    casas: [],
    inicio: { x: 5.8, z: 1.9 },
    rincones: [
      { nombre: 'Plaza del Mentidero', cartel: true, x: 7, z: 0, texto: 'En esta plaza de Taibique se juntan los vecinos y los caminos que cruzan El Pinar.' },
      { nombre: 'Bar Chachi', cartel: true, x: -1.8, z: -6, texto: 'En el número 48 de la Travesía del Pino sirven arepas y carne en vueltas.' },
      { nombre: 'Bar El Mentidero', cartel: true, x: -1.8, z: -1.4, texto: 'Uno de los bares más antiguos de la isla. Aquí se para a tomar un café o un bocadillo antes de seguir camino.' },
    ],
  },
};
/** Punto redondeado al centímetro, para los rincones de un trazado calculado. */
function punto([x, z]: [number, number]) {
  return { x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100 };
}
/** Punto de la playa de Las Teresitas a `s` de su punta suroeste y a `d` del paseo. */
function playa(s: number, d: number) {
  return punto(enPlaya(s, d));
}
