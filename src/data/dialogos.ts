/**
 * Textos de diálogo. Breves: una o dos líneas por personaje.
 * Castellano normal y, como mucho, algún canarismo documentado (Diccionario básico de canarismos
 * de la Academia Canaria de la Lengua); nada de muletillas inventadas ni tópicos.
 */
export const DIALOGOS: Record<string, string[]> = {
  'pastor-encargo': [
    'Se me escaparon tres cabras dunas adentro, y anda un bicho asustándolas.',
    '¿Me las traes y espantas al bicho?',
  ],
  'pastor-en-curso-cabras': ['Sigue el rastro de las cabras por las dunas.'],
  'pastor-en-curso-alimana': ['Ya solo falta espantar al bicho de las dunas.'],
  // Puerto de Mogán — La pesca del día
  'pesca-encargo': [
    'Hoy salgo a pescar y aún no tengo hielo ni la red remendada.',
    '¿Me traes hielo de la lonja y la red del taller?',
  ],
  'pesca-de-mogan-en-curso': ['Hielo de la lonja y la red del taller: sin eso no salgo.'],
  'pesca-gracias': ['Con hielo y red ya puedo salir. Toma, por la ayuda.'],
  'pesca-de-mogan-completada': ['Esta tarde hay pescado fresco en la lonja.'],
  'pastor-gracias': [
    '¡Mis cabras! Toma, el símbolo guanche de Gran Canaria.',
    'Con los ocho, dicen, despierta el espíritu del Teide.',
  ],
  'pastor-completada': ['Las cabras están mejor que nunca. Gracias, mi niño.'],
  'abuela-encargo': [
    'Unas culebras reales se están comiendo los lagartos de la cumbre.',
    'En ese cofre está la espada de mi difunto. Espántame cinco.',
  ],
  'alimanas-del-pinar-en-curso': ['Las culebras andan por el pinar, entre los pinos y la presa.'],
  'abuela-gracias': [
    'La culebra real vino de fuera; aquí se la caza para salvar a los lagartos.',
    'Toma, un corazón más: aguantarás más golpes.',
  ],
  'alimanas-del-pinar-completada': ['Pasa cuando quieras, que siempre hay gofio.'],
  'cofre-espada': ['¡La espada del cabrero! ESPACIO para dar tajos.'],
  // Lanzarote — El agua de los Jameos
  'guardiana-encargo': [
    'En este lago vive el jameíto, un cangrejo ciego que solo existe aquí.',
    'Lleva un poco de su agua al cráter de Timanfaya. Está en el cofre del fondo.',
  ],
  'agua-de-los-jameos-en-curso': ['Lleva el agua al cráter de Timanfaya, en las Montañas del Fuego.'],
  'cofre-agua-jameos': ['¡Agua de los Jameos! Huele a mar y a volcán.'],
  'agua-de-los-jameos-fin': [
    'El agua cae en el cráter y sale un chorro de vapor: ahí abajo hay más de 400 grados.',
    '¡El símbolo guanche de Lanzarote!',
  ],
  'agua-de-los-jameos-completada': ['El volcán y el lago quedan en paz.'],

  // La Gomera — El silbo del bosque
  'silbo-leccion-1': [
    'Esto es el silbo gomero: un idioma silbado para hablar de barranco a barranco.',
    'Vuelve a hablarme y te enseño la segunda lección.',
  ],
  'silbo-leccion-2': [
    'El tono sube y baja para imitar las vocales.',
    'Ve al corazón del bosque, al norte, y silba.',
  ],
  'silbo-del-bosque-en-curso': ['Sigue el sendero al norte, hasta el corazón del bosque.'],
  'silbo-del-bosque-fin': [
    'Silbas, y la niebla te devuelve el silbido.',
    '¡El símbolo guanche de La Gomera!',
  ],
  'silbo-del-bosque-completada': ['Ya silbas casi como un gomero.'],

  // Fuerteventura — El queso majorero robado
  'quesera-encargo': [
    'Me robaron los quesos majoreros que llevaba a Betancuria.',
    'Un cabrero del camino del este vio algo. Pregúntale.',
  ],
  'testigo-pista': ['Vi a unos tipos corriendo con quesos hacia Betancuria, al norte.'],
  'queso-majorero-en-curso': ['Mis quesos están en Betancuria, al norte.'],
  'quesera-gracias': ['¡Mis quesos! Toma, el símbolo guanche de Fuerteventura.'],
  'queso-majorero-completada': ['¿Un trocito de queso? Invita la casa.'],

  'proximamente': ['Esta isla llegará pronto.'],
  'comico-chistera': [
    '¿Vinieron en Binter o en barco? Da igual: el chiste del retraso es el mismo.',
    '¡Gracias, Chistera! La propina, en aplausos.',
  ],
};

