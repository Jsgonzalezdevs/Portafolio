import { useRef, useState } from 'react';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import type { PropsCuarto } from '../Cuarto';
import { recorte, redondel } from '../recorte';
import { sonar } from '../sonido';
import { gsap, useEscena } from './animar';

gsap.registerPlugin(MotionPathPlugin);

const HOJAS = [
  ['Viernes', 25], ['Sábado', 26], ['Domingo', 27], ['Lunes', 28], ['Martes', 29], ['Miércoles', 30], ['Jueves', 31],
  ['Viernes', 1], ['Sábado', 2], ['Domingo', 3],
] as const;

const TOBOGAN = 'M356 -70C372 90 74 96 66 238S352 330 336 462S214 560 196 668';

const EnFlotador = () => (
  <>
    <path d={redondel(0, 0, 34, 6, 15, 0.8)} fill="#fffaf0" />
    <path d="M-30-8l14 5M30-8l-14 5M-19 22l8-10M19 22l-8-10" stroke="#f4639c" strokeWidth="10" />
    <path d={redondel(-11, -9, 12, 7, 10)} fill="#1d1420" />
    <path d={recorte([[1, -16], [12, -23], [23, -14], [23, 6], [12, 11], [2, 5]], 8, 1)} fill="#54301f" />
    <circle cx="20" cy="-17" r="4.5" fill="#ff5a9c" />
  </>
);

/** 25: arrancar hojas del almanaque hasta la fecha marcada. */
export function Paseo({ regalo }: PropsCuarto) {
  const raiz = useRef<HTMLDivElement>(null);
  const [fase, setFase] = useState<'espera' | 'arrancando' | 'listo'>('espera');

  const escena = useEscena(raiz);

  const arrancar = () => {
    if (fase !== 'espera') return;
    setFase('arrancando');
    escena(animar);
  };

  const animar = () => {
    const $ = gsap.utils.selector(raiz);
    const hojas = $('.almanaque-hoja').slice(0, -1);
    const tl = gsap.timeline({ onComplete: () => setFase('listo') });
    let t = 0;
    hojas.forEach((hoja, i) => {
      const lado = i % 2 ? 1 : -1;
      tl.call(sonar.papel, undefined, t);
      tl.to(hoja, { duration: 0.16, rotationX: 38, y: -8, ease: 'power1.in' }, t);
      tl.to(hoja, { duration: 1.1, x: lado * (120 + i * 26), y: innerHeight, rotation: lado * (60 + i * 22), rotationX: 0, ease: 'power1.in' }, t + 0.16);
      t += Math.max(0.17, 0.5 - i * 0.055);
    });
    tl.fromTo($('.circulo-rojo path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' }, t + 0.45);
    tl.set($('.flotador'), { opacity: 1 }, t + 0.9);
    tl.to($('.flotador'), { duration: 2.1, ease: 'power1.in', motionPath: { path: TOBOGAN } }, t + 0.9);
    tl.to($('.flotador'), { duration: 2.1, ease: 'sine.inOut', keyframes: { rotation: [0, 18, -16, 14, 0] } }, t + 0.9);
    tl.call(sonar.chapuzon, undefined, t + 2.95);
    tl.set($('.flotador'), { opacity: 0 }, t + 3);
    tl.to($('.agua'), { '--nivel': 1, duration: 0.9, ease: 'back.out(1.6)' }, t + 2.95);
    $('.gota').forEach((gota, i) => {
      const a = -Math.PI * (0.12 + (i / 15) * 0.76);
      const v = 90 + (i % 4) * 46;
      tl.fromTo(gota, { x: 196, y: 650, scale: 1, opacity: 1 }, { duration: 0.42, x: 196 + Math.cos(a) * v, y: 650 + Math.sin(a) * v * 1.5, ease: 'power2.out' }, t + 2.97);
      tl.to(gota, { duration: 0.5, x: 196 + Math.cos(a) * v * 1.5, y: 800, ease: 'power2.in' }, t + 3.39);
    });
  };

  return (
    <div ref={raiz} className={`escena paseo ${fase}`}>
      <svg className="tobogan" viewBox="0 0 400 800" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
        <path d={redondel(70, 92, 44, 4, 17)} fill="#ffd23f" />
        <g stroke="#0b86ad" strokeWidth="13">
          <path d="M70 250V800M334 440V800M352 0V240" />
        </g>
        <path d={TOBOGAN} fill="none" stroke="#b72a17" strokeWidth="86" strokeLinecap="round" />
        <path d={TOBOGAN} fill="none" stroke="#f0452b" strokeWidth="72" />
        <path d={TOBOGAN} fill="none" stroke="#ffd23f" strokeWidth="72" strokeDasharray="15 47" />
        <path d={TOBOGAN} fill="none" stroke="#0b1140" strokeOpacity=".2" strokeWidth="38" />
        <g className="flotador"><EnFlotador /></g>
        {Array.from({ length: 16 }, (_, i) => <path key={i} className="gota" d={redondel(0, 0, 5 + (i % 3) * 3, i, 7)} fill={i % 2 ? '#fff' : '#7fe3f2'} />)}
      </svg>

      <button type="button" className="almanaque" onClick={arrancar} disabled={fase !== 'espera'} aria-label={fase === 'listo' ? 'Almanaque en el domingo 3 de enero' : 'Arrancar las hojas del almanaque'}>
        <span className="almanaque-lomo" />
        {HOJAS.map(([dia, n], i) => (
          <span key={i} className={`almanaque-hoja ${dia === 'Domingo' ? 'festivo' : ''}`} style={{ zIndex: 20 - i }}>
            <small>{n > 20 ? 'Diciembre' : 'Enero'}</small>
            <b>{n}</b>
            <em>{dia}</em>
            {i === HOJAS.length - 1 && (
              <svg className="circulo-rojo" viewBox="0 0 200 200" aria-hidden="true"><path pathLength={1} d="M146 34C92 8 30 38 26 98s54 88 104 70 66-92 20-128S70 30 50 58" /></svg>
            )}
          </span>
        ))}
      </button>

      <div className="agua">
        <svg className="olas" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
          <path d={`M0 60V26${Array.from({ length: 12 }, (_, i) => `Q${i * 100 + 25} ${i % 2 ? 4 : 0} ${i * 100 + 50} 24T${(i + 1) * 100} 26`).join('')}V60Z`} fill="currentColor" />
        </svg>
        {fase === 'listo' && <svg className="flotando" viewBox="-40 -34 80 68" aria-hidden="true"><EnFlotador /></svg>}
        <div className="agua-texto" aria-live="polite">
          {fase === 'listo' ? (
            <div className="revelado"><h2>{regalo.titulo}</h2><p>{regalo.texto}</p></div>
          ) : (
            <button type="button" className="boton" onClick={arrancar} disabled={fase !== 'espera'}>Arrancar las hojas</button>
          )}
        </div>
      </div>
    </div>
  );
}
