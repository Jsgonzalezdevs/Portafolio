import { cae, forma, guardado, letrero, ovalo, raya, rect, ruido, tono, type Lapiz } from './pixel';

// Lo que se ve por la ventana. `y` es siempre el piso: todo crece hacia arriba desde ahí.
// Las fachadas, los árboles y los monumentos se dibujan una vez y quedan guardados.

export type Bioma = 'boyaca' | 'sabana' | 'tolima';
/** De Ibagué se sube por la sabana hasta Boyacá, y al final se baja otra vez al Tolima. */
export const biomaEn = (x: number): Bioma => (x < 760 ? 'tolima' : x < 1700 ? 'sabana' : x < 6700 ? 'boyaca' : x < 7540 ? 'sabana' : 'tolima');
export type Lugar = 'chiquinquira' | 'raquira' | 'leyva' | 'pueblito' | 'ibague';
export const TIERRA: Record<Bioma, { pasto: string; hoja: string; campos: string[] }> = {
  boyaca: { pasto: '#6fa046', hoja: '#4d7a33', campos: ['#7fae4c', '#a9bf58', '#5f9446', '#c9bf66', '#8bb75a', '#b58f56'] },
  sabana: { pasto: '#5d9a52', hoja: '#3f7540', campos: ['#6aa357', '#5a9450', '#86b266', '#4f8a4c'] },
  tolima: { pasto: '#79a83c', hoja: '#54802c', campos: ['#83b244', '#a8bd4a', '#6a9f42', '#92b84e'] },
};

/** Pega algo guardado con su esquina de abajo a la izquierda en (x, y). */
const pega = (c: Lapiz, l: HTMLCanvasElement, x: number, y: number) => c.drawImage(l, Math.round(x), Math.round(y - l.height));

/* ---------- árboles ---------- */
type Arbol = 'ocobo' | 'eucalipto' | 'pino' | 'palma' | 'sauce';
export function arbol(c: Lapiz, x: number, y: number, tipo: Arbol, s = 1) {
  const v = Math.abs(s) % 3;
  const l = guardado(`${tipo}${v}`, 84, 100, (d) => {
    const n = (i: number) => ruido(i + v * 97);
    const px = 42;
    const py = 98;
    ovalo(d, 'rgba(10,20,20,.22)', px, py, 24, 3);
    if (tipo === 'palma') {
      for (let i = 0; i < 70; i++) rect(d, i % 5 ? tono('#a87c50', (i % 3) * 0.08) : '#7b5633', px - 2 + Math.sin(i / 24) * 4, py - i, 5, 1);
      for (let h = 0; h < 11; h++) {
        const a = -Math.PI + (h / 10) * Math.PI + (n(h) - 0.5) * 0.2;
        for (let k = 0; k < 28; k++) {
          const hx = px + 2 + Math.cos(a) * k;
          const hy = py - 70 + Math.sin(a) * k * 0.75 + (k * k) / 42;
          rect(d, k % 3 ? tono('#3f8f45', h % 2 ? 0.12 : -0.08) : '#2d6f38', hx, hy, 2, 3 + (k < 20 ? 2 : 0));
        }
      }
      return;
    }
    if (tipo === 'pino') {
      rect(d, '#6a4a30', px - 2, py - 14, 5, 14);
      for (let i = 0; i < 6; i++) {
        const w = 27 - i * 4;
        const b = py - 9 - i * 13;
        forma(d, cae(d, b - 20, b, '#4d9466', '#235a3f'), [[px - w, b], [px, b - 21], [px + w, b]]);
        for (let k = 0; k < w; k += 3) rect(d, k % 2 ? '#6bb07f' : '#1f5038', px - w + k * 2 + n(i * 9 + k) * 2, b - 2 - n(k) * 5, 2, 2);
      }
      return;
    }
    const alto = tipo === 'eucalipto' ? 62 : 34;
    forma(d, cae(d, py - alto, py, '#8a684c', '#573b28'), [[px - 4, py], [px - 2, py - alto], [px + 2, py - alto], [px + 5, py]]);
    if (tipo !== 'eucalipto') { raya(d, '#6a4a34', [[px, py - 22], [px - 14, py - 42]], 3); raya(d, '#6a4a34', [[px, py - 24], [px + 15, py - 44]], 3); }
    const [os, md, cl, br] = { ocobo: ['#b03a74', '#dc5f9b', '#f59ac3', '#ffd6e8'], eucalipto: ['#4f7f66', '#6f9f83', '#9cc3a6', '#c8dfc9'], sauce: ['#3d6e2c', '#5d9440', '#88b957', '#b6d67c'] }[tipo];
    const cy = tipo === 'eucalipto' ? py - 72 : py - 55;
    const rx = tipo === 'eucalipto' ? 14 : 30;
    const ry = tipo === 'eucalipto' ? 25 : 22;
    for (let i = 0; i < 11; i++) ovalo(d, os, px + Math.cos(i * 2.4) * rx * 0.62, cy + 5 + Math.sin(i * 2.4) * ry * 0.6, rx * 0.42, ry * 0.42);
    for (let i = 0; i < 380; i++) {
      const a = n(i) * Math.PI * 2;
      const r = Math.sqrt(n(i * 3 + 1));
      const hx = Math.cos(a) * r * rx;
      const hy = Math.sin(a) * r * ry;
      const luz = -hx * 0.6 - hy + (n(i * 7) - 0.5) * 22;
      ovalo(d, luz > 17 ? br : luz > 5 ? cl : luz > -9 ? md : os, px + hx, cy + hy, 1.8 + n(i * 5) * 1.6, 1.4 + n(i * 9));
    }
  });
  pega(c, l, x - 42, y + 2);
}

