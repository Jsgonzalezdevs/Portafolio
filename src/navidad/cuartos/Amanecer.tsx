import { useEffect, useRef, useState } from 'react';
import type { PropsCuarto } from '../Cuarto';
import { azar, redondel } from '../recorte';
import { sonar } from '../sonido';
import { gsap, useEscena } from './animar';
import { Reclamo, useVale, Vale } from './Vale';

/** 29: amanece, llueven flores y sale el último vale. */
export function Amanecer({ regalo, dia }: PropsCuarto) {
  const raiz = useRef<HTMLDivElement>(null);
  const cancion = useRef<HTMLAudioElement>(null);
  const [amanecio, setAmanecio] = useState(false);
  const [suena, setSuena] = useState(false);
  const [sinCancion, setSinCancion] = useState(false);
  const { entregado, recibir } = useVale(dia);
  const escena = useEscena(raiz);

  useEffect(() => {
    sonar.bombillos();
    escena(() => {
      const $ = gsap.utils.selector(raiz);
      const r = azar(5);
      gsap.to($('.aro'), { scale: (i: number) => (i ? 1 : 3), duration: 2, delay: 0.25, ease: 'power2.inOut', stagger: 0.16 });
      $('.petalo').forEach((petalo) => {
        const a = r() * Math.PI * 2;
        const lejos = 0.25 + r() * 0.6;
        gsap.timeline({ delay: 0.7 + r() * 0.5 })
          .set(petalo, { opacity: 1 })
          .to(petalo, { x: Math.cos(a) * innerWidth * lejos, y: Math.sin(a) * innerHeight * lejos * 0.7 - 120, rotation: r() * 720, duration: 1.1, ease: 'power3.out' })
          .to(petalo, { y: `+=${innerHeight}`, x: `+=${(r() - 0.5) * 220}`, rotation: '+=420', duration: 5 + r() * 3, ease: 'sine.in' });
      });
      gsap.delayedCall(1.4, () => setAmanecio(true));
    });
    // Solo al entrar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tocar = () => {
    const a = cancion.current!;
    setSinCancion(false);
    if (a.paused) void a.play().catch(() => { setSuena(false); setSinCancion(true); });
    else a.pause();
  };

  return (
    <div ref={raiz} className={`escena cuerda ${amanecio ? 'listo' : ''}`}>
      <svg className="aros" viewBox="-300 -300 600 600" aria-hidden="true">
        {[['#1d2986', 262], ['#24329a', 212]].map(([c, r], i) => <path key={i} d={redondel(0, 0, r as number, i + 12, 19)} fill={c as string} />)}
        {[['#f4639c', 300], ['#ff8a2a', 296], ['#ffc629', 236], ['#ffe9a8', 182]].map(([c, r], i) => <path key={i} className="aro" d={redondel(0, 0, r as number, i + 2, 19)} fill={c as string} />)}
      </svg>
      {amanecio && (
        <div className="amanecer" aria-live="polite">
          <svg className="vale-solo" viewBox="-165 -100 330 200" aria-hidden="true"><g transform="rotate(-3)"><Vale dia={dia} que={regalo.corto} entregado={entregado} /></g></svg>
          <Reclamo regalo={regalo} entregado={entregado} recibir={recibir}>
            <button type="button" className="boton claro" onClick={tocar}>{suena ? 'Pausar nuestra canción' : sinCancion ? 'No cargó, prueba otra vez' : 'Poner nuestra canción'}</button>
          </Reclamo>
        </div>
      )}
      <audio ref={cancion} src="/ellayyo/eres-tu.mp4" preload="none" onPlay={() => setSuena(true)} onPause={() => setSuena(false)} />
      <div className="lluvia" aria-hidden="true">{Array.from({ length: 44 }, (_, i) => <i key={i} className="petalo" style={{ background: ['#f4639c', '#ffc4da', '#fffaf0', '#d92a4b'][i % 4] }} />)}</div>
    </div>
  );
}
