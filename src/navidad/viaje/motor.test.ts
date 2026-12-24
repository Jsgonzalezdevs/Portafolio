import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LARGO } from './carro';
import { Motor, type Cosa } from './motor';
import { PARADAS, parqueoDe, peajeDe, SALIDA } from './ruta';

// Un lienzo de mentiras que acepta cualquier trazo, y un reloj que avanza cuadro por cuadro.
const trazos = () => new Proxy({} as Record<string | symbol, unknown>, {
  get: (o, k) => (k in o ? o[k] : () => ({ addColorStop: () => {} })),
  set: (o, k, v) => { o[k] = v; return true; },
});
const ANCHO = 390;
const ALTO = 844;

let cola: ((t: number) => void) | null = null;
let ahora = 0;
const correr = (segundos: number) => {
  for (let i = 0; i < segundos * 30; i++) {
    ahora += 34;
    const f = cola;
    cola = null;
    f?.(ahora);
  }
};

function montar(abiertas: number, desde = SALIDA - 120) {
  const lienzo = document.createElement('canvas');
  Object.defineProperties(lienzo, { clientWidth: { value: ANCHO }, clientHeight: { value: ALTO } });
  lienzo.getBoundingClientRect = () => new DOMRect(0, 0, ANCHO, ALTO);
  const avisos = { llegar: vi.fn(), peaje: vi.fn(), cerca: vi.fn(), tocar: vi.fn(), motor: vi.fn() };
  const motor = new Motor(lienzo, avisos, desde);
  motor.estado = { paradas: PARADAS.map((_, i) => ({ abierta: i < abiertas, ganada: false, regalo: false })), cuenta: '1:00', noche: false, fiesta: false, truena: false, regalos: 5, juntos: false, portada: false, pausa: false };
  const x = () => (motor as unknown as { x: number }).x;
  return { motor, avisos, x };
}

