import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import styles from './styles.module.css';

// As duas estratégias lado a lado, na mesma sala em L.
//
// À esquerda, somar: o corte aparece, a peça de cima se afasta um pouco e
// cada peça mostra a sua área (15 e 6). À direita, tirar: o canto que falta é
// preenchido até virar o retângulo de 6 por 4 (24), e depois esse canto
// (3) sai do retângulo. As duas contas terminam no mesmo 21.
//
// As duas metades andam ao mesmo tempo, para o aluno comparar os dois
// caminhos quadro a quadro.

const U = 36;
const X0 = -0.5;
const Y1 = 5.6;
const VW = 8.1 * U;
const VH = 6.1 * U;
const DURATION = 3.4;
const X = (x) => (x - X0) * U;
const Y = (y) => (Y1 - y) * U;

const L = [[0, 0], [6, 0], [6, 2.5], [4, 2.5], [4, 4], [0, 4]];
const pts = (list) => list.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');

function Rect({x0, y0, x1, y1, tone, dx = 0, dy = 0, fill = 0.2, dashed, opacity = 1}) {
  return (
    <rect
      x={X(x0 + dx)}
      y={Y(y1 + dy)}
      width={(x1 - x0) * U}
      height={(y1 - y0) * U}
      fill={`var(--mv-tone-${tone})`}
      fillOpacity={fill}
      stroke={`var(--mv-tone-${tone})`}
      strokeWidth={2}
      strokeDasharray={dashed ? '6 4' : undefined}
      opacity={opacity}
    />
  );
}

export default function CompositeTwoWays({
  caption = 'O mesmo L de dois jeitos. À esquerda, cortado em duas peças: 15 + 6 = 21. À direita, completado até o retângulo de 6 m por 4 m, do qual sai o canto de 2 m por 1,5 m: 24 − 3 = 21.',
}) {
  const {ref, t, play, playing} = useAnimation({duration: DURATION});

  // somar
  const cut = stage(t, 0.2, 0.9);
  const apart = 0.35 * stage(t, 0.9, 1.6);
  const sumLabels = stage(t, 1.4, 2.0);
  // tirar
  const fillCorner = stage(t, 0.2, 0.9);
  const bigLabel = stage(t, 0.9, 1.4);
  const lift = stage(t, 1.6, 2.6);
  const cornerLabel = stage(t, 1.6, 2.2);
  // contas
  const done = stage(t, 2.7, 3.3);

  return (
    <div className={shared.wrapper} data-explorer="composite-two-ways">
      <figure ref={ref} className={geo.figure} style={{margin: 0}}>
        <div className={styles.pair}>
          <div className={styles.panel}>
            <p className={styles.title}>Somar as peças</p>
            <svg
              className={geo.svg}
              viewBox={`0 0 ${VW} ${VH}`}
              style={{maxWidth: `${VW}px`}}
              role="img"
              aria-label="O L cortado em duas peças, de 15 e 6 metros quadrados, que somam 21."
            >
              <Rect x0={0} y0={0} x1={6} y1={2.5} tone={1} />
              <Rect x0={0} y0={2.5} x1={4} y1={4} tone={2} dy={apart} />
              {cut > 0.01 && (
                <line
                  x1={X(0)}
                  y1={Y(2.5)}
                  x2={X(4 * cut)}
                  y2={Y(2.5)}
                  stroke="var(--mv-tone-3)"
                  strokeWidth={2.5}
                  strokeDasharray="7 5"
                  opacity={1 - stage(t, 0.9, 1.2)}
                />
              )}
              <g opacity={sumLabels}>
                <SvgMath x={X(3)} y={Y(1.25)} math="6 \times 2{,}5 = 15" tone={1} fontSize={14} halo />
                <SvgMath x={X(2)} y={Y(3.25 + apart)} math="4 \times 1{,}5 = 6" tone={2} fontSize={14} halo />
              </g>
            </svg>
            <div className={styles.formula} style={{opacity: done}}>
              <Formula math="15 + 6 = 21\ \text{m}^2" />
            </div>
          </div>

          <div className={styles.panel}>
            <p className={styles.title}>Tirar do retângulo</p>
            <svg
              className={geo.svg}
              viewBox={`0 0 ${VW} ${VH}`}
              style={{maxWidth: `${VW}px`}}
              role="img"
              aria-label="O L completado até o retângulo de 6 por 4, com 24 metros quadrados; o canto de 3 metros quadrados sai, e sobram 21."
            >
              <polygon
                points={pts(L)}
                fill="var(--mv-tone-1)"
                fillOpacity={0.2}
                stroke="var(--mv-tone-1)"
                strokeWidth={2}
                strokeLinejoin="round"
              />
              {/* contorno do retângulo envolvente */}
              <rect
                x={X(0)}
                y={Y(4)}
                width={6 * U}
                height={4 * U}
                fill="none"
                stroke="var(--ifm-font-color-base)"
                strokeWidth={1.5}
                strokeDasharray="5 4"
                opacity={fillCorner}
              />
              {/* o canto: primeiro completa, depois sai */}
              <Rect
                x0={4}
                y0={2.5}
                x1={6}
                y1={4}
                tone={2}
                fill={0.35}
                dx={0.95 * lift}
                dy={0.9 * lift}
                opacity={fillCorner}
              />
              <g opacity={bigLabel}>
                <SvgMath x={X(2.4)} y={Y(1.3)} math="6 \times 4 = 24" tone={1} fontSize={14} halo />
              </g>
              <g opacity={cornerLabel * lift}>
                <SvgMath x={X(5.95)} y={Y(5.3)} math="2 \times 1{,}5 = 3" tone={2} fontSize={14} halo />
              </g>
            </svg>
            <div className={styles.formula} style={{opacity: done}}>
              <Formula math="24 - 3 = 21\ \text{m}^2" />
            </div>
          </div>
        </div>
        <figcaption className={geo.caption}>{caption}</figcaption>
      </figure>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()} disabled={playing}>
          Ver os dois caminhos de novo
        </button>
      </div>
    </div>
  );
}
