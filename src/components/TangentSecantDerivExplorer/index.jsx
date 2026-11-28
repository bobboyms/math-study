import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

const DURATION = 2.8;
const HALF_PI = Math.PI / 2;
const QUARTER_PI = Math.PI / 4;

const CATALOG = {
  tg: {
    label: 'tg x',
    window: {xMin: -2.0, xMax: 2.0, yMin: -4.5, yMax: 5.5},
    slider: {min: -1.2, max: 1.2, start: -0.95, end: QUARTER_PI},
    asymptotes: [-HALF_PI, HALF_PI],
    guideY: 1,
    xTicks: [
      {at: -HALF_PI, label: '-\\frac{\\pi}{2}'},
      {at: -QUARTER_PI, label: '-\\frac{\\pi}{4}'},
      {at: QUARTER_PI, label: '\\frac{\\pi}{4}'},
      {at: HALF_PI, label: '\\frac{\\pi}{2}'},
    ],
    f: (x) => (Math.abs(Math.cos(x)) < 0.06 ? NaN : Math.tan(x)),
    df: (x) => (Math.abs(Math.cos(x)) < 0.06 ? NaN : 1 / (Math.cos(x) ** 2)),
    formulaTex:
      '(\\tg x)\' = \\left(\\frac{\\sen x}{\\cos x}\\right)\' = \\frac{\\cos^2 x + \\sen^2 x}{\\cos^2 x} = \\frac{1}{\\cos^2 x} = \\sec^2 x',
    note:
      'Sempre maior ou igual a 1: a tangente sobe em todo ponto do ramo, com inclinação mínima 1 na origem e disparando perto de -pi/2 e pi/2.',
  },
  cotg: {
    label: 'cotg x',
    window: {xMin: -0.45, xMax: 3.6, yMin: -5.5, yMax: 4.5},
    slider: {min: 0.38, max: 2.76, start: 2.2, end: QUARTER_PI},
    asymptotes: [0, Math.PI],
    guideY: -1,
    xTicks: [
      {at: QUARTER_PI, label: '\\frac{\\pi}{4}'},
      {at: HALF_PI, label: '\\frac{\\pi}{2}'},
      {at: 3 * QUARTER_PI, label: '\\frac{3\\pi}{4}'},
      {at: Math.PI, label: '\\pi'},
    ],
    f: (x) => (Math.abs(Math.sin(x)) < 0.06 ? NaN : Math.cos(x) / Math.sin(x)),
    df: (x) => (Math.abs(Math.sin(x)) < 0.06 ? NaN : -1 / (Math.sin(x) ** 2)),
    formulaTex:
      '(\\cotg x)\' = \\left(\\frac{\\cos x}{\\sen x}\\right)\' = \\frac{-\\sen^2 x - \\cos^2 x}{\\sen^2 x} = -\\cossec^2 x',
    note:
      'Sempre menor ou igual a -1: a cotangente desce em todo ponto do ramo, com inclinação -1 em pi/2 e disparando negativamente perto de 0 e pi.',
  },
  sec: {
    label: 'sec x',
    window: {xMin: -2.0, xMax: 2.0, yMin: -4.5, yMax: 5.5},
    slider: {min: -1.15, max: 1.15, start: -0.85, end: QUARTER_PI},
    asymptotes: [-HALF_PI, HALF_PI],
    guideY: null,
    xTicks: [
      {at: -HALF_PI, label: '-\\frac{\\pi}{2}'},
      {at: -QUARTER_PI, label: '-\\frac{\\pi}{4}'},
      {at: QUARTER_PI, label: '\\frac{\\pi}{4}'},
      {at: HALF_PI, label: '\\frac{\\pi}{2}'},
    ],
    f: (x) => (Math.abs(Math.cos(x)) < 0.06 ? NaN : 1 / Math.cos(x)),
    df: (x) =>
      Math.abs(Math.cos(x)) < 0.06 ? NaN : Math.sin(x) / (Math.cos(x) ** 2),
    formulaTex:
      '(\\sec x)\' = \\left(\\frac{1}{\\cos x}\\right)\' = \\frac{\\sen x}{\\cos^2 x} = \\sec x\\,\\tg x',
    note:
      'No ramo positivo central, a secante desce antes de 0, tem tangente horizontal em x = 0 (onde vale 1) e sobe cada vez mais rápido até pi/2.',
  },
  cossec: {
    label: 'cossec x',
    window: {xMin: -0.45, xMax: 3.6, yMin: -5.5, yMax: 4.5},
    slider: {min: 0.42, max: 2.72, start: 2.3, end: QUARTER_PI},
    asymptotes: [0, Math.PI],
    guideY: null,
    xTicks: [
      {at: QUARTER_PI, label: '\\frac{\\pi}{4}'},
      {at: HALF_PI, label: '\\frac{\\pi}{2}'},
      {at: 3 * QUARTER_PI, label: '\\frac{3\\pi}{4}'},
      {at: Math.PI, label: '\\pi'},
    ],
    f: (x) => (Math.abs(Math.sin(x)) < 0.06 ? NaN : 1 / Math.sin(x)),
    df: (x) =>
      Math.abs(Math.sin(x)) < 0.06 ? NaN : -Math.cos(x) / (Math.sin(x) ** 2),
    formulaTex:
      '(\\cossec x)\' = \\left(\\frac{1}{\\sen x}\\right)\' = -\\frac{\\cos x}{\\sen^2 x} = -\\cossec x\\,\\cotg x',
    note:
      'No ramo de 0 a pi, a cossecante desce até x = pi/2 (onde vale 1 e a derivada zera) e depois volta a subir perto de pi.',
  },
};

