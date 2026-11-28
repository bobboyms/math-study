import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// O perímetro não se decompõe como a área.
//
// Primeiro o contorno do L aparece: 20 m. Depois as duas peças se separam, e
// cada uma ganha a linha do corte como lado novo (em destaque, uma vez em
// cada peça): os perímetros das peças são 17 e 11, e a soma dá 28. Quando as
// peças voltam ao lugar, as duas cópias da linha de corte se encontram no
// meio da sala e viram uma linha interna, tracejada, que não é borda. O
// quadro final é o L com o contorno de 20 m e a linha de corte tracejada.

const U = 40;
const X0 = -0.6;
const Y1 = 5.4;
const VW = 7.2 * U;
const VH = 5.8 * U;
const DURATION = 5.6;
const RAISE = 0.9;
const X = (x) => (x - X0) * U;
const Y = (y) => (Y1 - y) * U;

const L = [[0, 0], [6, 0], [6, 2.5], [4, 2.5], [4, 4], [0, 4]];
const pts = (list, dy = 0) => list.map(([x, y]) => `${X(x)},${Y(y + dy)}`).join(' ');

export default function CompositePerimeterCut({
  caption = 'Separadas, as duas peças ganham um lado novo: a linha do corte, de 4 m, que aparece uma vez em cada peça. Por isso 17 + 11 = 28 m. Juntas de novo, as duas cópias dessa linha ficam no meio da sala e deixam de ser borda: o contorno do L tem 20 m.',
}) {
  const {ref, t, play, playing} = useAnimation({duration: DURATION});
  const first = stage(t, 0.2, 0.8);
  const split = stage(t, 0.9, 1.2);
  const raise = RAISE * (stage(t, 1.0, 1.9) - stage(t, 3.3, 4.2));
  const pieceLabels = stage(t, 1.6, 2.1);
  const merged = stage(t, 4.3, 4.9);

  const outlineOp = first * (1 - split) + merged;
  const piecesOp = split * (1 - merged);

  return (
    <div className={shared.wrapper} data-explorer="composite-perimeter-cut">
      <figure ref={ref} className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${VW} ${VH}`}
          style={{maxWidth: `${VW}px`}}
          role="img"
          aria-label="O L tem contorno de 20 metros. Separadas, as duas peças têm perímetros 17 e 11, porque a linha de corte de 4 metros entra uma vez em cada uma. Juntas, a linha de corte fica dentro da sala."
        >
          <polygon points={pts([[0, 0], [6, 0], [6, 2.5], [0, 2.5]])} fill="var(--mv-tone-1)" fillOpacity={0.12} stroke="none" />
          <polygon points={pts([[0, 2.5], [4, 2.5], [4, 4], [0, 4]], raise)} fill="var(--mv-tone-1)" fillOpacity={0.12} stroke="none" />

          {/* as peças, cada uma com o próprio contorno */}
          <g opacity={piecesOp}>
            <polyline
              points={pts([[4, 2.5], [6, 2.5], [6, 0], [0, 0], [0, 2.5]])}
              fill="none"
              stroke="var(--mv-tone-1)"
              strokeWidth={3}
              strokeLinejoin="round"
            />
            <polyline
              points={pts([[0, 2.5], [0, 4], [4, 4], [4, 2.5]], raise)}
              fill="none"
              stroke="var(--mv-tone-2)"
              strokeWidth={3}
              strokeLinejoin="round"
            />
            {/* a linha de corte: uma cópia em cada peça */}
            <line x1={X(0)} y1={Y(2.5)} x2={X(4)} y2={Y(2.5)} stroke="var(--mv-tone-3)" strokeWidth={4} />
            <line
              x1={X(0)}
              y1={Y(2.5 + raise)}
              x2={X(4)}
              y2={Y(2.5 + raise)}
              stroke="var(--mv-tone-3)"
              strokeWidth={4}
            />
            <g opacity={pieceLabels}>
              <SvgMath x={X(3)} y={Y(1.0)} math="P = 17" tone={1} fontSize={14} halo />
              <SvgMath x={X(2)} y={Y(3.55 + raise)} math="P = 11" tone={2} fontSize={14} halo />
              <SvgMath x={X(2)} y={Y(2.15)} math="4" tone={3} fontSize={14} halo />
              <SvgMath x={X(2)} y={Y(2.85 + raise)} math="4" tone={3} fontSize={14} halo />
            </g>
          </g>

          {/* o L inteiro: contorno de 20 m */}
          <g opacity={outlineOp}>
            <polygon
              points={pts(L)}
              fill="none"
              stroke="var(--mv-tone-1)"
              strokeWidth={3}
              strokeLinejoin="round"
            />
            <SvgMath x={X(3)} y={Y(1.0)} math="P = 20" tone={1} fontSize={14} halo />
          </g>
          <g opacity={merged}>
            <line
              x1={X(0)}
              y1={Y(2.5)}
              x2={X(4)}
              y2={Y(2.5)}
              stroke="var(--mv-tone-3)"
              strokeWidth={2.5}
              strokeDasharray="7 5"
            />
            <SvgMath x={X(2)} y={Y(2.05)} math="\text{corte: não é borda}" tone={3} fontSize={13} halo />
          </g>
        </svg>
        <figcaption className={geo.caption}>{caption}</figcaption>
      </figure>
      <div className={shared.readout}>
        <p style={{opacity: first}}>
          Contorno do L, lado a lado: <Formula math="6 + 2{,}5 + 2 + 1{,}5 + 4 + 4 = 20\ \text{m}" />
        </p>
        <p style={{opacity: pieceLabels}}>
          Perímetros das peças somados:{' '}
          <Formula math="2 \times (6 + 2{,}5) + 2 \times (4 + 1{,}5) = 17 + 11 = 28\ \text{m}" />
        </p>
        <p style={{opacity: merged}}>
          Excesso: <Formula math="28 - 20 = 8 = 2 \times 4" />, a linha de corte contada duas vezes.
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()} disabled={playing}>
          Separar e juntar de novo
        </button>
      </div>
    </div>
  );
}
