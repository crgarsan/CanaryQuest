import { CANTERAS as t } from '../../data/dialogos';
import { TABLERO_CANTERAS } from '../../data/tramoCanteras';
import type { ContextoReto } from './contrato';
import './canteras.css';

const columnas = ['A', 'B', 'C', 'D', 'E'] as const;
const filas = [1, 2, 3, 4] as const;
export type CasillaCanteras = `${(typeof columnas)[number]}${(typeof filas)[number]}`;
type Bajo = 'B3' | 'D3';

export interface EstadoCanteras {
  fase: 'catalejo' | 'visor' | 'mando';
  filtro: boolean;
  bajos: Bajo[];
  boya: boolean;
}

export function acoplarFiltro(estado: EstadoCanteras): EstadoCanteras {
  return estado.fase === 'visor' && !estado.filtro ? { ...estado, filtro: true } : estado;
}

export function marcarBajo(estado: EstadoCanteras, bajo: Bajo): EstadoCanteras {
  if (estado.fase !== 'visor' || !estado.filtro || estado.bajos.includes(bajo)) return estado;
  return { ...estado, bajos: [...estado.bajos, bajo] };
}

export function abrirMando(estado: EstadoCanteras): EstadoCanteras {
  return estado.fase === 'visor' && estado.filtro && estado.bajos.length === 2
    ? { ...estado, fase: 'mando' }
    : estado;
}

export function salidaCanteras(estado: EstadoCanteras): CasillaCanteras {
  return estado.boya ? 'C3' : 'A4';
}

export function puedeEntregar(estado: EstadoCanteras, casilla: CasillaCanteras): boolean {
  return estado.fase === 'mando' && casilla === 'E2';
}

const movimientos = {
  arriba: [0, -1], abajo: [0, 1], izquierda: [-1, 0], derecha: [1, 0],
} as const;
export type DireccionCanteras = keyof typeof movimientos;
type Aviso = keyof typeof t.avisos;

function terreno(casilla: CasillaCanteras) {
  return TABLERO_CANTERAS[Number(casilla[1]) - 1][columnas.indexOf(casilla[0] as (typeof columnas)[number])];
}

export function moverBarquilla(
  casilla: CasillaCanteras, direccion: DireccionCanteras,
): { casilla: CasillaCanteras; aviso?: Aviso } {
  const [dx, dy] = movimientos[direccion];
  const columna = columnas[columnas.indexOf(casilla[0] as (typeof columnas)[number]) + dx];
  const fila = filas[Number(casilla[1]) - 1 + dy];
  if (!columna || !fila) return { casilla, aviso: 'borde' };
  const destino = `${columna}${fila}` as const;
  switch (terreno(destino)) {
    case 'bajo': return { casilla, aviso: 'bajo' };
    case 'roca':
    case 'barra':
    case 'exterior': return { casilla, aviso: 'obstaculo' };
    default: return { casilla: destino };
  }
}

function boton(etiqueta: string, accion: () => void) {
  const nodo = document.createElement('button');
  nodo.type = 'button';
  nodo.textContent = etiqueta;
  nodo.addEventListener('click', accion);
  return nodo;
}

function parrafo(texto: string) {
  const nodo = document.createElement('p');
  nodo.textContent = texto;
  return nodo;
}

function opciones(...botones: HTMLButtonElement[]) {
  const grupo = document.createElement('div');
  grupo.className = 'tramo-opciones';
  grupo.append(...botones);
  return grupo;
}

function crearTablero() {
  const tabla = document.createElement('table');
  tabla.className = 'tramo-canteras-tablero';
  const leyenda = tabla.createCaption();
  leyenda.textContent = t.croquis;
  const cabecera = tabla.createTHead().insertRow();
  const cuerpo = tabla.createTBody();
  for (const etiqueta of ['', ...columnas]) {
    const titulo = document.createElement('th');
    titulo.scope = 'col';
    titulo.textContent = etiqueta;
    cabecera.append(titulo);
  }
  const casillas = new Map<CasillaCanteras, HTMLTableCellElement>();
  for (const fila of filas) {
    const renglon = cuerpo.insertRow();
    const titulo = document.createElement('th');
    titulo.scope = 'row';
    titulo.textContent = String(fila);
    renglon.append(titulo);
    for (const columna of columnas) {
      const casilla = `${columna}${fila}` as const;
      const celda = renglon.insertCell();
      const tipo = terreno(casilla);
      celda.className = `tramo-canteras-${tipo}`;
      celda.dataset.casilla = casilla;
      celda.textContent = t.terreno[tipo];
      casillas.set(casilla, celda);
    }
  }
  return { tabla, casillas };
}

