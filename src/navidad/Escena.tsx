import { memo } from 'react';
import { El, Ella } from './Figuras';
import { azar, caja, recorte, redondel } from './recorte';
import { ALTO, ANCHO, CABLES, CASAS, type Casa } from './plano';

type P = [number, number];

/** Ocobo: el árbol de Ibagué, que se llena de flores rosadas. */
function Ocobo({ x, y, e = 1, s }: { x: number; y: number; e?: number; s: number }) {
  const r = azar(s);
  const copa: [number, number, number, string][] = [
    [-44, -104, 38, '#d9387f'], [42, -108, 40, '#d9387f'], [0, -138, 44, '#e8508f'],
    [-26, -120, 34, '#f77fb0'], [28, -132, 32, '#f77fb0'], [2, -106, 34, '#e8508f'],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}><g className="ocobo">
      <path d={recorte([[-8, 0], [-6, -60], [-28, -92], [-20, -96], [0, -70], [22, -98], [30, -92], [8, -58], [10, 0]], s, 1)} fill="#5b2f2a" />
      {copa.map(([cx, cy, radio, color], i) => <path key={i} d={redondel(cx, cy, radio, s + i * 7, 11)} fill={color} />)}
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={redondel(-58 + r() * 116, -168 + r() * 84, 4 + r() * 3, s + 60 + i, 5)} fill={i % 3 ? '#ffc4da' : '#fff0f5'} />
      ))}
    </g></g>
  );
}

function Mata({ x, y, e = 1, s, color = '#1f9d5c' }: { x: number; y: number; e?: number; s: number; color?: string }) {
  const hojas = [-58, -30, -6, 20, 48];
  return (
    <g transform={`translate(${x} ${y}) scale(${e})`}>
      {hojas.map((a, i) => (
        <path key={a} transform={`rotate(${a})`} d={recorte([[-3, 0], [-9, -24], [0, -46 - (i % 2) * 8], [9, -22], [3, 0]], s + i, 1)} fill={i % 2 ? color : '#157a48'} />
      ))}
    </g>
  );
}

function Techo({ casa }: { casa: Casa }) {
  const { x, w, base, h, techo, dia } = casa;
  const y = base - h;
  if (techo === 'terraza') {
    return (
      <g>
        <path d={caja(x - 10, y - 16, w + 20, 26, dia)} fill="#7d1546" />
        {/* tanque de agua, cuerda de ropa y las varillas del «algún día le echo el otro piso» */}
        <path d={caja(x + 228, y - 74, 62, 60, dia + 1, 1.5)} fill="#2a5be0" />
        <path d={caja(x + 222, y - 82, 74, 13, dia + 2, 1)} fill="#1c44b8" />
        <path d={`M${x + 16} ${y - 16}V${y - 82}M${x + 196} ${y - 16}V${y - 84}`} stroke="#5b2f2a" strokeWidth="6" />
        <path d={`M${x + 16} ${y - 76}Q${x + 106} ${y - 56} ${x + 196} ${y - 78}`} stroke="#fff1d2" strokeWidth="2.5" fill="none" />
        <g className="ropa">
        <path d={recorte([[x + 40, y - 70], [x + 76, y - 66], [x + 73, y - 30], [x + 44, y - 32]], 5, 1)} fill="#ffc629" />
        <path d={recorte([[x + 88, y - 66], [x + 102, y - 66], [x + 102, y - 42], [x + 112, y - 36], [x + 110, y - 29], [x + 90, y - 31]], 6, 1)} fill="#4ee0c1" />
        <path d={recorte([[x + 118, y - 66], [x + 132, y - 67], [x + 132, y - 43], [x + 142, y - 37], [x + 140, y - 30], [x + 120, y - 32]], 7, 1)} fill="#4ee0c1" />
        <path d={recorte([[x + 150, y - 70], [x + 184, y - 75], [x + 186, y - 38], [x + 153, y - 34]], 8, 1)} fill="#ff8a2a" />
        </g>
      </g>
    );
  }
  const alto = techo === 'zinc' ? 40 : 56;
  const color = techo === 'zinc' ? '#7f93b8' : '#c4502d';
  const oscuro = techo === 'zinc' ? '#6377a0' : '#a53d1e';
  const sube: P[] = [[x - 18, y + 8], [x + 22, y - alto], [x + w - 22, y - alto + 3], [x + w + 18, y + 8]];
  const canales = Math.round(w / 26);
  return (
    <g>
      <path d={recorte(sube, dia + 3)} fill={color} />
      {Array.from({ length: canales - 1 }, (_, i) => {
        const f = (i + 1) / canales;
        return <path key={i} d={`M${x + 22 + (w - 44) * f} ${y - alto + 4}L${x - 18 + (w + 36) * f} ${y + 6}`} stroke={oscuro} strokeWidth="4.5" />;
      })}
      {techo === 'teja' && Array.from({ length: canales }, (_, i) => (
        <path key={i} d={redondel(x - 18 + ((w + 36) * (i + 0.5)) / canales, y + 7, 13, dia + i, 9, 0.7)} fill={i % 2 ? color : '#d8633c'} />
      ))}
    </g>
  );
}

