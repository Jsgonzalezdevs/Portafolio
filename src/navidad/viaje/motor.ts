import { carroSuena, sonar } from '../sonido';
import { carro, LARGO } from './carro';
import { cara, persona } from './gente';
import { COGE } from './maquina';
import * as p from './paisaje';
import { cae, olvidar, ovalo, rect, ruido, type Lapiz } from './pixel';
import { FIN, PARADAS, parqueoDe, peajeDe, SALIDA } from './ruta';

// El motor del viaje: mueve el carro y dibuja el mundo cuadro por cuadro en un lienzo
// chiquito que el navegador agranda. No sabe de regalos ni de claves: la página le dice
// cómo está cada parada y él avisa lo que va pasando.

export interface EstadoParada { abierta: boolean; ganada: boolean; regalo: boolean }
export interface Estado {
  paradas: EstadoParada[];
  /** Lo que falta para el próximo peaje, ya escrito. */
  cuenta: string;
  noche: boolean;
  fiesta: boolean;
  /** ¿Está sonando la pólvora? */
  truena: boolean;
  /** Regalos que siguen en el techo. */
  regalos: number;
  /** ¿Ya la recogió? Hasta Chiquinquirá él va solo, pensando en ella. */
  juntos: boolean;
  /** Antes de arrancar: en pantallas anchas el carro se corre para dejarle sitio al título. */
  portada: boolean;
  pausa: boolean;
}
export type Cosa = 'cielo' | 'luna' | 'pareja' | 'vaca' | 'olla' | 'ocobo' | 'campana';
export interface Avisos {
  /** Llegó por primera vez a una parada, o chocó con un peaje cerrado. */
  llegar: (i: number) => void;
  peaje: (i: number) => void;
  /** Cambió la parada que tiene al lado (o ninguna). */
  cerca: (i: number | null) => void;
  tocar: (que: Cosa, x: number, y: number) => void;
  /** Se prendió o se apagó el motor. */
  motor: (prendido: boolean) => void;
}

/** Los ocobos de Ibagué, a la salida y al regreso, y los dos puentes del camino. */
const OCOBOS = [SALIDA - 26, SALIDA + 196, PARADAS[4].x - 112, PARADAS[4].x + 118];
const PUENTES = [820, 7580];
const PLATA = 205; // velocidad normal, en pixeles por segundo

export class Motor {
  private c: Lapiz | null;
  private w = 0;
  private h = 0;
  private px = 3;
  private x: number;
  private v = 0;
  private pedal = 0;
  private destino: { x: number; alLlegar?: () => void } | null = null;
  private giro = 0;
  private t = 0;
  private antes = 0;
  private cuadro = 0;
  private cerca: number | null = null;
  private vistas = new Set<number>();
  private avisoPeaje = -1;
  private talanqueras = PARADAS.map(() => 0);
  private puertas = PARADAS.map(() => 0);
  /** Cuando se bajan: de qué parada, cuánto llevan caminando y si van o vuelven. */
  private abajo: { i: number; p: number; dir: 1 | -1; listo?: () => void } | null = null;
  private zonas: { que: Cosa; x: number; y: number; w: number; h: number }[] = [];
  private toques: Partial<Record<Cosa, number>> = {};
  private fotos: HTMLImageElement[] = [];
  private corazones = 0;
  /** En qué parte de la pantalla va el carro: 0 a la izquierda, 1 a la derecha. */
  private sitio = -1;
  private pito = -9;
  private pitando = false;
  /** Cuándo gira la llave y cuándo coge el motor. Antes de eso el carro no se mueve. */
  private llave = Infinity;
  private coge = Infinity;
  private prendido = false;
  /** Si estaba prendido al bajarse, prende otra vez al subirse. */
  private volverAPrender = false;
  estado: Estado = { paradas: PARADAS.map(() => ({ abierta: false, ganada: false, regalo: false })), cuenta: '', noche: false, fiesta: false, truena: false, regalos: 5, juntos: false, portada: true, pausa: false };

  private lienzo: HTMLCanvasElement;
  private avisos: Avisos;

