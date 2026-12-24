import type { Regalo } from '../calendario';
import { useEntregados } from '../calendario';
import { caja } from '../recorte';
import { sonar } from '../sonido';

// Cuando las dos mitades de la clave son las correctas, sale un vale con el nombre
// del regalo (que llega cifrado) y Julián se lo entrega en la mano.

/** El tiquete, centrado en 0,0 y de 300 × 170. */
export function Vale({ dia, que = 'un regalo', entregado }: { dia: number; que?: string; entregado: boolean }) {
  return (
    <g className="vale">
      <path d="M-150-85H150V-20A20 20 0 0 0 150 20V85H-150V20A20 20 0 0 0-150-20Z" fill="#fffaf0" />
      <path d="M66-74V74" stroke="#d92a4b" strokeWidth="3" strokeDasharray="8 7" />
      <path d={caja(-134, -70, 184, 140, dia, 1.2)} fill="none" stroke="#1b1f5e" strokeWidth="3" />
      <text x="-42" y="-26" className="vale-1">Vale por</text>
      <text x="-42" y="16" className="vale-2" style={{ fontSize: Math.min(43, 172 / (0.46 * que.length)) }}>{que}</text>
      <text x="-42" y="50" className="vale-3">Reclámamelo a mí</text>
      <text x="106" y="17" className="vale-dia">{dia}</text>
      {entregado && (
        <g className="sello-entregado">
          <path d={caja(-122, -27, 212, 58, dia + 3, 2)} fill="#d92a4b" />
          <text x="-16" y="17">Entregado</text>
        </g>
      )}
    </g>
  );
}

export function useVale(dia: number) {
  const [entregados, entregar] = useEntregados();
  const recibir = () => {
    sonar.toc();
    sonar.bombillos();
    entregar(dia);
  };
  return { entregado: entregados.includes(dia), recibir };
}

/** Lo que acompaña al vale: el mensaje y el botón para sellarlo cuando ya lo tenga. */
export function Reclamo({ regalo, entregado, recibir, children }: { regalo: Regalo; entregado: boolean; recibir: () => void; children?: React.ReactNode }) {
  return (
    <div className="revelado">
      <h2>{regalo.titulo}</h2>
      <p>{regalo.texto}</p>
      {regalo.firma && <p className="firma">{regalo.firma}</p>}
      <div className="acciones">
        {!entregado && <button type="button" className="boton" onClick={recibir}>Ya lo tengo en mis manos</button>}
        {children}
      </div>
    </div>
  );
}
