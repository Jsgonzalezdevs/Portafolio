import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Puerta, Regalo } from './calendario';
import { nombreDelDia } from './calendario';
import { Paseo } from './cuartos/Paseo';
import { Sorpresa } from './cuartos/Sorpresa';
import { Caja } from './cuartos/Caja';
import { Amanecer } from './cuartos/Amanecer';
import { Parejas } from './juegos/Parejas';
import { OnceOnce } from './juegos/OnceOnce';
import { Ramo } from './juegos/Ramo';
import { Preguntas } from './juegos/Preguntas';
import { Cuerda } from './juegos/Cuerda';
import { Premio } from './juegos/Premio';
import { fondo } from './viaje/fondos';

export interface PropsCuarto {
  dia: number;
  regalo: Regalo;
}
export interface PropsJuego {
  onGanar: () => void;
}

// Con memo: el reloj del viaje corre cada segundo y no tiene por qué tocar esto.
const CUARTOS: Record<number, React.ComponentType<PropsCuarto>> = { 25: memo(Paseo), 26: memo(Sorpresa), 27: memo(Caja), 28: memo(Caja), 29: memo(Amanecer) };
const JUEGOS: Record<number, React.ComponentType<PropsJuego>> = { 25: memo(Parejas), 26: memo(OnceOnce), 27: memo(Ramo), 28: memo(Preguntas), 29: memo(Cuerda) };

interface Props {
  dato: Puerta;
  ahora: number;
  desde: DOMRect;
  ganada: boolean;
  onClave: (texto: string) => Promise<'bien' | 'mal' | 'sin red'>;
  onGanar: (dia: number) => void;
  onVisto: (dia: number) => void;
  onSalir: () => void;
}

/**
 * Se entra por la puerta: el cuarto crece desde el hueco hasta llenar la pantalla.
 * Adentro hay tres momentos: el juego, las dos mitades de la clave y el regalo.
 */
export function Cuarto({ dato, ahora, desde, ganada, onClave, onGanar, onVisto, onSalir }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const { dia, regalo } = dato;
  const Juego = JUEGOS[dia];
  const Interior = CUARTOS[dia];
  const [saliendo, setSaliendo] = useState(false);
  const [etapa, setEtapa] = useState<'juego' | 'premio' | 'regalo'>(() => (!ganada ? 'juego' : regalo ? 'regalo' : 'premio'));
  const hueco = `inset(${desde.top}px ${window.innerWidth - desde.right}px ${window.innerHeight - desde.bottom}px ${desde.left}px)`;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  useLayoutEffect(() => {
    const d = ref.current!;
    if (!d.open) {
      if (d.showModal) d.showModal();
      else d.setAttribute('open', '');
      // El foco va al cuarto y no a la clave: si no, en el celular se abre el teclado solo.
      d.focus();
    }
    document.documentElement.style.overflow = 'hidden';
    if (!quieto) d.animate([{ clipPath: hueco }, { clipPath: 'inset(0px 0px 0px 0px)' }], { duration: 700, easing: 'cubic-bezier(.65,0,.2,1)' });
    return () => {
      document.documentElement.style.overflow = '';
    };
    // Solo al entrar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (etapa === 'regalo') onVisto(dia);
  }, [etapa, dia, onVisto]);

  const ganar = useCallback(() => {
    onGanar(dia);
    setEtapa('premio');
  }, [dia, onGanar]);

  const salir = () => {
    if (saliendo) return;
    setSaliendo(true);
    if (quieto) return onSalir();
    ref.current!.animate([{ clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: hueco }], { duration: 520, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });
    // Con un temporizador y no con el fin de la animación: si el celular la pausa, igual se sale.
    window.setTimeout(onSalir, 500);
  };

  return (
    <dialog ref={ref} tabIndex={-1} className={`cuarto ${etapa === 'regalo' ? 'c' : 'j'}${dia}`} style={{ '--pueblo': fondo(dia) } as React.CSSProperties} aria-label={`Casa del ${nombreDelDia(dia)}`} onCancel={(e) => { e.preventDefault(); salir(); }}>
      {etapa === 'juego' && <Juego onGanar={ganar} />}
      {etapa === 'premio' && (
        <Premio dia={dia} falta={Math.max(0, dato.destapa - ahora)} destapado={!!regalo} onClave={onClave} onDestapar={() => setEtapa('regalo')} onRepetir={() => setEtapa('juego')} />
      )}
      {etapa === 'regalo' && regalo && <Interior dia={dia} regalo={regalo} />}
      <button type="button" className="salir" onClick={salir}>Volver al carro</button>
      {etapa === 'regalo' && <button type="button" className="salir a-jugar" onClick={() => setEtapa('juego')}>{dia === 29 ? 'Ver las fotos' : 'Jugar otra vez'}</button>}
    </dialog>
  );
}
