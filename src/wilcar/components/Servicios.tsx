import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, MoveHorizontal } from 'lucide-react';
import { negocio, formatoPesos, type ServicioId } from '../data/negocio';
import { FOTOS_ESPERADAS, fotos } from '../data/fotos';
import { prefiereQuieto } from '../lib/navegar';
import { Rotulo, Titulo } from './Comunes';
import { Foto } from './Foto';

type Agendar = (id: ServicioId) => void;

const servicio = (id: ServicioId) => negocio.servicios.find((s) => s.id === id)!;

function Ficha({ id, extra }: { id: ServicioId; extra?: { k: string; v: string } }) {
  const s = servicio(id);
  return (
    <dl className="ficha" data-revelar>
      <div>
        <dt>Duración</dt>
        <dd>{s.duracion}</dd>
      </div>
      {negocio.mostrarPrecios && (
        <div>
          <dt>Desde*</dt>
          <dd>{formatoPesos(s.precio)}</dd>
        </div>
      )}
      {extra && (
        <div>
          <dt>{extra.k}</dt>
          <dd>{extra.v}</dd>
        </div>
      )}
    </dl>
  );
}

const BotonAgendar = ({ id, onAgendar }: { id: ServicioId; onAgendar: Agendar }) => (
  <button type="button" className="btn btn--linea servicio__agendar" onClick={() => onAgendar(id)} data-iman>
    Agendar {servicio(id).nombre.toLowerCase()} <ArrowUpRight size={18} strokeWidth={1.75} aria-hidden="true" />
  </button>
);

/* ── Latonería y pintura: comparador antes / después ───────────────────── */
/** El comparador solo aparece cuando hay un par real de fotos antes / después. */
const hayAntesYDespues = Boolean(fotos[FOTOS_ESPERADAS.antes.archivo] && fotos[FOTOS_ESPERADAS.despues.archivo]);

function Comparador() {
  const [pos, setPos] = useState(50);
  return (
    <div className="comparador" style={{ '--pos': `${pos}%` } as React.CSSProperties}>
      <div className="comparador__capa comparador__despues">
        <Foto {...FOTOS_ESPERADAS.despues} tono="claro" sizes="(min-width: 1024px) 55vw, 100vw" />
        <span className="comparador__etq comparador__etq--der">Después</span>
      </div>
      <div className="comparador__capa comparador__antes" aria-hidden="true">
        <Foto {...FOTOS_ESPERADAS.antes} tono="oscuro" sizes="(min-width: 1024px) 55vw, 100vw" />
        <span className="comparador__etq">Antes</span>
      </div>
      <div className="comparador__linea" aria-hidden="true">
        <span className="comparador__mango">
          <MoveHorizontal size={18} strokeWidth={1.75} />
        </span>
      </div>
      <input
        className="comparador__rango"
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Comparar antes y después: arrastre para mover la división"
        aria-valuetext={`${pos}% antes`}
      />
    </div>
  );
}

/* ── Escáner: lectura tipo OBD, decorativa ─────────────────────────────── */
const LINEAS = [
  { t: '> Conectando al puerto OBD-II', r: 'OK' },
  { t: '> Protocolo ISO 15765-4 (CAN)', r: 'OK' },
  { t: '> Leyendo módulos: motor, ABS, airbag', r: '3/3' },
];
const CODIGOS = [
  { c: 'P0171', d: 'Mezcla pobre, banco 1' },
  { c: 'P0420', d: 'Eficiencia del catalizador' },
  { c: 'C0035', d: 'Sensor de rueda del. izq.' },
];

