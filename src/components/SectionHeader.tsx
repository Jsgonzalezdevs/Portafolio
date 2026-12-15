import React from 'react';
import { motion } from 'framer-motion';

/** «E X P L O R A &nbsp; A H O R A» → «EXPLORA AHORA». */
export const limpiarSubtitulo = (subtitle: string) =>
  subtitle
    .split('&nbsp;')
    .map((parte) => parte.replace(/\s+/g, ''))
    .filter(Boolean)
    .join(' ');

interface Props {
  title: string;
  /** Ya no se muestra; se deja para no tocar a quien lo pasa. */
  subtitle?: string;
  align?: 'left' | 'center';
}

/**
 * Encabezado de sección: un titular grande cuyas palabras suben desde detrás
 * de una máscara. Sin etiqueta encima: las del tipo «E X P L O R A» se veían
 * de plantilla.
 */
export const SectionHeader: React.FC<Props> = ({ title, align = 'left' }) => {
  const palabras = title.split(' ');
  const centrado = align === 'center';

  return (
    <div className={`mb-14 flex flex-col md:mb-20 ${centrado ? 'items-center text-center' : 'items-start text-left'}`}>
      {/* El disparador es el h2: cada palabra empieza recortada por su máscara,
          así que observarla a ella sola nunca la daría por visible. */}
      <motion.h2
        initial="oculto"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        className="font-display text-5xl leading-[0.95] font-extrabold tracking-tight text-white sm:text-6xl md:text-7xl uppercase"
      >
        {palabras.map((palabra, i) => (
          <span key={`${palabra}-${i}`} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <motion.span
              className="inline-block"
              variants={{ oculto: { y: '110%' }, visible: { y: '0%' } }}
              transition={{ duration: 0.9, delay: 0.08 * i, ease: [0.22, 1, 0.36, 1] }}
            >
              {palabra}
            </motion.span>
            {i < palabras.length - 1 && '\u00a0'}
          </span>
        ))}
      </motion.h2>
    </div>
  );
};
