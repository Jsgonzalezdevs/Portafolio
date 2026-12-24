import { useEffect, useRef } from 'react';
import { escribirGuion, esFigura, POSE, VOLCANES, type Guion, type Tipo, type Tiro } from './guion';
import { callarPolvora, grabarPolvora, modoEspectaculo, programar } from './sonido';

// La pólvora de medianoche, en tiras de papel como el resto del barrio: sin
// destellos de pantalla completa, solo trazos de color que se abren y se caen.
//
// Aquí solo se dibuja. Qué estalla, cuándo y con qué sonido lo dice guion.ts; el
// sonido se agenda un poco antes con el reloj del audio y el dibujo sigue el tiempo
// real, así que un cuadro lento no los desacomoda.

interface Chispa {
  x: number; y: number; vx: number; vy: number;
  edad: number; dura: number;
  color: string; grosor: number; cola: number;
  peso: number; freno: number;
  /** Las chispas que escriben vuelan hasta su punto, esperan y luego caen. */
  letra?: { x0: number; y0: number; x: number; y: number };
}
interface Fogonazo { x: number; y: number; r: number; edad: number; color: string }

const VIVOS = ['#ffd23f', '#ff5a4e', '#4ee0c1', '#ff7fb6', '#6fb1ff', '#fffaf0', '#ff8a2a'];
const uno = <T,>(lista: T[]) => lista[Math.floor(Math.random() * lista.length)];
const entre = (a: number, b: number) => a + Math.random() * (b - a);

/** La imagen de Stitch que Julián ya usa en sus otras páginas. */
const IMAGEN = '/ellayyo/stitch/stitch-transparent.png';
/** Con cuánta anticipación se agendan los sonidos, en segundos. */
const ADELANTO = 0.7;
/** Un hueco más largo que esto es que la página estuvo tapada: el show se pausa. */
const PAUSA = 0.5;

/**
 * Pasa la imagen por una malla de puntos, como si cada uno fuera una chispa
 * encendida, y le deja el dibujo tenue por debajo para que se reconozca bien.
 */
function encender(img: HTMLImageElement, ancho: number, alto: number, nitidez: number, fase: number) {
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.ceil(ancho * nitidez);
  lienzo.height = Math.ceil(alto * nitidez);
  const c = lienzo.getContext('2d');
  if (!c) return null;
  c.scale(nitidez, nitidez);
  const paso = Math.max(3.6, ancho / 92);
  c.beginPath();
  for (let fila = 0; fila * paso * 0.87 < alto; fila++) {
    const y = fila * paso * 0.87;
    for (let x = fila % 2 ? paso / 2 : 0; x < ancho; x += paso) {
      const r = paso * (0.4 + 0.13 * Math.sin(x * 0.9 + y * 1.7 + fase));
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, Math.PI * 2);
    }
  }
  c.fill();
  c.globalCompositeOperation = 'source-in';
  c.drawImage(img, 0, 0, ancho, alto);
  c.globalCompositeOperation = 'destination-over';
  c.globalAlpha = 0.5;
  c.drawImage(img, 0, 0, ancho, alto);
  return lienzo;
}

