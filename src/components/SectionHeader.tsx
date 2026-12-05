import React from 'react';
import { motion } from 'framer-motion';

/** Título + subtítulo espaciado, igual que en el resto de secciones. */
export const SectionHeader: React.FC<{ title: string; subtitle: string }> = ({ title, subtitle }) => (
  <div className="mb-16 flex flex-col items-center text-center">
    <motion.h2
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.6 }}
      className="font-display text-4xl font-extrabold tracking-widest text-white sm:text-5xl uppercase"
    >
      {title}
    </motion.h2>
    <motion.span
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className="mt-2 text-xs font-bold tracking-[0.5em] text-gradient uppercase"
      dangerouslySetInnerHTML={{ __html: subtitle }}
    />
  </div>
);
