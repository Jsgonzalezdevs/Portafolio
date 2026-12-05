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

  return (
    <LanguageProvider>
      {/* reducedMotion="user": con «Reducir movimiento» activado en el sistema,
          framer-motion deja de animar transformaciones (solo opacidad). */}
      <MotionConfig reducedMotion="user">
        <div className="relative min-h-screen bg-transparent text-white selection:bg-white/25 selection:text-white">
          {/* 3D Undulating Waves Background */}
          <WavesBackground />

          {/* Sticky Navbar */}
          <Navbar />

          {/* Main Content Layout */}
          <main className="relative z-10 mx-auto max-w-5xl">
            {/* Orden pensado para un cliente: qué haces, qué has hecho, cómo trabajas, quién eres. */}
            <Hero />
            <Highlights />
            <Services />
            <Projects />
            <Process />
            <AboutMe />
            <Experience />
            <Contact />
          </main>

          {/* Footer / Social links */}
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
  return <Portfolio />;
};

export default App;
