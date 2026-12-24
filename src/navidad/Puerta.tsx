import { forwardRef } from 'react';
import { ALTO, ANCHO, type Casa } from './plano';
import { caja, recorte, redondel } from './recorte';
import { nombreDelDia } from './calendario';

const pct = (v: number, total: number) => `${(v / total) * 100}%`;
export const lugar = (r: { x: number; y: number; w: number; h: number }) => ({
  left: pct(r.x, ANCHO), top: pct(r.y, ALTO), width: pct(r.w, ANCHO), height: pct(r.h, ALTO),
});

const PAQUETE = <g><path d={caja(24, 92, 80, 66, 6)} fill="#2a5be0" /><path d={caja(56, 92, 16, 66, 7, 1)} fill="#ffc629" /><path d={recorte([[64, 92], [40, 72], [34, 86], [64, 94], [94, 86], [88, 72]], 8, 1)} fill="#ffc629" /></g>;
/** El mismo paquete, ya destapado: igual en todas las casas para no dar pistas. */
const ABIERTO = <g><path d={recorte([[24, 108], [32, 92], [98, 92], [104, 108]], 9, 1)} fill="#0b1140" /><path d="M64 98C36 84 42 62 64 76C86 62 92 84 64 98Z" fill="#d92a4b" /><path d={caja(24, 106, 80, 52, 6)} fill="#2a5be0" /><path d={caja(56, 106, 16, 52, 7, 1)} fill="#ffc629" /></g>;

/** Lo que se ve adentro cuando ya destapó el regalo. Antes de eso, solo un paquete. */
const ADENTRO: Record<number, React.ReactNode> = {
  25: <g><path d={redondel(64, 116, 40, 2)} fill="#fff" /><path d="M64 76v24M64 132v24M24 116h24M80 116h24" stroke="#f0452b" strokeWidth="17" /><path d={redondel(64, 116, 18, 3)} fill="#19b9c9" /></g>,
  26: ABIERTO,
  27: ABIERTO,
  28: ABIERTO,
  29: ABIERTO,
};

interface Props {
  casa: Casa;
  estado: 'cerrada' | 'lista' | 'abierta';
  regalo: 'nada' | 'sellado' | 'listo' | 'visto';
  onToque: () => void;
}

export const Puerta = forwardRef<HTMLButtonElement, Props>(function Puerta({ casa, estado, regalo, onToque }, ref) {
  const { dia, puerta: p } = casa;
  const { w, h } = p;
  const pomo = p.bisagra === 'izq' ? w - 17 : 17;
  const etiqueta = regalo === 'listo' ? 'con un regalo por destapar' : { cerrada: 'todavía cerrada', lista: 'ya se puede abrir', abierta: 'abierta, volver a entrar' }[estado];
  return (
    <button ref={ref} type="button" className={`puerta ${estado} ${p.bisagra} p${dia}`} style={{ ...lugar(p), '--i': dia - 25 } as React.CSSProperties} onClick={onToque} aria-label={`Puerta del ${nombreDelDia(dia)}, ${etiqueta}`}>
      <span className="hueco"><svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><g transform={`translate(${(w - 128) / 2} ${h - 180})`}>{regalo !== 'nada' && (regalo === 'visto' ? ADENTRO[dia] : <g className={regalo === 'listo' ? 'brincando' : ''}>{PAQUETE}</g>)}</g></svg></span>
      <span className="hoja">
        <svg className="cara frente" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          <path d={caja(1, 1, w - 2, h - 2, dia, 1.2)} fill={p.color} />
          <path d={caja(13, 14, w - 26, h * 0.5, dia + 1, 1.2)} fill={p.tablero} />
          <path d={caja(13, h * 0.66, w / 2 - 18, h * 0.26, dia + 2, 1.2)} fill={p.tablero} />
          <path d={caja(w / 2 + 5, h * 0.66, w / 2 - 18, h * 0.26, dia + 3, 1.2)} fill={p.tablero} />
          <text x={w / 2} y={h * 0.5} className="numero" fill={p.numero}>{dia}</text>
          <circle cx={pomo} cy={h * 0.62} r="6.5" fill="#ffd45c" stroke="#141a4d" strokeWidth="2.5" />
          <rect x="4" y="4" width={w - 8} height={h - 5} fill="none" stroke="#fff8e6" strokeWidth="2.4" strokeDasharray="7 6" opacity=".85" />
        </svg>
        <svg className="cara dorso" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          <path d={caja(1, 1, w - 2, h - 2, dia, 1.2)} fill="#d8b283" />
          <path d={`M${w / 2} ${h * 0.6}C${w * 0.1} ${h * 0.42} ${w * 0.28} ${h * 0.24} ${w / 2} ${h * 0.4}C${w * 0.74} ${h * 0.24} ${w * 0.9} ${h * 0.42} ${w / 2} ${h * 0.6}`} fill="none" stroke="#d92a4b" strokeWidth="5" strokeLinecap="round" />
        </svg>
      </span>
    </button>
  );
});