/* ---------- casas ---------- */
function tejas(c: Lapiz, x: number, y: number, w: number, h: number, barro = '#b9603a') {
  rect(c, cae(c, y, y + h, tono(barro, 0.12), tono(barro, -0.22)), x, y, w, h);
  for (let i = 0; i < w; i += 4) for (let j = 0; j < h; j += 4) {
    const k = ruido(i * 3 + j * 17 + w);
    ovalo(c, tono(barro, (k - 0.45) * 0.4), x + i + 2, y + j + 1.6, 1.9, 2);
    rect(c, 'rgba(60,20,10,.35)', x + i, y + j + 3, 4, 1);
  }
  rect(c, tono(barro, 0.35), x, y, w, 1);
  rect(c, 'rgba(20,10,20,.4)', x, y + h, w, 2);
}
function pared(c: Lapiz, x: number, y: number, w: number, h: number, color: string) {
  rect(c, cae(c, y - h, y, tono(color, 0.1), color, tono(color, -0.1)), x, y - h, w, h);
  for (let i = 0; i < (w * h) / 26; i++) rect(c, ruido(i) > 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(60,30,20,.08)', x + ruido(i * 3 + w) * (w - 2), y - ruido(i * 7 + h) * h, 2, 1);
  rect(c, cae(c, y - h, y - h + 9, 'rgba(30,15,30,.32)', 'rgba(30,15,30,0)'), x, y - h, w, 9);
}
function puertaDe(c: Lapiz, x: number, y: number, w: number, h: number, color: string) {
  rect(c, tono(color, -0.5), x - 2, y - h - 2, w + 4, h + 2);
  rect(c, cae(c, y - h, y, tono(color, 0.16), tono(color, -0.14)), x, y - h, w, h);
  [0.08, 0.4, 0.72].forEach((f) => { rect(c, tono(color, -0.32), x + 2, y - h + h * f, w - 4, h * 0.24); rect(c, tono(color, 0.06), x + 3, y - h + h * f + 1, w - 6, h * 0.24 - 2); });
  rect(c, '#f1cf72', x + w - 4, y - h / 2, 2, 2);
}
export function ventanaDe(c: Lapiz, x: number, y: number, w: number, h: number, marco: string, luz: boolean) {
  rect(c, tono(marco, -0.3), x - 2, y - 2, w + 4, h + 4);
  rect(c, luz ? cae(c, y, y + h, '#fff0b8', '#f2b04a') : cae(c, y, y + h, '#5f7f9f', '#2a3a5c'), x, y, w, h);
  if (!luz) forma(c, 'rgba(255,255,255,.22)', [[x + 1, y + h], [x + w * 0.45, y], [x + w * 0.7, y], [x + w * 0.25, y + h]]);
  rect(c, marco, x + w / 2 - 1, y, 2, h);
  rect(c, marco, x, y + h / 2, w, 1);
  rect(c, tono(marco, 0.2), x - 4, y + h + 2, w + 8, 2);
}
function matera(c: Lapiz, x: number, y: number, w: number, flor = '#e8508f') {
  for (let i = 0; i < w * 1.6; i++) rect(c, i % 3 ? (ruido(i * 5 + x) > 0.4 ? '#5d9440' : '#3d6e2c') : i % 2 ? flor : tono(flor, 0.45), x + ruido(i + x) * w, y - ruido(i * 3 + x) * 6, 2, 2);
}
interface Estilo { pared: string; marco: string; puerta: string; zocalo?: string; balcon?: boolean; flor?: string; h?: number }

/** Una casa de pueblo de relleno, de 60 de ancho. */
export function fachada(c: Lapiz, clave: string, x: number, y: number, luz: boolean, e: Estilo) {
  const h = e.h ?? 62;
  const l = guardado(`${clave}${luz}`, 72, h + 20, (d) => {
    const b = h + 20;
    pared(d, 6, b, 60, h, e.pared);
    rect(d, cae(d, b - 12, b, e.zocalo ?? e.marco, tono(e.zocalo ?? e.marco, -0.25)), 6, b - 12, 60, 12);
    tejas(d, 1, b - h - 14, 70, 14);
    puertaDe(d, 12, b, 15, 31, e.puerta);
    ventanaDe(d, 40, b - (e.balcon ? h - 8 : 37), 17, 18, e.marco, luz);
    if (e.balcon) {
      const by = b - h + 32;
      rect(d, tono(e.marco, -0.2), 34, by + 9, 30, 3);
      for (let i = 0; i < 30; i += 3) rect(d, e.marco, 34 + i, by, 1, 9);
      rect(d, tono(e.marco, 0.15), 34, by - 1, 30, 2);
      matera(d, 35, by + 1, 27, e.flor);
    } else matera(d, 38, b - 14, 20, e.flor);
    rect(d, '#2b2a30', 31, b - 38, 3, 5);
    rect(d, luz ? '#ffe08a' : '#cfd4d8', 31, b - 37, 3, 3);
  });
  pega(c, l, x - 6, y);
}

const FILAS: Record<Lugar, Estilo[]> = {
  raquira: [
    { pared: '#eeb23a', marco: '#a8452b', puerta: '#2f7f86', balcon: true }, { pared: '#3f9f9a', marco: '#f0dfb0', puerta: '#b3412c', h: 70 }, { pared: '#d9604c', marco: '#f2cf5c', puerta: '#33598f', balcon: true, flor: '#ffd23f' },
    { pared: '#7a62b0', marco: '#f3bfd2', puerta: '#e0a42e', h: 68, balcon: true }, { pared: '#82b04c', marco: '#8a3a66', puerta: '#a8452b' }, { pared: '#e58a3c', marco: '#33598f', puerta: '#4f8a4c', h: 66 },
  ],
  leyva: [{ h: 60, balcon: true }, { h: 68 }, { h: 62, balcon: true }, { h: 70, balcon: true }, { h: 60 }, { h: 66, balcon: true }].map((e) => ({ pared: '#f4efe2', marco: '#2f6b4a', puerta: '#2f6b4a', zocalo: '#c9bda4', flor: '#c9367a', ...e })),
  ibague: [
    { pared: '#f3dca4', marco: '#8a3a2b', puerta: '#8a3a2b' }, { pared: '#8fc7bd', marco: '#2a5f5a', puerta: '#7a4a2a', h: 68, balcon: true }, { pared: '#f0a36a', marco: '#6a3a22', puerta: '#2a5f5a', h: 64 },
    { pared: '#efb6cb', marco: '#7a2f55', puerta: '#7a2f55', balcon: true }, { pared: '#f6efdd', marco: '#33598f', puerta: '#33598f', h: 68 }, { pared: '#f3dca4', marco: '#4f7a3a', puerta: '#4f7a3a', h: 62 },
  ],
  pueblito: [
    { pared: '#dd6a58', marco: '#f6e3b0', puerta: '#7a3b1d', h: 58 }, { pared: '#efc83f', marco: '#2f6b4a', puerta: '#2f6b4a', h: 70, balcon: true }, { pared: '#5aa7cc', marco: '#f6efdd', puerta: '#a13d50', h: 62 },
    { pared: '#f6efdd', marco: '#a8452b', puerta: '#a8452b', h: 72, balcon: true }, { pared: '#88b95a', marco: '#7a3b1d', puerta: '#7a3b1d', h: 60 }, { pared: '#e790b6', marco: '#5b3a80', puerta: '#5b3a80', h: 68, balcon: true },
  ],
  chiquinquira: [
    { pared: '#f6efdd', marco: '#7a4a2a', puerta: '#7a4a2a', balcon: true }, { pared: '#f0d9a2', marco: '#2f6b4a', puerta: '#2f6b4a', h: 70, balcon: true }, { pared: '#f6efdd', marco: '#33598f', puerta: '#33598f', h: 64 },
  ],
};
/** Las casas vecinas: `i` es cuál de la fila del pueblo. */
export const vecina = (c: Lapiz, lugar: Lugar, i: number, x: number, y: number, luz: boolean) => fachada(c, `${lugar}-${i}-`, x, y, luz, FILAS[lugar][i % FILAS[lugar].length]);

/* ---------- lo propio de cada pueblo ---------- */
function vasija(c: Lapiz, x: number, y: number, r: number, color: string) {
  ovalo(c, 'rgba(10,10,20,.25)', x, y, r, 2);
  const g = c.createRadialGradient(x - r * 0.4, y - r * 1.3, 1, x, y - r, r * 1.3);
  g.addColorStop(0, tono(color, 0.4)); g.addColorStop(0.5, color); g.addColorStop(1, tono(color, -0.4));
  ovalo(c, g, x, y - r, r, r);
  rect(c, tono(color, -0.15), x - r * 0.55, y - r * 2.15, r * 1.1, 4);
  rect(c, tono(color, 0.25), x - r * 0.7, y - r * 2.3, r * 1.4, 2);
  raya(c, tono(color, -0.35), [[x - r * 0.9, y - r * 1.1], [x + r * 0.9, y - r * 1.1]], 1);
  raya(c, '#f3dcae', [[x - r * 0.95, y - r * 0.85], [x + r * 0.95, y - r * 0.85]], 1);
}
export const vasijas = (c: Lapiz, x: number, y: number) => pega(c, guardado('vasijas', 92, 56, (d) => {
  ([[16, 13, '#c06a3e'], [40, 15, '#cf7c48'], [66, 11, '#b85c34'], [84, 7, '#cf7c48']] as const).forEach(([a, r, k]) => vasija(d, a, 55, r, k));
  vasija(d, 28, 30, 8, '#b85c34');
}), x, y + 2);

export const pila = (c: Lapiz, x: number, y: number, t: number) => {
  pega(c, guardado('pila', 60, 46, (d) => {
    rect(d, cae(d, 34, 46, '#d8cfbc', '#968c7a'), 4, 34, 52, 12);
    rect(d, '#ebe3d2', 2, 32, 56, 3);
    rect(d, cae(d, 12, 32, '#e3dac8', '#a79d8a'), 26, 14, 8, 19);
    ovalo(d, '#d8cfbc', 30, 14, 14, 3.5);
    ovalo(d, '#7fbfd8', 30, 13, 11, 2);
  }), x - 30, y + 1);
  for (let i = 0; i < 12; i++) { const k = (t * 1.6 + i / 12) % 1; rect(c, '#dff4fb', x + (i % 2 ? 1 : -1) * k * 13, y - 34 - Math.sin(k * Math.PI) * 9 + k * 12, 1, 2); }
};

export const concha = (c: Lapiz, x: number, y: number) => pega(c, guardado('concha', 130, 76, (d) => {
  for (let i = 6; i > 0; i--) ovalo(d, i % 2 ? '#f3ecdf' : '#c9bfe0', 65, 72, i * 10.5, i * 11);
  rect(d, cae(d, 66, 76, '#a5774c', '#6a452a'), 0, 67, 130, 9);
  [52, 65, 78].forEach((a) => { rect(d, '#2b2a30', a, 48, 1, 19); ovalo(d, '#2b2a30', a, 47, 2, 2.5); });
}), x, y + 1);

export const arco = (c: Lapiz, x: number, y: number) => pega(c, guardado('arco', 120, 104, (d) => {
  [6, 98].forEach((a) => { pared(d, a, 104, 16, 80, '#f4efe2'); rect(d, '#2f6b4a', a, 92, 16, 12); tejas(d, a - 4, 16, 24, 9); });
  rect(d, cae(d, 28, 46, '#3d8159', '#25563b'), 18, 28, 84, 19);
  rect(d, '#f1cf72', 18, 28, 84, 1); rect(d, '#f1cf72', 18, 46, 84, 1);
  letrero(d, 'Pueblito Boyacense', 60, 38, '#fff6dc', 11, 80);
}), x, y + 1);

/** La basílica: dos torres con campanas y la cúpula atrás. */
export function basilica(c: Lapiz, x: number, y: number, luz: boolean, campana = 0) {
  pega(c, guardado(`basilica${luz}`, 150, 178, (d) => {
    const b = 178;
    const p = '#ecdcb6';
    ovalo(d, cae(d, 40, 96, '#a98a70', '#6b503d'), 75, 82, 27, 30);
    for (let i = -20; i <= 20; i += 8) raya(d, 'rgba(50,30,20,.35)', [[75, 52], [75 + i * 1.2, 84]], 1);
    rect(d, '#e9c04a', 74, 38, 2, 14); rect(d, '#e9c04a', 70, 42, 10, 2);
    pared(d, 34, b, 82, 96, p);
    forma(d, tono(p, -0.06), [[40, 84], [75, 62], [110, 84]]);
    raya(d, tono(p, -0.3), [[38, 84], [75, 61], [112, 84]], 2);
    [8, 104].forEach((a) => {
      pared(d, a, b, 38, 134, p);
      rect(d, 'rgba(90,60,30,.18)', a + 30, b - 134, 8, 134);
      [44, 76, 112].forEach((k) => { rect(d, tono(p, 0.25), a - 2, k + 0, 42, 3); rect(d, tono(p, -0.28), a - 2, k + 3, 42, 1); });
      ovalo(d, cae(d, 20, 46, '#a98a70', '#6b503d'), a + 19, 44, 18, 20);
      rect(d, '#e9c04a', a + 18, 8, 2, 17); rect(d, '#e9c04a', a + 14, 13, 10, 2);
      rect(d, '#3f2e25', a + 11, 53, 16, 20); ovalo(d, '#3f2e25', a + 19, 54, 8, 7);
      ventanaDe(d, a + 13, 86, 12, 19, '#8a6a4a', luz);
      rect(d, tono(p, -0.15), a + 4, 120, 2, 58); rect(d, tono(p, -0.15), a + 32, 120, 2, 58);
    });
    ovalo(d, tono(p, -0.35), 75, 98, 14, 14); ovalo(d, luz ? '#ffd98a' : '#5b86ae', 75, 98, 11, 11);
    for (let i = 0; i < 8; i++) raya(d, tono(p, -0.2), [[75, 98], [75 + Math.cos(i * 0.785) * 12, 98 + Math.sin(i * 0.785) * 12]], 1);
    ([[48, 34], [67, 44], [90, 34]] as const).forEach(([a, h], i) => { const w = i === 1 ? 17 : 13; ovalo(d, tono(p, -0.32), a + w / 2, b - h, w / 2 + 3, 9); puertaDe(d, a, b, w, h, '#6f4527'); });
    [40, 62, 86, 108].forEach((a) => { rect(d, tono(p, 0.22), a, 120, 3, 58); rect(d, tono(p, -0.2), a + 3, 120, 1, 58); });
    rect(d, cae(d, b - 6, b, '#d8cba8', '#a89a78'), 28, b - 6, 94, 6);
  }), x, y + 1);
  const v = Math.sin(campana * 16) * Math.min(3, campana * 3);
  [27, 123].forEach((a) => { ovalo(c, '#e9b949', x + a + v, y - 112, 4.5, 5); rect(c, '#c4922f', x + a - 5 + v, y - 108, 10, 2); });
}

/* ---------- a lo lejos ---------- */
export function bogota(c: Lapiz, x: number, y: number, noche: boolean) {
  pega(c, guardado(`bogota${noche}`, 270, 190, (d) => {
    const b = 190;
    forma(d, cae(d, 40, b, '#58836c', '#3b6354'), [[30, b], [82, 88], [112, 58], [134, 44], [156, 60], [188, 96], [240, b]]);
    for (let i = 0; i < 420; i++) rect(d, ruido(i) > 0.5 ? '#6f9a7c' : '#2f5648', 60 + ruido(i * 3) * 150, 70 + ruido(i * 7) * 120, 3, 2);
    rect(d, '#f4efe2', 124, 32, 22, 13); rect(d, '#f4efe2', 131, 20, 7, 14); forma(d, '#b9603a', [[129, 20], [134.5, 13], [140, 20]]); rect(d, '#b9603a', 122, 30, 26, 3);
    for (let i = 0; i < 24; i++) {
      const h = 26 + ruido(i * 7) * 62;
      const bx = 2 + i * 11;
      const k = ['#8696b4', '#9fadc6', '#6f7fa2', '#b29a90', '#a3a9b8'][i % 5];
      rect(d, cae(d, b - h, b, tono(k, 0.14), tono(k, -0.14)), bx, b - h, 10, h);
      rect(d, 'rgba(255,255,255,.25)', bx, b - h, 1, h);
      for (let v = 4; v < h - 3; v += 5) [2, 5, 8].forEach((a) => rect(d, noche && ruido(i * 13 + v * 3 + a) > 0.42 ? '#ffdc80' : 'rgba(40,55,90,.5)', bx + a - 1, b - h + v, 2, 2));
    }
  }), x - 135, y);
}

/** Cordillera completa y campos, pintados de una vez para todo el viaje. */
export const cordillera = (noche: boolean) => guardado(`cordillera${noche}`, 1500, 150, (c) => {
  for (let k = 0; k < 2; k++) {
    const [a, b] = noche ? (k ? ['#3c4f8a', '#5a6aa6'] : ['#4a5a98', '#6b78b2']) : k ? ['#5f8fa0', '#a9cbd0'] : ['#8db4c6', '#c9dfe4'];
    c.fillStyle = cae(c, 20, 150, a, b);
    c.beginPath(); c.moveTo(0, 150);
    for (let x = 0; x <= 1500; x += 3) c.lineTo(x, 66 + k * 22 - Math.sin(x / (62 + k * 9) + k * 2) * 22 - Math.sin(x / 23 + k) * 8 - ruido(x + k * 31) * 4);
    c.lineTo(1500, 150); c.fill();
    if (k) for (let i = 0; i < 900; i++) { const x = ruido(i) * 1500; rect(c, 'rgba(255,255,255,.1)', x, 100 + ruido(i * 3) * 44, 5 + ruido(i * 5) * 9, 1); }
  }
});
/** El nevado del Tolima, que se asoma al llegar a Ibagué. */
export const nevado = (noche: boolean) => guardado(`nevado${noche}`, 220, 120, (c) => {
  const [a, b] = noche ? ['#6476b4', '#4a5a98'] : ['#9dbccc', '#84a9bb'];
  forma(c, cae(c, 10, 120, a, b), [[0, 120], [58, 58], [92, 20], [108, 12], [126, 18], [156, 54], [220, 120]]);
  forma(c, cae(c, 10, 66, '#ffffff', noche ? '#b9c4ea' : '#dcebf2'), [[62, 54], [92, 20], [108, 12], [126, 18], [152, 50], [143, 46], [136, 60], [126, 47], [116, 66], [105, 48], [94, 62], [84, 47], [74, 58]]);
  forma(c, 'rgba(70,100,140,.18)', [[108, 12], [126, 18], [152, 50], [143, 46], [136, 60], [126, 47], [118, 60]]);
});
export const campos = () => guardado('campos', 3800, 110, (c) => {
  const f = 0.36;
  const cima = (x: number) => 34 - Math.sin(x / 74) * 14 - Math.sin(x / 27) * 4;
  for (let x = 0; x < 3800; x += 1) {
    const b = TIERRA[biomaEn(x / f)];
    const lote = Math.floor((x + Math.sin(x / 40) * 9) / 46);
    const k = b.campos[Math.floor(ruido(lote * 5 + 2) * b.campos.length)];
    const k2 = b.campos[Math.floor(ruido(lote * 9 + 4) * b.campos.length)];
    const y = cima(x);
    const corte = y + 26 + Math.sin(x / 31) * 5;
    rect(c, tono(k, 0.12), x, y, 1, corte - y);
    rect(c, k2, x, corte, 1, 110 - corte);
    if ((x + lote) % 5 === 0) rect(c, 'rgba(40,60,20,.16)', x, corte + 2, 1, 80);
  }
  for (let i = 0; i < 620; i++) {
    const x = ruido(i) * 3790;
    const y = cima(x) + 2 + ruido(i * 3) * 62;
    const h = TIERRA[biomaEn(x / f)].hoja;
    const r = 2 + ruido(i * 7) * 3.4;
    ovalo(c, tono(h, -0.2), x + 1, y + 1, r, r * 0.8); ovalo(c, h, x, y, r, r * 0.8); ovalo(c, tono(h, 0.25), x - r * 0.3, y - r * 0.3, r * 0.45, r * 0.35);
  }
  for (let i = 0; i < 26; i++) {
    const x = 40 + ruido(i * 11) * 3700;
    const y = cima(x) + 22 + ruido(i * 13) * 26;
    rect(c, '#f6f1e4', x, y, 13, 8); forma(c, '#b05a38', [[x - 2, y], [x + 3, y - 5], [x + 11, y - 5], [x + 15, y]]); rect(c, '#6a4a30', x + 5, y + 3, 3, 5);
  }
});

export function vaca(c: Lapiz, x: number, y: number, t: number, brinco = 0) {
  const l = guardado(`vaca${Math.sin(t * 1.1 + x) > 0.2}`, 48, 34, (d) => {
    const come = Math.sin(t * 1.1 + x) > 0.2 ? 5 : 0;
    ovalo(d, 'rgba(10,20,10,.25)', 20, 33, 18, 2);
    [6, 11, 25, 30].forEach((a, i) => { rect(d, i % 2 ? '#f0eadd' : '#d9d0be', a, 21, 4, 11); rect(d, '#3a2e2a', a, 31, 4, 2); });
    ovalo(d, cae(d, 8, 26, '#ffffff', '#d5ccba'), 20, 17, 17, 9.5);
    ovalo(d, '#2f2a30', 12, 14, 6, 5); ovalo(d, '#2f2a30', 25, 19, 5, 4); ovalo(d, '#2f2a30', 27, 10, 4, 3);
    ovalo(d, '#eaa0a8', 22, 26, 3.5, 2);
    raya(d, '#d9d0be', [[4, 13], [1, 22]], 1.4); ovalo(d, '#2f2a30', 1.5, 23, 1.6, 2.4);
    ovalo(d, '#f7f2e8', 39, 12 + come, 6, 5); ovalo(d, '#eaa0a8', 43.5, 14 + come, 3.4, 3); ovalo(d, '#2f2a30', 34, 8 + come, 3.4, 1.9);
    rect(d, '#1a1420', 40, 10 + come, 2, 2); rect(d, '#8a7a5a', 36, 4 + come, 1, 4); rect(d, '#8a7a5a', 41, 4 + come, 1, 4);
  });
  pega(c, l, x, y + 1 - brinco);
}

/** Peaje: la caseta, el letrero con lo que falta y la talanquera. */
export function peaje(c: Lapiz, x: number, y: number, arriba: number, cuenta: string, luz: boolean) {
  pega(c, guardado(`peaje${luz}`, 76, 92, (d) => {
    rect(d, cae(d, 34, 92, '#f3efe6', '#c8c1b2'), 14, 30, 46, 62);
    rect(d, 'rgba(0,0,0,.12)', 52, 30, 8, 62);
    ventanaDe(d, 22, 44, 27, 19, '#4b5563', luz);
    rect(d, '#8a94a0', 18, 65, 35, 3);
    for (let i = 0; i < 10; i++) forma(d, i % 2 ? '#ffffff' : '#d2372e', [[4 + i * 7, 18], [11 + i * 7, 18], [9 + i * 7, 31], [2 + i * 7, 31]]);
    rect(d, 'rgba(0,0,0,.25)', 3, 31, 70, 2); rect(d, '#f2b632', 14, 84, 46, 3); rect(d, '#23262e', 14, 87, 46, 5);
  }), x + 8, y);
  rect(c, cae(c, y - 60, y, '#9aa3ad', '#5b636d'), x - 32, y - 62, 3, 62);
  rect(c, '#ffffff', x - 72, y - 108, 84, 48);
  rect(c, arriba > 0.5 ? cae(c, y - 106, y - 62, '#2b8a5b', '#1b6140') : cae(c, y - 106, y - 62, '#c23a31', '#8f1f1b'), x - 70, y - 106, 80, 44);
  letrero(c, 'PEAJE', x - 30, y - 95, '#ffffff', 20);
  letrero(c, arriba > 0.5 ? 'Siga, mi amor' : cuenta, x - 30, y - 75, '#ffe59a', arriba > 0.5 ? 14 : 19, 76);
}
export function talanquera(c: Lapiz, x: number, y: number, arriba: number, luz: boolean) {
  rect(c, cae(c, y - 24, y + 6, '#6b7480', '#3b424c'), x, y - 22, 9, 28);
  rect(c, luz && Math.sin(performance.now() / 260) > 0 ? '#ff8a3a' : '#c2562a', x + 2, y - 27, 5, 5);
  c.save();
  c.translate(x + 4, y - 15);
  c.rotate((arriba * Math.PI) / 2.15);
  for (let i = 0; i < 5; i++) { rect(c, i % 2 ? '#ffffff' : '#d2372e', -12 - i * 8, -2, 8, 5); rect(c, 'rgba(0,0,0,.2)', -12 - i * 8, 2, 8, 1); }
  c.restore();
}

/** El puente de hierro sobre el Magdalena. */
export function puente(c: Lapiz, x: number, y: number, w: number, t: number) {
  rect(c, cae(c, y, y + 60, '#9c8a55', '#6f6038'), x, y, w, 200);
  rect(c, '#5d3222', x - 4, y, w + 8, 5);
  for (let i = 0; i < 60; i++) rect(c, 'rgba(235,220,170,.4)', x + ((ruido(i) * w + t * (8 + (i % 4) * 5)) % w), y + 9 + ruido(i * 3) * 90, 9, 1);
}
export const armazon = (c: Lapiz, x: number, y: number, w: number) => pega(c, guardado(`armazon${w}`, w + 8, 82, (d) => {
  const k = '#a34f34';
  rect(d, cae(d, 0, 8, tono(k, 0.25), tono(k, -0.2)), 0, 2, w + 8, 6);
  for (let i = 0; i <= w; i += 40) {
    rect(d, cae(d, 0, 82, tono(k, 0.15), tono(k, -0.25)), i, 4, 6, 78);
    if (i < w) { raya(d, tono(k, -0.1), [[i + 6, 8], [i + 40, 78]], 3); raya(d, tono(k, 0.1), [[i + 40, 8], [i + 6, 78]], 3); }
  }
}), x, y);

export interface Fachada { lista: boolean; ganada: boolean; abre: number; regalo: boolean }
const PROPIAS: Record<Lugar, [string, string, string]> = { raquira: ['#e9992f', '#1f6f7a', '#b8322a'], leyva: ['#f8f3e6', '#2f6b4a', '#2f6b4a'], ibague: ['#ee9fbf', '#7a2f55', '#e9b53a'], pueblito: ['#f8f3e6', '#2b5fae', '#c23a31'], chiquinquira: ['#f0d9a2', '#7a4a2a', '#a8322a'] };

/** La casa de cada noche, más grande y con su puerta numerada. `x` es el centro de la puerta. */
export function casa(c: Lapiz, lugar: Lugar, dia: number, x: number, y: number, e: Fachada, t: number, foto?: CanvasImageSource) {
  const [muro, marco, puerta] = PROPIAS[lugar];
  pega(c, guardado(`casa${dia}${e.ganada}`, 156, 118, (d) => {
    const b = 118;
    pared(d, 12, b, 132, 82, muro);
    rect(d, cae(d, b - 15, b, marco, tono(marco, -0.25)), 12, b - 15, 132, 15);
    rect(d, tono(muro, -0.18), 12, b - 82, 4, 67); rect(d, tono(muro, -0.18), 140, b - 82, 4, 67);
    forma(d, cae(d, 8, 38, '#c66b42', '#94492a'), [[2, 37], [20, 10], [136, 10], [154, 37]]);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 40; i++) {
      const ry = 11 + j * 4;
      const m = 20 - ((ry - 10) / 27) * 18;
      const rx = m + i * 4;
      if (rx < 156 - m - 2) { ovalo(d, tono('#bd623b', (ruido(i * 3 + j * 17) - 0.45) * 0.4), rx + 2, ry + 1.4, 1.9, 2); rect(d, 'rgba(60,20,10,.3)', rx, ry + 3, 4, 1); }
    }
    rect(d, tono('#c66b42', 0.3), 20, 9, 116, 2);
    rect(d, 'rgba(25,12,25,.4)', 2, 37, 152, 3);
    [22, 100].forEach((a) => { ventanaDe(d, a, b - 57, 34, 30, marco, e.ganada); matera(d, a - 3, b - 21, 40, lugar === 'leyva' ? '#c9367a' : '#e8508f'); });
    rect(d, tono(marco, -0.35), 64, b - 49, 28, 49);
    rect(d, '#2a1c1c', 60, b - 73, 36, 23);
    rect(d, cae(d, b - 72, b - 51, '#fffaf0', '#efe3c8'), 61, b - 72, 34, 21);
    letrero(d, String(dia), 78, b - 61, '#a8262a', 24);
  }), x - 78, y);
  // la puerta, que se abre hacia adentro
  rect(c, e.lista || e.ganada ? cae(c, y - 46, y, '#fff3c4', '#f2b04a') : '#12142c', x - 11, y - 46, 23, 46);
  const w = Math.max(3, Math.round(23 * (1 - e.abre * 0.82)));
  c.drawImage(guardado(`puerta${dia}`, 23, 46, (d) => { rect(d, cae(d, 0, 46, tono(puerta, 0.15), tono(puerta, -0.18)), 0, 0, 23, 46); [3, 25].forEach((a) => { rect(d, tono(puerta, -0.34), 3, a, 17, 18); rect(d, tono(puerta, 0.05), 5, a + 2, 13, 14); }); rect(d, '#f1cf72', 18, 22, 3, 3); }), x - 11, y - 46, w, 46);
  if (e.lista && !e.ganada) { c.globalAlpha = 0.22 + Math.sin(t * 3) * 0.1; ovalo(c, '#ffe08a', x, y - 20, 34, 36); c.globalAlpha = 1; }
  if (e.ganada && foto) {
    c.imageSmoothingEnabled = true;
    [x - 56, x + 22].forEach((a) => c.drawImage(foto, a, y - 57, 34, 30));
    c.imageSmoothingEnabled = false;
    [x - 56, x + 22].forEach((a) => { rect(c, marco, a + 16, y - 57, 2, 30); rect(c, 'rgba(255,255,255,.18)', a, y - 57, 34, 1); });
  }
  for (let i = 0; i < 19; i++) {
    const on = e.ganada && Math.floor(t * 3 + i) % 3 !== 0;
    const k = ['#ffd23f', '#ff5a4e', '#4ee0c1', '#ff7fb6', '#6fb1ff'][i % 5];
    const ly = y - 79 + Math.sin((i % 6) / 6 * Math.PI) * 4;
    if (on) { c.globalAlpha = 0.35; ovalo(c, k, x - 72 + i * 8, ly + 2, 5); c.globalAlpha = 1; }
    rect(c, on ? k : '#6a7096', x - 73 + i * 8, ly, 3, 4);
  }
  if (e.regalo) {
    const b = Math.abs(Math.sin(t * 5)) * 7;
    rect(c, cae(c, y - 20 - b, y - 4 - b, '#4a78f0', '#1f48b0'), x - 9, y - 20 - b, 19, 16); rect(c, '#ffd23f', x - 1, y - 20 - b, 4, 16); ovalo(c, '#ffd23f', x - 3, y - 22 - b, 4, 2.4); ovalo(c, '#ffd23f', x + 5, y - 22 - b, 4, 2.4);
  }
}