  constructor(lienzo: HTMLCanvasElement, avisos: Avisos, desde: number) {
    this.lienzo = lienzo;
    this.avisos = avisos;
    this.c = lienzo.getContext('2d');
    this.x = desde;
    PARADAS.forEach((q, i) => { if (parqueoDe(q) <= desde + 4) this.vistas.add(i); });
    if (!this.c) return;
    this.fotos = PARADAS.map((q) => Object.assign(new Image(), { src: q.fotos[0].foto }));
    document.fonts?.load('20px "Jersey 10"', 'PEAJE 25').then(olvidar, () => {});
    this.medir();
    window.addEventListener('resize', this.medir);
    this.antes = performance.now();
    this.cuadro = requestAnimationFrame(this.latir);
  }

  apagar() {
    carroSuena.apagar();
    this.soltarPito();
    cancelAnimationFrame(this.cuadro);
    window.removeEventListener('resize', this.medir);
  }

  private medir = () => {
    const { clientWidth: a, clientHeight: b } = this.lienzo;
    if (!a || !b) return;
    this.px = Math.max(1.5, Math.round(Math.min(a / 200, b / 330) * 2) / 2);
    this.w = Math.ceil(a / this.px);
    this.h = Math.ceil(b / this.px);
    this.lienzo.width = this.w;
    this.lienzo.height = this.h;
  };

  acelerar(sentido: -1 | 0 | 1) {
    if (sentido && this.abajo?.dir === 1) return;
    this.pedal = sentido;
    if (sentido) {
      this.destino = null;
      this.prender();
    }
  }

  /** Piloto automático hasta una parada. */
  irA(i: number, alLlegar?: () => void) {
    if (!this.c) return alLlegar?.();
    // Si vienen caminando de vuelta, arranca apenas se suban.
    if (this.abajo?.dir === 1) return;
    this.pedal = 0;
    this.vistas.add(i);
    this.destino = { x: parqueoDe(PARADAS[i]), alLlegar };
    this.prender();
  }

  /** Se bajan del carro y caminan hasta la puerta. */
  bajarse(i: number, listo: () => void) {
    if (!this.c) return listo();
    this.v = 0;
    this.pedal = 0;
    this.destino = null;
    this.volverAPrender = this.prendido;
    this.apagarMotor();
    carroSuena.puertas(this.estado.juntos ? 2 : 1, 0.5);
    this.abajo = { i, p: this.abajo?.i === i ? this.abajo.p : 0, dir: 1, listo };
  }
  subirse() {
    if (this.abajo) this.abajo = { ...this.abajo, dir: -1, listo: undefined };
  }

  /** Gira la llave: tose, coge y ahí sí se puede arrancar. */
  prender(en = 0) {
    if (this.prendido) return;
    // Si vienen caminando de vuelta, primero se suben.
    if (this.abajo) return void (this.volverAPrender = true);
    this.prendido = true;
    this.llave = this.t + en;
    this.coge = this.llave + COGE;
    this.avisos.motor(true);
  }
  /** Lo apaga: el carro se va frenando solo y queda en silencio. */
  apagarMotor() {
    if (!this.prendido) return;
    this.prendido = false;
    this.llave = Infinity;
    this.coge = Infinity;
    this.pedal = 0;
    this.destino = null;
    carroSuena.apagar();
    this.avisos.motor(false);
  }
  /** La corneta suena hasta que suelten. */
  pitar() {
    this.pito = this.t;
    this.pitando = true;
    carroSuena.pitar();
  }
  soltarPito() {
    if (!this.pitando) return;
    this.pitando = false;
    this.pito = this.t;
    carroSuena.soltarPito();
  }
  besito() {
    this.corazones = this.t;
  }

  /** Dónde quedó la puerta de una parada, en pixeles de la pantalla. */
  puertaDe(i: number): DOMRect {
    const caja = this.lienzo.getBoundingClientRect();
    const x = (PARADAS[i].x - 11 - this.camara()) * this.px;
    return new DOMRect(caja.left + x, caja.top + (this.piso() - 44) * this.px, 23 * this.px, 46 * this.px);
  }

