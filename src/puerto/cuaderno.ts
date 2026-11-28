import { CUADERNO, PUERTO, TRAMO } from '../data/dialogos';
import { MISIONES } from '../data/misiones';
import type { Partida } from '../sistemas/SaveManager';
import { PREMIOS_TRAMO, siguienteTramo } from '../sistemas/TramoCanario';

export function nombreObjeto(id: string) {
  return CUADERNO.objetos[id] ?? Object.entries(TRAMO.objetos).find(([clave]) => clave === id)?.[1]
    ?? id.replaceAll('-', ' ');
}

export function crearCuaderno(partida: Partida) {
  const dialogo = document.createElement('dialog');
  dialogo.className = 'tramo cuaderno';
  dialogo.setAttribute('aria-labelledby', 'titulo-cuaderno');
  dialogo.innerHTML = `<header><h1 id="titulo-cuaderno"></h1><form method="dialog"><button autofocus>${PUERTO.cerrar}</button></form></header><div class="tramo-contenido"></div>`;
  const titulo = dialogo.querySelector('h1')!;
  const contenido = dialogo.querySelector('.tramo-contenido')!;

  function lista(textos: string[], encabezado?: string) {
    if (!textos.length) return;
    if (encabezado) {
      const h = document.createElement('h2');
      h.textContent = encabezado;
      contenido.append(h);
    }
    const ul = document.createElement('ul');
    for (const texto of textos) {
      const li = document.createElement('li');
      li.textContent = texto;
      ul.append(li);
    }
    contenido.append(ul);
  }

  return {
    dialogo,
    abrir(tipo: 'inventario' | 'misiones') {
      titulo.textContent = CUADERNO[tipo];
      contenido.replaceChildren();
      if (tipo === 'inventario') {
        if (partida.inventario.length) lista(partida.inventario.map(nombreObjeto));
        else {
          const p = document.createElement('p');
          p.textContent = CUADERNO.vacio;
          contenido.append(p);
        }
      } else {
        const grupos = { activa: [] as string[], completada: [] as string[], pendiente: [] as string[] };
        const rutaCompleta = Object.values(PREMIOS_TRAMO).every(id => partida.inventario.includes(id));
        grupos[rutaCompleta ? 'completada' : 'activa'].push(
          rutaCompleta ? TRAMO.nombre : `${TRAMO.nombre} · ${TRAMO.destinos[siguienteTramo(partida.inventario)]}`,
        );
        for (const mision of Object.values(MISIONES)) {
          const estado = partida.misiones[mision.id];
          grupos[estado?.estado ?? 'pendiente'].push(estado?.estado === 'activa'
            ? `${mision.titulo} · ${Math.min(estado.paso + 1, mision.pasos.length)}/${mision.pasos.length}`
            : mision.titulo);
        }
        lista(grupos.activa, CUADERNO.activas);
        lista(grupos.completada, CUADERNO.terminadas);
        lista(grupos.pendiente, CUADERNO.pendientes);
      }
      dialogo.showModal();
    },
  };
}
