import { cae, forma, guardado, ovalo, rect, type Lapiz } from './pixel';

// Ellos dos, ilustrados a mano mirando sus fotos: él con el pelo negro abundante, las
// cejas gruesas, las gafas de aviador de doble barra y la camiseta vino tinto; ella con
// el pelo largo y oscuro, las gafas negras de gato, los aretes, la cadenita y la blusa
// verde. Todo va en un cuadro de 100 × 110 que se dibuja al tamaño que haga falta.

export type Quien = 'el' | 'ella';

const curva = (c: Lapiz, d: string, relleno?: string | CanvasGradient, linea?: string, ancho = 1) => {
  const p = new Path2D(d);
  if (relleno) { c.fillStyle = relleno; c.fill(p); }
  if (linea) { c.strokeStyle = linea; c.lineWidth = ancho; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(p); }
};
const lado = (c: Lapiz, x0: number, x1: number, ...k: string[]) => {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  k.forEach((q, i) => g.addColorStop(i / (k.length - 1), q));
  return g;
};
const brillo = (c: Lapiz, x: number, y: number, r: number, k: string) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, k);
  g.addColorStop(1, k.replace(/[\d.]+\)$/, '0)'));
  ovalo(c, g, x, y, r);
};

/** Ojo cerrado de la risa: un arco suave con sus pestañas. */
function ojoRisueno(c: Lapiz, x: number, y: number, w: number, afuera: number, pestanas: boolean) {
  curva(c, `M${x - w} ${y + 1.6}C${x - w * 0.55} ${y - 2.6} ${x + w * 0.55} ${y - 2.6} ${x + w} ${y + 1.6}`, undefined, '#2a1a1c', 2);
  if (pestanas) curva(c, `M${x + afuera * w} ${y + 1.4}l${afuera * 2} -1.4M${x + afuera * w * 0.7} ${y - 0.4}l${afuera * 1.5} -1.8`, undefined, '#2a1a1c', 1);
}
/** Ojo abierto y tranquilo, con el párpado caído y mirando hacia un lado. */
function ojoDulce(c: Lapiz, x: number, y: number, afuera: number, mira: number) {
  const o = new Path2D(`M${x - 5.6} ${y + 0.6}C${x - 3} ${y - 3.6} ${x + 3} ${y - 3.6} ${x + 5.6} ${y + 0.6}C${x + 3} ${y + 3.6} ${x - 3} ${y + 3.6} ${x - 5.6} ${y + 0.6}Z`);
  c.fillStyle = '#fbf4f0';
  c.fill(o);
  c.save();
  c.clip(o);
  ovalo(c, cae(c, y - 4, y + 4, '#2a1710', '#4a2a1b', '#8a5636'), x + mira, y - 0.3, 3.9, 4.3);
  ovalo(c, '#150b0c', x + mira, y - 0.4, 1.8);
  rect(c, 'rgba(70,25,30,.3)', x - 6, y - 4, 12, 3);
  c.restore();
  ovalo(c, '#ffffff', x + mira - 1.3, y - 1.5, 1.05);
  curva(c, `M${x - 5.6} ${y + 0.6}C${x - 3} ${y - 3.6} ${x + 3} ${y - 3.6} ${x + 5.6} ${y + 0.6}`, undefined, '#24161a', 1.9);
  curva(c, `M${x + afuera * 5.4} ${y + 0.4}l${afuera * 2.4} -1.7M${x + afuera * 3.9} ${y - 1.4}l${afuera * 1.7} -1.9`, undefined, '#24161a', 1);
  curva(c, `M${x - 5} ${y - 4}C${x - 2} ${y - 6} ${x + 2} ${y - 6} ${x + 5} ${y - 4}`, undefined, 'rgba(150,80,65,.4)', 0.8);
}

