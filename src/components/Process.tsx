import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { SectionHeader } from './SectionHeader';

export const Process: React.FC = () => {
  const { t } = useLanguage();
  const ref = useRef<HTMLOListElement>(null);

  // La línea se llena mientras la lista cruza la pantalla.
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 80%', 'end 55%'] });
  const progreso = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section id="como-trabajo" className="mx-auto max-w-6xl px-6 py-24 md:px-12 md:py-36">
      <SectionHeader title={t.process.title} subtitle={t.process.subtitle} />

      <ol ref={ref} className="relative grid gap-10 pl-10 lg:grid-cols-4 lg:gap-6 lg:pt-12 lg:pl-0">
        {/* Riel + relleno: vertical en móvil, horizontal desde lg */}
        <span aria-hidden="true" className="absolute top-3 bottom-2 left-[11px] w-px bg-white/10 lg:top-[11px] lg:right-0 lg:bottom-auto lg:left-0 lg:h-px lg:w-auto" />
        <motion.span
          aria-hidden="true"
          style={{ scaleY: progreso }}
          className="absolute top-2 bottom-2 left-[11px] w-px origin-top bg-[image:var(--degradado)] lg:hidden"
        />
        <motion.span
          aria-hidden="true"
          style={{ scaleX: progreso }}
          className="absolute top-[11px] right-0 left-0 hidden h-px origin-left bg-[image:var(--degradado)] lg:block"
        />

        {t.process.steps.map((step, idx) => (
          <motion.li
            key={step.title}
            initial="oculto"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={{ oculto: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.7, delay: idx * 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="group relative"
          >
            {/* Hereda el disparo del <li>: a escala 0 no tendría área que observar. */}
            <motion.span
              aria-hidden="true"
              variants={{ oculto: { scale: 0 }, visible: { scale: 1 } }}
              transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.2 + idx * 0.12 }}
              className="absolute top-0 -left-10 flex h-6 w-6 items-center justify-center rounded-full border border-white/20 bg-black text-[11px] font-semibold text-neutral-300 tabular-nums transition-colors duration-500 group-hover:border-durazno/60 group-hover:text-white lg:-top-12 lg:left-0"
            >
              {idx + 1}
            </motion.span>
            <h3 className="font-display text-xl font-bold tracking-tight text-white">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-400">{step.desc}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
};
