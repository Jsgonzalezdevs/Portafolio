import { useEffect, useRef, useState } from 'react';
import type { PropsJuego } from '../Cuarto';
import { Flor } from '../Figuras';
import { sonar } from '../sonido';

const CARTAS = [
  { id: 1, nombre: 'Stitch con flores', dice: 'Flores para mi princesa.' },
  { id: 2, nombre: 'Stitch con guitarra', dice: 'Esa serenata es para ti.' },
  { id: 3, nombre: 'Stitch feliz en la playa', dice: 'Así me pongo cuando te veo.' },
  { id: 4, nombre: 'Tú, pensativa en el carro', dice: 'Qué ojitos.' },
  { id: 5, nombre: 'Tú, mandando un beso', dice: 'Ese piquito me lo debes.' },
  { id: 6, nombre: 'Nosotros dos abrazados', dice: 'Cerquita, como me gusta.' },
  { id: 7, nombre: 'Tú, sorprendida con flores', dice: 'Tu carita de sorpresa. Mi favorita.' },
  { id: 8, nombre: 'Nosotros dos con filtro de perritos', dice: 'Dos loquitos y un filtro.' },
];
const CASI = ['Casi.', 'Por ahí no es.', 'Acuérdate dónde estaba.', 'Uy, cerquita.'];

function barajar() {
  const mazo = CARTAS.flatMap((c) => [c, c]);
  for (let i = mazo.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mazo[i], mazo[j]] = [mazo[j], mazo[i]];
  }
  return mazo;
}

/** 25: encontrar las ocho parejas. */
export function Parejas({ onGanar }: PropsJuego) {
  const [mazo] = useState(barajar);
  const [mostrando, setMostrando] = useState(true);
  const [volteadas, setVolteadas] = useState<number[]>([]);
  const [halladas, setHalladas] = useState<number[]>([]);
  const [dicho, setDicho] = useState('Míralas bien, que ya se voltean.');
  const fallos = useRef(0);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setMostrando(false);
      setDicho('Encuentra las ocho parejas.');
      sonar.hoja();
    }, 2600);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (volteadas.length < 2) return;
    const [a, b] = volteadas.map((i) => mazo[i]);
    const iguales = a.id === b.id;
    const t = window.setTimeout(() => {
      if (iguales) {
        sonar.bombillos();
        setHalladas((h) => [...h, a.id]);
        setDicho(a.dice);
      } else {
        setDicho(CASI[fallos.current++ % CASI.length]);
      }
      setVolteadas([]);
    }, iguales ? 420 : 950);
    return () => window.clearTimeout(t);
  }, [volteadas, mazo]);

  useEffect(() => {
    if (halladas.length < CARTAS.length) return;
    const t = window.setTimeout(onGanar, 1500);
    return () => window.clearTimeout(t);
  }, [halladas, onGanar]);

  const voltear = (i: number) => {
    if (mostrando || volteadas.length === 2 || volteadas.includes(i) || halladas.includes(mazo[i].id)) return;
    sonar.carta();
    setVolteadas([...volteadas, i]);
  };

  return (
    <div className="juego parejas">
      <p className="nota" role="status">{dicho}</p>
      <div className="mazo">
        {mazo.map((c, i) => {
          const hallada = halladas.includes(c.id);
          const arriba = mostrando || hallada || volteadas.includes(i);
          return (
            <button key={i} type="button" className={`carta ${arriba ? 'arriba' : ''} ${hallada ? 'hallada' : ''}`} onClick={() => voltear(i)} aria-label={arriba ? c.nombre : `Carta ${i + 1}, boca abajo`}>
              <span className="carta-giro">
                <svg className="carta-dorso" viewBox="0 0 100 100" aria-hidden="true">
                  <rect width="100" height="100" fill="#d92a4b" />
                  <rect x="7" y="7" width="86" height="86" fill="none" stroke="#fffaf0" strokeWidth="3" strokeDasharray="8 6" />
                  <Flor x={50} y={52} r={27} s={i} c={i % 2 ? '#ffc4da' : '#fffaf0'} />
                </svg>
                <img src={`/navidad/pareja-${c.id}.jpg`} alt="" draggable={false} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