function PanelOBD() {
  const ref = useRef<HTMLDivElement>(null);
  const [paso, setPaso] = useState(0);
  const total = LINEAS.length + 1 + CODIGOS.length;

  useEffect(() => {
    if (prefiereQuieto()) {
      setPaso(total);
      return;
    }
    const el = ref.current!;
    let timers: number[] = [];
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const tiempos = [250, 650, 1050, 1450, 3000, 3350, 3700];
        timers = tiempos.slice(0, total).map((t, i) => window.setTimeout(() => setPaso(i + 1), t));
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [total]);

  const progreso = paso > LINEAS.length;
  return (
    <div className="obd" ref={ref}>
      <p className="sr-only">Ilustración de una lectura de escáner con códigos de ejemplo, no reales.</p>
      <div className="obd__pantalla" aria-hidden="true">
        <div className="obd__cabeza">
          <span>WILCAR · DIAGNÓSTICO</span>
          <span className={`obd__led ${paso > 0 ? 'obd__led--on' : ''}`}>OBD-II</span>
        </div>
        <ul className="obd__log">
          {LINEAS.map((l, i) => (
            <li key={l.t} className={paso > i ? 'on' : ''}>
              <span>{l.t}</span>
              <span className="obd__ok">{l.r}</span>
            </li>
          ))}
        </ul>
        <div className={`obd__barra ${progreso ? 'obd__barra--llena' : ''}`}>
          <span className="obd__relleno" />
        </div>
        <p className={`obd__estado ${progreso ? 'on' : ''}`}>
          <span>Escaneo</span>
          <span>{paso >= total ? '100%' : progreso ? 'leyendo…' : '0%'}</span>
        </p>
        <ul className="obd__codigos">
          {CODIGOS.map((c, i) => (
            <li key={c.c} className={paso > LINEAS.length + 1 + i ? 'on' : ''}>
              <span className="obd__cod">{c.c}</span>
              <span>{c.d}</span>
            </li>
          ))}
        </ul>
        <p className="obd__nota">Códigos de ejemplo · solo ilustrativos</p>
      </div>
    </div>
  );
}

/* ── Alineación: el eje se nivela con el scroll ───────────────────────── */
function Rueda({ x, lado }: { x: number; lado: 'izq' | 'der' }) {
  return (
    <g className="alin__rueda" data-rueda={lado} data-origen={`${x} 300`}>
      <rect x={x - 34} y={150} width={68} height={150} rx={14} className="alin__llanta" />
      <rect x={x - 22} y={175} width={44} height={100} rx={6} className="alin__rin" />
      <line x1={x} y1={120} x2={x} y2={330} className="alin__eje-rueda" />
    </g>
  );
}

function DiagramaAlineacion() {
  return (
    <div className="alin" data-alineacion>
      <svg viewBox="0 0 640 380" className="alin__svg" role="img" aria-label="Diagrama: dos ruedas inclinadas que quedan verticales, como después de una alineación">
        <g className="alin__guias">
          {Array.from({ length: 17 }, (_, i) => (
            <line key={i} x1={i * 40} y1={20} x2={i * 40} y2={360} />
          ))}
          <line x1="0" y1="300" x2="640" y2="300" className="alin__piso" />
        </g>
        <line x1="150" y1="110" x2="150" y2="340" className="alin__ref" />
        <line x1="490" y1="110" x2="490" y2="340" className="alin__ref" />
        <line x1="150" y1="225" x2="490" y2="225" className="alin__barra" />
        <Rueda x={150} lado="izq" />
        <Rueda x={490} lado="der" />
        <text x="150" y="96" className="alin__txt" textAnchor="middle">0.0°</text>
        <text x="490" y="96" className="alin__txt" textAnchor="middle">0.0°</text>
      </svg>
      <div className="alin__lectura" aria-hidden="true">
        <span>Caída</span>
        <strong data-caida>0.0°</strong>
        <span className="alin__ok" data-caida-ok>
          En rango
        </span>
      </div>
    </div>
  );
}

export function Servicios({ onAgendar }: { onAgendar: Agendar }) {
  return (
    <section id="servicios" className="servicios" aria-labelledby="servicios-titulo">
      <div className="contenedor servicios__intro">
        <Rotulo n="01">Servicios</Rotulo>
        <div className="servicios__fila">
          <Titulo id="servicios-titulo" lineas={['Lo que hacemos', 'en el taller']} />
          <p className="servicios__lead" data-revelar>
            <span>Servicios y asesoría para todo tipo de carros. Estos son los que más nos piden.</span>
          </p>
        </div>
      </div>

      {/* 1 · Latonería y pintura */}
      <article className="servicio servicio--latoneria tema-claro" aria-labelledby="s-latoneria">
        <div className="contenedor servicio__grid">
          <div className="servicio__texto">
            <p className="servicio__n" aria-hidden="true">S/01</p>
            <Titulo as="h3" id="s-latoneria" lineas={['Latonería', 'y pintura']} />
            <div data-revelar>
              <p>
                Sacamos los golpes con saca-tocos y pintamos en <strong>cabina presurizada</strong>, un ambiente cerrado y controlado para
                que el acabado quede parejo.
              </p>
            </div>
            <Ficha id="latoneria" extra={{ k: 'Equipo', v: 'Cabina · saca-tocos' }} />
            <BotonAgendar id="latoneria" onAgendar={onAgendar} />
          </div>
          <div className="servicio__visual">
            {hayAntesYDespues ? (
              <>
                <Comparador />
                <p className="servicio__pista">Arrastre para comparar</p>
              </>
            ) : (
              <Foto {...FOTOS_ESPERADAS.taller} tono="claro" className="servicio__foto" sizes="(min-width: 1024px) 55vw, 100vw" />
            )}
          </div>
        </div>
      </article>

      {/* 2 · Escáner */}
      <article className="servicio servicio--escaner" aria-labelledby="s-escaner">
        <div className="contenedor servicio__grid servicio__grid--invertido">
          <div className="servicio__texto">
            <p className="servicio__n" aria-hidden="true">S/02</p>
            <Titulo as="h3" id="s-escaner" lineas={['Escáner']} />
            <div data-revelar>
              <p>
                Conectamos el escáner al computador del carro para leer los códigos de falla y saber qué pasa antes de cambiar piezas
                a ciegas. Ideal cuando se prende una luz en el tablero.
              </p>
            </div>
            <Ficha id="escaner" />
            <BotonAgendar id="escaner" onAgendar={onAgendar} />
          </div>
          <div className="servicio__visual">
            <PanelOBD />
          </div>
        </div>
      </article>

      {/* 3 · Alineación y balanceo */}
      <article className="servicio servicio--alineacion tema-claro" aria-labelledby="s-alineacion">
        <div className="contenedor servicio__grid">
          <div className="servicio__texto">
            <p className="servicio__n" aria-hidden="true">S/03</p>
            <Titulo as="h3" id="s-alineacion" lineas={['Alineación', 'y balanceo']} />
            <div data-revelar>
              <p>
                Si el timón tira hacia un lado, vibra en carretera o las llantas se gastan de un solo lado, toca alinear y balancear.
                Media hora y sigue su camino.
              </p>
            </div>
            <Ficha id="alineacion" />
            <BotonAgendar id="alineacion" onAgendar={onAgendar} />
          </div>
          <div className="servicio__visual">
            <DiagramaAlineacion />
          </div>
        </div>
        {negocio.mostrarPrecios && (
          <p className="contenedor servicios__nota">*Precios de referencia. El valor final se confirma al revisar el carro.</p>
        )}
      </article>

    </section>
  );
}
