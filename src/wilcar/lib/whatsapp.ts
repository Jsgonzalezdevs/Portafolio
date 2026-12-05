import { negocio } from '../data/negocio';

export interface Solicitud {
  nombre: string;
  carro: string;
  servicio: string;
  /** AAAA-MM-DD del input date, o vacío. */
  fecha: string;
  comentario: string;
}

const fechaLegible = (iso: string) => {
  const [a, m, d] = iso.split('-').map(Number);
  if (!a || !m || !d) return '';
  // Mediodía UTC: el día no cambia por zona horaria.
  return new Intl.DateTimeFormat('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(a, m - 1, d, 12)));
};

export function mensaje(s: Solicitud): string {
  const lineas = [
    `Hola, Wilcar. Soy ${s.nombre.trim()} y quiero agendar una cita.`,
    '',
    `• Carro: ${s.carro.trim()}`,
    `• Servicio: ${s.servicio || 'Por definir'}`,
  ];
  const f = s.fecha ? fechaLegible(s.fecha) : '';
  if (f) lineas.push(`• Fecha preferida: ${f}`);
  if (s.comentario.trim()) lineas.push('', s.comentario.trim());
  return lineas.join('\n');
}

export const enlaceWhatsApp = (texto?: string) =>
  texto ? `${negocio.whatsapp.url}?text=${encodeURIComponent(texto)}` : negocio.whatsapp.url;
