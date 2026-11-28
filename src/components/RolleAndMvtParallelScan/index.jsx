import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Tres cenarios para deslizar uma reta paralela a secante ate tocar a curva:
// 1. Rolle: f(x) = x^2 - 4x em [0, 4], secante horizontal (m = 0), toca em c = 2.
// 2. TVM em x^3: f(x) = x^3 em [-1, 2], secante m = 3, toca em c = 1 (distinto do meio 0,5).
// 3. Bico |x|: g(x) = |x| em [-1, 2], secante m = 1/3, encosta na quina sem tangente.
const CASES = [
  {
    id: 'rolle',
    button: '1. Teorema de Rolle',
    plane: {xMin: -0.8, xMax: 4.8, yMin: -5.2, yMax: 1.8, xUnit: 68, yUnit: 36, xStep: 1, yStep: 1},
    f: (x) => x * x - 4 * x,
    domain: [-0.4, 4.4],
    a: [0, 0],
    b: [4, 0],
    aLabel: {text: 'A(0,\\ 0)', dx: -24, dy: -16},
    bLabel: {text: 'B(4,\\ 0)', dx: 24, dy: -16},
    m: 0,
    nSec: 0,
    nTarget: -4,
    touch: [2, -4],
    touchOpen: false,
    touchLabel: {text: 'c = 2', dx: 0, dy: 20},
    midpoint: null,
    formula:
      'f(0) = f(4) = 0 \\implies m = 0, \\quad f\'(c) = 2c - 4 = 0 \\text{ em } c = 2',
    note:
      'Pontas na mesma altura dão secante horizontal. A paralela desce até o vértice e encontra tangente horizontal em c = 2.',
  },
  {
    id: 'cubic',
    button: '2. TVM em x³ (fora do meio)',
    plane: {xMin: -1.6, xMax: 2.6, yMin: -2.5, yMax: 9.5, xUnit: 88, yUnit: 22, xStep: 1, yStep: 2},
    f: (x) => x * x * x,
    domain: [-1.25, 2.15],
    a: [-1, -1],
    b: [2, 8],
    aLabel: {text: 'A(-1,\\ -1)', dx: -10, dy: 20},
    bLabel: {text: 'B(2,\\ 8)', dx: -34, dy: -12},
    m: 3,
    nSec: 2,
    nTarget: -2,
    touch: [1, 1],
    touchOpen: false,
    touchLabel: {text: 'c = 1', dx: 34, dy: 14},
    midpoint: {at: [0.5, 0.125], label: '\\text{meio } 0{,}5', dx: -40, dy: -16},
    formula:
      'm = \\frac{8 - (-1)}{2 - (-1)} = 3, \\quad f\'(0{,}5) = 0{,}75 \\neq 3, \\quad f\'(1) = 3',
    note:
      'A reta paralela de inclinação 3 encosta na cúbica em c = 1. No ponto médio x = 0,5 a inclinação vale 0,75, menor que 3.',
  },
  {
    id: 'corner',
    button: '3. Contraexemplo: bico na origem',
    plane: {xMin: -1.6, xMax: 2.6, yMin: -0.8, yMax: 2.8, xUnit: 88, yUnit: 72, xStep: 1, yStep: 1},
    f: (x) => Math.abs(x),
    domain: [-1.4, 2.4],
    a: [-1, 1],
    b: [2, 2],
    aLabel: {text: 'A(-1,\\ 1)', dx: -32, dy: -16},
    bLabel: {text: 'B(2,\\ 2)', dx: -26, dy: -16},
    m: 1 / 3,
    nSec: 4 / 3,
    nTarget: 0,
    touch: [0, 0],
    touchOpen: true,
    touchLabel: {text: '\\text{bico em } 0', dx: 42, dy: 16},
    midpoint: null,
    formula:
      'm = \\frac{2 - 1}{2 - (-1)} = \\frac{1}{3}, \\quad g\'(x) = -1 \\text{ ou } +1 \\text{ (não existe em } 0\\text{)}',
    note:
      'A reta paralela desce até bater na quina (0, 0), mas ali não há derivada. Nenhum ponto da curva tem tangente de inclinação 1/3.',
  },
];

export default function RolleAndMvtParallelScan({caption}) {
  const [caseIdx, setCaseIdx] = useState(1);
  const {ref, t, play} = useAnimation({duration: 3});

  const item = CASES[caseIdx];
  const slide = stage(t, 0.2, 2.5);
  const arrived = slide >= 0.98;
  const nCurrent = item.nSec + (item.nTarget - item.nSec) * slide;

  const selectCase = (idx) => {
    setCaseIdx(idx);
    play();
  };

  const points = [
    {at: item.a, tone: 2, label: item.aLabel.text, dx: item.aLabel.dx, dy: item.aLabel.dy},
    {at: item.b, tone: 2, label: item.bLabel.text, dx: item.bLabel.dx, dy: item.bLabel.dy},
  ];

  if (item.midpoint) {
    points.push({
      at: item.midpoint.at,
      tone: 1,
      open: true,
      label: item.midpoint.label,
      dx: item.midpoint.dx,
      dy: item.midpoint.dy,
    });
  }

  if (arrived) {
    points.push({
      at: item.touch,
      tone: 3,
      open: item.touchOpen,
      label: item.touchLabel.text,
      dx: item.touchLabel.dx,
      dy: item.touchLabel.dy,
    });
  }

  return (
    <div className={shared.wrapper} data-explorer="rolle-mvt-scan">
      <div ref={ref}>
        <CartesianPlane
          {...item.plane}
          axisLabels={['x', 'y']}
          functions={[{f: item.f, domain: item.domain, tone: 1}]}
          lines={[
            {through: [item.a, item.b], tone: 2},
            {m: item.m, n: nCurrent, tone: 3, dashed: true},
          ]}
          points={points}
        />
      </div>

      <div className={shared.readout}>
        <p className={shared.hint}>{item.note}</p>
        <div className={shared.formula}>
          <Formula math={item.formula} />
        </div>
      </div>

      <div className={shared.buttons}>
        {CASES.map((c, idx) => {
          const active = idx === caseIdx;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={active}
              style={
                active
                  ? {borderColor: 'var(--mv-tone-1)', fontWeight: 600}
                  : undefined
              }
              onClick={() => selectCase(idx)}
            >
              {c.button}
            </button>
          );
        })}
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
