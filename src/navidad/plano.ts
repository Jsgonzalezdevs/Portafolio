// Plano del barrio. Todo está medido sobre un cartón de 800 × 1280.

export const ANCHO = 800;
export const ALTO = 1280;

export interface Ventana {
  x: number;
  y: number;
  w: number;
  h: number;
  foto: string;
  grande: string;
  nota: string;
}

export interface Casa {
  dia: number;
  x: number;
  base: number;
  w: number;
  h: number;
  pared: string;
  zocalo: string;
  techo: 'teja' | 'zinc' | 'terraza';
  puerta: { x: number; y: number; w: number; h: number; bisagra: 'izq' | 'der'; color: string; tablero: string; numero: string };
  ventanas: Ventana[];
  /** Dónde se paran los dos cuando esta es la última casa prendida. */
  parada: [number, number];
}

export const CASAS: Casa[] = [
  {
    dia: 25, x: 52, base: 1185, w: 312, h: 226, pared: '#17b3a6', zocalo: '#0c6f78', techo: 'teja',
    puerta: { x: 82, y: 1005, w: 128, h: 180, bisagra: 'izq', color: '#f0452b', tablero: '#c92f1b', numero: '#fff3d6' },
    ventanas: [{ x: 242, y: 1016, w: 92, h: 92, foto: '/navidad/ventana-25.jpg', grande: '/navidad/foto-25.jpg', nota: 'Tú, yo y una casita llena de luces.' }],
    parada: [388, 1206],
  },
  {
    dia: 26, x: 436, base: 1160, w: 312, h: 226, pared: '#f4639c', zocalo: '#a51f5c', techo: 'terraza',
    puerta: { x: 590, y: 980, w: 128, h: 180, bisagra: 'der', color: '#ffc629', tablero: '#eda600', numero: '#1b1f5e' },
    ventanas: [{ x: 466, y: 991, w: 92, h: 92, foto: '/navidad/ventana-26.jpg', grande: '/navidad/foto-26.jpg', nota: 'Quédate un tantico más, así.' }],
    parada: [400, 1172],
  },
  {
    dia: 27, x: 34, base: 892, w: 312, h: 222, pared: '#ffc629', zocalo: '#e8452c', techo: 'zinc',
    puerta: { x: 64, y: 712, w: 128, h: 180, bisagra: 'izq', color: '#2a5be0', tablero: '#1c44b8', numero: '#fff3d6' },
    ventanas: [{ x: 224, y: 722, w: 92, h: 92, foto: '/navidad/ventana-27.jpg', grande: '/navidad/foto-27.jpg', nota: 'Ni todas esas luces te ganan.' }],
    parada: [386, 912],
  },
  {
    dia: 28, x: 452, base: 866, w: 312, h: 222, pared: '#ff8a2a', zocalo: '#17468f', techo: 'teja',
    puerta: { x: 606, y: 686, w: 128, h: 180, bisagra: 'der', color: '#0e9a63', tablero: '#0a774b', numero: '#fff3d6' },
    ventanas: [{ x: 482, y: 697, w: 92, h: 92, foto: '/navidad/ventana-28.jpg', grande: '/navidad/foto-28.jpg', nota: 'Tus ocurrencias también me enamoran.' }],
    parada: [404, 880],
  },
  {
    dia: 29, x: 196, base: 606, w: 408, h: 232, pared: '#fff1d2', zocalo: '#d92a4b', techo: 'teja',
    puerta: { x: 328, y: 414, w: 144, h: 192, bisagra: 'izq', color: '#d92a4b', tablero: '#b01736', numero: '#ffd45c' },
    ventanas: [
      { x: 220, y: 430, w: 84, h: 88, foto: '/navidad/ventana-29a.jpg', grande: '/navidad/foto-29a.jpg', nota: 'De todos mis lugares favoritos, siempre tú.' },
      { x: 496, y: 430, w: 84, h: 88, foto: '/navidad/ventana-29b.jpg', grande: '/navidad/foto-29b.jpg', nota: 'Celebrarte siempre va a ser un plan bonito.' },
    ],
    parada: [282, 630],
  },
];

export interface Bombillo {
  x: number;
  y: number;
  color: string;
}

const COLORES = ['#ffd23f', '#ff5a4e', '#4ee0c1', '#ff7fb6', '#6fb1ff'];

/** Un cable que cuelga entre dos puntos, con sus bombillos repartidos. */
export function cable(a: [number, number], b: [number, number], caida: number, cuantos: number, desde = 0) {
  const medio: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + caida * 2];
  const en = (t: number, i: 0 | 1) => (1 - t) ** 2 * a[i] + 2 * (1 - t) * t * medio[i] + t ** 2 * b[i];
  return {
    d: `M${a[0]} ${a[1]}Q${medio[0]} ${medio[1]} ${b[0]} ${b[1]}`,
    bombillos: Array.from({ length: cuantos }, (_, i): Bombillo => {
      const t = (i + 0.5) / cuantos;
      return { x: en(t, 0), y: en(t, 1), color: COLORES[(i + desde) % COLORES.length] };
    }),
  };
}

/** Los cables que se prenden con cada casa: su alero y el que sube a la siguiente. */
export const CABLES: Record<number, ReturnType<typeof cable>[]> = {
  25: [cable([52, 968], [208, 970], 16, 5), cable([208, 970], [364, 966], 16, 5, 2), cable([364, 966], [436, 940], 18, 3, 1)],
  26: [cable([436, 940], [592, 942], 16, 5, 3), cable([592, 942], [748, 940], 16, 5), cable([436, 940], [346, 684], 30, 6, 2)],
  27: [cable([34, 676], [190, 678], 16, 5, 1), cable([190, 678], [346, 676], 16, 5, 4), cable([346, 676], [452, 650], 22, 4)],
  28: [cable([452, 652], [608, 654], 16, 5, 2), cable([608, 654], [764, 650], 16, 5), cable([604, 392], [764, 650], 34, 6, 3)],
  29: [cable([196, 384], [400, 386], 18, 7), cable([400, 386], [604, 382], 18, 7, 3)],
};
