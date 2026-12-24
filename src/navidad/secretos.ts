import type { CSSProperties } from 'react';
import { ALTO, ANCHO } from './plano';

// Cosas del barrio que responden cuando ella las toca. Encontrarlas todas tiene premio.

export type Id = 'cielo' | 'luna' | 'nevado' | 'ocobo' | 'ropa' | 'pareja' | 'pasacalle' | 'codigo';
export interface Secreto {
  id: Id;
  /** Lo que se recuerda en el celular. */
  n: number;
  /** Para lectores de pantalla. */
  nombre: string;
  dice: string[];
}

export const SECRETOS: Record<Id, Secreto> = {
  cielo: { id: 'cielo', n: 1, nombre: 'Echar pólvora en el cielo', dice: ['Esa la prendiste tú.', 'Otra, otra.', 'Vas a despertar a los vecinos.'] },
  luna: { id: 'luna', n: 2, nombre: 'Tocar la luna o el sol', dice: ['Aquí mandas tú: hasta el día y la noche.', 'Listo, como tú digas.'] },
  nevado: { id: 'nevado', n: 3, nombre: 'Tocar el nevado', dice: ['Le tumbaste la nieve al nevado.', 'Ya, déjalo quieto.'] },
  ocobo: { id: 'ocobo', n: 4, nombre: 'Sacudir el ocobo', dice: ['Hasta los ocobos te botan flores.', 'Le quedan poquitas, con cuidado.'] },
  ropa: { id: 'ropa', n: 5, nombre: 'Tocar la ropa colgada', dice: ['Siempre se pierde una sola media.', 'Esa todavía está mojada.'] },
  pareja: { id: 'pareja', n: 6, nombre: 'Tocar a los dos', dice: ['Esos somos nosotros, subiendo el barrio.', 'Mira cómo brinco cuando te veo.'] },
  pasacalle: { id: 'pasacalle', n: 7, nombre: 'Tocar el pasacalle', dice: ['Lo colgué yo. Casi me caigo.', 'Duro, que aguanta.'] },
  codigo: { id: 'codigo', n: 8, nombre: 'Tocar el código de barras', dice: ['11:11. Pide un deseo, corre.', 'Ya pediste uno, no abuses.'] },
};
export const TOTAL = Object.keys(SECRETOS).length;

/** Dónde se toca cada cosa sobre el cartón, en el mismo plano de las casas. */
export const TOQUES: { id: Id; clave: string; x: number; y: number; w: number; h: number }[] = [
  { id: 'cielo', clave: 'cielo', x: 0, y: 0, w: 800, h: 430 },
  { id: 'pasacalle', clave: 'pasacalle', x: 66, y: 70, w: 668, h: 146 },
  { id: 'luna', clave: 'luna', x: 624, y: 218, w: 120, h: 108 },
  { id: 'nevado', clave: 'nevado', x: 64, y: 288, w: 138, h: 112 },
  { id: 'ocobo', clave: 'ocobo-1', x: 74, y: 462, w: 118, h: 164 },
  { id: 'ocobo', clave: 'ocobo-2', x: 608, y: 432, w: 134, h: 180 },
  { id: 'ropa', clave: 'ropa', x: 446, y: 872, w: 192, h: 58 },
];

export const enPlano = (r: { x: number; y: number; w: number; h: number }): CSSProperties => ({
  left: `${(r.x / ANCHO) * 100}%`, top: `${(r.y / ALTO) * 100}%`, width: `${(r.w / ANCHO) * 100}%`, height: `${(r.h / ALTO) * 100}%`,
});
