import React, { lazy, Suspense, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { LanguageProvider } from './context/LanguageContext';
import { registrarVisita } from './lib/visita';
import { WavesBackground } from './components/WavesBackground';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AboutMe } from './components/AboutMe';
import { Experience } from './components/Experience';
import { Projects } from './components/Projects';
import { Contact } from './components/Contact';
import { Highlights } from './components/Highlights';
import { Services } from './components/Services';
import { Process } from './components/Process';
import { WhatsappButton } from './components/WhatsappButton';
import { Footer } from './components/Footer';
import { Marquee, ServicesMarquee } from './components/Marquee';
import { badges } from './components/Experience';
import { iniciarDesplazamiento } from './lib/desplazamiento';

// Páginas personales: cada una en su propio bundle, para que quien visita el
// portafolio no descargue su código ni sus estilos.
const Birthday = lazy(() => import('./components/Birthday').then(module => ({ default: module.Birthday })));
const EllaYYo = lazy(() => import('./components/EllaYYo').then(module => ({ default: module.EllaYYo })));

const Portfolio: React.FC = () => {
  // Una sola vez por carga. El portafolio es una página con secciones ancladas,
  // no rutas, así que no hay navegación que volver a contar.
  useEffect(() => {
    registrarVisita();
  }, []);

  // Desplazamiento suave (Lenis), solo sin «reducir movimiento».
  useEffect(() => {
    let limpiar: (() => void) | undefined;
    let cancelado = false;
    iniciarDesplazamiento().then((fn) => {
      if (cancelado) fn();
      else limpiar = fn;
    });
    return () => {
      cancelado = true;
      limpiar?.();
    };
  }, []);

  return (
    <LanguageProvider>
      {/* reducedMotion="user": con «Reducir movimiento» activado en el sistema,
          framer-motion deja de animar transformaciones (solo opacidad). */}
      <MotionConfig reducedMotion="user">
        <div className="relative min-h-screen bg-transparent text-white">
          {/* 3D Undulating Waves Background */}
          <WavesBackground />

          <Navbar />

          <main className="relative z-10">
            {/* Orden pensado para un cliente: quién eres, qué has hecho, qué haces,
                cómo trabajas, y luego la historia completa. */}
            <Hero />
            <Marquee items={badges} label="Tecnologías" />
            <Highlights />
            <Projects />
            <ServicesMarquee />
            <Services />
            <Process />
            <AboutMe />
            <Experience />
            <Contact />
          </main>

          <Footer />

          <WhatsappButton />
        </div>
      </MotionConfig>
    </LanguageProvider>
  );
};

const App: React.FC = () => {
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  if (['/cumpleanos-mi-princesa', '/cumpleaños-mi-princesa'].includes(decodeURI(path))) return <Suspense fallback={<div style={{ minHeight: '100vh', background: '#fcf8f4' }} />}><Birthday /></Suspense>;
  if (path === '/ellayyo') return <Suspense fallback={<div style={{ minHeight: '100vh' }} />}><EllaYYo /></Suspense>;
  // Vercel distingue mayúsculas: /Navidad (el celular la escribe así) no encuentra
  // la página de /navidad y cae aquí.
  if (path === '/navidad' && window.location.pathname !== '/navidad') {
    window.location.replace('/navidad');
    return null;
  }
  return <Portfolio />;
};

export default App;
