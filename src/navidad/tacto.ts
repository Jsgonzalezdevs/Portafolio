// La página se maneja como un juego: dejar el dedo en un botón no puede abrir el menú
// de copiar, ni la lupa, ni arrastrar una foto. Solo donde se escribe la clave se puede.

const elemento = (e: Event) => (e.target instanceof Element ? e.target : e.target instanceof Node ? e.target.parentElement : null);
/** Los que se dejan oprimidos. */
const SOSTENIDOS = '.pedal.gas, .pedal.atras, .pedal.pito';

export function comoUnJuego() {
  const nada = (e: Event) => {
    if (!elemento(e)?.closest('input')) e.preventDefault();
  };
  // En iPhone la lupa sale desde que el dedo toca; toca frenarla ahí mismo.
  const firme = (e: Event) => {
    if (e.cancelable && elemento(e)?.closest(SOSTENIDOS)) e.preventDefault();
  };
  const eventos = ['selectstart', 'contextmenu', 'dragstart'] as const;
  eventos.forEach((n) => document.addEventListener(n, nada));
  document.addEventListener('touchstart', firme, { passive: false });
  return () => {
    eventos.forEach((n) => document.removeEventListener(n, nada));
    document.removeEventListener('touchstart', firme);
  };
}

/** Marca el botón mientras está oprimido: al frenar el toque, el navegador ya no lo hace solo. */
export const hundir = (boton: HTMLElement, si: boolean) => boton.toggleAttribute('data-hundido', si);
