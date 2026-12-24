// El sonido del Renault: una grabación de verdad de un motor Cléon de carburador, de la
// misma familia del que trae el Renault 9. Son dos tomas de «lovretta» en Freesound
// (sonidos 141240 y 141245, Creative Commons 0), cortadas y empatadas en un solo archivo:
// encendido, ralentí, acelerada con sus cambios, crucero, soltar el pedal y apagada.

/** Dónde queda cada pedazo dentro de renault.mp3, en segundos: [desde, cuánto dura]. */
export const PEDAZOS = {
  prende: [0.2, 3.8],
  ralenti: [4.42, 4.2604],
  acelera: [9.1004, 16.8454],
  crucero: [26.3658, 4.3095],
  suelta: [31.0953, 3.5],
  apaga: [34.8953, 1.1],
} as const;
type Pedazo = keyof typeof PEDAZOS;

/** Cuánto tarda en coger después de girar la llave. */
export const COGE = 0.92;
/** En la acelerada: dónde empieza segunda y dónde tercera, para retomar en plena marcha. */
const MARCHAS = [0, 3.3, 8.85];
/** Hasta dónde llega primera; la reversa no pasa de ahí. */
const FIN_PRIMERA = 2.55;
/** Al soltar, en este punto ya llegó a ralentí. */
const YA_CALMADO = 3.05;

/** Revoluciones medidas en la grabación: [segundo, rpm]. */
const SUBE = [[0, 900], [1.5, 1160], [1.95, 1680], [2.55, 2700], [3.5, 2310], [4.95, 2780], [6.15, 3190], [7.05, 3550], [7.9, 3900], [8.8, 2820], [9.6, 3140], [11.4, 3550], [13.2, 4070], [15.4, 4300], [16.8, 2600]];
const BAJA = [[0, 5800], [0.4, 4750], [0.7, 3830], [1, 3240], [1.3, 2610], [1.6, 1950], [1.9, 1550], [2.2, 1140], [2.5, 870], [2.8, 757]];
const DE_CRUCERO = 2480;

export function rpmAl(segundo: number) {
  const i = SUBE.findIndex(([t]) => t > segundo);
  if (i <= 0) return SUBE[i < 0 ? SUBE.length - 1 : 0][1];
  const [[a, x], [b, y]] = [SUBE[i - 1], SUBE[i]];
  return x + ((y - x) * (segundo - a)) / (b - a);
}
/** En qué momento de la bajada va el motor a esas revoluciones, para empatar sin salto. */
export function dondeBaja(rpm: number) {
  const i = BAJA.findIndex(([, r]) => r <= rpm);
  if (i <= 0) return i < 0 ? YA_CALMADO : 0;
  const [[a, x], [b, y]] = [BAJA[i - 1], BAJA[i]];
  return a + ((b - a) * (x - rpm)) / (x - y);
}

const MUESTREO = 24000;
/** La puerta de lata: el pestillo, el golpe y lo que queda vibrando. */
export function portazo() {
  const b = new Float32Array(Math.round(0.42 * MUESTREO));
  let s = 53;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const golpe = (en: number, tonos: [hz: number, vol: number, dura: number][]) => tonos.forEach(([hz, vol, dura]) => {
    for (let i = 0, k = Math.round(en * MUESTREO); i < dura * 5 * MUESTREO && k + i < b.length; i++) b[k + i] += Math.sin((i * Math.PI * 2 * hz) / MUESTREO) * vol * Math.min(1, i / 14) * Math.exp(-i / (dura * MUESTREO));
  });
  golpe(0, [[2100, 0.5, 0.002], [1250, 0.45, 0.004]]);
  golpe(0.022, [[96, 0.9, 0.032], [178, 0.8, 0.022], [365, 0.7, 0.016], [690, 0.45, 0.011], [1480, 0.26, 0.006]]);
  golpe(0.075, [[1900, 0.12, 0.003], [640, 0.1, 0.012]]);
  let bajo = 0;
  for (let i = Math.round(0.022 * MUESTREO), k = 0; i < b.length; i++, k++) {
    bajo += (r() - bajo) * 0.2;
    b[i] += bajo * 1.2 * Math.min(1, k / 20) * Math.exp(-k / (0.011 * MUESTREO));
  }
  return b.map((v) => Math.tanh(v * 0.55));
}

export interface Mando {
  /** ¿Está pisando el acelerador (o la reversa)? */
  gas: boolean;
  reversa: boolean;
  /** Qué tan rápido va de verdad, de 0 a 1 o más. */
  rapidez: number;
  /** Mientras truena la pólvora el motor se oye pasito. */
  bajito: boolean;
}
type Estado = 'apagado' | 'prende' | 'ralenti' | 'acelera' | 'crucero' | 'suelta';

