// Barra para que Julián recorra el calendario sin esperar las fechas. Solo existe
// en desarrollo (npm run dev): App.tsx no la incluye en la versión publicada.

import { diaDeColombia } from './calendario';

interface Salto { nombre: string; fecha: string; ganadas?: number[]; vistos?: number[]; /** Días que ya tienen las dos mitades. */ juntas?: number[] }

const SALTOS: Salto[] = [
  { nombre: 'Hoy', fecha: '2026-12-24T15:00:00-05:00' },
  { nombre: 'Medianoche con pólvora', fecha: '2026-12-24T23:59:47-05:00' },
  { nombre: 'Viernes 25', fecha: '2026-12-25T00:00:10-05:00' },
  { nombre: 'Sábado 26', fecha: '2026-12-26T00:00:10-05:00', ganadas: [25] },
  { nombre: 'Domingo 27, faltan tus mitades', fecha: '2026-12-27T00:00:10-05:00', ganadas: [25, 26, 27] },
  { nombre: 'Domingo 27, ya juntas', fecha: '2026-12-27T17:00:00-05:00', ganadas: [25, 26, 27], juntas: [25, 26, 27] },
  { nombre: 'Lunes 28', fecha: '2026-12-28T00:00:10-05:00', ganadas: [25, 26, 27], vistos: [25, 26, 27], juntas: [25, 26, 27] },
  { nombre: 'Martes 29', fecha: '2026-12-29T00:00:10-05:00', ganadas: [25, 26, 27, 28], vistos: [25, 26, 27, 28], juntas: [25, 26, 27, 28] },
  { nombre: 'Final, de noche', fecha: '2026-12-29T20:00:00-05:00', ganadas: [25, 26, 27, 28, 29], vistos: [25, 26, 27, 28, 29], juntas: [25, 26, 27, 28, 29] },
  { nombre: 'Final, de día', fecha: '2026-12-29T10:00:00-05:00', ganadas: [25, 26, 27, 28, 29], vistos: [25, 26, 27, 28, 29], juntas: [25, 26, 27, 28, 29] },
];

export function Pruebas() {
  const actual = new URLSearchParams(window.location.search).get('simular');
  const ir = ({ fecha, ganadas = [], vistos = [], juntas = [] }: Salto) => {
    localStorage.setItem('navidad-prueba', JSON.stringify(ganadas));
    localStorage.setItem('navidad-prueba-vistos', JSON.stringify(vistos));
    // La pólvora de esa madrugada cuenta como ya vista; si no, saldría en cada salto.
    localStorage.setItem('navidad-prueba-polvora', JSON.stringify([diaDeColombia(Date.parse(fecha))]));
    // En pruebas el servidor local acepta este comodín; el publicado no lo conoce.
    localStorage.removeItem('navidad-prueba-entregados');
    localStorage.removeItem('navidad-prueba-secretos');
    localStorage.setItem('navidad-prueba-claves', JSON.stringify(Object.fromEntries(juntas.map((d) => [d, '*']))));
    window.location.href = `/navidad?simular=${fecha}`;
  };
  return (
    <details className="pruebas">
      <summary>Pruebas (solo tú ves esto)</summary>
      <div>
        {SALTOS.map((s) => (
          <button key={s.nombre} type="button" aria-current={actual === s.fecha} onClick={() => ir(s)}>{s.nombre}</button>
        ))}
      </div>
    </details>
  );
}
