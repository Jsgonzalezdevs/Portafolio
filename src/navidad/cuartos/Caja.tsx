import { useRef, useState } from 'react';
import type { PropsCuarto } from '../Cuarto';
import { caja, recorte, redondel } from '../recorte';
import { sonar } from '../sonido';
import { gsap, useEscena } from './animar';
import { Reclamo, useVale, Vale } from './Vale';

const MODOS = {
  cintas: { boton: 'Jalar la cinta', dice: ['Jala la primera cinta', 'Vas bien, otra', 'La última'], cuerpo: '#17b3a6', frente: '#0c8d86', tapa: '#4ee0c1' },
  agitar: { boton: 'Agitar la caja', dice: ['Agítala, a ver si suena', '¿Oíste? Yo no dije nada', 'Más duro', 'Ya se está abriendo'], cuerpo: '#ffc629', frente: '#eda600', tapa: '#f4639c' },
};
const PAPELITOS = ['#ffd23f', '#ff5a4e', '#4ee0c1', '#ff7fb6', '#fffaf0'];

/** 27 y 28: una caja que se abre jalando cintas o agitándola. Adentro, el vale. */
export function Caja({ regalo, dia }: PropsCuarto) {
  const modo = dia === 27 ? 'cintas' : 'agitar';
  const { boton, dice, cuerpo, frente, tapa } = MODOS[modo];
  const raiz = useRef<HTMLDivElement>(null);
  const ocupada = useRef(false);
  const [paso, setPaso] = useState(0);
  const { entregado, recibir } = useVale(dia);
  const abierta = paso === dice.length;

  const escena = useEscena(raiz);

  const seguir = () => escena(animar);
  const animar = () => {
    if (ocupada.current || abierta) return;
    ocupada.current = true;
    const $ = gsap.utils.selector(raiz);
    const ultimo = paso + 1 === dice.length;
    const avanzar = () => { ocupada.current = false; setPaso((n) => n + 1); };
    const tl = gsap.timeline({ onComplete: avanzar });
    if (modo === 'cintas') {
      sonar.papel();
      const lado = paso % 2 ? -1 : 1;
      tl.to($(`.cinta-${paso}`), { x: lado * 14, duration: 0.12 })
        .to($(`.cinta-${paso}`), { x: lado * innerWidth * 1.7, y: 160, rotation: lado * 120, duration: 0.6, ease: 'power2.in' });
    } else {
      [0, 0.16, 0.32].forEach((t) => tl.call(sonar.toc, undefined, t));
      tl.to($('.toda-la-caja'), { keyframes: { rotation: [0, -8, 9, -9, 7, -4, 0], y: [0, -14, 0, -18, 0, -8, 0] }, duration: 0.62, transformOrigin: '50% 100%' }, 0)
        .to($('.tapa-caja'), { keyframes: { y: [0, -10 - paso * 9, 0], rotation: [0, 3 + paso * 2, 0] }, duration: 0.4 }, 0.1);
    }
    if (!ultimo) return;
    tl.call(sonar.bombillos)
      .to($('.tapa-caja'), { y: -innerHeight * 1.3, x: 220, rotation: 110, duration: 0.8, ease: 'power2.in' })
      .to($('.vale-sube'), { y: 0, scale: 1, duration: 0.8, ease: 'back.out(1.7)' }, '<0.25');
    // Los papelitos van aparte para que el mensaje no espere a que caigan.
    $('.papelito').forEach((p, i) => {
      const a = -Math.PI * (0.08 + (i / 27) * 0.84);
      gsap.timeline({ delay: tl.duration() - 0.75 })
        .set(p, { opacity: 1 })
        .to(p, { x: Math.cos(a) * (110 + (i % 5) * 34), y: Math.sin(a) * (150 + (i % 4) * 46), rotation: i * 70, duration: 0.6, ease: 'power3.out' })
        .to(p, { y: innerHeight, rotation: '+=320', duration: 1.6 + (i % 5) * 0.2, ease: 'sine.in' });
    });
  };

  return (
    <div ref={raiz} className={`escena sorpresa ${abierta ? 'listo' : ''}`}>
      <button type="button" className="paquete" onClick={seguir} disabled={abierta} aria-label={boton}>
        <svg viewBox="0 0 360 360" aria-hidden="true">
          <g className="toda-la-caja">
            <path d={recorte([[48, 176], [70, 140], [290, 140], [312, 176]], dia, 1.6)} fill="#0b1140" />
            <g transform="translate(180 92) rotate(-4)"><g className="vale-sube" style={{ transform: abierta ? undefined : 'translateY(158px) scale(0.76)' }}><Vale dia={dia} que={regalo.corto} entregado={entregado} /></g></g>
            {Array.from({ length: 28 }, (_, i) => <g key={i} transform="translate(180 170)"><path className="papelito" d={caja(-6, -4, 12, 8, i, 1)} fill={PAPELITOS[i % 5]} /></g>)}
            <path d={caja(40, 172, 280, 170, dia + 1, 2)} fill={cuerpo} />
            <path d={caja(40, 300, 280, 42, dia + 2, 2)} fill={frente} />
            {modo === 'cintas' && <path className="cinta-0" d={caja(38, 236, 284, 36, dia + 3, 1.5)} fill="#fffaf0" />}
            {modo === 'cintas' && <path className="cinta-1" d={caja(160, 172, 40, 170, dia + 4, 1.5)} fill="#ffc629" />}
            <g className="tapa-caja">
              <path d={caja(26, 130, 308, 54, dia + 5, 2)} fill={tapa} />
              {modo === 'agitar' && [70, 130, 190, 250, 300].map((x, i) => <path key={x} d={redondel(x - 8, 157 + (i % 2 ? 6 : -6), 9, i, 9)} fill="#fffaf0" />)}
            </g>
            {modo === 'cintas' && (
              <g className="cinta-2" fill="#ffc629">
                <path d={recorte([[180, 134], [108, 66], [82, 106], [104, 136]], 7, 2)} />
                <path d={recorte([[180, 134], [252, 64], [280, 104], [258, 138]], 8, 2)} fill="#eda600" />
                <path d={redondel(180, 130, 20, 9, 9)} />
              </g>
            )}
          </g>
        </svg>
      </button>
      <div className="lado" aria-live="polite">
        {abierta ? <Reclamo regalo={regalo} entregado={entregado} recibir={recibir} /> : (
          <>
            <p className="nota">{dice[paso]}</p>
            <button type="button" className="boton" onClick={seguir}>{boton}</button>
          </>
        )}
      </div>
    </div>
  );
}