function CasaDibujada({ casa }: { casa: Casa }) {
  const { x, base, w, h, pared, zocalo, dia, ventanas, puerta: p } = casa;
  return (
    <g>
      <path d={caja(x + 7, base - h + 6, w, h, dia * 3)} fill="#0b1140" opacity=".22" />
      <path d={caja(x, base - h, w, h, dia * 5)} fill={pared} />
      <path d={caja(x, base - 46, w, 46, dia * 7)} fill={zocalo} />
      <Techo casa={casa} />
      {/* marco de la puerta y de las ventanas */}
      <path d={caja(p.x - 12, p.y - 13, p.w + 24, p.h + 13, dia * 11, 1.8)} fill="#fff8e6" />
      {ventanas.map((v, i) => (
        <g key={v.foto}>
          <path d={caja(v.x - 9, v.y - 9, v.w + 18, v.h + 18, dia * 13 + i, 1.6)} fill="#fff8e6" />
          <path d={caja(v.x - 14, v.y + v.h + 6, v.w + 28, 13, dia * 17 + i, 1.2)} fill={zocalo} />
          {[0.12, 0.38, 0.64, 0.9].map((f, k) => <Mata key={f} x={v.x + v.w * f} y={v.y + v.h + 9} e={0.42} s={dia + k} />)}
          {[0.2, 0.5, 0.8].map((f, k) => <path key={f} d={redondel(v.x + v.w * f, v.y + v.h - 8 + (k % 2) * 6, 7, dia + k * 3, 7)} fill={k % 2 ? '#ffd23f' : '#ff5a4e'} />)}
        </g>
      ))}
    </g>
  );
}

