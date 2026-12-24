// La corneta del Renault: una grabación real de «wanaki» en Freesound (sonido 569613,
// Creative Commons 0). Suena mientras tenga el dedo puesto y termina con su propio final.

/** Dónde queda cada parte dentro de corneta.mp3, en segundos. */
const SUENA = 0.1;
const LAZO = [0.45, 1.305] as const;
const COLA = [1.655, 0.445] as const;
/** Un toque rapidito igual suena como un cornetazo. */
export const MINIMO = 0.16;
/** Si el celular pierde el momento en que levantó el dedo, se calla sola. */
export const MAXIMO = 6;

export class Corneta {
  private ctx: BaseAudioContext;
  private destino: AudioNode;
  private cinta: AudioBuffer;
  private suena: { fuente: AudioBufferSourceNode; volumen: GainNode; desde: number } | null = null;

  constructor(ctx: BaseAudioContext, destino: AudioNode, cinta: AudioBuffer) {
    this.ctx = ctx;
    this.destino = destino;
    this.cinta = cinta;
  }

  private poner(t: number, en: number, dura?: number) {
    const fuente = this.ctx.createBufferSource();
    const volumen = this.ctx.createGain();
    fuente.buffer = this.cinta;
    volumen.gain.value = 1.15;
    fuente.connect(volumen).connect(this.destino);
    fuente.onended = () => volumen.disconnect();
    if (dura === undefined) {
      fuente.loop = true;
      [fuente.loopStart, fuente.loopEnd] = LAZO;
      fuente.start(t, en);
    } else fuente.start(t, en, dura);
    return { fuente, volumen, desde: t };
  }

  pitar(t: number) {
    if (this.suena && t < this.suena.desde + MAXIMO) return;
    this.suena = this.poner(t, SUENA);
    this.suena.fuente.stop(t + MAXIMO);
  }
  soltar(t: number) {
    if (!this.suena) return;
    const { fuente, volumen, desde } = this.suena;
    this.suena = null;
    if (t >= desde + MAXIMO) return;
    const fin = Math.max(t, desde + MINIMO);
    volumen.gain.setTargetAtTime(0, fin, 0.006);
    fuente.stop(fin + 0.05);
    this.poner(fin, ...COLA);
  }
}
