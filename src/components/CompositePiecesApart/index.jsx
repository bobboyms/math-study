import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// A área é aditiva: a sala em L cortada em duas peças.
//
// Um corte na altura de 2,5 m separa o L em duas peças retangulares. A peça
// de cima sobe, as duas mostram a própria área (com a malha de quadradinhos de
// 1 m² para contar) e depois a peça desce de volta ao lugar. O quadro final é
// o L inteiro, com a linha de corte tracejada, a área de cada peça e a soma
// embaixo: 15 + 6 = 21.
//
// Coordenadas em metros, com y para cima.

const U = 40;
const X0 = -0.6;
const Y1 = 5.3;
const VW = 7.2 * U;
const VH = 6.4 * U;
const DURATION = 4.6;
const RAISE = 1.0;

const X = (x) => (x - X0) * U;
const Y = (y) => (Y1 - y) * U;

function Piece({x0, y0, x1, y1, dy, tone}) {
  const lines = [];
  for (let x = Math.floor(x0) + 1; x < x1; x += 1) {
    lines.push([x, y0, x, y1]);
  }
  for (let y = Math.floor(y0) + 1; y < y1; y += 1) {
    lines.push([x0, y, x1, y]);
  }
  return (
    <g transform={`translate(0 ${-dy * U})`}>
      <rect
        x={X(x0)}
        y={Y(y1)}
        width={(x1 - x0) * U}
        height={(y1 - y0) * U}
        fill={`var(--mv-tone-${tone})`}
        fillOpacity={0.2}
        stroke={`var(--mv-tone-${tone})`}
        strokeWidth={2}
      />
      {lines.map(([a, b, c, d]) => (
        <line
          key={`${a}-${b}-${c}-${d}`}
          x1={X(a)}
          y1={Y(b)}
          x2={X(c)}
          y2={Y(d)}
          stroke={`var(--mv-tone-${tone})`}
          strokeWidth={0.8}
          opacity={0.45}
        />
      ))}
    </g>
  );
}

export default function CompositePiecesApart({
  caption = 'Um corte na altura de 2,5 m separa o L em duas peças que não se sobrepõem. Separadas ou juntas, elas têm 15 m² e 6 m², e o L tem 15 + 6 = 21 m². Os quadradinhos são de 1 m²: conte-os para conferir (cada meio quadradinho vale 0,5 m²).',
}) {
  const {ref, t, play, playing} = useAnimation({duration: DURATION});
  const cut = stage(t, 0.2, 1.0);
  const raise = RAISE * (stage(t, 1.1, 2.0) - stage(t, 3.0, 3.8));
  const labels = stage(t, 1.8, 2.4);
  const total = stage(t, 3.7, 4.4);

  return (
    <div className={shared.wrapper} data-explorer="composite-pieces-apart">
      <figure ref={ref} className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${VW} ${VH}`}
          style={{maxWidth: `${VW}px`}}
          role="img"
          aria-label="Sala em L cortada em duas peças retangulares, de 15 e 6 metros quadrados. A peça de cima sobe e desce de volta; a área do L é 15 mais 6, igual a 21 metros quadrados."
        >
          <Piece x0={0} y0={0} x1={6} y1={2.5} dy={0} tone={1} />
          <Piece x0={0} y0={2.5} x1={4} y1={4} dy={raise} tone={2} />
          {cut > 0.01 && (
            <line
              x1={X(0)}
              y1={Y(2.5)}
              x2={X(4 * cut)}
              y2={Y(2.5)}
              stroke="var(--mv-tone-3)"
              strokeWidth={2.5}
              strokeDasharray="7 5"
              strokeLinecap="round"
            />
          )}
          <g opacity={labels}>
            <SvgMath x={X(3)} y={Y(1.25)} math="6 \times 2{,}5 = 15" tone={1} fontSize={15} halo />
            <SvgMath x={X(2)} y={Y(3.25 + raise)} math="4 \times 1{,}5 = 6" tone={2} fontSize={15} halo />
          </g>
          <g opacity={total}>
            <SvgMath x={X(3)} y={Y(-0.65)} math="\text{área do L} = 15 + 6 = 21\ \text{m}^2" fontSize={15} />
          </g>
        </svg>
        <figcaption className={geo.caption}>{caption}</figcaption>
      </figure>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()} disabled={playing}>
          Separar e juntar de novo
        </button>
      </div>
    </div>
  );
}
