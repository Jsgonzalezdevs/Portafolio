import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { SectionHeader } from './SectionHeader';

export const Process: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section id="como-trabajo" className="mx-auto max-w-4xl px-6 py-20 md:px-12 md:py-28">
      <SectionHeader title={t.process.title} subtitle={t.process.subtitle} />

      <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {t.process.steps.map((step, idx) => (
          <motion.li
            key={step.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: idx * 0.1 }}
            className="rounded-2xl border border-white/[0.06] bg-neutral-950 p-6"
          >
            <span className="font-display text-3xl font-extrabold text-neutral-700" aria-hidden="true">
              {String(idx + 1).padStart(2, '0')}
            </span>
            <h3 className="mt-3 font-display text-base font-bold tracking-wide text-white">{step.title}</h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-400 sm:text-sm">{step.desc}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
};
