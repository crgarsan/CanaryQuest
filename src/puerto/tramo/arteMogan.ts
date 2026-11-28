type PuntoPesca = 'abierta' | 'piedras';

const ANCHO = 400;
const ALTO = 190;

export function lienzoMogan(etiqueta: string): HTMLCanvasElement {
  const lienzo = document.createElement('canvas');
  lienzo.width = ANCHO;
  lienzo.height = ALTO;
  lienzo.setAttribute('role', 'img');
  lienzo.setAttribute('aria-label', etiqueta);
  return lienzo;
}

function forma(ctx: CanvasRenderingContext2D, trazado: string, color: string | CanvasGradient) {
  ctx.fillStyle = color;
  ctx.fill(new Path2D(trazado));
}

function agua(ctx: CanvasRenderingContext2D) {
  const fondo = ctx.createLinearGradient(0, 0, 0, ALTO);
  fondo.addColorStop(0, '#206880');
  fondo.addColorStop(1, '#102d48');
  ctx.fillStyle = fondo;
  ctx.fillRect(0, 0, ANCHO, ALTO);
  ctx.strokeStyle = '#45969c';
  ctx.lineWidth = 1.4;
  for (let y = 12; y < ALTO; y += 23) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(90, y + 8, 190, y);
    ctx.quadraticCurveTo(300, y - 8, ANCHO, y);
    ctx.stroke();
  }
}

