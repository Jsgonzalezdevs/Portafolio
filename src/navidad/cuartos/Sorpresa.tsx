import { useRef, useState } from 'react';
import type { PropsCuarto } from '../Cuarto';
import { azar, caja, recorte, redondel } from '../recorte';
import { sonar } from '../sonido';
import { gsap, useEscena } from './animar';
import { Reclamo, useVale, Vale } from './Vale';

const L = 360;

/** Papeles de regalo, del último al primero que se rompe. */
const PAPELES: { fondo: string; dibujo: React.ReactNode; cinta: string }[] = [
  {
    fondo: '#17b3a6', cinta: '#ffc629',
    dibujo: Array.from({ length: 36 }, (_, i) => <path key={i} d={redondel(30 + (i % 6) * 60 + (Math.floor(i / 6) % 2) * 30, 30 + Math.floor(i / 6) * 60, 15, i, 9)} fill={i % 2 ? '#fffaf0' : '#0c6f78'} />),
  },
  {
    fondo: '#ffc629', cinta: '#f0452b',
    dibujo: Array.from({ length: 11 }, (_, i) => <path key={i} d={recorte([[i * 72 - 380, 0], [i * 72 - 346, 0], [i * 72 + 14, 360], [i * 72 - 20, 360]], i, 2)} fill="#ff8a2a" />),
  },
  {
    fondo: '#2a5be0', cinta: '#fffaf0',
    dibujo: Array.from({ length: 25 }, (_, i) => {
      const x = 36 + (i % 5) * 72;
      const y = 36 + Math.floor(i / 5) * 72;
      return <path key={i} d={`M${x} ${y - 22}L${x + 6} ${y - 6}L${x + 22} ${y}L${x + 6} ${y + 6}L${x} ${y + 22}L${x - 6} ${y + 6}L${x - 22} ${y}L${x - 6} ${y - 6}Z`} fill={i % 2 ? '#ffd23f' : '#ff94b8'} />;
    }),
  },
  {
    fondo: '#fffaf0', cinta: '#0e9a63',
    dibujo: Array.from({ length: 25 }, (_, i) => {
      const x = 36 + (i % 5) * 72;
      const y = 40 + Math.floor(i / 5) * 72;
      return <path key={i} d={`M${x} ${y + 17}L${x - 19} ${y - 3}L${x - 14} ${y - 16}L${x - 4} ${y - 16}L${x} ${y - 8}L${x + 5} ${y - 17}L${x + 15} ${y - 15}L${x + 19} ${y - 2}Z`} fill={i % 2 ? '#d92a4b' : '#f4639c'} />;
    }),
  },
];

const DECIRES = ['Rómpelo sin miedo', 'Ajá, hay otro papel', 'Y otro', 'El último, lo juro'];

/** Un rasgón en zigzag de arriba abajo; cada mitad se queda con un lado. */
function rasgon(semilla: number) {
  const r = azar(semilla);
  const x = Array.from({ length: 13 }, (_, i) => `${(47 + (i % 2 ? 7 : -7) + (r() - 0.5) * 10).toFixed(1)}% ${((i / 12) * 100).toFixed(1)}%`);
  return { izq: `polygon(0 0,${x.join(',')},0 100%)`, der: `polygon(100% 0,${x.join(',')},100% 100%)` };
}

function Papel({ i }: { i: number }) {
  const { fondo, dibujo, cinta } = PAPELES[i];
  return (
    <svg viewBox={`0 0 ${L} ${L}`} aria-hidden="true">
      <path d={caja(2, 2, L - 4, L - 4, i + 3, 2)} fill={fondo} />
      {dibujo}
      <path d={caja(L / 2 - 21, 0, 42, L, i + 5, 1.6)} fill={cinta} />
      <path d={caja(0, L / 2 - 21, L, 42, i + 6, 1.6)} fill={cinta} />
      <path d={recorte([[180, 180], [112, 118], [92, 160], [100, 198]], i + 7, 2)} fill={cinta} stroke="#0b1140" strokeOpacity=".18" strokeWidth="3" />
      <path d={recorte([[180, 180], [250, 116], [270, 158], [258, 200]], i + 8, 2)} fill={cinta} stroke="#0b1140" strokeOpacity=".18" strokeWidth="3" />
      <path d={redondel(180, 176, 21, i + 9, 9)} fill={cinta} stroke="#0b1140" strokeOpacity=".18" strokeWidth="3" />
    </svg>
  );
}

/** 26: cuatro papeles de regalo, uno sobre otro. Adentro, el vale. */
export function Sorpresa({ regalo, dia }: PropsCuarto) {
  const { entregado, recibir } = useVale(dia);
  const raiz = useRef<HTMLDivElement>(null);
  const [rotos, setRotos] = useState(0);
  const ocupado = useRef(false);
  const fin = rotos === PAPELES.length;

  const escena = useEscena(raiz);

  const romper = () => escena(animar);
  const animar = () => {
    if (ocupado.current) return;
    const $ = gsap.utils.selector(raiz);
    if (fin) {
      sonar.bombillos();
      gsap.fromTo($('.caja-final'), { rotation: -4 }, { rotation: 0, duration: 0.7, ease: 'elastic.out(1.4,0.2)' });
      return;
    }
    ocupado.current = true;
    sonar.papel();
    const capa = $(`.envoltura[data-i="${PAPELES.length - 1 - rotos}"]`)[0];
    const [izq, der] = Array.from(capa.children);
    gsap.timeline({ onComplete: () => { ocupado.current = false; setRotos((n) => n + 1); if (rotos + 1 === PAPELES.length) sonar.bombillos(); } })
      .to(izq, { x: -14, rotation: -3, duration: 0.12 })
      .to(der, { x: 14, rotation: 3, duration: 0.12 }, '<')
      .to(izq, { x: -innerWidth * 0.75, y: 260, rotation: -55, duration: 0.62, ease: 'power2.in' }, 0.14)
      .to(der, { x: innerWidth * 0.75, y: 200, rotation: 60, duration: 0.62, ease: 'power2.in' }, 0.14);
  };

  return (
    <div ref={raiz} className={`escena sorpresa ${fin ? 'listo' : ''}`}>
      <button type="button" className="paquete" onClick={romper} aria-label={fin ? 'El vale' : 'Romper el papel de regalo'}>
        <svg className="caja-final" viewBox={`0 0 ${L} ${L}`} aria-hidden="true">
          <path d={caja(4, 4, L - 8, L - 8, 61, 2)} fill="#d8a56b" />
          <path d={caja(22, 22, L - 44, L - 44, 62, 2)} fill="#b98245" />
          <g transform="translate(180 180) rotate(-6)"><Vale dia={dia} que={regalo.corto} entregado={entregado} /></g>
        </svg>
        {PAPELES.map((_, i) => {
          if (i >= PAPELES.length - rotos) return null;
          const corte = rasgon(i + 21);
          return (
            <span key={i} className="envoltura" data-i={i}>
              <span style={{ clipPath: corte.izq }}><Papel i={i} /></span>
              <span style={{ clipPath: corte.der }}><Papel i={i} /></span>
            </span>
          );
        })}
      </button>
      <div className="lado" aria-live="polite">
        {fin ? (
          <Reclamo regalo={regalo} entregado={entregado} recibir={recibir} />
        ) : (
          <>
            <p className="nota">{DECIRES[rotos]}</p>
            <button type="button" className="boton" onClick={romper}>Romper el papel</button>
          </>
        )}
      </div>
    </div>
  );
}
