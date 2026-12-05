import React from 'react';
import { motion } from 'framer-motion';
import { Tablet } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface Project {
  title: string;
  description: string;
  /** Logo como imagen; sin él se muestra `icon`. */
  logoSrc?: string;
  icon?: React.ReactNode;
  /** Tecnologías usadas. Solo las confirmadas: mejor vacío que inventado. */
  tags?: string[];
  /** Etiqueta para proyectos sin enlace público (p. ej. «Proyecto personal»). */
  badge?: string;
  isPlaceholder?: boolean;
  link?: string;
  bgClass?: string;
  pClass?: string;
}

export const Projects: React.FC = () => {
  const { t } = useLanguage();

  const projectsList: Project[] = [
    {
      title: 'LukApp',
      description: t.projects.lukappDesc,
      logoSrc: '/logo-lukapp.png',
      // Ficha oficial en Google Play: buscar «LukApp» en la tienda muestra también otra app con el mismo nombre.
      link: 'https://play.google.com/store/apps/details?id=lukApp.App',
      tags: ['Android', 'PWA', 'IA'],
      bgClass: 'bg-[#18181b]',
      pClass: 'p-1.5',
    },
    {
      title: 'AutoSuite',
      description: t.projects.autosuiteDesc,
      logoSrc: '/logoautosuite.webp',
      link: 'https://autosuite.online/',
      tags: ['React', 'Supabase', 'PostgreSQL', 'Vercel'],
      bgClass: 'bg-white',
      pClass: 'p-2',
    },
    {
      title: 'Wilcar Ibagué',
      description: t.projects.wilcarDesc,
      logoSrc: '/wilcar/logo-wilcar-blanco-200.webp',
      link: '/wilcar-ibague',
      tags: ['React', 'GSAP', 'Lenis', 'SEO local'],
      bgClass: 'bg-[#D70209]',
      pClass: 'p-1.5',
    },
    {
      title: 'World Business Services',
      description: t.projects.wbsDesc,
      logoSrc: '/logowbs.webp',
      link: 'https://www.worldbusinessservicesfl.com/',
      tags: ['React'],
      bgClass: 'bg-transparent',
      pClass: 'p-0',
    },
    {
      title: 'Monkey Man Project',
      description: t.projects.monkeymanDesc,
      logoSrc: '/logomonkeyman.jpg',
      link: 'https://monkeymanproject.com',
      tags: ['React', 'Supabase', 'PostgreSQL', 'Vercel'],
      bgClass: 'bg-transparent',
      pClass: 'p-0',
    },
    {
      title: 'Fábrica de Licores del Tolima',
      description: t.projects.licoresDesc,
      logoSrc: '/logo-flt.png',
      link: 'https://www.fabricadelicoresdeltolima.com/',
      tags: ['WordPress'],
      bgClass: 'bg-neutral-900',
      pClass: 'p-1',
    },
    {
      title: t.projects.asistenteTitle,
      description: t.projects.asistenteDesc,
      icon: <Tablet className="h-8 w-8 text-white" strokeWidth={1.5} aria-hidden="true" />,
      tags: ['TypeScript', 'Node.js', 'Kotlin', 'Swift'],
      badge: t.projects.personal,
      bgClass: 'bg-neutral-900',
    },
  ];

  return (
    <section 
      id="proyectos" 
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
          {t.projects.title}
        </motion.h2>
        <motion.span 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-2 text-xs font-bold tracking-[0.5em] text-gradient uppercase"
          dangerouslySetInnerHTML={{ __html: t.projects.subtitle }}
        />
      </div>

      {/* Projects Grid */}
      <div className="grid gap-8 md:grid-cols-2">
        {projectsList.map((project, idx) => {
          const CardComponent = project.link ? motion.a : motion.div;
          const linkProps = project.link 
            ? { href: project.link, target: '_blank', rel: 'noopener noreferrer' } 
            : {};

          return (
            <CardComponent
              key={project.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              whileHover={{ y: -8, transition: { duration: 0.2 } }}
              className={`flex items-center gap-6 rounded-2xl border border-white/[0.06] bg-neutral-950 p-6 shadow-xl transition-colors duration-300 hover:border-white/10 ${
                project.isPlaceholder ? 'opacity-80' : ''
              } ${project.link ? 'cursor-pointer hover:bg-neutral-900/40' : ''}`}
              {...linkProps}
            >
              {/* Logo / Placeholder Icon */}
              <div 
                className={`relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 ${project.bgClass}`}
              >
                {project.logoSrc ? (
                  <img
                    src={project.logoSrc}
                    alt={`${project.title} Logo`}
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    className={`h-full w-full object-contain ${project.pClass ?? ''}`}
                  />
                ) : (
                  project.icon
                )}
              </div>

              {/* Text Info */}
              <div className="flex flex-col justify-center">
                <h3 className="font-display text-lg font-bold tracking-wide text-white">
                  {project.title}
                </h3>
                {project.badge && (
                  <span className="mt-0.5 text-[10px] font-semibold tracking-wider text-neutral-500 uppercase">
                    {project.badge}
                  </span>
                )}
                <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-neutral-400">
                  {project.description}
                </p>
                {project.tags && project.tags.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Tecnologías">
                    {project.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-white/10 px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-neutral-400"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </CardComponent>
          );
        })}
      </div>
    </section>
  );
};
