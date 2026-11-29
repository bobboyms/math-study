import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import NumberLine from '../NumberLine';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

// x³ e −x³ desenhadas de verdade (sem achatar a curva), numa escala vertical
// maior; a altura do plano continua a mesma: 29 × 8,34 ≈ 11 × 22.
const PLATEAU_PLANE = {yMin: -14.5, yMax: 14.5, yUnit: 8.34, yStep: 5};
const DEFAULT_PLANE = {yMin: -5.5, yMax: 5.5, yUnit: 22, yStep: 2};

const MODES = {
  cubic: {
    button: 'x³ − 3x (máx. e mín.)',
    targetX: -1,
    f: (x) => x * x * x - 3 * x,
    df: (x) => 3 * x * x - 3,
    formula: "f(x) = x^3 - 3x, \\quad f'(x) = 3(x - 1)(x + 1)",
    summary: 'Em x = −1 o sinal de f′ muda de + para − (máximo local). Em x = 1 muda de − para + (mínimo local).',
    spans: [
      {from: -3, to: -1, tone: 1, continuesLeft: true},
      {from: -1, to: 1, tone: 2},
      {from: 1, to: 3, tone: 1, continuesRight: true},
    ],
    marks: [{at: -1, label: '\\text{máx.}', tone: 3}, {at: 1, label: '\\text{mín.}', tone: 3}],
    critPts: [
      {at: [-1, 2], tone: 3, r: 5.5, label: '\\text{máx. } (-1,\\ 2)', dy: -16},
      {at: [1, -2], tone: 3, r: 5.5, label: '\\text{mín. } (1,\\ -2)', dy: 18},
    ],
  },
  plateauUp: {
    button: 'x³ (+ para +: sem extremo)',
    targetX: 0,
    f: (x) => x * x * x,
    df: (x) => 3 * x * x,
    plane: PLATEAU_PLANE,
    formula: "g(x) = x^3, \\quad g'(x) = 3x^2 \\ge 0",
    summary: 'Em x = 0 a derivada zera, mas continua positiva dos dois lados (+ para +): patamar de subida, sem máximo nem mínimo.',
    spans: [{from: -3, to: 0, tone: 1, continuesLeft: true}, {from: 0, to: 3, tone: 1, continuesRight: true}],
    marks: [{at: 0, label: '\\text{patamar}', tone: 3}],
    critPts: [{at: [0, 0], tone: 3, r: 5.5, label: '(0,\\ 0)\\text{ sem troca}', dx: -60, dy: -16}],
  },
  plateauDown: {
    button: '−x³ (− para −: sem extremo)',
    targetX: 0,
    f: (x) => -x * x * x,
    df: (x) => -3 * x * x,
    plane: PLATEAU_PLANE,
    formula: "h(x) = -x^3, \\quad h'(x) = -3x^2 \\le 0",
    summary: 'Em x = 0 a derivada zera, mas continua negativa dos dois lados (− para −): patamar de descida, sem extremo.',
    spans: [{from: -3, to: 0, tone: 2, continuesLeft: true}, {from: 0, to: 3, tone: 2, continuesRight: true}],
    marks: [{at: 0, label: '\\text{patamar}', tone: 3}],
    critPts: [{at: [0, 0], tone: 3, r: 5.5, label: '(0,\\ 0)\\text{ sem troca}', dx: 44, dy: -16}],
  },
};

