import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import servidor, { calendario, DESTAPE, PRIMERA } from '../../api/navidad.js';
import SOBRES_REALES from '../../api/_regalos.js';
import { sellar } from '../../api/_sobre.js';
import { ABREN, cuenta, esDeNoche, MITADES, useCalendario } from './calendario';
import { escribirGuion } from './guion';
import { Red } from './Red';
import { silenciar } from './sonido';
import { App } from './App';

const DIA = 86_400_000;

const DOMINGO = DESTAPE;
// Sobres de mentiras con sus propias claves: las de verdad no se escriben en el repositorio.
const DIAS = [25, 26, 27, 28, 29];
const claveDe = (d: number) => `${MITADES[d]}prueba${d}`;
const SOBRES = DIAS.map((d) => sellar({ titulo: `Regalo ${d}`, texto: 'de prueba' }, claveDe(d)));
const TODAS = Object.fromEntries(DIAS.map((d) => [d, claveDe(d)]));
const con = (t: number, claves: Record<number, string | null | undefined> = TODAS) => calendario(t, claves, SOBRES);
const abiertos = (t: number, claves?: Record<number, string | null | undefined>) => con(t, claves).puertas.filter((p) => p.regalo).map((p) => p.dia);

describe('lo que entrega el servidor', () => {
  it('abre la primera puerta el 25 a las 12:00 a. m. de Colombia y una más cada 24 horas', () => {
    expect(new Date(PRIMERA).toISOString()).toBe('2026-12-25T05:00:00.000Z');
    expect(calendario(0).puertas.map((p) => p.abre)).toEqual(ABREN);
    expect(calendario(0).puertas.map((p) => p.dia)).toEqual(DIAS);
  });

  it('no destapa ningún regalo antes del domingo 27, ni siquiera con las claves', () => {
    expect(new Date(DOMINGO).toISOString()).toBe('2026-12-27T05:00:00.000Z');
    [PRIMERA, PRIMERA + DIA, DOMINGO - 1].forEach((t) => expect(abiertos(t)).toEqual([]));
  });

  it('cada clave abre su regalo y ningún otro', () => {
    const tarde = DOMINGO + 9 * DIA;
    DIAS.forEach((d) => expect(abiertos(tarde, { [d]: claveDe(d) })).toEqual([d]));
    // La clave de un día puesta en otro no sirve.
    expect(abiertos(tarde, { 25: claveDe(26), 26: claveDe(27), 27: claveDe(28), 28: claveDe(29), 29: claveDe(25) })).toEqual([]);
  });

  it('una sola mitad no alcanza, ni las claves de otras páginas', () => {
    const tarde = DOMINGO + 9 * DIA;
    ['', null, undefined, 'ohana', '1111', 'potito', '*'].forEach((c) => expect(abiertos(tarde, Object.fromEntries(DIAS.map((d) => [d, c])))).toEqual([]));
    expect(abiertos(tarde, MITADES)).toEqual([]);
    expect(abiertos(tarde, Object.fromEntries(DIAS.map((d) => [d, `prueba${d}`])))).toEqual([]);
  });

  it('con todas las claves destapa 25, 26 y 27 el domingo, y los otros dos cada uno en su día', () => {
    expect(abiertos(DOMINGO)).toEqual([25, 26, 27]);
    expect(abiertos(ABREN[3] - 1)).toEqual([25, 26, 27]);
    expect(abiertos(ABREN[3])).toEqual([25, 26, 27, 28]);
    expect(abiertos(ABREN[4])).toEqual(DIAS);
  });

  it('acepta la clave con tildes, mayúsculas o espacios de más', () => {
    expect(abiertos(DOMINGO, { 25: ` ${MITADES[25].toUpperCase()}  Pruebá 25 ` })).toEqual([25]);
    expect(abiertos(DOMINGO, { 25: `${MITADES[25]}prueba2` })).toEqual([]);
  });

  it('en el repositorio los regalos van cifrados', () => {
    expect(SOBRES_REALES).toHaveLength(5);
    SOBRES_REALES.forEach((sobre) => {
      expect(sobre).toMatch(/^[A-Za-z0-9+/=]{120,}$/);
      expect(atob(sobre)).not.toMatch(/titulo|texto/);
    });
  });

  it('usa su propio reloj y pide que nadie guarde copia', () => {
    const cabeceras: Record<string, string> = {};
    let cuerpo = '';
    const res = { statusCode: 0, setHeader: (n: string, v: string) => { cabeceras[n] = v; }, end: (t: string) => { cuerpo = t; } };
    vi.useFakeTimers();
    vi.setSystemTime(PRIMERA - 1000);
    servidor({ url: '/api/navidad?simular=2026-12-30T00:00:00-05:00&k25=*' } as never, res as never);
    vi.useRealTimers();
    expect(res.statusCode).toBe(200);
    expect(cabeceras['Cache-Control']).toBe('no-store');
    expect(JSON.parse(cuerpo).puertas.every((p: { regalo: unknown }) => p.regalo === null)).toBe(true);
  });
});

