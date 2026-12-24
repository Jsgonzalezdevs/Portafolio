// Formas «recortadas con tijera»: polígonos con los bordes un poco torcidos.
// El temblor sale de una semilla fija, así cada figura queda siempre igual.

type Punto = [number, number];

export function azar(semilla: number) {
  let s = (semilla * 48271 + 11) % 2147483647;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const n = (v: number) => Math.round(v * 10) / 10;

export function recorte(puntos: Punto[], semilla: number, temblor = 2.4, paso = 60) {
  const r = azar(semilla);
  const t = () => (r() - 0.5) * 2 * temblor;
  const salida: string[] = [];
  puntos.forEach(([x, y], i) => {
    const [x2, y2] = puntos[(i + 1) % puntos.length];
    salida.push(`${n(x + t() * 0.6)} ${n(y + t() * 0.6)}`);
    const tramos = Math.floor(Math.hypot(x2 - x, y2 - y) / paso);
    for (let k = 1; k < tramos; k++) {
      const f = k / tramos;
      salida.push(`${n(x + (x2 - x) * f + t())} ${n(y + (y2 - y) * f + t())}`);
    }
  });
  return `M${salida.join('L')}Z`;
}

export const caja = (x: number, y: number, w: number, h: number, semilla: number, temblor?: number) =>
  recorte([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], semilla, temblor);

export function redondel(cx: number, cy: number, radio: number, semilla: number, lados = 13, aplaste = 1) {
  const r = azar(semilla);
  const giro = r() * Math.PI;
  const puntos = Array.from({ length: lados }, (_, i): Punto => {
    const a = giro + (i / lados) * Math.PI * 2;
    const d = radio * (0.94 + r() * 0.12);
    return [cx + Math.cos(a) * d, cy + Math.sin(a) * d * aplaste];
  });
  return `M${puntos.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`;
}