function ella(c: Lapiz, busto: boolean) {
  const P1 = '#5a3828';
  const P2 = '#3c251c';
  const P3 = '#291813';
  // pelo de atrás, largo y con ondas sueltas
  curva(c, busto ? 'M50 10C24 8 14 28 15 50C16 66 8 76 11 92C12 102 7 106 9 112H91C93 106 88 102 89 92C92 76 84 66 85 50C86 28 76 8 50 10Z' : 'M50 10C24 8 14 28 15 50C16 64 9 74 13 86C18 95 29 94 37 88H63C71 94 82 95 87 86C91 74 84 64 85 50C86 28 76 8 50 10Z', cae(c, 8, 108, P2, P3));
  if (busto) {
    curva(c, 'M42 74L41.5 88C38 93 25 94 18 100C14 104 13 108 12 112H88C87 108 86 104 82 100C75 94 62 93 58.5 88L58 74Z', cae(c, 74, 112, '#dca582', '#f3c9a8', '#ecbd99'));
    curva(c, 'M42 80C46 86 54 86 58 80L58.5 87C54 92 46 92 41.5 87Z', 'rgba(160,85,65,.28)');
    curva(c, 'M24 96.5L30 95C32 102 41 107 50 107C59 107 68 102 70 95L76 96.5C77 102 79 108 80 112H20C21 108 23 102 24 96.5Z', cae(c, 94, 112, '#a9c2a4', '#84a081'));
    curva(c, 'M38 92C41 98 46 102 50 102.5C54 102 59 98 62 92', undefined, '#e4b551', 0.9);
    ovalo(c, '#f6f4fb', 50, 104, 1.6, 1.9);
  } else curva(c, 'M43 76H57V94H43Z', '#dca582');
  // cara pequeña, de mejillas suaves y mentón fino
  const rostro = 'M27 50C27 63 32 73 42 80C47 83.5 53 83.5 58 80C68 73 73 63 73 50C73 34 64 26 50 26C36 26 27 34 27 50Z';
  curva(c, rostro, lado(c, 25, 75, '#f9d6b8', '#f7cfae', '#ebb893'));
  c.save();
  c.clip(new Path2D(rostro));
  brillo(c, 34.5, 66, 8, 'rgba(244,120,115,.42)');
  brillo(c, 65.5, 66, 8, 'rgba(244,120,115,.42)');
  curva(c, 'M60 80C69 73 74 63 73 48L80 48V88H54Z', 'rgba(190,100,75,.12)');
  c.restore();
  // cejas finas y relajadas
  curva(c, 'M31.5 47.5C35 44.8 40 44.8 44 46.6', undefined, '#4a2e23', 1.5);
  curva(c, 'M68.5 47.5C65 44.8 60 44.8 56 46.6', undefined, '#4a2e23', 1.5);
  ojoDulce(c, 38, 56, -1, -1.2);
  ojoDulce(c, 62, 56, 1, -1.2);
  // nariz chiquita con su puntico y boca cerrada, sonriendo
  curva(c, 'M48.8 65.5C49.6 66.5 51 66.5 51.8 65.6', undefined, 'rgba(175,95,75,.75)', 1.1);
  ovalo(c, '#ffffff', 52.9, 64.3, 0.8);
  curva(c, 'M43.5 71.5C46 73.3 48.5 72.7 50 73.2C51.5 72.7 54 73.3 56.5 71.5C54.5 77 45.5 77 43.5 71.5Z', '#d9727a');
  curva(c, 'M42.5 70.8C45.5 73.8 54.5 73.8 57.5 70.8', undefined, '#a84450', 1.2);
  curva(c, 'M47.5 75C49 75.7 51 75.7 52.5 75', undefined, 'rgba(255,235,235,.7)', 0.8);
  // gafas de gato, delgadas
  const g1 = 'M28.5 50.5C34 49.2 42 49.8 46.5 52C47 58 44.5 64 37.5 64.2C31 64.2 28.7 58 28.5 50.5Z';
  const g2 = 'M71.5 50.5C66 49.2 58 49.8 53.5 52C53 58 55.5 64 62.5 64.2C69 64.2 71.3 58 71.5 50.5Z';
  [g1, g2].forEach((l) => curva(c, l, 'rgba(210,228,250,.12)', '#201b24', 1.5));
  curva(c, 'M26 48.7C33 48.5 42 49.3 46.7 51.8M74 48.7C67 48.5 58 49.3 53.3 51.8', undefined, '#201b24', 2.1);
  curva(c, 'M46.5 54C48.5 52.8 51.5 52.8 53.5 54', undefined, '#201b24', 1.4);
  // pelo de adelante: raya de lado y mechones que le enmarcan la cara
  const pelo = cae(c, 6, busto ? 112 : 88, P1, P2, P3);
  curva(c, busto ? 'M57 11C36 5 17 18 15 44C14 60 17 68 12 80C7 92 13 102 10 112H21C24 100 18 92 23 81C28 71 26 62 27.5 52C30 42 42 38 57 11Z' : 'M57 11C36 5 17 18 15 44C14 60 17 68 13 78C12 86 16 91 21 91C26 82 26 66 27.5 52C30 42 42 38 57 11Z', pelo);
  curva(c, busto ? 'M55 11C74 7 85 22 85 44C86 60 83 68 88 80C93 92 87 102 90 112H79C76 100 82 92 77 81C72 71 74 62 72.5 52C71 38 64 26 55 11Z' : 'M55 11C74 7 85 22 85 44C86 60 83 68 87 78C88 86 84 91 79 91C74 82 74 66 72.5 52C71 38 64 26 55 11Z', pelo);
  curva(c, 'M55 12C40 14 26 26 22 46M51 11C36 11 21 24 18.5 44M54 14C46 28 34 34 27 44M58 12C71 16 79 30 80 48M58 14C68 24 74 36 75.5 50', undefined, 'rgba(150,102,74,.34)', 1.1);
  if (busto) curva(c, 'M19 58C20 72 13 82 15 98M24 62C24 74 17 86 19 102M81 58C80 72 87 82 85 98M76 62C76 74 83 86 81 102', undefined, 'rgba(150,102,74,.3)', 1.1);
  [25.5, 74.5].forEach((x) => { ovalo(c, '#f6f3fb', x, 67, 1); curva(c, `M${x} 68V71`, undefined, '#dcd8e8', 0.7); ovalo(c, '#ffffff', x, 72.5, 1.4, 1.8); });
}

