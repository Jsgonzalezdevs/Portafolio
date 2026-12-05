import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { LanguageProvider } from '../context/LanguageContext';
import { Contact, buildMailto, buildWhatsapp, pedirCotizacion } from './Contact';

// jsdom no trae IntersectionObserver y framer-motion lo usa para whileInView.
vi.stubGlobal(
  'IntersectionObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

describe('Contact', () => {
  it('builds a mailto with subject and signed, encoded body', () => {
    const url = buildMailto('Hola & más', 'Ana', 'Tengo un proyecto');
    expect(url.startsWith('mailto:Jsgonzalezdevs@gmail.com?subject=Hola%20%26%20m%C3%A1s&body=')).toBe(true);
    expect(decodeURIComponent(url.split('body=')[1])).toBe('Tengo un proyecto\n\n— Ana');
  });

  it('links to plain WhatsApp when there is no message yet', () => {
    expect(buildWhatsapp('Ana', '  ')).toBe('https://wa.me/573187865403');
    expect(buildWhatsapp('', 'Hola')).toBe('https://wa.me/573187865403?text=Hola');
  });

  it('is the #contacto target and keeps the WhatsApp link in sync with the form', () => {
    const { container } = render(
      <LanguageProvider>
        <Contact />
      </LanguageProvider>
    );
    expect(container.querySelector('section#contacto')).not.toBeNull();

    fireEvent.change(screen.getByRole('textbox', { name: /mensaje|message/i }), { target: { value: 'Hola' } });
    expect(screen.getByRole('link', { name: /whatsapp/i })).toHaveAttribute('href', 'https://wa.me/573187865403?text=Hola');
  });

  it('prefills the message when a service asks for a quote', () => {
    render(
      <LanguageProvider>
        <Contact />
      </LanguageProvider>
    );
    act(() => pedirCotizacion('Hola Julian, quiero cotizar: Apps móviles.'));
    expect(screen.getByRole('textbox', { name: /mensaje|message/i })).toHaveValue('Hola Julian, quiero cotizar: Apps móviles.');
  });
});
