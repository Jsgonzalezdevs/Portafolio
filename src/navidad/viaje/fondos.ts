import * as p from './paisaje';
import { cae, rect, ruido } from './pixel';
import { PARADAS } from './ruta';

// El pedazo de pueblo que se ve detrás de cada juego: el mismo dibujo del viaje,
// armado una sola vez como imagen que se repite a lo ancho.

const ANCHO = 480;
const ALTO = 200;
const hechos = new Map<number, string>();

export function fondo(dia: number) {
  const ya = hechos.get(dia);
  if (ya !== undefined) return ya;
  const l = document.createElement('canvas');
  l.width = ANCHO;
  l.height = ALTO;
  const c = l.getContext('2d');
  if (c) {
    const y = ALTO - 24;
    const noche = dia === 26;
    const { lugar } = PARADAS[dia - 25];
    const { pasto, hoja } = p.TIERRA.boyaca;
    p.arbol(c, 22, y + 2, 'pino', 2);
    p.arbol(c, 462, y + 2, 'eucalipto', 1);
    [76, 138, 200, 262, 324, 386].forEach((x, i) => p.vecina(c, lugar, i, x, y + 2, noche));
    if (lugar === 'raquira') p.vasijas(c, 176, y + 6);
    if (lugar === 'leyva') p.pila(c, 240, y + 6, 0);
    if (noche) {
      c.globalCompositeOperation = 'source-atop';
      rect(c, 'rgba(20,26,92,.5)', 0, 0, ANCHO, y + 2);
      c.globalCompositeOperation = 'source-over';
    }
    rect(c, noche ? cae(c, y, ALTO, '#24503c', '#132c22') : cae(c, y, ALTO, pasto, hoja), 0, y, ANCHO, 24);
    for (let i = 0; i < 160; i++) rect(c, i % 9 ? (noche ? '#336a4e' : '#93c264') : '#f7a8c4', i * 3, y + 2 + ruido(i) * 18, i % 9 ? 1 : 2, 2);
  }
  const url = c ? `url(${l.toDataURL()})` : 'none';
  hechos.set(dia, url);
  return url;
}
