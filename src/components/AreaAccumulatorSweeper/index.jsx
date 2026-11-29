import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Varredor da função área A(x) = \int_0^x f(t)\,dt para a lição 9.25 (TFC).
//
// Modos:
// - 'sweep': Primeira Parte do TFC em dois planos sincronizados verticalmente.
//   Em cima, f(t) com a área acumulada A(x) até a cortina x. Embaixo, A(x)
//   sendo traçada ao vivo com o segmento tangente de inclinação A'(x) = f(x).
// - 'strip': Lupa na faixa entre x = 2 e x + h em f(t) = t^2, mostrando a área
//   exata da faixa presa entre os retângulos m*h e M*h quando h encolhe a zero.

const tnum = (v, d = 3) => Number(v.toFixed(d)).toString().replace('.', '{,}');
const pnum = (v, d = 2) => v.toFixed(d).replace('.', ',');

const PRESETS = {
  t2: {
    id: 't2',
    button: 'f(t) = t²',
    f: (t) => t * t,
    A: (x) => (x * x * x) / 3,
    fTex: 't^2',
    ATex: '\\frac{x^3}{3}',
    xMaxVal: 3,
    xDefault: 2,
    top: {xMin: -0.3, xMax: 3.3, yMin: -1.2, yMax: 9.8, xUnit: 92, yUnit: 15, yStep: 3, labelAt: [1.05, 8.3]},
    bot: {xMin: -0.3, xMax: 3.3, yMin: -1.2, yMax: 9.8, xUnit: 92, yUnit: 15, yStep: 3, labelAt: [1.05, 7.8]},
  },
  sen: {
    id: 'sen',
    button: 'f(t) = sen t + 1',
    f: (t) => Math.sin(t) + 1,
    A: (x) => -Math.cos(x) + x + 1,
    fTex: '\\sen t + 1',
    ATex: '1 + x - \\cos x',
    xMaxVal: 3.1,
    xDefault: 1.8,
    top: {xMin: -0.3, xMax: 3.4, yMin: -0.4, yMax: 2.6, xUnit: 90, yUnit: 48, yStep: 1, labelAt: [2.65, 2.35]},
    bot: {xMin: -0.3, xMax: 3.4, yMin: -0.4, yMax: 5.4, xUnit: 90, yUnit: 26, yStep: 1, labelAt: [0.95, 4.35]},
  },
};

function sampleArea(fn, a, b, n = 36) {
  if (b - a < 0.01) return [];
  const pts = [[a, 0]];
  for (let i = 0; i <= n; i += 1) {
    const t = a + ((b - a) * i) / n;
    pts.push([t, fn(t)]);
  }
  pts.push([b, 0]);
  return pts;
}

