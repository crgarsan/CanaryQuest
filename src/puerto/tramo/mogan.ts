import { ESPECIES_MOGAN, MOGAN } from '../../data/dialogos';
import { dibujarCaptura, dibujarCatalejo, dibujarEspigon, lienzoMogan } from './arteMogan';
import type { ContextoReto } from './contrato';

type PuntoPesca = 'abierta' | 'piedras';
type Especie = typeof ESPECIES_MOGAN[number]['nombre'];
type DestinoCaptura = 'soltar' | 'guardar';

export type EstadoMogan =
  | { fase: 'espigon' }
  | { fase: 'identificar'; pistas: 0 | 1 | 2 }
  | { fase: 'soltar' }
  | { fase: 'completada'; destino: DestinoCaptura };

type ProgresoMogan = EstadoMogan | undefined;
type AccionMogan =
  | { tipo: 'aceptar' | 'pista' | DestinoCaptura }
  | { tipo: 'recoger'; punto: PuntoPesca | undefined; ondas: number }
  | { tipo: 'identificar'; especie: Especie };

export function avanzarMogan(estado: ProgresoMogan, accion: AccionMogan): ProgresoMogan {
  if (!estado) return accion.tipo === 'aceptar' ? { fase: 'espigon' } : estado;
  switch (estado.fase) {
    case 'espigon':
      return accion.tipo === 'recoger' && accion.punto === 'abierta' && accion.ondas === 3
        ? { fase: 'identificar', pistas: 0 }
        : estado;
    case 'identificar':
      if (accion.tipo === 'identificar' && accion.especie === 'Vieja') return { fase: 'soltar' };
      if (accion.tipo !== 'identificar' && accion.tipo !== 'pista') return estado;
      if (estado.pistas === 2) return estado;
      return { fase: 'identificar', pistas: estado.pistas === 0 ? 1 : 2 };
    case 'soltar':
      if (accion.tipo === 'soltar' || accion.tipo === 'guardar') {
        return { fase: 'completada', destino: accion.tipo };
      }
      return estado;
    case 'completada':
      return estado;
  }
}

function parrafo(texto: string) {
  const elemento = document.createElement('p');
  elemento.textContent = texto;
  return elemento;
}

function boton(texto: string, hacer: () => void) {
  const elemento = document.createElement('button');
  elemento.type = 'button';
  elemento.textContent = texto;
  elemento.addEventListener('click', hacer);
  return elemento;
}

function controles(...botones: HTMLButtonElement[]) {
  const fila = document.createElement('div');
  fila.className = 'tramo-controles';
  fila.append(...botones);
  return fila;
}

