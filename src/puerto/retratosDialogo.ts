import './retratosDialogo.css';

const TAMANO = 36;
const CONTORNO = '#352b35';

interface Perfil {
  fondo: [claro: string, sombra: string];
  piel: [luz: string, base: string, sombra: string];
  pelo: [luz: string, base: string];
  ropa: [luz: string, base: string];
  acento: string;
  melena?: boolean;
  tocado?: 'gorra' | 'sombrero' | 'pañuelo';
  gorra?: [luz: string, sombra: string];
  detalle?: 'barba' | 'gafas' | 'bigote' | 'bufanda' | 'tirantes';
}

const PERFILES: Record<string, Perfil> = {
  viajero: {
    fondo: ['#dca46c', '#935b63'], piel: ['#f6be82', '#d99663', '#b1644a'],
    pelo: ['#91633c', '#583b33'], ropa: ['#26858e', '#1b525e'], acento: '#e69b51',
    tocado: 'gorra', gorra: ['#a2724b', '#714c35'], detalle: 'tirantes',
  },
  lidia: {
    fondo: ['#8baf9d', '#3a7580'], piel: ['#f6b77e', '#cc875b', '#ad5d49'],
    pelo: ['#b1927f', '#634d50'], ropa: ['#cf6b46', '#914637'], acento: '#ecc563',
    melena: true, tocado: 'pañuelo',
  },
  vera: {
    fondo: ['#dfb076', '#9b6970'], piel: ['#df9a69', '#ba734f', '#89473e'],
    pelo: ['#4c445b', '#322d43'], ropa: ['#819564', '#4d6657'], acento: '#8bced7',
    melena: true, detalle: 'gafas',
  },
  marisa: {
    fondo: ['#e5aa79', '#ab6871'], piel: ['#f2b382', '#ce875e', '#ac644c'],
    pelo: ['#f1d9bb', '#ac9391'], ropa: ['#338b86', '#285f63'], acento: '#db785f',
    melena: true, tocado: 'gorra', gorra: ['#4b7086', '#33465f'], detalle: 'bufanda',
  },
  'pescador-mogan': {
    fondo: ['#e0af76', '#a0776b'], piel: ['#e9ae75', '#c9875e', '#9d5947'],
    pelo: ['#79655c', '#55464a'], ropa: ['#568da4', '#335a74'], acento: '#ead29c',
    tocado: 'sombrero', detalle: 'barba',
  },
  pastor: {
    fondo: ['#b4b18a', '#787962'], piel: ['#f2bc86', '#cb8a63', '#a6604a'],
    pelo: ['#d3b294', '#91776a'], ropa: ['#aa7254', '#734c42'], acento: '#deb977',
    tocado: 'sombrero', detalle: 'barba',
  },
  comico: {
    fondo: ['#deb484', '#a6776f'], piel: ['#f4ba85', '#d09064', '#a76b54'],
    pelo: ['#6a535e', '#473848'], ropa: ['#925671', '#644255'], acento: '#f0bf7a',
    detalle: 'bigote',
  },
  'maestra-silbo': {
    fondo: ['#a9bd9a', '#64836d'], piel: ['#f2c292', '#cb8c67', '#a66147'],
    pelo: ['#9a664c', '#724b43'], ropa: ['#637a60', '#3d5b56'], acento: '#e4a555',
    melena: true, detalle: 'bufanda',
  },
  vecino: {
    fondo: ['#bcad85', '#867b70'], piel: ['#efb582', '#d09164', '#a36049'],
    pelo: ['#8c684d', '#59463d'], ropa: ['#71856b', '#52665c'], acento: '#dfa65b',
  },
};