/** Todo lo que no cambia: se dibuja una sola vez. El día y la noche son CSS. */
export const Fondo = memo(function Fondo() {
  const r = azar(77);
  const lejanas = Array.from({ length: 34 }, (_, i) => {
    const izquierda = i % 2 === 0;
    const x = izquierda ? 6 + r() * 170 : 612 + r() * 170;
    const y = 446 + r() * 150;
    return { x, y, w: 24 + r() * 20, h: 20 + r() * 18, c: ['#ffc629', '#f4639c', '#17b3a6', '#ff8a2a', '#fff1d2', '#f0452b'][Math.floor(r() * 6)] };
  }).sort((a, b) => a.y - b.y);

  return (
    <svg className="capa" viewBox={`0 0 ${ANCHO} ${ALTO}`} aria-hidden="true">
      <rect width={ANCHO} height={ALTO} fill="var(--cielo)" />
      <path d={recorte([[0, 210], [150, 176], [330, 214], [520, 172], [680, 206], [800, 170], [800, 620], [0, 620]], 3, 5)} fill="var(--cielo-2)" />
      <path d={recorte([[0, 292], [200, 262], [420, 300], [610, 254], [800, 286], [800, 620], [0, 620]], 8, 5)} fill="var(--cielo-3)" />
      <g className="estrellas" fill="#ffe9a8">
        {Array.from({ length: 30 }, (_, i) => {
          const x = 20 + r() * 760;
          const y = 26 + r() * 330;
          const t = 3 + r() * 6;
          return <path key={i} d={`M${x} ${y - t}L${x + t * 0.3} ${y - t * 0.3}L${x + t} ${y}L${x + t * 0.3} ${y + t * 0.3}L${x} ${y + t}L${x - t * 0.3} ${y + t * 0.3}L${x - t} ${y}L${x - t * 0.3} ${y - t * 0.3}Z`} />;
        })}
      </g>
      <path className="astro" d={redondel(684, 262, 46, 21, 17)} fill="var(--astro)" />
      {/* cordillera, con el nevado del Tolima asomado */}
      <path d={recorte([[0, 470], [40, 400], [96, 312], [128, 300], [168, 306], [232, 400], [300, 460], [300, 620], [0, 620]], 12, 5)} fill="var(--monte-1)" />
      <path d={recorte([[70, 354], [96, 312], [128, 300], [168, 306], [196, 346], [172, 340], [156, 358], [134, 336], [112, 362], [94, 342]], 14, 2)} fill="#fff" />
      <g className="nieve" fill="#fff">
        {[92, 108, 122, 137, 150, 166, 180].map((x, i) => <path key={x} d={redondel(x, 338 + (i % 3) * 9, 7 + (i % 3) * 2, i, 8)} />)}
      </g>
      <path d={recorte([[480, 520], [560, 420], [640, 356], [704, 396], [764, 340], [800, 362], [800, 640], [480, 640]], 15, 5)} fill="var(--monte-1)" />
      <path d={recorte([[0, 440], [90, 412], [180, 452], [300, 430], [500, 436], [640, 424], [730, 448], [800, 416], [800, 700], [0, 700]], 16, 5)} fill="var(--monte-2)" />
      {lejanas.map((c, i) => (
        <g key={i} className="lejana">
          <path d={caja(c.x, c.y, c.w, c.h, i + 90, 1)} fill={c.c} />
          <path d={recorte([[c.x - 3, c.y + 2], [c.x + 4, c.y - 9], [c.x + c.w - 4, c.y - 9], [c.x + c.w + 3, c.y + 2]], i + 40, 0.8)} fill="#a53d1e" />
          <rect className="lucecita" x={c.x + c.w * 0.35} y={c.y + 7} width="7" height="8" />
        </g>
      ))}
      {/* las lomas */}
      <path d={recorte([[0, 600], [150, 588], [400, 566], [650, 584], [800, 598], [800, 1280], [0, 1280]], 18, 5)} fill="var(--loma-1)" />
      <path d={recorte([[0, 880], [210, 866], [400, 884], [600, 848], [800, 862], [800, 1280], [0, 1280]], 19, 5)} fill="var(--loma-2)" />
      <Ocobo x={150} y={632} e={1} s={31} />
      <Ocobo x={672} y={628} e={1.12} s={45} />
      <Ocobo x={782} y={914} e={0.9} s={52} />
      <Mata x={26} y={912} e={1.1} s={3} />
      {/* escaleras que suben hasta la casa de arriba */}
      {Array.from({ length: 27 }, (_, i) => {
        const y = 1196 - i * 22;
        const x = 400 + Math.sin(i * 0.42) * 5;
        const w = 78 - i * 0.7;
        return (
          <g key={i}>
            <path d={caja(x - w / 2, y, w, 23, i + 200, 1.4)} fill="var(--grada-2)" />
            <path d={caja(x - w / 2, y, w, 10, i + 230, 1.2)} fill="var(--grada-1)" />
          </g>
        );
      })}
      {/* la calle */}
      <path d={recorte([[0, 1180], [800, 1168], [800, 1280], [0, 1280]], 23, 3)} fill="var(--anden)" />
      <path d={recorte([[0, 1212], [800, 1206], [800, 1280], [0, 1280]], 24, 3)} fill="var(--calle)" />
      {[30, 190, 510, 670].map((x, i) => <path key={x} d={caja(x, 1240, 90, 9, i + 260, 1.4)} fill="#ffc629" />)}
    </svg>
  );
});

/** Las casas van aparte porque cada una se prende cuando se abre su puerta. */
export const Casas = memo(function Casas({ abiertas }: { abiertas: number[] }) {
  return (
    <svg className="capa" viewBox={`0 0 ${ANCHO} ${ALTO}`} aria-hidden="true">
      {[...CASAS].reverse().map((casa) => (
        <g key={casa.dia} className={`casa ${abiertas.includes(casa.dia) ? 'prendida' : ''}`} style={{ '--i': casa.dia - 25 } as React.CSSProperties}><CasaDibujada casa={casa} /></g>
      ))}
      <Ocobo x={392} y={742} e={0.52} s={81} />
      <Mata x={372} y={1198} e={1.1} s={9} />
      <Mata x={762} y={1186} e={1.2} s={12} />
      <Mata x={30} y={1204} e={1.2} s={15} color="#2bb56e" />
    </svg>
  );
});