function el(c: Lapiz, busto: boolean) {
  // el pelo largo por detrás, hasta la nuca
  curva(c, 'M50 16C26 16 18 32 19 52C19.5 62 22.5 70 28 75C33 78.5 39 79 42 78H58C61 79 67 78.5 72 75C77.5 70 80.5 62 81 52C82 32 74 16 50 16Z', cae(c, 16, 84, '#2a232e', '#120e14'));
  if (busto) {
    curva(c, 'M39 76V93C35 97 21 98 12 103C7 106 4 109 3 112H97C96 109 93 106 88 103C79 98 65 97 61 93V76Z', cae(c, 92, 112, '#8f2f47', '#6c2034'));
    curva(c, 'M39 76V91C43 98 57 98 61 91V76Z', cae(c, 76, 98, '#cf966f', '#e3b08a'));
    curva(c, 'M37 92C41 100 59 100 63 92', undefined, '#5d1a2b', 2.4);
    curva(c, 'M69 106l2 -3l1 4l2 -4l1.5 3', undefined, '#f6f1f3', 1.1);
  } else curva(c, 'M41 78H59V94H41Z', '#d39a74');
  [23, 77].forEach((x, i) => { ovalo(c, i ? '#dda581' : '#ecba96', x, 59, 4, 6); curva(c, `M${x + (i ? 0.8 : -0.8)} 56C${x + (i ? -1 : 1)} 58 ${x + (i ? -1 : 1)} 60 ${x + (i ? 0.8 : -0.8)} 62`, undefined, 'rgba(160,90,65,.45)', 0.9); });
  // cara llenita
  const rostro = 'M24.5 50C24 65 30 76 41 82.5C46.5 85.5 53.5 85.5 59 82.5C70 76 76 65 75.5 50C75.5 34 65 27 50 27C35 27 24.5 34 24.5 50Z';
  curva(c, rostro, lado(c, 23, 77, '#f4c8a5', '#f1c19c', '#dfa985'));
  c.save();
  c.clip(new Path2D(rostro));
  curva(c, 'M22 26H78V44C70 38 60 36.5 50 36.5C40 36.5 30 38 22 44Z', 'rgba(140,75,55,.2)');
  brillo(c, 33.5, 68, 8, 'rgba(240,118,100,.36)');
  brillo(c, 66.5, 68, 8, 'rgba(240,118,100,.36)');
  curva(c, 'M59 83C70 76 76 65 75.5 46L84 46V92H52Z', 'rgba(170,90,65,.14)');
  c.restore();
  // cejas pobladas, sin fruncir
  curva(c, 'M29.5 48C33 44.6 39 44.2 44 46.2', undefined, '#221a1f', 2.7);
  curva(c, 'M70.5 48C67 44.6 61 44.2 56 46.2', undefined, '#221a1f', 2.7);
  ojoRisueno(c, 37, 57.5, 5.2, -1, false);
  ojoRisueno(c, 63, 57.5, 5.2, 1, false);
  // nariz y sonrisa tranquila
  curva(c, 'M47.5 66.6C48.8 68.2 51.2 68.2 52.5 66.6', undefined, 'rgba(165,92,68,.8)', 1.3);
  curva(c, 'M41 72.5C45 74.6 55 74.6 59 72.5C57 79 43 79 41 72.5Z', '#8c3a40');
  curva(c, 'M42.5 73.2C46 74.7 54 74.7 57.5 73.2C56 76 44 76 42.5 73.2Z', '#fffaf6');
  curva(c, 'M39.5 71.3C40 72.3 40.7 72.8 41.5 73M60.5 71.3C60 72.3 59.3 72.8 58.5 73', undefined, 'rgba(165,92,68,.6)', 1.1);
  curva(c, 'M46 80C48.5 80.8 51.5 80.8 54 80', undefined, 'rgba(180,105,80,.4)', 1);
  // aviador de doble barra, finito
  const a = 'M25.8 51.6C31 49.6 41 50 46.6 52.6C47.2 61 43.4 68.3 36 68.6C28.9 68.4 25.8 61 25.8 51.6Z';
  const b = 'M74.2 51.6C69 49.6 59 50 53.4 52.6C52.8 61 56.6 68.3 64 68.6C71.1 68.4 74.2 61 74.2 51.6Z';
  const vidrio = cae(c, 50, 69, 'rgba(110,140,170,.3)', 'rgba(190,215,235,.06)');
  [a, b].forEach((l) => curva(c, l, vidrio, '#555a66', 1.2));
  curva(c, 'M25.5 51.4C36 48.8 64 48.8 74.5 51.4M46.7 56C48.6 54.7 51.4 54.7 53.3 56M25.8 53L22 55M74.2 53L78 55', undefined, '#555a66', 1.1);
  // pelo negro y largo, peinado hacia atrás: dos ondas suaves arriba y los lados sobre las orejas
  const negro = cae(c, 11, 74, '#3a323f', '#221c26', '#141016');
  curva(c, 'M27.5 50C27.5 45 29.5 40.5 34 37.8C39 35.4 45 35.6 51.5 37.2C57 35.4 63 35.4 67.5 37.8C71.5 40.5 73.5 45 73.5 50C74.5 53.5 75 57 77.5 59.5C80.5 60 82.5 57 83 52C83.8 47 83.8 42 82.6 37C80 24 73.5 16.5 65 14.2C60 13 55 14 52 17C48 13.6 41 12.8 35.5 14.8C25 18.5 19 27 17.6 37C16.6 42 16.6 47 17.4 52C18 57 20 60 22.8 59.5C25.4 57 26.4 53.5 27.5 50Z', negro);
  // peinado: líneas que salen de la frente y se van hacia atrás
  curva(c, 'M35 37.5C30.5 32 30.5 24 36.5 17.5M42 35.8C38.5 29 40 21 46 16.8M57.5 36C59.5 29 59 21 55 17.5M65 36.8C69 30 69 23 63.5 16.8M29 43C23.5 39 22.5 32 26.5 25M71.5 42C77.5 38 78.5 31 74.5 25', undefined, 'rgba(10,6,12,.36)', 1.1);
  curva(c, 'M38.5 36.5C34.5 30 36 22 41.5 16.2M61.5 36C64.5 29 64 22 59 16.2M25 46C20 41.5 20 34 23.5 28.5M75.5 45.5C80.5 41 80.5 34 77 28.5', undefined, 'rgba(158,146,176,.3)', 1);
}

