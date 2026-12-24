// Casi todo el sonido se fabrica en el momento; el motor y la corneta del Renault sí son grabaciones.
//
// Los navegadores no dejan sonar nada hasta que la persona toca la página. Por eso
// el motor se intenta prender al entrar y otra vez con cada toque, y quien quiera
// saber en qué va usa `estadoSonido` (con `alCambiarSonido` para enterarse).

import { Corneta } from './viaje/corneta';
import { Maquina, type Mando } from './viaje/maquina';

/** Donde se mezcla: la de verdad (en vivo) o una de grabación, sin parlante. */
interface Mesa {
  ctx: BaseAudioContext;
  seco: AudioNode;
  eco: AudioNode;
  ruido: AudioBuffer;
}
interface Motor extends Mesa {
  ctx: AudioContext;
}
export type EstadoSonido = 'mudo' | 'dormido' | 'listo';

let motor: Motor | null = null;
let mudo = false;
try {
  mudo = localStorage.getItem('navidad-mudo') === '1';
} catch {
  // sin almacenamiento: arranca con sonido
}

const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());
export const alCambiarSonido = (f: () => void) => {
  oyentes.add(f);
  return () => void oyentes.delete(f);
};
export const estadoSonido = (): EstadoSonido => (mudo ? 'mudo' : motor?.ctx.state === 'running' ? 'listo' : 'dormido');

/** Todo entra a `tope`; el eco de la montaña es ruido que se apaga en dos segundos. */
function armarMesa<C extends BaseAudioContext>(ctx: C, tope: AudioNode) {
  const cola = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const c = cola.getChannelData(0);
  for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length) ** 3.2;
  const sala = ctx.createConvolver();
  sala.buffer = cola;
  const eco = ctx.createGain();
  eco.gain.value = 0.32;
  eco.connect(sala).connect(tope);
  const seco = ctx.createGain();
  seco.connect(tope);
  const ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = ruido.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return { ctx, seco, eco, ruido };
}

function construir(): Motor | null {
  if (typeof AudioContext === 'undefined') return null;
  try {
    const ctx = new AudioContext();
    // Un compresor al final para que varios estallidos juntos no revienten el parlante.
    const tope = ctx.createDynamicsCompressor();
    tope.threshold.value = -14;
    tope.ratio.value = 6;
    tope.attack.value = 0.002;
    tope.connect(ctx.destination);
    ctx.onstatechange = avisar;
    return armarMesa(ctx, tope);
  } catch {
    return null;
  }
}

/** Prende el motor si se puede. Hay que llamarlo desde un toque la primera vez. */
export function despertarSonido() {
  if (mudo) return;
  motor ??= construir();
  if (motor && motor.ctx.state !== 'running') motor.ctx.resume().then(avisar, () => {});
}

/** Deja la página pendiente de cualquier toque para prender el sonido. Devuelve cómo soltarla. */
export function cuidarSonido() {
  // En pantallas táctiles «pointerdown» no cuenta como toque válido: tienen que ser estos.
  const eventos = ['pointerup', 'touchend', 'click', 'keydown'] as const;
  const tocar = () => {
    if (motor?.ctx.state !== 'running') despertarSonido();
  };
  const alVolver = () => {
    if (!motor) return;
    if (document.hidden) {
      callarPolvora();
      void motor.ctx.suspend().catch(() => {});
    }
    else despertarSonido();
  };
  eventos.forEach((e) => window.addEventListener(e, tocar, { capture: true, passive: true }));
  void grabarPolvora();
  if (!mudo) void cargarRenault();
  document.addEventListener('visibilitychange', alVolver);
  despertarSonido();
  return () => {
    eventos.forEach((e) => window.removeEventListener(e, tocar, { capture: true }));
    document.removeEventListener('visibilitychange', alVolver);
  };
}

export const estaMudo = () => mudo;
export function silenciar(valor: boolean) {
  mudo = valor;
  try {
    localStorage.setItem('navidad-mudo', valor ? '1' : '0');
  } catch {
    // da igual, solo no se recuerda
  }
  if (valor) {
    callarPolvora();
    void motor?.ctx.suspend().catch(() => {});
  }
  else despertarSonido();
  avisar();
}

/** En iPhone, que la pólvora suene aunque el botón lateral esté en silencio. */
export function modoEspectaculo(si: boolean) {
  const sesion = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  try {
    if (sesion && !mudo) sesion.type = si ? 'playback' : 'auto';
  } catch {
    // navegador sin esa opción
  }
}

/**
 * Si el motor sigue dormido no se programa nada: los sonidos se acumularían y
 * saldrían todos juntos al primer toque.
 */
const activo = () => (estadoSonido() === 'listo' ? motor : null);

