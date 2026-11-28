import {
  AUMENTOS, comprobarEncuadre, comprobarZona, encuadreInicial, GIROS, pistaEncuadre,
  POSICIONES, reanudarComparacion, ZONAS, type EstadoAgaete, type ZonaAgaete,
} from '../../data/tramoAgaete';
import { TRAMO_AGAETE as t } from '../../data/dialogos';
import type { ContextoReto } from './contrato';

export type { EstadoAgaete } from '../../data/tramoAgaete';

type Punto = readonly [number, number];

const ANCHO = 560;
const ALTO = 245;
const ORIGEN_X = 280;
const AGUA = 178;
const BORDE: Punto = [-45, -7];
const PIE: Punto = [101, -5];
const LADERA: Punto[] = [
  [-300, 5], [-300, -72], [-252, -87], [-223, -118], [-198, -109], [-172, -129],
  [-151, -106], [-137, -110], [-123, -89], [-110, -91], [-99, -70], [-86, -67],
  [-81, -51], [-62, -43], [-59, -23], BORDE, [-36, 5],
];
const ROQUE: Punto[] = [
  [72, 5], [80, -8], [83, -22], [91, -29], [100, -43],
  [111, -38], [116, -25], [126, -23], [134, -5], [142, 5],
];
const PUNTA: Punto[] = [
  [93, -33], [101, -49], [105, -71], [104, -94], [109, -118], [107, -127],
  [112, -137], [119, -138], [125, -129], [125, -117], [120, -106], [120, -82],
  [116, -59], [114, -38],
];

function trazar(ctx: CanvasRenderingContext2D, puntos: Punto[]): void {
  ctx.beginPath();
  for (const [x, y] of puntos) ctx.lineTo(x, y);
  ctx.closePath();
}

function roca(ctx: CanvasRenderingContext2D, puntos: Punto[], color: string): void {
  trazar(ctx, puntos);
  ctx.fillStyle = color;
  ctx.fill();
}

function marca(ctx: CanvasRenderingContext2D, [x, y]: Punto, circular: boolean): void {
  ctx.beginPath();
  if (circular) ctx.arc(x, y, 6, 0, Math.PI * 2);
  else ctx.rect(x - 5, y - 5, 10, 10);
  ctx.fillStyle = '#14293a';
  ctx.strokeStyle = '#ffeabb';
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
}

function dibujar(canvas: HTMLCanvasElement, estado: EstadoAgaete): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const cielo = ctx.createLinearGradient(0, 0, 0, AGUA);
  cielo.addColorStop(0, '#437891');
  cielo.addColorStop(1, '#edc392');
  ctx.fillStyle = cielo;
  ctx.fillRect(0, 0, ANCHO, AGUA);
  ctx.fillStyle = '#356477';
  ctx.fillRect(0, AGUA, ANCHO, ALTO - AGUA);
  ctx.fillStyle = '#80adb0';
  for (let x = 0; x < ANCHO; x += 44) ctx.fillRect(x, AGUA + 9 + (x % 3) * 12, 25, 1);
  const punto = { darsena: [-24, 10, 0.8], muelle: [0, 0, 1], playa: [19, -16, 1.12] }[estado.posicion];
  const giro = { izquierda: 90, centro: 45, derecha: 0 }[estado.giro];
  const aumento = estado.aumento / 1.5;
  const comparando = estado.fase === 'comparacion';
  ctx.save();
  ctx.translate(ORIGEN_X + punto[0] + giro, AGUA + punto[1]);
  ctx.scale(aumento * punto[2], aumento);
  roca(ctx, LADERA, '#454756');
  roca(ctx, ROQUE, '#514b56');
  if (comparando && estado.perfil === 'antiguo') roca(ctx, PUNTA, '#514b56');
  roca(ctx, [[-300, 5], [-300, -37], [-219, -47], [-182, -33], [-150, -46], [-111, -22],
    [-59, -23], [-36, 5]], '#66606a');
  if (!comparando) {
    marca(ctx, BORDE, false);
    marca(ctx, PIE, true);
  }
  ctx.restore();

  ctx.save();
  ctx.translate(ORIGEN_X, AGUA);
  if (!comparando) {
    ctx.strokeStyle = '#fff0cc';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    for (const silueta of [LADERA, ROQUE, PUNTA]) {
      trazar(ctx, silueta);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    marca(ctx, BORDE, false);
    marca(ctx, PIE, true);
  }
  ctx.restore();
}

