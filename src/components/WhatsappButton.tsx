import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { CONTACTO, WhatsappIcon } from './SocialIcons';

/** Botón flotante: en Colombia casi todos los clientes prefieren escribir por WhatsApp. */
export const WhatsappButton: React.FC = () => {
  const { t } = useLanguage();
  const href = `${CONTACTO.whatsapp}?text=${encodeURIComponent(t.whatsapp.text)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t.whatsapp.label}
      title={t.whatsapp.label}
      className="fixed right-5 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-[#25D366]/30 ring-4 ring-[#25D366]/15 transition-transform hover:scale-110 hover:-rotate-12 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
    >
      <WhatsappIcon className="h-7 w-7" aria-hidden="true" />
    </a>
  );
};