/** Pantalla de ayuda del menú de pausa (ESC). */
export const AYUDA: string[] = [
  'CONTROLES',
  '',
  'Mover ............ Flechas / WASD, o toca/clic donde ir',
  'Atacar ........... ESPACIO (botón ⚔ en móvil)',
  'Hablar / abrir ... E o ENTER (o toca al personaje)',
  'Avanzar diálogo .. ESPACIO / ENTER',
  'Menú ............. ESC (botón ☰)',
  '',
  'CONSEJOS',
  '• Arriba a la izquierda verás tu misión y lo que te falta.',
  '• Pulsa M o toca la miniatura para ver la isla entera. C abre la carta de Canarias.',
  '• Las ★ del mapa de cada isla son zonas que puedes explorar.',
  '• Viaja entre islas en barco (⚓) o en avión (✈).',
  '• Los enemigos a veces sueltan corazones. ¡Reúne los 8 símbolos guanches!',
];

export const PUERTO = {
  titulo: 'Puerto de Mogán', lugar: 'Gran Canaria', marca: 'CanaryQuest',
  jornada: 'Diario de viaje', encargo: 'El rebaño del Roque Nublo',
  buscar: 'El pastor espera junto al puente.', acercar: 'Acercarse al pastor',
  hablar: 'Hablar con', pastor: 'El pastor', seguir: 'Continuar', cerrar: 'Cerrar',
  objetivo: 'Encuentra las cabras en las dunas de Maspalomas.',
  alimana: 'Espanta a la alimaña de las dunas.', entrega: 'Vuelve a hablar con el pastor.', completada: 'Has reunido al rebaño.',
  mapa: 'Mapa de la isla', dia: 'Día', noche: 'Noche', luz: 'Luz del puerto',
  controles: 'Controles', ayuda: 'Toca el paseo para caminar. Arrastra para girar la vista. Con teclado, muévete con WASD o las flechas, gira con Q y R y habla con E.',
  izquierda: 'Girar a la izquierda', derecha: 'Girar a la derecha', cerca: 'Acercar la vista', lejos: 'Alejar la vista',
  escena: 'Puerto de Mogán en tres dimensiones', salir: 'Volver al mapa',
};

export const PASEO = {
  lugares: 'Lugares del pueblo', entrar: 'Entrar en', dentro: 'Interior',
  puerta: 'Volver a la calle', muelle:'Embarcadero', camino:'Camino de la costa',
  ferry:'Embarcar hacia', lancha:'Tomar la lancha a Agaete', ir:'Viajar a',
  explorar:'Explora el pueblo o elige un lugar para caminar hasta él.',
  rincones:'Rincones', recorrer:'Recorre el lugar o elige un rincón para caminar hasta él.',
  enCasa:'Puedes recorrer la habitación y volver al pueblo por la puerta.',
  volverMuelle:'Volver al embarcadero',
};

