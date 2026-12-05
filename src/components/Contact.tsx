import React, { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { CONTACTO, WhatsappIcon } from './SocialIcons';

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
  'w-full rounded-xl border border-white/10 bg-neutral-950/80 px-4 py-3 text-sm text-white placeholder:text-neutral-600 transition-colors focus:border-white/40 focus:outline-none';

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
    <section id="contacto" className="mx-auto max-w-4xl px-6 py-20 md:px-12 md:py-28">
      <div className="mb-12 flex flex-col items-center text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="font-display text-4xl font-extrabold tracking-widest text-white sm:text-5xl uppercase"
        >
          {t.contact.title}
        </motion.h2>
        <motion.span
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-2 text-xs font-bold tracking-[0.5em] text-gradient uppercase"
          dangerouslySetInnerHTML={{ __html: t.contact.subtitle }}
        />
        <p className="mt-6 max-w-xl text-sm leading-relaxed text-neutral-400 sm:text-base">{t.contact.intro}</p>
      </div>

      <motion.form
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.6 }}
        onSubmit={onSubmit}
        className="mx-auto flex max-w-xl flex-col gap-4"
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

        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-xs font-bold tracking-widest text-black uppercase transition-colors hover:bg-neutral-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {t.contact.send}
          </button>
          <a
            href={buildWhatsapp(name, message)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-xs font-semibold tracking-widest text-white uppercase transition-colors hover:border-white hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <WhatsappIcon className="h-4 w-4" aria-hidden="true" />
            {t.contact.whatsapp}
          </a>
        </div>
        <p className="text-center text-[11px] text-neutral-600">{t.contact.note}</p>
      </motion.form>
    </section>
  );
};
