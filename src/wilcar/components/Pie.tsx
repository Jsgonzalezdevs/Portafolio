import { Phone, ArrowLeft } from 'lucide-react';
import { negocio, DIAS } from '../data/negocio';
import { franjasTexto } from '../lib/horario';
import { enlaceWhatsApp } from '../lib/whatsapp';
import { LogoPlaca } from './Header';
import { IconoFacebook, IconoInstagram, IconoWhatsApp } from './Iconos';

export function Footer() {
  const { direccion: d, horario } = negocio;
  const semana = franjasTexto(horario.dias[1]);
  return (
    <footer className="pie">
      <div className="contenedor pie__grid">
        <div className="pie__marca">
          <LogoPlaca className="placa--grande" />
          <p>
            {negocio.tipo} en {d.ciudad}. {negocio.descripcionCorta}
          </p>
        </div>

        <div className="pie__col">
          <h2>Contacto</h2>
          <ul>
            <li>
              <a href={negocio.telefono.tel}>{negocio.telefono.visible}</a>
            </li>
            <li>
              <a href={enlaceWhatsApp()} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </li>
            <li>
              <a href={`mailto:${negocio.correo}`}>{negocio.correo}</a>
            </li>
            <li>
              <a href={negocio.googleMaps} target="_blank" rel="noopener noreferrer">
                {d.calle}, {d.ciudad}
              </a>
            </li>
          </ul>
        </div>

        <div className="pie__col">
          <h2>Horario</h2>
          <ul className="pie__horario">
            <li>
              <span>Lun – Vie</span> {semana.replace(' · ', ' y ')}
            </li>
            <li>
              <span>Sábado</span> {franjasTexto(horario.dias[6])}
            </li>
            <li>
              <span>{DIAS[0]}</span> {franjasTexto(horario.dias[0])}
            </li>
          </ul>
        </div>

        <div className="pie__col">
          <h2>Redes</h2>
          <div className="pie__redes">
            <a href={negocio.redes.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram de Wilcar">
              <IconoInstagram size={22} />
            </a>
            <a href={negocio.redes.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook de Wilcar">
              <IconoFacebook size={22} />
            </a>
          </div>
        </div>
      </div>

      <div className="contenedor pie__base">
        <p>
          © {new Date().getFullYear()} {negocio.nombreLargo}
        </p>
        {negocio.credito.mostrar && (
          <p className="pie__credito">
            {negocio.credito.texto} —{' '}
            <a href={negocio.credito.url} target="_blank" rel="noopener">
              juliangonzalez.lat
            </a>
          </p>
        )}
      </div>
    </footer>
  );
}

export function BarraMovil() {
  return (
    <div className="barra-movil" role="group" aria-label="Contacto rápido">
      <a className="barra-movil__wa" href={enlaceWhatsApp('Hola, Wilcar. Quiero información sobre un servicio para mi carro.')} target="_blank" rel="noopener noreferrer">
        <IconoWhatsApp size={20} /> WhatsApp
      </a>
      <a className="barra-movil__tel" href={negocio.telefono.tel}>
        <Phone size={18} strokeWidth={1.75} aria-hidden="true" /> Llamar
      </a>
    </div>
  );
}

export function NoEncontrada() {
  return (
    <main className="no-encontrada">
      <div className="contenedor">
        <p className="rotulo">
          <span className="rotulo__n">404</span>
          <span className="rotulo__linea" aria-hidden="true" />
          <span>Página no encontrada</span>
        </p>
        <h1 className="titulo no-encontrada__t">
          Esta pieza no está
          <br />
          en el taller.
        </h1>
        <p>La dirección que buscó no existe o cambió. Lo llevamos de vuelta.</p>
        <div className="no-encontrada__btns">
          <a className="btn btn--acento btn--l" href="/wilcar-ibague">
            <ArrowLeft size={18} strokeWidth={1.75} aria-hidden="true" /> Volver al inicio
          </a>
          <a className="btn btn--linea btn--l" href={negocio.telefono.tel}>
            <Phone size={18} strokeWidth={1.75} aria-hidden="true" /> Llamar
          </a>
        </div>
      </div>
    </main>
  );
}
