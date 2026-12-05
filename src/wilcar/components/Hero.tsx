import { Phone } from 'lucide-react';
import { negocio } from '../data/negocio';
import { FOTOS_ESPERADAS } from '../data/fotos';
import { enlaceWhatsApp } from '../lib/whatsapp';
import { EstadoHorario } from './Comunes';
import { Foto } from './Foto';
import { IconoWhatsApp } from './Iconos';

const TITULAR = (
  <>
    Del golpe al acabado de <em>fábrica.</em>
  </>
);

/**
 * Titular «pintado»: la capa base (texto real, visible desde el primer cuadro)
 * va en color imprimante; encima una copia en pintura se descubre con una
 * máscara que barre de izquierda a derecha, con la boquilla en el borde, y
 * luego un brillo especular la recorre. Todo con transform (CSS, sin JS).
 */
export function Hero() {
  const { direccion: d } = negocio;
  return (
    <section id="inicio" className="hero">
      <div className="hero__fondo" aria-hidden="true">
        <svg className="hero__trazos" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <g stroke="currentColor" strokeWidth="1" fill="none">
            <line x1="0" y1="640" x2="1440" y2="640" />
            <line x1="0" y1="646" x2="1440" y2="646" strokeDasharray="2 10" />
            <line x1="980" y1="0" x2="980" y2="900" strokeDasharray="4 8" />
            <circle cx="980" cy="640" r="120" />
            <circle cx="980" cy="640" r="180" strokeDasharray="1 7" />
            <path d="M960 640h40M980 620v40" />
          </g>
        </svg>
      </div>

      <div className="contenedor hero__grid">
        <div className="hero__texto">
          <div className="hero__entra" style={{ '--d': '0ms' } as React.CSSProperties}>
            <EstadoHorario />
          </div>

          <h1 className="hero__titulo pintura">
            <span className="pintura__base">{TITULAR}</span>
            <span className="pintura__capa" aria-hidden="true">
              <span className="pintura__in">{TITULAR}</span>
            </span>
            <span className="pintura__brillo" aria-hidden="true">
              <span className="pintura__in">{TITULAR}</span>
            </span>
            <span className="pintura__boquilla" aria-hidden="true">
              <span className="pintura__niebla" />
            </span>
          </h1>

          <p className="hero__sub hero__entra" style={{ '--d': '900ms' } as React.CSSProperties}>
            Latonería, pintura en cabina presurizada, escáner y alineación para todo tipo de carros.
            <span className="hero__donde">
              {d.calle} · {d.barrio} · {d.ciudad}
            </span>
          </p>

          <div className="hero__ctas hero__entra" style={{ '--d': '1050ms' } as React.CSSProperties}>
            <a className="btn btn--acento btn--l" href={enlaceWhatsApp('Hola, Wilcar. Quiero información sobre un servicio para mi carro.')} target="_blank" rel="noopener noreferrer" data-iman>
              <IconoWhatsApp size={20} /> Escribir por WhatsApp
            </a>
            <a className="btn btn--linea btn--l" href={negocio.telefono.tel} data-iman>
              <Phone size={18} strokeWidth={1.75} aria-hidden="true" /> Llamar · {negocio.telefono.visible.replace('+57 ', '')}
            </a>
          </div>
        </div>

        <div className="hero__visual hero__entra" style={{ '--d': '300ms' } as React.CSSProperties}>
          <div className="hero__marco">
            <div data-parallax="10" className="hero__parallax">
              <Foto {...FOTOS_ESPERADAS.hero} prioridad sizes="(min-width: 1024px) 40vw, 100vw" />
            </div>
          </div>
          <p className="hero__ficha" aria-hidden="true">
            <span>AV. AMBALÁ · SAN SIMÓN</span>
            <span>{negocio.coordenadas.lat.toFixed(4)}° N · {Math.abs(negocio.coordenadas.lng).toFixed(4)}° O</span>
          </p>
        </div>
      </div>
    </section>
  );
}
