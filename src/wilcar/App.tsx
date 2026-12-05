import { useEffect, useState } from 'react';
import type { ServicioId } from './data/negocio';
import { irA, prefiereQuieto } from './lib/navegar';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Servicios } from './components/Servicios';
import { PorQue, Galeria, Ubicacion } from './components/Secciones';
import { Agendar } from './components/Agendar';
import { Footer, BarraMovil, NoEncontrada } from './components/Pie';

const RAIZ = '/wilcar-ibague';

function Inicio() {
  const [servicio, setServicio] = useState<ServicioId | ''>('');

  useEffect(() => {
    // Anclas internas: con Lenis si está activo, nativo si no.
    const alClic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a || a.getAttribute('href') === '#') return;
      e.preventDefault();
      irA(a.getAttribute('href')!);
    };
    document.addEventListener('click', alClic);

    // GSAP + Lenis van en su propio chunk y solo si hay movimiento: la página
    // se pinta completa sin esperarlos.
    let detener: (() => void) | undefined;
    let vivo = true;
    if (!prefiereQuieto()) {
      import('./lib/animaciones')
        .then((m) => {
          if (vivo) detener = m.iniciar();
        })
        .catch(() => document.documentElement.classList.add('w-quieto'));
    }
    return () => {
      vivo = false;
      document.removeEventListener('click', alClic);
      detener?.();
    };
  }, []);

  const agendar = (id: ServicioId) => {
    setServicio(id);
    irA('#agendar');
  };

  return (
    <>
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido">
        <Hero />
        <Servicios onAgendar={agendar} />
        <PorQue />
        <Galeria />
        <Agendar servicio={servicio} onServicio={setServicio} />
        <Ubicacion />
      </main>
      <Footer />
      <BarraMovil />
    </>
  );
}

export function App() {
  const ruta = window.location.pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '').toLowerCase();
  if (ruta === RAIZ) return <Inicio />;

  // Cualquier otra ruta bajo /wilcar-ibague/ (Vercel la reescribe a esta página).
  document.title = 'Página no encontrada · Wilcar Ibagué';
  const robots = document.createElement('meta');
  robots.name = 'robots';
  robots.content = 'noindex';
  document.head.append(robots);
  return <NoEncontrada />;
}
