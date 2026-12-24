import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { cuenta, desdeMedianoche, diaDeColombia, esDeNoche, fecha, nombreDelDia, useCalendario, useGanadas, useNoches, useSecretos, useVistos } from './calendario';
import { Cuarto } from './Cuarto';
import { premio, unVolador, type Guion, type Tipo } from './guion';
import { Polvora } from './Polvora';
import { Red } from './Red';
import { SECRETOS, TOTAL, type Id } from './secretos';
import { alCambiarSonido, cuidarSonido, estadoSonido, silenciar, sonar } from './sonido';
import { comoUnJuego, hundir } from './tacto';
import { retrato } from './viaje/gente';
import { Motor } from './viaje/motor';
import { PARADAS, parqueoDe, SALIDA, type Foto } from './viaje/ruta';

const Pruebas = import.meta.env.DEV ? lazy(() => import('./Pruebas').then((m) => ({ default: m.Pruebas }))) : null;

/** Lo que él dice cuando ella llega a un peaje que sigue cerrado. */
const REGANOS = [
  'Hasta aquí por hoy, mi vida. El peaje está cerrado.',
  'Mi amor, te estoy viendo.',
  'Acelerar más duro no lo abre.',
  'Ni pitando nos dejan pasar.',
  'Suelta ese acelerador, señorita.',
  'Ni con cara de puchero.',
];
/** Lo que dice el letrero mientras suena la pólvora. */
const GRITOS: Record<string, string> = {
  '24 de diciembre': '¡Falta una noche!',
  '25 de diciembre': '¡Feliz Navidad!',
  '26 de diciembre': '¡A Ráquira!',
  '27 de diciembre': '¡Hoy llegas!',
  '28 de diciembre': '¡Al Pueblito!',
  '29 de diciembre': '¡Llegamos a Ibagué!',
  '1 de enero': '¡Feliz año!',
};
/** Si abre la página hasta esta hora de la madrugada, igual le toca la pólvora de esa noche. */
const TRASNOCHO = 6 * 3_600_000;

const minuto = (ms: number) => {
  const m = Math.ceil(ms / 60000);
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  return [d && `${d} ${d === 1 ? 'día' : 'días'}`, h && `${h} h`, `${m % 60} min`].filter(Boolean).join(' ');
};
/** Lo que cabe en el letrero del peaje. */
const corta = (ms: number) => cuenta(ms).replace(/(\d+ días?) (\d+):(\d+):\d+/, '$1 $2:$3');
const pueblo = (dia: number) => PARADAS[dia - 25].pueblo;

interface Dicho { texto: string; detalle?: string; vez: number }