/** Cabeza sola, con su cuello corto, para el carro y el cuerpo entero. `(x, y)` es la base del cuello. */
export function cara(c: Lapiz, quien: Quien, x: number, y: number, giro = 0, ancho = 30) {
  const e = ancho / 100;
  const l = guardado(`cara-${quien}-${ancho}`, ancho + 4, Math.ceil(100 * e) + 2, (d) => {
    d.translate(2, 1);
    d.scale(e, e);
    (quien === 'el' ? el : ella)(d, false);
  });
  c.save();
  c.translate(Math.round(x), Math.round(y));
  if (giro) c.rotate(giro);
  c.drawImage(l, -Math.round(l.width / 2), -Math.round(90 * e));
  c.restore();
}

/** Retrato de busto, como imagen cuadrada de `lado` pixeles. */
const retratos = new Map<string, string>();
export function retrato(quien: Quien, tam = 112) {
  const clave = `${quien}${tam}`;
  const ya = retratos.get(clave);
  if (ya) return ya;
  const l = document.createElement('canvas');
  l.width = l.height = tam;
  const c = l.getContext('2d');
  if (!c) return '';
  rect(c, cae(c, 0, tam, '#8fcbe6', '#fbe6cf'), 0, 0, tam, tam);
  c.scale(tam / 112, tam / 112);
  c.translate(6, 2);
  (quien === 'el' ? el : ella)(c, true);
  const url = l.toDataURL();
  retratos.set(clave, url);
  return url;
}

