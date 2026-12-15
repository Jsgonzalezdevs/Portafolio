import React from 'react';
import { useLanguage } from '../context/LanguageContext';

interface Props {
  items: string[];
  reverse?: boolean;
  /** Estilo grande y hueco para la franja de servicios. */
  big?: boolean;
  label: string;
}

/** Franja que se desplaza sin fin. Se pausa con el mouse encima. */
export const Marquee: React.FC<Props> = ({ items, reverse, big, label }) => {
  const fila = (copia: number) =>
    items.map((item) => (
      <li
        key={`${copia}-${item}`}
        aria-hidden={copia > 0 ? true : undefined}
        className={`flex shrink-0 items-center gap-6 pr-6 ${
          big
            ? 'font-display text-5xl font-extrabold tracking-tight uppercase md:text-7xl texto-hueco transition-colors duration-300 hover:text-white'
            : 'text-sm font-semibold tracking-[0.2em] text-neutral-400 uppercase'
        }`}
      >
        {item}
        <span aria-hidden="true" className={big ? 'text-sol/60' : 'text-neutral-600'}>
          /
        </span>
      </li>
    ));

  return (
    <div className="marquesina relative overflow-hidden py-4" aria-label={label} role="region">
      <ul
        className="marquesina__pista animate-marquesina flex w-max"
        style={reverse ? { animationDirection: 'reverse' } : undefined}
      >
        {fila(0)}
        {fila(1)}
      </ul>
    </div>
  );
};

/** Franja grande con los servicios, en el idioma activo. */
export const ServicesMarquee: React.FC = () => {
  const { t } = useLanguage();
  return <Marquee items={t.services.items.map((s) => s.title)} reverse big label={t.services.title} />;
};
