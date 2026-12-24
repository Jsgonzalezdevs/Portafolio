import { describe, expect, it, vi } from 'vitest';
import { COGE, dondeBaja, Maquina, PEDAZOS, portazo, rpmAl, type Mando } from './maquina';

/** Un audio de mentiras que anota qué se puso a sonar, desde dónde y cuándo se paró. */
function montar() {
  const perilla = () => ({ value: 0, setTargetAtTime(v: number) { this.value = v; }, cancelScheduledValues: () => {} });
  const nodo = () => ({ connect: (n: unknown) => n, disconnect: () => {} });
  const fuentes: { loop: boolean; start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }[] = [];
  const ctx = {
    createGain: () => ({ ...nodo(), gain: perilla() }),
    createBuffer: () => ({ copyToChannel: () => {} }),
    createBufferSource: () => { const f = { ...nodo(), playbackRate: perilla(), start: vi.fn(), stop: vi.fn(), loop: false, loopStart: 0, loopEnd: 0 }; fuentes.push(f); return f; },
  };
  const m = new Maquina(ctx as never, nodo() as never, {} as AudioBuffer);
  let t = 0;
  const pasos: string[] = [];
  const andar = (segundos: number, mando: Partial<Mando> = {}) => {
    for (let i = 0; i < segundos * 30; i++) {
      t += 1 / 30;
      m.paso(t, { gas: false, reversa: false, rapidez: 0, bajito: false, ...mando });
      if (pasos.at(-1) !== m.estado) pasos.push(m.estado);
    }
  };
  /** En qué segundo del pedazo arrancó lo último que se puso. */
  const entro = (que: keyof typeof PEDAZOS) => fuentes.at(-1)!.start.mock.calls[0][1] - PEDAZOS[que][0];
  return { m, andar, pasos, fuentes, entro, ahora: () => t };
}
const GAS = { gas: true, rapidez: 1 };

describe('el sonido del Renault', () => {
  it('los pedazos de la grabación no se pisan', () => {
    const orden = Object.values(PEDAZOS);
    orden.slice(1).forEach(([desde], i) => expect(desde).toBeGreaterThan(orden[i][0] + orden[i][1]));
  });

  it('prende, coge y se queda en ralentí', () => {
    const { m, andar, pasos } = montar();
    m.prender(0);
    andar(8);
    expect(pasos).toEqual(['prende', 'ralenti']);
  });

  it('no acelera antes de coger, aunque ya esté pisando', () => {
    const { m, andar } = montar();
    m.prender(0);
    andar(COGE - 0.1, GAS);
    expect(m.estado).toBe('prende');
    andar(0.2, GAS);
    expect(m.estado).toBe('acelera');
  });

  it('acelera toda la grabación, sigue en crucero y al soltar vuelve a ralentí', () => {
    const { m, andar, pasos } = montar();
    m.prender(0);
    andar(5);
    andar(22, GAS);
    andar(5);
    expect(pasos).toEqual(['prende', 'ralenti', 'acelera', 'crucero', 'suelta', 'ralenti']);
  });

  it('al soltar empata en las mismas revoluciones que traía', () => {
    const { m, andar, entro } = montar();
    m.prender(0);
    andar(5);
    andar(6.2, GAS);
    andar(0.04);
    expect(m.estado).toBe('suelta');
    expect(entro('suelta')).toBeCloseTo(dondeBaja(rpmAl(6.17)), 1);
    expect(dondeBaja(700)).toBeGreaterThan(3);
    expect(dondeBaja(9000)).toBe(0);
  });

  it('si vuelve a pisar en plena marcha retoma el cambio; si ya paró, sale en primera', () => {
    const { m, andar, entro } = montar();
    m.prender(0);
    andar(5);
    andar(10, GAS);
    andar(0.3, { rapidez: 0.8 });
    andar(0.04, GAS);
    expect(entro('acelera')).toBeCloseTo(8.85, 5);
    andar(0.5);
    andar(0.04, { gas: true, rapidez: 0.1 });
    expect(entro('acelera')).toBe(0);
  });

  it('en reversa no pasa de primera, y contra un peaje cerrado no acelera', () => {
    const { m, andar } = montar();
    m.prender(0);
    andar(5, { gas: true, rapidez: 0 });
    expect(m.estado).toBe('ralenti');
    andar(3, { ...GAS, reversa: true });
    expect(m.estado).toBe('crucero');
  });

  it('al apagarlo solo queda la apagada, y se puede volver a prender', () => {
    const { m, andar, fuentes, ahora } = montar();
    m.prender(0);
    m.prender(0);
    andar(5);
    m.apagar(ahora());
    expect(m.prendida).toBe(false);
    expect(fuentes.slice(0, -1).every((f) => f.stop.mock.calls.length === 1)).toBe(true);
    const van = fuentes.length;
    andar(1, GAS);
    expect(fuentes).toHaveLength(van);
    m.prender(ahora());
    expect(m.estado).toBe('prende');
  });

  it('la puerta golpea y termina en silencio', () => {
    const b = portazo();
    expect(Math.max(...b)).toBeLessThan(1);
    expect(Math.max(...b)).toBeGreaterThan(0.3);
    expect(Math.max(...b.slice(-240).map(Math.abs))).toBeLessThan(0.02);
  });
});
