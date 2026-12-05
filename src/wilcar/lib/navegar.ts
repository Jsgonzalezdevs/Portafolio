import type Lenis from 'lenis';

/** Lenis solo existe si hay animaciones (no con «reducir movimiento»). */
let lenis: Lenis | null = null;

export const registrarLenis = (l: Lenis | null) => {
  lenis = l;
};

export const prefiereQuieto = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Lleva a una sección (`#id`) y le pasa el foco, para teclado y lectores de pantalla. */
export function irA(hash: string) {
  const el = document.querySelector<HTMLElement>(hash);
  if (!el) return;
  // A Lenis se le pasa la posición exacta: con el elemento descontaba el
  // scroll-margin-top dos veces y la sección quedaba 64 px más abajo.
  const margen = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  if (lenis) lenis.scrollTo(el.getBoundingClientRect().top + window.scrollY - margen, { force: true });
  else el.scrollIntoView({ behavior: prefiereQuieto() ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', hash);
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

/** Congela el scroll de la página (menú móvil, lightbox). */
export function bloquearScroll(bloquear: boolean) {
  document.documentElement.classList.toggle('w-bloqueado', bloquear);
  if (bloquear) lenis?.stop();
  else lenis?.start();
}
