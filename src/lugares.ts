import { ISLAS, type IslaId } from './data/islas';
import { PUEBLOS, type Pueblo } from './data/pueblos';
import { LUGARES as t } from './data/dialogos';
import { irA } from './sistemas/saltar';
import './lugares.css';

/** Ventana con todos los lugares 3D por isla: un toque y se salta allí. */
export function abrirLugares(): HTMLDialogElement {
  document.querySelector('dialog.lugares')?.remove();
  const ventana = document.createElement('dialog');
  ventana.className = 'lugares';
  const orden: IslaId[] = ['gran-canaria', 'tenerife', 'lanzarote', 'fuerteventura', 'la-gomera', 'la-palma', 'el-hierro'];
  const grupos = orden
    .map((id) => ISLAS[id])
    .map((isla) => ({
      isla,
      pueblos: (Object.keys(PUEBLOS) as Pueblo[]).filter((p) => PUEBLOS[p].isla === isla.id),
    }))
    .filter((g) => g.pueblos.length);
  ventana.innerHTML = `<header><div><h2>${t.titulo}</h2><p>${t.intro}</p></div>
      <button class="lugares-cerrar" aria-label="${t.cerrar}">✕</button></header>
    ${grupos
      .map(
        ({ isla, pueblos }) => `<section><h3>${isla.nombre}</h3><div>${pueblos
          .map((p) => `<button data-pueblo="${p}">${PUEBLOS[p].nombre}<small>${PUEBLOS[p].municipio}</small></button>`)
          .join('')}</div></section>`,
      )
      .join('')}`;
  ventana.addEventListener('click', (e) => {
    const boton = (e.target as HTMLElement).closest('button');
    if (e.target === ventana || boton?.classList.contains('lugares-cerrar')) return ventana.close();
    const pueblo = boton?.dataset.pueblo;
    if (!pueblo) return;
    ventana.close();
    irA('Puerto', { pueblo });
  });
  // Las teclas no deben llegar al juego mientras se elige.
  ventana.addEventListener('keydown', (e) => e.stopPropagation());
  ventana.addEventListener('close', () => ventana.remove());
  document.body.append(ventana);
  ventana.showModal();
  return ventana;
}
