import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useLanguage, type TimelineEntry } from '../context/LanguageContext';
import { SectionHeader } from './SectionHeader';

export const badges = ['React', 'React Native', 'TypeScript', 'Supabase', 'PostgreSQL', 'PHP', 'Node.js', 'Tailwind CSS', 'Vercel', 'Docker', 'Git / GitHub'];

const EASE = [0.22, 1, 0.36, 1] as const;

const Timeline: React.FC<{ entries: TimelineEntry[] }> = ({ entries }) => {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
  const relleno = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <ol ref={ref} className="relative space-y-6 pl-8 md:pl-12">
      <span aria-hidden="true" className="absolute top-2 bottom-2 left-[5px] w-px bg-white/10 md:left-[7px]" />
      <motion.span
        aria-hidden="true"
        style={{ scaleY: relleno }}
        className="absolute top-2 bottom-2 left-[5px] w-px origin-top bg-[image:var(--degradado)] md:left-[7px]"
      />
      {entries.map((entry) => (
        <motion.li
          key={`${entry.org}-${entry.role}`}
          initial="oculto"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={{ oculto: { opacity: 0, x: 40 }, visible: { opacity: 1, x: 0 } }}
          transition={{ duration: 0.8, ease: EASE }}
          className="group relative"
        >
          {/* Hereda el disparo del <li>: a escala 0 no tendría área que observar. */}
          <motion.span
            aria-hidden="true"
            variants={{ oculto: { scale: 0 }, visible: { scale: 1 } }}
            transition={{ type: 'spring', stiffness: 300, damping: 14, delay: 0.15 }}
            className="absolute top-7 -left-8 h-3 w-3 rounded-full bg-[image:var(--degradado)] ring-4 ring-black md:-left-12 md:h-4 md:w-4"
          />
          <div className="rounded-3xl border border-white/[0.07] bg-neutral-950/70 p-6 backdrop-blur-sm transition-all duration-500 group-hover:translate-x-1 group-hover:border-white/15 md:p-8">
            <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between md:gap-4">
              <h3 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                {entry.org} <span className="font-light text-neutral-500">/ {entry.role}</span>
              </h3>
              {entry.date && (
                <span className="w-fit shrink-0 rounded-full border border-white/10 px-3 py-1 font-mono text-[10px] tracking-wider text-neutral-400 uppercase">
                  {entry.date}
                </span>
              )}
            </div>
            {entry.points.length > 0 && (
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-neutral-400">
                {entry.points.map((point) => (
                  <li key={point} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-durazno" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </motion.li>
      ))}
    </ol>
  );
};

const SubHeading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.h3
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 0.7, ease: EASE }}
    className="mt-24 mb-10 flex items-center gap-4 font-display text-2xl font-extrabold tracking-tight text-white uppercase sm:text-3xl"
  >
    {children}
    <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-white/20 to-transparent" />
  </motion.h3>
);

export const Experience: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section id="experiencia" className="mx-auto max-w-6xl px-6 py-24 md:px-12 md:py-36">
      <SectionHeader title={t.experience.title} subtitle={t.experience.subtitle} />

      <Timeline entries={t.experience.entries} />

      <SubHeading>{t.experience.educationTitle}</SubHeading>
      <Timeline entries={t.experience.education} />

      <SubHeading>{t.experience.stackTitle}</SubHeading>
      <ul className="flex flex-wrap gap-3">
        {badges.map((badge, i) => (
          <motion.li
            key={badge}
            initial={{ opacity: 0, scale: 0.6, y: 20 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ type: 'spring', stiffness: 260, damping: 16, delay: i * 0.04 }}
            whileHover={{ y: -4, scale: 1.06 }}
            className="cursor-default rounded-full border border-white/10 bg-neutral-950/70 px-5 py-2.5 text-xs font-semibold tracking-wider text-neutral-300 uppercase transition-colors hover:border-durazno/50 hover:text-white"
          >
            {badge}
          </motion.li>
        ))}
      </ul>
    </section>
  );
};
