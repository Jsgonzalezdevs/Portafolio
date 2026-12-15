import React from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight, Lock, Tablet } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SectionHeader } from './SectionHeader';
import { moverLuz } from './Spotlight';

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
  link?: string;
  /** Captura real del proyecto (1200×750), en public/proyectos/. */
  preview?: string;
  bgClass?: string;
  pClass?: string;
  /** Color de marca para el brillo de la tarjeta. */
  glow: string;
  /** Columnas que ocupa en la cuadrícula de escritorio (de 6). */
  span: 'lg:col-span-3' | 'lg:col-span-2';
  featured?: boolean;
}

/** Tarjeta con inclinación 3D hacia el puntero (solo mouse) y luz que lo sigue. */
const Tarjeta: React.FC<{
  project: Project;
  idx: number;
  viewLabel: string;
  privateLabel: string;
  previewLabel: string;
}> = ({ project, idx, viewLabel, privateLabel, previewLabel }) => {
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [7, -7]), { stiffness: 180, damping: 18 });
  const rotateY = useSpring(useTransform(px, [0, 1], [-7, 7]), { stiffness: 180, damping: 18 });

  const Card = project.link ? motion.a : motion.div;
  const esExterno = project.link?.startsWith('http');
  const linkProps = project.link
    ? { href: project.link, ...(esExterno ? { target: '_blank', rel: 'noopener noreferrer' } : {}) }
    : {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay: (idx % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className={`${project.span} [perspective:1200px]`}
    >
      <Card
        {...linkProps}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d', '--glow': project.glow } as React.CSSProperties & Record<string, unknown>}
        onPointerMove={(e: React.PointerEvent<HTMLElement>) => {
          moverLuz(e);
          if (e.pointerType !== 'mouse') return;
          const r = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width);
          py.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
        }}
        className={`spotlight group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.07] bg-neutral-950/80 p-7 backdrop-blur-sm transition-colors duration-500 hover:border-white/15 focus:outline-none ${
          project.featured ? 'min-h-[340px] md:p-9' : 'min-h-[280px]'
        } ${project.link ? 'cursor-pointer' : ''}`}
      >
        {/* Brillo con el color de la marca */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-25 blur-[90px] transition-all duration-700 group-hover:scale-150 group-hover:opacity-60"
          style={{ background: project.glow }}
        />

        {project.preview && (
          <div
            className="relative -mx-2 -mt-2 mb-7 overflow-hidden rounded-2xl border border-white/10 bg-neutral-900"
            style={{ transform: 'translateZ(30px)' }}
          >
            <img
              src={project.preview}
              alt={`${previewLabel} ${project.title}`}
              width={1200}
              height={750}
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
            />
          </div>
        )}

        <div className="relative flex items-start justify-between gap-4" style={{ transform: 'translateZ(40px)' }}>
          <div
            className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 shadow-2xl transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6 ${
              project.featured ? 'h-20 w-20' : 'h-16 w-16'
            } ${project.bgClass}`}
          >
            {project.logoSrc ? (
              <img
                src={project.logoSrc}
                alt={`${project.title} Logo`}
                width={80}
                height={80}
                loading="lazy"
                decoding="async"
                className={`h-full w-full object-contain ${project.pClass ?? ''}`}
              />
            ) : (
              project.icon
            )}
          </div>

          {project.link ? (
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white transition-all duration-500 group-hover:rotate-45 group-hover:border-transparent group-hover:bg-white group-hover:text-black">
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              <span className="sr-only">{viewLabel}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-[10px] font-semibold tracking-wider text-neutral-500 uppercase">
              <Lock className="h-3 w-3" aria-hidden="true" />
              {privateLabel}
            </span>
          )}
        </div>

        <div className={`relative mt-auto ${project.preview ? 'pt-6' : 'pt-10'}`} style={{ transform: 'translateZ(25px)' }}>
          {project.badge && (
            <span className="text-gradient mb-1 block text-[10px] font-bold tracking-[0.25em] uppercase">{project.badge}</span>
          )}
          <h3
            className={`font-display font-extrabold tracking-tight text-white ${
              project.featured ? 'text-3xl md:text-4xl' : 'text-2xl'
            }`}
          >
            {project.title}
          </h3>
          <p className={`mt-3 text-sm leading-relaxed text-neutral-400 ${project.featured ? 'max-w-md' : 'line-clamp-3'}`}>
            {project.description}
          </p>
          {project.tags && project.tags.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Tecnologías">
              {project.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[10px] font-semibold tracking-wider text-neutral-300 transition-colors group-hover:border-white/20"
                >
                  {tag}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>
    </motion.div>
  );
};

export const Projects: React.FC = () => {
  const { t } = useLanguage();

  const projectsList: Project[] = [
    {
      title: 'LukApp',
      description: t.projects.lukappDesc,
      logoSrc: '/logo-lukapp.png',
      preview: '/proyectos/lukapp.jpg',
      // Ficha oficial en Google Play: buscar «LukApp» en la tienda muestra también otra app con el mismo nombre.
      link: 'https://play.google.com/store/apps/details?id=lukApp.App',
      tags: ['Android', 'PWA', 'IA'],
      bgClass: 'bg-[#18181b]',
      pClass: 'p-1.5',
      glow: '#8643ff',
      span: 'lg:col-span-3',
      featured: true,
    },
    {
      title: 'AutoSuite',
      description: t.projects.autosuiteDesc,
      logoSrc: '/logoautosuite.webp',
      preview: '/proyectos/autosuite.jpg',
      link: 'https://autosuite.online/',
      tags: ['React', 'Supabase', 'PostgreSQL', 'Vercel'],
      bgClass: 'bg-white',
      pClass: 'p-2',
      glow: '#3b82f6',
      span: 'lg:col-span-3',
      featured: true,
    },
    {
      title: 'Wilcar Ibagué',
      description: t.projects.wilcarDesc,
      logoSrc: '/wilcar/logo-wilcar-blanco-200.webp',
      preview: '/proyectos/wilcar.jpg',
      link: '/wilcar',
      tags: ['React', 'GSAP', 'Lenis', 'SEO local'],
      bgClass: 'bg-[#D70209]',
      pClass: 'p-1.5',
      glow: '#D70209',
      span: 'lg:col-span-2',
    },
    {
      title: 'World Business Services',
      description: t.projects.wbsDesc,
      logoSrc: '/logowbs.webp',
      preview: '/proyectos/wbs.jpg',
      link: 'https://www.worldbusinessservicesfl.com/',
      tags: ['React'],
      bgClass: 'bg-transparent',
      pClass: 'p-0',
      glow: '#14b8a6',
      span: 'lg:col-span-2',
    },
    {
      title: 'Monkey Man Project',
      description: t.projects.monkeymanDesc,
      logoSrc: '/logomonkeyman.jpg',
      preview: '/proyectos/monkeyman.jpg',
      link: 'https://monkeymanproject.com',
      tags: ['React', 'Supabase', 'PostgreSQL', 'Vercel'],
      bgClass: 'bg-transparent',
      pClass: 'p-0',
      glow: '#f59e0b',
      span: 'lg:col-span-2',
    },
    {
      title: 'Fábrica de Licores del Tolima',
      description: t.projects.licoresDesc,
      logoSrc: '/logo-flt.png',
      link: 'https://www.fabricadelicoresdeltolima.com/',
      tags: ['WordPress'],
      bgClass: 'bg-neutral-900',
      pClass: 'p-1',
      glow: '#dc2626',
      span: 'lg:col-span-3',
    },
    {
      title: t.projects.asistenteTitle,
      description: t.projects.asistenteDesc,
      icon: <Tablet className="h-8 w-8 text-white" strokeWidth={1.5} aria-hidden="true" />,
      tags: ['TypeScript', 'Node.js', 'Kotlin', 'Swift'],
      badge: t.projects.personal,
      bgClass: 'bg-neutral-900',
      glow: '#feb47b',
      span: 'lg:col-span-3',
    },
  ];

  return (
    <section id="proyectos" className="mx-auto max-w-6xl px-6 py-24 md:px-12 md:py-36">
      <SectionHeader title={t.projects.title} subtitle={t.projects.subtitle} />

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
        {projectsList.map((project, idx) => (
          <Tarjeta
            key={project.title}
            project={project}
            idx={idx}
            viewLabel={t.projects.view}
            privateLabel={t.projects.privateNote}
            previewLabel={t.projects.screenshot}
          />
        ))}
      </div>
    </section>
  );
};
