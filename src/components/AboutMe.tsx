import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { useSmoothScroll } from '../hooks/useSmoothScroll';

/**
 * Ruta del CV en PDF dentro de public/ (p. ej. '/cv-julian-gonzalez.pdf').
 * Mientras sea null, el botón lleva a Experiencia; al ponerla, pasa a «Descargar CV».
 */
const CV_URL: string | null = null;

const buttonClass =
  'inline-flex items-center justify-center rounded-full bg-white px-8 py-3.5 text-xs font-bold tracking-widest text-black transition-colors hover:bg-neutral-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black uppercase';

export const AboutMe: React.FC = () => {
  const { t } = useLanguage();
  const { scrollToSection } = useSmoothScroll();

  return (
    <section 
      id="sobre-mi" 
      className="mx-auto max-w-4xl px-6 py-20 text-center md:px-12 md:py-28"
    >
      {/* Header and Subheader */}
      <div className="mb-12 flex flex-col items-center">
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="font-display text-4xl font-extrabold tracking-widest text-white sm:text-5xl uppercase"
        >
          {t.about.title}
        </motion.h2>
        <motion.span 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-2 text-xs font-bold tracking-[0.5em] text-gradient uppercase"
          dangerouslySetInnerHTML={{ __html: t.about.subtitle }}
        />
      </div>

      {/* Description Paragraphs */}
      <div className="mx-auto max-w-2xl space-y-6 text-sm leading-relaxed text-neutral-400 sm:text-base">
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          {t.about.p1}
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {t.about.p2}
        </motion.p>
      </div>

      {/* Solid White Button */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="mt-12"
      >
        {CV_URL ? (
          <motion.a
            href={CV_URL}
            download
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={buttonClass}
          >
            {t.about.cvBtn}
          </motion.a>
        ) : (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={buttonClass}
            onClick={(e) => scrollToSection(e, 'experiencia')}
          >
            {t.about.moreBtn}
          </motion.button>
        )}
      </motion.div>
    </section>
  );
};
