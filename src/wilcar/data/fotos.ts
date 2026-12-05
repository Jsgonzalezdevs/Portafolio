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

export const fotos: Partial<Record<string, FotoReal>> = {};

/** Lo que el sitio espera, con su proporción. Sirve de lista de pendientes. */
export const FOTOS_ESPERADAS = {
  hero: { archivo: 'hero-cabina', proporcion: '4 / 5', pie: 'Cabina de pintura con un carro adentro' },
  antes: { archivo: 'latoneria-antes', proporcion: '4 / 3', pie: 'Antes' },
  despues: { archivo: 'latoneria-despues', proporcion: '4 / 3', pie: 'Después' },
  escaner: { archivo: 'escaner-diagnostico', proporcion: '3 / 2', pie: 'Escáner conectado al puerto OBD' },
  alineacion: { archivo: 'alineacion-rampa', proporcion: '3 / 2', pie: 'Carro en la rampa de alineación' },
} as const;

export const GALERIA = [
  { archivo: 'trabajo-01', proporcion: '4 / 5', pie: 'Trabajo de pintura' },
  { archivo: 'trabajo-02', proporcion: '4 / 3', pie: 'Latonería' },
  { archivo: 'trabajo-03', proporcion: '1 / 1', pie: 'Detalle del acabado' },
  { archivo: 'trabajo-04', proporcion: '4 / 3', pie: 'Cabina de pintura' },
  { archivo: 'trabajo-05', proporcion: '4 / 5', pie: 'Alineación' },
  { archivo: 'trabajo-06', proporcion: '4 / 3', pie: 'Entrega' },
] as const;
