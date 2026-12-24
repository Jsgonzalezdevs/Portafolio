import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { cuenta, desdeMedianoche, diaDeColombia, esDeNoche, fecha, nombreDelDia, useCalendario, useGanadas, useNoches, useSecretos, useVistos, type Puerta as DatosPuerta } from './calendario';
import { Casas, Fondo, Luces, paradaDe, Pareja, Pasacalle } from './Escena';
import { premio, unVolador, type Guion, type Tipo } from './guion';
import { CASAS, type Casa, type Ventana } from './plano';
import { lugar, Puerta } from './Puerta';
import { Cuarto } from './Cuarto';
import { Polvora } from './Polvora';
import { Red } from './Red';
import { enPlano, SECRETOS, TOQUES, TOTAL, type Id } from './secretos';
import { alCambiarSonido, cuidarSonido, estadoSonido, silenciar, sonar } from './sonido';

const Pruebas = import.meta.env.DEV ? lazy(() => import('./Pruebas').then((m) => ({ default: m.Pruebas }))) : null;

const REGANOS = [
  'Toc, toc. Todavía no, mi vida.',
  'Mi amor, te estoy viendo.',
  'Empujar más duro no sirve.',
  'La llave la tengo yo.',
  'Suelta esa puerta, señorita.',
  'Ni con cara de puchero.',
];

