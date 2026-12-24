import { useEffect, useState } from 'react';
import type { PropsJuego } from '../Cuarto';
import { sonar } from '../sonido';
import { retrato } from '../viaje/gente';

/** La primera opción es la correcta; en pantalla salen en otro orden. */
const PREGUNTAS = [
  { p: '¿Qué día fue nuestro primer beso?', o: ['3 de septiembre de 2024', '23 de octubre de 2024', '11 de noviembre de 2024'], bien: 'Y me acuerdo de todo.' },
  { p: '¿A qué hora fue?', o: ['A las 5 de la tarde', 'A las 11:11', 'A la medianoche'], bien: 'A las 5 en punto.' },
  { p: '¿Cómo se llama la canción que te dediqué?', o: ['Eres tú', 'Solo tú', 'Siempre tú'], bien: 'Entre tantas personas, eres tú.' },
  { p: '¿Qué número de experimento es Stitch?', o: ['El 626', 'El 1111', 'El 262'], bien: 'Con esa ni dudaste.' },
  { p: '¿Cuál es mi lugar favorito?', o: ['Tú', 'Mi cama', 'El computador'], bien: 'Siempre tú.' },
];
const ORDEN = [[1, 0, 2], [2, 1, 0], [1, 2, 0], [0, 2, 1], [2, 0, 1]];
const MAL = ['Ay, mi vida.', '¿Cómo así?', 'Voy a hacer de cuenta que no vi eso.', 'Piénsalo un potito.'];

/** 28: cinco preguntas de ustedes dos. */
export function Preguntas({ onGanar }: PropsJuego) {
  const [n, setN] = useState(0);
  const [malas, setMalas] = useState<number[]>([]);
  const [bien, setBien] = useState(false);
  const [regano, setRegano] = useState(0);
  const { p, o, bien: dice } = PREGUNTAS[n];

  useEffect(() => {
    if (!bien) return;
    const t = window.setTimeout(() => {
      if (n + 1 === PREGUNTAS.length) return onGanar();
      setN(n + 1);
      setMalas([]);
      setBien(false);
    }, 1500);
    return () => window.clearTimeout(t);
  }, [bien, n, onGanar]);

  const responder = (i: number) => {
    if (bien) return;
    if (i === 0) {
      sonar.bombillos();
      setBien(true);
    } else {
      sonar.toc();
      setMalas([...malas, i]);
      setRegano((r) => r + 1);
    }
  };

  return (
    <div className="juego preguntas">
      <div className="pregunta">
        <img src={retrato('el')} alt="" />
        <div>
          <p className="cuantas-van">Pregunta {n + 1} de {PREGUNTAS.length}</p>
          <h2 key={n}>{p}</h2>
        </div>
        <p className="nota" role="status">{bien ? dice : malas.length ? MAL[(regano - 1) % MAL.length] : ' '}</p>
      </div>
      <div className="opciones">
        {ORDEN[n].map((i) => (
          <button key={`${n}-${i}`} type="button" className={bien && i === 0 ? 'correcta' : malas.includes(i) ? 'mala' : ''} disabled={malas.includes(i)} onClick={() => responder(i)}>{o[i]}</button>
        ))}
      </div>
    </div>
  );
}