export function abrirMogan(ctx: ContextoReto<EstadoMogan>): void {
  let estado: ProgresoMogan = ctx.estado;
  if (ctx.practica) estado = ctx.enEspigon ? { fase: 'espigon' } : undefined;
  let ampliada = false;
  const b = MOGAN.botones;

  function mostrar(...elementos: HTMLElement[]) {
    const reenfocar = ctx.cuerpo.contains(document.activeElement);
    ctx.cuerpo.replaceChildren(...elementos);
    if (reenfocar) ctx.cuerpo.querySelector('button')?.focus();
  }

  function paso(accion: AccionMogan) {
    const siguiente = avanzarMogan(estado, accion);
    if (siguiente === estado) return;
    estado = siguiente;
    if (!ctx.practica) {
      if (siguiente?.fase === 'completada') ctx.completar(siguiente);
      else if (siguiente) ctx.guardar(siguiente);
    }
    if (accion.tipo === 'aceptar' && ctx.irAlEspigon && !ctx.enEspigon) ctx.irAlEspigon();
    else renderizar();
  }

  function encargo() {
    if (ctx.practica) {
      mostrar(
        parrafo(MOGAN.practica),
        controles(boton(b.practicar, () => paso({ tipo: 'aceptar' })), boton(b.seguir, ctx.cerrar)),
      );
      return;
    }
    const posponer = () => mostrar(parrafo(MOGAN.masTarde), controles(boton(b.volver, ctx.cerrar)));
    mostrar(
      ...MOGAN.encargo.map(parrafo),
      controles(boton(b.aceptar, () => paso({ tipo: 'aceptar' })), boton(b.masTarde, posponer)),
    );
  }

  function pesca() {
    const lienzo = lienzoMogan(MOGAN.visual.espigon);
    const aviso = parrafo(MOGAN.elegirPunto);
    aviso.setAttribute('role', 'status');
    let punto: PuntoPesca | undefined;
    let ondas = 0;
    let lanzado = false;

    function elegir(elegido: PuntoPesca) {
      punto = elegido;
      agua.setAttribute('aria-pressed', String(punto === 'abierta'));
      piedras.setAttribute('aria-pressed', String(punto === 'piedras'));
      lanzar.disabled = false;
      dibujarEspigon(lienzo, punto);
      aviso.textContent = MOGAN.preparar;
    }

    function onda(numero: number) {
      if (!lienzo.isConnected || ondas >= numero) return;
      ondas = numero;
      dibujarEspigon(lienzo, punto, ondas, lanzado);
      if (ondas === 3) {
        aviso.textContent = MOGAN.picada;
        if (document.activeElement === saltar) recoger.focus();
        saltar.disabled = true;
      } else {
        window.setTimeout(() => onda(numero + 1), 600);
      }
    }

    const agua = boton(b.abierta, () => elegir('abierta'));
    const piedras = boton(b.piedras, () => elegir('piedras'));
    agua.setAttribute('aria-pressed', 'false');
    piedras.setAttribute('aria-pressed', 'false');
    const lanzar = boton(b.lanzar, () => {
      lanzar.disabled = true;
      if (punto === 'piedras') {
        punto = undefined;
        piedras.setAttribute('aria-pressed', 'false');
        dibujarEspigon(lienzo);
        aviso.textContent = MOGAN.piedras;
        agua.focus();
        return;
      }
      if (!punto) return;
      lanzado = true;
      agua.disabled = piedras.disabled = true;
      recoger.disabled = saltar.disabled = false;
      recoger.focus();
      dibujarEspigon(lienzo, punto, 0, true);
      aviso.textContent = MOGAN.lanzar;
      window.setTimeout(() => onda(1), 600);
    });
    lanzar.disabled = true;
    const recoger = boton(b.recoger, () => {
      if (ondas < 3) {
        aviso.textContent = MOGAN.pronto;
        return;
      }
      paso({ tipo: 'recoger', punto, ondas });
    });
    const saltar = boton(b.saltar, () => onda(3));
    recoger.disabled = saltar.disabled = true;
    dibujarEspigon(lienzo);
    mostrar(lienzo, aviso, controles(agua, piedras), controles(lanzar, recoger, saltar));
  }

  function identificar(pistas: 0 | 1 | 2) {
    const pregunta = document.createElement('h3');
    pregunta.textContent = MOGAN.pregunta;
    const lienzo = lienzoMogan(ampliada ? MOGAN.visual.hocico : MOGAN.visual.captura);
    const zoom = boton(ampliada ? b.restaurar : b.ampliar, () => {
      ampliada = !ampliada;
      identificar(pistas);
    });
    const pedir = boton(pistas === 0 ? b.pista : b.otraPista, () => paso({ tipo: 'pista' }));
    pedir.disabled = pistas === 2;
    const opciones = document.createElement('div');
    opciones.className = 'tramo-opciones';
    opciones.setAttribute('role', 'group');
    opciones.setAttribute('aria-label', MOGAN.pregunta);
    const observacion = parrafo(pistas ? MOGAN.pistas[pistas - 1] : MOGAN.capturada);
    observacion.setAttribute('role', 'status');
    opciones.append(...ESPECIES_MOGAN.map(({ nombre }, i) =>
      boton(`${'ABCD'[i]}. ${nombre}`, () => {
        if (pistas === 2 && nombre !== 'Vieja') {
          observacion.textContent = MOGAN.reintentar(nombre);
        } else paso({ tipo: 'identificar', especie: nombre });
      }),
    ));
    const elementos: HTMLElement[] = [pregunta, lienzo, parrafo(MOGAN.descripcion), observacion];
    if (pistas === 2) {
      const guia = document.createElement('ul');
      for (const especie of ESPECIES_MOGAN) {
        const entrada = document.createElement('li');
        const nombre = document.createElement('strong');
        nombre.textContent = `${especie.nombre}. `;
        entrada.append(nombre, especie.pista);
        guia.append(entrada);
      }
      elementos.push(guia);
    }
    dibujarCaptura(lienzo, ampliada, pistas > 0);
    mostrar(...elementos, controles(zoom, pedir), opciones);
  }

  function elegirDestino() {
    const lienzo = lienzoMogan(MOGAN.visual.captura);
    dibujarCaptura(lienzo, false, false);
    mostrar(lienzo, parrafo(MOGAN.acierto), controles(
      boton(b.soltar, () => paso({ tipo: 'soltar' })),
      boton(b.guardar, () => paso({ tipo: 'guardar' })),
    ));
  }

  function despedida(destino: DestinoCaptura) {
    const mensaje = destino === 'soltar' ? MOGAN.agua : MOGAN.guardado;
    const lienzo = lienzoMogan(destino === 'soltar' ? MOGAN.agua : MOGAN.visual.captura);
    const mostrarCatalejo = () => {
      lienzo.setAttribute('aria-label', MOGAN.visual.catalejo);
      dibujarCatalejo(lienzo);
    };
    if (destino === 'soltar' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      dibujarCaptura(lienzo, false, false);
      let inicio: number | undefined;
      const animar = (tiempo: number) => {
        if (!lienzo.isConnected) return;
        inicio ??= tiempo;
        const avance = Math.min(1, (tiempo - inicio) / 620);
        dibujarCaptura(lienzo, false, false, avance);
        if (avance < 1) window.requestAnimationFrame(animar);
        else if (!ctx.practica) mostrarCatalejo();
      };
      window.requestAnimationFrame(animar);
    } else if (!ctx.practica) mostrarCatalejo();
    else dibujarCaptura(lienzo, false, false, destino === 'soltar' ? 1 : 0);
    const informacion = parrafo('');
    informacion.setAttribute('role', 'status');
    const resultado = parrafo(ctx.practica ? mensaje : MOGAN.premio);
    resultado.setAttribute('role', 'status');
    mostrar(
      lienzo,
      resultado,
      ...(ctx.practica ? [] : [parrafo(mensaje), parrafo(MOGAN.despedida)]),
      informacion,
      controles(
        boton(b.embarcadero, () => ctx.navegar('agaete')),
        boton(b.viaje, () => { informacion.textContent = MOGAN.viaje; }),
        boton(b.memoria, () => { informacion.textContent = MOGAN.memoria; }),
        boton(b.volver, ctx.cerrar),
      ),
    );
  }

  function renderizar() {
    if (estado?.fase === 'completada') despedida(estado.destino);
    else if (!estado) encargo();
    else if (ctx.irAlEspigon && !ctx.enEspigon) {
      mostrar(
        parrafo(MOGAN.reanudar),
        controles(boton(b.irAlPunto, ctx.irAlEspigon), boton(b.masTarde, ctx.cerrar)),
      );
    } else if (estado.fase === 'identificar') identificar(estado.pistas);
    else if (estado.fase === 'soltar') elegirDestino();
    else pesca();
  }

  renderizar();
}
