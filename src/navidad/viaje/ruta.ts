import type { Lugar } from './paisaje';

// La ruta: ella está en Chiquinquirá con su familia. Él sale solo de Ibagué, la recoge
// el 25 y se devuelven parando en pueblitos hasta llegar juntos a Ibagué el 29.

export interface Foto { foto: string; grande: string; nota: string }
export interface Parada {
  dia: number;
  /** Cómo se dibuja. */
  lugar: Lugar;
  pueblo: string;
  /** Dónde queda la puerta de la casa, en pixeles del mundo. */
  x: number;
  /** Lo que él dice al llegar. */
  llegada: string;
  fotos: Foto[];
}

const f = (n: string, nota: string): Foto => ({ foto: `/navidad/ventana-${n}.jpg`, grande: `/navidad/foto-${n}.jpg`, nota });

export const SALIDA = 240;
export const PARADAS: Parada[] = [
  { dia: 25, lugar: 'chiquinquira', pueblo: 'Chiquinquirá', x: 2300, llegada: 'Llegué a Chiquinquirá, mi amor. Sal, que vine por ti.', fotos: [f('25', 'Tú, yo y una casita llena de luces.')] },
  { dia: 26, lugar: 'raquira', pueblo: 'Ráquira', x: 3700, llegada: 'Ráquira, mi amor. Casitas de todos los colores, como te gustan.', fotos: [f('26', 'Quédate un tantico más, así.')] },
  { dia: 27, lugar: 'leyva', pueblo: 'Villa de Leyva', x: 4980, llegada: 'Villa de Leyva. Con cuidado, que la plaza es pura piedra.', fotos: [f('27', 'Ni todas esas luces te ganan.')] },
  { dia: 28, lugar: 'pueblito', pueblo: 'Pueblito Boyacense', x: 6280, llegada: 'El Pueblito Boyacense: siete pueblitos en uno, para mi princesa.', fotos: [f('28', 'Tus ocurrencias también me enamoran.')] },
  { dia: 29, lugar: 'ibague', pueblo: 'Ibagué', x: 8340, llegada: 'Llegamos a Ibagué, mi vida. Por fin de regreso, y contigo.', fotos: [f('29a', 'De todos mis lugares favoritos, siempre tú.'), f('29b', 'Celebrarte siempre va a ser un plan bonito.')] },
];
export const FIN = 8760;
/** El peaje queda antes de cada pueblo. */
export const peajeDe = (p: Parada) => p.x - 380;
/** El carro parquea un poco antes de la puerta, para que se vean bajarse. */
export const parqueoDe = (p: Parada) => p.x - 150;
