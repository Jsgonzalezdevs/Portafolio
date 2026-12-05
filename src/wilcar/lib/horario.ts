import { negocio, DIAS, type Franja } from '../data/negocio';

export const ZONA = 'America/Bogota';

/** Día de la semana (0 = domingo) y minutos desde la medianoche en Bogotá. */
export function ahoraEnBogota(fecha = new Date()): { dia: number; minutos: number } {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: ZONA,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(fecha);
  const v = (t: string) => partes.find((p) => p.type === t)?.value ?? '';
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(v('weekday'));
  return { dia, minutos: Number(v('hour')) * 60 + Number(v('minute')) };
}

/** 420 → «7:00 a. m.», 720 → «12:00 m.», 840 → «2:00 p. m.» (uso colombiano). */
export function hora(minutos: number): string {
  const h24 = Math.floor(minutos / 60);
  const mm = String(minutos % 60).padStart(2, '0');
  if (h24 === 12 && minutos % 60 === 0) return '12:00 m.';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mm} ${h24 < 12 ? 'a. m.' : 'p. m.'}`;
}

export const franjasTexto = (franjas: readonly Franja[]) =>
  franjas.length === 0 ? 'Cerrado' : franjas.map((f) => `${hora(f.abre)} – ${hora(f.cierra)}`).join(' · ');

export type Estado =
  | { abierto: true; texto: string; detalle: string }
  | { abierto: false; texto: string; detalle: string };

export function estado(fecha = new Date(), dias: readonly (readonly Franja[])[] = negocio.horario.dias): Estado {
  const { dia, minutos } = ahoraEnBogota(fecha);

  const actual = dias[dia].find((f) => minutos >= f.abre && minutos < f.cierra);
  if (actual) return { abierto: true, texto: 'Abierto ahora', detalle: `Cierra a las ${hora(actual.cierra)}` };

  // Próxima apertura: hoy más tarde o en los próximos 7 días.
  for (let i = 0; i < 8; i++) {
    const d = (dia + i) % 7;
    const sig = dias[d].find((f) => i > 0 || f.abre > minutos);
    if (!sig) continue;
    const cuando = i === 0 ? 'hoy' : i === 1 ? 'mañana' : `el ${DIAS[d].toLowerCase()}`;
    return { abierto: false, texto: 'Cerrado', detalle: `Abre ${cuando} a las ${hora(sig.abre)}` };
  }
  return { abierto: false, texto: 'Cerrado', detalle: '' };
}
