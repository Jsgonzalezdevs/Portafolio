import { describe, expect, it } from 'vitest';
import { estado, hora, ahoraEnBogota } from './horario';
import { mensaje, enlaceWhatsApp } from './whatsapp';
import { formatoPesos, jsonLd } from '../data/negocio';

// Bogotá es UTC-5 todo el año (sin horario de verano).
const bogota = (iso: string) => new Date(`${iso}-05:00`);

describe('horario', () => {
  it('formatea horas al estilo colombiano', () => {
    expect(hora(7 * 60)).toBe('7:00 a. m.');
    expect(hora(12 * 60)).toBe('12:00 m.');
    expect(hora(14 * 60)).toBe('2:00 p. m.');
    expect(hora(18 * 60)).toBe('6:00 p. m.');
  });

  it('usa la hora de Bogotá aunque el reloj esté en otra zona', () => {
    expect(ahoraEnBogota(new Date('2026-12-07T12:30:00Z'))).toEqual({ dia: 1, minutos: 7 * 60 + 30 });
  });

  it('abierto un lunes en la mañana', () => {
    expect(estado(bogota('2026-12-07T09:00:00'))).toMatchObject({ abierto: true, detalle: 'Cierra a las 12:00 m.' });
  });

  it('cerrado al mediodía, abre hoy en la tarde', () => {
    expect(estado(bogota('2026-12-07T12:30:00'))).toMatchObject({ abierto: false, detalle: 'Abre hoy a las 2:00 p. m.' });
  });

  it('viernes en la noche abre mañana sábado a las 8', () => {
    expect(estado(bogota('2026-12-11T19:00:00')).detalle).toBe('Abre mañana a las 8:00 a. m.');
  });

  it('sábado después de las 3 abre el lunes', () => {
    expect(estado(bogota('2026-12-12T15:00:00')).detalle).toBe('Abre el lunes a las 7:00 a. m.');
  });
});

describe('WhatsApp', () => {
  it('arma el mensaje con los datos del formulario', () => {
    const m = mensaje({ nombre: ' Ana ', carro: 'Mazda 3 2018', servicio: 'Escáner', fecha: '2026-12-09', comentario: 'Luz de motor prendida' });
    expect(m).toContain('Soy Ana y quiero agendar');
    expect(m).toContain('• Carro: Mazda 3 2018');
    expect(m).toContain('• Fecha preferida: miércoles, 9 de diciembre');
    expect(m.endsWith('Luz de motor prendida')).toBe(true);
  });

  it('codifica el texto en el enlace', () => {
    expect(enlaceWhatsApp('Hola & chao')).toBe('https://wa.me/573174368242?text=Hola%20%26%20chao');
  });
});

describe('negocio', () => {
  it('formatea pesos con punto de miles', () => {
    expect(formatoPesos(200000)).toBe('$200.000');
  });

  it('JSON-LD AutoRepair con el horario real', () => {
    const ld = jsonLd();
    expect(ld['@type']).toBe('AutoRepair');
    expect(ld.openingHoursSpecification).toHaveLength(11);
    expect(ld.geo.latitude).toBeCloseTo(4.4443, 3);
  });
});