export const CARTA = {
  titulo: 'Carta de Canarias', controles:'Controles', oceano: 'OCÉANO ATLÁNTICO', norte: 'N', visitar: 'Visitar',
  isla: 'Mapa de la isla', volver: 'Volver', pasear: 'Recorrer Vegueta y Triana',
  activar: ' · E o toca para entrar',
  lugares: {teide:'Pico del Teide',caldera:'Caldera de Taburiente','montana-amarilla':'Montaña Amarilla',malpaso:'Pico de Malpaso',pueblo:'Puerto de Mogán','roque-nublo':'Roque Nublo',dunas:'Dunas de Maspalomas','las-palmas':'Las Palmas de Gran Canaria',isleta:'La Isleta'} as Record<string,string>,
  ortofoto:'Ortofoto PNOA © IGN',
  fuente: 'Relieve · MDT200 © Instituto Geográfico Nacional', sitios: 'Lugares visitables',
  ayuda: 'Toca el suelo para caminar. Arrastra para girar. Flechas o WASD para moverte.',
};
export const MASPALOMAS = {francia:'Av. de Francia · CITA',tirajana:'Av. de Tirajana · Dunas',pepe:'PEPE CHIRINGO',cita:'CITA',riu:'RIU PALACE'};
export const VISITAS = {
  dunas:{nombre:'Dunas de Maspalomas'},
  'la-restinga': {nombre:'La Restinga',zona:'El Pinar · El Hierro',descripcion:'Recorre el paseo del puerto y el pantalán entre los barcos de pesca.'},
  'orchilla': {nombre:'Faro de Orchilla',zona:'El Pinar · El Hierro',descripcion:'Sigue el destello de la torre octogonal entre las coladas de lava.'},
  'la-caleta': {
    nombre: 'Piscinas de La Caleta', zona: 'Valverde · El Hierro',
    descripcion: 'Tres vasos de agua marina y un paseo de piedra sobre la costa volcánica.',
  },
  'las-palmas': {
    nombre: 'Las Palmas de Gran Canaria', zona: 'Vegueta · Gran Canaria',
    descripcion: 'Cruza la plaza de Santa Ana entre la catedral y las Casas Consistoriales.',
  },
  'el-pinar': {
    nombre: 'El Pinar de El Hierro', zona: 'Taibique · El Hierro',
    descripcion: 'Recorre la Travesía del Pino, desde los bares de Taibique hasta la plaza del Mentidero.',
  },
  valverde: {
    nombre: 'Valverde', zona: 'Capital · El Hierro',
    descripcion: 'Sube por las calles empinadas hasta la iglesia de la Concepción, entre casas encaladas y bruma.',
  },  'la-laguna': {
    nombre: 'San Cristóbal de La Laguna', zona: 'Casco histórico · Tenerife',
    descripcion: 'Recorre La Carrera desde la plaza del Adelantado hasta la torre de la Concepción, entre casas de colores y balcones de madera.',
  },
  'las-canteras': {
    nombre: 'Playa de Las Canteras', zona: 'Las Palmas · Gran Canaria',
    descripcion: 'Pasea de La Puntilla a la Peña de la Vieja, con La Barra calmando el mar frente a la arena dorada.',
  },
  isleta: {
    nombre: 'La Isleta', zona: 'Las Palmas · Gran Canaria',
    descripcion: 'Del Castillo de La Luz y el puerto, sube por las calles empinadas del barrio hasta el pie de los volcanes.',
  },
  'las-teresitas': {
    nombre: 'Playa de Las Teresitas', zona: 'San Andrés · Tenerife',
    descripcion: 'Pasea por la arena dorada entre palmeras, frente al rompeolas, hasta el castillo de San Andrés.',
  },
  chipude: {
    nombre: 'La Fortaleza de Chipude', zona: 'Vallehermoso · La Gomera',
    descripcion: 'De la plaza de Chipude, entre bancales, hasta la cima llana de la mesa de roca, con restos de los antiguos gomeros.',
  },
  'loro-parque': {
    nombre: 'Loro Parque', zona: 'Puerto de la Cruz · Tenerife',
    descripcion: 'Entra por el pabellón tailandés y pasea entre loros, pingüinos y orcas, con el Teide al fondo.',
  },
  yaiza: {
    nombre: 'Yaiza', zona: 'Sur · Lanzarote',
    descripcion: 'Pasea por la plaza de los Remedios entre casas blancas de carpintería verde, a las puertas de Timanfaya.',
  },
  cofete: {
    nombre: 'Cofete', zona: 'Jandía · Fuerteventura',
    descripcion: 'Baja por la pista de Morro Jable hasta la casa de la torre, sola entre la montaña y la playa salvaje.',
  },
  'roque-de-los-muchachos': {
    nombre: 'Roque de los Muchachos', zona: 'Cumbre · La Palma',
    descripcion: 'Sube al techo de La Palma: roques oscuros, el abismo de la Caldera y las cúpulas del observatorio sobre el mar de nubes.',
  },
  aridane: {
    nombre: 'Valle de Aridane', zona: 'Los Llanos · La Palma',
    descripcion: 'Pasea bajo los laureles de la plaza de España y asómate al valle, que baja entre plataneras hasta el mar.',
  },
  garajonay: {
    nombre: 'Parque Nacional de Garajonay', zona: 'Cumbre · La Gomera',
    descripcion: 'Camina por la laurisilva entre musgo y niebla, de la Laguna Grande al Alto de Garajonay.',
  },
  teror: {
    nombre: 'Teror', zona: 'Medianías del norte · Gran Canaria',
    descripcion: 'Pasea de la basílica del Pino y su Torre Amarilla a la calle Real, entre balcones de madera, y baja a la Fuente Agria.',
  },
  ajuy: {
    nombre: 'Ajuy', zona: 'Pájara · Fuerteventura',
    descripcion: 'Baja a la playa de arena negra y sigue el acantilado de capas blancas hasta los hornos de cal y las cuevas.',
  },
  canadas: {
    nombre: 'Las Cañadas del Teide', zona: 'Parque Nacional del Teide · Tenerife',
    descripcion: 'Rodea los Roques de García al pie del Teide y baja al Llano de Ucanca, entre coladas negras y tajinastes rojos.',
  },
  pajara: {
    nombre: 'Pájara', zona: 'Interior · Fuerteventura',
    descripcion: 'Descansa bajo los laureles de la plaza, junto a la vieja noria, y mira la portada labrada de la iglesia.',
  },
  garachico: {
    nombre: 'Garachico', zona: 'Isla Baja · Tenerife',
    descripcion: 'Del castillo de San Miguel y las piscinas de El Caletón, pasea hasta la plaza de la Libertad entre casas de balcones de madera.',
  },
  'los-gigantes': {
    nombre: 'Los Gigantes', zona: 'Santiago del Teide · Tenerife',
    descripcion: 'Pasea por el puerto deportivo hasta la playa de arena negra, al pie de unos acantilados de cientos de metros.',
  },
  'gran-tarajal': {
    nombre: 'Gran Tarajal', zona: 'Tuineje · Fuerteventura',
    descripcion: 'Pasea por la playa de arena negra y su paseo de palmeras, del puerto a la iglesia de la Candelaria.',
  },
  betancuria: {
    nombre: 'Betancuria', zona: 'Interior · Fuerteventura',
    descripcion: 'Pasea por la primera capital de la isla, de la iglesia de Santa María a las ruinas del convento, entre montañas pardas.',
  },
  'puerto-de-la-cruz': {
    nombre: 'Puerto de la Cruz', zona: 'Casco y costa · Tenerife',
    descripcion: 'Pasea del muelle de las barcas a la plaza del Charco y al Lago Martiánez, con el Teide al fondo del valle.',
  },
};