interface Opciones {
  en?: number;
  hasta?: number;
  /** De -1 (izquierda) a 1 (derecha). */
  lado?: number;
  eco?: boolean;
  /** Mesa de grabación. Sin esto suena en vivo. */
  mesa?: Mesa;
}

function salida(m: Mesa, g: GainNode, { lado = 0, eco = false }: Opciones) {
  let fin: AudioNode = g;
  if (lado && m.ctx.createStereoPanner) {
    const p = m.ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, lado));
    g.connect(p);
    fin = p;
  }
  fin.connect(m.seco);
  if (eco) fin.connect(m.eco);
}

function nota(hz: number, dura: number, volumen: number, forma: OscillatorType = 'sine', o: Opciones = {}) {
  const m = o.mesa ?? activo();
  if (!m) return;
  const t = m.ctx.currentTime + (o.en ?? 0);
  const osc = m.ctx.createOscillator();
  const g = m.ctx.createGain();
  osc.type = forma;
  osc.frequency.setValueAtTime(hz, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.hasta ?? hz), t + dura);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volumen, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  osc.connect(g);
  salida(m, g, o);
  osc.start(t);
  osc.stop(t + dura + 0.02);
}

function ruido(dura: number, volumen: number, filtro: BiquadFilterType, hz: number, o: Opciones = {}) {
  const m = o.mesa ?? activo();
  if (!m) return;
  const t = m.ctx.currentTime + (o.en ?? 0);
  const f = m.ctx.createBufferSource();
  f.buffer = m.ruido;
  f.loop = true;
  const b = m.ctx.createBiquadFilter();
  b.type = filtro;
  b.frequency.setValueAtTime(hz, t);
  b.frequency.exponentialRampToValueAtTime(Math.max(20, o.hasta ?? hz), t + dura);
  const g = m.ctx.createGain();
  g.gain.setValueAtTime(volumen, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  f.connect(b).connect(g);
  salida(m, g, o);
  f.start(t, Math.random());
  f.stop(t + dura + 0.02);
}

const golpe = (en: number) => {
  nota(190, 0.11, 0.4, 'sine', { en, hasta: 85 });
  ruido(0.04, 0.16, 'lowpass', 900, { en });
};

/* ---------- la pólvora ----------
   Cada sonido se graba una sola vez, en memoria, apenas entra a la página. En el
   show solo se reproducen: un nodo por sonido, agendado con el reloj del audio, que
   no se atrasa aunque la pantalla se trabe. */

export type Toma = 'silbido' | 'trueno1' | 'trueno2' | 'trueno3' | 'grande' | 'chispas' | 'volcan' | 'fanfarria';
/** Un sonido del guion: en el segundo `t` suena `toma`. */
export interface Golpe {
  t: number;
  toma: Toma;
  lado?: number;
  volumen?: number;
  /** Velocidad: con 2 dura la mitad. */
  ritmo?: number;
}

const crepitar = (mesa: Mesa, granos: number, desde: number, dura: number, volumen: number) => {
  for (let i = 0; i < granos; i++) {
    const p = Math.random();
    ruido(0.035, volumen * (1 - p * 0.7) * (0.4 + Math.random() * 0.6), 'highpass', 2400 + Math.random() * 2800, { en: desde + p * dura, eco: i % 3 === 0, mesa });
  }
};
const retumbar = (mesa: Mesa, hz: number, largo: number) => {
  ruido(0.028, 0.8, 'highpass', 1700, { mesa });
  ruido(largo, 1, 'lowpass', 2100, { hasta: 55, eco: true, mesa });
  nota(hz, largo * 0.6, 0.95, 'sine', { hasta: 28, mesa });
  crepitar(mesa, 12, 0.14, 0.8, 0.22);
};

/** Cuánto dura cada grabación, a qué volumen queda y cómo se hace. */
const RECETAS: Record<Toma, [number, number, (m: Mesa) => void]> = {
  silbido: [1, 0.3, (mesa) => {
    ruido(0.07, 0.5, 'lowpass', 800, { mesa });
    const { ctx, seco, ruido: r } = mesa;
    // Sube de tono y de volumen hasta el último instante, y ahí se corta.
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(480, 0);
    osc.frequency.exponentialRampToValueAtTime(2100, 1);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.02, 0);
    g.gain.linearRampToValueAtTime(0.3, 0.9);
    g.gain.linearRampToValueAtTime(0, 1);
    osc.connect(g).connect(seco);
    osc.start(0);
    const aire = ctx.createBufferSource();
    aire.buffer = r;
    const b = ctx.createBiquadFilter();
    b.type = 'bandpass';
    b.frequency.setValueAtTime(900, 0);
    b.frequency.exponentialRampToValueAtTime(5200, 1);
    const ga = ctx.createGain();
    ga.gain.setValueAtTime(0.3, 0);
    ga.gain.linearRampToValueAtTime(0.42, 0.9);
    ga.gain.linearRampToValueAtTime(0, 1);
    aire.connect(b).connect(ga).connect(seco);
    aire.start(0);
  }],
  trueno1: [2.1, 0.9, (m) => retumbar(m, 135, 1)],
  trueno2: [2.1, 0.9, (m) => retumbar(m, 112, 1.2)],
  trueno3: [2.1, 0.9, (m) => retumbar(m, 160, 0.85)],
  grande: [2.8, 1, (m) => { retumbar(m, 98, 1.6); nota(62, 1.3, 0.8, 'sine', { hasta: 24, mesa: m }); }],
  chispas: [2.1, 0.55, (m) => crepitar(m, 34, 0.12, 1.7, 0.5)],
  volcan: [2, 0.4, (m) => {
    const { ctx, seco, ruido: r } = m;
    const f = ctx.createBufferSource();
    f.buffer = r;
    const b = ctx.createBiquadFilter();
    b.type = 'bandpass';
    b.frequency.value = 2900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, 0);
    g.gain.linearRampToValueAtTime(0.5, 0.5);
    g.gain.setValueAtTime(0.5, 1.5);
    g.gain.linearRampToValueAtTime(0, 2);
    f.connect(b).connect(g).connect(seco);
    f.start(0);
    crepitar(m, 14, 0.1, 1.7, 0.4);
  }],
  fanfarria: [2.4, 0.6, (mesa) => [392, 523, 659, 784, 1047, 1319].forEach((hz, i) => {
    nota(hz, 0.9, 0.4, 'triangle', { en: i * 0.0833, eco: true, mesa });
    nota(hz * 2, 0.5, 0.1, 'sine', { en: i * 0.0833, eco: true, mesa });
  })],
};

