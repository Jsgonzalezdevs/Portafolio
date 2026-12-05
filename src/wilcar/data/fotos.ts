/**
 * Fotos reales del taller. Mientras una foto no esté aquí, el sitio muestra un
 * placeholder con su nombre de archivo y su proporción.
 *
 * Para agregar una: exportarla en AVIF y WebP a public/wilcar/fotos/ con el
 * ancho en el nombre (p. ej. `latoneria-antes-800.avif`, `latoneria-antes-800.webp`,
 * `latoneria-antes-1600.avif`…) y registrarla abajo con sus anchos y su alto
 * proporcional al ancho mayor.
 *
 *   'latoneria-antes': { anchos: [800, 1600], alto: 1200, alt: 'Puerta de un Spark con un golpe antes de la latonería' },
 */
export interface FotoReal {
  anchos: number[];
  /** Alto de la versión más ancha, para reservar el espacio (sin saltos de layout). */
  alto: number;
  alt: string;
}

/**
 * Fotos tomadas de la ficha de Wilcar en Google Maps (subidas por el taller / sus
 * clientes). POR CONFIRMAR con Wilcar que se pueden usar; reemplazar por fotos
 * propias en alta cuando las manden.
 */
export const fotos: Partial<Record<string, FotoReal>> = {
  'hero-fachada': { anchos: [640, 1200], alto: 1500, alt: 'Fachada de Wilcar con su aviso, el mural de servicios y la entrada al taller' },
  'taller-elevador': { anchos: [800, 1600], alto: 1200, alt: 'Camioneta levantada en el elevador dentro del taller' },
  'trabajo-01': { anchos: [600, 1200], alto: 1600, alt: 'Recepción y zona de trabajo del taller Wilcar' },
  'trabajo-02': { anchos: [640, 1040], alto: 780, alt: 'Técnico de Wilcar revisando los frenos de una rueda delantera' },
  'trabajo-03': { anchos: [640, 1040], alto: 780, alt: 'Renault Sandero con el capó abierto mientras un técnico trabaja en la suspensión' },
  'trabajo-04': { anchos: [640, 1040], alto: 780, alt: 'Renault Duster con el capó abierto dentro del taller' },
  'trabajo-05': { anchos: [640, 1040], alto: 780, alt: 'Carro sobre el elevador de alineación con el equipo al lado' },
};

/** Lo que el sitio espera, con su proporción. Sirve de lista de pendientes. */
export const FOTOS_ESPERADAS = {
  hero: { archivo: 'hero-fachada', proporcion: '4 / 5', pie: 'Fachada del taller' },
  taller: { archivo: 'taller-elevador', proporcion: '4 / 3', pie: 'Carro en el elevador' },
  antes: { archivo: 'latoneria-antes', proporcion: '4 / 3', pie: 'Antes' },
  despues: { archivo: 'latoneria-despues', proporcion: '4 / 3', pie: 'Después' },
  escaner: { archivo: 'escaner-diagnostico', proporcion: '3 / 2', pie: 'Escáner conectado al puerto OBD' },
  alineacion: { archivo: 'alineacion-rampa', proporcion: '3 / 2', pie: 'Carro en la rampa de alineación' },
} as const;

export const GALERIA = [
  { archivo: 'trabajo-01', proporcion: '3 / 4', pie: 'Recepción del taller' },
  { archivo: 'trabajo-02', proporcion: '4 / 3', pie: 'Revisión de frenos' },
  { archivo: 'trabajo-03', proporcion: '4 / 3', pie: 'Suspensión de un Sandero' },
  { archivo: 'trabajo-04', proporcion: '4 / 3', pie: 'Duster en revisión' },
  { archivo: 'trabajo-05', proporcion: '4 / 3', pie: 'Elevador de alineación' },
] as const;