/** Portada y pantalla de carga. */
export const PORTADA = {
  marca: 'CanaryQuest',
  lema: 'Una aventura gráfica por las Islas Canarias',
  islas: (lugares: number) => `Ocho islas · ${lugares} lugares para pasear`,
  continuar: 'Continuar',
  nueva: 'Nueva partida',
  controles: 'Ratón o flechas para andar · E para hablar · ESC para el menú',
  desde: 'De fondo',
  sonido: 'Sonido',
  silencio: 'Silenciar',
  error: 'No se pudo cargar',
  cargando: 'Cargando',
};

/** Lo que pide el diario de viaje en cada paso de las misiones de los personajes de los pueblos. */
export const OBJETIVOS: Record<string, { pasos: string[]; completada: string }> = {
  'pastor-roque-nublo': {
    pasos: ['', 'Sigue el rastro de las cabras por las dunas.', 'Espanta al bicho de las dunas.', 'Vuelve con el pastor.'],
    completada: 'Has reunido al rebaño.',
  },
  'pesca-de-mogan': {
    pasos: ['', 'Recoge hielo en la Lonja del muelle.', 'Recoge la red en el Taller de redes.', 'Vuelve con el pescador.'],
    completada: 'El pescador ya ha salido a faenar.',
  },
};

/** Selector para saltar a cualquier lugar 3D. */
export const LUGARES = {
  boton: 'Lugares',
  ver: 'Ver los lugares',
  titulo: 'Elige un lugar',
  intro: 'Salta a cualquier rincón de las islas.',
  cerrar: 'Cerrar',
};

