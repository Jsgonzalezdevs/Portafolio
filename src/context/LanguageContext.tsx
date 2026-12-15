import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'es' | 'en';

/** Una entrada de la línea de tiempo (trabajo o formación). */
export interface TimelineEntry {
  org: string;
  role: string;
  date?: string;
  points: string[];
}

interface Translations {
  navbar: {
    about: string;
    services: string;
    contact: string;
    menu: string;
    projects: string;
    experience: string;
  };
  hero: {
    role: string;
    description: string;
    contactBtn: string;
    /** Insignia de disponibilidad sobre el titular. */
    available: string;
    location: string;
    /** Titular: «Creo [palabra que rota] para negocios…». */
    headlineStart: string;
    rotating: string[];
    headlineEnd: string;
    projectsBtn: string;
    scroll: string;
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
    entries: TimelineEntry[];
    educationTitle: string;
    education: TimelineEntry[];
    stackTitle: string;
  };
  projects: {
    title: string;
    subtitle: string;
    lukappDesc: string;
    autosuiteDesc: string;
    wilcarDesc: string;
    wbsDesc: string;
    monkeymanDesc: string;
    licoresDesc: string;
    asistenteTitle: string;
    asistenteDesc: string;
    personal: string;
    proximamenteTitle: string;
    proximamenteDesc: string;
    view: string;
    privateNote: string;
    /** Texto alternativo de las capturas: «Captura de AutoSuite». */
    screenshot: string;
  };
  highlights: { value: string; label: string }[];
  services: {
    title: string;
    subtitle: string;
    cta: string;
    /** Inicio del mensaje que se pre-llena en Contacto al pulsar «Cotizar». */
    quote: string;
    items: { title: string; desc: string }[];
  };
  process: {
    title: string;
    subtitle: string;
    steps: { title: string; desc: string }[];
  };
  whatsapp: {
    label: string;
    text: string;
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
    /** Va antes de la firma «By Julian», que enlaza a la página. */
    credit: string;
  };
}

