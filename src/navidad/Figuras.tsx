import { recorte, redondel } from './recorte';

/** Julián de papel, de espaldas. Con `brazos` los lleva arriba, para cargar algo. */
export function El({ brazos = false }: { brazos?: boolean }) {
  return (
    <>
      <path d={recorte([[-31, -34], [-9, -34], [-11, 0], [-19, 0], [-20, -22], [-22, 0], [-30, 0]], 2, 0.6)} fill="#23306e" />
      {brazos && <path d={recorte([[-34, -66], [-44, -102], [-37, -104], [-27, -70]], 13, 0.4)} fill="#f0452b" />}
      {brazos && <path d={recorte([[-13, -70], [-3, -104], [4, -102], [-6, -66]], 14, 0.4)} fill="#f0452b" />}
      <path d={recorte([[-35, -72], [-6, -72], [-3, -30], [-36, -30]], 3, 0.8)} fill="#f0452b" />
      {!brazos && <path d={recorte([[-9, -68], [-3, -66], [5, -42], [0, -38]], 4, 0.4)} fill="#f0452b" />}
      <path d={redondel(-20, -85, 13, 5, 10)} fill="#d79a70" />
      <path d={recorte([[-34, -84], [-33, -99], [-20, -104], [-7, -98], [-6, -84], [-12, -80], [-28, -80]], 6, 0.6)} fill="#1d1420" />
    </>
  );
}

/** Kamila de papel, de espaldas, con su pelo largo. */
export function Ella() {
  return (
    <>
      <path d={recorte([[13, -30], [29, -30], [27, 0], [21, 0], [21, -18], [19, 0], [13, 0]], 7, 0.6)} fill="#d79a70" />
      <path d={recorte([[11, -66], [31, -66], [38, -20], [6, -20]], 8, 0.8)} fill="#fff8e6" />
      <path d={recorte([[12, -62], [7, -60], [0, -40], [5, -37]], 9, 0.4)} fill="#d79a70" />
      <path d={redondel(21, -78, 12, 10, 10)} fill="#d79a70" />
      <path d={recorte([[9, -82], [12, -92], [21, -96], [31, -92], [35, -80], [35, -52], [30, -42], [21, -38], [12, -43], [7, -54]], 11, 1)} fill="#54301f" />
      <path d={redondel(30, -89, 5, 12, 7)} fill="#ff5a9c" />
    </>
  );
}

/** Flor de ocobo de cinco pétalos. */
export function Flor({ x = 0, y = 0, r, s, c = '#ffc4da' }: { x?: number; y?: number; r: number; s: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${(s * 47) % 360})`}>
      {[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d={redondel(0, -r * 0.56, r * 0.43, s + a, 12)} fill={c} />)}
      <path d={redondel(0, 0, r * 0.26, s, 9)} fill="#ffc629" />
      {[36, 108, 180, 252, 324].map((a) => <path key={a} transform={`rotate(${a})`} d={`M0 ${-r * 0.16}V${-r * 0.42}`} stroke="#d92a4b" strokeWidth={r * 0.06} />)}
    </g>
  );
}
