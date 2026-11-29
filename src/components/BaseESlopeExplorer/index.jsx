import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

const PRESETS = [
  {label: 'a = 2', value: 2},
  {label: 'a = e (2,718...)', value: Math.E},
  {label: 'a = 3', value: 3},
];

export default function BaseESlopeExplorer({
  initialBase = 2,
  initialX = 0,
  animateOnMount = false,
}) {
  const [base, setBase] = useState(initialBase);
  const [xPos, setXPos] = useState(initialX);
  const {ref, t, playing, play, stop} = useAnimation({
    duration: 3,
    autoplay: animateOnMount,
  });

  const activeX = playing ? -1.2 + (xPos - -1.2) * stage(t, 0.15, 2.85) : xPos;
  const isBaseE = Math.abs(base - Math.E) < 0.012;
  const effBase = isBaseE ? Math.E : base;
  const lnA = isBaseE ? 1 : Math.log(effBase);
  const yVal = Math.pow(effBase, activeX);
  const slope = yVal * lnA;

  const baseTex = isBaseE ? 'e' : mathNumber(effBase, 2);
  const selectPreset = (val) => {
    stop();
    setBase(val);
  };

  return (
    <div className={shared.wrapper} data-explorer="base-e-slope">
      <div ref={ref}>
        <CartesianPlane
          xMin={-2}
          xMax={2.4}
          yMin={-0.8}
          yMax={8.2}
          xUnit={80}
          yUnit={34}
          xStep={1}
          yStep={2}
          axisLabels={['x', 'y']}
          functions={[
            ...(isBaseE
              ? []
              : [{f: (x) => Math.exp(x), domain: [-2, 2.1], tone: 3, dashed: true}]),
            {f: (x) => Math.pow(effBase, x), domain: [-2, 2.4], tone: 1},
          ]}
          lines={[{m: slope, n: yVal - slope * activeX, tone: 2, dashed: true}]}
          segments={[
            {from: [activeX, 0], to: [activeX, yVal], tone: 1, dashed: true},
            {
              from: [activeX, yVal],
              to: [activeX + 1, yVal],
              tone: 2,
              label: '1',
              dy: 16,
            },
            {
              from: [activeX + 1, yVal],
              to: [activeX + 1, yVal + slope],
              tone: 2,
              label: mathNumber(slope, 2),
              dx: 28,
              dy: 0,
            },
          ]}
          points={[
            {at: [0, 1], tone: 3, r: 4},
            {
              at: [activeX, yVal],
              tone: 1,
              r: 5.5,
              // Ponto e vírgula quando há coordenada decimal (notação da casa).
              label: /,/.test(mathNumber(activeX, 2) + mathNumber(yVal, 2))
                ? `(${mathNumber(activeX, 2)};\\ ${mathNumber(yVal, 2)})`
                : `(${mathNumber(activeX, 2)},\\ ${mathNumber(yVal, 2)})`,
              // Perto de x = -2 o rótulo à esquerda saía cortado pela borda.
              dx: Math.max(-42, (-1.5 - activeX) * 80),
              dy: -14,
            },
          ]}
          labels={[
            {
              at: [-1.95, 1.7],
              math: `f(x) = ${baseTex}^x`,
              tone: 1,
              anchor: 'start',
            },
            ...(isBaseE
              ? []
              : [
                  effBase > Math.E
                    ? // Base maior que e: a curva azul passa à esquerda de e^x, por onde o
                      // rótulo ficava; ele vai para o alto, logo à direita do fim de e^x.
                      {at: [2.25, 7.9], math: 'e^x', tone: 3}
                    : {at: [1.55, Math.exp(1.55)], math: 'e^x', tone: 3, dx: -18, dy: -8},
                ]),
          ]}
        />
      </div>

      <div className={shared.controls}>
        <div className={shared.buttons}>
          {PRESETS.map((p) => {
            const selected = Math.abs(effBase - p.value) < 0.012;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => selectPreset(p.value)}
                style={
                  selected
                    ? {borderColor: 'var(--mv-tone-1)', fontWeight: 600}
                    : undefined
                }
              >
                {p.label}
              </button>
            );
          })}
          <button type="button" onClick={() => play()}>
            Ver de novo
          </button>
        </div>

        <div className={shared.parameterGrid}>
          <label className={shared.control}>
            <span>
              Base <Formula math={`a = ${isBaseE ? 'e \\approx 2{,}718' : mathNumber(effBase, 2)}`} />
            </span>
            <input
              type="range"
              min="1.5"
              max="3.5"
              step="0.01"
              value={effBase}
              onChange={(e) => {
                stop();
                setBase(Number(e.target.value));
              }}
            />
          </label>

          <label className={shared.control}>
            <span>
              Ponto <Formula math={`x = ${mathNumber(activeX, 2)}`} />
            </span>
            <input
              type="range"
              min="-1.5"
              max="1"
              step="0.05"
              value={xPos}
              onChange={(e) => {
                stop();
                setXPos(Number(e.target.value));
              }}
            />
          </label>
        </div>
      </div>

      <div className={shared.readout}>
        <div className={shared.formula}>
          <Formula
            math={`\\text{inclinação em }(0,\\ 1):\\ \\ln(${baseTex}) \\approx ${mathNumber(lnA, 3)} \\qquad \\text{altura } f(${mathNumber(activeX, 2)}) \\approx ${mathNumber(yVal, 3)} \\qquad \\text{inclinação } f'(${mathNumber(activeX, 2)}) \\approx ${mathNumber(slope, 3)}`}
          />
        </div>
        <p className={shared.hint}>
          {isBaseE
            ? 'Na base e, a inclinação na origem vale exatamente 1 e, em qualquer ponto x, a inclinação iguala a própria altura da curva.'
            : `Para a base ${mathNumber(effBase, 2)}, a inclinação em cada ponto é a altura multiplicada por ln(${mathNumber(effBase, 2)}) ≈ ${mathNumber(lnA, 3).replace('{,}', ',')}.`}
        </p>
      </div>

      <p className={shared.caption}>
        Compare a altura azul da curva com a subida laranja da reta tangente quando x avança 1 unidade. Teste os botões a = 2, a = e e a = 3.
      </p>
    </div>
  );
}
