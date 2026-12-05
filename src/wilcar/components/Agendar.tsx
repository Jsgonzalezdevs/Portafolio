import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { negocio, type ServicioId } from '../data/negocio';
import { enlaceWhatsApp, mensaje } from '../lib/whatsapp';
import { Rotulo, Titulo } from './Comunes';
import { IconoWhatsApp } from './Iconos';

const OTRO = 'Otro / asesoría';

/** Fecha de hoy en Bogotá como AAAA-MM-DD, para el mínimo del calendario. */
const hoyBogota = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

export function Agendar({ servicio, onServicio }: { servicio: ServicioId | ''; onServicio: (id: ServicioId | '') => void }) {
  const [nombre, setNombre] = useState('');
  const [carro, setCarro] = useState('');
  const [fecha, setFecha] = useState('');
  const [comentario, setComentario] = useState('');
  const [otro, setOtro] = useState(false);
  const minimo = useMemo(hoyBogota, []);

  const nombreServicio = otro ? OTRO : (negocio.servicios.find((s) => s.id === servicio)?.nombre ?? '');
  const texto = mensaje({
    nombre: nombre || '(su nombre)',
    carro: carro || '(marca, línea y modelo)',
    servicio: nombreServicio,
    fecha,
    comentario,
  });

  const enviar = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const url = enlaceWhatsApp(mensaje({ nombre, carro, servicio: nombreServicio, fecha, comentario }));
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="agendar" className="agendar" aria-labelledby="agendar-titulo">
      <div className="contenedor agendar__grid">
        <div className="agendar__intro">
          <Rotulo n="04">Agendar</Rotulo>
          <Titulo id="agendar-titulo" lineas={['Agende su cita', 'por WhatsApp.']} />
          <p data-revelar>
            <span>Llene estos datos y le abrimos WhatsApp con el mensaje listo. Usted solo le da enviar y le confirmamos el día.</span>
          </p>
          <div className="agendar__vista" aria-hidden="true" data-revelar>
            <p className="agendar__vista-t">Vista previa del mensaje</p>
            <pre>{texto}</pre>
          </div>
        </div>

        <form className="form" onSubmit={enviar} data-revelar>
          <div className="campo">
            <label htmlFor="f-nombre">Nombre</label>
            <input id="f-nombre" name="nombre" autoComplete="name" required value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </div>
          <div className="campo">
            <label htmlFor="f-carro">Carro y modelo</label>
            <input
              id="f-carro"
              name="carro"
              required
              placeholder="Ej.: Chevrolet Spark GT 2019"
              value={carro}
              onChange={(e) => setCarro(e.target.value)}
            />
          </div>
          <fieldset className="campo campo--chips">
            <legend>Servicio</legend>
            <div className="chips">
              {negocio.servicios.map((s) => (
                <label key={s.id} className="chip">
                  <input
                    type="radio"
                    name="servicio"
                    value={s.id}
                    checked={!otro && servicio === s.id}
                    onChange={() => {
                      setOtro(false);
                      onServicio(s.id);
                    }}
                  />
                  <span>{s.nombre}</span>
                </label>
              ))}
              <label className="chip">
                <input
                  type="radio"
                  name="servicio"
                  value="otro"
                  checked={otro}
                  onChange={() => {
                    setOtro(true);
                    onServicio('');
                  }}
                />
                <span>{OTRO}</span>
              </label>
            </div>
          </fieldset>
          <div className="campo">
            <label htmlFor="f-fecha">
              Fecha preferida <span className="opcional">opcional</span>
            </label>
            <input id="f-fecha" name="fecha" type="date" min={minimo} value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </div>
          <div className="campo">
            <label htmlFor="f-comentario">
              Comentario <span className="opcional">opcional</span>
            </label>
            <textarea
              id="f-comentario"
              name="comentario"
              rows={3}
              placeholder="Cuéntenos qué le pasa al carro"
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn--acento btn--l form__enviar" data-iman>
            <IconoWhatsApp size={20} /> Abrir WhatsApp <ArrowUpRight size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
          <p className="form__nota">No guardamos sus datos: el mensaje sale de su celular directo a nuestro WhatsApp.</p>
        </form>
      </div>
    </section>
  );
}