export function dibujarEspigon(lienzo: HTMLCanvasElement, punto?: PuntoPesca, ondas = 0, lanzado = false) {
  const ctx = lienzo.getContext('2d');
  if (!ctx) return;
  agua(ctx);
  forma(ctx, 'M0 109 L25 91 L51 99 L71 114 L102 117 L127 142 L134 190 H0Z', '#77818a');
  forma(ctx, 'M0 123 L26 110 L49 116 L66 132 L98 136 L116 157 L126 190 H0Z', '#394b5f');
  forma(ctx, 'M0 139 L24 129 L43 134 L62 153 L92 155 L109 175 L116 190 H0Z', '#cbc8ac');
  ctx.strokeStyle = '#f2e3ad';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(264, 99, 29, 15, 0, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.stroke(new Path2D('M150 107 L167 122 L150 137 L133 122Z'));
  if (!punto) return;
  const [x, y] = punto === 'abierta' ? [264, 99] : [150, 122];
  ctx.fillStyle = '#f2e3ad';
  ctx.fillRect(x - 2, y - 2, 4, 4);
  if (!lanzado) return;
  ctx.strokeStyle = '#faf3d3';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(50, 144);
  ctx.quadraticCurveTo(128, 38, x, y);
  ctx.stroke();
  ctx.lineWidth = 1.7;
  for (let i = 0; i < ondas; i++) {
    ctx.beginPath();
    ctx.ellipse(x, y, 36 + i * 11, 19 + i * 5, 0, 0, 2 * Math.PI);
    ctx.stroke();
  }
  const boyaY = ondas === 3 ? y + 1 : y - 9;
  forma(ctx, `M${x - 6} ${boyaY} Q${x - 5} ${boyaY - 13} ${x + 6} ${boyaY}Z`, '#f18c5b');
}

export function dibujarCaptura(lienzo: HTMLCanvasElement, ampliar: boolean, resaltar: boolean, salida = 0) {
  const ctx = lienzo.getContext('2d');
  if (!ctx) return;
  agua(ctx);
  ctx.save();
  if (ampliar) {
    ctx.translate(53, -145);
    ctx.scale(2.55, 2.55);
  } else if (salida > 0) {
    ctx.translate(salida * 120, salida * 46);
    ctx.scale(1 - salida * 0.42, 1 - salida * 0.42);
    ctx.globalAlpha = 1 - salida;
  }
  const cuerpo = 'M282 91 C254 55 205 45 161 47 C106 50 75 70 62 88 L48 100 L51 108 L67 113 C107 145 179 152 222 135 Q255 123 282 108 L291 103Z';
  const piel = ctx.createLinearGradient(0, 49, 0, 145);
  piel.addColorStop(0, '#ac3c42');
  piel.addColorStop(0.48, '#eb6351');
  piel.addColorStop(1, '#f1a253');
  forma(ctx, 'M272 94 C302 72 327 66 343 69 Q356 95 347 119 C335 133 306 124 273 108Z', '#cd5348');
  forma(ctx, 'M110 64 Q119 43 137 38 Q204 23 259 62 L280 89 L240 65Z', '#ca524a');
  forma(ctx, 'M246 126 Q232 152 202 155 L160 151 L164 139Z', '#cd6250');
  forma(ctx, cuerpo, piel);
  ctx.save();
  ctx.clip(new Path2D(cuerpo));
  forma(ctx, 'M97 63 Q142 38 200 43 C189 62 171 76 152 90 Q134 108 119 105 Q100 96 97 63Z', '#899396');
  forma(ctx, 'M102 84 Q118 87 126 98 L136 111 Q123 125 108 111Z', '#d8b657');
  forma(ctx, 'M171 131 C197 109 230 99 264 103 L280 106 Q225 143 170 144Z', '#efc15f');
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = '#682237';
  ctx.globalAlpha *= 0.19;
  for (let y = 68; y <= 132; y += 9) {
    for (let x = 125 + (y % 2) * 6; x <= 264; x += 12) {
      ctx.beginPath();
      ctx.arc(x, y, 7, -0.7, 0.7);
      ctx.stroke();
    }
  }
  ctx.restore();
  forma(ctx, 'M116 100 C136 93 156 103 167 113 Q142 120 120 111Z', '#bd4544');
  forma(ctx, 'M48 100 Q55 92 62 96 L59 103 L50 106 L46 105Z', '#f3e2bb');
  forma(ctx, 'M48 106 L59 104 L61 107 L54 111 L48 109Z', '#d2c6ab');
  forma(ctx, 'M70 86 A8 8 0 1 1 86 86 A8 8 0 1 1 70 86Z', '#f4c576');
  forma(ctx, 'M73 86 A4 4 0 1 1 81 86 A4 4 0 1 1 73 86Z', '#1c2739');
  if (resaltar) {
    ctx.strokeStyle = '#fff2b6';
    ctx.lineWidth = ampliar ? 1.1 : 2.3;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.ellipse(56, 104, 19, 16, 0, 0, 2 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

function tuboLaton(ctx: CanvasRenderingContext2D, desde: number, hasta: number, radio: number) {
  const metal = ctx.createLinearGradient(0, -radio, 0, radio);
  metal.addColorStop(0, '#9b542a');
  metal.addColorStop(0.22, '#f9d684');
  metal.addColorStop(0.45, '#daa447');
  metal.addColorStop(0.75, '#b27535');
  metal.addColorStop(1, '#663d2c');
  ctx.fillStyle = metal;
  ctx.fillRect(desde, -radio, hasta - desde, 2 * radio);
  ctx.beginPath();
  ctx.ellipse(hasta, 0, 4, radio, 0, 0, 2 * Math.PI);
  ctx.fill();
}

/** Ilustración de la recompensa: catalejo extensible con empuñadura de cuero. */
export function dibujarCatalejo(lienzo: HTMLCanvasElement) {
  const ctx = lienzo.getContext('2d');
  if (!ctx) return;
  agua(ctx);
  const luz = ctx.createRadialGradient(200, 91, 18, 200, 91, 165);
  luz.addColorStop(0, '#e8bd642f');
  luz.addColorStop(1, '#e8bd6400');
  ctx.fillStyle = luz;
  ctx.fillRect(0, 0, ANCHO, ALTO);

  ctx.save();
  ctx.translate(199, 95);
  ctx.rotate(-0.25);
  ctx.save();
  ctx.shadowBlur = 13;
  ctx.shadowColor = '#0b2032';
  ctx.fillStyle = '#10293aab';
  ctx.beginPath();
  ctx.ellipse(0, 16, 132, 14, 0, 0, 2 * Math.PI);
  ctx.fill();
  ctx.restore();

  tuboLaton(ctx, -132, -105, 7);
  tuboLaton(ctx, -133, -123, 10);
  tuboLaton(ctx, -109, -58, 11);
  tuboLaton(ctx, -65, -20, 15);
  tuboLaton(ctx, -31, 117, 19);
  tuboLaton(ctx, -35, -26, 20);

  const cuero = ctx.createLinearGradient(0, -18, 0, 18);
  cuero.addColorStop(0, '#49352d');
  cuero.addColorStop(0.28, '#a86d4c');
  cuero.addColorStop(0.58, '#71462f');
  cuero.addColorStop(1, '#35282b');
  forma(ctx, 'M-19 -18 H79 Q84 0 79 18 H-19 Q-24 0 -19 -18Z', cuero);
  ctx.strokeStyle = '#deb180a6';
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  for (let x = -14; x < 77; x += 7) {
    ctx.moveTo(x, 11);
    ctx.lineTo(x + 3, 13);
  }
  ctx.stroke();

  tuboLaton(ctx, 83, 117, 22);
  tuboLaton(ctx, 104, 121, 24);
  ctx.fillStyle = '#6f432c';
  ctx.beginPath();
  ctx.ellipse(121, 0, 8, 23, 0, 0, 2 * Math.PI);
  ctx.fill();
  const cristal = ctx.createLinearGradient(0, -20, 0, 20);
  cristal.addColorStop(0, '#d4efe4');
  cristal.addColorStop(0.36, '#6cb9c2');
  cristal.addColorStop(0.68, '#2d6b87');
  cristal.addColorStop(1, '#193a52');
  ctx.fillStyle = cristal;
  ctx.beginPath();
  ctx.ellipse(123, 0, 5.5, 18, 0, 0, 2 * Math.PI);
  ctx.fill();
  forma(ctx, 'M120 -12 Q124 -20 125 -9 L124 -5 Q121 -10 120 -12Z', '#ecfff3b3');
  ctx.restore();
}