beforeEach(() => {
  ahora = 0;
  cola = null;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((() => trazos()) as never);
  vi.stubGlobal('DOMRect', function caja(this: Record<string, number>, left: number, top: number, width: number, height: number) { Object.assign(this, { left, top, width, height }); });
  vi.stubGlobal('Path2D', class {});
  vi.stubGlobal('requestAnimationFrame', (f: (t: number) => void) => { cola = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => { cola = null; });
  vi.spyOn(performance, 'now').mockImplementation(() => ahora);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('el Renault', () => {
  it('no pasa un peaje cerrado, y avisa una sola vez mientras siga ahí', () => {
    const { motor, avisos, x } = montar(0);
    motor.acelerar(1);
    correr(20);
    expect(x()).toBeLessThan(peajeDe(PARADAS[0]) - LARGO);
    expect(x()).toBeGreaterThan(peajeDe(PARADAS[0]) - LARGO - 120);
    expect(avisos.peaje).toHaveBeenCalledTimes(1);
    expect(avisos.peaje).toHaveBeenCalledWith(0);
    // Se devuelve, vuelve a llegar y otra vez le dicen.
    motor.acelerar(-1);
    correr(3);
    motor.acelerar(1);
    correr(6);
    expect(avisos.peaje).toHaveBeenCalledTimes(2);
    expect(avisos.llegar).not.toHaveBeenCalled();
  });

  it('para solo la primera vez en cada pueblo abierto y se queda en el peaje siguiente', () => {
    const { motor, avisos, x } = montar(2);
    for (const i of [0, 1]) {
      motor.acelerar(1);
      correr(14);
      expect(x()).toBe(parqueoDe(PARADAS[i]));
      expect(avisos.llegar).toHaveBeenLastCalledWith(i);
      expect(avisos.cerca).toHaveBeenLastCalledWith(i);
    }
    motor.acelerar(1);
    correr(15);
    expect(avisos.peaje).toHaveBeenCalledWith(2);
    expect(x()).toBeLessThan(peajeDe(PARADAS[2]));
  });

  it('va solo hasta cualquier pueblo y vuelve, aunque quede lejos', () => {
    const { motor, x } = montar(5);
    const llego = vi.fn();
    motor.irA(4, llego);
    correr(14);
    expect(llego).toHaveBeenCalledOnce();
    expect(x()).toBe(parqueoDe(PARADAS[4]));
    motor.irA(0, llego);
    correr(14);
    expect(llego).toHaveBeenCalledTimes(2);
    expect(x()).toBe(parqueoDe(PARADAS[0]));
  });

  it('se bajan, entran, y si eligen otro pueblo al volver arranca apenas se suban', () => {
    const { motor, x } = montar(5, parqueoDe(PARADAS[0]));
    const toco = vi.fn();
    motor.bajarse(0, toco);
    motor.acelerar(1);
    correr(2.5);
    expect(toco).toHaveBeenCalledOnce();
    expect(x()).toBe(parqueoDe(PARADAS[0]));
    motor.subirse();
    const llego = vi.fn();
    motor.irA(1, llego);
    correr(10);
    expect(llego).toHaveBeenCalledOnce();
  });

  it('se apaga y se prende con la llave, y al pisar el acelerador prende solo', () => {
    const { motor, avisos, x } = montar(5);
    motor.acelerar(1);
    correr(3);
    expect(avisos.motor).toHaveBeenLastCalledWith(true);
    motor.apagarMotor();
    expect(avisos.motor).toHaveBeenLastCalledWith(false);
    correr(3);
    const quieto = x();
    correr(3);
    expect(x()).toBe(quieto);
    motor.acelerar(1);
    correr(0.5);
    expect(x()).toBe(quieto); // todavía está cogiendo
    correr(1.5);
    expect(x()).toBeGreaterThan(quieto + 50);
    expect(avisos.motor).toHaveBeenCalledTimes(3);
  });

  it('si lo dejaron apagado, sigue apagado al volver de la casa', () => {
    const { motor, avisos } = montar(5, parqueoDe(PARADAS[0]));
    motor.prender();
    motor.apagarMotor();
    motor.bajarse(0, () => {});
    correr(2);
    motor.subirse();
    correr(4);
    expect(avisos.motor).toHaveBeenLastCalledWith(false);
    // Y si venía prendido, vuelve a prender.
    motor.prender();
    motor.bajarse(0, () => {});
    correr(2);
    motor.subirse();
    correr(4);
    expect(avisos.motor).toHaveBeenLastCalledWith(true);
  });

  it('la puerta que devuelve queda dentro de la pantalla en los cinco pueblos', () => {
    PARADAS.forEach((q, i) => {
      const { motor } = montar(5, parqueoDe(q));
      correr(0.2);
      const p = motor.puertaDe(i);
      expect(p.left).toBeGreaterThan(0);
      expect(p.left + p.width).toBeLessThan(ANCHO);
      expect(p.top).toBeGreaterThan(0);
      expect(p.top + p.height).toBeLessThan(ALTO);
    });
  });

  it('todas las cosas escondidas se pueden tocar en alguna parte del viaje', () => {
    const { motor, avisos } = montar(5);
    const halladas = new Set<Cosa>();
    avisos.tocar.mockImplementation((que: Cosa) => halladas.add(que));
    const barrer = () => { for (let y = 10; y < ALTO; y += 12) for (let x = 6; x < ANCHO; x += 12) motor.tocar(x, y); };
    correr(0.2);
    barrer();
    // Las vacas pastan entre pueblo y pueblo.
    motor.acelerar(1);
    for (let k = 0; k < 18; k++) { correr(0.5); barrer(); }
    // En cada pueblo se queda un momento y sigue despacio.
    [0, 1, 2, 3, 4].forEach((i) => { motor.irA(i); correr(12); barrer(); motor.acelerar(1); correr(1.2); barrer(); });
    expect([...halladas].sort()).toEqual(['campana', 'cielo', 'luna', 'ocobo', 'olla', 'pareja', 'vaca']);
  });

  it('si el dibujo falla, igual deja entrar a las casas', () => {
    const callar = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { motor } = montar(5);
    const llego = vi.fn();
    motor.irA(1, llego);
    motor.estado = { ...motor.estado, paradas: null as never };
    correr(1);
    expect(callar).toHaveBeenCalledOnce();
    expect(llego).toHaveBeenCalledOnce();
    motor.bajarse(1, llego);
    expect(llego).toHaveBeenCalledTimes(2);
  });

  it('en pausa no se mueve, y apagado deja de dibujar', () => {
    const { motor, x } = montar(5);
    motor.acelerar(1);
    motor.estado = { ...motor.estado, pausa: true };
    correr(2);
    expect(x()).toBe(SALIDA - 120);
    motor.apagar();
    expect(cola).toBeNull();
  });
});
