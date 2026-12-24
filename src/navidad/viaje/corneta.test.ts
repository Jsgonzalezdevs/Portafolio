import { describe, expect, it, vi } from 'vitest';
import { Corneta, MAXIMO, MINIMO } from './corneta';

function montar() {
  const nodo = () => ({ connect: (n: unknown) => n, disconnect: () => {} });
  const fuentes: { loop: boolean; start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }[] = [];
  const ctx = {
    createGain: () => ({ ...nodo(), gain: { value: 0, setTargetAtTime: () => {} } }),
    createBufferSource: () => { const f = { ...nodo(), loop: false, start: vi.fn(), stop: vi.fn() }; fuentes.push(f); return f; },
  };
  return { corneta: new Corneta(ctx as never, nodo() as never, {} as AudioBuffer), fuentes };
}

describe('la corneta', () => {
  it('suena mientras tenga el dedo puesto y termina con su final', () => {
    const { corneta, fuentes } = montar();
    corneta.pitar(1);
    corneta.pitar(1.5); // sigue siendo la misma
    expect(fuentes).toHaveLength(1);
    expect(fuentes[0].loop).toBe(true);
    corneta.soltar(3);
    expect(fuentes[0].stop.mock.lastCall![0]).toBeCloseTo(3.05);
    expect(fuentes[1].loop).toBe(false);
    expect(fuentes[1].start.mock.calls[0][0]).toBe(3);
    corneta.soltar(4);
    expect(fuentes).toHaveLength(2);
  });

  it('un toque rapidito igual se oye', () => {
    const { corneta, fuentes } = montar();
    corneta.pitar(2);
    corneta.soltar(2.01);
    expect(fuentes[1].start.mock.calls[0][0]).toBeCloseTo(2 + MINIMO);
  });

  it('si se pierde el momento de soltar, se calla sola y se puede volver a pitar', () => {
    const { corneta, fuentes } = montar();
    corneta.pitar(0);
    expect(fuentes[0].stop).toHaveBeenCalledWith(MAXIMO);
    corneta.pitar(MAXIMO + 1);
    expect(fuentes).toHaveLength(2);
  });
});
