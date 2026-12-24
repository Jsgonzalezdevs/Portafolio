// Formas de los cuartos: rectángulos, polígonos y óvalos como trazos SVG.
// `_semilla` y lo que sigue quedaron del estilo anterior y ya no cambian el dibujo.

type Punto = [number, number];

export function azar(semilla: number) {
  let s = (semilla * 48271 + 11) % 2147483647;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const n = (v: number) => Math.round(v * 10) / 10;
export const recorte = (puntos: Punto[], ..._antes: number[]) => `M${puntos.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`;
/** Rectángulo con las esquinas apenas redondeadas. */
export function caja(x: number, y: number, w: number, h: number, ..._antes: number[]) {
  const r = Math.min(4, w / 6, h / 6);
  return `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}q${n(r)} 0 ${n(r)} ${n(r)}v${n(h - 2 * r)}q0 ${n(r)} ${n(-r)} ${n(r)}h${n(2 * r - w)}q${n(-r)} 0 ${n(-r)} ${n(-r)}v${n(2 * r - h)}q0 ${n(-r)} ${n(r)} ${n(-r)}Z`;
}
export function redondel(cx: number, cy: number, radio: number, _semilla = 0, _lados = 0, aplaste = 1) {
  const ry = radio * aplaste;
  return `M${n(cx - radio)} ${n(cy)}a${n(radio)} ${n(ry)} 0 1 0 ${n(radio * 2)} 0a${n(radio)} ${n(ry)} 0 1 0 ${n(-radio * 2)} 0Z`;
}
