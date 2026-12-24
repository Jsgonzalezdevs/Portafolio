import { useEffect, useRef, useState } from 'react';
import type { PropsJuego } from '../Cuarto';
import { Flor } from '../Figuras';
import { recorte } from '../recorte';
import { sonar } from '../sonido';
import { figura } from '../viaje/gente';

const META = 11;
const COLORES = ['#f4639c', '#fffaf0', '#e8508f', '#ffc4da', '#d92a4b'];
/** Dónde va cada flor dentro del canasto, para que el ramo se vaya armando. */
const PUESTOS = [[-20, -128], [-4, -138], [12, -128], [-34, -136], [26, -138], [-12, -152], [6, -154], [-28, -154], [22, -156], [-4, -168], [12, -170]];

interface Cayendo { x: number; y: number; vel: number; fase: number; ancho: number }

/** 27: correr con el canasto y atrapar once flores de ocobo. */
export function Ramo({ onGanar }: PropsJuego) {
  const pista = useRef<HTMLDivElement>(null);
  const corredor = useRef<SVGSVGElement>(null);
  const flores = useRef<(SVGSVGElement | null)[]>([]);
  const objetivo = useRef(0.5);
  const [cuantas, setCuantas] = useState(0);
  const llevo = useRef(0);
  const listo = cuantas >= META;

  useEffect(() => {
    const caja = pista.current!;
    const teclas = new Set<string>();
    const nueva = (y: number): Cayendo => ({ x: 0.08 + Math.random() * 0.84, y, vel: 0.2 + Math.random() * 0.13, fase: Math.random() * 6, ancho: 0.02 + Math.random() * 0.04 });
    const vivas = Array.from({ length: 5 }, (_, i) => nueva(-0.12 - i * 0.26));
    let x = 0.5;
    let antes = performance.now();
    let cuadro = 0;

    const correr = (ahora: number) => {
      if (!corredor.current) return;
      const dt = Math.min(0.05, (ahora - antes) / 1000);
      antes = ahora;
      const { width: w, height: h } = caja.getBoundingClientRect();
      if (teclas.has('ArrowLeft')) objetivo.current -= dt * 0.95;
      if (teclas.has('ArrowRight')) objetivo.current += dt * 0.95;
      const margen = Math.min(0.2, 56 / w);
      objetivo.current = Math.max(margen, Math.min(1 - margen, objetivo.current));
      const paso = (objetivo.current - x) * Math.min(1, dt * 13);
      x += paso;
      const alto = Math.min(230, h * 0.36);
      const salto = Math.abs(paso * w) > 0.6 ? Math.abs(Math.sin(ahora / 75)) * 7 : 0;
      corredor.current.style.transform = `translate(${x * w - alto * 0.32}px, ${-salto}px) rotate(${Math.max(-7, Math.min(7, paso * w * 0.8))}deg)`;

      vivas.forEach((f, i) => {
        f.y += f.vel * dt * (1 + llevo.current * 0.05);
        const fx = f.x + Math.sin(ahora / 520 + f.fase) * f.ancho;
        const boca = h * 0.93 - alto * 0.71;
        const enCanasto = Math.abs(fx * w - x * w) < alto * 0.23 && Math.abs(f.y * h - boca) < 30;
        if (enCanasto && llevo.current < META) {
          llevo.current += 1;
          setCuantas(llevo.current);
          sonar.flor(llevo.current);
          Object.assign(f, nueva(-0.1 - Math.random() * 0.3));
        } else if (f.y > 0.95) {
          Object.assign(f, nueva(-0.1 - Math.random() * 0.25));
        }
        const nodo = flores.current[i];
        if (nodo) {
          nodo.style.transform = `translate(${fx * w - 26}px, ${f.y * h - 26}px) rotate(${Math.sin(ahora / 400 + f.fase) * 50}deg)`;
          nodo.style.opacity = llevo.current >= META ? '0' : '1';
        }
      });
      cuadro = requestAnimationFrame(correr);
    };
    cuadro = requestAnimationFrame(correr);

    const baja = (e: KeyboardEvent) => { if (e.key.startsWith('Arrow')) { teclas.add(e.key); e.preventDefault(); } };
    const sube = (e: KeyboardEvent) => teclas.delete(e.key);
    window.addEventListener('keydown', baja);
    window.addEventListener('keyup', sube);
    return () => {
      cancelAnimationFrame(cuadro);
      window.removeEventListener('keydown', baja);
      window.removeEventListener('keyup', sube);
    };
  }, []);

  useEffect(() => {
    if (!listo) return;
    sonar.bombillos();
    const t = window.setTimeout(onGanar, 2200);
    return () => window.clearTimeout(t);
  }, [listo, onGanar]);

  const seguir = (e: React.PointerEvent) => {
    const r = pista.current!.getBoundingClientRect();
    objetivo.current = (e.clientX - r.left) / r.width;
  };

  return (
    <div ref={pista} className="juego ramo" onPointerMove={seguir} onPointerDown={seguir}>
      <div className="ramo-dice">
        <p className="nota" role="status">{listo ? 'Once flores, todas para ti.' : 'Ayúdame a recoger tu ramo. Muéveme con el dedo.'}</p>
        <strong className="cuenta-flores" aria-label={`${cuantas} de ${META} flores`}>{cuantas} de {META}</strong>
      </div>
      {COLORES.map((c, i) => (
        <svg key={i} ref={(el) => { flores.current[i] = el; }} className="flor-cae" viewBox="-30 -30 60 60" aria-hidden="true"><Flor r={27} s={i + 2} c={c} /></svg>
      ))}
      <div className="pasto" />
      <svg ref={corredor} className="corredor" viewBox="-80 -190 122 192" aria-hidden="true">
        <image href={figura('el', true)} x="-72" y="-164" width="110" height="166" />
        <g transform="translate(0 -15)">
          {PUESTOS.slice(0, cuantas).map(([fx, fy], i) => <g key={i}><path d={`M${fx} ${fy}L-14-104`} stroke="#157a48" strokeWidth="3" /><Flor x={fx - 14} y={fy + 6} r={13} s={i + 4} c={COLORES[i % COLORES.length]} /></g>)}
          <path d={recorte([[-52, -126], [12, -126], [2, -98], [-42, -98]], 5, 1)} fill="#d8a56b" />
          <path d="M-50-117H9M-47-108H5" stroke="#a87434" strokeWidth="3" />
        </g>
      </svg>
    </div>
  );
}