/** Cuerpo entero, con la cabeza un poquito grande. `x` es el centro y `y` el piso. */
export function persona(c: Lapiz, quien: Quien, x: number, y: number, paso = 0, brazos = false) {
  const el = quien === 'el';
  const z = Math.sin(paso) * 4;
  const bota = Math.abs(Math.cos(paso)) * (paso ? 1.2 : 0);
  const jean = el ? cae(c, y - 20, y, '#c3d2e0', '#94aac0') : cae(c, y - 20, y, '#59607a', '#333a50');
  ovalo(c, 'rgba(10,14,40,.28)', x, y, 13, 2.5);
  // piernas
  [-1, 1].forEach((k) => {
    const pie = x + k * 4.5 + k * z;
    forma(c, jean, [[x + k * 1 - 4, y - 21], [x + k * 1 + 4, y - 21], [pie + 4.5, y - 3], [pie - 4, y - 3]]);
    forma(c, el ? '#f4f4f6' : '#20202a', [[pie - 4, y - 3.5], [pie + 5, y - 3.5], [pie + 6.5, y], [pie - 4, y]]);
    rect(c, el ? '#c9ccd6' : '#e9e9ef', pie - 4, y - 1, 10, 1);
  });
  if (!el) { rect(c, '#8d94ac', x - 6, y - 14, 3, 2); rect(c, '#e2b08d', x + 4, y - 11, 3, 2); }
  const t = y - 21 - bota;
  const piel = '#e6b08a';
  const tela = el ? cae(c, t - 19, t, '#8a2a40', '#5f1a2c') : cae(c, t - 17, t - 5, '#9bb797', '#718f70');
  // brazo de atrás, tronco y brazo de adelante
  const brazo = (k: number, sube: boolean) => {
    const h = x + k * 8.5;
    if (sube) {
      forma(c, piel, [[h - 2, t - 14], [h + 2, t - 14], [h + k * 3 + 2, t - 39], [h + k * 3 - 2, t - 39]]);
      if (el) forma(c, tela, [[h - 3, t - 12], [h + 3, t - 12], [h + k * 2 + 3, t - 23], [h + k * 2 - 3, t - 23]]);
      return;
    }
    const mano = h + k * 2 - z * k * 0.6;
    forma(c, piel, [[h - 2.4, t - 15], [h + 2.4, t - 15], [mano + 2, t + 1], [mano - 2, t + 1]]);
    ovalo(c, piel, mano, t + 2, 2.4);
    if (el) forma(c, tela, [[h - 3.4, t - 17], [h + 3.2, t - 17], [h + 3.4, t - 8], [h - 3.2, t - 8]]);
  };
  brazo(-1, brazos);
  if (!el) forma(c, piel, [[x - 6, t - 8], [x + 6, t - 8], [x + 7, t + 1], [x - 7, t + 1]]);
  forma(c, tela, el ? [[x - 9, t - 18], [x + 9, t - 18], [x + 9, t + 1], [x - 9, t + 1]] : [[x - 7.5, t - 14], [x + 7.5, t - 14], [x + 6.5, t - 4], [x - 6.5, t - 4]]);
  forma(c, 'rgba(20,10,30,.16)', [[x + 4, t - 17], [x + 9, t - 17], [x + 9, t + (el ? 1 : -4)], [x + 5, t + (el ? 1 : -4)]]);
  if (el) { rect(c, '#f4f4f6', x + 3, t - 12, 3, 1); rect(c, '#f4f4f6', x + 4, t - 13, 1, 3); }
  else { rect(c, tela, x - 6, t - 18, 2, 5); rect(c, tela, x + 4, t - 18, 2, 5); forma(c, piel, [[x - 4, t - 18], [x + 4, t - 18], [x + 3, t - 12], [x - 3, t - 12]]); }
  brazo(1, brazos);
  cara(c, quien, x, t - 14, Math.sin(paso) * 0.04, el ? 32 : 31);
}

/** Él o ella de cuerpo entero, como imagen, para usarlos fuera del viaje. */
export function figura(quien: Quien, brazos = false) {
  const clave = `figura-${quien}${brazos}`;
  const ya = retratos.get(clave);
  if (ya !== undefined) return ya;
  const l = document.createElement('canvas');
  l.width = 58;
  l.height = 88;
  const c = l.getContext('2d');
  if (c) persona(c, quien, 29, 86, 0, brazos);
  const url = c ? l.toDataURL() : '';
  retratos.set(clave, url);
  return url;
}
