import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

const DURATION = 3.2;
const K = Math.PI / 6;
const MAX_RATE = Math.PI / 4;

const tideHeight = (t) => 2 + 1.5 * Math.sin(K * t);
const tideRate = (t) => MAX_RATE * Math.cos(K * t);

const PRESETS = [
  {t: 0, label: '0 h (subida máxima)'},
  {t: 1, label: '1 h'},
  {t: 3, label: '3 h (maré cheia)'},
  {t: 6, label: '6 h (descida máxima)'},
  {t: 9, label: '9 h (maré baixa)'},
];

function describeState(rate, height) {
  if (Math.abs(rate) < 0.02) {
    return height > 2
      ? 'Parada instantânea na maré cheia: a reta tangente fica horizontal.'
      : 'Parada instantânea na maré baixa: a reta tangente fica horizontal.';
  }
  if (rate > 0.77) {
    return 'Subida máxima do ciclo (+0,785 m/h), acima do limite de 0,5 m/h do navio.';
  }
  if (rate < -0.77) {
    return 'Descida máxima do ciclo (-0,785 m/h), passando pelo nível médio de 2 m.';
  }
  if (rate > 0) {
    return rate < 0.5
      ? 'Água subindo devagar (abaixo de 0,5 m/h): janela segura na subida.'
      : 'Água subindo acima de 0,5 m/h: o navio ainda precisa aguardar.';
  }
  return 'Água descendo: a inclinação da reta tangente é negativa.';
}

export default function TideRateExplorer({showFormula = false, endHour = 6}) {
  const [manual, setManual] = useState(null);
  const {ref, t, play} = useAnimation({duration: DURATION});

  const hour = manual !== null ? manual : endHour * ease(t / DURATION);
  const y = tideHeight(hour);
  const rate = tideRate(hour);
  const span = 1.45;

  return (
    <div className={shared.wrapper} data-explorer="tide-rate-explorer">
      <div ref={ref}>
        <CartesianPlane
          xMin={-0.8}
          xMax={12.8}
          yMin={-0.3}
          yMax={4.2}
          xUnit={36}
          yUnit={48}
          xStep={3}
          yStep={1}
          xTicks={[
            {at: 3, label: '3'},
            {at: 6, label: '6'},
            {at: 9, label: '9'},
            {at: 12, label: '12'},
          ]}
          yTicks={[
            {at: 1, label: '1'},
            {at: 2, label: '2'},
            {at: 3, label: '3'},
            {at: 4, label: '4'},
          ]}
          axisLabels={['t\\text{ (h)}', 'h\\text{ (m)}']}
          lines={[
            {m: 0, n: 2, dashed: true, muted: true},
          ]}
          functions={[
            {f: tideHeight, domain: [0, 12], tone: 1},
          ]}
          segments={[
            {
              // Cortada em t = 0 e na borda direita: em t = 0 ela saía da moldura e riscava os números do eixo h.
              from: [Math.max(hour - span, 0), y - rate * (hour - Math.max(hour - span, 0))],
              to: [Math.min(hour + span, 12.6), y + rate * (Math.min(hour + span, 12.6) - hour)],
              tone: 2,
            },
          ]}
          points={[
            {at: [0, 2], tone: 1, open: true, r: 4},
            {at: [3, 3.5], tone: 3, open: true, r: 4},
            {at: [6, 2], tone: 1, open: true, r: 4},
            {at: [9, 0.5], tone: 3, open: true, r: 4},
            {at: [hour, y], tone: 2, r: 5.5},
          ]}
          labels={[
            {
              // Canto superior direito, fixo: para qualquer t de 0 a 12, nem
              // a curva nem a reta tangente passam por ali. Preso ao ponto, o
              // rótulo (largo, cerca de 4 h) cobria a tangente às 6 h e a
              // curva às 3 h.
              at: [9.8, 3.75],
              math: `\\text{ritmo} = ${mathNumber(rate, 3)}\\text{ m/h}`,
              tone: 2,
              fontSize: 13,
            },
          ]}
          caption="Curva da maré h(t) em azul e reta tangente móvel em laranja: a inclinação mede o ritmo instantâneo em metros por hora."
        />
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Instante <Formula math={`t = ${mathNumber(hour, 1)}\\text{ h}`} />
          </span>
          <input
            type="range"
            min="0"
            max="12"
            step="0.1"
            value={Number(hour.toFixed(1))}
            onChange={(e) => setManual(Number(e.target.value))}
          />
        </label>
      </div>

      <div className={shared.readout}>
        <p>
          <strong>Nível da água:</strong>{' '}
          <Formula math={`h(${mathNumber(hour, 1)}) = ${mathNumber(y, 2)}\\text{ m}`} />
          {' | '}
          <strong>Ritmo instantâneo:</strong>{' '}
          <Formula math={`h'(${mathNumber(hour, 1)}) = ${mathNumber(rate, 3)}\\text{ m/h}`} />
        </p>
        {showFormula && (
          <div className={shared.formula}>
            <Formula
              math={`h'(t) = \\frac{\\pi}{4}\\cos\\!\\left(\\frac{\\pi t}{6}\\right) \\implies h'(${mathNumber(hour, 1)}) = ${mathNumber(rate, 3)}\\text{ m/h}`}
            />
          </div>
        )}
        <p className={shared.hint}>{describeState(rate, y)}</p>
      </div>

      <div className={shared.buttons}>
        {PRESETS.map((item) => (
          <button
            key={item.t}
            type="button"
            onClick={() => setManual(item.t)}
            style={
              Math.abs(hour - item.t) < 0.06
                ? {borderColor: 'var(--mv-tone-2)', fontWeight: 600}
                : undefined
            }
          >
            {item.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setManual(null);
            play();
          }}
        >
          Ver de novo
        </button>
      </div>
    </div>
  );
}
