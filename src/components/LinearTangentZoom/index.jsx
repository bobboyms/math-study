import React, {useRef, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

// Parábola f(x) = x² e sua reta tangente y = 4x - 4 em (2, 4).
// À esquerda: visão geral 1x com o quadro da lupa centrado em (2, 4).
// À direita: interior da lupa com zoom animado (1x, 5x, 25x) mostrando a curva
// colar na reta tangente, e conferência na calculadora com h = 0,0001.

const DURATION = 2.8;
const W = 560;
const H = 268;

const LX0 = 42;
const LX1 = 222;
const LY0 = 224;
const LY1 = 36;

const RX0 = 296;
const RX1 = 536;
const RY0 = 224;
const RY1 = 36;

const BASE_RX = 1.8;
const BASE_RY = 7.2;

const ZOOMS = [
  {z: 1, label: 'Zoom 1x', digits: 1, stepH: 0.1},
  {z: 5, label: 'Zoom 5x', digits: 2, stepH: 0.01},
  {z: 25, label: 'Zoom 25x', digits: 3, stepH: 0.0001},
];

function buildClippedPath(fn, xMin, xMax, yMin, yMax, pxFn, pyFn, steps = 80) {
  const parts = [];
  let penDown = false;
  for (let i = 0; i <= steps; i += 1) {
    const x = xMin + ((xMax - xMin) * i) / steps;
    const y = fn(x);
    if (y >= yMin && y <= yMax) {
      parts.push(`${penDown ? 'L' : 'M'} ${pxFn(x).toFixed(2)} ${pyFn(y).toFixed(2)}`);
      penDown = true;
    } else {
      penDown = false;
    }
  }
  return parts.join(' ');
}

export default function LinearTangentZoom({
  initialIndex = 2,
  caption,
}) {
  const [index, setIndex] = useState(initialIndex);
  const fromZoom = useRef(1);
  const {ref, t, play, playing} = useAnimation({duration: DURATION});

  const targetZoom = ZOOMS[index].z;
  const z = playing
    ? fromZoom.current * (targetZoom / fromZoom.current) ** ease(t / DURATION)
    : targetZoom;

  const chooseZoom = (i) => {
    fromZoom.current = z;
    setIndex(i);
    play({duration: 1.4});
  };

  const replayFull = () => {
    fromZoom.current = 1;
    setIndex(2);
    play({duration: DURATION});
  };

  // Escalas do painel esquerdo (1x fixo, centrado em (2, 4))
  const lxMin = 2 - BASE_RX;
  const lxMax = 2 + BASE_RX;
  const lyMin = 4 - BASE_RY;
  const lyMax = 4 + BASE_RY;
  const pxL = (x) => LX0 + ((x - lxMin) / (lxMax - lxMin)) * (LX1 - LX0);
  const pyL = (y) => LY0 - ((y - lyMin) / (lyMax - lyMin)) * (LY0 - LY1);

  // Escalas do painel direito (zoom z centrado em (2, 4))
  const rx = BASE_RX / z;
  const ry = BASE_RY / z;
  const rxMin = 2 - rx;
  const rxMax = 2 + rx;
  const ryMin = 4 - ry;
  const ryMax = 4 + ry;
  const pxR = (x) => RX0 + ((x - rxMin) / (rxMax - rxMin)) * (RX1 - RX0);
  const pyR = (y) => RY0 - ((y - ryMin) / (ryMax - ryMin)) * (RY0 - RY1);

  const parabolaL = buildClippedPath(
    (x) => x * x,
    lxMin,
    lxMax,
    lyMin,
    lyMax,
    pxL,
    pyL,
  );
  const tangentL = buildClippedPath(
    (x) => 4 * x - 4,
    lxMin,
    lxMax,
    lyMin,
    lyMax,
    pxL,
    pyL,
    20,
  );

  const parabolaR = buildClippedPath(
    (x) => x * x,
    rxMin,
    rxMax,
    ryMin,
    ryMax,
    pxR,
    pyR,
  );
  const tangentR = buildClippedPath(
    (x) => 4 * x - 4,
    rxMin,
    rxMax,
    ryMin,
    ryMax,
    pxR,
    pyR,
    20,
  );

  // Caixa da lupa no painel esquerdo
  const halfBoxW = Math.max(5, (LX1 - LX0) / (2 * z));
  const halfBoxH = Math.max(5, (LY0 - LY1) / (2 * z));
  const cxL = pxL(2);
  const cyL = pyL(4);

  // Ponto de comparação à direita do centro na lupa
  // 1/z dá abscissas redondas (3; 2,2; 2,04) nos três zooms, para que os
  // números do painel possam ser refeitos à mão (antes 0,55 * rx dava
  // x = 2,0396, exibido como 2,04 ao lado de x² = 4,16, que não bate).
  const dxSample = 1 / z;
  const xSample = 2 + dxSample;
  const yCurve = xSample * xSample;
  const yLine = 4 * xSample - 4;
  const gapError = yCurve - yLine;

  const digits = z >= 15 ? 3 : z >= 3 ? 2 : 1;

  // Conferência na calculadora com h = 0,0001
  const hCalc = 0.0001;
  const secCalc = ((2 + hCalc) ** 2 - 4) / hCalc;

  const defaultCaption =
    'Ao ampliar em torno de (2, 4), a curvatura da parábola desaparece aos poucos e o gráfico cola na reta tangente y = 4x - 4.';

  return (
    <div className={shared.wrapper} data-explorer="linear-tangent-zoom">
      <figure ref={ref} style={{margin: '0 0 0.75rem'}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{
            display: 'block',
            width: '100%',
            maxWidth: `${W}px`,
            height: 'auto',
            margin: '0 auto',
          }}
          role="img"
          aria-label="Visão geral da parábola x ao quadrado e visão ampliada em torno do ponto 2 e 4 mostrando a curva colar na reta tangente."
        >
          {/* Molduras dos dois painéis */}
          <SvgMath
            x={(LX0 + LX1) / 2}
            y={18}
            math="\text{Visão geral } (1\times)"
            fontSize={12}
            halo
          />
          <rect
            x={LX0}
            y={LY1}
            width={LX1 - LX0}
            height={LY0 - LY1}
            fill="none"
            stroke="var(--ifm-color-emphasis-400)"
            strokeWidth={1.2}
          />

          <SvgMath
            x={(RX0 + RX1) / 2}
            y={18}
            math={`\\text{Na lupa } (${Math.round(z)}\\times)`}
            tone={2}
            fontSize={12}
            halo
          />
          <rect
            x={RX0}
            y={RY1}
            width={RX1 - RX0}
            height={RY0 - RY1}
            fill="none"
            stroke="var(--mv-tone-2)"
            strokeWidth={1.5}
          />

          {/* Eixo x = 0 no painel esquerdo */}
          <line
            x1={LX0}
            y1={pyL(0)}
            x2={LX1}
            y2={pyL(0)}
            stroke="var(--mv-guide)"
            strokeWidth={1.1}
          />
          {[0, 4, 8].map((yv) => (
            <g key={`ly-${yv}`}>
              <line
                x1={LX0 - 3}
                y1={pyL(yv)}
                x2={LX0 + 3}
                y2={pyL(yv)}
                stroke="var(--ifm-color-emphasis-600)"
                strokeWidth={1.1}
              />
              <SvgMath
                x={LX0 - 6}
                y={pyL(yv)}
                math={`${yv}`}
                anchor="end"
                fontSize={11}
                space={34}
                halo
              />
            </g>
          ))}
          {[1, 2, 3].map((xv) => (
            <g key={`lx-${xv}`}>
              <line
                x1={pxL(xv)}
                y1={LY0 - 3}
                x2={pxL(xv)}
                y2={LY0 + 3}
                stroke="var(--ifm-color-emphasis-600)"
                strokeWidth={1.1}
              />
              <SvgMath
                x={pxL(xv)}
                y={LY0 + 16}
                math={`${xv}`}
                fontSize={11}
                halo
              />
            </g>
          ))}

          {/* Parábola e tangente na visão geral */}
          <path
            d={parabolaL}
            fill="none"
            stroke="var(--mv-tone-1)"
            strokeWidth={2.2}
          />
          <path
            d={tangentL}
            fill="none"
            stroke="var(--mv-tone-3)"
            strokeWidth={1.8}
            strokeDasharray="5 4"
          />
          <circle cx={cxL} cy={cyL} r={3.8} fill="var(--mv-tone-3)" />

          {/* Retângulo da lupa e linhas conectoras */}
          <rect
            x={cxL - halfBoxW}
            y={cyL - halfBoxH}
            width={2 * halfBoxW}
            height={2 * halfBoxH}
            fill="var(--mv-tone-2)"
            fillOpacity={0.12}
            stroke="var(--mv-tone-2)"
            strokeWidth={1.5}
          />
          <line
            x1={cxL + halfBoxW}
            y1={cyL - halfBoxH}
            x2={RX0}
            y2={RY1}
            stroke="var(--mv-tone-2)"
            strokeWidth={1}
            strokeDasharray="3 4"
            strokeOpacity={0.65}
          />
          <line
            x1={cxL + halfBoxW}
            y1={cyL + halfBoxH}
            x2={RX0}
            y2={RY0}
            stroke="var(--mv-tone-2)"
            strokeWidth={1}
            strokeDasharray="3 4"
            strokeOpacity={0.65}
          />

          {/* Grade e marcas da lupa */}
          {[-0.5, 0, 0.5].map((frac) => {
            const xv = 2 + frac * rx;
            const yv = 4 + frac * ry;
            return (
              <g key={`grid-${frac}`}>
                <line
                  x1={pxR(xv)}
                  y1={RY1}
                  x2={pxR(xv)}
                  y2={RY0}
                  stroke="var(--mv-guide)"
                  strokeWidth={0.8}
                  strokeDasharray="2 5"
                />
                <line
                  x1={RX0}
                  y1={pyR(yv)}
                  x2={RX1}
                  y2={pyR(yv)}
                  stroke="var(--mv-guide)"
                  strokeWidth={0.8}
                  strokeDasharray="2 5"
                />
                <SvgMath
                  x={pxR(xv)}
                  y={RY0 + 16}
                  math={mathNumber(xv, digits)}
                  fontSize={11}
                  halo
                />
                <SvgMath
                  x={RX0 - 6}
                  y={pyR(yv)}
                  math={mathNumber(yv, digits)}
                  anchor="end"
                  fontSize={11}
                  space={62}
                  halo
                />
              </g>
            );
          })}

          {/* Curva e reta tangente dentro da lupa */}
          <path
            d={parabolaR}
            fill="none"
            stroke="var(--mv-tone-1)"
            strokeWidth={3}
          />
          <path
            d={tangentR}
            fill="none"
            stroke="var(--mv-tone-3)"
            strokeWidth={2.2}
            strokeDasharray="6 4"
          />

          {/* Segmento vertical do desvio entre parábola e tangente em xSample */}
          <line
            x1={pxR(xSample)}
            y1={pyR(yLine)}
            x2={pxR(xSample)}
            y2={pyR(yCurve)}
            stroke="var(--mv-tone-2)"
            strokeWidth={2.4}
          />
          <circle cx={pxR(xSample)} cy={pyR(yCurve)} r={3.5} fill="var(--mv-tone-1)" />
          <circle cx={pxR(xSample)} cy={pyR(yLine)} r={3.5} fill="var(--mv-tone-3)" />

          {/* Ponto central (2, 4) na lupa */}
          <circle
            cx={pxR(2)}
            cy={pyR(4)}
            r={5}
            fill="var(--mv-tone-3)"
            stroke="var(--mv-paper)"
            strokeWidth={1.4}
          />
          <SvgMath
            x={pxR(2) - 10}
            y={pyR(4) - 14}
            math="(2,\ 4)"
            anchor="end"
            tone={3}
            fontSize={12}
            space={80}
            halo
          />
        </svg>
        <figcaption className={shared.caption}>
          {caption ?? defaultCaption}
        </figcaption>
      </figure>

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p>
          Em <Formula math={`x = ${mathNumber(xSample, 3)}`} />: a parábola vale{' '}
          <Formula math={`x^2 = ${mathNumber(yCurve, 4)}`} /> e a reta tangente{' '}
          <Formula math={`4x - 4 = ${mathNumber(yLine, 4)}`} /> (diferença de{' '}
          <Formula math={mathNumber(gapError, 4)} />
          ).
        </p>
        <p>
          <strong>Conferência na calculadora</strong> com{' '}
          <Formula math="h = 0{,}0001" /> (dentro de uma lupa de{' '}
          <Formula math="10\,000\times" />
          ):{' '}
          <Formula
            math={`\\frac{2{,}0001^2 - 4}{0{,}0001} = ${mathNumber(secCalc, 4)} \\approx 4 = f'(2)`}
          />
          .
        </p>
      </div>

      <div className={shared.buttons}>
        {ZOOMS.map((item, i) => (
          <button
            key={item.label}
            type="button"
            onClick={() => chooseZoom(i)}
            disabled={playing}
            aria-pressed={!playing && i === index}
          >
            {item.label}
          </button>
        ))}
        <button type="button" onClick={replayFull}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
