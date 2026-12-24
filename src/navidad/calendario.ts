import { useCallback, useEffect, useRef, useState } from 'react';
import type { Calendario, Puerta } from '../../api/navidad.js';
import mitades from './mitades.json';

export type { Puerta, Regalo } from '../../api/navidad.js';

const DIA = 86_400_000;
/** Las mismas fechas de api/navidad.js, para contar desde el primer instante. */
export const ABREN = [0, 1, 2, 3, 4].map((i) => Date.parse('2026-12-25T00:00:00-05:00') + i * DIA);

/** Domingo 27, el día que llega Kamila: antes de eso no se destapa nada. */
export const DESTAPE = ABREN[2];

/** La mitad de cada clave que ella se gana jugando. La otra no está en el código. */
export const MITADES: Record<number, string> = mitades;

const SEMANA = ['viernes', 'sábado', 'domingo', 'lunes', 'martes'];
export const nombreDelDia = (dia: number) => `${SEMANA[dia - 25]} ${dia}`;

const pedida = new URLSearchParams(window.location.search).get('simular');
/** Fecha fingida para pruebas. Una fecha mal escrita se ignora. */
const simular = pedida && !Number.isNaN(Date.parse(pedida)) ? pedida : null;
const LLAVE = simular ? 'navidad-prueba' : 'navidad-2026';

function leer(llave: string) {
  try {
    return localStorage.getItem(llave);
  } catch {
    return null;
  }
}
function guardar(llave: string, valor: string) {
  try {
    localStorage.setItem(llave, valor);
  } catch {
    // Navegación privada: se olvida al recargar, nada más.
  }
}

const limpiar = (t: string) => t.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');

/** Las claves completas que ya abrieron su regalo. */
function leerClaves(): Record<string, string> {
  try {
    const guardadas: unknown = JSON.parse(leer(`${LLAVE}-claves`) ?? '{}');
    return guardadas && typeof guardadas === 'object' ? Object.fromEntries(Object.entries(guardadas).filter(([d, c]) => /^2[5-9]$/.test(d) && typeof c === 'string')) : {};
  } catch {
    return {};
  }
}

/** Cuenta regresiva legible: «1 día 04:12:33» o «04:12:33». */
export function cuenta(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const dos = (n: number) => String(n).padStart(2, '0');
  const dias = Math.floor(s / 86400);
  const reloj = `${dos(Math.floor((s % 86400) / 3600))}:${dos(Math.floor((s % 3600) / 60))}:${dos(s % 60)}`;
  return dias ? `${dias} ${dias === 1 ? 'día' : 'días'} ${reloj}` : reloj;
}

const COLOMBIA = 5 * 3_600_000;
/** Qué día es en Colombia, como número corrido, y cuánto ha pasado desde su medianoche. */
export const diaDeColombia = (ms: number) => Math.floor((ms - COLOMBIA) / DIA);
export const desdeMedianoche = (ms: number) => (ms - COLOMBIA) - diaDeColombia(ms) * DIA;
/** «25 de diciembre». */
export const fecha = (ms: number) => new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'long', timeZone: 'America/Bogota' }).format(ms);

/** ¿Es de noche en Colombia? (6 p. m. a 6 a. m., hora de Colombia, UTC-5 fija). */
export const esDeNoche = (ms: number) => {
  const hora = new Date(ms - COLOMBIA).getUTCHours();
  return hora < 6 || hora >= 18;
};

/**
 * El calendario según el servidor. La hora sale de él y no del celular: se
 * guarda la diferencia entre los dos relojes y desde ahí se cuenta. Cuando a un
 * regalo le llega la hora se vuelve a preguntar, y ahí sí viene.
 */