  /** Qué hay en un punto de la pantalla. */
  tocar(cx: number, cy: number) {
    const caja = this.lienzo.getBoundingClientRect();
    const x = (cx - caja.left) / this.px;
    const y = (cy - caja.top) / this.px;
    const z = [...this.zonas].reverse().find((q) => x >= q.x - 3 && x <= q.x + q.w + 3 && y >= q.y - 3 && y <= q.y + q.h + 3);
    const que = z?.que ?? (y < this.piso() - 100 ? 'cielo' : null);
    if (!que) return;
    this.toques[que] = this.t;
    if (que === 'pareja') this.besito();
    this.avisos.tocar(que, cx, cy);
  }

  private piso = () => this.h - 50 - Math.round(Math.min(204, this.h * this.px * 0.29) / this.px);
  private sitioIdeal = () => (this.w <= 300 ? 0.16 : this.estado.portada ? 0.72 : 0.34);
  private camara = () => Math.min(FIN - this.w + 60, this.x - (this.w - LARGO) * (this.sitio < 0 ? this.sitioIdeal() : this.sitio));
  /** Hace cuánto tocaron algo, en segundos. */
  private hace = (que: Cosa) => this.t - (this.toques[que] ?? -99);

  private latir = (ahora: number) => {
    this.cuadro = requestAnimationFrame(this.latir);
    const dt = (ahora - this.antes) / 1000;
    if (dt < 0.026) return; // unos 35 cuadros por segundo alcanzan de sobra
    this.antes = ahora;
    if (this.estado.pausa) return this.ronronea(false);
    try {
      this.mover(Math.min(0.08, dt));
      this.pintar();
    } catch (error) {
      // Si el dibujo falla, el viaje sigue sin animación: los botones entran directo.
      console.error('Navidad:', error);
      this.apagar();
      this.c = null;
      const pendiente = this.destino?.alLlegar ?? this.abajo?.listo;
      this.destino = null;
      this.abajo = null;
      pendiente?.();
    }
  };

  private ronronea(gas: boolean) {
    carroSuena.paso({ gas, reversa: this.pedal < 0, rapidez: gas || !this.estado.pausa ? Math.abs(this.v) / PLATA : 0, bajito: this.estado.truena });
  }

  private mover(dt: number) {
    this.t += dt;
    if (this.t >= this.llave) {
      this.llave = Infinity;
      carroSuena.prender();
    }
    this.ronronea(this.t > this.coge && (this.pedal !== 0 || (!!this.destino && Math.abs(this.destino.x - this.x) > 260)));
    this.sitio = this.sitio < 0 ? this.sitioIdeal() : this.sitio + (this.sitioIdeal() - this.sitio) * Math.min(1, dt * 2.6);
    const { paradas } = this.estado;
    paradas.forEach((q, i) => {
      this.talanqueras[i] += ((q.abierta ? 1 : 0) - this.talanqueras[i]) * Math.min(1, dt * 3);
      const abre = this.abajo?.i === i && this.abajo.p > 0.72 ? 1 : 0;
      this.puertas[i] += (abre - this.puertas[i]) * Math.min(1, dt * 9);
    });

    if (this.abajo) {
      const a = this.abajo;
      a.p = Math.max(0, Math.min(1, a.p + (dt / 1.5) * a.dir));
      if (a.dir === 1 && a.p >= 1 && a.listo) {
        const { listo } = a;
        a.listo = undefined;
        listo();
      }
      if (a.dir === -1 && a.p <= 0) {
        this.abajo = null;
        carroSuena.puertas(2);
        if (this.volverAPrender) this.prender(0.5);
      }
      return;
    }

    let quiere = this.pedal * PLATA;
    if (this.destino) {
      const falta = this.destino.x - this.x;
      quiere = Math.sign(falta) * Math.min(1050, Math.abs(falta) * 2.4 + 40);
      if (Math.abs(falta) < 2.5) {
        const { alLlegar, x } = this.destino;
        this.x = x;
        this.v = 0;
        this.destino = null;
        alLlegar?.();
        quiere = 0;
      }
    }
    if (this.t < this.coge) quiere = 0;
    this.v += (quiere - this.v) * Math.min(1, dt * (quiere ? 3.2 : 4.5));
    if (Math.abs(this.v) < 1.5 && !quiere) this.v = 0;
    let x = Math.max(20, Math.min(FIN - LARGO, this.x + this.v * dt));

    // Un peaje cerrado no se pasa.
    const cerrado = paradas.findIndex((q) => !q.abierta);
    if (cerrado >= 0) {
      const tope = peajeDe(PARADAS[cerrado]) - LARGO - 48;
      if (x >= tope) {
        if (this.v > 8 && this.avisoPeaje !== cerrado) {
          this.avisoPeaje = cerrado;
          sonar.frenazo();
          this.avisos.peaje(cerrado);
        }
        x = tope;
        this.v = Math.min(0, this.v);
      } else if (x < tope - 110) this.avisoPeaje = -1;
    }
    // La primera vez que llega a un pueblo el carro para solo, para que no lo pase de largo.
    if (!this.destino) {
      PARADAS.forEach((q, i) => {
        const sitio = parqueoDe(q);
        if (!this.vistas.has(i) && this.x < sitio && x >= sitio) {
          this.vistas.add(i);
          x = sitio;
          this.v = 0;
          this.pedal = 0;
          sonar.frenazo();
          this.avisos.llegar(i);
        }
      });
    }
    this.x = x;
    this.giro += (this.v * dt) / 9;

    const cerca = PARADAS.findIndex((q, i) => paradas[i].abierta && Math.abs(parqueoDe(q) - this.x) < 100 && Math.abs(this.v) < 90);
    const nueva = cerca < 0 ? null : cerca;
    if (nueva !== this.cerca) {
      this.cerca = nueva;
      this.avisos.cerca(nueva);
    }
  }

