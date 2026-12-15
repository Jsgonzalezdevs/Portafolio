import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSmoothScroll } from '../hooks/useSmoothScroll';
import { SectionHeader } from './SectionHeader';
import { pedirCotizacion } from './Contact';

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Servicios como lista, no como tarjetas iguales con ícono: el título grande a
 * la izquierda y el detalle a la derecha. Al pasar el mouse, una línea con el
 * degradado recorre el borde y el título se corre un poco.
 */
export const Services: React.FC = () => {
  const { t } = useLanguage();
  const { scrollToSection } = useSmoothScroll();

  return (
    <section id="servicios" className="mx-auto max-w-6xl px-6 py-24 md:px-12 md:py-36">
      <SectionHeader title={t.services.title} subtitle={t.services.subtitle} />

      <ul className="border-b border-white/10">
        {t.services.items.map((service, idx) => (
          <motion.li
            key={service.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, delay: idx * 0.06, ease: EASE }}
            className="group relative grid gap-4 border-t border-white/10 py-9 md:grid-cols-[1.1fr_1fr] md:gap-12 md:py-11"
          >
            {/* Línea de degradado que se dibuja sobre el borde al pasar el mouse */}
            <span
              aria-hidden="true"
              className="absolute -top-px left-0 h-px w-full origin-left scale-x-0 bg-[image:var(--degradado)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
            />

            <h3 className="font-display text-3xl leading-tight font-bold tracking-tight text-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2 md:text-4xl">
              {service.title}
            </h3>

            <div className="flex flex-col items-start gap-5">
              <p className="text-base leading-relaxed text-neutral-400 transition-colors duration-500 group-hover:text-neutral-300">
                {service.desc}
              </p>
              <button
                type="button"
                onClick={(e) => {
                  pedirCotizacion(`${t.services.quote}${service.title}.`);
                  scrollToSection(e, 'contacto');
                }}
                className="inline-flex items-center gap-2 text-sm font-semibold text-white underline decoration-white/20 underline-offset-[6px] transition-[text-decoration-color,gap] duration-300 hover:gap-3 hover:decoration-durazno focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {t.services.cta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </motion.li>
        ))}
      </ul>
    </section>
  );
};
