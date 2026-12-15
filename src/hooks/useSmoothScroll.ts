import type { MouseEvent } from 'react';
import { obtenerLenis } from '../lib/desplazamiento';

const HEADER_OFFSET = 96;

export const useSmoothScroll = () => {
  const scrollToSection = (e: MouseEvent<HTMLAnchorElement | HTMLButtonElement>, targetId: string) => {
    e.preventDefault();
    const element = document.getElementById(targetId);
    if (!element) return;

    const offsetPosition = element.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
    const lenis = obtenerLenis();
    if (lenis) {
      lenis.scrollTo(Math.max(0, offsetPosition), { duration: 1.4 });
    } else {
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  return { scrollToSection };
};
