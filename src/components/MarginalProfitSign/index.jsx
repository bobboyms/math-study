import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

// Lucro da oficina P(x) = 2x^3 - 9x^2 + 12x - 3, com x em centenas de pecas
// e P em milhares de reais. Derivada: P'(x) = 6x^2 - 18x + 12 = 6(x - 1)(x - 2).
const profit = (x) => 2 * x * x * x - 9 * x * x + 12 * x - 3;
const marginal = (x) => 6 * x * x - 18 * x + 12;

const PRESETS = [
  {label: '50 peças (sobe)', x: 0.5},
  {label: '100 peças (crítico)', x: 1},
  {label: '150 peças (cai)', x: 1.5},
  {label: '200 peças (crítico)', x: 2},
  {label: '260 peças (sobe)', x: 2.6},
];

export default function MarginalProfitSign({caption}) {
  const {ref, t, total, play} = useAnimation({duration: 3});
  const [manualX, setManualX] = useState(null);

  const progress = total > 0 ? ease(t / total) : 1;
  const x = manualX !== null ? manualX : Number((0.2 + progress * 2.4).toFixed(2));
  const y = profit(x);
  const slope = marginal(x);

  const isCritical = Math.abs(slope) < 1e-4;
  // Tom 3 (verde) onde f' > 0, tom 2 (laranja) onde f' < 0, tom 1 (azul) onde f' = 0.
  const activeTone = isCritical ? 1 : slope > 0 ? 3 : 2;

  const dx = 0.36;
  const x1 = Math.max(0, x - dx);
  const x2 = Math.min(3.2, x + dx);
  const y1 = y + slope * (x1 - x);
  const y2 = y + slope * (x2 - x);

  const pieces = Math.round(x * 100);
  const profitText = mathNumber(y, 2).replace('{,}', ',');

  let statusText = 'Ponto crítico: a tangente fica horizontal e a variação instantânea zera.';
  if (!isCritical) {
    statusText =
      slope > 0
        ? 'Derivada positiva (tangente verde): aumentar o lote faz o lucro subir.'
        : 'Derivada negativa (tangente laranja): aumentar o lote faz o lucro cair.';
  }

  return (
    <div className={shared.wrapper} data-explorer="marginal-profit-sign">
      <div ref={ref}>
        <CartesianPlane
          xMin={-0.3}
          xMax={3.3}
          yMin={-4}
          yMax={7}
          xUnit={104}
          yUnit={24}
          xStep={1}
          yStep={2}
          axisLabels={['x', 'P(x)']}
          functions={[
            {f: profit, domain: [0, 1], tone: 3},
            {f: profit, domain: [1, 2], tone: 2},
            {f: profit, domain: [2, 3.12], tone: 3},
          ]}
          lines={[
            {x: 1, dashed: true, muted: true},
            {x: 2, dashed: true, muted: true},
            {m: slope, n: y - slope * x, dashed: true, tone: activeTone},
          ]}
          segments={[
            {
              from: [x1, y1],
              to: [x2, y2],
              arrow: true,
              tone: activeTone,
            },
          ]}
          points={[
            {at: [1, 2], label: '(1,\\ 2)', tone: 1, dx: -26, dy: -16},
            {at: [2, 1], label: '(2,\\ 1)', tone: 1, dx: 26, dy: 18},
            {at: [x, y], tone: activeTone, r: 6},
          ]}
          labels={[
            {at: [0.45, 4.8], math: "P' > 0", tone: 3, fontSize: 13},
            {at: [1.5, 4.8], math: "P' < 0", tone: 2, fontSize: 13},
            {at: [2.55, 4.8], math: "P' > 0", tone: 3, fontSize: 13},
          ]}
        />
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Produção <Formula math={`x = ${mathNumber(x, 2)}`} /> centenas ({pieces} peças)
          </span>
          <input
            type="range"
            min="0"
            max="3"
            step="0.05"
            value={x}
            onChange={(e) => setManualX(Number(e.target.value))}
          />
        </label>
      </div>

      <div className={shared.readout}>
        <p className={shared.formula}>
          <Formula
            math={`P(${mathNumber(x, 2)}) = ${mathNumber(y, 2)} \\quad \\text{e} \\quad P'(${mathNumber(x, 2)}) = ${mathNumber(slope, 2)}`}
          />
        </p>
        <p>
          Resultado do lote: <strong>R$ {profitText} mil</strong>. {statusText}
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
        {PRESETS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => setManualX(item.x)}
            style={
              Math.abs(x - item.x) < 0.02
                ? {borderColor: `var(--mv-tone-${activeTone})`, fontWeight: 600}
                : undefined
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