export function App() {
  const { puertas, ahora, enHora, fallo, probarClave } = useCalendario();
  const [ganadas, ganar] = useGanadas();
  const [vistos, ver] = useVistos();
  const [noches, marcarNoche] = useNoches();
  const [secretos, encontrar] = useSecretos();
  const [arranco, setArranco] = useState(false);
  const [polvora, setPolvora] = useState(false);
  const [voladores, setVoladores] = useState<{ id: number; guion: Guion }[]>([]);
  const [dicho, setDicho] = useState<Dicho | null>(null);
  const [cerca, setCerca] = useState<number | null>(null);
  const [cieloElegido, setCieloElegido] = useState<'noche' | 'dia' | null>(null);
  const [dentro, setDentro] = useState<{ dia: number; desde: DOMRect; nueva: boolean } | null>(null);
  const [bajando, setBajando] = useState(false);
  // Él sale solo de Ibagué; ella se sube el 25 en Chiquinquirá.
  const [juntos, setJuntos] = useState(ganadas.length > 0);
  const recienSubida = useRef(false);
  const [andando, setAndando] = useState(false);
  const [foto, setFoto] = useState<Foto | null>(null);
  const sonido = useSyncExternalStore(alCambiarSonido, estadoSonido);
  const mudo = sonido === 'mudo';
  const lienzo = useRef<HTMLCanvasElement>(null);
  const motor = useRef<Motor | null>(null);
  const album = useRef<HTMLDialogElement>(null);
  const tocados = useRef<Partial<Record<Id, number>>>({});
  const toques = useRef(0);
  const vez = useRef(0);

  // Mientras está adentro de una casa nueva, afuera sigue apagada: se prende al salir.
  const abiertas = useMemo(() => (dentro?.nueva ? ganadas.filter((d) => d !== dentro.dia) : ganadas), [ganadas, dentro]);
  const nocheReal = esDeNoche(ahora);
  const noche = polvora || (cieloElegido ? cieloElegido === 'noche' : nocheReal);
  const siguiente = puertas.find((p) => ahora < p.abre);
  const listas = puertas.filter((p) => ahora >= p.abre && !abiertas.includes(p.dia));
  const porDestapar = puertas.filter((p) => p.regalo && abiertas.includes(p.dia) && !vistos.includes(p.dia));
  // Ya ganó su mitad y ya es la fecha: solo falta que Julián le diga la otra.
  const faltaMitad = puertas.filter((p) => ahora >= p.destapa && !p.regalo && abiertas.includes(p.dia));
  const todas = abiertas.length === puertas.length;
  const ocupado = !!dentro || !!foto;

  const decir = useCallback((texto: string, detalle?: string) => setDicho({ texto, detalle, vez: ++vez.current }), []);
  useEffect(() => {
    if (!dicho) return;
    const t = window.setTimeout(() => setDicho(null), 5200);
    return () => window.clearTimeout(t);
  }, [dicho]);

  /* ---------- la pólvora de medianoche ---------- */
  // Una sola vez por noche: con la página abierta arranca a las 12 en punto; si llega
  // un rato después, al entrar. Se anota al terminar: si recarga en la mitad, la repite.
  const hoy = diaDeColombia(ahora);
  const tocaPolvora = enHora && desdeMedianoche(ahora) < TRASNOCHO && !noches.includes(hoy);
  useEffect(() => {
    if (tocaPolvora) setPolvora(true);
  }, [tocaPolvora]);
  const apagarPolvora = useCallback(() => {
    marcarNoche(hoy);
    setPolvora(false);
  }, [marcarNoche, hoy]);
  const faltan = siguiente ? Math.ceil((siguiente.abre - ahora) / 1000) : Infinity;
  const ultimos = faltan <= 10 && !polvora;
  useEffect(() => {
    if (ultimos) sonar.tic(faltan <= 3);
  }, [ultimos, faltan]);
  const faltaSonido = sonido === 'dormido' && (polvora || faltan <= 120);
  const echar = (guion: Guion) => {
    const id = ++vez.current;
    // Máximo cinco a la vez, para no ahogar el celular si toca sin parar.
    setVoladores((v) => (v.length < 5 ? [...v, { id, guion }] : v));
  };
  const apagarVolador = useCallback((id: number) => setVoladores((v) => v.filter((x) => x.id !== id)), []);

  /* ---------- secretos ---------- */
  const descubrir = (id: Id, x = innerWidth / 2, y = innerHeight / 3) => {
    if (polvora || !arranco) return;
    const s = SECRETOS[id];
    const n = tocados.current[id] ?? 0;
    tocados.current[id] = n + 1;
    if (id === 'cielo') echar(unVolador(x / innerWidth, Math.max(0.05, y / innerHeight), (['bola', 'flor', 'corazon', 'sauce'] as Tipo[])[n % 4]));
    else if (id === 'luna') { sonar.flor(noche ? 12 : 5); setCieloElegido(noche ? 'dia' : 'noche'); }
    else if (id === 'vaca') sonar.mu();
    else if (id === 'campana') sonar.campana();
    else if (id === 'olla') sonar.papel();
    else if (id === 'ocobo') sonar.hoja();
    else if (id === 'pareja') sonar.bombillos();
    const nuevo = !secretos.includes(s.n);
    encontrar(s.n);
    // El cielo y el pito se tocan muchas veces: solo habla la primera y de vez en cuando.
    if ((id === 'cielo' || id === 'pito') && !nuevo && n % 4) return;
    const van = secretos.length + (nuevo ? 1 : 0);
    decir(s.dice[Math.min(n, s.dice.length - 1)], nuevo ? `Secreto ${van} de ${TOTAL}` : undefined);
    if (nuevo && van === TOTAL) {
      window.setTimeout(() => {
        decir('Los encontraste todos. Me faltaba contarte uno: te amo.', `${TOTAL} de ${TOTAL}`);
        echar(premio());
      }, 2600);
    }
  };

  /* ---------- el viaje ---------- */
  const avisos = { descubrir, llegar: (i: number) => { if (i) setJuntos(true); decir(PARADAS[i].llegada); }, peaje: (i: number) => regana(i) };
  const alDia = useRef(avisos);
  useEffect(() => { alDia.current = avisos; });
  const [desde] = useState(() => (ganadas.length ? parqueoDe(PARADAS[Math.max(...ganadas) - 25]) : SALIDA - 120));

  useEffect(() => {
    const m = new Motor(lienzo.current!, {
      llegar: (i) => alDia.current.llegar(i),
      peaje: (i) => alDia.current.peaje(i),
      tocar: (que, x, y) => alDia.current.descubrir(que, x, y),
      cerca: setCerca,
      motor: setAndando,
    }, desde);
    motor.current = m;
    return () => m.apagar();
  }, [desde]);
  useEffect(() => {
    if (!motor.current) return;
    motor.current.estado = {
      paradas: puertas.map((p) => ({ abierta: ahora >= p.abre, ganada: abiertas.includes(p.dia), regalo: porDestapar.some((q) => q.dia === p.dia) })),
      cuenta: siguiente ? corta(siguiente.abre - ahora) : '',
      noche,
      fiesta: polvora || todas,
      truena: polvora,
      regalos: Math.max(0, 5 - vistos.length),
      juntos,
      portada: !arranco,
      pausa: ocupado,
    };
  });

  function regana(i: number) {
    decir(REGANOS[toques.current++ % REGANOS.length], `El peaje de ${PARADAS[i].pueblo} abre el ${nombreDelDia(PARADAS[i].dia)} a las 12:00 a. m.`);
  }
  const entrar = (i: number) => {
    if (dentro || bajando) return;
    const { dia } = PARADAS[i];
    setDicho(null);
    setBajando(true);
    motor.current?.bajarse(i, () => {
      sonar.toc();
      window.setTimeout(sonar.bisagra, 180);
      setBajando(false);
      if (!juntos) recienSubida.current = true;
      setJuntos(true);
      setDentro({ dia, desde: motor.current!.puertaDe(i), nueva: !ganadas.includes(dia) });
    });
  };
  /** Desde el mapa: si el peaje ya abrió, el carro va solo y se bajan. */
  const irA = (i: number) => {
    if (dentro || bajando) return;
    setArranco(true);
    if (ahora < puertas[i].abre) {
      sonar.toc();
      return regana(i);
    }
    if (cerca === i) return entrar(i);
    if (i) setJuntos(true);
    motor.current?.irA(i, () => entrar(i));
  };
  const mirarRegalo = useCallback((dia: number) => {
    ganar(dia);
    ver(dia);
  }, [ganar, ver]);
  const salir = useCallback(() => {
    if (dentro?.nueva && ganadas.includes(dentro.dia)) window.setTimeout(sonar.bombillos, 250);
    setDentro(null);
    motor.current?.subirse();
    if (recienSubida.current) {
      recienSubida.current = false;
      decir('Súbete, mi amor. La próxima parada es Ráquira.');
    }
  }, [dentro, ganadas, decir]);

  const pedal = (sentido: -1 | 0 | 1) => motor.current?.acelerar(sentido);
  const pitar = () => {
    motor.current?.pitar();
    descubrir('pito');
  };
  const soltarPito = () => motor.current?.soltarPito();
  const arrancar = () => {
    setArranco(true);
    motor.current?.prender();
    decir(!juntos ? (listas.length ? 'Ya abrieron el peaje, mi amor. Acelera, que voy por ti.' : 'Salgo de Ibagué por ti, mi amor. Primera parada: Chiquinquirá.')
      : listas.length ? `Ya abrieron el peaje. Acelera, que nos esperan en ${pueblo(listas[0].dia)}.` : 'Qué bueno verte, mi vida. ¿Damos una vuelta?');
  };

  const girarLlave = () => (andando ? motor.current?.apagarMotor() : motor.current?.prender());

  const teclas = useRef({ pitar, girarLlave, entrar: () => {} });
  useEffect(() => { teclas.current = { pitar, girarLlave, entrar: () => cerca !== null && entrar(cerca) }; });
  const maneja = arranco && !ocupado && !bajando;
  useEffect(() => {
    if (!maneja) return;
    const baja = (e: KeyboardEvent) => {
      const boton = e.target instanceof HTMLElement && e.target.closest('button, input, a');
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { pedal(e.key === 'ArrowRight' ? 1 : -1); e.preventDefault(); }
      else if (e.key === ' ' && !boton) { if (!e.repeat) teclas.current.pitar(); e.preventDefault(); }
      else if (e.key === 'Enter' && !e.repeat && !boton) teclas.current.entrar();
      else if (e.key.toLowerCase() === 'm' && !e.repeat && !e.metaKey && !e.ctrlKey) teclas.current.girarLlave();
    };
    const sube = (e: KeyboardEvent) => {
      if (e.key.startsWith('Arrow')) pedal(0);
      else if (e.key === ' ') soltarPito();
    };
    const suelta = () => { pedal(0); soltarPito(); };
    window.addEventListener('keydown', baja);
    window.addEventListener('keyup', sube);
    window.addEventListener('blur', suelta);
    return () => {
      suelta();
      window.removeEventListener('keydown', baja);
      window.removeEventListener('keyup', sube);
      window.removeEventListener('blur', suelta);
    };
  }, [maneja]);

  useEffect(cuidarSonido, []);
  useEffect(comoUnJuego, []);
  useEffect(() => {
    const d = album.current;
    if (foto && d && !d.open) d.showModal();
  }, [foto]);

  const [arriba, abajo] = polvora
    ? [`Mi amor, ya es ${fecha(ahora)}`, GRITOS[fecha(ahora)] ?? '¡Te amo!']
    : ultimos
      ? [sonido === 'dormido' ? 'Mi vida, toca la pantalla' : 'Mi vida, mira el cielo', String(faltan)]
      : listas.length
        ? [`Abrieron el peaje de ${pueblo(listas[0].dia)}`, 'Acelera, mi princesa']
        : porDestapar.length
          ? ['Mi vida, ya puedes abrir', porDestapar.length > 1 ? 'los regalos' : `el de ${pueblo(porDestapar[0].dia)}`]
          : faltaMitad.length
            ? [`Mi 11:11, ${faltaMitad.length > 1 ? 'te faltan mitades' : 'te falta una mitad'}`, 'búscame']
            : siguiente
              ? [`Mi amor, el peaje de ${pueblo(siguiente.dia)} abre en`, cuenta(siguiente.abre - ahora)]
              : ['Todo Boyacá ya lo sabe', 'Te amo, mi vida'];

  const aqui = cerca !== null && !bajando ? PARADAS[cerca] : null;
  const sostener = (sentido: -1 | 1) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => { e.currentTarget.setPointerCapture?.(e.pointerId); hundir(e.currentTarget, true); pedal(sentido); },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => { hundir(e.currentTarget, false); pedal(0); },
    onPointerCancel: (e: React.PointerEvent<HTMLButtonElement>) => { hundir(e.currentTarget, false); pedal(0); },
  });

  return (
    <div className={`viaje ${noche ? 'noche' : 'dia'} ${arranco ? 'en-camino' : 'en-portada'} ${polvora ? 'polvora' : ''}`}>
      <canvas ref={lienzo} className="mundo" aria-hidden="true" onClick={(e) => (arranco ? motor.current?.tocar(e.clientX, e.clientY) : undefined)} />

      <p className="solo-lector" role="status">
        {listas.length ? `Ya puedes entrar: ${listas.map((p) => `${pueblo(p.dia)}, ${nombreDelDia(p.dia)}`).join('; ')}.` : siguiente ? `Faltan ${minuto(siguiente.abre - ahora)} para llegar a ${pueblo(siguiente.dia)}.` : 'Ya recorrieron todos los pueblos.'}
      </p>

      <div className={`via ${ultimos ? 'ultimos' : ''}`}>
        <span>{arriba}</span>
        <strong key={ultimos ? abajo : 'fijo'}>{abajo}</strong>
      </div>

      {!arranco ? (
        <section className="portada">
          <h1>No te pude comprar el calendario de Trendy, así que voy por ti en el Renault.</h1>
          <p>El 25 te recojo en Chiquinquirá, y cada medianoche abre otro peaje hasta volver a Ibagué. En cada casa ganas media clave de un regalo. La otra mitad la tengo yo.</p>
          <button type="button" className="boton" onClick={arrancar}>{juntos ? 'Súbete, mi amor' : 'Prender el Renault'}</button>
        </section>
      ) : (
        <>
          <nav className="ruta" aria-label="Los pueblos del viaje">
            {PARADAS.map((q, i) => {
              const abierta = ahora >= puertas[i].abre;
              const ganada = abiertas.includes(q.dia);
              const regalo = porDestapar.some((p) => p.dia === q.dia);
              const estado = regalo ? 'con un regalo por destapar' : ganada ? 'abierta, volver a entrar' : abierta ? 'ya se puede abrir' : 'todavía cerrada';
              return (
                <button key={q.dia} type="button" className={`${ganada ? 'ganada' : abierta ? 'abierta' : 'cerrada'} ${regalo ? 'con-regalo' : ''} ${cerca === i ? 'aqui' : ''}`} onClick={() => irA(i)} aria-label={`Puerta del ${nombreDelDia(q.dia)} en ${q.pueblo}, ${estado}`}>
                  <b>{q.dia}</b><span>{q.pueblo}</span>
                </button>
              );
            })}
          </nav>

          {dicho && !ocupado && (
            <div key={dicho.vez} className="dialogo" role="status" onClick={() => setDicho(null)}>
              <img src={retrato('el')} alt="" />
              <p>{dicho.texto}{dicho.detalle && <small>{dicho.detalle}</small>}</p>
            </div>
          )}

          <div className="mandos">
            {aqui && (
              <div className="parada">
                <button type="button" className="boton" onClick={() => entrar(cerca!)}>{juntos ? 'Bajarnos aquí' : 'Recogerte aquí'}</button>
                {abiertas.includes(aqui.dia) && aqui.fotos.map((f, i) => <button key={f.foto} type="button" className="mini-foto" onClick={() => setFoto(f)} aria-label={`Ver la foto de ${aqui.pueblo}${i ? ', la segunda' : ''}`}><img src={f.foto} alt="" /></button>)}
              </div>
            )}
            <button type="button" className="pedal atras" {...sostener(-1)} aria-label="Reversa: mantén presionado">Reversa</button>
            <button type="button" className={`pedal llave ${andando ? 'prendida' : ''}`} onClick={girarLlave} disabled={bajando} aria-label={andando ? 'Apagar el motor' : 'Prender el motor'}>
              <svg viewBox="0 0 24 24" aria-hidden="true" shapeRendering="crispEdges"><path d="M8 2h8v2h2v6h-2v2h-2v9h-2v1h-2V12H8v-2H6V4h2zM10 5v3h4V5zM14 14h3v2h-3zM14 18h2v2h-2z" fill="currentColor" fillRule="evenodd" /></svg>
              Motor
            </button>
            <button
              type="button"
              className="pedal pito"
              onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); hundir(e.currentTarget, true); pitar(); }}
              onPointerUp={(e) => { hundir(e.currentTarget, false); soltarPito(); }}
              onPointerCancel={(e) => { hundir(e.currentTarget, false); soltarPito(); }}
              onClick={(e) => { if (!e.detail) { pitar(); soltarPito(); } }}
            >
              Pitar
            </button>
            <button type="button" className="pedal gas" {...sostener(1)} aria-label="Acelerar: mantén presionado">Acelerar</button>
          </div>
        </>
      )}

      <footer className="tablero">
        <button type="button" aria-pressed={!mudo} onClick={() => silenciar(!mudo)}>{mudo ? 'Prender el sonido' : 'Apagar el sonido'}</button>
        {nocheReal && noches.length > 0 && !polvora && <button type="button" onClick={() => setPolvora(true)}>Echar la pólvora otra vez</button>}
        {arranco && <span>{secretos.length === TOTAL ? 'Encontraste todos los secretos' : `Secretos: ${secretos.length} de ${TOTAL}`}</span>}
        {!arranco && <span>Stitch: PNGimg, CC BY-NC 4.0</span>}
      </footer>
      {fallo && <p className="sin-red" role="alert">No hay señal en la carretera. Sigo intentando.</p>}

      {polvora && <Red onFalla={apagarPolvora}><Polvora onFin={apagarPolvora} /></Red>}
      {!polvora && voladores.map((v) => <Red key={v.id} onFalla={() => apagarVolador(v.id)}><Polvora guion={v.guion} onFin={() => apagarVolador(v.id)} /></Red>)}
      {faltaSonido && <button type="button" className="pide-sonido">Toca aquí para oír la pólvora</button>}
      {Pruebas && <Suspense><Pruebas /></Suspense>}

      {dentro && (
        <Red key={dentro.dia} onFalla={salir}>
          <Cuarto dato={puertas.find((p) => p.dia === dentro.dia)!} ahora={ahora} desde={dentro.desde} ganada={ganadas.includes(dentro.dia)} onClave={(texto) => probarClave(dentro.dia, texto)} onGanar={ganar} onVisto={mirarRegalo} onSalir={salir} />
        </Red>
      )}

      <dialog ref={album} className="album" onClose={() => setFoto(null)} onClick={(e) => { if (e.target === e.currentTarget) album.current?.close(); }}>
        {foto && (
          <figure>
            <img src={foto.grande} alt="Nosotros dos" />
            <figcaption>{foto.nota}</figcaption>
            <button type="button" className="boton" onClick={() => album.current?.close()}>Cerrar la foto</button>
          </figure>
        )}
      </dialog>
    </div>
  );
}
