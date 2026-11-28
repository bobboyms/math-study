import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

const EXAMPLES = [
  {
    id: 'pow5',
    label: '(3x² + 1)⁵',
    expr: 'y = (3x^2 + 1)^5',
    layersTex: '\\text{dentro } u = 3x^2 + 1 \\; (u\' = 6x),\\quad \\text{fora } u^5 \\; (5u^4)',
    derivTex: "y' = \\underbrace{5(3x^2 + 1)^4}_{\\text{fora no recheio}} \\times \\underbrace{6x}_{\\text{dentro}} = 30x(3x^2 + 1)^4",
    wrongTex: "y'_{\\text{sem dentro}} = 5(3x^2 + 1)^4",
    y: (x) => (3 * x * x + 1) ** 5,
    dyRight: (x) => 30 * x * (3 * x * x + 1) ** 4,
    dyWrong: (x) => 5 * (3 * x * x + 1) ** 4,
    xMin: -0.7,
    xMax: 0.7,
    yMin: -2,
    yMax: 22,
    xStep: 0.2,
    yStep: 5,
    xUnit: 175,
    yUnit: 9.5,
    domain: [-0.7, 0.7],
    slider: {min: -0.45, max: 0.45, step: 0.05, init: 0.35},
  },
  {
    id: 'sqrt',
    label: '√(x² + 9)',
    expr: 'y = \\sqrt{x^2 + 9}',
    layersTex: '\\text{dentro } u = x^2 + 9 \\; (u\' = 2x),\\quad \\text{fora } u^{1/2} \\; \\left(\\tfrac{1}{2}u^{-1/2}\\right)',
    derivTex: "y' = \\underbrace{\\frac{1}{2\\sqrt{x^2 + 9}}}_{\\text{fora no recheio}} \\times \\underbrace{2x}_{\\text{dentro}} = \\frac{x}{\\sqrt{x^2 + 9}}",
    wrongTex: "y'_{\\text{sem dentro}} = \\frac{1}{2\\sqrt{x^2 + 9}}",
    y: (x) => Math.sqrt(x * x + 9),
    dyRight: (x) => x / Math.sqrt(x * x + 9),
    dyWrong: (x) => 1 / (2 * Math.sqrt(x * x + 9)),
    xMin: -5,
    xMax: 6,
    yMin: 0,
    yMax: 8,
    xStep: 1,
    yStep: 2,
    xUnit: 23,
    yUnit: 28,
    domain: [-5, 6],
    slider: {min: -4, max: 5, step: 0.5, init: 4},
  },
  {
    id: 'sinx2',
    label: 'sen(x²)',
    expr: 'y = \\sen(x^2)',
    layersTex: '\\text{dentro } u = x^2 \\; (u\' = 2x),\\quad \\text{fora } \\sen u \\; (\\cos u)',
    derivTex: "y' = \\underbrace{\\cos(x^2)}_{\\text{fora no recheio}} \\times \\underbrace{2x}_{\\text{dentro}} = 2x\\cos(x^2)",
    wrongTex: "y'_{\\text{sem dentro}} = \\cos(x^2)",
    y: (x) => Math.sin(x * x),
    dyRight: (x) => 2 * x * Math.cos(x * x),
    dyWrong: (x) => Math.cos(x * x),
    xMin: -2.4,
    xMax: 2.4,
    yMin: -1.6,
    yMax: 1.6,
    xStep: 1,
    yStep: 0.5,
    xUnit: 52,
    yUnit: 70,
    domain: [-2.4, 2.4],
    slider: {min: -2, max: 2, step: 0.1, init: 1.5},
  },
  {
    id: 'sin2x',
    label: '(sen x)²',
    expr: 'y = (\\sen x)^2',
    layersTex: '\\text{dentro } u = \\sen x \\; (u\' = \\cos x),\\quad \\text{fora } u^2 \\; (2u)',
    derivTex: "y' = \\underbrace{2(\\sen x)}_{\\text{fora no recheio}} \\times \\underbrace{\\cos x}_{\\text{dentro}} = 2\\sen x\\cos x",
    wrongTex: "y'_{\\text{sem dentro}} = 2\\sen x",
    y: (x) => Math.sin(x) ** 2,
    dyRight: (x) => 2 * Math.sin(x) * Math.cos(x),
    dyWrong: (x) => 2 * Math.sin(x),
    xMin: -2.4,
    xMax: 2.4,
    yMin: -0.6,
    yMax: 1.8,
    xStep: 1,
    yStep: 0.5,
    xUnit: 52,
    yUnit: 92,
    domain: [-2.4, 2.4],
    slider: {min: -2, max: 2, step: 0.1, init: 2.0},
  },
  {
    id: 'three',
    label: '3 camadas: (√x + 1)³',
    expr: 'y = (\\sqrt{x} + 1)^3',
    layersTex: 'x \\to v = \\sqrt{x} \\to u = v + 1 \\to y = u^3',
    derivTex: "y' = 3(\\sqrt{x} + 1)^2 \\times 1 \\times \\frac{1}{2\\sqrt{x}} = \\frac{3(\\sqrt{x} + 1)^2}{2\\sqrt{x}}",
    wrongTex: "y'_{\\text{sem dentro}} = 3(\\sqrt{x} + 1)^2",
    y: (x) => (Math.sqrt(x) + 1) ** 3,
    dyRight: (x) => (3 * (Math.sqrt(x) + 1) ** 2) / (2 * Math.sqrt(x)),
    dyWrong: (x) => 3 * (Math.sqrt(x) + 1) ** 2,
    xMin: 0,
    xMax: 6,
    yMin: 0,
    yMax: 45,
    xStep: 1,
    yStep: 10,
    xUnit: 42,
    yUnit: 5,
    domain: [0.02, 6],
    slider: {min: 0.5, max: 5, step: 0.25, init: 4},
  },
];