  private pintar() {
    const c = this.c!;
    const { w, h, t } = this;
    const { noche, fiesta, juntos, paradas } = this.estado;
    const cam = Math.round(this.camara());
    const y = this.piso();
    this.zonas = [];
    const zona = (que: Cosa, x: number, yy: number, a: number, b: number) => { if (x + a > 0 && x < w) this.zonas.push({ que, x, y: yy, w: a, h: b }); };
    /** Algo lejano: se mueve menos que el piso, y pasa por el centro al llegar a `mx`. */
    const lejos = (mx: number, f: number) => Math.round(w / 2 + (mx - cam - w / 2) * f);
    const cerca = (mx: number) => Math.round(mx - cam);
    const seVe = (sx: number, m = 160) => sx > -m && sx < w + m;
    const brinca = (n: number) => (fiesta ? Math.round(Math.abs(Math.sin(t * 5 + n)) * 5) : 0);
    c.imageSmoothingEnabled = false;

    /* cielo, estrellas, nubes y la luna o el sol */
    rect(c, noche ? cae(c, 0, y, '#0b0f2e', '#1c2766', '#4b5aa6') : cae(c, 0, y, '#4aa7de', '#9ad6ee', '#f8ead0'), 0, 0, w, y + 10);
    if (noche) for (let i = 0; i < 80; i++) if (Math.sin(t * 2 + i * 7) > -0.7) rect(c, i % 6 ? '#cfd6ff' : '#ffe9a8', ruido(i) * w, ruido(i * 3) * (y - 110));
    const lx = w - 40;
    const ly = Math.round(h * 0.36);
    ovalo(c, noche ? 'rgba(255,235,170,.14)' : 'rgba(255,240,190,.35)', lx, ly, 25);
    ovalo(c, noche ? '#ffeeb8' : '#ffd84f', lx, ly, 15);
    if (noche) { ovalo(c, 'rgba(200,170,110,.35)', lx - 5, ly - 3, 4, 3); ovalo(c, 'rgba(200,170,110,.3)', lx + 5, ly + 5, 3); }
    zona('luna', lx - 16, ly - 16, 32, 32);
    if (!noche) for (let i = 0; i < 4; i++) {
      const vuelta = w + 140;
      const nx = ((((ruido(i * 5) * 500 + t * 4 - cam * 0.04) % vuelta) + vuelta) % vuelta) - 80;
      const ny = h * 0.2 + ruido(i * 9) * h * 0.18;
      for (let k = 0; k < 7; k++) ovalo(c, k % 2 ? '#ffffff' : '#f1f9fc', nx + k * 8, ny - Math.sin(k * 0.52) * 7, 9 - Math.abs(k - 3), 6);
    }

    /* a lo lejos: cordillera, el nevado en el Tolima, Bogotá y los campos */
    c.drawImage(p.cordillera(noche), Math.round(-Math.max(0, cam) * 0.08), y - 138);
    [SALIDA + 120, PARADAS[4].x - 40].forEach((mx) => {
      const nev = lejos(mx, 0.2);
      if (seVe(nev, 200)) c.drawImage(p.nevado(noche), nev - 110, y - 176);
    });
    [1290, 7160].forEach((mx) => {
      const bog = lejos(mx, 0.45);
      if (seVe(bog, 180)) p.bogota(c, bog, y - 8, noche);
    });
    c.drawImage(p.campos(), Math.round(-Math.max(0, cam) * 0.36), y - 96);

    /* lo que está al borde de la vía */
    const pasto = p.TIERRA[p.biomaEn(cam + w / 2)];
    rect(c, pasto.pasto, 0, y - 2, w, 8);
    const enPueblo = (mx: number) => PARADAS.some((q) => mx > q.x - 440 && mx < q.x + 330) || mx < 640 || PUENTES.some((q) => Math.abs(mx - q - 90) < 190);
    for (let i = Math.floor((cam - 60) / 74); i * 74 < cam + w + 60; i++) {
      const mx = i * 74 + ruido(i) * 44;
      if (enPueblo(mx) || ruido(i * 11) < 0.22) continue;
      const tipo = ({ tolima: ['ocobo', 'palma', 'sauce', 'ocobo'], sabana: ['eucalipto', 'pino', 'eucalipto', 'sauce'], boyaca: ['sauce', 'pino', 'eucalipto', 'sauce'] } as const)[p.biomaEn(mx)][i & 3];
      p.arbol(c, cerca(mx), y + 2, tipo, i);
    }
    const luz = noche || fiesta;
    const son = Math.max(0, 1.6 - this.hace('campana'));
    const inicio = cerca(SALIDA);
    if (seVe(inicio, 420)) {
      [-150, -88, 214, 276].forEach((d, i) => p.vecina(c, 'ibague', i, inicio + d, y + 2, luz));
      p.concha(c, inicio + 36, y + 2);
    }
    PARADAS.forEach((q, i) => {
      const x = cerca(q.x);
      if (!seVe(x, 420)) return;
      const { lugar } = q;
      [-206, -144].forEach((d, k) => p.vecina(c, lugar, k, x + d, y + 2, luz));
      if (lugar !== 'chiquinquira') [84, 146, 208].forEach((d, k) => p.vecina(c, lugar, k + 3, x + d, y + 2, luz));
      if (lugar === 'raquira') { p.vasijas(c, x + 84, y + 3); zona('olla', x + 84, y - 46, 92, 48); }
      if (lugar === 'leyva') p.pila(c, x + 176, y + 4, t);
      if (lugar === 'ibague') p.concha(c, x + 262, y + 2);
      if (lugar === 'pueblito') p.arco(c, x - 330, y + 2);
      if (lugar === 'chiquinquira') {
        p.basilica(c, x + 88, y + 2, luz, son);
        zona('campana', x + 94, y - 176, 138, 110);
        p.vecina(c, lugar, 2, x + 250, y + 2, luz);
        p.arbol(c, x + 336, y + 2, 'palma', 1);
      }
      p.casa(c, lugar, q.dia, x, y + 2 - brinca(i + 2), { lista: paradas[i].abierta, ganada: paradas[i].ganada, abre: this.puertas[i], regalo: paradas[i].regalo }, t, this.fotos[i]?.naturalWidth ? this.fotos[i] : undefined);
    });
    OCOBOS.forEach((mx, i) => {
      const x = cerca(mx);
      if (!seVe(x)) return;
      p.arbol(c, x, y + 3, 'ocobo', i + 1);
      zona('ocobo', x - 32, y - 82, 64, 84);
    });
    [1560, 1650, 1740, 2900, 2990, 4300, 5560, 6900, 7000].forEach((mx, i) => {
      const x = cerca(mx);
      if (!seVe(x)) return;
      const muu = this.hace('vaca');
      p.vaca(c, x, y + 6, t + i, muu < 0.6 ? Math.abs(Math.sin(muu * 10)) * 9 : brinca(i));
      zona('vaca', x, y - 26, 48, 32);
    });
    PUENTES.map(cerca).filter((x) => seVe(x, 220)).forEach((x) => p.armazon(c, x - 3, y + 6, 180));

    if (noche) {
      c.globalCompositeOperation = 'multiply';
      rect(c, fiesta ? '#b3baf0' : '#8d95d8', 0, y - 178, w, 190);
      c.globalCompositeOperation = 'source-over';
    }

    /* andén, carretera y la orilla de acá */
    rect(c, cae(c, y + 2, y + 9, noche ? '#8d90b4' : '#d9d0be', noche ? '#6d7096' : '#a99f8c'), 0, y + 2, w, 7);
    rect(c, cae(c, y + 9, y + 50, noche ? '#34385a' : '#5b6072', noche ? '#232640' : '#454959'), 0, y + 9, w, 41);
    for (let i = Math.floor(cam / 7); i * 7 < cam + w; i++) rect(c, 'rgba(255,255,255,.055)', cerca(i * 7), y + 11 + ruido(i) * 36, 2, 1);
    for (let i = Math.floor(cam / 46) - 1; i * 46 < cam + w; i++) rect(c, noche ? '#d3ae45' : '#ffd54a', cerca(i * 46), y + 28, 24, 3);
    const orilla = y + 50;
    rect(c, noche ? cae(c, orilla, h, '#24503c', '#132c22') : cae(c, orilla, h, pasto.pasto, pasto.hoja), 0, orilla, w, h - orilla);
    for (let i = Math.floor(cam / 3); i * 3 < cam + w; i++) {
      const flor = i % 13 === 0;
      rect(c, flor ? (noche ? '#a06a90' : '#f7a8c4') : noche ? '#336a4e' : i % 2 ? '#93c264' : '#5b8c3a', cerca(i * 3), orilla + 2 + ruido(i) * (h - orilla - 8), flor ? 2 : 1, flor ? 2 : 2 + (i % 3));
    }
    PUENTES.map(cerca).filter((x) => seVe(x, 220)).forEach((x) => p.puente(c, x, orilla - 2, 180, t));

    PARADAS.forEach((q, i) => {
      const x = cerca(peajeDe(q));
      if (seVe(x)) p.peaje(c, x, y + 2, this.talanqueras[i], this.estado.cuenta, luz);
    });

    /* el carro y ellos dos */
    const cx = cerca(this.x);
    const cy = y + 44;
    const afuera = this.abajo;
    if (noche) {
      c.globalAlpha = 0.07;
      for (let i = 0; i < 90; i += 2) rect(c, '#fff3b0', cx + LARGO + i, cy - 27 - i * 0.1, 90 - i, 10 + i * 0.3);
      c.globalAlpha = 1;
    }
    const caminan = () => {
      if (!afuera || afuera.p >= 0.96) return;
      const meta = cerca(PARADAS[afuera.i].x);
      const de = cx + 92;
      const k = Math.min(1, afuera.p / 0.78);
      const paso = k < 1 && k > 0 ? t * 9 : 0;
      const gx = de + (meta - 14 - de) * k;
      const gy = y + 20 - k * 12;
      // El 25 él camina solo hasta la puerta; de ahí en adelante, los dos.
      if (juntos) persona(c, 'ella', gx + 14, gy, paso ? paso + 1.4 : 0);
      persona(c, 'el', gx - (juntos ? 12 : 0), gy, paso);
    };
    caminan();
    const falta = this.coge - t;
    const tiembla = falta > 0 && falta < COGE ? Math.round(Math.sin(t * 46) * 0.8) : 0;
    this.humo(c, cx - 1, cy - 7, -falta);
    const rebote = tiembla || (Math.abs(this.v) > 30 && Math.sin(t * 15) > 0.6 ? 1 : fiesta ? brinca(9) : 0);
    const beso = this.corazones > 0 && t - this.corazones < 1.7;
    carro(c, cx, cy, { giro: this.giro, salto: rebote, el: !afuera, ella: !afuera && juntos, regalos: this.estado.regalos, noche, besito: beso });
    zona('pareja', cx + 20, cy - 62, 84, 60);
    if (!afuera && !juntos) this.pensando(c, cx + 146, cy - 68 + Math.sin(t * 1.8) * 1.5);
    if (this.pitando || t - this.pito < 0.4) [0, 1, 2].forEach((i) => { c.strokeStyle = `rgba(255,255,255,${0.9 - i * 0.22})`; c.lineWidth = 2; c.beginPath(); c.arc(cx + LARGO - 2, cy - 25, 9 + i * 6 + (this.pitando ? Math.abs(Math.sin(t * 22 + i)) * 3 : 0), -0.7, 0.7); c.stroke(); });
    if (beso) for (let i = 0; i < 4; i++) {
      const a = (t - this.corazones) * 34 + i * 7;
      if (a < 58) this.corazon(c, cx + 64 + i * 9 + Math.sin(t * 5 + i) * 4, cy - 66 - a, 3 + (i % 2));
    }
    const caen = this.hace('ocobo');
    if (caen < 2) OCOBOS.filter((mx) => seVe(cerca(mx))).forEach((mx) => {
      for (let i = 0; i < 22; i++) ovalo(c, i % 2 ? '#f59ac3' : '#ffd6e8', cerca(mx) - 28 + ruido(i) * 56 + Math.sin(t * 3 + i) * 5, y - 74 + ruido(i * 3) * 30 + caen * (30 + (i % 5) * 9), 2.2, 1.4);
    });
    const rota = this.hace('olla');
    if (rota < 1.1) for (let i = 0; i < 24; i++) rect(c, i % 2 ? '#b85c34' : '#e08a58', cerca(PARADAS[1].x) + 130 + Math.cos(i * 1.7) * rota * 70, y - 22 + Math.sin(i * 2.3) * rota * 30 + rota * rota * 60, 4, 3);
    PARADAS.forEach((q, i) => {
      const x = cerca(peajeDe(q));
      if (seVe(x)) p.talanquera(c, x, y + 46, this.talanqueras[i], luz);
    });
  }

