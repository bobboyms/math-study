import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import GeoFigure from '../GeoFigure';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';

// Tanque conico do Exemplo 1: altura total 6 m, raio na boca 2 m, vazao dV/dt = 3 m^3/min.
// Semelhanca r / h = 2 / 6 => r = h / 3, logo V = (pi * h^3) / 27 e dh/dt = 27 / (pi * h^2).

const FLOW = 3;
const DURATION = 3;

export default function ConicalTankExplorer({caption}) {
  const {ref, t, play, stop} = useAnimation({duration: DURATION});
  const [manual, setManual] = useState(false);
  const [hVal, setHVal] = useState(4);

  // Com vazao constante, V cresce linearmente no tempo: h(t)^3 vai de 1^3 = 1 ate 4^3 = 64.
  const curH = manual ? hVal : Math.cbrt(1 + 21 * t);
  const curR = curH / 3;
  const surfaceArea = Math.PI * curR * curR;
  const volume = (Math.PI * curH * curH * curH) / 27;
  const dhdt = FLOW / surfaceArea;

  const arrowUp = Math.min(1.5, Math.max(0.38, dhdt * 0.32));

  const pickH = (next) => {
    stop();
    setManual(true);
    setHVal(next);
  };

  const replay = () => {
    setManual(false);
    play();
  };

  return (
    <div className={shared.wrapper} data-explorer="conical-tank">
      <div ref={ref} className={shared.plots}>
        <GeoFigure
          unit={34}
          padding={36}
          bounds={[-2.95, -0.45, 2.95, 6.85]}
          polygons={[
            {points: [[-2, 6], [0, 0], [2, 6]], tone: 0, fill: false},
            {points: [[-curR, curH], [0, 0], [curR, curH]], tone: 1},
          ]}
          segments={[
            {from: [-2, 6], to: [2, 6], tone: 0},
            {from: [0, 0], to: [0, 6], tone: 0, dashed: true},
            {from: [0, 6], to: [2, 6], tone: 2},
            {from: [0, curH], to: [curR, curH], tone: 2},
            {from: [-2.35, 0], to: [-2.35, 6], tone: 0},
            {from: [-2.48, 0], to: [-2.22, 0], tone: 0},
            {from: [-2.48, 6], to: [-2.22, 6], tone: 0},
            {from: [2.25, 0], to: [2.25, curH], tone: 1},
            {from: [2.12, 0], to: [2.38, 0], tone: 1},
            {from: [2.12, curH], to: [2.38, curH], tone: 1},
            {
              from: [-curR * 0.5, curH],
              to: [-curR * 0.5, Math.min(6.65, curH + arrowUp)],
              tone: 3,
              arrow: true,
            },
          ]}
          labels={[
            {at: [1, 6.42], math: '2\\text{ m}', tone: 2, fontSize: 12},
            {
              at: [curR / 2, curH < 5.3 ? curH + 0.34 : curH - 0.38],
              math: `r = ${mathNumber(curR, 2)}`,
              tone: 2,
              fontSize: 12,
            },
            {at: [-2.5, 3], math: '6\\text{ m}', anchor: 'end', fontSize: 12},
            {
              at: [2.42, curH / 2],
              math: `h = ${mathNumber(curH, 1)}`,
              anchor: 'start',
              tone: 1,
              fontSize: 12,
            },
          ]}
        />

        <CartesianPlane
          xMin={0}
          xMax={6.4}
          yMin={0}
          yMax={9}
          xUnit={33}
          yUnit={24}
          xStep={1}
          yStep={2}
          xTicks={[{at: 1}, {at: 2}, {at: 3}, {at: 4}, {at: 5}, {at: 6}]}
          yTicks={[{at: 2}, {at: 4}, {at: 6}, {at: 8}]}
          padding={52}
          axisLabels={['h\\text{ (m)}', '\\tfrac{dh}{dt}']}
          functions={[
            {
              f: (h) => 27 / (Math.PI * h * h),
              domain: [0.98, 6],
              tone: 3,
            },
          ]}
          segments={[
            {from: [curH, 0], to: [curH, dhdt], tone: 1, dashed: true, muted: true},
          ]}
          points={[
            {
              at: [curH, dhdt],
              tone: 3,
              label: `${mathNumber(dhdt, 3)}\\text{ m/min}`,
              dx: curH > 4.3 ? -36 : 52,
              dy: dhdt > 7 ? 14 : -16,
            },
          ]}
        />
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Nível da água no cone:{' '}
            <Formula math={`h = ${mathNumber(curH, 2)}\\text{ m}`} /> (vazão fixa{' '}
            <Formula math={`\\tfrac{dV}{dt} = 3\\text{ m}^3\\text{/min}`} />)
          </span>
          <input
            type="range"
            min="1"
            max="6"
            step="0.1"
            value={Number(curH.toFixed(1))}
            onChange={(e) => pickH(Number(e.target.value))}
          />
        </label>
      </div>

      <div className={shared.readout}>
        <p className={shared.formula}>
          <Formula
            math={`\\frac{r}{h} = \\frac{2}{6} \\implies r = \\frac{${mathNumber(curH, 2)}}{3} = ${mathNumber(curR, 3)}\\text{ m},\\quad \\text{espelho } \\pi r^2 = ${mathNumber(surfaceArea, 3)}\\text{ m}^2,\\quad V = ${mathNumber(volume, 2)}\\text{ m}^3`}
          />
        </p>
        <p className={shared.formula}>
          <Formula
            math={`\\frac{dV}{dt} = \\frac{\\pi h^2}{9}\\frac{dh}{dt} \\implies \\frac{dh}{dt} = \\frac{27}{\\pi \\times ${mathNumber(curH, 2)}^2} = ${mathNumber(dhdt, 3)}\\text{ m/min}`}
          />
        </p>
      </div>

      <div className={shared.buttons}>
        <button type="button" onClick={replay}>
          Ver de novo
        </button>
        <button type="button" onClick={() => pickH(2)}>
          Fundo estreito (h = 2 m)
        </button>
        <button type="button" onClick={() => pickH(4)}>
          Instante do exemplo (h = 4 m)
        </button>
        <button type="button" onClick={() => pickH(6)}>
          Boca larga (h = 6 m)
        </button>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
