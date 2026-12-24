// Herramientas de dibujo del viaje. Todo se pinta en un lienzo pequeño que el navegador
// agranda sin suavizar: las formas llevan degradados y sombras, y el pixel queda fino.

export type Lapiz = CanvasRenderingContext2D;
export type Punto = [number, number];

export const rect = (c: Lapiz, color: string | CanvasGradient, x: number, y: number, w = 1, h = 1) => {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
};
export const forma = (c: Lapiz, color: string | CanvasGradient, puntos: Punto[]) => {
  c.fillStyle = color;
  c.beginPath();
  puntos.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
};
export const ovalo = (c: Lapiz, color: string | CanvasGradient, x: number, y: number, rx: number, ry = rx) => {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
};
export const raya = (c: Lapiz, color: string, puntos: Punto[], ancho = 1) => {
  c.strokeStyle = color;
  c.lineWidth = ancho;
  c.beginPath();
  puntos.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
};
/** Degradado vertical de `y0` a `y1`. */
export const cae = (c: Lapiz, y0: number, y1: number, ...colores: string[]) => {
  const g = c.createLinearGradient(0, y0, 0, y1);
  colores.forEach((k, i) => g.addColorStop(i / (colores.length - 1), k));
  return g;
};

/** Aclara (+) u oscurece (−) un color hexadecimal. */
export function tono(hex: string, f: number) {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const meta = f > 0 ? 255 : 0;
  return `rgb(${v.map((k) => Math.round(k + (meta - k) * Math.abs(f))).join(',')})`;
}

/** Azar repetible: el mismo número da siempre el mismo paisaje. */
export const ruido = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Lo que no cambia se dibuja una sola vez y se guarda. */
const guardados = new Map<string, HTMLCanvasElement>();
export function guardado(clave: string, w: number, h: number, dibujar: (c: Lapiz) => void) {
  const ya = guardados.get(clave);
  if (ya) return ya;
  const l = document.createElement('canvas');
  l.width = w;
  l.height = h;
  const c = l.getContext('2d');
  if (c) dibujar(c);
  guardados.set(clave, l);
  return l;
}

/** Vuelve a dibujar todo: hace falta cuando la letra de los avisos llega después. */
export const olvidar = () => guardados.clear();

export function letrero(c: Lapiz, texto: string, x: number, y: number, color: string, cuerpo = 10, ancho?: number) {
  c.font = `${cuerpo}px "Jersey 10", sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = color;
  c.fillText(texto, Math.round(x), Math.round(y), ancho);
}
