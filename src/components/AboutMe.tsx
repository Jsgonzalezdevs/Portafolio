import React, { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowDown, Download } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSmoothScroll } from '../hooks/useSmoothScroll';
import { SectionHeader } from './SectionHeader';
import { Magnetic } from './Magnetic';

/**
 * Ruta del CV en PDF dentro de public/ (p. ej. '/cv-julian-gonzalez.pdf').
 * Mientras sea null, el botón lleva a Experiencia; al ponerla, pasa a «Descargar CV».
 */
const CV_URL: string | null = null;

const buttonClass =
  'group inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-4 text-xs font-bold tracking-widest text-black transition-colors hover:bg-neutral-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black uppercase';

const Palabra: React.FC<{ children: string; progreso: MotionValue<number>; rango: [number, number] }> = ({
  children,
  progreso,
  rango,
}) => {
  const opacity = useTransform(progreso, rango, [0.15, 1]);
  return (
    <motion.span style={{ opacity }} className="inline">
      {children}{' '}
    </motion.span>
  );
};

/** Párrafo que se «enciende» palabra por palabra al desplazarse. */
const TextoRevelado: React.FC<{ texto: string }> = ({ texto }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] });
  const palabras = texto.split(' ');

  return (
    <p ref={ref} className="font-display text-2xl leading-snug font-medium tracking-tight text-white sm:text-3xl md:text-4xl">
      {palabras.map((palabra, i) => {
        const inicio = i / palabras.length;
        return (
          <Palabra key={`${palabra}-${i}`} progreso={scrollYProgress} rango={[inicio, inicio + 1 / palabras.length]}>
            {palabra}
          </Palabra>
        );
      })}
    </p>
  );
};

export const AboutMe: React.FC = () => {
  const { t } = useLanguage();
  const { scrollToSection } = useSmoothScroll();

  return (
    <section id="sobre-mi" className="mx-auto max-w-6xl px-6 py-24 md:px-12 md:py-36">
      <SectionHeader title={t.about.title} subtitle={t.about.subtitle} />

      <div className="grid gap-12 lg:grid-cols-[1fr_20rem] lg:gap-20">
        <TextoRevelado texto={t.about.p1} />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-end gap-8"
        >
          <p className="text-sm leading-relaxed text-neutral-400 sm:text-base">{t.about.p2}</p>
          <Magnetic>
            {CV_URL ? (
              <a href={CV_URL} download className={buttonClass}>
                {t.about.cvBtn}
                <Download className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <button className={buttonClass} onClick={(e) => scrollToSection(e, 'experiencia')}>
                {t.about.moreBtn}
                <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
              </button>
            )}
          </Magnetic>
        </motion.div>
      </div>
    </section>
  );
};