export default function TangentSecantDerivExplorer() {
  const [mode, setMode] = useState('tg');
  const [manualX, setManualX] = useState(null);
  const {ref, t, play} = useAnimation({duration: DURATION});

  const cfg = CATALOG[mode];
  const progress = ease(t / DURATION);
  const animX = cfg.slider.start + (cfg.slider.end - cfg.slider.start) * progress;
  const x = manualX !== null ? manualX : animX;

  const y = cfg.f(x);
  const dy = cfg.df(x);
  const segHalf = 0.35;

  const lines = [
    ...cfg.asymptotes.map((ax) => ({x: ax, dashed: true, muted: true})),
    ...(cfg.guideY !== null
      ? [{m: 0, n: cfg.guideY, dashed: true, muted: true}]
      : []),
  ];

  const domain = [cfg.asymptotes[0] + 0.07, cfg.asymptotes[1] - 0.07];

  return (
    <div className={shared.wrapper} data-explorer="tangent-secant-deriv-explorer">
      <div ref={ref}>
        <CartesianPlane
          xMin={cfg.window.xMin}
          xMax={cfg.window.xMax}
          yMin={cfg.window.yMin}
          yMax={cfg.window.yMax}
          xUnit={96}
          yUnit={24}
          xStep={QUARTER_PI}
          yStep={1}
          xTicks={cfg.xTicks}
          yTicks={[
            {at: -4, label: '-4'},
            {at: -2, label: '-2'},
            {at: -1, label: '-1'},
            {at: 1, label: '1'},
            {at: 2, label: '2'},
            {at: 4, label: '4'},
          ]}
          axisLabels={['x', 'y']}
          lines={lines}
          functions={[
            {f: cfg.f, domain, tone: 1},
            {f: cfg.df, domain, tone: 3, dashed: true},
          ]}
          segments={[
            {
              from: [x - segHalf, y - dy * segHalf],
              to: [x + segHalf, y + dy * segHalf],
              tone: 2,
            },
          ]}
          points={[
            {at: [x, y], tone: 2, r: 5},
            ...(dy >= cfg.window.yMin && dy <= cfg.window.yMax
              ? [{at: [x, dy], tone: 3, r: 5}]
              : []),
          ]}
          caption="Função selecionada em azul contínuo, reta tangente em laranja e curva da derivada em verde tracejado no ramo central."
        />
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Ponto no ramo central: <Formula math={`x = ${mathNumber(x, 2)}\\text{ rad}`} />
          </span>
          <input
            type="range"
            min={cfg.slider.min}
            max={cfg.slider.max}
            step="0.01"
            value={Number(x.toFixed(2))}
            onChange={(e) => setManualX(Number(e.target.value))}
          />
        </label>
      </div>

      <div className={shared.readout}>
        <div className={shared.formula}>
          <Formula math={cfg.formulaTex} />
        </div>
        <p>
          <strong>Valor da função:</strong>{' '}
          <Formula math={`f(${mathNumber(x, 2)}) = ${mathNumber(y, 3)}`} />
          {' | '}
          <strong>Derivada (inclinação):</strong>{' '}
          <Formula math={`f'(${mathNumber(x, 2)}) = ${mathNumber(dy, 3)}`} />
        </p>
        <p className={shared.hint}>{cfg.note}</p>
      </div>

      <div className={shared.buttons}>
        {Object.entries(CATALOG).map(([key, item]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setMode(key);
              setManualX(null);
              play();
            }}
            style={
              mode === key
                ? {borderColor: 'var(--mv-tone-1)', fontWeight: 600}
                : undefined
            }
          >
            {item.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setManualX(null);
            play();
          }}
        >
          Ver de novo
        </button>
      </div>
    </div>
  );
}
