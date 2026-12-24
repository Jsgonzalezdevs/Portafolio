// El sonido del Renault 9, hecho desde cero: un cuatro cilindros de carburador con
// árbol de levas en el bloque, que suena ronco, un poco disparejo y con su tiqueteo.
//
// Primero se calculan unas vueltas de motor a distintas revoluciones (y el arranque,
// la apagada y las puertas); después `Maquina` las mezcla según cómo vaya el carro.

export const MUESTREO = 24000;
const MINIMAS = 850;
/** A qué revoluciones se calcula cada vuelta; en medio se mezclan dos vecinas. */
const BASES = [850, 1450, 2300, 3500];
/** Orden de encendido 1-3-4-2: cada cilindro empuja un poquito distinto. */
const CILINDROS = [{ fuerza: 1, corre: 0 }, { fuerza: 0.8, corre: 0.035 }, { fuerza: 0.94, corre: -0.02 }, { fuerza: 0.72, corre: 0.05 }];

/** Azar que siempre da lo mismo, para que el motor no cambie de una visita a otra. */
function dado(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s / 2147483647) * 2 - 1;
  };
}

/** Suma un golpe que se apaga: varios tonos con su altura, volumen y duración. */
function golpe(b: Float32Array<ArrayBuffer>, en: number, tonos: [hz: number, vol: number, dura: number][], cierra = false) {
  const n = b.length;
  tonos.forEach(([hz, vol, dura]) => {
    const largo = Math.round(dura * 5 * MUESTREO);
    const paso = (Math.PI * 2 * hz) / MUESTREO;
    for (let i = 0; i < largo; i++) {
      const k = en + i;
      if (!cierra && k >= n) break;
      const sube = Math.min(1, i / 14);
      b[((k % n) + n) % n] += Math.sin(i * paso) * vol * sube * Math.exp(-i / (dura * MUESTREO));
    }
  });
}

/** Un soplo de ruido: `tono` bajo suena sordo, alto suena a siseo. */
function soplo(b: Float32Array<ArrayBuffer>, en: number, vol: number, dura: number, tono: number, r: () => number, cierra = false) {
  const n = b.length;
  const largo = Math.round(dura * 5 * MUESTREO);
  let bajo = 0;
  let lento = 0;
  for (let i = 0; i < largo; i++) {
    const k = en + i;
    if (!cierra && k >= n) break;
    bajo += (r() - bajo) * tono;
    lento += (bajo - lento) * 0.03;
    b[((k % n) + n) % n] += (bajo - lento) * vol * Math.min(1, i / 20) * Math.exp(-i / (dura * MUESTREO));
  }
}

function parejo(b: Float32Array<ArrayBuffer>, nivel: number) {
  let suma = 0;
  for (const v of b) suma += v * v;
  const k = nivel / Math.sqrt(suma / b.length || 1);
  for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i] * k * 1.25) / 1.25;
  return b;
}

/** Unas vueltas completas de motor, que se pueden repetir sin que se note el corte. */
export function vueltas(rpm: number) {
  const ciclo = (120 / rpm) * MUESTREO; // cuatro tiempos: dos giros
  const cuantos = Math.max(10, Math.round((1.5 * MUESTREO) / ciclo));
  const b = new Float32Array(Math.round(ciclo * cuantos));
  const r = dado(rpm * 7 + 3);
  const f = (rpm - MINIMAS) / (3500 - MINIMAS);
  const corta = 1 - f * 0.45;
  for (let c = 0; c < cuantos; c++) {
    CILINDROS.forEach(({ fuerza, corre }, i) => {
      // En ralentí el carburador no reparte igual: unas explosiones salen más flojas.
      const v = fuerza * (1 + r() * (0.17 - f * 0.1));
      const en = Math.round((c + (i + corre * (1 - f * 0.6) + r() * 0.012) / 4) * ciclo);
      golpe(b, en, [[84, 0.62 * v, 0.022 * corta], [168, 0.66 * v, 0.016 * corta], [335, 0.74 * v, 0.013 * corta], [610, 0.62 * v, 0.009], [1080, 0.4 * v, 0.006], [1850, 0.18 * v, 0.003]], true);
      soplo(b, en, (0.85 + f * 0.5) * v, 0.008, 0.36, r, true);
      soplo(b, en + Math.round(ciclo * 0.11), 0.26 + f * 0.25, 0.012, 0.12, r, true); // aspira
    });
    // El tiqui-tiqui de las válvulas.
    for (let i = 0; i < 8; i++) golpe(b, Math.round((c + (i + 0.4 + r() * 0.05) / 8) * ciclo), [[2350 + r() * 260, 0.24 + r() * 0.1, 0.0016], [3900, 0.09, 0.001]], true);
  }
  return parejo(b, 0.2);
}