const tomas = new Map<Toma, AudioBuffer>();
let grabacion: Promise<void> | null = null;

/** Graba todos los sonidos de la pólvora, uno tras otro para no trabar la página. */
export function grabarPolvora() {
  grabacion ??= (async () => {
    if (typeof OfflineAudioContext === 'undefined') return;
    for (const [nombre, [dura, pico, receta]] of Object.entries(RECETAS) as [Toma, (typeof RECETAS)[Toma]][]) {
      const ctx = new OfflineAudioContext(1, Math.ceil(dura * 44100), 44100);
      receta(armarMesa(ctx, ctx.destination));
      const toma = await ctx.startRendering();
      const d = toma.getChannelData(0);
      let max = 0.0001;
      for (let i = 0; i < d.length; i++) max = Math.max(max, Math.abs(d[i]));
      for (let i = 0; i < d.length; i++) d[i] *= (pico / max) * Math.min(1, (d.length - i) / 900);
      tomas.set(nombre, toma);
    }
  })().catch(() => {});
  return grabacion;
}

const enElAire = new Set<AudioBufferSourceNode>();

/**
 * Agenda un sonido para dentro de `faltan` segundos, descontando lo que tarda el
 * parlante (en audífonos Bluetooth se nota). Si ya pasó su momento no suena: mejor
 * un silencio que un trueno a destiempo.
 */
export function programar({ toma, lado = 0, volumen = 1, ritmo = 1 }: Golpe, faltan: number) {
  const m = activo();
  const buffer = tomas.get(toma);
  if (!m || !buffer || faltan < -0.06) return false;
  const retraso = Math.min(0.35, m.ctx.outputLatency || m.ctx.baseLatency || 0);
  const src = m.ctx.createBufferSource();
  src.buffer = buffer;
  src.playbackRate.value = ritmo;
  const g = m.ctx.createGain();
  g.gain.value = volumen;
  src.connect(g);
  salida(m, g, { lado });
  src.onended = () => {
    enElAire.delete(src);
    g.disconnect();
  };
  enElAire.add(src);
  src.start(m.ctx.currentTime + Math.max(0, faltan - retraso));
  return true;
}

/** Corta lo que esté sonando o agendado (al salir, al silenciar o si el show se pausa). */
export function callarPolvora() {
  enElAire.forEach((s) => {
    try {
      s.stop();
    } catch {
      // ya había terminado
    }
  });
  enElAire.clear();
}

/* ---------- el Renault ---------- */

let renault: Maquina | null = null;
/** Cuándo giró la llave. Si el sonido estaba dormido, el arranque espera un momento. */
let llave: number | null = null;

