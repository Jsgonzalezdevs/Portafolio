import { useEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';

// Con «reducir movimiento» las escenas saltan directo a su final.
export const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Los sonidos van con el reloj real: si el celular se traba, la animación lo alcanza.
gsap.ticker.lagSmoothing(0);
if (quieto) gsap.globalTimeline.timeScale(60);

export { gsap };

/** Corre animaciones atadas a un cuarto: al salir se detienen, con sus sonidos y todo. */
export function useEscena(raiz: RefObject<HTMLElement | null>) {
  const ctx = useRef<gsap.Context | null>(null);
  useEffect(() => () => {
    ctx.current?.revert();
    ctx.current = null;
  }, []);
  return (f: () => void) => {
    ctx.current ??= gsap.context(() => {}, raiz);
    ctx.current.add(f);
  };
}
