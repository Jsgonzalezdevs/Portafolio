import { redondel } from './recorte';

/** Flor de ocobo de cinco pétalos. */
export function Flor({ x = 0, y = 0, r, s, c = '#ffc4da' }: { x?: number; y?: number; r: number; s: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${(s * 47) % 360})`}>
      {[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d={redondel(0, -r * 0.56, r * 0.43, s + a, 12)} fill={c} />)}
      <path d={redondel(0, 0, r * 0.26, s, 9)} fill="#ffc629" />
      {[36, 108, 180, 252, 324].map((a) => <path key={a} transform={`rotate(${a})`} d={`M0 ${-r * 0.16}V${-r * 0.42}`} stroke="#d92a4b" strokeWidth={r * 0.06} />)}
    </g>
  );
}
