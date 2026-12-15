import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Mail, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSmoothScroll } from '../hooks/useSmoothScroll';
import { CONTACTO, GithubIcon, LinkedinIcon } from './SocialIcons';
import { Magnetic } from './Magnetic';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Una línea del nombre: cada letra sube desde detrás de su máscara. */
const LineaNombre: React.FC<{ texto: string; delay: number; className?: string }> = ({ texto, delay, className }) => (
  <span className={`block overflow-hidden whitespace-nowrap pb-[0.06em] ${className ?? ''}`} aria-hidden="true">
    {texto.split('').map((letra, i) => (
      <motion.span
        key={`${letra}-${i}`}
        className="inline-block"
        initial={{ y: '115%', rotate: 8 }}
        animate={{ y: '0%', rotate: 0 }}
        transition={{ duration: 1, delay: delay + i * 0.045, ease: EASE }}
      >
        {letra}
      </motion.span>
    ))}
  </span>
);

/** Palabra del titular que cambia cada pocos segundos. */
const PalabraRotativa: React.FC<{ palabras: string[] }> = ({ palabras }) => {
  const [i, setI] = useState(0);
  const quieto = useReducedMotion();

  useEffect(() => {
    if (quieto || palabras.length < 2) return;
    const id = window.setInterval(() => setI((n) => (n + 1) % palabras.length), 2600);
    return () => window.clearInterval(id);
  }, [quieto, palabras.length]);

  // Al cambiar de idioma la lista cambia: el índice puede quedar fuera.
  const palabra = palabras[i % palabras.length];

  return (
    <span className="relative inline-grid overflow-hidden align-bottom">
      <AnimatePresence initial={false}>
        <motion.span
          key={palabra}
          className="text-gradient col-start-1 row-start-1 inline-block whitespace-nowrap font-bold"
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          {palabra}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

export const Hero: React.FC = () => {
  const { t } = useLanguage();
  const { scrollToSection } = useSmoothScroll();
  const ref = useRef<HTMLElement>(null);

  // Parallax al salir del hero: el texto sube más rápido que la foto y se desvanece.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const yTexto = useTransform(scrollYProgress, [0, 1], ['0%', '-25%']);
  const yFoto = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const opacidad = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const escalaFoto = useTransform(scrollYProgress, [0, 1], [1, 0.85]);

  const sociales = [
    { name: 'GitHub', url: CONTACTO.github, icon: <GithubIcon className="h-[18px] w-[18px]" /> },
    { name: 'LinkedIn', url: CONTACTO.linkedin, icon: <LinkedinIcon className="h-[18px] w-[18px]" /> },
    { name: 'Email', url: `mailto:${CONTACTO.email}`, icon: <Mail className="h-[18px] w-[18px]" strokeWidth={2} /> },
  ];

  return (
    <section
      id="hero"
      ref={ref}
      className="relative flex min-h-[100svh] items-center overflow-hidden px-6 pt-28 pb-20 md:px-12"
    >
      {/* Manchas de color desenfocadas: dan profundidad sin tapar las ondas. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <motion.div
          className="absolute top-[10%] -left-32 h-[28rem] w-[28rem] rounded-full bg-sol/20 blur-[120px]"
          animate={{ x: [0, 60, 0], y: [0, 40, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -right-24 bottom-[5%] h-[32rem] w-[32rem] rounded-full bg-violeta/25 blur-[140px]"
          animate={{ x: [0, -50, 0], y: [0, -30, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <div className="mx-auto grid w-full max-w-6xl items-center gap-14 md:grid-cols-[1.35fr_1fr] md:gap-8">
        {/* Columna de texto */}
        <motion.div style={{ y: yTexto, opacity: opacidad }} className="order-2 flex flex-col items-start md:order-1">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="mb-7 flex flex-wrap items-center gap-3"
          >
            <span className="inline-flex items-center gap-2.5 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-3.5 py-1.5 text-[11px] font-semibold tracking-wide text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {t.hero.available}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-neutral-400">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {t.hero.location}
            </span>
          </motion.div>

          <h1 className="font-display text-[clamp(2.9rem,13vw,4.5rem)] md:text-[clamp(4rem,7.6vw,7rem)] leading-[0.88] font-extrabold tracking-[-0.04em] text-white uppercase">
            <span className="sr-only">Julian Gonzalez</span>
            <LineaNombre texto="Julian" delay={0.15} />
            <LineaNombre texto="Gonzalez" delay={0.4} className="texto-hueco" />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.9, ease: EASE }}
            className="mt-8 max-w-xl font-display text-2xl leading-snug font-light text-neutral-300 sm:text-3xl"
          >
            {t.hero.headlineStart} <PalabraRotativa palabras={t.hero.rotating} />
            <br className="hidden sm:block" /> {t.hero.headlineEnd}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.05, ease: EASE }}
            className="mt-4 max-w-md text-sm leading-relaxed text-neutral-500"
          >
            <span className="font-semibold text-neutral-300">{t.hero.role}</span> · {t.hero.description}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.2, ease: EASE }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <Magnetic>
              <a
                href="#contacto"
                onClick={(e) => scrollToSection(e, 'contacto')}
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-white px-7 py-4 text-xs font-bold tracking-widest text-black uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                <span aria-hidden="true" className="absolute inset-0 translate-y-full bg-[image:var(--degradado)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0" />
                <span className="relative">{t.hero.contactBtn}</span>
                <ArrowUpRight className="relative h-4 w-4 transition-transform duration-300 group-hover:rotate-45" aria-hidden="true" />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href="#proyectos"
                onClick={(e) => scrollToSection(e, 'proyectos')}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-4 text-xs font-semibold tracking-widest text-white uppercase transition-colors hover:border-white hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {t.hero.projectsBtn}
              </a>
            </Magnetic>

            <div className="flex items-center gap-1 sm:ml-2">
              {sociales.map((link) => {
                const isEmail = link.url.startsWith('mailto:');
                return (
                  <a
                    key={link.name}
                    href={link.url}
                    target={isEmail ? undefined : '_blank'}
                    rel={isEmail ? undefined : 'noopener noreferrer'}
                    aria-label={link.name}
                    className="rounded-full p-2.5 text-neutral-500 transition-all hover:-translate-y-0.5 hover:bg-white/5 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    {link.icon}
                  </a>
                );
              })}
            </div>
          </motion.div>
        </motion.div>

        {/* Columna de la foto */}
        <motion.div style={{ y: yFoto, scale: escalaFoto }} className="order-1 flex justify-center md:order-2 md:justify-end">
          <motion.div
            initial={{ opacity: 0, scale: 0.6, rotate: -12 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1.2, delay: 0.1, ease: EASE }}
            className="relative h-44 w-44 sm:h-56 sm:w-56 md:h-80 md:w-80"
          >
            {/* Anillo de degradado girando */}
            <div aria-hidden="true" className="anillo animate-girar absolute -inset-[3px] rounded-full opacity-90 blur-[1px]" />
            <div aria-hidden="true" className="anillo animate-girar absolute -inset-6 rounded-full opacity-30 blur-3xl" />
            <div className="relative h-full w-full overflow-hidden rounded-full border-4 border-black bg-neutral-900">
              <img
                src="/picture-profile.webp"
                alt="Julian Gonzalez"
                width={320}
                height={320}
                fetchPriority="high"
                className="h-full w-full object-cover"
              />
            </div>

            {/* Etiquetas flotantes: datos reales del portafolio */}
            <motion.span
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0, y: [0, -8, 0] }}
              transition={{ opacity: { delay: 1.3 }, x: { delay: 1.3, duration: 0.6 }, y: { duration: 4, repeat: Infinity, ease: 'easeInOut' } }}
              className="absolute top-[8%] -left-10 hidden rounded-2xl border border-white/10 bg-black/70 px-3.5 py-2 text-[11px] font-semibold text-white shadow-2xl backdrop-blur-md sm:block md:-left-16"
            >
              <span className="text-gradient font-display text-base font-extrabold">{t.highlights[0]?.value}</span>{' '}
              <span className="text-neutral-400">Pijaotech</span>
            </motion.span>
            <motion.span
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0, y: [0, 8, 0] }}
              transition={{ opacity: { delay: 1.5 }, x: { delay: 1.5, duration: 0.6 }, y: { duration: 5, repeat: Infinity, ease: 'easeInOut' } }}
              className="absolute -right-6 bottom-[12%] hidden items-center gap-2 rounded-2xl border border-white/10 bg-black/70 px-3.5 py-2 text-[11px] font-semibold text-white shadow-2xl backdrop-blur-md sm:flex md:-right-10"
            >
              <img src="/logo-lukapp.png" alt="" width={20} height={20} className="h-5 w-5 rounded-md" />
              LukApp · Google Play
            </motion.span>
          </motion.div>
        </motion.div>
      </div>

      {/* Indicador para bajar */}
      <motion.a
        href="#proyectos"
        onClick={(e) => scrollToSection(e, 'proyectos')}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8 }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-semibold tracking-[0.3em] text-neutral-500 uppercase md:flex"
      >
        {t.hero.scroll}
        <motion.span animate={{ y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
          <ArrowDown className="h-4 w-4" aria-hidden="true" />
        </motion.span>
      </motion.a>
    </section>
  );
};