export function useCalendario() {
  const [puertas, setPuertas] = useState<Puerta[]>(() => ABREN.map((abre, i) => ({ dia: 25 + i, abre, destapa: Math.max(abre, DESTAPE), regalo: null })));
  const [segundo, setSegundo] = useState(() => Math.floor((simular ? Date.parse(simular) : Date.now()) / 1000));
  const [fallo, setFallo] = useState(false);
  // Hasta la primera respuesta no se sabe si la hora del celular es de fiar.
  const [enHora, setEnHora] = useState(false);
  const claves = useRef<Record<string, string>>(leerClaves());
  const desfase = useRef(simular ? Date.parse(simular) - Date.now() : 0);

  const turno = useRef(0);

  const preguntar = useCallback(async () => {
    // Si hay varias preguntas en el aire, solo vale la más nueva: una respuesta
    // vieja (de antes de la clave, por ejemplo) no puede pisar a la buena.
    const mio = ++turno.current;
    const espera = new AbortController();
    const limite = window.setTimeout(() => espera.abort(), 9000);
    try {
      const datosDe = new URLSearchParams();
      for (const [dia, clave] of Object.entries(claves.current)) datosDe.set(`k${dia}`, clave);
      if (simular) datosDe.set('simular', new Date(Date.now() + desfase.current).toISOString());
      const respuesta = await fetch(`/api/navidad?${datosDe}`, { cache: 'no-store', signal: espera.signal });
      const datos = (await respuesta.json()) as Calendario;
      if (!respuesta.ok || !Number.isFinite(datos.ahora) || datos.puertas?.length !== ABREN.length) throw new Error('respuesta inesperada');
      if (mio !== turno.current) return datos;
      desfase.current = datos.ahora - Date.now();
      setPuertas(datos.puertas);
      setSegundo(Math.floor(datos.ahora / 1000));
      setFallo(false);
      return datos;
    } catch {
      if (mio === turno.current) setFallo(true);
      return null;
    } finally {
      window.clearTimeout(limite);
      setEnHora(true);
    }
  }, []);

  /**
   * Junta la mitad de ella con la que le dijo Julián. Si es la buena, el celular la
   * recuerda y ese regalo queda abierto; los demás siguen con su propia clave.
   */
  const probarClave = useCallback(async (dia: number, texto: string): Promise<'bien' | 'mal' | 'sin red'> => {
    const suya = limpiar(texto);
    // Por si escribe la clave completa y no solo la mitad que faltaba.
    const completa = suya.startsWith(limpiar(MITADES[dia])) ? suya : limpiar(MITADES[dia]) + suya;
    const antes = claves.current;
    // «*» solo lo entiende el servidor de pruebas de esta Mac.
    claves.current = { ...antes, [dia]: texto === '*' ? '*' : completa };
    const datos = await preguntar();
    if (datos?.puertas.find((p) => p.dia === dia)?.regalo) {
      guardar(`${LLAVE}-claves`, JSON.stringify(claves.current));
      return 'bien';
    }
    claves.current = antes;
    return datos ? 'mal' : 'sin red';
  }, [preguntar]);

  useEffect(() => {
    void preguntar();
    // Se despierta justo al cambiar cada segundo: así el conteo lleva un pulso parejo.
    let reloj = 0;
    const latir = () => {
      const ms = Date.now() + desfase.current;
      setSegundo(Math.floor(ms / 1000));
      reloj = window.setTimeout(latir, 1004 - (ms % 1000));
    };
    latir();
    const volver = () => {
      if (!document.hidden) void preguntar();
    };
    // Volver a la página, recuperar la señal o llevar rato abierta: poner el reloj en hora.
    const enHoraCada = window.setInterval(volver, 5 * 60_000);
    document.addEventListener('visibilitychange', volver);
    window.addEventListener('pageshow', volver);
    window.addEventListener('online', volver);
    return () => {
      window.clearTimeout(reloj);
      window.clearInterval(enHoraCada);
      document.removeEventListener('visibilitychange', volver);
      window.removeEventListener('pageshow', volver);
      window.removeEventListener('online', volver);
    };
  }, [preguntar]);

  const ahora = segundo * 1000;
  // Se cayó la red: insistir hasta que vuelva.
  const pendiente = fallo;
  useEffect(() => {
    if (!pendiente) return;
    const reintento = window.setInterval(() => void preguntar(), 3000);
    const pronto = window.setTimeout(() => void preguntar(), 300);
    return () => {
      window.clearInterval(reintento);
      window.clearTimeout(pronto);
    };
  }, [pendiente, preguntar]);

  return { puertas, ahora, enHora, fallo, probarClave };
}

/** Una lista de días que el celular recuerda: las casas prendidas o los regalos vistos. */
function useDias(llave: string) {
  const [dias, setDias] = useState<number[]>(() => {
    try {
      const guardados: unknown = JSON.parse(leer(llave) ?? '[]');
      return Array.isArray(guardados) ? guardados.filter((d) => typeof d === 'number') : [];
    } catch {
      return [];
    }
  });
  const agregar = useCallback((dia: number) => {
    setDias((antes) => {
      if (antes.includes(dia)) return antes;
      const nuevos = [...antes, dia];
      guardar(llave, JSON.stringify(nuevos));
      return nuevos;
    });
  }, [llave]);
  return [dias, agregar] as const;
}

/** Puertas en las que ya ganó: su casa se queda prendida. */
export const useGanadas = () => useDias(LLAVE);
/** Regalos que ya destapó. */
export const useVistos = () => useDias(`${LLAVE}-vistos`);
/** Noches en las que ya vio la pólvora. */
export const useNoches = () => useDias(`${LLAVE}-polvora`);
/** Vales que ya reclamó: quedan sellados. */
export const useEntregados = () => useDias(`${LLAVE}-entregados`);
/** Secretos del camino que ya encontró. */
export const useSecretos = () => useDias(`${LLAVE}-secretos`);