let corneta: Corneta | null = null;
let cinta: AudioBuffer | null = null;
let cintaCorneta: AudioBuffer | null = null;
let bajando = false;
let otroIntento = 0;

async function bajar(archivo: string) {
  const r = await fetch(`/navidad/${archivo}.mp3`);
  if (!r.ok) throw new Error(`${archivo}: ${r.status}`);
  return new OfflineAudioContext(1, 1, 44100).decodeAudioData(await r.arrayBuffer());
}

/** Baja y prepara las grabaciones desde que entra, para que estén listas al girar la llave. */
async function cargarRenault() {
  if ((cinta && cintaCorneta) || bajando || typeof OfflineAudioContext === 'undefined') return;
  bajando = true;
  try {
    // Cada una por su lado: si una no baja, la otra igual suena.
    await Promise.all([
      cinta ? null : bajar('renault').then((b) => { cinta = b; }),
      cintaCorneta ? null : bajar('corneta').then((b) => { cintaCorneta = b; }),
    ]);
  } catch {
    // sin señal: el carro anda callado y en el próximo intento vuelve a probar
  }
  bajando = false;
}

const maquina = () => {
  const m = activo();
  if (!m) return null;
  if (!cinta) {
    if (!bajando && performance.now() > otroIntento) {
      otroIntento = performance.now() + 5000;
      void cargarRenault();
    }
    return null;
  }
  return (renault ??= new Maquina(m.ctx, m.seco, cinta));
};

/** Sonidos del carro. Con el sonido apagado o dormido no hacen nada y luego se ponen al día. */
export const carroSuena = {
  prender: () => {
    llave = performance.now();
  },
  apagar: () => {
    llave = null;
    const m = activo();
    if (m) renault?.apagar(m.ctx.currentTime);
  },
  puertas: (cuantas: number, en = 0) => {
    const m = maquina();
    if (!m) return;
    for (let i = 0; i < cuantas; i++) m.puerta(activo()!.ctx.currentTime + en + i * 0.23, 1 - i * 0.07);
  },
  pitar: () => {
    const m = activo();
    if (!m) return;
    if (!cintaCorneta) return void cargarRenault();
    corneta ??= new Corneta(m.ctx, m.seco, cintaCorneta);
    corneta.pitar(m.ctx.currentTime);
  },
  soltarPito: () => {
    const m = activo();
    if (m) corneta?.soltar(m.ctx.currentTime);
  },
  paso: (mando: Mando) => {
    if (llave === null) return;
    const m = maquina();
    if (!m) return;
    const t = activo()!.ctx.currentTime;
    if (!m.prendida) m.prender(t, performance.now() - llave > 1500);
    m.paso(t, mando);
  },
};

export const sonar = {
  tic: (ultimo = false) => nota(ultimo ? 1320 : 880, ultimo ? 0.35 : 0.14, 0.2, 'triangle', { eco: true }),

  frenazo: () => {
    ruido(0.32, 0.13, 'bandpass', 2600, { hasta: 1100 });
    nota(1250, 0.26, 0.035, 'sawtooth', { hasta: 620 });
  },
  mu: () => nota(175, 0.95, 0.2, 'sawtooth', { hasta: 118, eco: true }),
  campana: () => [660, 1320, 1985].forEach((hz, i) => nota(hz, 1.7 - i * 0.4, 0.15 / (i + 1), 'sine', { eco: true })),
  toc: () => [0, 0.15].forEach(golpe),
  bisagra: () => {
    ruido(0.34, 0.1, 'bandpass', 700, { hasta: 1900 });
    nota(170, 0.42, 0.035, 'sawtooth', { en: 0.04, hasta: 260 });
  },
  papel: () => {
    ruido(0.2, 0.2, 'highpass', 1800, { hasta: 4200 });
    ruido(0.12, 0.12, 'bandpass', 3000, { en: 0.09, hasta: 1500 });
  },
  carta: () => {
    nota(1150, 0.035, 0.09, 'square', { hasta: 700 });
    ruido(0.03, 0.14, 'highpass', 2500);
  },
  chapuzon: () => {
    ruido(0.7, 0.28, 'lowpass', 2600, { hasta: 260 });
    nota(320, 0.24, 0.1, 'sine', { en: 0.04, hasta: 90 });
  },
  bombillos: () => [523, 659, 784, 988, 1175].forEach((hz, i) => nota(hz, 0.5, 0.055, 'triangle', { en: i * 0.085 })),
  /** Cada flor suena un poco más arriba que la anterior. */
  flor: (n: number) => nota(440 * 2 ** (n / 12), 0.3, 0.09, 'triangle'),
  hoja: () => ruido(0.3, 0.11, 'bandpass', 1100, { hasta: 3400 }),
};
