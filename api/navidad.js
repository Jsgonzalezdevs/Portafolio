// Calendario de adviento de /navidad.
//
// Cada puerta se abre a su hora y adentro hay un juego. Los regalos son otra cosa:
// cada uno tiene su propia clave, en dos mitades. Una la gana Kamila jugando y la
// otra se la dice Julián en persona. Además, ninguno sale antes de DESTAPE, el
// domingo en que ella llega, según la hora de este servidor. Los regalos están
// cifrados (_regalos.js): no se pueden leer ni en el repositorio, que es público.
// No escribir aquí qué son.
import SOBRES from './_regalos.js';
import { destapar } from './_sobre.js';

const DIA = 86_400_000;

/** Viernes 25 de diciembre de 2026, 12:00 a. m. en Colombia. */
export const PRIMERA = Date.parse('2026-12-25T00:00:00-05:00');

/** Domingo 27 de diciembre, 12:00 a. m.: desde aquí se pueden destapar regalos. */
export const DESTAPE = Date.parse('2026-12-27T00:00:00-05:00');

// Descifrar es lento a propósito; lo que ya se abrió bien no se vuelve a calcular.
const abiertos = new Map();
function abrir(sobre, clave) {
  if (!clave) return null;
  const llave = `${clave}|${sobre.slice(0, 24)}`;
  if (abiertos.has(llave)) return abiertos.get(llave);
  const regalo = destapar(sobre, clave);
  if (regalo) {
    if (abiertos.size > 40) abiertos.clear();
    abiertos.set(llave, regalo);
  }
  return regalo;
}

/**
 * Lo que se puede saber del calendario en el instante `ahora` (ms).
 * `claves` trae la clave completa de cada día: { 25: 'las dos mitades', ... }.
 */
export function calendario(ahora, claves = {}, sobres = SOBRES) {
  return {
    ahora,
    puertas: sobres.map((sobre, i) => {
      const dia = 25 + i;
      const abre = PRIMERA + i * DIA;
      const destapa = Math.max(abre, DESTAPE);
      return { dia, abre, destapa, regalo: ahora >= destapa ? abrir(sobre, claves[dia]) : null };
    }),
  };
}

export default function handler(req, res) {
  // A mano y no con new URL(): una dirección rara no debe tumbar la respuesta.
  const datos = new URLSearchParams(String(req.url ?? '').split('?')[1] ?? '');
  const claves = Object.fromEntries([25, 26, 27, 28, 29].map((d) => [d, datos.get(`k${d}`)]));
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.end(JSON.stringify(calendario(Date.now(), claves)));
}
