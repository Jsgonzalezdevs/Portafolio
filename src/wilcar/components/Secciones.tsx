import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, Navigation, Phone, Mail, MapPin } from 'lucide-react';
import { negocio, DIAS } from '../data/negocio';
import { GALERIA } from '../data/fotos';
import { ahoraEnBogota, franjasTexto } from '../lib/horario';
import { bloquearScroll } from '../lib/navegar';
import { EstadoHorario, Rotulo, Titulo } from './Comunes';
import { Foto } from './Foto';
import { IconoWaze } from './Iconos';

/* ── Por qué Wilcar ────────────────────────────────────────────────────── */
export function PorQue() {
  return (
    <section id="por-que" className="porque" aria-labelledby="porque-titulo">
      <div className="contenedor">
        <div className="porque__cabeza">
          <Rotulo n="02">Por qué Wilcar</Rotulo>
          <Titulo id="porque-titulo" lineas={['Un taller', 'sin vueltas.']} />
        </div>
        <ol className="porque__lista">
          {negocio.promesas.map((p, i) => (
            <li key={p.titulo} className="porque__fila" data-revelar>
              <span className="porque__n" aria-hidden="true">
                0{i + 1}
              </span>
              <h3 className="porque__t">{p.titulo}</h3>
              <p className="porque__p">{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ── Galería con lightbox ──────────────────────────────────────────────── */
export function Galeria() {
  const [abierta, setAbierta] = useState<number | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const origen = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const d = dialogo.current!;
    if (abierta !== null && !d.open) {
      d.showModal();
      bloquearScroll(true);
    }
    if (abierta === null && d.open) d.close();
  }, [abierta]);

  const cerrar = () => {
    setAbierta(null);
    bloquearScroll(false);
    origen.current?.focus();
  };
  const mover = (delta: number) => setAbierta((i) => (i === null ? i : (i + delta + GALERIA.length) % GALERIA.length));

  const foto = abierta !== null ? GALERIA[abierta] : null;

  return (
    <section id="trabajos" className="galeria tema-claro" aria-labelledby="galeria-titulo">
      <div className="contenedor">
        <div className="galeria__cabeza">
          <div>
            <Rotulo n="03">Trabajos</Rotulo>
            <Titulo id="galeria-titulo" lineas={['Hecho en', 'el taller.']} />
          </div>
          <p data-revelar>
            <span>Trabajos reales de Wilcar. Toque una foto para verla en grande.</span>
          </p>
        </div>

        <ul className="galeria__grid" data-revelar>
          {GALERIA.map((g, i) => (
            <li key={g.archivo} className={`galeria__item galeria__item--${i + 1}`}>
              <button
                type="button"
                className="galeria__boton"
                onClick={(e) => {
                  origen.current = e.currentTarget;
                  setAbierta(i);
                }}
                aria-label={`Ver en grande: ${g.pie}`}
              >
                <Foto {...g} tono="claro" sizes="(min-width: 1024px) 33vw, 50vw" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialogo}
        className="lightbox"
        aria-label="Foto ampliada"
        onCancel={(e) => {
          e.preventDefault();
          cerrar();
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') mover(1);
          if (e.key === 'ArrowLeft') mover(-1);
        }}
        onClick={(e) => e.target === e.currentTarget && cerrar()}
      >
        {foto && (
          <figure className="lightbox__fig">
            <Foto {...foto} tono="oscuro" sizes="100vw" className="lightbox__foto" />
            <figcaption>
              <span>{foto.pie}</span>
              <span className="lightbox__n">
                {String((abierta ?? 0) + 1).padStart(2, '0')} / {String(GALERIA.length).padStart(2, '0')}
              </span>
            </figcaption>
          </figure>
        )}
        <button type="button" className="lightbox__btn lightbox__cerrar" onClick={cerrar} aria-label="Cerrar">
          <X size={22} strokeWidth={1.75} />
        </button>
        <button type="button" className="lightbox__btn lightbox__prev" onClick={() => mover(-1)} aria-label="Foto anterior">
          <ChevronLeft size={24} strokeWidth={1.75} />
        </button>
        <button type="button" className="lightbox__btn lightbox__sig" onClick={() => mover(1)} aria-label="Foto siguiente">
          <ChevronRight size={24} strokeWidth={1.75} />
        </button>
      </dialog>
    </section>
  );
}

/* ── Ubicación y horario ───────────────────────────────────────────────── */
function Mapa() {
  const ref = useRef<HTMLDivElement>(null);
  const [cargar, setCargar] = useState(false);
  const { lat, lng } = negocio.coordenadas;

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setCargar(true);
          io.disconnect();
        }
      },
      { rootMargin: '400px' },
    );
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div className="mapa" ref={ref}>
      {cargar ? (
        <iframe
          title="Mapa de Google con la ubicación de Wilcar en la Av. Ambalá, Ibagué"
          src={`https://www.google.com/maps?q=${lat},${lng}&z=17&hl=es&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div className="mapa__espera" aria-hidden="true">
          <MapPin size={28} strokeWidth={1.5} />
        </div>
      )}
    </div>
  );
}

export function Ubicacion() {
  const { direccion: d, coordenadas: c } = negocio;
  const [hoy, setHoy] = useState<number | null>(null);
  useEffect(() => setHoy(ahoraEnBogota().dia), []);

  // Lunes primero, como se lee en Colombia.
  const orden = [1, 2, 3, 4, 5, 6, 0];
  const comoLlegar = `https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`;
  const waze = `https://waze.com/ul?ll=${c.lat},${c.lng}&navigate=yes`;

  return (
    <section id="ubicacion" className="ubicacion tema-claro" aria-labelledby="ubicacion-titulo">
      <div className="contenedor ubicacion__grid">
        <div className="ubicacion__info">
          <Rotulo n="05">Ubicación y horario</Rotulo>
          <Titulo id="ubicacion-titulo" lineas={['Av. Ambalá,', 'San Simón.']} />
          <address className="ubicacion__dir" data-revelar>
            <span>{d.calle}</span>
            <span>
              Barrio {d.barrio} · {d.ciudad}, {d.departamento}
            </span>
          </address>
          <div className="ubicacion__btns" data-revelar>
            <a className="btn btn--oscuro" href={comoLlegar} target="_blank" rel="noopener noreferrer">
              <Navigation size={18} strokeWidth={1.75} aria-hidden="true" /> Cómo llegar
            </a>
            <a className="btn btn--linea" href={waze} target="_blank" rel="noopener noreferrer">
              <IconoWaze size={18} /> Waze
            </a>
          </div>

          <div className="horario" data-revelar>
            <div className="horario__cabeza">
              <h3>Horario</h3>
              <EstadoHorario claro />
            </div>
            <table>
              <caption className="sr-only">Horario de atención por día</caption>
              <tbody>
                {orden.map((dia) => (
                  <tr key={dia} className={dia === hoy ? 'hoy' : ''} aria-current={dia === hoy ? 'date' : undefined}>
                    <th scope="row">
                      {DIAS[dia]}
                      {dia === hoy && <span className="horario__hoy">Hoy</span>}
                    </th>
                    <td>
                      {negocio.horario.dias[dia].length === 0
                        ? 'Cerrado'
                        : negocio.horario.dias[dia].map((f) => (
                            <span key={f.abre} className="franja">
                              {franjasTexto([f])}
                            </span>
                          ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="ubicacion__contacto" data-revelar>
            <li>
              <Phone size={16} strokeWidth={1.75} aria-hidden="true" />
              <a href={negocio.telefono.tel}>{negocio.telefono.visible}</a>
            </li>
            <li>
              <Mail size={16} strokeWidth={1.75} aria-hidden="true" />
              <a href={`mailto:${negocio.correo}`}>{negocio.correo}</a>
            </li>
          </ul>
        </div>
        <Mapa />
      </div>
    </section>
  );
}