describe('el reloj', () => {
  it('cuenta en días, horas, minutos y segundos', () => {
    expect(cuenta(DIA + 4 * 3_600_000 + 12 * 60_000 + 33_000)).toBe('1 día 04:12:33');
    expect(cuenta(2 * DIA)).toBe('2 días 00:00:00');
    expect(cuenta(1)).toBe('00:00:01');
    expect(cuenta(-5)).toBe('00:00:00');
  });

  it('sabe cuándo es de noche en Ibagué', () => {
    expect(esDeNoche(PRIMERA)).toBe(true);
    expect(esDeNoche(Date.parse('2026-12-25T05:59:00-05:00'))).toBe(true);
    expect(esDeNoche(Date.parse('2026-12-25T06:00:00-05:00'))).toBe(false);
    expect(esDeNoche(Date.parse('2026-12-25T18:00:00-05:00'))).toBe(true);
  });
});

/** Entra a la página y se sube al carro. */
async function subirse() {
  const vista = render(<App />);
  await act(async () => {});
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: /^(Prender el Renault|Súbete, mi amor)$/ })); });
  return vista;
}

describe('el viaje', () => {
  let hora = PRIMERA - 2000;
  beforeEach(() => {
    localStorage.clear();
    hora = PRIMERA - 2000;
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => calendario(hora) })));
    Element.prototype.animate = vi.fn() as never;
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('no deja pasar a un pueblo con el peaje cerrado', async () => {
    await subirse();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /viernes 25 en Chiquinquirá, todavía cerrada/ })); });
    expect(screen.getByText('Hasta aquí por hoy, mi vida. El peaje está cerrado.')).toBeInTheDocument();
    expect(screen.getByText('El peaje de Chiquinquirá abre el viernes 25 a las 12:00 a. m.')).toBeInTheDocument();
    expect(document.querySelector('.cuarto')).toBeNull();
  });

  it('él sale solo, la recoge el 25 en Chiquinquirá y de ahí siguen los dos', async () => {
    HTMLDialogElement.prototype.showModal = function abrir() { this.setAttribute('open', ''); };
    render(<App />);
    await act(async () => {});
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Prender el Renault' })); });
    expect(screen.getByText('Salgo de Ibagué por ti, mi amor. Primera parada: Chiquinquirá.')).toBeInTheDocument();
    document.body.innerHTML = '';
    hora = PRIMERA + 9 * 3_600_000;
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    await subirse();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /viernes 25/ })); });
    await act(async () => { fireEvent.click(screen.getByText('Volver al carro')); vi.advanceTimersByTime(600); });
    expect(screen.getByText('Súbete, mi amor. La próxima parada es Ráquira.')).toBeInTheDocument();
  });

  it('el motor se puede apagar y prender con la llave', async () => {
    await subirse();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Apagar el motor' })); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Prender el motor' })); });
    expect(screen.getByRole('button', { name: 'Apagar el motor' })).toBeInTheDocument();
  });

  it('dejar el dedo en los botones no selecciona texto ni abre el menú de copiar', async () => {
    const { unmount } = await subirse();
    const gas = screen.getByRole('button', { name: /^Acelerar/ });
    const llave = screen.getByRole('button', { name: 'Apagar el motor' });
    const seDeja = (nodo: Node, tipo: string) => nodo.dispatchEvent(new Event(tipo, { bubbles: true, cancelable: true }));
    ['selectstart', 'contextmenu', 'dragstart', 'touchstart'].forEach((tipo) => expect(seDeja(gas.firstChild!, tipo)).toBe(false));
    // La llave funciona con toque normal, y donde se escribe la clave sí se puede pegar.
    expect(seDeja(llave, 'touchstart')).toBe(true);
    const campo = document.body.appendChild(document.createElement('input'));
    ['selectstart', 'contextmenu'].forEach((tipo) => expect(seDeja(campo, tipo)).toBe(true));
    fireEvent.pointerDown(gas);
    expect(gas).toHaveAttribute('data-hundido');
    fireEvent.pointerUp(gas);
    expect(gas).not.toHaveAttribute('data-hundido');
    campo.remove();
    unmount();
    expect(seDeja(document.body, 'selectstart')).toBe(true);
  });

  it('le cree al servidor aunque el celular esté adelantado una semana', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(PRIMERA + 7 * DIA);
    await subirse();
    expect(screen.getAllByRole('button', { name: /todavía cerrada/ })).toHaveLength(5);
  });

  it('avisa que ya se puede abrir cuando le llega la hora', async () => {
    hora = PRIMERA;
    await subirse();
    expect(screen.getByRole('button', { name: /viernes 25 en Chiquinquirá, ya se puede abrir/ })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /todavía cerrada/ })).toHaveLength(4);
  });

  it('el sábado deja jugar y ganar, pero muestra el regalo sellado', async () => {
    hora = PRIMERA + DIA;
    localStorage.setItem('navidad-2026', '[25]');
    HTMLDialogElement.prototype.showModal = function abrir() { this.setAttribute('open', ''); };
    await subirse();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /viernes 25 en Chiquinquirá, abierta/ })); });
    expect(screen.getByText('Qué buena memoria, mi vida')).toBeInTheDocument();
    expect(screen.getByText('1 día 00:00:00')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: `Tu mitad dice ${MITADES[25]}. Falta la mía.` })).toBeInTheDocument();
    expect(screen.queryByText('Abrir el regalo')).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/pídemela al oído/)).not.toBeInTheDocument();
  });

  it('el domingo pide la mitad de Julián: la mala no pega y la buena abre solo ese regalo', async () => {
    hora = DOMINGO + 9 * 3_600_000;
    localStorage.setItem('navidad-2026', '[25,26]');
    HTMLDialogElement.prototype.showModal = function abrir() { this.setAttribute('open', ''); };
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      const datos = new URLSearchParams(url.split('?')[1]);
      return { ok: true, json: async () => con(hora, Object.fromEntries(DIAS.map((d) => [d, datos.get(`k${d}`)]))) };
    }));
    const { unmount } = await subirse();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /viernes 25 en Chiquinquirá, abierta/ })); });
    const juntar = async (mitad: string) => {
      fireEvent.change(screen.getByLabelText(/pídemela al oído/), { target: { value: mitad } });
      await act(async () => { fireEvent.click(screen.getByText('Juntar')); });
    };
    await juntar('ohana');
    expect(screen.getByText(/Esa no es mi mitad/)).toBeInTheDocument();
    expect(screen.queryByText('Abrir el regalo')).not.toBeInTheDocument();
    await juntar('Prueba 25');
    expect(screen.getByText('Abrir el regalo')).toBeInTheDocument();
    unmount();
    // Al volver, el 25 sigue abierto y el 26 sigue pidiendo la suya.
    await subirse();
    expect(screen.getByRole('button', { name: /viernes 25 en Chiquinquirá, con un regalo por destapar/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sábado 26 en Ráquira, abierta/ })).toBeInTheDocument();
  });

  it('echa pólvora cada medianoche, y no la repite cuando ya la vio completa', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const entrar = async (t: number, completa = false) => {
      hora = t;
      const { unmount } = render(<App />);
      await act(async () => {});
      const suena = () => document.querySelector('.viaje')!.classList.contains('polvora');
      const hubo = suena();
      if (completa) {
        await act(async () => { vi.advanceTimersByTime(9100); });
        expect(suena()).toBe(false);
      }
      unmount();
      return hubo;
    };
    expect(await entrar(PRIMERA - 60_000 * 90)).toBe(false); // 10:30 p. m.
    expect(await entrar(PRIMERA)).toBe(true); // 12:00 a. m. del 25, y recarga en la mitad
    expect(await entrar(PRIMERA + 20_000, true)).toBe(true); // la vuelve a ver, ahora completa
    expect(await entrar(PRIMERA + 60_000)).toBe(false);
    expect(await entrar(PRIMERA + DIA + 3 * 3_600_000)).toBe(true); // 3 a. m. del 26
    expect(await entrar(PRIMERA + 2 * DIA + 9 * 3_600_000)).toBe(false); // 9 a. m. del 27
  });

  it('si el navegador tiene el sonido bloqueado, pide un toque durante la pólvora', async () => {
    hora = PRIMERA - 10 * 60_000;
    const { unmount } = render(<App />);
    await act(async () => {});
    expect(screen.queryByText('Toca aquí para oír la pólvora')).not.toBeInTheDocument();
    unmount();
    hora = PRIMERA;
    render(<App />);
    await act(async () => {});
    expect(screen.getByText('Toca aquí para oír la pólvora')).toBeInTheDocument();
    await act(async () => { fireEvent.click(screen.getByText('Apagar el sonido')); });
    expect(screen.queryByText('Toca aquí para oír la pólvora')).not.toBeInTheDocument();
    silenciar(false);
  });

  it('los secretos cuentan una sola vez y se recuerdan', async () => {
    hora = PRIMERA - 9 * 3_600_000; // 3 p. m. del 24
    const { unmount } = await subirse();
    expect(document.querySelector('.viaje')).toHaveClass('dia');
    expect(screen.getByText('Secretos: 0 de 8')).toBeInTheDocument();
    const pitar = () => act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Pitar' })); });
    await pitar();
    expect(screen.getByText('Secreto 1 de 8')).toBeInTheDocument();
    await pitar();
    expect(screen.getByText('Secretos: 1 de 8')).toBeInTheDocument();
    unmount();
    await subirse();
    expect(screen.getByText('Secretos: 1 de 8')).toBeInTheDocument();
  });

  it('sin servidor sigue contando y deja jugar', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('sin red'); }));
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(PRIMERA + 10 * 3_600_000);
    await subirse();
    expect(screen.getByRole('alert')).toHaveTextContent('Sigo intentando');
    expect(screen.getByRole('button', { name: /viernes 25 en Chiquinquirá, ya se puede abrir/ })).toBeInTheDocument();
  });

  it('aguanta respuestas raras del servidor', async () => {
    for (const cuerpo of [null, {}, { ahora: 'ayer', puertas: [] }, { ahora: 1, puertas: null }]) {
      vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => cuerpo })));
      const { unmount } = await subirse();
      expect(document.querySelectorAll('.ruta button')).toHaveLength(5);
      unmount();
    }
  });
});

