import { cara } from './gente';
import { cae, forma, ovalo, raya, rect, tono, type Lapiz, type Punto } from './pixel';

// El Renault 9 Super modelo 95 del papá de Julián, verde oscuro.
const VERDE = '#3c5a49';
export const LARGO = 124;

const PAPELES: [string, string][] = [['#2a5be0', '#ffd23f'], ['#e2b12f', '#d8362f'], ['#c93a4b', '#fff6e0'], ['#e8609c', '#ffffff'], ['#7a4fc0', '#ffd23f']];

function regalo(c: Lapiz, x: number, y: number, w: number, h: number, [papel, cinta]: [string, string]) {
  rect(c, cae(c, y, y + h, tono(papel, 0.18), papel, tono(papel, -0.25)), x, y, w, h);
  rect(c, cinta, x + w / 2 - 1, y, 3, h);
  rect(c, 'rgba(255,255,255,.35)', x, y, w, 1);
  rect(c, 'rgba(0,0,0,.25)', x + w - 1, y, 1, h);
  ovalo(c, cinta, x + w / 2 - 2.5, y - 1.5, 3, 1.8);
  ovalo(c, cinta, x + w / 2 + 3.5, y - 1.5, 3, 1.8);
}

export interface Puesto { giro: number; salto?: number; el: boolean; ella: boolean; regalos: number; noche: boolean; besito?: boolean }

