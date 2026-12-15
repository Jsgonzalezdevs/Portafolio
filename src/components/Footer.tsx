import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUp, Mail } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { obtenerLenis } from '../lib/desplazamiento';
import { CONTACTO, FacebookIcon, GithubIcon, InstagramIcon, LinkedinIcon, WhatsappIcon } from './SocialIcons';

/** A dónde lleva la firma «By Julian». */
const FIRMA_URL = 'https://byjulian.dev/';

export const Footer: React.FC = () => {
  const { t, language } = useLanguage();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const yNombre = useTransform(scrollYProgress, [0, 1], ['40%', '0%']);

  const socialLinks = [
    { name: 'Email', url: `mailto:${CONTACTO.email}`, icon: <Mail className="h-5 w-5" strokeWidth={2} /> },
    { name: 'GitHub', url: CONTACTO.github, icon: <GithubIcon className="h-5 w-5" /> },
    { name: 'Instagram', url: CONTACTO.instagram, icon: <InstagramIcon className="h-5 w-5" /> },
    { name: 'LinkedIn', url: CONTACTO.linkedin, icon: <LinkedinIcon className="h-5 w-5" /> },
    { name: 'WhatsApp', url: CONTACTO.whatsapp, icon: <WhatsappIcon className="h-5 w-5" /> },
    { name: 'Facebook', url: CONTACTO.facebook, icon: <FacebookIcon className="h-5 w-5" /> },
  ];

  const arriba = () => {
    const lenis = obtenerLenis();
    if (lenis) lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer ref={ref} className="relative overflow-hidden border-t border-white/[0.06] bg-black px-6 pt-20 md:px-12">
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-violeta/20 blur-[140px]" />

      <div className="relative mx-auto flex max-w-6xl flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2 text-sm text-neutral-500">
          <p className="font-semibold text-neutral-300">{t.footer.tagline1}</p>
          <p className="font-light">{t.footer.tagline2}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {socialLinks.map((link) => {
            const isEmail = link.url.startsWith('mailto:');
            return (
              <motion.a
                key={link.name}
                href={link.url}
                target={isEmail ? undefined : '_blank'}
                rel={isEmail ? undefined : 'noopener noreferrer'}
                whileHover={{ y: -4 }}
                className="rounded-full border border-white/10 p-3 text-neutral-400 transition-colors hover:border-white/30 hover:text-white"
                aria-label={link.name}
              >
                {link.icon}
              </motion.a>
            );
          })}
          <button
            type="button"
            onClick={arriba}
            aria-label={language === 'es' ? 'Volver arriba' : 'Back to top'}
            className="ml-2 rounded-full bg-white p-3 text-black transition-transform hover:-translate-y-1"
          >
            <ArrowUp className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Nombre gigante que sube al llegar al final */}
      <div className="relative mx-auto mt-14 max-w-6xl overflow-hidden">
        <motion.p
          aria-hidden="true"
          style={{ y: yNombre }}
          className="text-gradient font-display text-[clamp(2rem,9vw,6.6rem)] leading-[0.8] font-extrabold tracking-[-0.05em] whitespace-nowrap uppercase select-none"
        >
          Julian Gonzalez
        </motion.p>
      </div>

      <p className="relative mx-auto flex max-w-6xl flex-wrap items-baseline gap-x-2 gap-y-1 border-t border-white/[0.06] py-6 text-[11px] tracking-wider text-neutral-600">
        <span className="uppercase">
          {t.footer.copyright} · {t.footer.credit}
        </span>
        {/* Firma: enlaza a la página principal */}
        <a
          href={FIRMA_URL}
          className="group relative font-display text-sm font-bold tracking-tight normal-case focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <span className="text-gradient">By Julian</span>
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-[image:var(--degradado)] transition-transform duration-500 group-hover:scale-x-100"
          />
        </a>
      </p>
    </footer>
  );
};