function pintarRetrato(ctx: CanvasRenderingContext2D, perfil: Perfil): void {
  const rect = (x: number, y: number, ancho: number, alto: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, ancho, alto);
  };
  const [fondo, fondoSombra] = perfil.fondo;
  const [pielLuz, piel, pielSombra] = perfil.piel;
  const [peloLuz, pelo] = perfil.pelo;
  const [ropaLuz, ropa] = perfil.ropa;

  // Fondo escalonado con luz cálida sobre el perfil.
  rect(0, 0, TAMANO, TAMANO, fondoSombra);
  rect(1, 0, 29, 24, fondo);
  rect(0, 2, 34, 19, fondo);
  rect(3, 5, 3, 1, '#fff0c366');
  rect(4, 4, 1, 3, '#fff0c366');
  rect(29, 11, 4, 1, '#fff0c366');
  rect(31, 10, 1, 3, '#fff0c366');
  rect(3, 24, 4, 1, '#fff0c344');

  // Hombros, cuello, cabello y facciones sobre una cuadrícula de píxeles.
  rect(4, 34, 28, 2, CONTORNO);
  rect(6, 32, 24, 3, CONTORNO);
  rect(9, 30, 18, 3, CONTORNO);
  rect(12, 28, 12, 5, CONTORNO);
  rect(5, 35, 26, 1, ropa);
  rect(7, 33, 22, 3, ropa);
  rect(10, 31, 16, 3, ropaLuz);
  rect(14, 25, 8, 7, pielSombra);
  rect(15, 26, 6, 5, piel);
  rect(16, 31, 4, 2, ropa);
  rect(17, 33, 2, 1, ropa);

  if (perfil.melena) {
    rect(8, 12, 20, 14, CONTORNO);
    rect(9, 12, 18, 13, pelo);
    rect(9, 20, 3, 7, pelo);
    rect(24, 21, 3, 6, pelo);
    rect(25, 17, 1, 7, peloLuz);
  }
  rect(11, 6, 14, 22, CONTORNO);
  rect(9, 9, 18, 15, CONTORNO);
  rect(12, 26, 12, 1, CONTORNO);
  rect(11, 11, 14, 13, piel);
  rect(12, 24, 12, 2, piel);
  rect(13, 26, 10, 1, pielSombra);
  rect(10, 17, 2, 4, pielSombra);
  rect(24, 17, 2, 4, pielSombra);
  rect(12, 12, 9, 5, pielLuz);
  rect(12, 18, 3, 4, pielLuz);
  rect(22, 15, 2, 9, pielSombra);
  rect(12, 7, 12, 3, peloLuz);
  rect(10, 9, 16, 3, pelo);
  rect(10, 12, 3, 4, pelo);
  rect(22, 11, 4, 5, pelo);
  rect(13, 10, 6, 2, peloLuz);

  rect(13, 15, 3, 1, pelo);
  rect(20, 15, 3, 1, pelo);
  rect(14, 17, 2, 2, CONTORNO);
  rect(20, 17, 2, 2, CONTORNO);
  rect(17, 19, 2, 1, pielSombra);
  rect(16, 23, 4, 1, '#8b4746');

  if (perfil.tocado === 'gorra') {
    const [luz, sombra] = perfil.gorra ?? perfil.ropa;
    rect(12, 5, 12, 1, CONTORNO);
    rect(10, 6, 16, 6, CONTORNO);
    rect(11, 7, 14, 3, sombra);
    rect(12, 7, 10, 1, luz);
    rect(9, 10, 17, 2, sombra);
    rect(10, 10, 13, 1, perfil.acento);
  } else if (perfil.tocado === 'sombrero') {
    rect(11, 5, 14, 5, CONTORNO);
    rect(12, 6, 12, 3, perfil.acento);
    rect(7, 9, 22, 3, CONTORNO);
    rect(8, 9, 20, 1, perfil.acento);
  } else if (perfil.tocado === 'pañuelo') {
    rect(10, 8, 16, 4, perfil.acento);
    rect(25, 11, 3, 6, perfil.acento);
    rect(13, 9, 2, 1, ropa);
    rect(20, 9, 2, 1, ropa);
  }

  if (perfil.detalle === 'tirantes') {
    rect(11, 31, 2, 5, perfil.acento);
    rect(23, 31, 2, 5, perfil.acento);
  } else if (perfil.detalle === 'gafas') {
    rect(11, 16, 3, 1, CONTORNO);
    rect(13, 16, 4, 4, CONTORNO);
    rect(19, 16, 4, 4, CONTORNO);
    rect(17, 17, 2, 1, CONTORNO);
    rect(14, 17, 2, 2, perfil.acento);
    rect(20, 17, 2, 2, perfil.acento);
    rect(15, 18, 1, 1, CONTORNO);
    rect(21, 18, 1, 1, CONTORNO);
  } else if (perfil.detalle === 'barba') {
    rect(11, 22, 3, 3, peloLuz);
    rect(22, 22, 3, 3, peloLuz);
    rect(13, 25, 10, 3, peloLuz);
    rect(15, 27, 6, 1, pelo);
    rect(15, 22, 6, 1, pelo);
  } else if (perfil.detalle === 'bigote') {
    rect(14, 21, 8, 1, pelo);
    rect(14, 22, 3, 1, pelo);
    rect(19, 22, 3, 1, pelo);
  } else if (perfil.detalle === 'bufanda') {
    rect(12, 28, 12, 3, perfil.acento);
    rect(19, 30, 4, 4, perfil.acento);
    rect(19, 33, 4, 1, '#824752');
  }
}

function crearRetrato(perfil: Perfil, nombre: string, etiqueta: string): HTMLElement {
  const figura = document.createElement('figure');
  const lienzo = document.createElement('canvas');
  lienzo.className = 'retrato-dialogo';
  lienzo.width = TAMANO;
  lienzo.height = TAMANO;
  lienzo.setAttribute('role', 'img');
  lienzo.setAttribute('aria-label', etiqueta);
  const contexto = lienzo.getContext('2d');
  if (contexto) pintarRetrato(contexto, perfil);
  const nombreVisible = document.createElement('figcaption');
  nombreVisible.textContent = nombre;
  figura.append(lienzo, nombreVisible);
  return figura;
}

export function crearRetratosDialogo(id: string, nombre: string): HTMLElement {
  const retratos = document.createElement('div');
  retratos.className = 'retratos-dialogo';
  const perfil = Object.hasOwn(PERFILES, id) ? PERFILES[id] : PERFILES.vecino;
  retratos.append(
    crearRetrato(PERFILES.viajero, 'Viajero', 'Retrato del viajero'),
    crearRetrato(perfil, nombre, `Retrato de ${nombre}`),
  );
  return retratos;
}