function boton(texto: string, accion: () => void): HTMLButtonElement {
  const elemento = document.createElement('button');
  elemento.type = 'button';
  elemento.textContent = texto;
  elemento.addEventListener('click', accion);
  return elemento;
}

function contenedor(clase: string): HTMLDivElement {
  const elemento = document.createElement('div');
  elemento.className = clase;
  return elemento;
}

function parrafo(texto: string): HTMLParagraphElement {
  const elemento = document.createElement('p');
  elemento.textContent = texto;
  return elemento;
}

function control<T extends string | number>(
  titulo: string, opciones: ReadonlyArray<{ valor: T; etiqueta: string }>, elegido: T,
  alCambiar: (valor: T) => void,
): HTMLLabelElement {
  const etiqueta = document.createElement('label');
  const selector = document.createElement('select');
  etiqueta.append(titulo, selector);
  for (const { valor, etiqueta } of opciones) selector.add(new Option(etiqueta, String(valor)));
  selector.value = String(elegido);
  selector.addEventListener('change', () => {
    const opcion = opciones.find(({ valor }) => String(valor) === selector.value);
    if (opcion) alCambiar(opcion.valor);
  });
  return etiqueta;
}

export function abrirAgaete(ctx: ContextoReto<EstadoAgaete>): void {
  let estado = ctx.practica ? reanudarComparacion(ctx.estado) : ctx.estado ?? encuadreInicial();

  function aplicar(cambio: Partial<EstadoAgaete>): void {
    estado = { ...estado, ...cambio };
    ctx.guardar(estado);
  }

  function vista(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = ANCHO;
    canvas.height = ALTO;
    canvas.style.width = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', t.visor);
    dibujar(canvas, estado);
    return canvas;
  }

  function botones(...acciones: HTMLButtonElement[]): HTMLDivElement {
    const grupo = contenedor('tramo-opciones');
    grupo.append(...acciones);
    return grupo;
  }

  function montar(...elementos: HTMLElement[]): void {
    const focoDentro = ctx.cuerpo.contains(document.activeElement);
    ctx.cuerpo.replaceChildren(...elementos);
    const primero = ctx.cuerpo.querySelector<HTMLElement>('button, select');
    primero?.setAttribute('data-tramo-foco', '');
    if (focoDentro) primero?.focus({ preventScroll: true });
  }

  function entrega(): void {
    const titulo = document.createElement('h3');
    titulo.textContent = t.premio;
    montar(titulo, parrafo(t.aciertoCambio), parrafo(t.entrega), parrafo(t.partida),
      botones(boton(t.continuar, () => ctx.navegar('las-canteras')), boton(t.cerrar, ctx.cerrar)));
  }

  function comparar(texto: string): void {
    const canvas = vista();
    const descripcion = parrafo(t.descripcionActual);
    const mensaje = parrafo(texto);
    mensaje.setAttribute('role', 'status');
    const anterior = boton(t.antes, () => actualizarPerfil('antiguo'));
    const actual = boton(t.actual, () => actualizarPerfil('actual'));

    function refrescarPerfil(): void {
      const antiguo = estado.perfil === 'antiguo';
      anterior.setAttribute('aria-pressed', String(antiguo));
      actual.setAttribute('aria-pressed', String(!antiguo));
      descripcion.textContent = antiguo ? t.descripcionAntigua : t.descripcionActual;
      canvas.setAttribute('aria-label', descripcion.textContent);
      dibujar(canvas, estado);
    }

    function actualizarPerfil(perfil: EstadoAgaete['perfil']): void {
      aplicar({ perfil });
      refrescarPerfil();
    }

    refrescarPerfil();
    if (ctx.practica) {
      montar(parrafo(t.revisar), canvas, descripcion, botones(anterior, actual),
        botones(boton(t.continuar, () => ctx.navegar('las-canteras')), boton(t.cerrar, ctx.cerrar)));
      return;
    }

    const elegir = (zona: ZonaAgaete) => {
      if (!comprobarZona(estado, zona)) {
        mensaje.textContent = zona === 'base' ? t.errorBase : t.errorAcantilado;
        return;
      }
      ctx.completar();
      entrega();
    };
    canvas.addEventListener('click', (evento) => {
      const marco = canvas.getBoundingClientRect();
      const x = (evento.clientX - marco.left) * ANCHO / marco.width - ORIGEN_X;
      const y = (evento.clientY - marco.top) * ALTO / marco.height - AGUA;
      if (x >= 72 && x <= 142 && y >= -43 && y <= 5) elegir('base');
      else if (x >= 93 && x <= 132 && y >= -142 && y < -43) elegir('punta');
      else if (x >= -130 && x <= -36 && y >= -90 && y <= 5) elegir('acantilado');
    });
    montar(parrafo(t.pregunta), canvas, descripcion, botones(anterior, actual), mensaje,
      botones(...ZONAS.map(({ valor, etiqueta }) => boton(etiqueta, () => elegir(valor)))),
      botones(boton(t.ayuda, () => { mensaje.textContent = t.pistaCambio; }), boton(t.salir, ctx.cerrar)));
  }

  function encuadrar(texto: string): void {
    const canvas = vista();
    const mensaje = parrafo(texto);
    mensaje.setAttribute('role', 'status');
    const controles = contenedor('tramo-controles');
    const actualizar = (cambio: Partial<EstadoAgaete>) => {
      aplicar(cambio);
      dibujar(canvas, estado);
      mensaje.textContent = comprobarEncuadre(estado) ? t.alineado : '';
    };
    controles.append(
      control(t.posicion, POSICIONES, estado.posicion, (posicion) => actualizar({ posicion })),
      control(t.giro, GIROS, estado.giro, (giro) => actualizar({ giro })),
      control(t.aumento, AUMENTOS, estado.aumento, (aumento) => actualizar({ aumento })),
    );
    const ayudar = () => {
      aplicar({ ayudas: estado.ayudas + 1 });
      mensaje.textContent = pistaEncuadre(estado, estado.ayudas);
    };
    const comprobar = () => {
      if (!comprobarEncuadre(estado)) {
        ayudar();
        return;
      }
      aplicar({ fase: 'comparacion' });
      comparar(t.aciertoEncuadre);
    };
    montar(parrafo(t.encuadre), canvas, parrafo(t.leyenda), controles, mensaje,
      botones(boton(t.comprobar, comprobar), boton(t.ayuda, ayudar), boton(t.salir, ctx.cerrar)));
  }

  function preparar(): void {
    aplicar({ fase: 'visor' });
    montar(parrafo(t.encargo), botones(boton(t.usar, () => {
      aplicar({ fase: 'encuadre' });
      encuadrar('');
    }), boton(t.aplazar, ctx.cerrar)));
  }

  if (ctx.practica) comparar(t.revisar);
  else if (ctx.estado) {
    if (estado.fase === 'comparacion') comparar(t.retomarComparacion);
    else if (estado.fase === 'encuadre') encuadrar(t.reanudar);
    else preparar();
  } else {
    montar(parrafo(t.saludo), botones(boton(t.aceptar, preparar), boton(t.aplazar, () => {
      montar(parrafo(t.despedida), botones(boton(t.cerrar, ctx.cerrar)));
    })));
  }
}