/** Bombillos: apagados hasta que se abre la puerta de su casa. */
export const Luces = memo(function Luces({ abiertas }: { abiertas: number[] }) {
  return (
    <svg className="capa sin-toque" viewBox={`0 0 ${ANCHO} ${ALTO}`} aria-hidden="true">
      {CASAS.map(({ dia }) => (
        <g key={dia} className={`cables ${abiertas.includes(dia) ? 'prendidos' : ''}`}>
          {CABLES[dia].map((c) => <path key={c.d} d={c.d} fill="none" stroke="#141a4d" strokeWidth="3" />)}
          {CABLES[dia].flatMap((c, j) => c.bombillos.map((b, i) => (
            <g key={`${j}-${i}`} style={{ '--n': j * 5 + i, color: b.color } as React.CSSProperties}>
              <circle className="halo" cx={b.x} cy={b.y + 9} r="19" fill="currentColor" />
              <rect x={b.x - 3.5} y={b.y - 3} width="7" height="8" fill="#141a4d" />
              <ellipse className="vidrio" cx={b.x} cy={b.y + 11} rx="6.5" ry="8.5" />
            </g>
          )))}
        </g>
      ))}
    </svg>
  );
});

/** Ellos dos, de espaldas, subiendo el barrio puerta por puerta. */
/** Dónde están parados según la última casa prendida. */
export const paradaDe = (hasta: number | null): [number, number] => CASAS.find((c) => c.dia === hasta)?.parada ?? [396, 1246];

export function Pareja({ hasta }: { hasta: number | null }) {
  const [x, y] = paradaDe(hasta);
  return (
    <svg className="capa sin-toque" viewBox={`0 0 ${ANCHO} ${ALTO}`} aria-hidden="true">
      <g className="pareja" style={{ transform: `translate(${x}px, ${y}px)` }}>
        <ellipse cx="0" cy="2" rx="42" ry="7" fill="#0b1140" opacity=".3" />
        <g className="brinco"><El /></g>
        <g className="brinco ella"><Ella /></g>
        {[[-14, -118, 0.9], [8, -134, 1.2], [26, -116, 0.8]].map(([cx, cy, k], i) => (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${k})`}><path className="corazoncito" style={{ animationDelay: `${i * 0.12}s` }} d="M0 9L-10-1L-7-9L-2-8L0-4L3-8L8-8L10-1Z" fill="#ff5a4e" /></g>
        ))}
      </g>
    </svg>
  );
}

export function Pasacalle({ arriba, abajo }: { arriba: string; abajo: string }) {
  const largo = abajo.length < 3 ? 100 : abajo.length > 14 ? 66 : 80;
  return (
    <svg className="capa sin-toque" viewBox={`0 0 ${ANCHO} ${ALTO}`} aria-hidden="true">
      <g className="pasacalle">
        <path d="M-10 52L74 78M810 44L726 78M-10 236L74 208M810 240L726 210" stroke="#141a4d" strokeWidth="4" />
        <path d={recorte([[74, 82], [400, 92], [732, 80], [734, 222], [400, 232], [70, 220]], 41, 2, 80)} fill="#0b1140" opacity=".25" />
        <path d={recorte([[70, 72], [400, 82], [730, 70], [732, 212], [400, 222], [68, 210]], 41, 2, 80)} fill="#fffaf0" />
        {[108, 690].map((x) => <path key={x} d={`M${x - 11} 150a11 11 0 0 1 22 0z`} fill="var(--cielo)" />)}
        <text x="400" y="122" className="pasacalle-1" style={{ fontSize: Math.min(34, 610 / (0.43 * arriba.length)) }}>{arriba}</text>
        <text key={largo === 100 ? abajo : 'fijo'} x="400" y={largo > 90 ? 208 : largo > 70 ? 201 : 196} className={`pasacalle-2 ${largo === 100 ? 'golpe' : ''}`} style={{ fontSize: largo }}>{abajo}</text>
      </g>
    </svg>
  );
}
