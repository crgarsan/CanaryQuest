import { CANTERAS, MOGAN, TRAMO, TRAMO_AGAETE } from '../../data/dialogos';
import type { Partida } from '../../sistemas/SaveManager';
import { faltaParaTramo, PREMIOS_TRAMO, premiarTramo, siguienteTramo, type LugarTramo } from '../../sistemas/TramoCanario';
import type { ContextoReto } from './contrato';
import { crearRetratosDialogo } from '../retratosDialogo';
import { abrirMogan } from './mogan';
import { abrirAgaete } from './agaete';
import { abrirCanteras } from './canteras';
import './tramo.css';

const CONVERSACIONES = {
  mogan: { titulo: MOGAN.titulo, id: 'lidia', nombre: MOGAN.personaje },
  agaete: { titulo: TRAMO_AGAETE.titulo, id: 'vera', nombre: TRAMO_AGAETE.vera },
  'las-canteras': { titulo: CANTERAS.titulo, id: 'marisa', nombre: CANTERAS.personaje },
} as const;

type Destino = Parameters<ContextoReto<never>['navegar']>[0];

export function crearVistaTramo(
  lugar: LugarTramo,
  partida: Partida,
  guardarPartida: () => void,
  navegar: (destino: Destino) => void,
  elegirLugar: (destino: 'mogan' | 'agaete') => void,
  irAlEspigon: () => void,
) {
  let panel: HTMLDialogElement | undefined;

  function cerrar() {
    if (!panel) return;
    const actual = panel;
    panel = undefined;
    actual.close();
    actual.remove();
  }

  function abrir(enEspigon = false) {
    if (panel?.open) return;
    const ventana = document.createElement('dialog');
    panel = ventana;
    ventana.className = 'tramo';
    ventana.setAttribute('aria-labelledby', 'titulo-tramo');
    const conversacion = CONVERSACIONES[lugar];
    const cabecera = document.createElement('header');
    const titulo = document.createElement('h2');
    titulo.id = 'titulo-tramo';
    titulo.textContent = conversacion.titulo;
    const salir = document.createElement('button');
    salir.type = 'button';
    salir.textContent = TRAMO.cerrar;
    salir.addEventListener('click', cerrar);
    cabecera.append(titulo, salir);
    const contenido = document.createElement('div');
    contenido.className = 'tramo-contenido';
    const herramientas = document.createElement('p');
    herramientas.className = 'tramo-inventario';
    const actualizarHerramientas = () => {
      const objetos = Object.entries(TRAMO.objetos)
        .filter(([id]) => partida.inventario.includes(id))
        .map(([, nombre]) => nombre);
      herramientas.hidden = !objetos.length;
      herramientas.textContent = objetos.length ? TRAMO.inventario + ' · ' + objetos.join(' · ') : '';
    };
    actualizarHerramientas();
    ventana.append(cabecera, crearRetratosDialogo(conversacion.id, conversacion.nombre), contenido, herramientas);
    ventana.addEventListener('keydown', (event) => event.stopPropagation());
    ventana.addEventListener('close', () => {
      if (panel === ventana) panel = undefined;
      ventana.remove();
    });
    document.body.append(ventana);
    ventana.showModal();

    const falta = faltaParaTramo(lugar, partida.inventario);
    if (falta) {
      const mensaje = document.createElement('p');
      mensaje.textContent = TRAMO.falta[falta];
      const destino = falta === 'catalejo-pescadora' ? 'mogan' : 'agaete';
      const ir = document.createElement('button');
      ir.type = 'button';
      ir.textContent = destino === 'mogan' ? TRAMO.irMogan : TRAMO.irAgaete;
      ir.addEventListener('click', () => {
        cerrar();
        elegirLugar(destino);
      });
      contenido.append(mensaje, ir);
      ir.focus();
      return;
    }

    const practica = partida.inventario.includes(PREMIOS_TRAMO[lugar]);
    const progreso = partida.tramoCanario ?? {};
    function contexto<T>(estado: T | undefined, actualizar: (nuevo: T) => void): ContextoReto<T> {
      const actualizarProgreso = (nuevo: T) => {
        actualizar(nuevo);
        partida.tramoCanario = progreso;
      };
      return {
        cuerpo: contenido,
        estado,
        practica,
        enEspigon,
        irAlEspigon: () => {
          cerrar();
          irAlEspigon();
        },
        guardar(nuevo) {
          if (practica) return;
          actualizarProgreso(nuevo);
          guardarPartida();
        },
        completar(nuevo) {
          if (premiarTramo(lugar, partida.inventario)) {
            if (nuevo !== undefined) actualizarProgreso(nuevo);
            guardarPartida();
          }
          actualizarHerramientas();
        },
        cerrar,
        navegar: (destino) => {
          cerrar();
          navegar(destino);
        },
      };
    }
    switch (lugar) {
      case 'mogan':
        abrirMogan(contexto(progreso.mogan, (nuevo) => { progreso.mogan = nuevo; }));
        break;
      case 'agaete':
        abrirAgaete(contexto(progreso.agaete, (nuevo) => { progreso.agaete = nuevo; }));
        break;
      case 'las-canteras':
        abrirCanteras(contexto(progreso['las-canteras'], (nuevo) => { progreso['las-canteras'] = nuevo; }));
        break;
    }
    if (document.activeElement === salir) contenido.querySelector<HTMLElement>('button, select')?.focus();
  }

  return {
    abrir,
    cerrar,
    get abierta() { return !!panel?.open; },
    objetivo: () => TRAMO.destinos[siguienteTramo(partida.inventario)],
  };
}
