import React, { useEffect, useId, useState } from 'react';
import { motion, AnimatePresence, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSmoothScroll } from '../hooks/useSmoothScroll';

/** Matches Tailwind's `md`, the breakpoint the desktop links appear at. */
const DESKTOP_QUERY = '(min-width: 48rem)';

/** Sección visible en pantalla, para marcar el enlace activo. */
const useSeccionActiva = (ids: string[]) => {
  const [activa, setActiva] = useState<string | null>(null);
  const clave = ids.join(',');

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => {
          if (e.isIntersecting) setActiva(e.target.id);
        });
      },
      // Una franja fina a media altura: solo una sección la cruza a la vez.
      { rootMargin: '-45% 0px -50% 0px' },
    );
    clave.split(',').forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [clave]);

  return activa;
};

export const Navbar: React.FC = () => {
  const { language, toggleLanguage, t } = useLanguage();
  const { scrollToSection } = useSmoothScroll();
  const [menuOpen, setMenuOpen] = useState(false);
  const [oculta, setOculta] = useState(false);
  const [conFondo, setConFondo] = useState(false);
  const menuId = useId();

  const enlaces = [
    { id: 'proyectos', label: t.navbar.projects },
    { id: 'servicios', label: t.navbar.services },
    { id: 'sobre-mi', label: t.navbar.about },
    { id: 'experiencia', label: t.navbar.experience },
  ];
  const activa = useSeccionActiva([...enlaces.map((e) => e.id), 'contacto']);

  // Se esconde al bajar y vuelve al subir; la barra de progreso mide la lectura.
  const { scrollY, scrollYProgress } = useScroll();
  const progreso = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  useMotionValueEvent(scrollY, 'change', (y) => {
    const anterior = scrollY.getPrevious() ?? 0;
    setConFondo(y > 40);
    setOculta(y > anterior && y > 300 && !menuOpen);
  });

  // The panel is only reachable below `md`, so growing past that breakpoint has
  // to close it — otherwise the toggle unmounts while open and the menu is
  // stuck rendered with no control left to dismiss it.
  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const close = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const navigate = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    setMenuOpen(false);
    scrollToSection(e, targetId);
  };

  const languageToggle = (
    <button
      onClick={toggleLanguage}
      className="relative inline-flex shrink-0 items-center rounded-full border border-white/10 bg-black/40 p-1 text-[10px] font-bold tracking-wider uppercase cursor-pointer"
      aria-label={language === 'es' ? 'Switch to English' : 'Cambiar a Español'}
    >
      {(['es', 'en'] as const).map((lang) => (
        <span key={lang} className={`relative z-10 px-2.5 py-1 transition-colors ${language === lang ? 'text-black' : 'text-neutral-500'}`}>
          {language === lang && (
            <motion.span
              layoutId="idioma-activo"
              className="absolute inset-0 -z-10 rounded-full bg-white"
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          {lang.toUpperCase()}
        </span>
      ))}
    </button>
  );

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: oculta ? -110 : 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4"
    >
      <div
        className={`relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 overflow-hidden rounded-full border px-4 transition-all duration-500 md:px-5 ${
          conFondo || menuOpen ? 'border-white/10 bg-black/70 shadow-2xl shadow-black/50 backdrop-blur-xl' : 'border-transparent bg-transparent'
        }`}
      >
        {/* Progreso de lectura en el borde inferior de la píldora */}
        <motion.span
          aria-hidden="true"
          style={{ scaleX: progreso }}
          className="absolute inset-x-6 bottom-0 h-px origin-left bg-[image:var(--degradado)]"
        />

        {/* `shrink-0` is load-bearing: as a flex child the image would otherwise
            be compressed to a sliver on narrow screens. */}
        <a
          href="#hero"
          onClick={(e) => navigate(e, 'hero')}
          className="flex shrink-0 items-center gap-2 outline-none group"
          aria-label="Julian Gonzalez Portfolio Home"
        >
          <img
            src="/imagenarribaJulianGonzalez.webp"
            alt="Julian Gonzalez Monogram"
            className="h-7 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </a>

        {/* Enlaces de escritorio con indicador que se desliza a la sección activa */}
        <ul className="hidden items-center gap-1 md:flex">
          {enlaces.map((enlace) => (
            <li key={enlace.id}>
              <a
                href={`#${enlace.id}`}
                onClick={(e) => navigate(e, enlace.id)}
                className={`relative inline-flex rounded-full px-4 py-2 text-[11px] font-semibold tracking-wider uppercase transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  activa === enlace.id ? 'text-white' : 'text-neutral-400 hover:text-white'
                }`}
              >
                {activa === enlace.id && (
                  <motion.span
                    layoutId="seccion-activa"
                    className="absolute inset-0 -z-10 rounded-full border border-white/10 bg-white/[0.08]"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                {enlace.label}
              </a>
            </li>
          ))}
        </ul>

        <nav className="flex items-center gap-2" aria-label="Navegación principal">
          {languageToggle}

          <motion.a
            href="#contacto"
            onClick={(e) => navigate(e, 'contacto')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="hidden md:inline-flex items-center justify-center whitespace-nowrap rounded-full bg-white px-5 py-2.5 text-[11px] font-bold tracking-wider text-black transition-colors hover:bg-neutral-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black uppercase"
          >
            {t.navbar.contact}
          </motion.a>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex shrink-0 items-center justify-center rounded-full border border-white/20 p-2.5 text-white transition-colors hover:bg-white/5 md:hidden"
            aria-label={t.navbar.menu}
            aria-expanded={menuOpen}
            aria-controls={menuId}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>
      </div>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            id={menuId}
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="mx-auto mt-2 max-w-6xl origin-top overflow-hidden rounded-3xl border border-white/10 bg-black/90 backdrop-blur-xl md:hidden"
          >
            <ul className="flex flex-col p-3">
              {enlaces.map((enlace, i) => (
                <motion.li
                  key={enlace.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i + 0.05 }}
                >
                  <a
                    href={`#${enlace.id}`}
                    onClick={(e) => navigate(e, enlace.id)}
                    className="flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-2xl font-bold tracking-tight text-white transition-colors hover:bg-white/5"
                  >
                    {enlace.label}
                    <span className="font-mono text-xs text-neutral-600">{String(i + 1).padStart(2, '0')}</span>
                  </a>
                </motion.li>
              ))}
              <li className="mt-2">
                <a
                  href="#contacto"
                  onClick={(e) => navigate(e, 'contacto')}
                  className="flex items-center justify-center rounded-full bg-white px-6 py-3.5 text-xs font-bold tracking-wider text-black transition-colors hover:bg-neutral-200 uppercase"
                >
                  {t.navbar.contact}
                </a>
              </li>
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.header>
  );
};
