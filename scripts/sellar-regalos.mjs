// Cifra regalos.local (que git ignora) y deja el resultado en api/_regalos.js.
// Correrlo cada vez que se cambie un texto o una clave: node scripts/sellar-regalos.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { sellar } from '../api/_sobre.js';

const raiz = new URL('../', import.meta.url);
const leer = (ruta) => JSON.parse(readFileSync(new URL(ruta, raiz), 'utf8'));
const mitades = leer('src/navidad/mitades.json');
const { regalos } = leer('regalos.local');

const sobres = [25, 26, 27, 28, 29].map((dia) => {
  const { julian, dia: _dia, ...regalo } = regalos.find((r) => r.dia === dia) ?? {};
  if (!julian || !mitades[dia] || !regalo.titulo) throw new Error(`Al regalo del ${dia} le falta la clave o el título`);
  // Cada uno con su clave: abrir uno no dice nada de los demás.
  return sellar(regalo, mitades[dia] + julian);
});
const texto = sobres.map((s) => `  [\n${s.match(/.{1,110}/g).map((l) => `    '${l}',`).join('\n')}\n  ].join(''),`).join('\n');
writeFileSync(new URL('api/_regalos.js', raiz), `// Generado por scripts/sellar-regalos.mjs. Cifrado: no se edita a mano.\nexport default [\n${texto}\n];\n`);
console.log('Regalos sellados en api/_regalos.js, cada uno con su clave');
