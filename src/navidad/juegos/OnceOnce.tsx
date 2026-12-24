import { useEffect, useRef, useState } from 'react';
import type { PropsJuego } from '../Cuarto';
import { azar, redondel } from '../recorte';
import { sonar } from '../sonido';

/** Cuánto dura cada minuto del reloj en cada ronda, en milisegundos. */
const RITMOS = [430, 310, 220];
const estrella = (r: number) => Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 5;
  const d = i % 2 ? r * 0.46 : r;
  return `${i ? 'L' : 'M'}${(Math.cos(a) * d).toFixed(1)} ${(Math.sin(a) * d).toFixed(1)}`;
}).join('') + 'Z';

/** 26: parar el reloj justo a las 11:11, tres veces, y pedir un deseo. */
export function OnceOnce({ onGanar }: PropsJuego) {
  const [minuto, setMinuto] = useState(2);
  const [ronda, setRonda] = useState(0);
  const [quieto, setQuieto] = useState(false);
  const [pedido, setPedido] = useState(false);
  const [dicho, setDicho] = useState('Para el reloj justo a las 11:11.');
  const fallos = useRef(0);
  const deseo = ronda === RITMOS.length;

  useEffect(() => {
    if (quieto || deseo) return;
    // Si le cuesta, el reloj se va poniendo más lento.
    const ritmo = RITMOS[ronda] * (1 + Math.min(4, Math.floor(fallos.current / 2)) * 0.25);
    const t = window.setInterval(() => setMinuto((m) => (m + 1) % 23), ritmo);
    return () => window.clearInterval(t);
  }, [quieto, deseo, ronda]);

  useEffect(() => {
    if (!quieto) return;
    const t = window.setTimeout(() => {
      if (minuto === 11) {
        fallos.current = 0;
        setRonda((r) => r + 1);
        if (ronda + 1 < RITMOS.length) setMinuto(Math.floor(Math.random() * 6));
      }
      setQuieto(false);
    }, 1250);
    return () => window.clearTimeout(t);
    // El minuto no cambia mientras el reloj está quieto.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quieto]);

  useEffect(() => {
    if (!pedido) return;
    const t = window.setTimeout(onGanar, 1900);
    return () => window.clearTimeout(t);
  }, [pedido, onGanar]);

  const parar = () => {
    if (quieto || deseo) return;
    setQuieto(true);
    if (minuto === 11) {
      sonar.bombillos();
      setDicho(['¡11:11! Ahora va más rápido.', '¡Otra vez! Falta una.', '¡Las tres!'][ronda]);
    } else {
      sonar.toc();
      fallos.current += 1;
      setDicho(minuto < 11 ? `Eran las 11:${String(minuto).padStart(2, '0')}. Te adelantaste.` : `Eran las 11:${minuto}. Se te pasó.`);
    }
  };

  const r = azar(9);
  return (
    <div className={`juego once ${pedido ? 'pedido' : ''}`}>
      <svg className="cielo-once" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {Array.from({ length: 46 }, (_, i) => <path key={i} transform={`translate(${r() * 400} ${r() * 800})`} d={estrella(2 + r() * 4)} fill="#ffe9a8" opacity={0.4 + r() * 0.6} />)}
        <g className="fugaz"><path d="M0 0L-190 84L-14 18Z" fill="#ffe9a8" opacity=".5" /><path d={estrella(24)} fill="#ffd23f" /></g>
      </svg>
      <p className="nota" role="status">{deseo ? (pedido ? 'Ya va en camino.' : 'Cierra los ojos y pide un deseo.') : dicho}</p>
      <div className="marcador" role="img" aria-label={`${ronda} de 3`}>
        {RITMOS.map((_, i) => <svg key={i} viewBox="-26 -26 52 52" className={i < ronda ? 'ganada' : ''}><path d={estrella(23)} /></svg>)}
      </div>
      <button type="button" className={`reloj ${quieto ? (minuto === 11 ? 'exacto' : 'errado') : ''}`} onClick={parar} disabled={deseo} aria-label="Parar el reloj">
        <svg viewBox="-110 -110 220 220" aria-hidden="true">
          <path d={redondel(0, 4, 106, 3, 21)} fill="#0b1140" opacity=".4" />
          <path d={redondel(0, 0, 104, 3, 21)} fill="#f4639c" />
          <path d={redondel(0, 0, 90, 5, 21)} fill="#fffaf0" />
          {Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M0-82V-70" stroke="#1b1f5e" strokeWidth={i % 3 ? 4 : 8} />)}
          <text y="52">{`11:${String(minuto).padStart(2, '0')}`}</text>
          <path transform={`rotate(${330 + minuto / 2})`} d="M-5 9L-4-40L0-47L4-40L5 9Z" fill="#1b1f5e" />
          <path transform={`rotate(${minuto * 6})`} d="M-3.5 12L-2.5-62L0-69L2.5-62L3.5 12Z" fill="#d92a4b" />
          <circle r="7" fill="#ffc629" stroke="#1b1f5e" strokeWidth="3" />
        </svg>
      </button>
      {deseo
        ? <button type="button" className="boton" onClick={() => { sonar.bombillos(); setPedido(true); }} disabled={pedido}>Ya lo pedí</button>
        : <button type="button" className="boton" onClick={parar}>¡Ya!</button>}
    </div>
  );
}