/** Va pasando de un pedazo de la grabación a otro según el pedal, siempre fundiendo. */
export class Maquina {
  private ctx: BaseAudioContext;
  private destino: AudioNode;
  private cinta: AudioBuffer;
  private tope: GainNode;
  private lata: AudioBuffer | null = null;
  private suena: { fuente: AudioBufferSourceNode; volumen: GainNode } | null = null;
  /** Cuándo empezó el pedazo de ahora, contando desde su comienzo. */
  private desde = 0;
  /** En qué segundo de la acelerada iba, para retomar la marcha. */
  private iba = 0;
  estado: Estado = 'apagado';

  constructor(ctx: BaseAudioContext, destino: AudioNode, cinta: AudioBuffer) {
    this.ctx = ctx;
    this.destino = destino;
    this.cinta = cinta;
    this.tope = ctx.createGain();
    this.tope.gain.value = 0.85;
    this.tope.connect(destino);
  }

  get prendida() {
    return this.estado !== 'apagado';
  }

  /** Empieza un pedazo en `en` segundos y va callando el que venía sonando. */
  private poner(que: Pedazo, t: number, en = 0, cruce = 0.12) {
    this.callar(t, cruce);
    const [inicio, dura] = PEDAZOS[que];
    const fuente = this.ctx.createBufferSource();
    const volumen = this.ctx.createGain();
    fuente.buffer = this.cinta;
    volumen.gain.value = 0;
    volumen.gain.setTargetAtTime(1, t, cruce / 3);
    fuente.connect(volumen).connect(this.tope);
    if (que === 'ralenti' || que === 'crucero') {
      fuente.loop = true;
      fuente.loopStart = inicio;
      fuente.loopEnd = inicio + dura;
      fuente.start(t, inicio + en);
    } else fuente.start(t, inicio + en, dura - en);
    fuente.onended = () => volumen.disconnect();
    this.suena = { fuente, volumen };
    this.desde = t - en;
  }
  private callar(t: number, cruce: number) {
    if (!this.suena) return;
    const { fuente, volumen } = this.suena;
    volumen.gain.cancelScheduledValues(t);
    volumen.gain.setTargetAtTime(0, t, cruce / 3);
    fuente.stop(t + cruce * 2.5);
    this.suena = null;
  }

  puerta(t: number, ritmo = 1) {
    if (!this.lata) {
      const datos = portazo();
      this.lata = this.ctx.createBuffer(1, datos.length, MUESTREO);
      this.lata.copyToChannel(datos, 0);
    }
    const s = this.ctx.createBufferSource();
    const g = this.ctx.createGain();
    s.buffer = this.lata;
    s.playbackRate.value = ritmo;
    g.gain.value = 0.5;
    s.connect(g).connect(this.destino);
    s.onended = () => g.disconnect();
    s.start(t);
  }

  /** Gira la llave. `yaAndando` es para cuando el sonido se activa con el carro prendido. */
  prender(t: number, yaAndando = false) {
    if (this.prendida) return;
    this.estado = yaAndando ? 'ralenti' : 'prende';
    this.poner(this.estado as Pedazo, t, 0, yaAndando ? 0.3 : 0.01);
  }

  apagar(t: number) {
    if (!this.prendida) return;
    this.estado = 'apagado';
    this.poner('apaga', t, 0, 0.08);
  }

  paso(t: number, { gas, reversa, rapidez, bajito }: Mando) {
    if (!this.prendida) return;
    const va = t - this.desde;
    const pisa = gas && rapidez > 0.02;
    this.tope.gain.setTargetAtTime(bajito ? 0.28 : 0.85, t, 0.15);

    if (this.estado === 'prende') {
      if (pisa && va > COGE) this.acelerar(t, 0, 0.3);
      else if (va > PEDAZOS.prende[1] - 0.6) this.quedarse(t, 0.45);
    } else if (this.estado === 'ralenti') {
      if (pisa) this.acelerar(t, 0);
    } else if (this.estado === 'acelera') {
      if (!pisa) this.soltar(t, rpmAl(va), va);
      else if (va > (reversa ? FIN_PRIMERA : PEDAZOS.acelera[1] - 0.3)) {
        this.estado = 'crucero';
        this.iba = va;
        this.poner('crucero', t, 0, 0.3);
      }
    } else if (this.estado === 'crucero') {
      if (!pisa) this.soltar(t, DE_CRUCERO, this.iba);
    } else if (pisa) {
      // Volvió a pisar en plena marcha: retoma en la que iba, o en primera si ya casi paraba.
      const marcha = rapidez < 0.3 || reversa ? 0 : MARCHAS.findLastIndex((m) => m <= this.iba);
      this.acelerar(t, MARCHAS[marcha]);
    } else if (va > YA_CALMADO) this.quedarse(t, 0.3);
  }

  private acelerar(t: number, en: number, cruce = 0.16) {
    this.estado = 'acelera';
    this.poner('acelera', t, en, cruce);
  }
  private quedarse(t: number, cruce: number) {
    this.estado = 'ralenti';
    this.poner('ralenti', t, 0, cruce);
  }
  private soltar(t: number, rpm: number, iba: number) {
    this.estado = 'suelta';
    this.iba = iba;
    this.poner('suelta', t, dondeBaja(rpm), 0.12);
  }
}
