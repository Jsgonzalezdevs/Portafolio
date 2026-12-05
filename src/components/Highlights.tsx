import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

/** Franja de logros bajo el Hero: la prueba rápida de que el trabajo es real. */
export const Highlights: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section aria-label="Logros" className="mx-auto max-w-4xl px-6 md:px-12">
      <ul className="grid grid-cols-1 divide-y divide-white/[0.06] rounded-2xl border border-white/[0.06] bg-neutral-950/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {t.highlights.map((item, idx) => (
          <motion.li
            key={item.label}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.5, delay: idx * 0.1 }}
            className="flex flex-col items-center px-6 py-6 text-center"
          >
            <span className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{item.value}</span>
            <span className="mt-1 text-[11px] font-medium tracking-wider text-neutral-400 uppercase">{item.label}</span>
          </motion.li>
        ))}
      </ul>
    </section>
  );
};