/** Primer tramo de La ruta de las señales, independiente de los encargos de cada pueblo. */
export const TRAMO = {
  nombre: 'La ruta de las señales',
  cerrar: 'Cerrar',
  inventario: 'Herramientas de la ruta',
  lonja: 'Lidia · Lonja del muelle',
  espigon: 'Pescar en el espigón',
  muelle: 'Vera · Muelle viejo',
  puntilla: 'Marisa · La Puntilla',
  destinos: {
    mogan: 'Puerto de Mogán · Busca a Lidia junto a la lonja.',
    agaete: 'Puerto de las Nieves · Busca a Vera en el Muelle viejo.',
    'las-canteras': 'Las Canteras · Acércate al banco de Marisa en La Puntilla.',
    isleta: 'La Isleta · Lleva la cuerda fina al taller del Castillo de La Luz.',
  },
  objetos: {
    'catalejo-pescadora': 'Catalejo de la pescadora',
    'filtro-antirreflejos': 'Filtro antirreflejos',
    'cuerda-fina': 'Cuerda fina',
  },
  falta: {
    'catalejo-pescadora': 'Necesitamos el catalejo. Lidia te lo puede prestar junto a la lonja del Puerto de Mogán.',
    'filtro-antirreflejos': 'Vera tiene la pieza que va delante del catalejo. Búscala en el Muelle viejo de Agaete.',
    'cuerda-fina': 'Marisa tiene cuerda fina en La Puntilla.',
  },
  irMogan: 'Buscar a Lidia en Mogán',
  irAgaete: 'Buscar a Vera en Agaete',
};

export const ESPECIES_MOGAN = [
  { nombre: 'Sargo', pista: 'Sargo picudo: hocico alargado que acaba en punta.' },
  { nombre: 'Vieja', pista: 'Dientes unidos en dos placas que forman un pico.' },
  { nombre: 'Bocinegro', pista: 'Cuerpo ovalado de tonos plateados y rosados.' },
  { nombre: 'Salema', pista: 'Líneas doradas que recorren el cuerpo de la cabeza a la cola.' },
] as const;