export default function OuterInnerLayerPicker({initialIdx = 0}) {
  const [idx, setIdx] = useState(initialIdx);
  const [x0, setX0] = useState(EXAMPLES[initialIdx].slider.init);

  const item = EXAMPLES[idx];
  const y0 = item.y(x0);
  const mRight = item.dyRight(x0);
  const mWrong = item.dyWrong(x0);

  const pick = (nextIdx) => {
    setIdx(nextIdx);
    setX0(EXAMPLES[nextIdx].slider.init);
  };

  return (
    <div className={shared.wrapper} data-explorer="outer-inner-layer-picker">
      <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.75rem'}}>
        {EXAMPLES.map((ex, i) => (
          <button
            key={ex.id}
            type="button"
            onClick={() => pick(i)}
            style={i === idx ? {fontWeight: 700, borderColor: 'var(--mv-tone-1)'} : undefined}
          >
            {ex.label}
          </button>
        ))}
      </div>

      <div className={shared.plots}>
        <CartesianPlane
          xMin={item.xMin}
          xMax={item.xMax}
          yMin={item.yMin}
          yMax={item.yMax}
          xStep={item.xStep}
          yStep={item.yStep}
          xUnit={item.xUnit}
          yUnit={item.yUnit}
          axisLabels={['x', 'y']}
          functions={[{f: item.y, domain: item.domain, tone: 1}]}
          lines={[
            {m: mWrong, n: y0 - mWrong * x0, tone: 2, dashed: true},
            {m: mRight, n: y0 - mRight * x0, tone: 3},
          ]}
          points={[{at: [x0, y0], tone: 3, r: 5}]}
          caption="A reta contínua usa a regra da cadeia completa e encosta na curva; a tracejada esquece a derivada interna e atravessa o gráfico."
        />

        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Ponto de tangência <Formula math={`x = ${mathNumber(x0, 2)}`} />
            </span>
            <input
              type="range"
              min={item.slider.min}
              max={item.slider.max}
              step={item.slider.step}
              value={x0}
              onChange={(e) => setX0(Number(e.target.value))}
            />
          </label>

          <div className={shared.readout} style={{margin: '0.25rem 0 0'}}>
            <div className={shared.formula}>
              <Formula math={item.expr} />
            </div>
            <div className={shared.formula}>
              <Formula math={item.layersTex} />
            </div>
            <div className={shared.formula}>
              <Formula math={item.derivTex} />
            </div>
            <p>
              Tangente certa (contínua):{' '}
              <Formula math={`y'(${mathNumber(x0, 2)}) = ${mathNumber(mRight, 3)}`} />
            </p>
            <p>
              Sem a derivada interna (tracejada):{' '}
              <Formula math={`${mathNumber(mWrong, 3)}`} />
            </p>
            <p className={shared.hint}>
              Alterne entre sen(x²) e (sen x)² para ver como trocar a ordem das camadas muda a
              curva e os dois fatores da derivada.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
