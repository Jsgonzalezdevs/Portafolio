import { useEffect, useState } from 'react';
import { Menu, X, Phone } from 'lucide-react';
import { negocio } from '../data/negocio';
import { bloquearScroll } from '../lib/navegar';
import { enlaceWhatsApp } from '../lib/whatsapp';
import { IconoWhatsApp, IconoInstagram, IconoFacebook } from './Iconos';

const ENLACES = [
  { href: '#servicios', texto: 'Servicios' },
  { href: '#por-que', texto: 'Por qué Wilcar' },
  { href: '#trabajos', texto: 'Trabajos' },
  { href: '#ubicacion', texto: 'Ubicación' },
];

/** Logo sin fondo. Blanco sobre negro y rojo; negro sobre cromo o blanco. */
export const Logo = ({ variante = 'blanco', className = '' }: { variante?: 'blanco' | 'negro'; className?: string }) => (
  <span className={`logo ${className}`}>
    <img
      src={`/wilcar/logo-wilcar-${variante}-200.webp`}
      srcSet={`/wilcar/logo-wilcar-${variante}-200.webp 200w, /wilcar/logo-wilcar-${variante}-400.webp 400w`}
      sizes="(min-width: 768px) 170px, 90px"
      width={662}
      height={325}
      alt="Wilcar · Servicios y asesoría automotriz"
      decoding="async"
    />
  </span>
);

export function Header() {
  const [compacto, setCompacto] = useState(false);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    const alScroll = () => setCompacto(window.scrollY > 24);
    alScroll();
    window.addEventListener('scroll', alScroll, { passive: true });
    return () => window.removeEventListener('scroll', alScroll);
  }, []);

  const alternar = (v: boolean) => {
    setAbierto(v);
    bloquearScroll(v);
  };

  useEffect(() => {
    if (!abierto) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && alternar(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [abierto]);

  return (
    <header className={`hdr ${compacto ? 'hdr--compacto' : ''} ${abierto ? 'hdr--abierto' : ''}`}>
      <div className="hdr__barra contenedor">
        <a href="#inicio" className="hdr__logo" aria-label="Wilcar, ir al inicio" onClick={() => alternar(false)}>
          <Logo />
        </a>

        <nav className="hdr__nav" aria-label="Principal">
          <ul>
            {ENLACES.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.texto}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hdr__acciones">
          <a className="hdr__tel" href={negocio.telefono.tel}>
            <Phone size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{negocio.telefono.visible.replace('+57 ', '')}</span>
          </a>
          <a href="#agendar" className="btn btn--acento btn--s" data-iman>
            Agendar
          </a>
          <button
            type="button"
            className="hdr__menu"
            aria-expanded={abierto}
            aria-controls="menu-movil"
            aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => alternar(!abierto)}
          >
            {abierto ? <X size={22} strokeWidth={1.75} /> : <Menu size={22} strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      <div id="menu-movil" className={`menu ${abierto ? 'menu--abierto' : ''}`} inert={!abierto}>
        <nav aria-label="Menú móvil" className="menu__nav contenedor">
          <ol>
            {[...ENLACES, { href: '#agendar', texto: 'Agendar cita' }].map((l, i) => (
              <li key={l.href} style={{ '--i': i } as React.CSSProperties}>
                <a href={l.href} onClick={() => alternar(false)}>
                  <span className="menu__n">0{i + 1}</span>
                  {l.texto}
                </a>
              </li>
            ))}
          </ol>
          <div className="menu__pie" style={{ '--i': ENLACES.length + 1 } as React.CSSProperties}>
            <a className="btn btn--acento" href={enlaceWhatsApp()} target="_blank" rel="noopener noreferrer">
              <IconoWhatsApp size={18} /> WhatsApp
            </a>
            <a className="btn btn--linea" href={negocio.telefono.tel}>
              <Phone size={18} strokeWidth={1.75} aria-hidden="true" /> Llamar
            </a>
            <div className="menu__redes">
              <a href={negocio.redes.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram de Wilcar">
                <IconoInstagram />
              </a>
              <a href={negocio.redes.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook de Wilcar">
                <IconoFacebook />
              </a>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
