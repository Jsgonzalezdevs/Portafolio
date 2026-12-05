import { useEffect, useState, type ReactNode } from 'react';
import { estado, type Estado } from '../lib/horario';

/** Hora actual en Bogotá, refrescada cada minuto. */
export function useEstado(): Estado | null {
  const [e, setE] = useState<Estado | null>(null);
  useEffect(() => {
    const calcular = () => setE(estado());
    calcular();
    const id = window.setInterval(calcular, 60_000);
    return () => window.clearInterval(id);
  }, []);
  return e;
}

export function EstadoHorario({ claro = false }: { claro?: boolean }) {
  const e = useEstado();
  if (!e) return <p className="estado estado--cargando" aria-hidden="true">&nbsp;</p>;
  return (
    <p className={`estado ${e.abierto ? 'estado--abierto' : 'estado--cerrado'} ${claro ? 'estado--claro' : ''}`}>
      <span className="estado__luz" aria-hidden="true" />
      <span className="estado__texto">{e.texto}</span>
      {e.detalle && <span className="estado__detalle">· {e.detalle}</span>}
    </p>
  );
}

/** Rótulo técnico de sección: «02 — Servicios». */
export const Rotulo = ({ n, children }: { n: string; children: ReactNode }) => (
  <p className="rotulo">
    <span className="rotulo__n">{n}</span>
    <span className="rotulo__linea" aria-hidden="true" />
    <span>{children}</span>
  </p>
);

/** Título con revelado por máscara (lo anima lib/animaciones). */
export function Titulo({ as: Tag = 'h2', lineas, className = '', id }: { as?: 'h2' | 'h3'; lineas: ReactNode[]; className?: string; id?: string }) {
  return (
    <Tag className={`titulo ${className}`} data-mascara id={id}>
      {lineas.map((l, i) => (
        <span className="mascara" key={i}>
          <span className="mascara__in">{l}</span>
        </span>
      ))}
    </Tag>
  );
}
