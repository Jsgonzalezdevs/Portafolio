import type Lenis from 'lenis';

/**
 * Desplazamiento suave del portafolio con Lenis.
 *
 * Se carga aparte (import dinámico) y solo si el sistema no pide «reducir
 * movimiento». Mientras no exista, la navegación usa window.scrollTo con
 * `behavior: 'smooth'`, que es también lo que ven las pruebas.
 */
let lenis: Lenis | null = null;

export const obtenerLenis = () => lenis;

export async function iniciarDesplazamiento(): Promise<() => void> {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const { default: LenisClase } = await import('lenis');
  const instancia = new LenisClase({ lerp: 0.1, wheelMultiplier: 1 });
  lenis = instancia;

  let frame = 0;
  const tic = (t: number) => {
    instancia.raf(t);
    frame = requestAnimationFrame(tic);
  };
  frame = requestAnimationFrame(tic);

  return () => {
    cancelAnimationFrame(frame);
    instancia.destroy();
    lenis = null;
  };
}