export default function AreaAccumulatorSweeper({
  mode = 'sweep',
  initialPreset = 't2',
  caption,
}) {
  const isStrip = mode === 'strip';
  const [presetKey, setPresetKey] = useState(initialPreset);
  const preset = PRESETS[presetKey] ?? PRESETS.t2;
  const [xVal, setXVal] = useState(preset.xDefault);
  const [hVal, setHVal] = useState(0.3);

  const duration = isStrip ? 2.4 : 2.8;
  const {ref, t, play, playing, stop} = useAnimation({
    duration,
    autoplay: !isStrip,
  });
  const k = stage(t, 0, duration);

  if (isStrip) {
    const x0 = 2;
    const h = playing ? 0.6 - 0.58 * k : hVal;
    const fx = x0 * x0;
    const fxh = (x0 + h) * (x0 + h);
    const exactDiff = ((x0 + h) ** 3 - x0 ** 3) / 3;
    const rectApprox = fx * h;
    const quot = exactDiff / h;

    const polygons = [
      {points: sampleArea((u) => u * u, 1.2, x0, 20), tone: 2},
      {points: sampleArea((u) => u * u, x0, x0 + h, 16), tone: 3},
    ];
    const segments = [
      {from: [x0, fx], to: [x0 + h, fx], tone: 1, dashed: true},
      {from: [x0, fxh], to: [x0 + h, fxh], tone: 3, dashed: true},
      {from: [x0, 0], to: [x0, fxh], muted: true, dashed: true},
      {from: [x0 + h, 0], to: [x0 + h, fxh], muted: true, dashed: true},
    ];
    const labels = [
      {at: [1.58, 1.35], math: 'A(2)', tone: 2},
      {at: [1.62, 6.4], math: 'f(t) = t^2', tone: 1},
      {at: [x0 - 0.14, fx], math: 'm = 4', tone: 1, fontSize: 13, dy: -12},
    ];
    if (h >= 0.16) {
      labels.push({at: [x0 + h + 0.18, fxh], math: `M = ${tnum(fxh, 2)}`, tone: 3, fontSize: 13});
    }

    return (
      <div ref={ref} className={shared.wrapper} data-explorer="area-sweeper-strip">
        <CartesianPlane
          xMin={1.2}
          xMax={2.85}
          yMin={-0.8}
          yMax={7.6}
          xUnit={220}
          yUnit={25}
          xStep={0.5}
          yStep={2}
          polygons={polygons}
          functions={[{f: (u) => u * u, domain: [1.2, 2.72], tone: 1}]}
          segments={segments}
          points={[
            {at: [x0, fx], tone: 1},
            {at: [x0 + h, fxh], tone: 3},
          ]}
          labels={labels}
          axisLabels={['t', 'y']}
          caption={
            caption ??
            'Lupa na faixa entre x = 2 e 2 + h. A faixa verde fica presa entre o retângulo menor de altura m = f(2) = 4 e o maior de altura M = f(2 + h). Encolha h e veja o quociente convergir para 4.'
          }
        />

        <div className={shared.readout} aria-live="polite" aria-atomic="true">
          <p className={shared.formula}>
            <Formula
              math={`A(2 + ${tnum(h, 2)}) - A(2) = ${tnum(exactDiff, 5)} \\quad \\text{e} \\quad f(2) \\times h = 4 \\times ${tnum(h, 2)} = ${tnum(rectApprox, 3)}`}
            />
          </p>
          <p className={shared.formula}>
            <Formula
              math={`4 \\le \\frac{A(2 + h) - A(2)}{h} = ${tnum(quot, 4)} \\le ${tnum(fxh, 3)}`}
            />
          </p>
        </div>

        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Largura da faixa: <strong>h = {pnum(h, 2)}</strong>
            </span>
            <input
              type="range"
              min={0.02}
              max={0.6}
              step={0.02}
              value={h}
              onChange={(e) => {
                stop();
                setHVal(Number(e.target.value));
              }}
              aria-label="Largura h da faixa"
            />
          </label>
        </div>

        <div className={shared.buttons}>
          <button
            type="button"
            disabled={playing}
            onClick={() => {
              setHVal(0.02);
              play();
            }}
          >
            Encolher faixa até perto de zero
          </button>
          <button
            type="button"
            disabled={playing}
            onClick={() => {
              stop();
              setHVal(0.3);
            }}
          >
            Voltar para h = 0,30
          </button>
        </div>
      </div>
    );
  }

  const targetX = xVal > 0.2 ? xVal : preset.xDefault;
  const x = playing ? targetX * k : xVal;
  const fx = preset.f(x);
  const Ax = preset.A(x);
  const areaPts = sampleArea(preset.f, 0, x);
  const dxTan = 0.42;

  const choosePreset = (key) => {
    stop();
    const next = PRESETS[key];
    setPresetKey(key);
    setXVal(next.xDefault);
  };

  return (
    <div ref={ref} className={shared.wrapper} data-explorer="area-sweeper-sweep">
      <CartesianPlane
        xMin={preset.top.xMin}
        xMax={preset.top.xMax}
        yMin={preset.top.yMin}
        yMax={preset.top.yMax}
        xUnit={preset.top.xUnit}
        yUnit={preset.top.yUnit}
        xStep={1}
        yStep={preset.top.yStep}
        polygons={areaPts.length ? [{points: areaPts, tone: 2}] : []}
        functions={[{f: preset.f, domain: [0, preset.xMaxVal + 0.1], tone: 1}]}
        lines={[{x, muted: true, dashed: true}]}
        segments={[{from: [x, 0], to: [x, fx], tone: 3}]}
        points={[{at: [x, fx], tone: 3}]}
        labels={[
          {at: preset.top.labelAt, math: `f(t) = ${preset.fTex}`, tone: 1},
          // Em t², a área perto da origem é rasa demais: o rótulo só aparece
          // quando cabe junto da cortina, abaixo da curva.
          ...(presetKey === 't2'
            ? x >= 1.95
              ? [{at: [x - 0.33, 0.85], math: 'A(x)', tone: 2}]
              : []
            : x >= 0.85
              ? [{at: [x * 0.62, Math.max(0.45, fx * 0.28)], math: 'A(x)', tone: 2}]
              : []),
        ]}
        axisLabels={['t', 'f(t)']}
      />

      <CartesianPlane
        xMin={preset.bot.xMin}
        xMax={preset.bot.xMax}
        yMin={preset.bot.yMin}
        yMax={preset.bot.yMax}
        xUnit={preset.bot.xUnit}
        yUnit={preset.bot.yUnit}
        xStep={1}
        yStep={preset.bot.yStep}
        functions={[
          {f: preset.A, domain: [0, preset.xMaxVal + 0.05], muted: true, dashed: true},
          ...(x > 0.03 ? [{f: preset.A, domain: [0, x], tone: 2}] : []),
        ]}
        lines={[{x, muted: true, dashed: true}]}
        segments={[
          {
            from: [x - dxTan, Ax - fx * dxTan],
            to: [x + dxTan, Ax + fx * dxTan],
            tone: 3,
          },
        ]}
        points={[{at: [x, Ax], tone: 2}]}
        labels={[{at: preset.bot.labelAt, math: "A'(x) = f(x)", tone: 3}]}
        axisLabels={['x', 'A(x)']}
        caption={
          caption ??
          'Dois gráficos sincronizados pela cortina x. Em cima, a área sombreada A(x) acumulada sob f(t). Embaixo, a curva A(x) traçada até x com seu segmento tangente (verde): a inclinação embaixo é sempre igual à altura f(x) em cima.'
        }
      />

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula
            math={`x = ${tnum(x, 2)}:\\quad A(x) = \\int_0^{${tnum(x, 2)}} (${preset.fTex})\\,dt = ${tnum(Ax, 3)} \\quad \\text{e} \\quad A'(x) = f(${tnum(x, 2)}) = ${tnum(fx, 3)}`}
          />
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Extremo móvel: <strong>x = {pnum(x, 2)}</strong>
          </span>
          <input
            type="range"
            min={0}
            max={preset.xMaxVal}
            step={0.05}
            value={x}
            onChange={(e) => {
              stop();
              setXVal(Number(e.target.value));
            }}
            aria-label="Extremo superior x da função área"
          />
        </label>
      </div>

      <div className={shared.buttons}>
        {Object.values(PRESETS).map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={presetKey === p.id}
            onClick={() => choosePreset(p.id)}
          >
            {p.button}
          </button>
        ))}
        <button
          type="button"
          disabled={playing}
          onClick={() => {
            if (xVal <= 0.2) setXVal(preset.xDefault);
            play();
          }}
        >
          Varrer de novo
        </button>
      </div>
    </div>
  );
}
