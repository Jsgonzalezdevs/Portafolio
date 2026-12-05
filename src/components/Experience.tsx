import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage, type TimelineEntry } from '../context/LanguageContext';

const badges = ['React', 'React Native', 'TypeScript', 'Supabase', 'PostgreSQL', 'PHP', 'Node.js', 'Tailwind CSS', 'Vercel', 'Docker', 'Git / GitHub'];

const Timeline: React.FC<{ entries: TimelineEntry[] }> = ({ entries }) => (
  <ol className="relative space-y-12 border-l border-white/10 pl-6 md:pl-10">
    {entries.map((entry) => (
      <motion.li
        key={`${entry.org}-${entry.role}`}
        initial={{ opacity: 0, y: 15 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.5 }}
        className="relative"
      >
        <span
          aria-hidden="true"
          className="absolute -left-[30px] top-2 h-3 w-3 rounded-full bg-white ring-4 ring-black md:-left-[46px]"
        />
        <div className="flex flex-col gap-1 md:flex-row md:items-baseline md:justify-between md:gap-4">
          <h3 className="text-lg font-bold tracking-tight text-white sm:text-xl">
            {entry.org} <span className="font-light text-neutral-400">/ {entry.role}</span>
          </h3>
          {entry.date && (
            <span className="shrink-0 text-xs font-semibold tracking-wider text-neutral-400 uppercase md:text-sm">
              {entry.date}
            </span>
          )}
        </div>
        {entry.points.length > 0 && (
          <ul className="mt-4 space-y-3 text-xs leading-relaxed text-neutral-400 sm:text-sm">
            {entry.points.map((point) => (
              <li key={point} className="flex gap-3">
                <span aria-hidden="true" className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-neutral-500" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        )}
      </motion.li>
    ))}
  </ol>
);

const SubHeading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h3 className="mt-20 mb-10 text-center font-display text-xl font-extrabold tracking-widest text-white sm:text-2xl uppercase">
    {children}
  </h3>
);

export const Experience: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section
      id="experiencia"
      className="mx-auto max-w-4xl px-6 py-20 md:px-12 md:py-28"
    >
      {/* Header and Subheader */}
      <div className="mb-16 flex flex-col items-center text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="font-display text-4xl font-extrabold tracking-widest text-white sm:text-5xl uppercase"
        >
          {t.experience.title}
        </motion.h2>
        <motion.span
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-2 text-xs font-bold tracking-[0.5em] text-gradient uppercase"
          dangerouslySetInnerHTML={{ __html: t.experience.subtitle }}
        />
      </div>

      <Timeline entries={t.experience.entries} />

      <SubHeading>{t.experience.educationTitle}</SubHeading>
      <Timeline entries={t.experience.education} />

      <SubHeading>{t.experience.stackTitle}</SubHeading>
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.8 }}
        className="flex flex-wrap justify-center gap-3"
      >
        {badges.map((badge) => (
          <motion.span
            key={badge}
            whileHover={{ scale: 1.05, borderColor: '#ffffff', backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
            className="rounded-full border border-white/10 px-4 py-1.5 text-[10px] font-medium tracking-wider text-neutral-300 uppercase transition-colors"
          >
            {badge}
          </motion.span>
        ))}
      </motion.div>
    </section>
  );
};
