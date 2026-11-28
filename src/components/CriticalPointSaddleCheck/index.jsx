import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

const CASES = [
  {
    id: 'min',
    button: 'x² (fundo)',
    formula: "f(x) = x^2, \\quad f'(x) = 2x",
    f: (x) => x * x,
    df: (x) => 2 * x,
    hasDerivZero: true,
    leftDomain: [-1.55, 0],
    rightDomain: [0, 1.55],
    leftTone: 2,
    rightTone: 3,
    leftMath: "f' < 0",
    rightMath: "f' > 0",
    leftAt: [-1.6, 0.55],
    rightAt: [1.6, 0.55],
    originDy: 20,
    verdict: 'Troca de negativo para positivo em x = 0: a curva desce antes e sobe depois (mínimo local, fundo de vale).',
  },
  {
    id: 'max',
    button: '−x² (topo)',
    formula: "f(x) = -x^2, \\quad f'(x) = -2x",
    f: (x) => -x * x,
    df: (x) => -2 * x,
    hasDerivZero: true,
    leftDomain: [-1.55, 0],
    rightDomain: [0, 1.55],
    leftTone: 3,
    rightTone: 2,
    leftMath: "f' > 0",
    rightMath: "f' < 0",
    leftAt: [-1.6, -0.55],
    rightAt: [1.6, -0.55],
    originDy: -18,
    verdict: 'Troca de positivo para negativo em x = 0: a curva sobe antes e desce depois (máximo local, topo de morro).',
  },
  {
    id: 'saddle',
    button: 'x³ (degrau)',
    formula: "f(x) = x^3, \\quad f'(x) = 3x^2",
    f: (x) => x * x * x,
    df: (x) => 3 * x * x,
    hasDerivZero: true,
    leftDomain: [-1.35, 0],
    rightDomain: [0, 1.35],
    leftTone: 3,
    rightTone: 3,
    leftMath: "f' > 0",
    rightMath: "f' > 0",
    leftAt: [-1.5, -0.7],
    rightAt: [1.5, 0.7],
    originDy: -18,
    verdict: 'Em x = 0 temos f′(0) = 0, mas f′(x) = 3x² é positiva antes e depois: degrau de descanso que continua subindo, sem virar o gráfico.',
  },
  {
    id: 'cusp',
    button: '|x| (bico)',
    formula: 'f(x) = \\lvert x \\rvert, \\quad f\'(0) \\text{ não existe}',
    f: (x) => Math.abs(x),
    df: (x) => (x < 0 ? -1 : x > 0 ? 1 : NaN),
    hasDerivZero: false,
    leftDomain: [-2.1, 0],
    rightDomain: [0, 2.1],
    leftTone: 2,
    rightTone: 3,
    leftMath: "f' = -1 < 0",
    rightMath: "f' = 1 > 0",
    leftAt: [-1.55, 0.45],
    rightAt: [1.55, 0.45],
    originDy: 20,
    verdict: 'A derivada nunca vale zero e não existe no bico x = 0, mas o sinal troca de negativo para positivo: ponto crítico com mínimo.',
  },
];

export default function CriticalPointSaddleCheck({caption}) {
  const {ref, t, total, play} = useAnimation({duration: 3});
  const [index, setIndex] = useState(2);

  const item = CASES[index];
  const progress = total > 0 ? ease(t / total) : 1;
  // Passeia de x = -1.1 ate x = 0.95, terminando depois do ponto critico 0.
  const x = Number((-1.1 + progress * 2.05).toFixed(2));
  const y = item.f(x);
  const slope = Math.abs(x) < 0.04 ? (item.hasDerivZero ? 0 : NaN) : item.df(x);
  const segTone = Number.isNaN(slope) ? 1 : Math.abs(slope) < 1e-4 ? 1 : slope > 0 ? 3 : 2;

  const segments = [];
  if (!Number.isNaN(slope)) {
    const dx = 0.35;
    segments.push({
      from: [x - dx, y - slope * dx],
      to: [x + dx, y + slope * dx],
      arrow: true,
      tone: segTone,
    });
  }

  return (
    <div className={shared.wrapper} data-explorer="critical-point-saddle-check">
      <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.75rem'}}>
        {CASES.map((c, i) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setIndex(i);
              play();
            }}
            style={
              i === index
                ? {borderColor: 'var(--mv-tone-1)', fontWeight: 600}
                : undefined
            }
          >
            {c.button}
          </button>
        ))}
      </div>

      <div ref={ref}>
        <CartesianPlane
          xMin={-2.2}
          xMax={2.2}
          yMin={-2.4}
          yMax={2.4}
          xUnit={84}
          yUnit={50}
          xStep={1}
          yStep={1}
          axisLabels={['x', 'f(x)']}
          functions={[
            {f: item.f, domain: item.leftDomain, tone: item.leftTone},
            {f: item.f, domain: item.rightDomain, tone: item.rightTone},
          ]}
          lines={
            item.hasDerivZero
              ? [{m: 0, n: 0, dashed: true, tone: 1}]
              : [{x: 0, dashed: true, muted: true}]
          }
          segments={segments}
          points={[
            {
              at: [0, 0],
              label: item.hasDerivZero ? "f'(0) = 0" : "\\text{sem } f'(0)",
              tone: 1,
              dx: 42,
              dy: item.originDy,
            },
            {at: [x, y], tone: segTone, r: 6},
          ]}
          labels={[
            {at: item.leftAt, math: item.leftMath, tone: item.leftTone, fontSize: 13},
            {at: item.rightAt, math: item.rightMath, tone: item.rightTone, fontSize: 13},
          ]}
        />
      </div>

      <div className={shared.readout}>
        <p className={shared.formula}>
          <Formula math={`${item.formula} \\quad (x = ${mathNumber(x, 2)})`} />
        </p>
        <p>{item.verdict}</p>
      </div>

      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
