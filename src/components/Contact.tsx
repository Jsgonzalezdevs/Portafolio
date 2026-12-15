import React, { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Mail, Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CONTACTO, WhatsappIcon } from './SocialIcons';
import { SectionHeader } from './SectionHeader';
import { moverLuz } from './Spotlight';

/**
 * Formulario de contacto sin servidor: arma el mensaje y abre la app de correo
 * (o WhatsApp) con todo listo. No guarda ni envía datos a ningún tercero, así
 * que no necesita backend, claves ni cuenta en un servicio de formularios.
 */
const firmar = (name: string, message: string) =>
  name.trim() ? `${message.trim()}\n\n— ${name.trim()}` : message.trim();

export const buildMailto = (subject: string, name: string, message: string) => {
  const body = firmar(name, message);
  return `mailto:${CONTACTO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

export const buildWhatsapp = (name: string, message: string) => {
  const text = message.trim() ? firmar(name, message) : '';
  return text ? `${CONTACTO.whatsapp}?text=${encodeURIComponent(text)}` : CONTACTO.whatsapp;
};

/** «Cotizar» en Servicios pre-llena el mensaje del formulario con este evento. */
export const COTIZAR_EVENT = 'portafolio:cotizar';

export const pedirCotizacion = (mensaje: string) => {
  window.dispatchEvent(new CustomEvent<string>(COTIZAR_EVENT, { detail: mensaje }));
};

const fieldClass =
  'w-full rounded-2xl border border-white/10 bg-black/60 px-5 py-4 text-sm text-white placeholder:text-neutral-600 transition-all duration-300 focus:border-durazno/60 focus:shadow-[0_0_0_4px_rgba(254,180,123,0.08)] focus:outline-none';

export const Contact: React.FC = () => {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const nameId = useId();
  const messageId = useId();
  const messageRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const onCotizar = (e: Event) => {
      setMessage((e as CustomEvent<string>).detail);
      // Sin desplazar: el scroll suave hacia #contacto ya va en camino.
      messageRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener(COTIZAR_EVENT, onCotizar);
    return () => window.removeEventListener(COTIZAR_EVENT, onCotizar);
  }, []);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    window.location.href = buildMailto(t.contact.subject, name, message);
  };

  return (
    <section id="contacto" className="relative mx-auto max-w-6xl px-6 py-24 md:px-12 md:py-36">
      <SectionHeader title={t.contact.title} subtitle={t.contact.subtitle} />

      <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-8"
        >
          <p className="font-display text-2xl leading-snug font-medium text-white sm:text-3xl">{t.contact.intro}</p>
          <a
            href={`mailto:${CONTACTO.email}`}
            className="group inline-flex w-fit items-center gap-3 border-b border-white/15 pb-2 font-display text-lg text-neutral-300 transition-colors hover:border-white hover:text-white sm:text-xl"
          >
            <Mail className="h-5 w-5 text-durazno" aria-hidden="true" />
            {CONTACTO.email}
            <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
          </a>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          onSubmit={onSubmit}
          onPointerMove={moverLuz}
          className="spotlight flex flex-col gap-4 rounded-3xl border border-white/[0.07] bg-neutral-950/80 p-6 backdrop-blur-sm md:p-8"
        >
          <label htmlFor={nameId} className="sr-only">{t.contact.name}</label>
          <input
            id={nameId}
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.contact.name}
            className={fieldClass}
          />
          <label htmlFor={messageId} className="sr-only">{t.contact.message}</label>
          <textarea
            id={messageId}
            ref={messageRef}
            required
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t.contact.message}
            className={`${fieldClass} resize-y`}
          />

          <div className="mt-2 flex flex-col gap-3 sm:flex-row lg:flex-col">
            <button
              type="submit"
              className="group relative inline-flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-full bg-white px-6 py-4 text-xs font-bold tracking-widest text-black uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              <span aria-hidden="true" className="absolute inset-0 translate-y-full bg-[image:var(--degradado)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0" />
              <Send className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
              <span className="relative">{t.contact.send}</span>
            </button>
            <a
              href={buildWhatsapp(name, message)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#25D366]/40 px-6 py-4 text-xs font-semibold tracking-widest text-white uppercase transition-colors hover:border-[#25D366] hover:bg-[#25D366]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <WhatsappIcon className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
              {t.contact.whatsapp}
            </a>
          </div>
          <p className="text-center text-[11px] text-neutral-600">{t.contact.note}</p>
        </motion.form>
      </div>
    </section>
  );
};
