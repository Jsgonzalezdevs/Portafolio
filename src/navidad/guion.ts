import type { Golpe } from './sonido';

// El guion de la pólvora. De aquí salen a la vez lo que se dibuja y lo que suena,
// con los mismos tiempos: por eso van cuadrados. Todos los estallidos caen sobre
// un pulso de medio segundo (un cuarto en las ráfagas).

export type Tipo = 'bola' | 'sauce' | 'flor' | 'corazon' | '11:11' | 'Te amo' | 'imagen';
export interface Tiro {
  tipo: Tipo;
  /** Segundo exacto en que estalla. */
  estalla: number;
  /** Cuánto sube antes de estallar. Con 0, estalla sin subir. */
  dura: number;
  /** Lugar en la pantalla, de 0 a 1. */
  x0: number;
  x: number;
  y: number;
}

/** Cuánto se queda la imagen en el cielo. */
export const POSE = 5;
export const PULSO = 0.5;
/** Pequeña entrada para que el primer estallido alcance a compensar el retraso del parlante. */
export const ENTRADA = 0.5;
export const VOLCANES = [[3, 10], [16.5, 19], [26, 31]];
const FIGURAS: Tipo[] = ['11:11', 'Te amo', 'imagen'];
export const esFigura = (t: Tipo) => FIGURAS.includes(t);

export function escribirGuion(azar = Math.random) {
  const uno = <T,>(l: T[]) => l[Math.floor(azar() * l.length)];
  const entre = (a: number, b: number) => a + azar() * (b - a);
  const tiros: Tiro[] = [];
  let lado = 1;
  const tirar = (estalla: number, tipo: Tipo, sube = true) => {
    // Alterna izquierda y derecha para que no caigan todos en el mismo sitio.
    lado = -lado;
    const x = esFigura(tipo) ? 0.5 : 0.5 + lado * entre(0.08, 0.36);
    const dura = sube ? entre(0.8, 1) : 0;
    tiros.push({ tipo, estalla, dura, x, x0: esFigura(tipo) ? x : x + entre(-0.08, 0.08), y: esFigura(tipo) ? 0.42 : entre(0.12, 0.44) });
  };
  const rafaga = (desde: number, hasta: number, paso: number, tipos: Tipo[]) => {
    for (let t = desde; t < hasta - 0.001; t += paso) tirar(t, uno(tipos));
  };

  // Las 12 en punto: tres de una.
  tirar(ENTRADA, 'bola', false);
  tirar(ENTRADA + PULSO, 'flor', false);
  tirar(ENTRADA + PULSO * 2, 'bola', false);
  rafaga(2.5, 7, PULSO, ['bola', 'bola', 'flor', 'sauce']);
  tirar(7.5, 'corazon');
  tirar(8, 'corazon');
  rafaga(9, 11, PULSO, ['bola', 'flor']);
  tirar(12, '11:11');
  rafaga(16.5, 19, PULSO, ['bola', 'flor', 'sauce']);
  tirar(20, 'imagen');
  rafaga(26.5, 30.5, PULSO / 2, ['bola', 'flor', 'bola', 'corazon']);
  tirar(31.5, 'Te amo');
  rafaga(36, 38, PULSO, ['sauce', 'bola']);
  tirar(38, 'bola');
  tirar(38, 'flor');
  tirar(38, 'sauce');

  const golpes: Golpe[] = [];
  tiros.forEach(({ tipo, estalla, dura, x }) => {
    const donde = (x - 0.5) * 1.7;
    // El silbido grabado dura un segundo: a este ritmo se acaba justo al estallar.
    if (dura) golpes.push({ t: estalla - dura, toma: 'silbido', lado: donde, volumen: 0.5, ritmo: 1 / dura });
    const fuerte = esFigura(tipo) || estalla === ENTRADA || estalla === 38;
    golpes.push({ t: estalla, toma: fuerte ? 'grande' : uno(['trueno1', 'trueno2', 'trueno3']), lado: donde, volumen: fuerte ? 1 : entre(0.6, 0.85), ritmo: fuerte ? 1 : entre(0.9, 1.15) });
    if (tipo === 'flor' || tipo === 'sauce') golpes.push({ t: estalla, toma: 'chispas', lado: donde, volumen: tipo === 'sauce' ? 0.75 : 0.45 });
    if (esFigura(tipo)) golpes.push({ t: estalla, toma: 'fanfarria', volumen: 0.7 });
    if (tipo === 'imagen') for (let t = 1; t < POSE; t += 1) golpes.push({ t: estalla + t, toma: 'chispas', lado: t % 2 ? -0.5 : 0.5, volumen: 0.45 });
  });
  VOLCANES.forEach(([a, b]) => {
    for (let t = a; t < b - 0.5; t += 1.5) golpes.push({ t, toma: 'volcan', volumen: 0.4 });
  });

  return {
    tiros: tiros.sort((a, b) => a.estalla - a.dura - (b.estalla - b.dura)),
    golpes: golpes.sort((a, b) => a.t - b.t),
  };
}

export type Guion = ReturnType<typeof escribirGuion>;

/** Un solo volador que estalla en un punto de la pantalla: el que ella echa al tocar el cielo. */
export function unVolador(x: number, y: number, tipo: Tipo): Guion {
  const dura = 0.55;
  const estalla = dura + 0.12;
  const lado = (x - 0.5) * 1.7;
  const golpes: Golpe[] = [
    { t: estalla - dura, toma: 'silbido', lado, volumen: 0.5, ritmo: 1 / dura },
    { t: estalla, toma: 'trueno1', lado, volumen: 0.8, ritmo: 0.9 + Math.random() * 0.25 },
  ];
  if (tipo === 'flor' || tipo === 'sauce') golpes.push({ t: estalla, toma: 'chispas', lado, volumen: 0.5 });
  return { tiros: [{ tipo, estalla, dura, x, x0: x + (Math.random() - 0.5) * 0.1, y }], golpes };
}

/** El premio por encontrar todos los secretos: una ráfaga corta que termina en «Te amo». */
export function premio(): Guion {
  const { tiros, golpes } = escribirGuion();
  const nombre = tiros.find((t) => t.tipo === 'Te amo')!.estalla;
  const desde = nombre - 3.5;
  const corta = <T,>(l: T[], t: (x: T) => number) => l.filter((x) => t(x) >= desde && t(x) < nombre + 7);
  return {
    tiros: corta(tiros, (t) => t.estalla - t.dura).map((t) => ({ ...t, estalla: t.estalla - desde })),
    golpes: corta(golpes, (g) => g.t).map((g) => ({ ...g, t: g.t - desde })),
  };
}
