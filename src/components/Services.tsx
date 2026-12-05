import React from 'react';
import { motion } from 'framer-motion';
import { Globe, LayoutDashboard, RefreshCw, Smartphone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSmoothScroll } from '../hooks/useSmoothScroll';
import { SectionHeader } from './SectionHeader';
import { pedirCotizacion } from './Contact';

// Mismo orden que t.services.items.
const icons = [Globe, LayoutDashboard, Smartphone, RefreshCw];

export const Services: React.FC = () => {
  const { t } = useLanguage();
  const { scrollToSection } = useSmoothScroll();

  return (
    <section id="servicios" className="mx-auto max-w-4xl px-6 py-20 md:px-12 md:py-28">
      <SectionHeader title={t.services.title} subtitle={t.services.subtitle} />

      <div className="grid gap-6 md:grid-cols-2">
        {t.services.items.map((service, idx) => {
          const Icon = icons[idx] ?? Globe;
          return (
            <motion.article
              key={service.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="flex flex-col rounded-2xl border border-white/[0.06] bg-neutral-950 p-6 shadow-xl"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-neutral-900">
                <Icon className="h-6 w-6 text-white" strokeWidth={1.5} aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-lg font-bold tracking-wide text-white">{service.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-neutral-400">{service.desc}</p>
              <button
                type="button"
                onClick={(e) => {
                  pedirCotizacion(`${t.services.quote}${service.title}.`);
                  scrollToSection(e, 'contacto');
                }}
                className="mt-6 inline-flex w-fit items-center justify-center rounded-full border border-white/20 px-5 py-2.5 text-[11px] font-semibold tracking-widest text-white uppercase transition-colors hover:border-white hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {t.services.cta}
              </button>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
};