const translations: Record<Language, Translations> = {
  es: {
    navbar: {
      about: 'Sobre Mi',
      services: 'Servicios',
      contact: 'Contacto',
      menu: 'Abrir menú de navegación',
      projects: 'Proyectos',
      experience: 'Experiencia',
    },
    hero: {
      role: 'Software Developer',
      description: 'Desarrollador Full Stack freelance. Creo sitios web y aplicaciones a la medida para negocios y emprendedores.',
      contactBtn: 'Contáctame',
      available: 'Disponible para nuevos proyectos',
      location: 'Ibagué, Colombia',
      headlineStart: 'Creo',
      rotating: ['páginas web', 'apps móviles', 'sistemas a la medida', 'sitios WordPress'],
      headlineEnd: 'para negocios y emprendedores.',
      projectsBtn: 'Ver proyectos',
      scroll: 'Desliza',
    },
    about: {
      title: 'SOBRE MI',
      subtitle: 'E X P L O R A &nbsp; A H O R A',
      p1: 'Soy desarrollador Full Stack y Técnico en Sistemas del SENA. Programo desde 2025 y en ese tiempo he llevado productos reales de principio a fin: diseño de la interfaz, base de datos, despliegue y app móvil.',
      p2: 'Trabajo como freelance con negocios y emprendedores que necesitan una web o una aplicación a la medida. Me gusta construir herramientas sencillas e intuitivas, que se entiendan desde el primer uso, y seguir acompañando cada proyecto después de lanzarlo.',
      moreBtn: 'Más Sobre Mi',
      cvBtn: 'Descargar CV',
    },
    experience: {
      title: 'EXPERIENCIA',
      subtitle: 'E X P L O R A &nbsp; A H O R A',
      entries: [
        {
          org: 'AutoSuite',
          role: 'Fundador y desarrollador',
          date: 'ENE 2026 – PRESENTE',
          points: [
            'Creé y desarrollo yo solo AutoSuite, una plataforma para gestionar talleres de mecánica y pintura: inventario, órdenes de servicio y roles de usuario.',
            'Tiene versión web y app móvil, pensadas para que el taller la use sin capacitación: sencilla, intuitiva y completa.',
            'Hecha con React y Supabase (PostgreSQL), desplegada en Vercel.',
            'En producción con su primer cliente: Wilcar, en Ibagué.',
          ],
        },
        {
          org: 'Fábrica de Licores del Tolima',
          role: 'Rediseño y administración web',
          date: 'SEP 2026 – PRESENTE',
          points: [
            'Rediseñé el sitio institucional (WordPress) de la fábrica de Aguardiente Tapa Roja y me encargo de su administración y mantenimiento.',
          ],
        },
        {
          org: 'LukApp',
          role: 'Cofundador y desarrollador',
          date: 'AGO 2026 – PRESENTE',
          points: [
            'App de finanzas personales hecha en Colombia para Colombia, con IA y asesor financiero integrado. Nació para administrar mi propio pago de prácticas del SENA.',
            'Cofundada con mi socio Josué Solano. 4.º puesto entre 52 empresas en el programa Pijaotech de Ibagué.',
            'Empezó como PWA y el 30 de noviembre de 2026 la lanzamos en Google Play para Android. La versión para App Store está en camino.',
          ],
        },
        {
          org: 'Freelance',
          role: 'Desarrollador web',
          date: '2026',
          points: [
            'World Business Services (jun – jul 2026): sitio completo en React, con base de datos y panel de superadministrador.',
            'Monkey Man Project (desde jun 2026): sitio hecho desde cero con React, Supabase y Vercel, fiel al diseño del cliente, con tienda y cuestionario interactivo.',
          ],
        },
      ],
      educationTitle: 'FORMACIÓN',
      education: [
        {
          org: 'SENA',
          role: 'Técnico en Sistemas',
          date: 'ENE 2023 – NOV 2024',
          points: ['Cursado a la par del bachillerato.'],
        },
        {
          org: 'Platzi',
          role: '11 cursos aprobados',
          points: [
            'Fundamentos de Ingeniería de Software · HTML (ene 2026) · CSS (may 2026).',
            'Introducción a la Inteligencia Artificial (jul 2026) · Gemini en Google Workspace (ago 2026).',
            'Creación de Páginas Web con ChatGPT · Configuración de Entorno de Desarrollo en Windows (sept 2024).',
          ],
        },
        {
          org: 'Inglés',
          role: 'Nivel B1, verificado por Platzi',
          points: [],
        },
      ],
      stackTitle: 'TECNOLOGÍAS',
    },
    projects: {
      title: 'PROYECTOS',
      subtitle: 'E X P L O R A &nbsp; P R O Y E C T O S',
      lukappDesc: 'Finanzas personales con IA y asesor financiero, hecha en Colombia. En Google Play. 4.º de 52 en Pijaotech.',
      wilcarDesc: 'Sitio web para un taller automotriz de Ibagué: titular pintado con máscara, escáner animado, alineación con el scroll y citas por WhatsApp.',
      autosuiteDesc: 'Plataforma web y app móvil para gestionar talleres automotrices: inventario, órdenes de servicio y roles de usuario. En producción.',
      wbsDesc: 'Proveedor líder de equipos médicos de alta calidad: bombas de infusión, monitores de pacientes, desfibriladores y sistemas de soporte vital en Colombia.',
      monkeymanDesc: 'Sitio para un estudio creativo, hecho desde cero según el diseño del cliente: interfaz estilo escritorio, tienda y cuestionario interactivo.',
      licoresDesc: 'Sitio institucional de la fábrica del Aguardiente Tapa Roja: rediseño, catálogo de licores y administración continua.',
      asistenteTitle: 'Asistente Mac + Tablet',
      asistenteDesc: 'Asistente de voz y panel para tablet Android conectado a un agente en la Mac: agenda, alarmas, clima, música y chat con IA, y sigue funcionando sin conexión.',
      personal: 'Proyecto personal',
      proximamenteTitle: 'Próximamente',
      proximamenteDesc: 'Nuevos proyectos y soluciones en desarrollo. Próximamente se añadirán más detalles.',
      view: 'Ver proyecto',
      privateNote: 'Sin enlace público',
      screenshot: 'Captura de',
    },
    highlights: [
      { value: '4.º', label: 'de 52 empresas en Pijaotech' },
      { value: '5', label: 'proyectos en producción' },
      { value: 'Google Play', label: 'app propia publicada' },
    ],
    services: {
      title: 'SERVICIOS',
      subtitle: 'L O &nbsp; Q U E &nbsp; H A G O',
      cta: 'Cotizar',
      quote: 'Hola Julian, quiero cotizar: ',
      items: [
        { title: 'Páginas web para negocios', desc: 'Sitios rápidos y modernos, fáciles de administrar, que se ven bien en el celular y ayudan a que te encuentren en Google.' },
        { title: 'Aplicaciones web a la medida', desc: 'Sistemas para organizar tu negocio: inventarios, órdenes, usuarios y reportes. Como AutoSuite para talleres.' },
        { title: 'Apps móviles', desc: 'Apps para Android conectadas a tu sistema y publicadas en la tienda. Como LukApp, disponible en Google Play.' },
        { title: 'Rediseño y administración WordPress', desc: 'Renuevo tu sitio actual y me encargo de mantenerlo al día. Como con la Fábrica de Licores del Tolima.' },
      ],
    },
    process: {
      title: 'CÓMO TRABAJO',
      subtitle: 'P A S O &nbsp; A &nbsp; P A S O',
      steps: [
        { title: 'Conversamos', desc: 'Me cuentas tu idea o lo que necesita tu negocio, sin compromiso.' },
        { title: 'Propuesta', desc: 'Te envío qué voy a construir, en cuánto tiempo y cuánto cuesta.' },
        { title: 'Desarrollo', desc: 'Te muestro avances durante el proceso para ajustar a tiempo.' },
        { title: 'Entrega y soporte', desc: 'Publico el proyecto y te sigo acompañando después del lanzamiento.' },
      ],
    },
    whatsapp: {
      label: 'Escribir por WhatsApp',
      text: 'Hola Julian, vi tu portafolio y quiero cotizar un proyecto.',
    },
    contact: {
      title: 'CONTACTO',
      subtitle: 'H A B L E M O S',
      intro: '¿Tienes una idea o un negocio que necesita una web o una app? Escríbeme y la hacemos realidad.',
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
      copyright: '© 2026',
      credit: 'Diseñado y desarrollado',
    },
  },
  en: {
    navbar: {
      about: 'About Me',
      services: 'Services',
      contact: 'Contact',
      menu: 'Open navigation menu',
      projects: 'Projects',
      experience: 'Experience',
    },
    hero: {
      role: 'Software Developer',
      description: 'Freelance Full Stack developer. I build custom websites and apps for businesses and entrepreneurs.',
      contactBtn: 'Contact Me',
      available: 'Available for new projects',
      location: 'Ibagué, Colombia',
      headlineStart: 'I build',
      rotating: ['websites', 'mobile apps', 'custom systems', 'WordPress sites'],
      headlineEnd: 'for businesses and entrepreneurs.',
      projectsBtn: 'See projects',
      scroll: 'Scroll',
    },
    about: {
      title: 'ABOUT ME',
      subtitle: 'E X P L O R E &nbsp; N O W',
      p1: 'I am a Full Stack developer and a Systems Technician trained at SENA. I have been programming since 2025, and in that time I have taken real products from start to finish: interface design, database, deployment and mobile app.',
      p2: 'I work as a freelancer with businesses and entrepreneurs who need a custom website or app. I like building simple, intuitive tools that make sense from the first use, and I keep supporting each project after launch.',
      moreBtn: 'More About Me',
      cvBtn: 'Download CV',
    },
    experience: {
      title: 'EXPERIENCE',
      subtitle: 'E X P L O R E &nbsp; N O W',
      entries: [
        {
          org: 'AutoSuite',
          role: 'Founder & developer',
          date: 'JAN 2026 – PRESENT',
          points: [
            'Created and single-handedly develop AutoSuite, a platform for running mechanic and paint workshops: inventory, service orders and user roles.',
            'Web version and mobile app, designed so a workshop can use it without training: simple, intuitive and complete.',
            'Built with React and Supabase (PostgreSQL), deployed on Vercel.',
            'In production with its first client: Wilcar, in Ibagué.',
          ],
        },
        {
          org: 'Fábrica de Licores del Tolima',
          role: 'Website redesign & administration',
          date: 'SEP 2026 – PRESENT',
          points: [
            'Redesigned the institutional website (WordPress) of the Tapa Roja aguardiente factory and handle its administration and maintenance.',
          ],
        },
        {
          org: 'LukApp',
          role: 'Co-founder & developer',
          date: 'AUG 2026 – PRESENT',
          points: [
            'Personal finance app made in Colombia for Colombians, with AI and a built-in financial advisor. It started as a way to manage my own SENA internship pay.',
            'Co-founded with my partner Josué Solano. Ranked 4th out of 52 companies in Ibagué\'s Pijaotech program.',
            'Started as a PWA and launched on Google Play for Android on November 30, 2026. The App Store version is on its way.',
          ],
        },
        {
          org: 'Freelance',
          role: 'Web developer',
          date: '2026',
          points: [
            'World Business Services (Jun – Jul 2026): full website in React, with a database and a super-admin panel.',
            'Monkey Man Project (since Jun 2026): website built from scratch with React, Supabase and Vercel, true to the client\'s design, with a store and an interactive questionnaire.',
          ],
        },
      ],
      educationTitle: 'EDUCATION',
      education: [
        {
          org: 'SENA',
          role: 'Systems Technician',
          date: 'JAN 2023 – NOV 2024',
          points: ['Completed alongside high school.'],
        },
        {
          org: 'Platzi',
          role: '11 courses completed',
          points: [
            'Software Engineering Fundamentals · HTML (Jan 2026) · CSS (May 2026).',
            'Introduction to Artificial Intelligence (Jul 2026) · Gemini in Google Workspace (Aug 2026).',
            'Building Websites with ChatGPT · Development Environment Setup on Windows (Sep 2024).',
          ],
        },
        {
          org: 'English',
          role: 'B1 level, verified by Platzi',
          points: [],
        },
      ],
      stackTitle: 'TECH STACK',
    },
    projects: {
      title: 'PROJECTS',
      subtitle: 'E X P L O R E &nbsp; P R O J E C T S',
      lukappDesc: 'Personal finance with AI and a financial advisor, made in Colombia. On Google Play. 4th of 52 at Pijaotech.',
      wilcarDesc: 'Website for an automotive workshop in Ibagué: masked paint-sweep headline, animated scanner readout, scroll-driven wheel alignment and WhatsApp booking.',
      autosuiteDesc: 'Web platform and mobile app for running automotive workshops: inventory, service orders and user roles. In production.',
      wbsDesc: 'Leading provider of high-quality medical equipment: infusion pumps, patient monitors, defibrillators, and life support systems in Colombia.',
      monkeymanDesc: 'Website for a creative studio, built from scratch to the client\'s design: desktop-style interface, store and interactive questionnaire.',
      licoresDesc: 'Institutional website for the maker of Tapa Roja aguardiente: redesign, liquor catalog and ongoing administration.',
      asistenteTitle: 'Mac + Tablet Assistant',
      asistenteDesc: 'Voice assistant and dashboard for an Android tablet, backed by an agent running on the Mac: calendar, alarms, weather, music and AI chat, and it keeps working offline.',
      personal: 'Personal project',
      proximamenteTitle: 'Coming Soon',
      proximamenteDesc: 'New projects and solutions in development. More details will be added soon.',
      view: 'View project',
      privateNote: 'No public link',
      screenshot: 'Screenshot of',
    },
    highlights: [
      { value: '4th', label: 'of 52 companies at Pijaotech' },
      { value: '5', label: 'projects in production' },
      { value: 'Google Play', label: 'own app published' },
    ],
    services: {
      title: 'SERVICES',
      subtitle: 'W H A T &nbsp; I &nbsp; D O',
      cta: 'Get a quote',
      quote: 'Hi Julian, I would like a quote for: ',
      items: [
        { title: 'Websites for businesses', desc: 'Fast, modern sites that are easy to manage, look great on phones and help people find you on Google.' },
        { title: 'Custom web applications', desc: 'Systems to run your business: inventory, orders, users and reports. Like AutoSuite for workshops.' },
        { title: 'Mobile apps', desc: 'Android apps connected to your system and published on the store. Like LukApp, available on Google Play.' },
        { title: 'WordPress redesign & management', desc: 'I refresh your current site and keep it up to date. Like the Fábrica de Licores del Tolima.' },
      ],
    },
    process: {
      title: 'HOW I WORK',
      subtitle: 'S T E P &nbsp; B Y &nbsp; S T E P',
      steps: [
        { title: 'We talk', desc: 'You tell me your idea or what your business needs, no strings attached.' },
        { title: 'Proposal', desc: 'I send you what I will build, how long it takes and what it costs.' },
        { title: 'Development', desc: 'I show you progress along the way so we can adjust in time.' },
        { title: 'Launch & support', desc: 'I publish the project and keep supporting you after launch.' },
      ],
    },
    whatsapp: {
      label: 'Message on WhatsApp',
      text: 'Hi Julian, I saw your portfolio and would like a quote for a project.',
    },
    contact: {
      title: 'CONTACT',
      subtitle: "L E T ' S &nbsp; T A L K",
      intro: 'Have an idea or a business that needs a website or an app? Send me a message and let\'s build it.',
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
      copyright: '© 2026',
      credit: 'Designed and developed',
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