/** De lado, mirando a la derecha. `x` es el bómper de atrás y `y` el piso. */
export function carro(c: Lapiz, x: number, y: number, o: Puesto) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  ovalo(c, 'rgba(8,10,30,.35)', 62, 0, 64, 4);
  c.translate(0, -(o.salto ?? 0));

  /* parrilla y regalos amarrados */
  if (o.regalos) {
    raya(c, '#23262e', [[36, -65], [86, -65]], 1.6);
    [40, 58, 78].forEach((a) => raya(c, '#23262e', [[a, -65], [a, -61]], 1.4));
    ([[37, -80, 17, 14], [55, -78, 14, 12], [70, -81, 14, 15], [43, -92, 16, 11], [60, -91, 15, 12]] as const).slice(0, o.regalos).forEach(([gx, gy, gw, gh], i) => regalo(c, gx, gy, gw, gh, PAPELES[i]));
    if (o.regalos > 2) raya(c, '#d9c08a', [[36, -66], [44, o.regalos > 3 ? -93 : -82], [76, o.regalos > 3 ? -93 : -82], [85, -66]], 1);
  }

  /* cabina */
  const cabina: Punto[] = [[21, -34], [35, -58], [40, -61], [86, -61], [91, -59], [105, -34]];
  forma(c, cae(c, -61, -34, tono(VERDE, 0.28), VERDE), cabina);
  const vidrio = o.noche ? cae(c, -57, -34, '#2a3358', '#4b5688') : cae(c, -57, -34, '#8fc4d8', '#d8eff5');
  const atras: Punto[] = [[28, -35], [39, -56.5], [51, -56.5], [51, -35]];
  const delante: Punto[] = [[55, -35], [55, -56.5], [87, -56.5], [100, -35]];
  [atras, delante].forEach((v) => {
    forma(c, '#1a1f22', v.map(([a, b]): Punto => [a + (a < 60 ? (a < 53 ? -1 : -1) : 1), b + (b < -50 ? -1 : 1)]));
    forma(c, vidrio, v);
  });
  // los dos adentro, recortados por la ventana
  c.save();
  c.beginPath();
  delante.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
  c.closePath();
  c.clip();
  rect(c, 'rgba(20,24,40,.35)', 55, -44, 46, 10);
  if (o.el) { rect(c, '#6f2134', 76, -38, 20, 6); cara(c, 'el', o.besito ? 80 : 85, -34, o.besito ? -0.16 : 0, 25); }
  if (o.ella) { rect(c, '#86a483', 56, -37, 18, 6); cara(c, 'ella', o.besito ? 68 : 65, -34, o.besito ? 0.14 : 0, 25); }
  forma(c, 'rgba(255,255,255,.2)', [[91, -57], [94, -53], [90, -34], [85, -34]]);
  c.restore();
  forma(c, 'rgba(255,255,255,.28)', [[38, -56], [43, -56], [35, -36], [30, -36]]);
  raya(c, '#c9ced2', [[21, -34], [103, -34]], 0.8);
  raya(c, tono(VERDE, 0.45), [[41, -60.4], [86, -60.4]], 1);

  /* carrocería: tres volúmenes, bien cuadrada */
  forma(c, cae(c, -36, -8, tono(VERDE, 0.32), tono(VERDE, 0.06), VERDE, tono(VERDE, -0.35)), [[2, -31], [5, -34], [103, -34], [119, -31], [122, -28], [122, -9], [2, -9]]);
  raya(c, 'rgba(255,255,255,.42)', [[5, -32.4], [101, -32.4], [118, -29.6]], 1);
  forma(c, 'rgba(255,255,255,.08)', [[8, -30], [116, -27], [116, -24], [8, -26]]);
  rect(c, '#1d2023', 1, -20, 122, 3); // moldura negra
  rect(c, '#596066', 1, -20, 122, 1);
  [[53, -34, -10], [92, -34, -14], [30, -33, -21]].forEach(([a, b, d]) => raya(c, tono(VERDE, -0.5), [[a, b], [a, d]], 0.8));
  [[43, -28], [82, -28]].forEach(([a, b]) => { rect(c, '#15181a', a, b, 8, 2); rect(c, '#7e868c', a, b, 8, 1); });
  rect(c, '#1d2023', 97, -39, 6, 5); // espejo
  letra(c);

  /* luces, bómperes y placa */
  forma(c, o.noche ? '#fff6c8' : '#e9f0f2', [[113, -30], [121.5, -28], [121.5, -22], [113, -22]]);
  raya(c, '#8b9599', [[115, -30], [115, -22]], 0.7);
  forma(c, '#f08a2c', [[109, -30.6], [112.6, -30], [112.6, -22], [109, -22]]);
  forma(c, cae(c, -32, -21, '#ff6a58', '#a81e1e'), [[2, -31], [10, -31], [10, -21], [2, -21]]);
  rect(c, '#f08a2c', 2, -25, 8, 2);
  [[-2, 16], [112, 14]].forEach(([a, b]) => { rect(c, cae(c, -17, -8, '#4d5459', '#24282b'), a, -17, b, 8); rect(c, '#7b848a', a, -17, b, 1); });
  rect(c, '#14171a', 14, -9, 94, 3);

  /* llantas */
  [25, 98].forEach((a) => {
    c.fillStyle = '#101214';
    c.beginPath();
    c.arc(a, -9, 13, Math.PI, 0);
    c.lineTo(a + 13, -7);
    c.lineTo(a - 13, -7);
    c.fill();
    ovalo(c, '#17191c', a, -9.5, 10.5);
    ovalo(c, '#3a3f45', a, -9.5, 7.6);
    ovalo(c, cae(c, -16, -3, '#eef1f3', '#9aa2a8'), a, -9.5, 6.4);
    for (let i = 0; i < 6; i++) {
      const r = o.giro + (i * Math.PI) / 3;
      ovalo(c, '#50585e', a + Math.cos(r) * 4, -9.5 + Math.sin(r) * 4, 1.1);
    }
    ovalo(c, '#6d757b', a, -9.5, 1.7);
  });
  c.restore();
}

/** «Super», en la tapa de atrás de la puerta. */
function letra(c: Lapiz) {
  c.font = 'italic 6px "Jersey 10", sans-serif';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillStyle = '#dfe4e6';
  c.fillText('Super', 11, -24.5);
}
