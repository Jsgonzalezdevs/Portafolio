import { describe, expect, it, vi } from 'vitest';
import { apagada, arranque, COGE, Maquina, MUESTREO, portazo, vueltas, type Mando } from './maquina';

const pico = (b: Float32Array) => b.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const fuerza = (b: Float32Array) => Math.sqrt(b.reduce((s, v) => s + v * v, 0) / b.length);

/** Un audio de mentiras: guarda a qué volumen y ritmo quedó cada cosa. */
function montar() {
  const perilla = () => ({ value: 0, setTargetAtTime(v: number) { this.value = v; }, cancelScheduledValues: () => {} });
  const nodo = () => ({ connect: (n: unknown) => n, disconnect: () => {} });
  const fuentes: { stop: ReturnType<typeof vi.fn>; loop: boolean }[] = [];
  const ctx = {
    createGain: () => ({ ...nodo(), gain: perilla() }),
    createBiquadFilter: () => ({ ...nodo(), type: '', Q: perilla(), frequency: perilla() }),
    createBuffer: () => ({ copyToChannel: () => {} }),
    createBufferSource: () => { const f = { ...nodo(), playbackRate: perilla(), start: vi.fn(), stop: vi.fn(), loop: false }; fuentes.push(f); return f; },
  };
  const m = new Maquina(ctx as never, nodo() as never);
  let t = 0;
  const andar = (segundos: number, mando: Partial<Mando>, cada?: () => void) => {
    for (let i = 0; i < segundos * 30; i++) { t += 1 / 30; m.paso(1 / 30, t, { gas: false, reversa: false, rapidez: 0, bajito: false, ...mando }); cada?.(); }
  };
  return { m, andar, fuentes, ahora: () => t };
}

describe('el sonido del Renault', () => {
  it('las vueltas no se revientan, suenan parejo y se repiten sin corte', () => {
    for (const rpm of [850, 1450, 2300, 3500]) {
      const b = vueltas(rpm);
      expect(b.every(Number.isFinite)).toBe(true);
      expect(pico(b)).toBeLessThan(0.81);
      expect(fuerza(b)).toBeGreaterThan(0.12);
      // Donde se une el final con el comienzo no salta más que en el resto.
      const saltos = b.map((v, i) => Math.abs(v - b[(i + 1) % b.length]));
      expect(saltos[b.length - 1]).toBeLessThan(pico(saltos) * 0.6);
      // Cuatro cilindros: dos explosiones por giro.
      expect(b.length / MUESTREO).toBeCloseTo(((120 / rpm) * Math.round((b.length * rpm) / (120 * MUESTREO))), 2);
    }
  });

  it('el arranque, la apagada y la puerta terminan en silencio', () => {
    [arranque(), apagada(), portazo()].forEach((b) => {
      expect(b.every(Number.isFinite)).toBe(true);
      expect(pico(b)).toBeLessThan(0.81);
      expect(pico(b.slice(-240))).toBeLessThan(0.03);
    });
  });

  it('prende, pega el brinco y se asienta en ralentí', () => {
    const { m, andar } = montar();
    m.prender(0);
    let alto = 0;
    andar(COGE + 1, {}, () => { alto = Math.max(alto, m.revoluciones); });
    expect(alto).toBeGreaterThan(1900);
    andar(9, {});
    expect(m.revoluciones).toBeGreaterThan(780);
    expect(m.revoluciones).toBeLessThan(930);
  });

  it('acelerando mete las cuatro marchas, y en cada cambio caen las revoluciones', () => {
    const { m, andar } = montar();
    m.prender(0);
    andar(COGE + 8, {});
    const cambios: number[] = [];
    let marcha = 1;
    let alCambiar = 0;
    let caidas = 0;
    andar(8, { gas: true, rapidez: 1 }, () => {
      if (m.enMarcha !== marcha) { marcha = m.enMarcha; cambios.push(marcha); alCambiar = m.revoluciones; }
      if (alCambiar && m.revoluciones < alCambiar - 500) { caidas += 1; alCambiar = 0; }
    });
    expect(cambios).toEqual([2, 3, 4]);
    expect(caidas).toBe(3);
    andar(4, {});
    expect(m.enMarcha).toBe(1);
    expect(m.revoluciones).toBeLessThan(950);
  });

  it('en reversa no pasa de primera', () => {
    const { m, andar } = montar();
    m.prender(0);
    andar(COGE + 1, {});
    andar(6, { gas: true, reversa: true, rapidez: 1 });
    expect(m.enMarcha).toBe(1);
  });

  it('al apagarlo no queda nada sonando, y se puede volver a prender', () => {
    const { m, andar, fuentes, ahora } = montar();
    m.prender(0);
    andar(3, {});
    m.apagar(ahora());
    expect(fuentes.filter((f) => f.loop).every((f) => f.stop.mock.calls.length === 1)).toBe(true);
    expect(m.prendida).toBe(false);
    m.prender(ahora());
    m.prender(ahora());
    expect(fuentes.filter((f) => f.loop)).toHaveLength(8);
  });
});
