import type { Cosa } from './viaje/motor';

// Cosas del camino que responden cuando ella las toca. Encontrarlas todas tiene premio;
// algunas están en pueblos a los que solo se llega más adelante.

export type Id = Cosa | 'pito';
export interface Secreto { n: number; dice: string[] }

export const SECRETOS: Record<Id, Secreto> = {
  cielo: { n: 1, dice: ['Esa la prendiste tú.', 'Otra, otra.', 'Vas a despertar a las vacas.'] },
  luna: { n: 2, dice: ['Aquí mandas tú: hasta el día y la noche.', 'Listo, como tú digas.'] },
  pito: { n: 3, dice: ['Pita pasito, que el Renault es prestado.', 'Mi papá está oyendo eso hasta Ibagué.', 'Ya te oyeron en todo Boyacá.'] },
  pareja: { n: 4, dice: ['Un besito en cada peaje. Son las reglas.', 'Otro, que ese no lo conté.'] },
  vaca: { n: 5, dice: ['Saluda, que te están saludando.', 'Esa ya es amiga tuya.'] },
  campana: { n: 6, dice: ['Esa campana sonó por ti. Pide un deseo.', 'Ya pediste uno, no abuses.'] },
  olla: { n: 7, dice: ['Uy. En Ráquira el que la rompe la paga.', 'Yo digo que ya estaba así.'] },
  ocobo: { n: 8, dice: ['Hasta los ocobos te botan flores.', 'Le quedan poquitas, con cuidado.'] },
};
export const TOTAL = Object.keys(SECRETOS).length;