describe('las respuestas que llegan tarde', () => {
  it('una vieja no pisa a la nueva', async () => {
    const pendientes: ((v: unknown) => void)[] = [];
    vi.stubGlobal('fetch', vi.fn(() => new Promise((ok) => pendientes.push(ok))));
    const { result } = renderHook(() => useCalendario());
    const hay = () => result.current.puertas.filter((p) => p.regalo).map((p) => p.dia);
    let respuesta: Promise<string> | undefined;
    act(() => { respuesta = result.current.probarClave(25, 'prueba25'); });
    const responder = (i: number, claves: Record<number, string>) => act(async () => { pendientes[i]({ ok: true, json: async () => con(DOMINGO, claves) }); });
    await responder(1, { 25: claveDe(25) });
    expect(await respuesta).toBe('bien');
    expect(hay()).toEqual([25]);
    await responder(0, {});
    expect(hay()).toEqual([25]);
    vi.unstubAllGlobals();
  });
});

describe('el guion de la pólvora', () => {
  it('todo estallido suena en el mismo segundo en que se ve, y su silbido acaba ahí', () => {
    for (let vez = 0; vez < 25; vez++) {
      const { tiros, golpes } = escribirGuion();
      tiros.forEach((tiro) => {
        expect(golpes.some((g) => g.t === tiro.estalla && /^(trueno|grande)/.test(g.toma))).toBe(true);
        if (tiro.dura) expect(golpes.some((g) => g.toma === 'silbido' && Math.abs(g.t + 1 / g.ritmo! - tiro.estalla) < 1e-9)).toBe(true);
        expect((tiro.estalla * 4) % 1).toBeCloseTo(0, 9); // cae sobre el pulso
      });
      const truenos = golpes.filter((g) => /^(trueno|grande)/.test(g.toma));
      expect(truenos).toHaveLength(tiros.length);
      expect(golpes.every((g, i) => !i || g.t >= golpes[i - 1].t)).toBe(true);
    }
  });

  it('arranca a las 12 y trae las tres figuras', () => {
    const { tiros } = escribirGuion();
    expect(tiros[0]).toMatchObject({ estalla: 0.5, dura: 0 });
    expect(tiros.filter((t) => ['11:11', 'imagen', 'Te amo'].includes(t.tipo)).map((t) => t.tipo)).toEqual(['11:11', 'imagen', 'Te amo']);
  });
});

describe('la red de seguridad', () => {
  it('si una parte falla, avisa y el resto sigue', () => {
    const callar = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onFalla = vi.fn();
    const Rota = () => { throw new Error('ups'); };
    render(<><p>El viaje</p><Red onFalla={onFalla}><Rota /></Red></>);
    expect(screen.getByText('El viaje')).toBeInTheDocument();
    expect(onFalla).toHaveBeenCalledOnce();
    callar.mockRestore();
  });

  it('el servidor contesta aunque la dirección venga dañada', () => {
    for (const url of [undefined, '//', '/api/navidad?k25=%E0%A4%A', '/api/navidad?k25=' + 'x'.repeat(5000)]) {
      let cuerpo = '';
      servidor({ url } as never, { setHeader: () => {}, end: (t: string) => { cuerpo = t; } } as never);
      expect(JSON.parse(cuerpo).puertas).toHaveLength(5);
    }
  });
});
