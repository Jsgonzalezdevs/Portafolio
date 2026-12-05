import { fotos } from '../data/fotos';

interface Props {
  archivo: string;
  proporcion: string;
  /** Texto alternativo / pie mientras no haya foto real. */
  pie: string;
  sizes?: string;
  className?: string;
  /** La primera foto visible: sin lazy y con prioridad alta. */
  prioridad?: boolean;
  tono?: 'oscuro' | 'claro';
}

const ruta = (archivo: string, ancho: number, ext: string) => `/wilcar/fotos/${archivo}-${ancho}.${ext}`;

/** Foto real si está registrada en data/fotos.ts; si no, placeholder con el nombre esperado. */
export function Foto({ archivo, proporcion, pie, sizes = '100vw', className = '', prioridad, tono = 'oscuro' }: Props) {
  const real = fotos[archivo];
  const estilo = { aspectRatio: proporcion };

  if (real) {
    const srcset = (ext: string) => real.anchos.map((a) => `${ruta(archivo, a, ext)} ${a}w`).join(', ');
    const mayor = Math.max(...real.anchos);
    return (
      <picture className={`foto ${className}`} style={estilo}>
        <source type="image/avif" srcSet={srcset('avif')} sizes={sizes} />
        <source type="image/webp" srcSet={srcset('webp')} sizes={sizes} />
        <img
          src={ruta(archivo, mayor, 'webp')}
          width={mayor}
          height={real.alto}
          alt={real.alt}
          loading={prioridad ? 'eager' : 'lazy'}
          fetchPriority={prioridad ? 'high' : 'auto'}
          decoding="async"
        />
      </picture>
    );
  }

  return (
    <div className={`foto foto--pendiente foto--${tono} ${className}`} style={estilo} role="img" aria-label={`${pie} (foto pendiente)`}>
      <span className="foto__marca foto__marca--a" aria-hidden="true" />
      <span className="foto__marca foto__marca--b" aria-hidden="true" />
      <span className="foto__info" aria-hidden="true">
        <span className="foto__pie">{pie}</span>
        <span className="foto__archivo">{archivo}.avif</span>
        <span className="foto__prop">{proporcion.replace(/\s/g, '')}</span>
      </span>
    </div>
  );
}
