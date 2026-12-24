import { useRef, useState } from 'react';
import type { PropsJuego } from '../Cuarto';
import { gsap, useEscena } from '../cuartos/animar';
import { redondel } from '../recorte';
import { sonar } from '../sonido';

const FOTOS = [
  { foto: '/navidad/cuerda-1.jpg', alt: 'Nosotros dos abrazados en un parque', texto: 'Un paseíto contigo y ya soy feliz.' },
  { foto: '/navidad/cuerda-2.jpg', alt: 'Nosotros dos sonriendo', texto: 'Una sonrisa tuya y se me alegra todo.' },
  { foto: '/navidad/cuerda-3.jpg', alt: 'Tú, recostada en mí', texto: 'Mi compañerita de tantos días bonitos.' },
  { foto: '/navidad/cuerda-4.jpg', alt: 'Nosotros dos abrazándose frente a la ciudad', texto: 'Y que nunca nos falten estos abrazos.' },
  { foto: '/navidad/cuerda-5.jpg', alt: 'Nosotros dos dándose un beso bajo un túnel de luces', texto: 'Y este beso lo guardo para siempre.' },
];

/** 29: fotos colgadas en una cuerda, como la ropa del barrio. Se jala hasta la última. */
export function Cuerda({ onGanar }: PropsJuego) {
  const raiz = useRef<HTMLDivElement>(null);
  const [cual, setCual] = useState(0);
  const jalando = useRef(false);
  const escena = useEscena(raiz);
  const ultima = cual === FOTOS.length - 1;

  const jalar = () => escena(animar);
  const animar = () => {
    if (jalando.current) return;
    jalando.current = true;
    sonar.hoja();
    const $ = gsap.utils.selector(raiz);
    if (ultima) {
      gsap.to($('.tendedero'), { y: -innerHeight, duration: 0.8, ease: 'back.in(1.2)', onComplete: onGanar });
      return;
    }
    const colgadas = $('.colgada');
    gsap.timeline({ onComplete: () => { jalando.current = false; } })
      .to($('.riel'), { xPercent: -100 * (cual + 1), duration: 0.75, ease: 'power2.inOut' })
      .fromTo(colgadas, { rotation: 0 }, { rotation: 13, duration: 0.4, ease: 'power2.out' }, 0)
      .to(colgadas, { rotation: 0, duration: 1.7, ease: 'elastic.out(1.3,0.28)' }, 0.42)
      .call(() => setCual((n) => n + 1), undefined, 0.45);
  };

  return (
    <div ref={raiz} className="escena cuerda">
      <svg className="aros" viewBox="-300 -300 600 600" aria-hidden="true">
        {[['#1d2986', 262], ['#24329a', 212]].map(([c, r], i) => <path key={i} d={redondel(0, 0, r as number, i + 12, 19)} fill={c as string} />)}
      </svg>
      <div className="tendedero">
        <svg className="soga" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q200 46 400 4" fill="none" stroke="#fff1d2" strokeWidth="3" vectorEffect="non-scaling-stroke" /></svg>
        <div className="riel">
          {FOTOS.map((f, i) => (
            <figure key={f.foto} aria-hidden={i !== cual}>
              <div className="colgada">
                <i className="gancho" /><i className="gancho" />
                <img src={f.foto} alt={f.alt} draggable={false} />
                <figcaption>{f.texto}</figcaption>
              </div>
            </figure>
          ))}
        </div>
      </div>
      <div className="pie-cuerda"><button type="button" className="boton" onClick={jalar}>{ultima ? 'Jalar una última vez' : 'Jalar la cuerda'}</button></div>
    </div>
  );
}