export const MOGAN = {
  titulo: 'La primera picada',
  personaje: 'Lidia',
  encargo: [
    'Vera me espera en Agaete con una foto antigua. Quiere mi catalejo para encontrar el sitio desde donde se hizo. Si vas para allá, ¿se lo llevas?',
    'Antes, échame una mano con la guía de peces del puerto. Vamos al espigón. Si sacamos uno, tú le pones nombre y eliges qué hacer con él.',
  ],
  masTarde: 'Aquí estaré, al lado de la lonja.',
  reanudar: 'En el espigón dejé la caña. Cuando quieras, seguimos.',
  practica: '¿Se lo llevaste a Vera? Si quieres, puedes practicar con la caña otra vez.',
  elegirPunto: 'Busca un punto para lanzar la caña.',
  preparar: 'Todo listo. Pulsa «Lanzar».',
  lanzar: 'Suelta el sedal. Cuando la boya se hunda, recoge.',
  piedras: 'Pruébalo un poco más afuera. Busca el círculo de agua abierta.',
  pronto: 'Todavía flota. Espera a que aparezca «Ha picado».',
  picada: '¡Ha picado!',
  capturada: 'Fíjate en el hocico. ¿Qué pez hemos sacado?',
  pregunta: '¿Qué pez has pescado?',
  reintentar: (nombre: string) => `Prueba otra opción. Compara el hocico con la ficha de ${nombre.toLowerCase()}.`,
  descripcion: 'Pez de cuerpo ovalado. Tiene una boca corta y dura, con forma de pico. El cuerpo es rojizo con zonas grises y amarillas.',
  pistas: [
    'El color puede despistar. Amplía la boca y mira qué forma tiene.',
    'En la guía hay un pez con dientes unidos en placas, como un pico de loro. Busca esa pista en las cuatro fichas.',
  ],
  acierto: '¡Una vieja! El pico es la mejor pista. Esta es una hembra. ¿La devolvemos al agua o te la quedas para comer?',
  despedida: 'Me quedo con el dibujo para la guía. Toma el catalejo. Vera te enseñará a usarlo. Dile que mire primero la base del roque.',
  premio: 'Has conseguido el Catalejo de la pescadora.',
  agua: 'El pez vuelve al agua.',
  guardado: 'Te quedas con la vieja para la comida.',
  viaje: 'La lancha sale del embarcadero. En el paseo, busca «Tomar la lancha a Agaete».',
  memoria: 'Aquí hubo una fábrica de salazón. Hoy las barcas de pesca comparten el puerto con la marina y sus puentes. Si tienes tiempo, fíjate en cómo se usan las dos orillas.',
  botones: {
    aceptar: 'Vamos al espigón',
    masTarde: 'Más tarde',
    volver: 'Volver al paseo',
    irAlPunto: 'Ir al punto de pesca',
    practicar: 'Practicar',
    seguir: 'Seguir viaje',
    abierta: 'Agua abierta',
    piedras: 'Junto a las piedras',
    lanzar: 'Lanzar',
    recoger: 'Recoger',
    saltar: 'Ir a la picada',
    ampliar: 'Ampliar la boca',
    restaurar: 'Ver el pez entero',
    pista: 'Pista',
    otraPista: 'Otra pista',
    soltar: 'Soltar el pez',
    guardar: 'Quedarse con el pez para comer',
    embarcadero: 'Tomar la lancha a Agaete',
    viaje: '¿Cómo llego?',
    memoria: 'Cuéntame cómo era el puerto',
  },
  visual: {
    espigon: 'Espigón de Mogán. Dos puntos de pesca: círculo en agua abierta y rombo junto a las piedras.',
    captura: 'Ilustración lateral de la captura',
    hocico: 'Detalle del hocico de la captura',
    catalejo: 'Catalejo de la pescadora, con tubos de latón, empuñadura de cuero y lente azul',
  },
} as const;

