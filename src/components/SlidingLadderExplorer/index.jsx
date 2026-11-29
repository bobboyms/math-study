import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import GeoFigure from '../GeoFigure';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';

// Escada de 5 m encostada na parede: o pe afasta-se a dx/dt = 0,5 m/s fixo
// enquanto o topo desce a dy/dt = -(x / y) * 0,5 m/s, acelerando quando y encolhe.

const LADDER = 5;
const VX = 0.5;
const DURATION = 3;

export default function SlidingLadderExplorer({hideAnswer = false, caption}) {
  const {ref, t, play, stop} = useAnimation({duration: DURATION});
  const [manual, setManual] = useState(false);
  const [xVal, setXVal] = useState(3);

  // Na animacao automatica, x avanca de 1,2 m ate 3,0 m em 3 s (quadro final x = 3, y = 4).
  const curX = manual ? xVal : 1.2 + 0.6 * t;
  const curY = Math.sqrt(Math.max(0.01, LADDER * LADDER - curX * curX));
  const dydt = -(curX / curY) * VX;
  const speedY = Math.abs(dydt);

  // Queda media no proximo segundo, util no motivador antes da formula da derivada.
  const nextX = Math.min(LADDER, curX + VX);
  const nextY = Math.sqrt(Math.max(0, LADDER * LADDER - nextX * nextX));
  const deltaY1s = nextY - curY;

  const arrowVy = Math.min(2.1, Math.max(0.28, speedY * 1.5));

  const pickX = (next) => {
    stop();
    setManual(true);
    setXVal(next);
  };

  const replay = () => {
    setManual(false);
    play();
  };

  const topMath = hideAnswer
    ? '\\dfrac{dy}{dt} = \\,?'
    : `\\dfrac{dy}{dt} = ${mathNumber(dydt, 3)}`;

  return (
    <div className={shared.wrapper} data-explorer="sliding-ladder">
      <div ref={ref} className={shared.plots}>
        <GeoFigure
          unit={35}
          padding={38}
          bounds={[-1.85, -0.85, 5.85, 5.45]}
          polygons={[{points: [[0, 0], [curX, 0], [0, curY]], tone: 1}]}
          segments={[
            {from: [0, 0], to: [0, 5.2], tone: 0},
            {from: [0, 0], to: [5.6, 0], tone: 0},
            {from: [curX, 0], to: [0, curY], tone: 1},
            {from: [curX, 0], to: [curX + 0.75, 0], tone: 2, arrow: true},
            {from: [0, curY], to: [0, curY - arrowVy], tone: 3, arrow: true},
          ]}
          angles={[{at: [0, 0], from: [5, 0], to: [0, 5], right: true, tone: 0}]}
          points={[
            {at: [curX, 0], tone: 1},
            {at: [0, curY], tone: 1},
          ]}
          labels={[
            {at: [curX / 2, -0.45], math: `x = ${mathNumber(curX, 2)}`, tone: 1, fontSize: 13},
            {at: [-0.22, curY / 2 - 0.15], math: 'y', anchor: 'end', tone: 1, fontSize: 13},
            {
              at: [curX / 2, curY / 2],
              dx: 18,
              dy: -12,
              math: '5\\text{ m}',
              tone: 1,
              fontSize: 13,
            },
            {
              // Acima e à direita do pé, para não cobrir o ponto nem a seta do chão.
              at: [curX + 0.12, 0.62],
              anchor: 'start',
              math: '\\dfrac{dx}{dt} = 0{,}5',
              tone: 2,
              fontSize: 12,
            },
            {
              at: [-0.2, Math.max(1.2, curY + 0.25)],
              math: topMath,
              anchor: 'end',
              tone: 3,
              fontSize: 12,
            },
          ]}
        />

        {hideAnswer ? (
          <CartesianPlane
            xMin={0}
            xMax={5.4}
            yMin={0}
            yMax={5.4}
            xUnit={36}
            xStep={1}
            yStep={1}
            xTicks={[{at: 1}, {at: 2}, {at: 3}, {at: 4}, {at: 5}]}
            yTicks={[{at: 1}, {at: 2}, {at: 3}, {at: 4}, {at: 5}]}
            padding={52}
            axisLabels={['x\\text{ (m)}', 'y\\text{ (m)}']}
            functions={[
              {
                f: (v) => Math.sqrt(Math.max(0, 25 - v * v)),
                domain: [0, 5],
                tone: 1,
              },
            ]}
            segments={[
              {from: [curX, 0], to: [curX, curY], tone: 1, dashed: true, muted: true},
              {from: [0, curY], to: [curX, curY], tone: 1, dashed: true, muted: true},
            ]}
            // Perto da parede o rótulo vai mais para a direita (senão cobre o "y (m)");
            // perto do chão ele entra no quarto de círculo (senão cobre a curva).
            points={[
              {
                at: [curX, curY],
                tone: 3,
                label: `(${mathNumber(curX, 1)};\\ ${mathNumber(curY, 2)})`,
                dx: curX < 1.5 ? 80 : curX > 4.3 ? -50 : 30,
                dy: curX > 4.3 ? 18 : -14,
              },
            ]}
          />
        ) : (
          <CartesianPlane
            xMin={0}
            xMax={5.4}
            yMin={0}
            yMax={2.0}
            xUnit={38}
            yUnit={96}
            xStep={1}
            yStep={0.5}
            xTicks={[{at: 1}, {at: 2}, {at: 3}, {at: 4}, {at: 5}]}
            yTicks={[{at: 0.5}, {at: 1}, {at: 1.5}, {at: 2}]}
            padding={52}
            axisLabels={['x\\text{ (m)}', '\\text{m/s}']}
            lines={[{m: 0, n: VX, tone: 2, dashed: true}]}
            functions={[
              {
                f: (v) => (v / Math.sqrt(25 - v * v)) * VX,
                domain: [0, 4.86],
                tone: 3,
              },
            ]}
            points={[
              {at: [curX, VX], tone: 2, r: 4},
              {at: [curX, speedY], tone: 3},
            ]}
            labels={[
              // Rótulo fixo no canto livre de cima: a curva só passa ali perto do chão (x > 4,6).
              {
                at: [1.7, 1.65],
                math: `\\lvert dy/dt \\rvert = ${mathNumber(speedY, 3)}`,
                tone: 3,
                fontSize: 13,
              },
            ]}
          />
        )}
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Distância do pé até a parede:{' '}
            <Formula math={`x = ${mathNumber(curX, 2)}\\text{ m}`} />
          </span>
          <input
            type="range"
            min="0.5"
            max="4.8"
            step="0.05"
            value={Number(curX.toFixed(2))}
            onChange={(e) => pickX(Number(e.target.value))}
          />
        </label>
      </div>

      <div className={shared.readout}>
        <p className={shared.formula}>
          <Formula
            math={`x^2 + y^2 = 25 \\implies y = \\sqrt{25 - ${mathNumber(curX, 2)}^2} = ${mathNumber(curY, 3)}\\text{ m}`}
          />
        </p>
        {hideAnswer ? (
          <p className={shared.formula}>
            <Formula
              math={`\\text{Ritmo do pé: } \\frac{dx}{dt} = 0{,}5\\text{ m/s (fixo)}.\\quad \\text{Queda nos próximos } 1\\text{ s: } \\Delta y \\approx ${mathNumber(deltaY1s, 3)}\\text{ m}`}
            />
          </p>
        ) : (
          <p className={shared.formula}>
            <Formula
              math={`\\frac{dy}{dt} = -\\frac{x}{y}\\times \\frac{dx}{dt} = -\\frac{${mathNumber(curX, 2)}}{${mathNumber(curY, 3)}} \\times 0{,}5 = ${mathNumber(dydt, 3)}\\text{ m/s}`}
            />
          </p>
        )}
      </div>

      <div className={shared.buttons}>
        <button type="button" onClick={replay}>
          Ver de novo
        </button>
        <button type="button" onClick={() => pickX(3)}>
          Cravar x = 3 m (y = 4 m)
        </button>
        <button type="button" onClick={() => pickX(3.54)}>
          Ritmos iguais (x = y)
        </button>
        <button type="button" onClick={() => pickX(4.5)}>
          Perto do chão (x = 4,5 m)
        </button>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
