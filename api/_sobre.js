import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';

// El sobre donde viajan los regalos: cifrados con la clave que Julián dice en
// persona. Sin ella no se pueden leer, ni siquiera teniendo este repositorio.

const limpiar = (clave) => String(clave ?? '').slice(0, 200).normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
// Lento a propósito, para que probar claves a la loca no sea práctico.
const llave = (clave, sal) => scryptSync(limpiar(clave), sal, 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 2 ** 26 });

export function sellar(contenido, clave) {
  const sal = randomBytes(16);
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', llave(clave, sal), iv);
  const datos = Buffer.concat([c.update(JSON.stringify(contenido), 'utf8'), c.final()]);
  return Buffer.concat([sal, iv, c.getAuthTag(), datos]).toString('base64');
}

/** El contenido, o `null` si la clave no es. */
export function destapar(sobre, clave) {
  if (!limpiar(clave)) return null;
  try {
    const todo = Buffer.from(sobre, 'base64');
    const d = createDecipheriv('aes-256-gcm', llave(clave, todo.subarray(0, 16)), todo.subarray(16, 28));
    d.setAuthTag(todo.subarray(28, 44));
    return JSON.parse(Buffer.concat([d.update(todo.subarray(44)), d.final()]).toString('utf8'));
  } catch {
    return null;
  }
}
