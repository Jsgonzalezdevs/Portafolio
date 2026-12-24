import type { IncomingMessage, ServerResponse } from 'node:http';

export interface Regalo {
  titulo: string;
  texto: string;
  /** Cómo se escribe en el vale. */
  corto?: string;
  firma?: string;
}

export interface Puerta {
  dia: number;
  /** Desde cuándo se puede entrar a jugar. */
  abre: number;
  /** Desde cuándo se puede ver el regalo (nunca antes del domingo 27). */
  destapa: number;
  regalo: Regalo | null;
}

export interface Calendario {
  ahora: number;
  puertas: Puerta[];
}

export const PRIMERA: number;
export const DESTAPE: number;
export function calendario(ahora: number, claves?: Record<number, string | null | undefined>, sobres?: string[]): Calendario;
export default function handler(req: IncomingMessage, res: ServerResponse): void;
