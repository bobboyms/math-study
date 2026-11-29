import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

// f(x) = x^3 - 3x e f'(x) = 3x^2 - 3 = 3(x + 1)(x - 1).
// Pontos criticos: x = -1 e x = 1.
const fn = (x) => x * x * x - 3 * x;
const dfn = (x) => 3 * x * x - 3;

const INTERVALS = [
  {id: 'left', range: ']-\\infty,\\ -1[', sign: "f'(x) > 0", action: 'f \\text{ sobe}', tone: 3},
  {id: 'mid', range: ']-1,\\ 1[', sign: "f'(x) < 0", action: 'f \\text{ desce}', tone: 2},
  {id: 'right', range: ']1,\\ +\\infty[', sign: "f'(x) > 0", action: 'f \\text{ sobe}', tone: 3},
];

export default function DerivativeSignSynchronizer({caption}) {
  const {ref, t, total, play} = useAnimation({duration: 3});
  const [manualX, setManualX] = useState(null);

  const progress = total > 0 ? ease(t / total) : 1;
  const x = manualX !== null ? manualX : Number((-2.1 + progress * 3.9).toFixed(2));
  const y = fn(x);
  const dy = dfn(x);

  const isCrit = Math.abs(Math.abs(x) - 1) < 1e-4;
  const activeTone = isCrit ? 1 : dy > 0 ? 3 : 2;
  const activeZone = isCrit ? 'crit' : x < -1 ? 'left' : x < 1 ? 'mid' : 'right';

  const dx = 0.35;
  const tx1 = Math.max(-2.5, x - dx);
  const tx2 = Math.min(2.5, x + dx);

  return (
    <div className={shared.wrapper} data-explorer="derivative-sign-synchronizer">
      <div ref={ref} style={{display: 'grid', gap: '0.5rem'}}>
        <CartesianPlane
          xMin={-2.5}
          xMax={2.5}
          yMin={-3.5}
          yMax={3.5}
          xUnit={78}
          yUnit={27}
          xStep={1}
          yStep={1}
          yLabelEvery={2}
          axisLabels={['x', 'f(x)']}
          functions={[
            {f: fn, domain: [-2.4, -1], tone: 3},
            {f: fn, domain: [-1, 1], tone: 2},
            {f: fn, domain: [1, 2.4], tone: 3},
          ]}
          lines={[
            {x: -1, dashed: true, muted: true},
            {x: 1, dashed: true, muted: true},
            {x, dashed: true, tone: activeTone},
          ]}
          segments={[
            {
              from: [tx1, y + dy * (tx1 - x)],
              to: [tx2, y + dy * (tx2 - x)],
              arrow: true,
              tone: activeTone,
            },
          ]}
          points={[
            {at: [-1, 2], label: '(-1,\\ 2)', tone: 1, dx: -34, dy: -14},
            {at: [1, -2], label: '(1,\\ -2)', tone: 1, dx: 34, dy: 16},
            {at: [x, y], tone: activeTone, r: 6},
          ]}
        />

        <CartesianPlane
          xMin={-2.5}
          xMax={2.5}
          yMin={-5}
          yMax={10}
          xUnit={78}
          yUnit={14}
          xStep={1}
          yStep={2}
          yLabelEvery={2}
          axisLabels={['x', "f'(x)"]}
          functions={[
            {f: dfn, domain: [-2.4, -1], tone: 3},
            {f: dfn, domain: [-1, 1], tone: 2},
            {f: dfn, domain: [1, 2.4], tone: 3},
          ]}
          lines={[
            {x: -1, dashed: true, muted: true},
            {x: 1, dashed: true, muted: true},
            {x, dashed: true, tone: activeTone},
          ]}
          segments={[
            {from: [x, 0], to: [x, dy], tone: activeTone},
          ]}
          points={[
            {at: [-1, 0], label: '-1', tone: 1, dx: 18, dy: -16},
            {at: [1, 0], label: '1', tone: 1, dx: -14, dy: -16},
            {at: [x, dy], tone: activeTone, r: 6},
          ]}
          labels={[
            {at: [-2.0, 2.5], math: "f' > 0", tone: 3, fontSize: 13},
            // Abaixo do vale da parábola (mínimo -3), para não cobrir a curva.
            {at: [0.55, -4.0], math: "f' < 0", tone: 2, fontSize: 13},
            {at: [2.0, 2.5], math: "f' > 0", tone: 3, fontSize: 13},
          ]}
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: '0.5rem',
          margin: '0.75rem 0',
        }}
      >
        {INTERVALS.map((item) => {
          const selected = activeZone === item.id;
          return (
            <div
              key={item.id}
              style={{
                padding: '0.45rem 0.5rem',
                borderRadius: '6px',
                border: `2px solid ${selected ? `var(--mv-tone-${item.tone})` : 'var(--ifm-color-emphasis-300)'}`,
                textAlign: 'center',
                fontSize: '0.88rem',
              }}
            >
              <div>
                <Formula math={item.range} />
              </div>
              <div>
                <Formula math={`${item.sign} \\implies ${item.action}`} />
              </div>
            </div>
          );
        })}
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Posição sincronizada <Formula math={`x = ${mathNumber(x, 2)}`} />
          </span>
          <input
            type="range"
            min="-2.2"
            max="2.2"
            step="0.1"
            value={x}
            onChange={(e) => setManualX(Number(e.target.value))}
          />
        </label>
      </div>

      <div className={shared.readout}>
        <p className={shared.formula}>
          <Formula
            math={`f(${mathNumber(x, 2)}) = ${mathNumber(y, 2)} \\quad \\text{e} \\quad f'(${mathNumber(x, 2)}) = 3(${mathNumber(x, 2)})^2 - 3 = ${mathNumber(dy, 2)}`}
          />
        </p>
        <p>
          {isCrit
            ? 'Fronteira entre trechos: f′(x) = 0 no gráfico de baixo e tangente horizontal no gráfico de cima.'
            : dy > 0
              ? 'No gráfico de baixo, f′ está acima do eixo x (positiva); no de cima, f está subindo.'
              : 'No gráfico de baixo, f′ está abaixo do eixo x (negativa); no de cima, f está descendo.'}
        </p>
      </div>

      <div className={shared.buttons}>
        <button
          type="button"
          onClick={() => {
            setManualX(null);
            play();
          }}
        >
          Ver de novo
        </button>
        {[-1.6, -1, 0, 1, 1.8].map((val) => (
          <button key={val} type="button" onClick={() => setManualX(val)}>
            <Formula math={`x = ${mathNumber(val, 1)}`} />
          </button>
        ))}
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