export const TRAMO_AGAETE = {
  titulo: 'La silueta que falta',
  vera: 'Vera',
  saludo: '¿Ese catalejo viene de Mogán? Quiero recuperar el encuadre de una foto antigua del Dedo de Dios. Tengo un dibujo del perfil, pero desde aquí no veo qué parte ha cambiado. ¿Probamos con el catalejo?',
  aceptar: 'Lidia dice que miremos primero la base',
  aplazar: 'Luego vuelvo',
  despedida: 'Aquí estaré, junto al muelle.',
  encargo: 'Buena pista. Empieza por encontrar un sitio desde el que se vean juntos la base del roque y el borde del acantilado.',
  reanudar: 'Retoma el encuadre donde lo dejaste.',
  retomarComparacion: 'El encuadre está listo. Solo falta marcar qué cambió.',
  usar: 'Usar catalejo',
  posicion: 'Posición',
  giro: 'Giro',
  aumento: 'Aumento',
  comprobar: 'Comprobar encuadre',
  ayuda: 'Pista',
  salir: 'Salir del visor',
  encuadre: 'Encaja la base del roque y el borde del acantilado con las dos marcas del perfil antiguo.',
  leyenda: 'La línea discontinua muestra el perfil anterior a 2005. El círculo marca la base del roque y el cuadrado, el borde del acantilado.',
  errorDarsena: 'Desde la dársena, las dos marcas no encajan a la vez. Busca otro ángulo.',
  errorPlaya: 'Aquí ves el roque desde más abajo. Prueba desde el muelle.',
  errorGiro: 'La base queda a la derecha de la marca. Gira el catalejo hacia ella.',
  errorPequeno: 'El roque se ve más pequeño que en el dibujo. Sube un punto el aumento.',
  errorGrande: 'El roque se ve más grande que en el dibujo. Baja un punto el aumento.',
  pistaMuelle: 'Desde el Muelle viejo verás las dos referencias juntas. Ajusta el giro antes de buscar el tamaño.',
  pistaCompleta: 'Prueba Muelle viejo, Derecha y Medio 1,5×. Luego comprueba el encuadre.',
  alineado: 'Las dos marcas encajan. Comprueba el encuadre.',
  aciertoEncuadre: '¡Ese es! Ya tenemos el mismo encuadre. Alterna las dos vistas y dime qué parte del roque cambió.',
  antes: 'Perfil anterior a 2005',
  actual: 'Vista actual',
  pregunta: '¿Qué parte del Dedo de Dios falta en la vista actual?',
  pistaCambio: 'En el perfil antiguo sobresale una punta estrecha por encima de la base. Cambia a la vista actual y comprueba si sigue ahí.',
  errorBase: 'Mira dónde la roca toca el agua. La base se ve en las dos vistas.',
  errorAcantilado: 'El borde del acantilado coincide en las dos vistas. Compara la parte del roque que queda por encima de la base.',
  aciertoCambio: 'Eso es. La punta del Roque Partido se desprendió con la tormenta tropical Delta en 2005. La base sigue ahí. Ya podemos marcar Agaete en la carta.',
  entrega: 'Llévate esto. Encaja delante del catalejo y ayuda a ver lo que hay bajo el reflejo del agua. En La Puntilla tienen una barquilla de prácticas esperándote.',
  premio: 'Has conseguido un Filtro antirreflejos',
  revisar: 'Tengo guardada la comparación. Si quieres, vuelve a mirar el antes y el después.',
  partida: 'Abre Lugares y elige Playa de Las Canteras. En La Puntilla, acopla el filtro al catalejo.',
  continuar: 'Ir a Las Canteras',
  cerrar: 'Volver al muelle',
  descripcionActual: 'Vista actual. El roque conserva una base ancha junto al acantilado.',
  descripcionAntigua: 'Perfil anterior a 2005. Del roque sobresale una punta estrecha por encima de la base.',
  visor: 'Comparación dibujada del Roque Partido y el acantilado de Agaete',
} as const;