/** Cuánto dura el motor de arranque antes de que coja. */
export const COGE = 0.98;

/** «Ñi-ñi-ñi-ñi»: el motor de arranque forzando con cada compresión, hasta que coge. */
export function arranque() {
  const b = new Float32Array(Math.round((COGE + 0.35) * MUESTREO));
  const r = dado(91);
  golpe(b, 0, [[1700, 0.5, 0.003], [420, 0.6, 0.008], [140, 0.5, 0.014]]); // el automático
  let fase = 0;
  let bajo = 0;
  for (let i = Math.round(0.05 * MUESTREO); i < b.length; i++) {
    const t = i / MUESTREO;
    const golpes = 6.6 + t * 1.6; // compresiones por segundo: va cogiendo velocidad
    const aprieta = 0.5 + 0.5 * Math.cos(Math.PI * 2 * golpes * t);
    const hz = (268 + t * 46) * (1 - aprieta * 0.24) * Math.min(1, (t - 0.04) / 0.07);
    fase += hz / MUESTREO;
    const p = fase % 1;
    bajo += (r() - bajo) * 0.35;
    const zumba = (p * 2 - 1) * 0.42 + Math.sin(fase * Math.PI * 2 * 3.02) * 0.3 + Math.sin(fase * Math.PI * 2 * 7.1) * 0.16;
    const queda = t < COGE ? 1 : Math.max(0, 1 - (t - COGE) / 0.09);
    b[i] += (zumba * (0.55 + 0.45 * (1 - aprieta)) + bajo * (0.16 + aprieta * 0.2)) * 0.5 * queda;
  }
  // Tose un par de veces antes de coger del todo.
  [0.56, 0.74, 0.86, 0.93].forEach((t, i) => {
    const en = Math.round(t * MUESTREO);
    golpe(b, en, [[78, 0.75 + i * 0.12, 0.03], [160, 0.6, 0.02], [330, 0.4, 0.012], [640, 0.22, 0.006]]);
    soplo(b, en, 0.8, 0.013, 0.25, r);
  });
  return parejo(b, 0.17);
}

/** Lo último que hace al apagarlo: tres sacudidas y se queda quieto. */
export function apagada() {
  const b = new Float32Array(Math.round(0.7 * MUESTREO));
  const r = dado(37);
  [0, 0.09, 0.21, 0.37].forEach((t, i) => {
    const en = Math.round(t * MUESTREO);
    const v = 1 - i * 0.2;
    golpe(b, en, [[72 - i * 6, v, 0.034], [150 - i * 9, 0.7 * v, 0.022], [310, 0.6 * v, 0.013], [640, 0.4 * v, 0.008], [1150, 0.2 * v, 0.004]]);
    soplo(b, en, 0.6 * v, 0.014, 0.16, r);
  });
  return parejo(b, 0.13);
}