export function abrirCanteras(ctx: ContextoReto<EstadoCanteras>): void {
  const seccion = document.createElement('section');
  seccion.className = 'tramo-canteras';
  ctx.cuerpo.replaceChildren(seccion);
  let estado = ctx.practica ? undefined : ctx.estado;

  function guardar(siguiente: EstadoCanteras) {
    estado = siguiente;
    if (!ctx.practica) ctx.guardar(siguiente);
  }

  function aviso(texto: string) {
    const nota = parrafo(texto);
    nota.className = 'tramo-canteras-aviso';
    nota.setAttribute('role', 'status');
    return nota;
  }

  function mostrarVisor(inicial: EstadoCanteras) {
    const ayuda = aviso(inicial.filtro ? t.filtro : t.reflejo);
    const orilla = document.createElement('div');
    orilla.className = 'tramo-canteras-visor';
    orilla.setAttribute('role', 'group');
    orilla.setAttribute('aria-label', t.visorTitulo);
    const boya = document.createElement('span');
    boya.textContent = t.miraBoya;
    const controlesBajos = (['B3', 'D3'] as const).map((bajo) => boton(t.marcaBajo(bajo), () => {
      if (!estado) return;
      const siguiente = marcarBajo(estado, bajo);
      if (siguiente === estado) return;
      guardar(siguiente);
      ayuda.textContent = siguiente.bajos.length === 2 ? t.dosBajos : t.unBajo;
      actualizar(siguiente);
    }));
    const acoplar = boton(t.acciones.acoplar, () => {
      if (!estado) return;
      const siguiente = acoplarFiltro(estado);
      guardar(siguiente);
      ayuda.textContent = t.filtro;
      actualizar(siguiente);
      controlesBajos[0].focus();
    });
    const mando = boton(t.acciones.mando, () => {
      if (!estado) return;
      const siguiente = abrirMando(estado);
      if (siguiente === estado) return;
      guardar(siguiente);
      mostrarMando(siguiente, false);
    });
    function actualizar(actual: EstadoCanteras) {
      orilla.classList.toggle('tramo-canteras-filtrado', actual.filtro);
      acoplar.hidden = actual.filtro;
      mando.disabled = actual.bajos.length !== 2;
      controlesBajos.forEach((control, indice) => {
        const bajo = indice === 0 ? 'B3' : 'D3';
        const marcado = actual.bajos.includes(bajo);
        control.hidden = !actual.filtro;
        control.textContent = marcado ? `${bajo} · ${t.bajoMarcado}` : t.marcaBajo(bajo);
        control.setAttribute('aria-pressed', String(marcado));
        control.classList.toggle('tramo-canteras-marcado', marcado);
      });
    }
    orilla.append(controlesBajos[0], boya, controlesBajos[1]);
    seccion.replaceChildren(ayuda, orilla, opciones(acoplar, mando,
      pedirPista(t.pistasVisor, ayuda), boton(t.acciones.cerrar, ctx.cerrar)));
    actualizar(inicial);
    (inicial.filtro ? controlesBajos[0] : acoplar).focus();
  }

  function pedirPista(pistas: string[], ayuda: HTMLParagraphElement) {
    let indice = 0;
    return boton(t.acciones.pista, () => {
      ayuda.textContent = pistas[indice];
      indice = Math.min(indice + 1, pistas.length - 1);
    });
  }

  function mostrarMando(inicial: EstadoCanteras, reanudar: boolean) {
    let actual = salidaCanteras(inicial);
    const pasos: CasillaCanteras[] = [];
    const { tabla, casillas } = crearTablero();
    const posicion = aviso('');
    const ayuda = aviso(reanudar ? (inicial.boya ? t.reanudarBoya : t.reanudarSalida) : t.mando);
    const controles = document.createElement('div');
    controles.className = 'tramo-canteras-controles';
    const flechas = { arriba: '↑', abajo: '↓', izquierda: '←', derecha: '→' } as const;
    const teclas: Partial<Record<string, DireccionCanteras>> = {
      ArrowUp: 'arriba', ArrowDown: 'abajo', ArrowLeft: 'izquierda', ArrowRight: 'derecha',
    };
    const direcciones = (Object.keys(movimientos) as DireccionCanteras[]).map((direccion) => {
      const control = boton(`${flechas[direccion]} ${t.direcciones[direccion]}`, () => mover(direccion));
      control.setAttribute('aria-label', t.direcciones[direccion]);
      return control;
    });
    controles.append(...direcciones);
    const entregar = boton(t.acciones.entregar, () => {
      if (!estado || !puedeEntregar(estado, actual)) return;
      if (!ctx.practica) ctx.completar();
      const titulo = document.createElement('h3');
      titulo.textContent = ctx.practica ? t.ensayoTerminado : t.premio;
      titulo.tabIndex = -1;
      seccion.replaceChildren(titulo, parrafo(ctx.practica ? t.ensayo : t.entrega));
      if (!ctx.practica) seccion.append(boton(t.acciones.isleta, () => ctx.navegar('isleta')));
      seccion.append(boton(t.acciones.cerrar, ctx.cerrar));
      titulo.focus();
    });
    const deshacer = boton(t.acciones.deshacer, () => {
      actual = pasos.pop() ?? actual;
      ayuda.textContent = '';
      actualizar();
    });
    const reiniciar = boton(t.acciones.reiniciar, () => {
      if (!estado) return;
      if (estado.boya) guardar({ ...estado, boya: false });
      actual = 'A4';
      pasos.length = 0;
      ayuda.textContent = t.reanudarSalida;
      actualizar();
    });

    function mover(direccion: DireccionCanteras) {
      if (!estado) return;
      const resultado = moverBarquilla(actual, direccion);
      if (resultado.aviso) {
        ayuda.textContent = t.avisos[resultado.aviso];
        return;
      }
      pasos.push(actual);
      actual = resultado.casilla;
      ayuda.textContent = '';
      if (actual === 'C3' && !estado.boya) {
        guardar({ ...estado, boya: true });
        ayuda.textContent = t.boya;
      }
      if (puedeEntregar(estado, actual)) ayuda.textContent = t.preparada;
      actualizar();
    }

    function actualizar() {
      for (const [casilla, celda] of casillas) {
        const ocupada = casilla === actual;
        celda.classList.toggle('tramo-canteras-jugador', ocupada);
        celda.textContent = ocupada ? t.marcaBarquilla : t.terreno[terreno(casilla)];
      }
      posicion.textContent = t.posicion(actual, t.terreno[terreno(actual)]);
      entregar.hidden = !estado || !puedeEntregar(estado, actual);
      deshacer.disabled = pasos.length === 0;
    }

    const mando = document.createElement('div');
    mando.className = 'tramo-canteras-mando';
    mando.addEventListener('keydown', (evento) => {
      const direccion = teclas[evento.key];
      if (direccion && !evento.altKey && !evento.ctrlKey && !evento.metaKey) {
        evento.preventDefault();
        evento.stopPropagation();
        if (!evento.repeat) mover(direccion);
      }
    });
    mando.append(tabla, posicion, ayuda, controles, opciones(entregar, deshacer, reiniciar,
      pedirPista(t.pistasMando, ayuda), boton(t.acciones.cerrar, ctx.cerrar)));
    seccion.replaceChildren(mando);
    actualizar();
    direcciones[0].focus();
  }

  function mostrarCatalejo(inicial: EstadoCanteras) {
    const usar = boton(t.acciones.mirar, () => {
      const siguiente = { ...inicial, fase: 'visor' } as const;
      guardar(siguiente);
      mostrarVisor(siguiente);
    });
    seccion.replaceChildren(parrafo(t.visor), opciones(usar, boton(t.acciones.cerrar, ctx.cerrar)));
    usar.focus();
  }

  if (ctx.practica) {
    seccion.append(parrafo(t.regreso), opciones(boton(t.acciones.repetir, () => {
      const siguiente: EstadoCanteras = { fase: 'mando', filtro: true, bajos: ['B3', 'D3'], boya: false };
      guardar(siguiente);
      mostrarMando(siguiente, false);
    }), boton(t.acciones.cerrar, ctx.cerrar)));
  } else if (estado?.fase === 'visor') mostrarVisor(estado);
  else if (estado?.fase === 'mando') mostrarMando(estado, true);
  else if (estado?.fase === 'catalejo') mostrarCatalejo(estado);
  else {
    seccion.append(parrafo(t.encargo), opciones(boton(t.acciones.jugar, () => {
      const siguiente: EstadoCanteras = { fase: 'catalejo', filtro: false, bajos: [], boya: false };
      guardar(siguiente);
      mostrarCatalejo(siguiente);
    }), boton(t.acciones.aplazar, () => {
      const cerrar = boton(t.acciones.cerrar, ctx.cerrar);
      seccion.replaceChildren(parrafo(t.despedida), cerrar);
      cerrar.focus();
    })));
  }
}