export const CANTERAS = {
  titulo: 'La barquilla a control remoto',
  personaje: 'Marisa',
  encargo: 'Vera me avisó de que venías. ¿Ves las barquillas de La Puntilla? Esta es una copia en pequeño. Tengo un carrete para la boya de prácticas. ¿Te animas a llevarlo con el mando?',
  despedida: 'Aquí estaré. Cuando vuelvas, echamos la barquilla al agua del tablero.',
  visor: 'La Barra amortigua las olas que vienen de fuera. Por dentro el agua se ve más tranquila, pero hay piedras casi en la superficie. Tienes un filtro para quitar parte del brillo. Ponlo delante del catalejo y mira desde el banco.',
  reflejo: 'Es difícil distinguir el fondo con ese brillo. Prueba a acoplar la pieza que te dio Vera.',
  filtro: 'Con el filtro colocado se distinguen los dos bajos. Márcalos en el croquis.',
  unBajo: 'Ahí hay uno. La marca queda guardada en el croquis. Busca el otro antes de salir.',
  dosBajos: 'Listo. Aunque parezca que puedes pasar por encima, en esas dos casillas la barquilla toca fondo. Busca agua libre entre las marcas.',
  mando: 'Cada toque mueve la barquilla una casilla. La del carrete sale de La Puntilla. La boya cuadrada es la de entrega. Si te metes en un callejón, puedes deshacer el último movimiento.',
  croquis: 'Circuito de prácticas inspirado en Las Canteras.',
  avisos: {
    bajo: 'Poco fondo por ahí. La barquilla sigue donde estaba. Pasa por una casilla libre.',
    obstaculo: 'Por ahí sales del circuito o te encuentras con roca. Quédate en el agua libre que marca el croquis.',
    borde: 'Hasta aquí llega nuestro circuito. Prueba con otro rumbo.',
  },
  boya: 'Bien. Ya pasaste entre los dos bajos. Si sales ahora, podemos seguir desde esta boya.',
  reanudarSalida: 'La barquilla está otra vez en la salida. Tus marcas siguen en el croquis.',
  reanudarBoya: 'Te guardé el mando. La barquilla sigue en la boya intermedia. Vamos a por la boya de entrega.',
  entrega: 'Ahí llegó el carrete. Buen ojo para encontrar el paso. Quédate con este tramo de cuerda fina. En el Castillo de La Luz están montando una espiral que gira. Les falta una cuerda para unir la manivela con el móvil. La tuya les viene al pelo.',
  regreso: 'El carrete ya llegó. Si quieres volver a practicar, te dejo otra vez el mando.',
  ensayo: 'Ahí llegó el carrete. Ya tienes buen ojo para encontrar el paso.',
  preparada: 'La boya de entrega está al alcance. Entrega el carrete.',
  pistasVisor: [
    'Fíjate en lo que se ve debajo del brillo. Acopla el filtro al catalejo.',
    'Mira a ambos lados de la boya redonda. Marca el bajo que queda a su izquierda y el que queda a su derecha.',
  ],
  pistasMando: [
    'La salida hacia arriba parece libre, pero termina frente a una roca. Mira qué casillas tienes a la derecha.',
    'Hay paso por la columna C, entre los bajos de B3 y D3.',
    'Vuelve a la salida si te hace falta. Desde allí prueba derecha, derecha, arriba, arriba, derecha, derecha.',
  ],
  terreno: {
    exterior: 'Mar exterior', barra: 'La Barra', roca: 'Roca', agua: 'Agua libre',
    bajo: 'Bajo', boya: 'Boya intermedia', entrega: 'Boya de entrega', salida: 'Salida de La Puntilla',
  },
  acciones: {
    jugar: 'Vamos a probar', aplazar: 'Ahora vuelvo', cerrar: 'Volver al paseo',
    mirar: 'Usar catalejo', acoplar: 'Acoplar filtro antirreflejos',
    mando: 'Abrir el mando', pista: 'Pista', deshacer: 'Deshacer',
    reiniciar: 'Reiniciar tablero', entregar: 'Entregar carrete', isleta: 'Ir a La Isleta', repetir: 'Repetir circuito',
  },
  visorTitulo: 'Bajos del circuito',
  miraBoya: '○ Boya intermedia', bajoMarcado: 'Marcado',
  marcaBajo: (lugar: string) => `Marcar bajo ${lugar}`,
  posicion: (lugar: string, terreno: string) => `Barquilla en ${lugar} · ${terreno}`,
  marcaBarquilla: 'Barquilla', premio: 'Has conseguido la Cuerda fina',
  ensayoTerminado: 'Práctica completada',
  direcciones: { arriba: 'Arriba', abajo: 'Abajo', izquierda: 'Izquierda', derecha: 'Derecha' },
};

export const CUADERNO = {
  inventario: 'Inventario',
  misiones: 'Misiones',
  vacio: 'Aún no llevas ningún objeto.',
  activas: 'En curso',
  terminadas: 'Completadas',
  pendientes: 'Por descubrir',
  recoger: 'Recoger',
  guardado: 'Guardado en el inventario',
  objetos: {
    'cuaderno-de-mareas': 'Cuaderno de mareas',
    'lanzadera-de-redes': 'Lanzadera de redes',
    'cuenco-de-barro': 'Cuenco de barro',
    espada: 'Espada',
    lente: 'Lente',
    'agua-jameos': 'Agua de los Jameos',
    'fragmento-petroglifo': 'Fragmento de petroglifo',
  } as Record<string, string>,
};