/** La puerta de lata: el pestillo, el golpe y lo que queda vibrando. */
export function portazo() {
  const b = new Float32Array(Math.round(0.42 * MUESTREO));
  const r = dado(53);
  golpe(b, 0, [[2100, 0.5, 0.002], [1250, 0.45, 0.004]]);
  const en = Math.round(0.022 * MUESTREO);
  golpe(b, en, [[96, 0.9, 0.032], [178, 0.8, 0.022], [365, 0.7, 0.016], [690, 0.45, 0.011], [1480, 0.26, 0.006]]);
  soplo(b, en, 1.3, 0.011, 0.2, r);
  golpe(b, Math.round(0.075 * MUESTREO), [[1900, 0.12, 0.003], [640, 0.1, 0.012]]);
  return parejo(b, 0.12);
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

/** Hasta qué velocidad llega cada marcha y entre qué revoluciones se mueve. */
const MARCHAS = [
  { hasta: 0.24, de: 1150, a: 3750 },
  { hasta: 0.5, de: 2050, a: 3650 },
  { hasta: 0.78, de: 2200, a: 3350 },
  { hasta: 1.01, de: 2250, a: 2850 },
];
const CAMBIO = 0.24;

/**
 * El motor andando. Lleva su propia cuenta de marchas y revoluciones: el carro del
 * dibujo coge velocidad en un segundo, pero lo bonito es oírlo estirarse y cambiar.
 */
export class Maquina {
  private ctx: BaseAudioContext;
  private destino: AudioNode;
  private vivas: { fuente: AudioBufferSourceNode; volumen: GainNode; base: number }[] = [];
  private filtro: BiquadFilterNode;
  private tope: GainNode;
  private tomas = new Map<string, AudioBuffer>();
  private cogio = 0;
  private velocidad = 0;
  private marcha = 0;
  private cambia = 0;
  private gira = MINIMAS;
  private carga = 0;
  prendida = false;

  constructor(ctx: BaseAudioContext, destino: AudioNode) {
    this.ctx = ctx;
    this.destino = destino;
    this.filtro = ctx.createBiquadFilter();
    this.filtro.type = 'lowpass';
    this.filtro.Q.value = 0.6;
    this.tope = ctx.createGain();
    this.tope.gain.value = 0;
    this.filtro.connect(this.tope).connect(destino);
  }

  get revoluciones() {
    return this.gira;
  }
  get enMarcha() {
    return this.marcha + 1;
  }

  private toma(nombre: string, hacer: () => Float32Array<ArrayBuffer>) {
    let b = this.tomas.get(nombre);
    if (!b) {
      const datos = hacer();
      b = this.ctx.createBuffer(1, datos.length, MUESTREO);
      b.copyToChannel(datos, 0);
      this.tomas.set(nombre, b);
    }
    return b;
  }
  private suelta(nombre: string, hacer: () => Float32Array<ArrayBuffer>, t: number, volumen: number, ritmo = 1) {
    const s = this.ctx.createBufferSource();
    const g = this.ctx.createGain();
    s.buffer = this.toma(nombre, hacer);
    s.playbackRate.value = ritmo;
    g.gain.value = volumen;
    s.connect(g).connect(this.destino);
    s.onended = () => g.disconnect();
    s.start(t);
  }

  puerta(t: number, ritmo = 1) {
    this.suelta('puerta', portazo, t, 1.1, ritmo);
  }

  /** Gira la llave. `yaAndando` es para cuando el sonido se activa con el carro prendido. */
  prender(t: number, yaAndando = false) {
    if (this.prendida) return;
    this.prendida = true;
    if (!yaAndando) this.suelta('arranque', arranque, t, 0.95);
    this.cogio = yaAndando ? t - 9 : t + COGE;
    this.velocidad = 0;
    this.marcha = 0;
    this.cambia = 0;
    this.gira = yaAndando ? MINIMAS : 500;
    this.vivas = BASES.map((base) => {
      const fuente = this.ctx.createBufferSource();
      const volumen = this.ctx.createGain();
      fuente.buffer = this.toma(`v${base}`, () => vueltas(base));
      fuente.loop = true;
      volumen.gain.value = 0;
      fuente.connect(volumen).connect(this.filtro);
      fuente.start(t);
      return { fuente, volumen, base };
    });
  }

  apagar(t: number) {
    if (!this.prendida) return;
    this.prendida = false;
    const habia = t > this.cogio;
    this.tope.gain.cancelScheduledValues(t);
    this.tope.gain.setTargetAtTime(0, t, 0.05);
    this.vivas.forEach(({ fuente, volumen }) => {
      fuente.playbackRate.setTargetAtTime(0.35, t, 0.12);
      fuente.stop(t + 0.5);
      fuente.onended = () => volumen.disconnect();
    });
    this.vivas = [];
    if (habia) this.suelta('apagada', apagada, t + 0.05, 1);
  }

  /** Un pasito de tiempo: decide marcha y revoluciones, y mueve los volúmenes hacia allá. */
  paso(dt: number, t: number, { gas, reversa, rapidez, bajito }: Mando) {
    if (!this.prendida) return;
    const desde = t - this.cogio;
    let quiere = MINIMAS + Math.sin(t * 2.1) * 16 + Math.sin(t * 5.7) * 11;
    let carga = 0.12;

    if (gas && rapidez > 0.02) {
      const tope = reversa ? 0.2 : 1;
      this.velocidad = Math.min(tope, this.velocidad + dt * (0.26 - this.velocidad * 0.12));
      if (this.velocidad > MARCHAS[this.marcha].hasta && this.marcha < MARCHAS.length - 1) {
        this.marcha += 1;
        this.cambia = CAMBIO;
      }
      const m = MARCHAS[this.marcha];
      const antes = this.marcha ? MARCHAS[this.marcha - 1].hasta : 0;
      quiere = m.de + (m.a - m.de) * Math.min(1, (this.velocidad - antes) / (m.hasta - antes));
      carga = this.velocidad >= tope ? 0.55 : 1;
    } else {
      // Suelta el pedal: mete el embrague y las revoluciones se caen solas.
      this.velocidad = Math.max(0, Math.min(this.velocidad, rapidez + 0.4) - dt * 0.9);
      while (this.marcha > 0 && this.velocidad < MARCHAS[this.marcha - 1].hasta * 0.7) this.marcha -= 1;
      if (rapidez > 0.1) quiere = Math.max(quiere, MINIMAS + this.velocidad * 900);
    }
    if (this.cambia > 0) {
      this.cambia -= dt;
      carga = 0.05;
    }
    // Recién prendido pega el brinco y se queda un ratico acelerado, como en frío.
    if (desde > 0 && desde < 7) {
      const brinco = Math.exp(-(((desde - 0.3) / 0.24) ** 2));
      quiere = Math.max(quiere, MINIMAS + 2050 * brinco + 330 * Math.exp(-desde / 1.9));
      carga = Math.max(carga, brinco * 0.85);
    }

    const prisa = quiere > this.gira ? 7.5 : this.cambia > 0 ? 8 : 3.4;
    this.gira += (quiere - this.gira) * Math.min(1, dt * prisa);
    this.carga += (carga - this.carga) * Math.min(1, dt * 11);

    const rpm = this.gira;
    const i = Math.max(0, BASES.findLastIndex((b) => b <= rpm));
    const j = Math.min(BASES.length - 1, i + 1);
    const k = i === j ? 0 : Math.max(0, Math.min(1, Math.log(rpm / BASES[i]) / Math.log(BASES[j] / BASES[i])));
    this.vivas.forEach(({ fuente, volumen, base }, n) => {
      fuente.playbackRate.setTargetAtTime(rpm / base, t, 0.02);
      volumen.gain.setTargetAtTime(n === i ? Math.cos((k * Math.PI) / 2) : n === j ? Math.sin((k * Math.PI) / 2) : 0, t, 0.025);
    });
    this.filtro.frequency.setTargetAtTime(1500 + this.carga * 3600 + rpm * 0.3, t, 0.03);
    this.tope.gain.setTargetAtTime(desde < 0 ? 0 : (0.36 + this.carga * 0.5 + (rpm - MINIMAS) / 14000) * (bajito ? 0.3 : 1), t, desde < 0.3 ? 0.02 : 0.05);
  }
}