/** Los puntos que dibujan una palabra, medidos desde su centro. */
function puntosDe(texto: string, ancho: number) {
  const lienzo = document.createElement('canvas');
  const c = lienzo.getContext('2d', { willReadFrequently: true });
  if (!c) return [];
  c.font = '100px Ranchers, sans-serif';
  const cuerpo = Math.min(230, (100 * ancho) / c.measureText(texto).width);
  lienzo.width = Math.ceil(ancho) + 20;
  lienzo.height = Math.ceil(cuerpo * 1.4);
  c.font = `${cuerpo}px Ranchers, sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(texto, lienzo.width / 2, lienzo.height / 2);
  const { data } = c.getImageData(0, 0, lienzo.width, lienzo.height);
  const paso = Math.max(5, cuerpo / 19);
  const puntos: [number, number][] = [];
  for (let fila = 0; fila * paso * 0.87 < lienzo.height; fila++) {
    const y = fila * paso * 0.87;
    for (let x = fila % 2 ? paso / 2 : 0; x < lienzo.width; x += paso) {
      if (data[(Math.floor(y) * lienzo.width + Math.floor(x)) * 4 + 3] > 130) puntos.push([x - lienzo.width / 2, y - lienzo.height / 2]);
    }
  }
  return puntos;
}

/** Sin `guion` es el show completo de medianoche. Con uno, solo lo que diga ese guion. */
export function Polvora({ onFin, guion }: { onFin: () => void; guion?: Guion }) {
  const pedido = useRef(guion);
  const ref = useRef<HTMLCanvasElement>(null);
  const fin = useRef(onFin);
  useEffect(() => { fin.current = onFin; });

  useEffect(() => {
    const lienzo = ref.current!;
    const completo = !pedido.current;
    // En la capa de arriba, para que también se vea si está adentro de una casa.
    if (lienzo.showPopover && !lienzo.matches(':popover-open')) lienzo.showPopover();
    const c = matchMedia('(prefers-reduced-motion: reduce)').matches ? null : lienzo.getContext('2d');
    if (!c) {
      const t = window.setTimeout(() => fin.current(), completo ? 9000 : 0);
      return () => window.clearTimeout(t);
    }

    let w = 0;
    let h = 0;
    let e = 1;
    const nitidez = Math.min(devicePixelRatio || 1, 1.75);
    const medir = () => {
      w = innerWidth;
      h = innerHeight;
      e = Math.max(0.8, Math.min(1.8, Math.min(w, h) / 430));
      lienzo.width = w * nitidez;
      lienzo.height = h * nitidez;
      c.setTransform(nitidez, 0, 0, nitidez, 0, 0);
    };
    medir();
    window.addEventListener('resize', medir);
    modoEspectaculo(true);
    void grabarPolvora();

    const { tiros, golpes } = pedido.current ?? escribirGuion();
    const lleva = (tipo: Tipo) => tiros.some((t) => t.tipo === tipo);
    let subiendo: Tiro[] = [];
    let chispas: Chispa[] = [];
    let fogonazos: Fogonazo[] = [];
    let figura: { cuadros: HTMLCanvasElement[]; x: number; y: number; ancho: number; alto: number; desde: number } | null = null;
    let sombra = 0;

    /* ---- el reloj del show ---- */
    let base = performance.now();
    let sonado = 0;
    let dibujado = 0;
    const ahora = () => (performance.now() - base) / 1000;
    const agendar = () => {
      if (document.hidden) return;
      const t = ahora();
      while (sonado < golpes.length && golpes[sonado].t < t + ADELANTO) {
        programar(golpes[sonado], golpes[sonado].t - t);
        sonado++;
      }
    };
    /** Vuelve al segundo `t` después de una pausa, sin sonidos regados. */
    const retomar = (t: number) => {
      callarPolvora();
      base = performance.now() - t * 1000;
      sonado = golpes.findIndex((g) => g.t >= t);
      if (sonado < 0) sonado = golpes.length;
    };

    /* ---- lo que tarda en armarse se deja listo antes de su turno ---- */
    const palabras: Partial<Record<Tipo, [number, number][]>> = {};
    let cuadros: HTMLCanvasElement[] = [];
    let anchoImagen = 0;
    let altoImagen = 0;
    const img = new Image();
    const alistarImagen = () => {
      if (!img.naturalWidth) return;
      altoImagen = Math.min(h * 0.56, w * 0.98, 620);
      anchoImagen = (altoImagen * img.naturalWidth) / img.naturalHeight;
      cuadros = [0, 2.1, 4.2].map((f) => encender(img, anchoImagen, altoImagen, nitidez, f)).filter((q) => q !== null);
    };
    img.onload = alistarImagen;
    if (lleva('imagen')) img.src = IMAGEN;
    const alistarPalabras = () => {
      const ancho = Math.min(w * 0.86, 900);
      if (lleva('11:11')) palabras['11:11'] = puntosDe('11:11', ancho);
      if (lleva('Te amo')) palabras['Te amo'] = puntosDe('Te amo', ancho);
    };
    if (document.fonts) document.fonts.load('100px Ranchers', 'Te amo 11:11').then(alistarPalabras, alistarPalabras);
    else alistarPalabras();

    /* ---- los estallidos ---- */
    const chispa = (x: number, y: number, a: number, v: number, extra: Partial<Chispa>) => {
      // Salen rápido y se frenan pronto: el golpe se ve en el mismo instante en que suena.
      chispas.push({ x, y, vx: Math.cos(a) * v * e, vy: Math.sin(a) * v * e, edad: 0, dura: entre(1.1, 1.6), color: '#ffd23f', grosor: 4.5, cola: 0.07, peso: 110, freno: 3, ...extra });
    };
    const estallar = (tiro: Tiro) => {
      const x = tiro.x * w;
      const y = tiro.y * h;
      const color = uno(VIVOS);
      const otro = uno(VIVOS.filter((v) => v !== color));
      const giro = Math.random() * 6;
      const vuelta = (n: number, f: (a: number, i: number) => void) => { for (let i = 0; i < n; i++) f(giro + (i / n) * Math.PI * 2, i); };
      let tipo = tiro.tipo;
      if (tipo === 'imagen' && !cuadros.length) tipo = 'corazon'; // no alcanzó a cargar
      fogonazos.push({ x, y, r: (esFigura(tipo) ? 74 : 46) * e, edad: 0, color: esFigura(tipo) ? '#ffd23f' : '#fffaf0' });

      if (tipo === 'imagen') {
        figura = { cuadros, x: w / 2 - anchoImagen / 2, y: h * 0.43 - altoImagen / 2, ancho: anchoImagen, alto: altoImagen, desde: tiro.estalla };
        vuelta(90, (a, i) => chispa(x, y, a, entre(620, 820), { color: ['#6fb1ff', '#ff7fb6', '#ffd23f'][i % 3], cola: 0.06, grosor: 5 }));
      } else if (tipo === '11:11' || tipo === 'Te amo') {
        (palabras[tipo] ?? []).forEach(([px, py], i) => {
          chispa(x, y, 0, 0, { dura: 5.2 + Math.random() * 0.8, grosor: Math.max(4.6, Math.min(10, w / 78)), color: tipo === 'Te amo' ? VIVOS[Math.floor((px / w + 0.5) * 6.9)] ?? VIVOS[0] : i % 7 ? '#ffd23f' : '#fffaf0', letra: { x0: x, y0: y, x: w / 2 + px, y: y + py } });
        });
      } else if (tipo === 'corazon') {
        for (let i = 0; i < 58; i++) {
          const t = (i / 58) * Math.PI * 2;
          const hx = 16 * Math.sin(t) ** 3;
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          chispa(x, y, Math.atan2(hy, hx), Math.hypot(hx, hy) * 26, { color: i % 2 ? '#ff5a4e' : '#ff7fb6', peso: 40, dura: 2, cola: 0.06, grosor: 7 });
        }
      } else if (tipo === 'flor') {
        vuelta(70, (a, i) => chispa(x, y, a, 520 * (0.3 + 0.7 * Math.abs(Math.cos(2.5 * (a - giro)))), { color: i % 3 ? '#ff7fb6' : '#fffaf0', dura: entre(1.4, 1.7), peso: 60, grosor: 5.5 }));
        vuelta(14, (a) => chispa(x, y, a, 115, { color: '#ffd23f', grosor: 6, peso: 60 }));
      } else if (tipo === 'sauce') {
        vuelta(52, (a) => chispa(x, y, a, entre(210, 440), { color: Math.random() < 0.8 ? '#ffd23f' : '#fffaf0', dura: entre(2, 2.7), peso: 190, freno: 2.2, cola: 0.13, grosor: 3 }));
      } else {
        vuelta(44, (a) => chispa(x, y, a, entre(510, 600), { color, grosor: 5 }));
        vuelta(34, (a) => chispa(x, y, a + 0.07, entre(330, 420), { color }));
        vuelta(24, (a) => chispa(x, y, a + 0.1, entre(170, 245), { color: otro, grosor: 6 }));
        vuelta(18, (a) => chispa(x, y, a, entre(560, 700), { color: '#fffaf0', cola: 0.02, dura: entre(1.5, 2), grosor: 4 }));
      }
      if (import.meta.env.DEV) performance.mark('estallido', { detail: tiro.estalla });
    };

    const volcan = (dt: number) => {
      const calle = document.querySelector('.carton')?.getBoundingClientRect();
      if (!calle) return;
      const y = calle.top + calle.height * 0.955;
      if (y > h + 60 || y < 0) return;
      [0.09, 0.36, 0.64, 0.91].forEach((f) => {
        for (let n = dt * 44; n > Math.random(); n--) chispa(calle.left + calle.width * f, y, -Math.PI / 2 + entre(-0.24, 0.24), entre(260, 470), { color: uno(['#ffd23f', '#ffd23f', '#fffaf0', '#ff7fb6']), dura: entre(0.7, 1.1), peso: 620, freno: 0.5, cola: 0.045, grosor: 3.4 });
      });
    };

    /* ---- cuadro por cuadro ---- */
    let antes = ahora();
    let cuadro = 0;
    const pintar = () => {
      let t = ahora();
      if (t - antes > PAUSA) {
        retomar(antes);
        t = antes;
      }
      const dt = Math.min(0.1, t - antes);
      antes = t;
      agendar();

      while (dibujado < tiros.length && tiros[dibujado].estalla - tiros[dibujado].dura <= t) subiendo.push(tiros[dibujado++]);
      if (completo && VOLCANES.some(([a, b]) => t > a && t < b)) volcan(dt);
      c.clearRect(0, 0, w, h);

      // Cuando el cielo dibuja algo, el barrio se oscurece un momento para que se vea.
      const pose = figura ? t - figura.desde : 0;
      const dibuja = (figura && pose < POSE - 0.4) || chispas.some((s) => s.letra && s.edad < 3.3);
      sombra += ((dibuja ? 0.86 : 0) - sombra) * Math.min(1, dt * 6);
      if (sombra > 0.01) {
        c.fillStyle = `rgba(12, 17, 74, ${sombra})`;
        c.fillRect(0, 0, w, h);
      }

      subiendo = subiendo.filter((v) => {
        if (t >= v.estalla) {
          estallar(v);
          return false;
        }
        const sube = 1 - ((v.estalla - t) / v.dura) ** 2;
        const x = (v.x0 + (v.x - v.x0) * sube) * w;
        const y = h + 20 + (v.y * h - h - 20) * sube;
        c.fillStyle = '#fffaf0';
        c.fillRect(x - 2.5, y - 9, 5, 16);
        for (let n = dt * 60; n > Math.random(); n--) chispa(x, y + 10, Math.PI / 2 + entre(-0.4, 0.4), entre(20, 70), { dura: entre(0.25, 0.5), grosor: 3, freno: 1.7 });
        return true;
      });

      if (figura) {
        const f = figura;
        const abre = 1 - (1 - Math.min(1, pose / 0.6)) ** 3;
        const seVa = Math.max(0, (pose - POSE) / 0.9);
        // Se destapa desde el centro, titila mientras posa y se deshace en chispas.
        c.save();
        c.globalAlpha = Math.max(0, 1 - seVa);
        c.beginPath();
        c.arc(f.x + f.ancho / 2, f.y + f.alto / 2, Math.hypot(f.ancho, f.alto) * 0.52 * abre, 0, Math.PI * 2);
        c.clip();
        c.drawImage(f.cuadros[Math.floor(pose * 7) % f.cuadros.length], f.x, f.y, f.ancho, f.alto);
        c.restore();
        if (pose > 0.4 && pose < POSE) {
          for (let n = dt * 75; n > Math.random(); n--) {
            const a = Math.random() * Math.PI * 2;
            chispa(f.x + f.ancho / 2 + Math.cos(a) * f.ancho * 0.54, f.y + f.alto / 2 + Math.sin(a) * f.alto * 0.52, a, entre(150, 380), { color: uno(['#ffd23f', '#ffd23f', '#6fb1ff', '#ff7fb6', '#fffaf0']), dura: entre(0.6, 1.1), cola: 0.1 });
          }
        }
        if (seVa > 0) for (let n = dt * 300; n > Math.random(); n--) chispa(f.x + entre(0.15, 0.85) * f.ancho, f.y + entre(0.1, 0.9) * f.alto, entre(0, 6.28), entre(20, 180), { color: uno(['#6fb1ff', '#6fb1ff', '#ff7fb6', '#ffd23f']), dura: entre(1, 1.8), peso: 200 });
        if (seVa >= 1) figura = null;
      }

      // El fogonazo: una estrella de papel que marca el golpe y se encoge enseguida.
      fogonazos = fogonazos.filter((f) => {
        f.edad += dt;
        const p = f.edad / 0.24;
        if (p >= 1) return false;
        const r = f.r * (p < 0.3 ? 0.7 + p : 1 - (p - 0.3) / 0.7);
        c.fillStyle = f.color;
        c.beginPath();
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          const d = i % 2 ? r * 0.42 : r;
          c.lineTo(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d);
        }
        c.fill();
        return true;
      });

      chispas = chispas.filter((s) => {
        s.edad += dt;
        if (s.edad >= s.dura) return false;
        c.strokeStyle = s.color;
        c.fillStyle = s.color;
        if (s.letra && s.edad < 3.4) {
          const p = 1 - (1 - Math.min(1, s.edad / 0.5)) ** 3;
          s.x = s.letra.x0 + (s.letra.x - s.letra.x0) * p;
          s.y = s.letra.y0 + (s.letra.y - s.letra.y0) * p;
          c.beginPath();
          c.arc(s.x, s.y, (s.grosor / 2) * (1 + 0.25 * Math.sin(s.edad * 7 + s.letra.x)), 0, Math.PI * 2);
          c.fill();
          if (s.edad + dt >= 3.4) { s.vx = entre(-50, 50); s.vy = entre(-60, 30); s.peso = 190; s.freno = 0.3; s.cola = 0.06; }
          return true;
        }
        const roce = Math.exp(-s.freno * dt);
        s.vx *= roce;
        s.vy = s.vy * roce + s.peso * e * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        c.lineWidth = Math.max(0.4, s.grosor * Math.min(1, 0.5 + s.edad * 6) * (1 - (s.edad / s.dura) ** 2));
        // La cola crece desde el centro: recién nacida no puede ser más larga que su recorrido.
        const cola = Math.min(s.cola, s.edad * 0.55);
        c.beginPath();
        c.moveTo(s.x - s.vx * cola, s.y - s.vy * cola - 1);
        c.lineTo(s.x, s.y);
        c.stroke();
        return true;
      });

      if (dibujado === tiros.length && !subiendo.length && !chispas.length && !figura) return fin.current();
      cuadro = requestAnimationFrame(seguro);
    };
    // Si un cuadro falla, se apaga el show y la página sigue como si nada.
    const seguro = () => {
      try {
        pintar();
      } catch (error) {
        console.error('Navidad:', error);
        fin.current();
      }
    };
    cuadro = requestAnimationFrame(seguro);
    // Respaldo: aunque la pantalla se trabe, los sonidos se siguen agendando a tiempo.
    const respaldo = window.setInterval(agendar, 150);

    return () => {
      cancelAnimationFrame(cuadro);
      window.clearInterval(respaldo);
      window.removeEventListener('resize', medir);
      img.onload = null;
      // Los voladores sueltos dejan que su trueno termine de sonar.
      if (completo) callarPolvora();
      modoEspectaculo(false);
    };
  }, []);

  return <canvas ref={ref} className="polvora-lienzo" popover="manual" aria-hidden="true" />;
}
