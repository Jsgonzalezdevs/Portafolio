import type { PointerEvent } from 'react';

/** Escribe la posición del puntero en --mx/--my para la clase `.spotlight`. */
export const moverLuz = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
};
