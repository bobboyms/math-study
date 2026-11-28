import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage, fmt} from '../mathviz/useAnimation';

// Modo 'increasing': f(x) = 0,2 x^3 + 0,4 x + 0,5 em [0, 3], onde f'(x) = 0,6 x^2 + 0,4 > 0.
// Modo 'shift': g(x) = 0,25 x^3 - 0,75 x e f(x) = g(x) + C, mesma derivada em cada x.
const fInc = (x) => 0.2 * x * x * x + 0.4 * x + 0.5;
const dfInc = (x) => 0.6 * x * x + 0.4;

const gBase = (x) => 0.25 * x * x * x - 0.75 * x;
const dgBase = (x) => 0.75 * x * x - 0.75;

export default function ConstantDifferenceCorollaries({caption}) {
  const [mode, setMode] = useState('increasing');
  const [x1, setX1] = useState(0.4);
  const [x2, setX2] = useState(2.6);
  const [offsetC, setOffsetC] = useState(2.0);
  const [probeX, setProbeX] = useState(1.2);
  const [manualProbe, setManualProbe] = useState(false);

  const {ref, t, play} = useAnimation({duration: 3});
  const animProgress = stage(t, 0, 3);

  const switchMode = (next) => {
    setMode(next);
    setManualProbe(false);
    play();
  };

  if (mode === 'increasing') {
    const y1 = fInc(x1);
    const y2 = fInc(x2);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const c = Math.sqrt((x2 * x2 + x1 * x2 + x1 * x1) / 3);
    const yc = fInc(c);
    const slope = dfInc(c);

    return (
      <div className={shared.wrapper} data-explorer="constant-difference-corollaries">
        <div ref={ref}>
          <CartesianPlane
            xMin={-0.3}
            xMax={3.3}
            yMin={-0.5}
            yMax={8.2}
            xUnit={105}
            yUnit={30}
            xStep={0.5}
            xLabelEvery={2}
            yStep={2}
            axisLabels={['x', 'y']}
            functions={[{f: fInc, domain: [0, 3.1], tone: 1}]}
            lines={[
              {
                m: slope,
                n: yc - slope * c,
                tone: 3,
                dashed: true,
              },
            ]}
            segments={[
              {from: [x1, y1], to: [x2, y2], tone: 2, dashed: true},
              {from: [x1, y1], to: [x2, y1], tone: 2, label: `\\Delta x = ${mathNumber(dx, 2)}`, dy: 16},
              {from: [x2, y1], to: [x2, y2], tone: 2, label: `\\Delta y = ${mathNumber(dy, 2)}`, dx: 42, dy: 0},
            ]}
            points={[
              {at: [x1, y1], tone: 2, label: 'x_1', dx: -18, dy: -14},
              {at: [x2, y2], tone: 2, label: 'x_2', dx: -16, dy: -16},
              {at: [c, yc], tone: 3, label: `c \\approx ${mathNumber(c, 2)}`, dx: -38, dy: -16},
            ]}
          />
        </div>

        <div className={shared.controls}>
          <label className={shared.control}>
            <span>Ponto esquerdo x₁: {fmt(x1, 1)}</span>
            <input
              type="range"
              min="0"
              max="1.3"
              step="0.1"
              value={x1}
              onChange={(e) => setX1(Number(e.target.value))}
            />
          </label>
          <label className={shared.control}>
            <span>Ponto direito x₂: {fmt(x2, 1)}</span>
            <input
              type="range"
              min="1.6"
              max="3.0"
              step="0.1"
              value={x2}
              onChange={(e) => setX2(Number(e.target.value))}
            />
          </label>
        </div>

        <div className={shared.readout}>
          <p className={shared.hint}>
            Como f&apos;(x) é positiva em todo o intervalo, o produto f&apos;(c) vezes (x₂ menos x₁) é sempre positivo: a saída sobe.
          </p>
          <div className={shared.formula}>
            <Formula
              math={`f(${mathNumber(x2, 1)}) - f(${mathNumber(x1, 1)}) = f'(${mathNumber(c, 2)}) \\times (${mathNumber(x2, 1)} - ${mathNumber(x1, 1)}) = ${mathNumber(slope, 2)} \\times ${mathNumber(dx, 1)} = ${mathNumber(dy, 2)} > 0`}
            />
          </div>
        </div>

        <div className={shared.buttons}>
          <button
            type="button"
            aria-pressed={true}
            style={{borderColor: 'var(--mv-tone-1)', fontWeight: 600}}
            onClick={() => switchMode('increasing')}
          >
            1. Derivada positiva garante subida
          </button>
          <button
            type="button"
            aria-pressed={false}
            onClick={() => switchMode('shift')}
          >
            2. Mesma derivada: diferença constante C
          </button>
        </div>

        {caption && <p className={shared.caption}>{caption}</p>}
      </div>
    );
  }

  const activeX = manualProbe ? probeX : -1.8 + 3.0 * animProgress;
  const yg = gBase(activeX);
  const yf = yg + offsetC;
  const m = dgBase(activeX);
  const span = 0.45;

  return (
    <div className={shared.wrapper} data-explorer="constant-difference-corollaries">
      <div ref={ref}>
        <CartesianPlane
          xMin={-2.5}
          xMax={2.5}
          yMin={-4.5}
          yMax={5.5}
          xUnit={80}
          yUnit={28}
          xStep={1}
          yStep={2}
          axisLabels={['x', 'y']}
          functions={[
            {f: gBase, domain: [-2.3, 2.3], tone: 1},
            {f: (x) => gBase(x) + offsetC, domain: [-2.3, 2.3], tone: 2},
          ]}
          segments={[
            {
              from: [activeX - span, yg - m * span],
              to: [activeX + span, yg + m * span],
              tone: 1,
              dashed: true,
            },
            {
              from: [activeX - span, yf - m * span],
              to: [activeX + span, yf + m * span],
              tone: 2,
              dashed: true,
            },
            {
              from: [activeX, yg],
              to: [activeX, yf],
              tone: 3,
              arrow: Math.abs(offsetC) > 0.25,
              label: `C = ${mathNumber(offsetC, 1)}`,
              dx: 38,
              dy: 0,
            },
          ]}
          points={[
            {at: [activeX, yg], tone: 1},
            {at: [activeX, yf], tone: 2},
          ]}
        />
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>Deslocamento vertical C: {fmt(offsetC, 1)}</span>
          <input
            type="range"
            min="-2.5"
            max="2.5"
            step="0.5"
            value={offsetC}
            onChange={(e) => setOffsetC(Number(e.target.value))}
          />
        </label>
        <label className={shared.control}>
          <span>Posição x inspecionada: {fmt(activeX, 2)}</span>
          <input
            type="range"
            min="-2.0"
            max="2.0"
            step="0.1"
            value={Number(activeX.toFixed(1))}
            onChange={(e) => {
              setManualProbe(true);
              setProbeX(Number(e.target.value));
            }}
          />
        </label>
      </div>

      <div className={shared.readout}>
        <p className={shared.hint}>
          Em todo x, as duas curvas têm a mesma inclinação e a distância vertical f(x) menos g(x) permanece igual a C.
        </p>
        <div className={shared.formula}>
          <Formula
            math={`f'(${mathNumber(activeX, 2)}) = g'(${mathNumber(activeX, 2)}) = ${mathNumber(m, 2)}, \\qquad f(x) - g(x) = ${mathNumber(offsetC, 1)}`}
          />
        </div>
      </div>

      <div className={shared.buttons}>
        <button
          type="button"
          aria-pressed={false}
          onClick={() => switchMode('increasing')}
        >
          1. Derivada positiva garante subida
        </button>
        <button
          type="button"
          aria-pressed={true}
          style={{borderColor: 'var(--mv-tone-1)', fontWeight: 600}}
          onClick={() => switchMode('shift')}
        >
          2. Mesma derivada: diferença constante C
        </button>
        <button
          type="button"
          onClick={() => {
            setManualProbe(false);
            play();
          }}
        >
          Ver de novo
        </button>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