export default function FirstDerivativeSignTest({initialCase = 'cubic', caption}) {
  const [modeKey, setModeKey] = useState(initialCase);
  const [a, setA] = useState(initialCase === 'parabola' ? -1 : 1);
  const [b, setB] = useState(2);
  const [manualX, setManualX] = useState(null);
  const {ref, t, play, stop} = useAnimation({duration: 3});

  const isParabola = modeKey === 'parabola';
  const xv = -b / (2 * a);
  const f = isParabola ? (x) => a * x * x + b * x + 1 : MODES[modeKey].f;
  const df = isParabola ? (x) => 2 * a * x + b : MODES[modeKey].df;
  const targetX = isParabola ? xv : MODES[modeKey].targetX;

  let x = targetX;
  if (manualX !== null) x = manualX;
  else if (t < 1.8) x = -2.3 + 4.6 * ease(t / 1.8);
  else if (t < 3) x = 2.3 + (targetX - 2.3) * ease((t - 1.8) / 1.2);

  const y = f(x);
  const slope = df(x);
  const trueSlope = slope;
  const plane = (!isParabola && MODES[modeKey].plane) || DEFAULT_PLANE;
  const signTone = Math.abs(trueSlope) < 0.04 ? 3 : trueSlope > 0 ? 1 : 2;
  const dx = Math.min(0.9, 2.2 / (Math.abs(slope) + 1));

  const spans = isParabola
    ? [{from: -3, to: xv, tone: a > 0 ? 2 : 1, continuesLeft: true}, {from: xv, to: 3, tone: a > 0 ? 1 : 2, continuesRight: true}]
    : MODES[modeKey].spans;
  const marks = isParabola ? [{at: xv, label: a > 0 ? '\\text{mín.}' : '\\text{máx.}', tone: 3}] : MODES[modeKey].marks;
  const critPts = isParabola
    ? [{at: [xv, f(xv)], tone: 3, r: 5.5, label: `x_v = ${mathNumber(xv, 2)}`, dx: 18, dy: a > 0 ? 24 : -22}]
    : MODES[modeKey].critPts;

  return (
    <div className={shared.wrapper} data-explorer="first-derivative-sign-test">
      <div ref={ref}>
        <CartesianPlane
          xMin={-3} xMax={3} yMin={plane.yMin} yMax={plane.yMax} xUnit={52} yUnit={plane.yUnit} yStep={plane.yStep} axisLabels={['x', 'y']}
          functions={[{f, domain: [-2.8, 2.8], tone: 1}, ...(isParabola ? [{f: df, domain: [-2.8, 2.8], dashed: true, tone: 2}] : [])]}
          segments={[{from: [x - dx, y - slope * dx], to: [x + dx, y + slope * dx], tone: signTone}]}
          points={[...critPts, {at: [x, y], tone: signTone, r: 5}]}
        />
        <NumberLine min={-3} max={3} unit={52} spans={spans} marks={[...marks, ...(marks.some((m) => Math.abs(m.at - x) < 0.35) ? [] : [{at: x, label: 'x', tone: signTone}])]} />
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>Ponto inspecionado: <Formula math={`x = ${mathNumber(x, 2)}, \\quad ${modeKey === 'plateauUp' ? 'g' : modeKey === 'plateauDown' ? 'h' : 'f'}'(x) = ${mathNumber(trueSlope, 2)}`} /></span>
          <input type="range" min="-2.4" max="2.4" step="0.05" value={x} onChange={(e) => { stop(); setManualX(Number(e.target.value)); }} />
        </label>

        {isParabola && (
          <div className={shared.parameterGrid}>
            <label className={shared.control}>
              <span>Coeficiente <Formula math={`a = ${mathNumber(a, 1)}`} /> ({a > 0 ? 'a positivo: mínimo' : 'a negativo: máximo'})</span>
              <input
                type="range" min="-2" max="2" step="1" value={a}
                onChange={(e) => { const val = Number(e.target.value) || 1; setA(val); setManualX(-b / (2 * val)); }}
              />
            </label>
            <label className={shared.control}>
              <span>Coeficiente <Formula math={`b = ${mathNumber(b, 1)}`} /></span>
              <input
                type="range" min="-4" max="4" step="0.5" value={b}
                onChange={(e) => { const val = Number(e.target.value); setB(val); setManualX(-val / (2 * a)); }}
              />
            </label>
          </div>
        )}
      </div>

      <div className={shared.readout}>
        <div className={shared.formula}>
          <Formula
            math={
              isParabola
                ? `f(x) = ${mathNumber(a, 1)}x^2 + (${mathNumber(b, 1)})x + 1 \\implies f'(x) = ${mathNumber(2 * a, 1)}x + (${mathNumber(b, 1)}) = 0 \\implies x_v = -\\frac{b}{2a} = ${mathNumber(xv, 2)}`
                : MODES[modeKey].formula
            }
          />
        </div>
        <p className={shared.hint}>
          {isParabola
            ? a > 0
              ? 'Como a é positivo, a reta tracejada f′(x) = 2ax + b passa de negativa para positiva em x_v: mínimo global.'
              : 'Como a é negativo, a reta tracejada f′(x) = 2ax + b passa de positiva para negativa em x_v: máximo global.'
            : MODES[modeKey].summary}
        </p>
      </div>

      <div className={shared.buttons}>
        {Object.entries(MODES).map(([k, item]) => (
          <button key={k} type="button" onClick={() => { stop(); setModeKey(k); setManualX(item.targetX); }}>{item.button}</button>
        ))}
        <button type="button" onClick={() => { stop(); setModeKey('parabola'); setManualX(-b / (2 * a)); }}>Vértice da parábola</button>
        <button type="button" onClick={() => { setManualX(null); play(); }}>Ver de novo</button>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
