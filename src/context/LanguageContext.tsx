import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'es' | 'en';

interface Translations {
  navbar: {
    about: string;
    contact: string;
    menu: string;
    login: string;
  };
  hero: {
    role: string;
    description: string;
    contactBtn: string;
  };
  about: {
    title: string;
    subtitle: string;
    p1: string;
    p2: string;
    moreBtn: string;
    cvBtn: string;
  };
  experience: {
    title: string;
    subtitle: string;
    role: string;
    date: string;
    points: string[];
  };
  projects: {
    title: string;
    subtitle: string;
    lukappDesc: string;
    autosuiteDesc: string;
    wbsDesc: string;
    monkeymanDesc: string;
    asistenteTitle: string;
    asistenteDesc: string;
    personal: string;
    proximamenteTitle: string;
    proximamenteDesc: string;
  };
  contact: {
    title: string;
    subtitle: string;
    intro: string;
    name: string;
    message: string;
    send: string;
    whatsapp: string;
    note: string;
    subject: string;
  };
  footer: {
    tagline1: string;
    tagline2: string;
    copyright: string;
  };
}

const translations: Record<Language, Translations> = {
  es: {
    navbar: {
      about: 'Sobre Mi',
      contact: 'Contacto',
      menu: 'Abrir menú de navegación',
      login: 'LukApp — Finanzas',
    },
    hero: {
      role: 'Software Developer',
      description: 'Técnico en sistemas apasionado por la tecnología, programación y ciberseguridad. Desarrollador Full Stack.',
      contactBtn: 'Contáctame',
    },
    about: {
      title: 'SOBRE MI',
      subtitle: 'E X P L O R A &nbsp; A H O R A',
      p1: 'Como desarrollador de software apasionado, combino la lógica de la programación con una base sólida en diseño gráfico, lo que me permite crear interfaces intuitivas y visualmente impactantes. Actualmente enfocado en el desarrollo web, mi experiencia se centra en React, PHP y CSS, donde fusiono la funcionalidad con una visión estética orientada al usuario.',
      p2: 'Con el objetivo de crear soluciones elegantes, navego en el mundo del desarrollo de software con curiosidad constante. Mi camino consiste en transformar conceptos en código, construyendo experiencias de usuario fluidas y desafiando los límites de lo que es posible mediante una ejecución técnica precisa y un enfoque creativo.',
      moreBtn: 'Más Sobre Mi',
      cvBtn: 'Descargar CV',
    },
    experience: {
      title: 'EXPERIENCIA',
      subtitle: 'E X P L O R A &nbsp; A H O R A',
      role: 'Desarrollador de Software',
      date: '2026 - PRESENTE',
      points: [
        'Lidero el desarrollo de AutoSuite, plataforma para la gestión automatizada de talleres de mecánica y pintura.',
        'Desarrollo los módulos de inventario, órdenes de servicio y roles de usuario, con interfaces en React pensadas para el flujo real del taller.',
        'Construyo la lógica del servidor en PHP y mantengo una capa visual coherente con CSS y componentes reutilizables.',
        'Trabajo con arquitectura basada en componentes, control de versiones en GitHub y entornos con Docker.',
      ],
    },
    projects: {
      title: 'PROYECTOS',
      subtitle: 'E X P L O R A &nbsp; P R O Y E C T O S',
      lukappDesc: 'Plataforma SaaS de finanzas personales asistida por IA, comandos de voz y analítica en tiempo real.',
      autosuiteDesc: 'Plataforma integral diseñada para la gestión automatizada de talleres automotrices, optimizando el control de inventarios, órdenes de servicio y roles de usuario.',
      wbsDesc: 'Proveedor líder de equipos médicos de alta calidad: bombas de infusión, monitores de pacientes, desfibriladores y sistemas de soporte vital en Colombia.',
      monkeymanDesc: 'Experiencia digital interactiva y portafolio para un estudio creativo, con una interfaz web innovadora estilo sistema operativo de escritorio.',
      asistenteTitle: 'Asistente Mac + Tablet',
      asistenteDesc: 'Asistente de voz y panel para tablet Android conectado a un agente en la Mac: agenda, alarmas, clima, música y chat con IA, y sigue funcionando sin conexión.',
      personal: 'Proyecto personal',
      proximamenteTitle: 'Próximamente',
      proximamenteDesc: 'Nuevos proyectos y soluciones en desarrollo. Próximamente se añadirán más detalles.',
    },
    contact: {
      title: 'CONTACTO',
      subtitle: 'H A B L E M O S',
      intro: '¿Tienes un proyecto o una vacante? Escríbeme y te respondo pronto.',
      name: 'Tu nombre',
      message: 'Tu mensaje',
      send: 'Enviar por correo',
      whatsapp: 'Escribir por WhatsApp',
      note: 'Se abrirá tu app de correo con el mensaje listo para enviar.',
      subject: 'Contacto desde el portafolio',
    },
    footer: {
      tagline1: 'Julian Gonzalez | Desarrollador de Software & Frontend Designer.',
      tagline2: 'Transformando ideas en soluciones tecnológicas escalables.',
      copyright: '© 2026. Diseñado y desarrollado por Julian Gonzalez.',
    },
  },
  en: {
    navbar: {
      about: 'About Me',
      contact: 'Contact',
      menu: 'Open navigation menu',
      login: 'LukApp — Finance',
    },
    hero: {
      role: 'Software Developer',
      description: 'Systems technician passionate about technology, programming, and cybersecurity. Full Stack Developer.',
      contactBtn: 'Contact Me',
    },
    about: {
      title: 'ABOUT ME',
      subtitle: 'E X P L O R E &nbsp; N O W',
      p1: 'As a passionate software developer, I blend programming logic with a solid background in graphic design, allowing me to build intuitive and visually compelling user interfaces. Currently focused on web development, my core expertise centers on React, PHP, and CSS, merging functional architecture with an aesthetic user-centered design approach.',
      p2: 'Driven by the desire to build elegant solutions, I navigate the world of software development with relentless curiosity. My journey is about translating ideas into code, creating seamless user experiences, and pushing the boundaries of what is possible through precise technical execution and creative problem-solving.',
      moreBtn: 'More About Me',
      cvBtn: 'Download CV',
    },
    experience: {
      title: 'EXPERIENCE',
      subtitle: 'E X P L O R E &nbsp; N O W',
      role: 'Software Developer',
      date: '2026 - PRESENT',
      points: [
        'Lead the development of AutoSuite, a platform for the automated management of mechanic and paint workshops.',
        'Build the inventory, service order and user role modules, with React interfaces designed around the real workshop workflow.',
        'Write the server-side logic in PHP and keep a consistent visual layer with CSS and reusable components.',
        'Work with component-based architecture, version control on GitHub and Docker environments.',
      ],
    },
    projects: {
      title: 'PROJECTS',
      subtitle: 'E X P L O R E &nbsp; P R O J E C T S',
      lukappDesc: 'AI-powered personal finance SaaS platform featuring voice command logging and real-time insights.',
      autosuiteDesc: 'Comprehensive platform designed for the automated management of automotive workshops, optimizing inventory control, service orders, and user roles.',
      wbsDesc: 'Leading provider of high-quality medical equipment: infusion pumps, patient monitors, defibrillators, and life support systems in Colombia.',
      monkeymanDesc: 'Interactive digital experience and portfolio for a creative studio, featuring an innovative desktop OS style web interface.',
      asistenteTitle: 'Mac + Tablet Assistant',
      asistenteDesc: 'Voice assistant and dashboard for an Android tablet, backed by an agent running on the Mac: calendar, alarms, weather, music and AI chat, and it keeps working offline.',
      personal: 'Personal project',
      proximamenteTitle: 'Coming Soon',
      proximamenteDesc: 'New projects and solutions in development. More details will be added soon.',
    },
    contact: {
      title: 'CONTACT',
      subtitle: "L E T ' S &nbsp; T A L K",
      intro: 'Have a project or an opening? Send me a message and I will get back to you soon.',
      name: 'Your name',
      message: 'Your message',
      send: 'Send by email',
      whatsapp: 'Message on WhatsApp',
      note: 'Your email app will open with the message ready to send.',
      subject: 'Contact from portfolio',
    },
    footer: {
      tagline1: 'Julian Gonzalez | Software Developer & Frontend Designer.',
      tagline2: 'Transforming ideas into scalable technological solutions.',
      copyright: '© 2026. Designed and developed by Julian Gonzalez.',
    },
  },
};

interface LanguageContextType {
  language: Language;
  t: Translations;
  toggleLanguage: () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = 'portafolio:idioma';

const isLanguage = (value: unknown): value is Language => value === 'es' || value === 'en';

const initialLanguage = (): Language => {
  if (typeof window === 'undefined') return 'es';

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isLanguage(stored)) return stored;
  } catch {
    // Storage unavailable
  }

  return navigator.language?.toLowerCase().startsWith('en') ? 'en' : 'es';
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(initialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prev) => {
      const next = prev === 'es' ? 'en' : 'es';
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Storage unavailable
      }
      return next;
    });
  };

  return (
    <LanguageContext.Provider value={{ language, t: translations[language], toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
