import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

/** Cuenta desde 0 hasta el número del valor («4.º», «5»); el texto se deja tal cual. */
const Valor: React.FC<{ value: string }> = ({ value }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true, margin: '-40px' });
  const quieto = useReducedMotion();
  const coincide = value.match(/^(\d+)(.*)$/);
  const destino = coincide ? Number(coincide[1]) : null;
  const [n, setN] = useState(0);

  useEffect(() => {
    if (destino === null || !visible) return;
    if (quieto) {
      setN(destino);
      return;
    }
    const control = animate(0, destino, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => control.stop();
  }, [visible, quieto, destino]);

  return (
    <span ref={ref} className="font-display text-4xl font-extrabold tracking-tight text-white tabular-nums sm:text-5xl">
      {coincide ? `${n}${coincide[2]}` : value}
    </span>
  );
};

/** Franja de logros bajo el Hero: la prueba rápida de que el trabajo es real. */
export const Highlights: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section aria-label="Logros" className="mx-auto max-w-6xl px-6 py-10 md:px-12">
      <ul className="grid grid-cols-1 border-y border-white/10 sm:grid-cols-3">
        {t.highlights.map((item, idx) => (
          <motion.li
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.7, delay: idx * 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-start gap-2 border-white/10 py-7 not-last:border-b sm:px-8 sm:not-last:border-r sm:not-last:border-b-0 sm:first:pl-0"
          >
            <Valor value={item.value} />
            <span className="text-sm text-neutral-400">{item.label}</span>
          </motion.li>
        ))}
      </ul>
    </section>
  );
};
