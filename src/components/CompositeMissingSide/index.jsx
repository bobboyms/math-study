import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// A medida que falta sai das que foram dadas.
//
// A sala em L com as quatro medidas tomadas com trena: 6 embaixo, 2,5 à
// direita, 4 em cima e 4 à esquerda. Os dois lados do entalhe não foram
// medidos. Uma cópia do lado de cima (4) desce até o lado de baixo e encosta
// no canto esquerdo: o pedaço do lado de baixo que sobra é 6 − 4 = 2. Depois
// uma cópia do lado direito (2,5) vai até o lado esquerdo, encostada no chão:
// sobra 4 − 2,5 = 1,5. No fim, as duas medidas deduzidas aparecem nos lados
// do entalhe.
//
// Funciona porque todos os cantos são retos: os lados horizontais de cima
// cobrem, juntos, a mesma largura que o lado de baixo, e os lados verticais da
// direita cobrem a mesma altura que o lado esquerdo.

const U = 36;
const X0 = -2.6;
const Y1 = 4.9;
const VW = 10.2 * U;
const VH = 6.3 * U;
const DURATION = 5;
const X = (x) => (x - X0) * U;
const Y = (y) => (Y1 - y) * U;

const L = [[0, 0], [6, 0], [6, 2.5], [4, 2.5], [4, 4], [0, 4]];

function Bar({x1, y1, x2, y2, tone, opacity = 1, width = 5}) {
  if (opacity <= 0.01) return null;
  return (
    <line
      x1={X(x1)}
      y1={Y(y1)}
      x2={X(x2)}
      y2={Y(y2)}
      stroke={`var(--mv-tone-${tone})`}
      strokeWidth={width}
      strokeLinecap="butt"
      opacity={opacity}
    />
  );
}

function Dim({x1, y1, x2, y2}) {
  // cota simples: linha com dois traços nas pontas
  const vertical = x1 === x2;
  const tick = 5;
  return (
    <g stroke="var(--ifm-font-color-base)" strokeWidth={1.2}>
      <line x1={X(x1)} y1={Y(y1)} x2={X(x2)} y2={Y(y2)} />
      {vertical ? (
        <>
          <line x1={X(x1) - tick} y1={Y(y1)} x2={X(x1) + tick} y2={Y(y1)} />
          <line x1={X(x2) - tick} y1={Y(y2)} x2={X(x2) + tick} y2={Y(y2)} />
        </>
      ) : (
        <>
          <line x1={X(x1)} y1={Y(y1) - tick} x2={X(x1)} y2={Y(y1) + tick} />
          <line x1={X(x2)} y1={Y(y2) - tick} x2={X(x2)} y2={Y(y2) + tick} />
        </>
      )}
    </g>
  );
}

export default function CompositeMissingSide({
  caption = 'Os dois lados do entalhe não foram medidos. A cópia do lado de cima (4 m) desce até o lado de baixo: o que sobra dos 6 m é 6 − 4 = 2 m. A cópia do lado direito (2,5 m) vai até o lado esquerdo: o que sobra dos 4 m é 4 − 2,5 = 1,5 m. Essas são as medidas dos lados do entalhe.',
}) {
  const {ref, t, play, playing} = useAnimation({duration: DURATION});
  const pA = stage(t, 0.3, 1.5);
  const rA = stage(t, 1.5, 2.0);
  const pB = stage(t, 2.3, 3.5);
  const rB = stage(t, 3.5, 4.0);
  const nL = stage(t, 4.1, 4.7);

  const yTop = 4 - 4 * pA;
  const xRight = 6 - 6 * pB;

  return (
    <div className={shared.wrapper} data-explorer="composite-missing-side">
      <figure ref={ref} className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${VW} ${VH}`}
          style={{maxWidth: `${VW}px`}}
          role="img"
          aria-label="Sala em L com 6 metros embaixo, 2,5 à direita, 4 em cima e 4 à esquerda. Os lados do entalhe saem por diferença: 6 menos 4 igual a 2, e 4 menos 2,5 igual a 1,5."
        >
          <polygon
            points={L.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}
            fill="var(--ifm-color-emphasis-200)"
            stroke="var(--ifm-font-color-base)"
            strokeWidth={2}
            strokeLinejoin="round"
          />

          {/* medidas tomadas com a trena */}
          <Dim x1={0} y1={-0.8} x2={6} y2={-0.8} />
          <SvgMath x={X(3)} y={Y(-1.1)} math="6\text{ m}" fontSize={14} />
          <Dim x1={-1.45} y1={0} x2={-1.45} y2={4} />
          <SvgMath x={X(-1.65)} y={Y(2)} math="4\text{ m}" anchor="end" fontSize={14} space={70} />
          <SvgMath x={X(2)} y={Y(4.35)} math="4\text{ m}" fontSize={14} />
          <SvgMath x={X(6.25)} y={Y(1.25)} math="2{,}5\text{ m}" anchor="start" fontSize={14} space={60} />

          {/* horizontal: a cópia do lado de cima desce até o lado de baixo */}
          <Bar x1={0} y1={yTop} x2={4} y2={yTop} tone={1} opacity={pA > 0.001 ? 1 : 0} />
          <Bar x1={4} y1={0} x2={6} y2={0} tone={3} opacity={rA} />
          <g opacity={rA}>
            <SvgMath x={X(2)} y={Y(-0.35)} math="4" tone={1} fontSize={14} />
            <SvgMath x={X(5)} y={Y(-0.35)} math="2" tone={3} fontSize={14} />
          </g>

          {/* vertical: a cópia do lado direito vai até o lado esquerdo */}
          <Bar x1={xRight} y1={0} x2={xRight} y2={2.5} tone={2} opacity={pB > 0.001 ? 1 : 0} />
          <Bar x1={0} y1={2.5} x2={0} y2={4} tone={3} opacity={rB} />
          <g opacity={rB}>
            <SvgMath x={X(-0.3)} y={Y(1.25)} math="2{,}5" tone={2} fontSize={14} anchor="end" space={50} />
            <SvgMath x={X(-0.3)} y={Y(3.25)} math="1{,}5" tone={3} fontSize={14} anchor="end" space={50} />
          </g>

          {/* os lados do entalhe recebem as medidas deduzidas */}
          <Bar x1={4} y1={2.5} x2={6} y2={2.5} tone={3} opacity={nL} width={4} />
          <Bar x1={4} y1={2.5} x2={4} y2={4} tone={3} opacity={nL} width={4} />
          <g opacity={nL}>
            <SvgMath x={X(5)} y={Y(2.15)} math="2" tone={3} fontSize={15} />
            <SvgMath x={X(4.25)} y={Y(3.25)} math="1{,}5" tone={3} fontSize={15} anchor="start" space={60} />
          </g>
        </svg>
        <figcaption className={geo.caption}>{caption}</figcaption>
      </figure>
      <div className={shared.readout}>
        <p style={{opacity: rA}}>
          Na horizontal: <Formula math="6 - 4 = 2\ \text{m}" />
        </p>
        <p style={{opacity: rB}}>
          Na vertical: <Formula math="4 - 2{,}5 = 1{,}5\ \text{m}" />
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()} disabled={playing}>
          Deduzir de novo
        </button>
      </div>
    </div>
  );
}