  /** La bocanada del exosto cuando coge. */
  private humo(c: Lapiz, x: number, y: number, hace: number) {
    if (hace < 0 || hace > 2.2) return;
    for (let i = 0; i < 7; i++) {
      const edad = hace - i * 0.13;
      if (edad <= 0 || edad > 1.3) continue;
      c.globalAlpha = 0.42 * (1 - edad / 1.3);
      ovalo(c, i % 2 ? '#dfe3ea' : '#b9c0cc', x - edad * 26 - ruido(i) * 6, y - edad * 15 - ruido(i * 3) * 5, 3 + edad * 8, 2.5 + edad * 6);
    }
    c.globalAlpha = 1;
  }

  /** El globito de lo que va pensando: ella. */
  private pensando(c: Lapiz, x: number, y: number) {
    [[-31, 17, 2], [-24, 12, 3.2]].forEach(([a, b, r]) => { ovalo(c, '#181d4d', x + a, y + b, r + 1); ovalo(c, '#fffaf0', x + a, y + b, r); });
    ovalo(c, '#181d4d', x, y, 20, 19);
    ovalo(c, '#fffaf0', x, y, 18.8, 17.8);
    c.save();
    c.beginPath();
    c.ellipse(x, y, 16.5, 15.5, 0, 0, Math.PI * 2);
    c.clip();
    rect(c, cae(c, y - 16, y + 16, '#ffd3e0', '#ff9fc0'), x - 18, y - 17, 36, 34);
    rect(c, '#86a483', x - 9, y + 10, 18, 8);
    cara(c, 'ella', x, y + 13, 0, 27);
    c.restore();
    this.corazon(c, x + 15, y - 14, 4);
  }

  private corazon(c: Lapiz, x: number, y: number, r: number) {
    c.fillStyle = '#ff5a7e';
    c.beginPath();
    c.moveTo(x, y + r);
    c.bezierCurveTo(x - r * 2.2, y - r * 0.4, x - r, y - r * 1.9, x, y - r * 0.6);
    c.bezierCurveTo(x + r, y - r * 1.9, x + r * 2.2, y - r * 0.4, x, y + r);
    c.fill();
  }
}
