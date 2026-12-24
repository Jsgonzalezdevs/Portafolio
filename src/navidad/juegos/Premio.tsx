import { useState } from 'react';
import { cuenta, MITADES } from '../calendario';
import { sonar } from '../sonido';

const LOGRO: Record<number, string> = {
  25: 'Qué buena memoria, mi vida',
  26: 'Deseo guardado, mi 11:11',
  27: 'Quedó lindo tu ramo',
  28: 'Te las sabes todas',
  29: 'Y las que nos faltan',
};

interface Props {
  dia: number;
  /** Milisegundos que faltan para poder destaparlo; 0 si ya se puede. */
  falta: number;
  destapado: boolean;
  onClave: (texto: string) => Promise<'bien' | 'mal' | 'sin red'>;
  onDestapar: () => void;
  onRepetir: () => void;
}

/** Una palabra dentro de su mitad del corazón: en varias líneas y al tamaño que quepa. */
function Palabra({ x, texto }: { x: number; texto: string }) {
  // Junta las palabras cortas en un mismo renglón, en vez de poner una por línea.
  const lineas = texto.trim().slice(0, 40).split(/\s+/).reduce<string[]>((l, p) => {
    const ultima = l[l.length - 1];
    return ultima && ultima.length + p.length < 9 ? [...l.slice(0, -1), `${ultima} ${p}`] : [...l, p];
  }, []);
  const cuerpo = Math.min(31, 122 / (0.5 * Math.max(4, ...lineas.map((l) => l.length))));
  return (
    <text x={x} y={102 - ((lineas.length - 1) * cuerpo) / 2 + cuerpo * 0.3} style={{ fontSize: cuerpo }}>
      {lineas.map((l, i) => <tspan key={i} x={x} dy={i ? cuerpo : 0}>{l}</tspan>)}
    </text>
  );
}

/**
 * Después de ganar: ella ya tiene su mitad de la clave y falta la de Julián, que se
 * la dice en persona. Cuando están las dos, el corazón se une y el regalo se abre.
 */
export function Premio({ dia, falta, destapado, onClave, onDestapar, onRepetir }: Props) {
  const [texto, setTexto] = useState('');
  const [error, setError] = useState('');
  const [probando, setProbando] = useState(false);

  const probar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!texto.trim() || probando) return;
    setProbando(true);
    const r = await onClave(texto);
    setProbando(false);
    if (r === 'bien') return sonar.bombillos();
    sonar.toc();
    setError(r === 'mal' ? 'Esa no es mi mitad. Acércate y pídemela otra vez.' : 'No hay internet. Revisa la señal y prueba otra vez.');
  };

  return (
    <div className="juego premio">
      <svg className={`corazon-partido ${destapado ? 'junto' : ''} ${error ? 'no-pega' : ''}`} viewBox="-10 0 340 236" role="img" aria-label={destapado ? 'Las dos mitades del corazón, juntas' : `Tu mitad dice ${MITADES[dia]}. Falta la mía.`}>
        <g className="mitad-ella">
          <path d="M160 56C138 6 18 8 18 94C18 152 108 192 156 226L146 194L170 164L144 128L170 92Z" fill="#f4639c" />
          <Palabra x={84} texto={MITADES[dia]} />
        </g>
        <g className="mitad-el">
          <path d="M160 56C182 6 302 8 302 94C302 152 212 192 156 226L146 194L170 164L144 128L170 92Z" fill={destapado ? '#d92a4b' : 'rgb(255 250 240 / 0.16)'} stroke={destapado ? 'none' : '#fffaf0'} strokeWidth="4" strokeDasharray="10 8" strokeLinejoin="round" />
          <Palabra x={236} texto={texto || (destapado ? 'juntos' : '¿?')} />
        </g>
      </svg>
      <div className="revelado">
        <h2>{destapado ? 'Los dos juntos, así sí' : LOGRO[dia]}</h2>
        {destapado ? (
          <button type="button" className="boton" onClick={onDestapar}>Abrir el regalo</button>
        ) : falta > 0 ? (
          <p>Te ganaste tu mitad de la clave. La otra la tengo yo, y te la digo cuando llegues. Para el domingo falta: <span className="falta">{cuenta(falta)}</span></p>
        ) : (
          <form onSubmit={(e) => void probar(e)}>
            <label htmlFor="clave">Esta es tu mitad de la clave. La otra la tengo yo: pídemela al oído.</label>
            <div className="clave">
              <input id="clave" value={texto} onChange={(e) => { setTexto(e.target.value); setError(''); }} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={60} placeholder="La mitad mía" />
              <button type="submit" className="boton" disabled={probando}>Juntar</button>
            </div>
            <p className="nota" role="status">{error}</p>
          </form>
        )}
        <button type="button" className="otra-vez" onClick={onRepetir}>{dia === 29 ? 'Ver las fotos otra vez' : 'Jugar otra vez'}</button>
      </div>
    </div>
  );
}
