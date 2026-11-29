import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

const DURATION = 3.6;
const TWO_PI = 2 * Math.PI;
const DEG_FACTOR = Math.PI / 180;

const SAMPLE_XS = Array.from({length: 9}, (_, i) => (i * Math.PI) / 4);

const MODES = {
  sin: {
    button: 'Derivar sen x',
    f: (x) => Math.sin(x),
    dfRad: (x) => Math.cos(x),
    fnTex: '\\sen x',
    radRuleTex: '(\\sen x)\' = \\cos x',
    degRuleTex: '(\\sen(x^\\circ))\' = \\frac{\\pi}{180}\\cos(x^\\circ)',
    curveLabel: '\\cos x',
  },
  cos: {
    button: 'Derivar cos x',
    f: (x) => Math.cos(x),
    dfRad: (x) => -Math.sin(x),
    fnTex: '\\cos x',
    radRuleTex: '(\\cos x)\' = -\\sen x',
    degRuleTex: '(\\cos(x^\\circ))\' = -\\frac{\\pi}{180}\\sen(x^\\circ)',
    curveLabel: '-\\sen x',
  },
};

export default function SineCosineSlopeTracer({initialFn = 'sin'}) {
  const [fnKey, setFnKey] = useState(initialFn);
  const [inDegrees, setInDegrees] = useState(false);
  const [manualX, setManualX] = useState(null);
  const {ref, t, play} = useAnimation({duration: DURATION});

  const cfg = MODES[fnKey] || MODES.sin;
  const x = manualX !== null ? manualX : TWO_PI * ease(t / DURATION);
  const deg = (x * 180) / Math.PI;

  const y = cfg.f(x);
  const slopeRad = cfg.dfRad(x);
  const slopeActual = inDegrees ? DEG_FACTOR * slopeRad : slopeRad;
  const segHalf = 0.55;

  const xTicks = inDegrees
    ? [
        {at: Math.PI / 2, label: '90^\\circ'},
        {at: Math.PI, label: '180^\\circ'},
        {at: (3 * Math.PI) / 2, label: '270^\\circ'},
        {at: TWO_PI, label: '360^\\circ'},
      ]
    : [
        {at: Math.PI / 2, label: '\\frac{\\pi}{2}'},
        {at: Math.PI, label: '\\pi'},
        {at: (3 * Math.PI) / 2, label: '\\frac{3\\pi}{2}'},
        {at: TWO_PI, label: '2\\pi'},
      ];

  const tracedDots = SAMPLE_XS.filter((sx) => sx <= x + 0.02).map((sx) => ({
    at: [sx, inDegrees ? DEG_FACTOR * cfg.dfRad(sx) : cfg.dfRad(sx)],
    tone: 3,
    r: 3.8,
  }));

  return (
    <div className={shared.wrapper} data-explorer="sine-cosine-slope-tracer">
      <div ref={ref}>
        <CartesianPlane
          xMin={-0.55}
          xMax={6.8}
          yMin={-1.5}
          yMax={1.5}
          xUnit={54}
          yUnit={42}
          xStep={Math.PI / 2}
          yStep={0.5}
          xTicks={xTicks}
          yTicks={[
            {at: -1, label: '-1'},
            {at: 1, label: '1'},
          ]}
          axisLabels={[inDegrees ? 'x^\\circ' : 'x', 'y']}
          functions={[{f: cfg.f, domain: [0, TWO_PI], tone: 1}]}
          segments={[
            {
              // Cortada em x = 0 e na borda direita: em x = 0 ela riscava o "1" do eixo y.
              from: [Math.max(0, x - segHalf), y - slopeRad * (x - Math.max(0, x - segHalf))],
              to: [Math.min(6.8, x + segHalf), y + slopeRad * (Math.min(6.8, x + segHalf) - x)],
              tone: 2,
            },
          ]}
          points={[{at: [x, y], tone: 2, r: 5.5}]}
          labels={[
            {
              at: [fnKey === 'sin' ? 1.57 : 3.14, fnKey === 'sin' ? 1.3 : -1.28],
              math: cfg.fnTex,
              tone: 1,
              fontSize: 13,
            },
            {
              // Fixo no alto, no meio: preso ao ponto, o rótulo caía sobre a
              // curva (cos perto de 0,5 e de 2π) e sobre os números do eixo x
              // (perto de π e 3π/2). Ali, para qualquer x, nem a curva nem a
              // tangente passam; a cor laranja o liga à reta.
              at: [Math.PI, 1.3],
              math: `m = ${mathNumber(slopeActual, inDegrees ? 4 : 2)}`,
              tone: 2,
              fontSize: 13,
            },
          ]}
          caption="Em cima: a função escolhida em azul e a reta tangente no ponto selecionado em laranja."
        />

        <CartesianPlane
          xMin={-0.55}
          xMax={6.8}
          yMin={-1.5}
          yMax={1.5}
          xUnit={54}
          yUnit={42}
          xStep={Math.PI / 2}
          yStep={0.5}
          xTicks={xTicks}
          yTicks={[
            {at: -1, label: '-1'},
            {at: 1, label: '1'},
          ]}
          axisLabels={[inDegrees ? 'x^\\circ' : 'x', "y'"]}
          functions={[
            {f: cfg.dfRad, domain: [0, TWO_PI], tone: inDegrees ? 1 : 3, dashed: true},
            ...(x > 0.03
              ? [
                  {
                    f: (u) => (inDegrees ? DEG_FACTOR * cfg.dfRad(u) : cfg.dfRad(u)),
                    domain: [0, x],
                    tone: 3,
                  },
                ]
              : []),
          ]}
          points={[...tracedDots, {at: [x, slopeActual], tone: 2, r: 5.5}]}
          labels={[
            {
              at: [5.65, inDegrees ? 0.32 : fnKey === 'sin' ? 1.22 : 1.18],
              math: inDegrees
                ? `0{,}01745\\,${cfg.curveLabel}`
                : cfg.curveLabel,
              tone: 3,
              fontSize: 13,
            },
          ]}
          caption={
            inDegrees
              ? 'Embaixo (em graus): cada grau é 57,3 vezes menor na entrada, então a derivada encolhe pelo fator pi/180 (cerca de 0,01745), quase colada ao eixo.'
              : 'Embaixo (em radianos): o rastro dos pontos (x, inclinação) desenha cos x para o seno e -sen x para o cosseno.'
          }
        />
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Posição:{' '}
            {inDegrees ? (
              <Formula math={`x = ${mathNumber(deg, 0)}^\\circ`} />
            ) : (
              <Formula math={`x = ${mathNumber(x, 2)}\\text{ rad}`} />
            )}
          </span>
          <input
            type="range"
            min="0"
            max={TWO_PI.toFixed(4)}
            step="0.02"
            value={Number(x.toFixed(2))}
            onChange={(e) => setManualX(Number(e.target.value))}
          />
        </label>
      </div>

      <div className={shared.readout}>
        <div className={shared.formula}>
          <Formula math={inDegrees ? cfg.degRuleTex : cfg.radRuleTex} />
        </div>
        <p>
          <strong>Altura:</strong> <Formula math={`y = ${mathNumber(y, 3)}`} />
          {' | '}
          <strong>Inclinação medida:</strong>{' '}
          <Formula math={`y' = ${mathNumber(slopeActual, inDegrees ? 4 : 3)}`} />
        </p>
      </div>

      <div className={shared.buttons}>
        {Object.entries(MODES).map(([key, item]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setFnKey(key);
              setManualX(null);
              play();
            }}
            style={
              fnKey === key
                ? {borderColor: 'var(--mv-tone-1)', fontWeight: 600}
                : undefined
            }
          >
            {item.button}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setInDegrees((prev) => !prev)}
          style={
            inDegrees
              ? {borderColor: 'var(--mv-tone-2)', fontWeight: 600}
              : undefined
          }
        >
          {inDegrees ? 'Em graus (ativo)' : 'Em graus'}
        </button>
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
