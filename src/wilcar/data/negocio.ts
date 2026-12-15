/**
 * Wilcar Ibagué: ÚNICA fuente de verdad del sitio.
 *
 * Todo lo que se muestra (textos de contacto, horario, servicios, JSON-LD,
 * metadatos) sale de aquí. Los datos los confirmó el taller.
 *
 * Este archivo lo importa también vite.config.ts (para inyectar SEO y JSON-LD
 * en el HTML), así que no puede importar nada del navegador.
 */

export type ServicioId = 'latoneria' | 'escaner' | 'alineacion';

export interface Servicio {
  id: ServicioId;
  nombre: string;
  /** Texto corto para el JSON-LD y el formulario. */
  resumen: string;
  duracion: string;
}

/** Franja de atención en minutos desde la medianoche (hora de Bogotá). */
export interface Franja {
  abre: number;
  cierra: number;
}

const h = (hora: number, min = 0) => hora * 60 + min;

export const negocio = {
  nombre: 'Wilcar',
  nombreLargo: 'Wilcar Ibagué',
  tipo: 'Taller automotriz',
  lema: 'Servicios y asesoría automotriz',
  descripcionCorta: 'Servicios y asesoría automotriz para todo tipo de carros.',

  direccion: {
    calle: 'Av. Ambalá #30A-48',
    barrio: 'San Simón Parte Baja',
    ciudad: 'Ibagué',
    departamento: 'Tolima',
    pais: 'CO',
    paisNombre: 'Colombia',
    codigoPostal: '730001',
  },
  coordenadas: { lat: 4.4443127892, lng: -75.2199339867 },

  telefono: {
    visible: '+57 317 436 8242',
    tel: 'tel:+573174368242',
    e164: '+573174368242',
  },
  whatsapp: {
    numero: '573174368242',
    url: 'https://wa.me/573174368242',
  },
  correo: 'wilcar_ibague@outlook.com',
  redes: {
    instagram: 'https://www.instagram.com/wilcar_ibague/',
    facebook: 'https://www.facebook.com/WilcarIbagueS/',
  },
  googleMaps: 'https://maps.google.com/?cid=6209040803698132426',

  /**
   * El mismo de la ficha de Google Maps (confirmado por el taller).
   * Índice = día de la semana de JavaScript (0 = domingo). Un día sin franjas está cerrado.
   * No se publican precios: dependen de cada carro.
   */
  horario: {
    dias: [
      [],
      [{ abre: h(8), cierra: h(17) }],
      [{ abre: h(8), cierra: h(17) }],
      [{ abre: h(8), cierra: h(17) }],
      [{ abre: h(8), cierra: h(17) }],
      [{ abre: h(8), cierra: h(17) }],
      [{ abre: h(9), cierra: h(12) }],
    ] as Franja[][],
  },

  servicios: [
    {
      id: 'latoneria',
      nombre: 'Latonería y pintura',
      resumen: 'Latonería con saca-tocos y pintura en cabina presurizada.',
      duracion: '2 días aprox.',
    },
    {
      id: 'escaner',
      nombre: 'Escáner',
      resumen: 'Diagnóstico electrónico con escáner.',
      duracion: '30 min',
    },
    {
      id: 'alineacion',
      nombre: 'Alineación y balanceo',
      resumen: 'Alineación de dirección y balanceo de llantas.',
      duracion: '30 min',
    },
  ] satisfies Servicio[],

  /** Lo que el taller dice de sí mismo. No agregar nada que no hayan afirmado. */
  promesas: [
    {
      titulo: 'Capacitación constante',
      texto: 'Nuestro personal se capacita constantemente.',
    },
    {
      titulo: 'Cuentas claras con el avance',
      texto: 'Somos transparentes con el avance del trabajo: le contamos en qué va su carro.',
    },
    {
      titulo: 'Su carro de vuelta, rápido',
      texto: 'Buscamos que recupere su carro lo más rápido posible.',
    },
  ],

  sitio: {
    url: 'https://juliangonzalez.lat/wilcar',
    titulo: 'Wilcar · Taller automotriz en Ibagué | Latonería, pintura, escáner y alineación',
    descripcion:
      'Taller automotriz en Ibagué, Av. Ambalá (San Simón Parte Baja). Latonería y pintura en cabina presurizada, escáner y alineación y balanceo para todo tipo de carros.',
    ogImagen: 'https://juliangonzalez.lat/wilcar/og-wilcar.jpg',
    indexar: true,
  },

  /** Línea del footer. Para quitarla: `mostrar: false`. */
  credito: {
    mostrar: true,
    texto: 'Diseño y desarrollo',
    /** La misma firma del portafolio. */
    firma: 'By Julian',
    url: 'https://byjulian.dev/',
  },
} as const;

export const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'] as const;

/** JSON-LD de tipo AutoRepair. Solo datos reales del archivo. */
export function jsonLd() {
  const { direccion: d, coordenadas: c } = negocio;
  const diasSchema = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'AutoRepair',
    name: negocio.nombreLargo,
    description: negocio.descripcionCorta,
    url: negocio.sitio.url,
    image: negocio.sitio.ogImagen,
    logo: 'https://juliangonzalez.lat/wilcar/logo-wilcar-negro.png',
    telephone: negocio.telefono.e164,
    email: negocio.correo,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${d.calle}, ${d.barrio}`,
      addressLocality: d.ciudad,
      addressRegion: d.departamento,
      postalCode: d.codigoPostal,
      addressCountry: d.pais,
    },
    geo: { '@type': 'GeoCoordinates', latitude: c.lat, longitude: c.lng },
    hasMap: negocio.googleMaps,
    sameAs: [negocio.redes.instagram, negocio.redes.facebook],
    areaServed: { '@type': 'City', name: 'Ibagué' },
    openingHoursSpecification: negocio.horario.dias.flatMap((franjas, dia) =>
      franjas.map((f) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: `https://schema.org/${diasSchema[dia]}`,
        opens: hhmm(f.abre),
        closes: hhmm(f.cierra),
      })),
    ),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Servicios',
      itemListElement: negocio.servicios.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.nombre, description: s.resumen },
      })),
    },
  };
}