/** Lo que grita el pasacalle mientras suena la pólvora. */
const GRITOS: Record<string, string> = {
  '24 de diciembre': '¡Falta una noche!',
  '25 de diciembre': '¡Feliz Navidad!',
  '26 de diciembre': '¡Se abrió la 26!',
  '27 de diciembre': '¡Hoy llegas!',
  '28 de diciembre': '¡Se abrió la 28!',
  '29 de diciembre': '¡Se abrió la 29!',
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

export function App() {
  const { puertas, ahora, enHora, fallo, probarClave } = useCalendario();
  const [ganadas, ganar] = useGanadas();
  const [vistos, ver] = useVistos();
  const [noches, marcarNoche] = useNoches();
  const [polvora, setPolvora] = useState(false);
  const [secretos, encontrar] = useSecretos();
  const [voladores, setVoladores] = useState<{ id: number; guion: Guion }[]>([]);
  const [dicho, setDicho] = useState<{ texto: string; detalle: string; y: number; lado: 'izq' | 'der'; vez: number } | null>(null);
  const [sacudida, setSacudida] = useState<{ que: string; vez: number } | null>(null);
  const [cieloElegido, setCieloElegido] = useState<'noche' | 'dia' | null>(null);
  const tocados = useRef<Partial<Record<Id, number>>>({});
  const vez = useRef(0);
  const [dentro, setDentro] = useState<{ dia: number; desde: DOMRect; nueva: boolean } | null>(null);
  const [abriendo, setAbriendo] = useState<number | null>(null);
  const [aviso, setAviso] = useState<{ dia: number; texto: string } | null>(null);
  const [foto, setFoto] = useState<Ventana | null>(null);
  const sonido = useSyncExternalStore(alCambiarSonido, estadoSonido);
  const mudo = sonido === 'mudo';
  const toques = useRef(0);
  const carton = useRef<HTMLDivElement>(null);
  const botones = useRef<Record<number, HTMLButtonElement | null>>({});
  const album = useRef<HTMLDialogElement>(null);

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
  const ultima = abiertas.length ? Math.max(...abiertas) : null;

  // Cada medianoche (hora de Colombia), una sola vez por noche: con la página
  // abierta arranca a las 12 en punto; si llega un rato después, al entrar.
  const hoy = diaDeColombia(ahora);
  const tocaPolvora = enHora && desdeMedianoche(ahora) < TRASNOCHO && !noches.includes(hoy);
  useEffect(() => {
    if (tocaPolvora) setPolvora(true);
  }, [tocaPolvora]);
  // Se anota al terminar y no al empezar: si recarga en la mitad, la vuelve a ver.
  const apagarPolvora = useCallback(() => {
    marcarNoche(hoy);
    setPolvora(false);
  }, [marcarNoche, hoy]);

  // Los últimos diez segundos se cuentan en grande.
  const faltan = siguiente ? Math.ceil((siguiente.abre - ahora) / 1000) : Infinity;
  const ultimos = faltan <= 10 && !polvora;
  useEffect(() => {
    if (ultimos) sonar.tic(faltan <= 3);
  }, [ultimos, faltan]);

  // Que no se lo pierda por estar leyendo arriba: la página baja sola hasta el barrio.
  const espectaculo = ultimos || polvora;
  useEffect(() => {
    if (espectaculo) carton.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
  }, [espectaculo]);

  useEffect(cuidarSonido, []);

  useEffect(() => {
    if (!aviso) return;
    const t = window.setTimeout(() => setAviso(null), 4200);
    return () => window.clearTimeout(t);
  }, [aviso]);

  useEffect(() => {
    const d = album.current;
    if (foto && d && !d.open) d.showModal();
  }, [foto]);

  const tocar = (casa: Casa) => {
    if (abriendo || dentro) return;
    const boton = botones.current[casa.dia]!;
    if (ahora < horaDe(puertas, casa.dia)) {
      sonar.toc();
      boton.animate(
        [{ transform: 'none' }, { transform: 'translateX(-2.5%) rotate(-1deg)' }, { transform: 'translateX(2.5%) rotate(1deg)' }, { transform: 'translateX(-1.5%)' }, { transform: 'none' }],
        { duration: 320 },
      );
      setAviso({ dia: casa.dia, texto: REGANOS[toques.current++ % REGANOS.length] });
      return;
    }
    setAviso(null);
    setDicho(null);
    const desde = boton.getBoundingClientRect();
    if (abiertas.includes(casa.dia)) {
      setDentro({ dia: casa.dia, desde, nueva: false });
      return;
    }
    sonar.toc();
    window.setTimeout(sonar.bisagra, 260);
    setAbriendo(casa.dia);
    window.setTimeout(() => setDentro({ dia: casa.dia, desde, nueva: true }), 1150);
  };

  const mirarRegalo = useCallback((dia: number) => {
    ganar(dia);
    ver(dia);
  }, [ganar, ver]);

  const salir = useCallback(() => {
    if (dentro?.nueva && ganadas.includes(dentro.dia)) window.setTimeout(sonar.bombillos, 250);
    setDentro(null);
    setAbriendo(null);
  }, [dentro, ganadas]);

  const [arriba, abajo] = polvora
    ? [`Mi amor, ya es ${fecha(ahora)}`, GRITOS[fecha(ahora)] ?? '¡Te amo!']
    : ultimos
    ? [sonido === 'dormido' ? 'Mi vida, toca la pantalla' : 'Mi vida, mira el cielo', String(faltan)]
    : listas.length
    ? [listas.length > 2 ? `Mi princesa, están tocando en ${listas.length} casas` : `Mi princesa, están tocando en la ${enLista(listas, 'del ', ' y la ')}`, 'Abre la puerta']
    : porDestapar.length
      ? ['Mi vida, ya puedes destapar', `${porDestapar.length > 1 ? 'los regalos' : 'el regalo'}`]
      : faltaMitad.length
        ? [`Mi 11:11, ${faltaMitad.length > 1 ? 'te faltan mitades' : 'te falta una mitad'}`, 'búscame']
        : siguiente
          ? [siguiente.dia === 25 ? 'Mi amor, la primera puerta se abre en' : `Mi princesa, la puerta del ${siguiente.dia} se abre en`, cuenta(siguiente.abre - ahora)]
          : ['Todo el barrio ya lo sabe', 'Te amo, mi vida'];

  const faltaSonido = sonido === 'dormido' && (polvora || faltan <= 120);

  useEffect(() => {
    if (!dicho) return;
    const t = window.setTimeout(() => setDicho(null), 3600);
    return () => window.clearTimeout(t);
  }, [dicho]);

  const echar = (guion: Guion) => {
    const id = ++vez.current;
    // Máximo cinco a la vez, para no ahogar el celular si toca sin parar.
    setVoladores((v) => (v.length < 5 ? [...v, { id, guion }] : v));
  };
  const apagarVolador = useCallback((id: number) => setVoladores((v) => v.filter((x) => x.id !== id)), []);

  /** Tocó algo del barrio: eso responde, y si es la primera vez cuenta como secreto. */
  const descubrir = (id: Id, e: React.MouseEvent<HTMLElement>, clave: string = id) => {
    if (polvora) return;
    const s = SECRETOS[id];
    const caja = e.currentTarget.getBoundingClientRect();
    const plano = carton.current!.getBoundingClientRect();
    // Con teclado no hay punto: se toma el centro de lo que tocó.
    const px = e.detail ? e.clientX : caja.left + caja.width / 2;
    const py = e.detail ? e.clientY : caja.top + caja.height * 0.7;
    const n = tocados.current[id] ?? 0;
    tocados.current[id] = n + 1;

    if (id === 'cielo') echar(unVolador(px / innerWidth, Math.max(0.05, py / innerHeight), (['bola', 'flor', 'corazon', 'sauce'] as Tipo[])[n % 4]));
    else if (id === 'luna') { sonar.flor(noche ? 12 : 5); setCieloElegido(noche ? 'dia' : 'noche'); }
    else if (id === 'nevado') sonar.papel();
    else if (id === 'ocobo') sonar.hoja();
    else if (id === 'ropa') sonar.chapuzon();
    else if (id === 'pareja') sonar.bombillos();
    else if (id === 'pasacalle') sonar.toc();
    else sonar.flor(11);
    setSacudida({ que: clave, vez: ++vez.current });
    setAviso(null);

    const nuevo = !secretos.includes(s.n);
    encontrar(s.n);
    const van = secretos.length + (nuevo ? 1 : 0);
    // El cielo se toca muchas veces: solo habla la primera y de vez en cuando.
    if (id === 'cielo' && !nuevo && n % 4) return;
    const y = Math.max(20, Math.min(96, ((caja.top + (id === 'cielo' ? caja.height : 0) - plano.top) / plano.height) * 100));
    setDicho({ texto: s.dice[Math.min(n, s.dice.length - 1)], detalle: nuevo ? `Secreto ${van} de ${TOTAL}` : '', y, lado: (caja.left + caja.width / 2 - plano.left) / plano.width < 0.5 ? 'izq' : 'der', vez: vez.current });
    if (nuevo && van === TOTAL) {
      window.setTimeout(() => {
        setDicho({ texto: 'Los encontraste todos. Me faltaba contarte uno: te amo.', detalle: `${TOTAL} de ${TOTAL}`, y: 60, lado: 'izq', vez: ++vez.current });
        echar(premio());
      }, 1900);
    }
  };
  const [px, py] = paradaDe(ultima);
  const tiembla = (que: string) => (sacudida?.que === que ? `tiembla-${sacudida.vez % 2}` : '');

  const casaAviso = aviso && CASAS.find((c) => c.dia === aviso.dia);

  return (
    <div className={`pagina ${noche ? 'noche' : 'dia'} ${todas ? 'fiesta' : ''} ${polvora ? 'polvora' : ''}`}>
      <header className="saludo">
        <h1>No te pude comprar el calendario de Trendy, así que te hice un barrio.</h1>
        <p>
          Desde el 25, cada medianoche se abre una casa con un juego. Si ganas, te llevas media clave de un regalo. La otra mitad la tengo yo, para cuando llegues.
        </p>
        <button type="button" className="sonido" aria-pressed={!mudo} onClick={() => silenciar(!mudo)}>
          {mudo ? 'Prender el sonido' : 'Apagar el sonido'}
        </button>
        {nocheReal && noches.length > 0 && !polvora && (
          <button type="button" className="sonido repetir" onClick={() => setPolvora(true)}>Echar la pólvora otra vez</button>
        )}
      </header>

      <main className="calendario">
        <p className="solo-lector" role="status">
          {listas.length ? `Ya puedes abrir: ${listas.map((p) => nombreDelDia(p.dia)).join(', ')}.` : siguiente ? `Faltan ${minuto(siguiente.abre - ahora)} para la puerta del ${nombreDelDia(siguiente.dia)}.` : 'Todas las puertas están abiertas.'}
        </p>
        <div ref={carton} className="carton">
          <span className="ojal" aria-hidden="true" />
          <div className={`impresion ${tiembla('nevado') && `nevando ${tiembla('nevado')}`} ${tiembla('ropa') && `sacude-ropa ${tiembla('ropa')}`} ${tiembla('ocobo-1') && `sacude-ocobo ${tiembla('ocobo-1')}`} ${tiembla('ocobo-2') && `sacude-ocobo ${tiembla('ocobo-2')}`}`}>
            <Fondo />
            <Casas abiertas={abiertas} />
          </div>
          <div className={`quienes ${tiembla('pareja') && `contentos ${tiembla('pareja')}`}`}><Pareja hasta={ultima} /></div>
          {TOQUES.map((t) => (
            <button key={t.clave} type="button" className={`toque ${t.id}`} style={enPlano(t)} aria-label={SECRETOS[t.id].nombre} onClick={(e) => descubrir(t.id, e, t.clave)} />
          ))}
          <button type="button" className="toque pareja-toque" style={enPlano({ x: px - 48, y: py - 112, w: 96, h: 116 })} aria-label={SECRETOS.pareja.nombre} onClick={(e) => descubrir('pareja', e)} />
          {sacudida?.que.startsWith('ocobo') && (
            <div key={sacudida.vez} className={`florecitas ${sacudida.que}`} aria-hidden="true">
              {Array.from({ length: 16 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 6) * 0.07}s`, background: ['#f77fb0', '#ffc4da', '#e8508f'][i % 3] }} />)}
            </div>
          )}
          {CASAS.map((casa) => (
            <Puerta
              key={casa.dia}
              ref={(el) => { botones.current[casa.dia] = el; }}
              casa={casa}
              estado={abiertas.includes(casa.dia) || abriendo === casa.dia ? 'abierta' : ahora >= horaDe(puertas, casa.dia) ? 'lista' : 'cerrada'}
              regalo={!abiertas.includes(casa.dia) ? 'nada' : vistos.includes(casa.dia) ? 'visto' : porDestapar.some((p) => p.dia === casa.dia) ? 'listo' : 'sellado'}
              onToque={() => tocar(casa)}
            />
          ))}
          {CASAS.flatMap((casa) => casa.ventanas.map((v, i) => {
            const prendida = abiertas.includes(casa.dia);
            return (
              <button key={v.foto} type="button" className={`ventana ${prendida ? 'prendida' : ''}`} style={{ ...lugar(v), '--i': casa.dia - 25 } as React.CSSProperties} disabled={!prendida} onClick={() => setFoto(v)} aria-label={prendida ? `Ver la foto de la casa ${casa.dia}${i ? ', segunda ventana' : ''}` : `Ventana de la casa ${casa.dia}, apagada`}>
                {prendida && <img src={v.foto} alt="" />}
                <span className="postigo izq" style={{ background: casa.puerta.color }} />
                <span className="postigo der" style={{ background: casa.puerta.color }} />
              </button>
            );
          }))}
          <Luces abiertas={abiertas} />
          <div className={`tela ${tiembla('pasacalle') && `zarandeada ${tiembla('pasacalle')}`}`}><Pasacalle arriba={arriba} abajo={abajo} /></div>
          {(todas || polvora) && <Petalos />}
          {casaAviso && (
            <div key={`${aviso.dia}-${aviso.texto}`} className={`globo ${casaAviso.puerta.bisagra}`} role="status" style={{ top: lugar(casaAviso.puerta).top }}>
              <strong>{aviso.texto}</strong>
              {ahora < horaDe(puertas, aviso.dia) && <span>Se abre el {nombreDelDia(aviso.dia)} a las 12:00 a. m.</span>}
            </div>
          )}
          {dicho && !casaAviso && (
            <div key={dicho.vez} className={`globo ${dicho.lado}`} role="status" style={{ top: `${dicho.y}%` }}>
              <strong>{dicho.texto}</strong>
              {dicho.detalle && <span>{dicho.detalle}</span>}
            </div>
          )}
        </div>
        <p className="van">
          {secretos.length === TOTAL ? 'Ya conoces todos los secretos del barrio.' : secretos.length ? `Secretos del barrio: ${secretos.length} de ${TOTAL}. Toca todo lo que veas.` : `El barrio esconde ${TOTAL} secretos. Toca todo lo que veas.`}
        </p>
        <footer className="reverso">
          <p>Contenido: 5 regalos, 4 juegos, 8 secretos, 1 barrio y 2 personas. Edición de un solo ejemplar, hecha en Ibagué por tu gordito. No se aceptan devoluciones. Imagen de Stitch: PNGimg, CC BY-NC 4.0.</p>
          <button type="button" className={`codigo ${tiembla('codigo') && `escaneado ${tiembla('codigo')}`}`} aria-label={SECRETOS.codigo.nombre} onClick={(e) => descubrir('codigo', e)}>
          <svg viewBox="0 0 104 46" aria-hidden="true">
            {[2, 3, 1, 4, 1, 2, 1, 3, 2, 1, 1, 4, 2, 1, 3, 1, 2, 2].map((a, i, l) => <rect key={i} x={l.slice(0, i).reduce((s, v) => s + v + 3, 4)} width={a} height="31" y="2" />)}
            <text x="52" y="44">11 11 11 11</text>
          </svg>
          </button>
        </footer>
        {fallo && <p className="sin-red" role="alert">No hay conexión con el barrio. Sigo intentando.</p>}
      </main>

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
            <button type="button" onClick={() => album.current?.close()}>Cerrar la ventana</button>
          </figure>
        )}
      </dialog>
    </div>
  );
}

const enLista = (puertas: DatosPuerta[], antes: string, y: string) => puertas.map((p) => `${antes}${p.dia}`).join(y);
const horaDe = (puertas: DatosPuerta[], dia: number) => puertas.find((p) => p.dia === dia)!.abre;

/** Cuando ya abrió las cinco, los ocobos sueltan flores sobre el barrio. */
function Petalos() {
  return (
    <div className="petalos" aria-hidden="true">
      {Array.from({ length: 26 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 37) % 101}%`, animationDelay: `${-(i * 1.37) % 9}s`, animationDuration: `${7 + (i % 5) * 1.3}s`, background: ['#f77fb0', '#ffc4da', '#e8508f'][i % 3] }} />
      ))}
    </div>
  );
}
