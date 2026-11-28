import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

const PRESETS = [
  {label: 'a = 0 (x = 1)', a: 0},
  {label: 'a = ln 2 (x = 2)', a: Math.LN2},
  {label: 'a = 1 (x = e)', a: 1},
];

const lerpPt = (u, v, p) => [u + (v - u) * p, v + (u - v) * p];

export default function LogMirrorSlope({initialA = 1}) {
  const [aVal, setAVal] = useState(initialA);
  const {ref, t, play, stop} = useAnimation({duration: 3});

  const ea = Math.exp(aVal);
  const invSlope = 1 / ea;
  const pRef = stage(t, 0.7, 2.7);

  // Triângulo na exponencial: sobe e^a na vertical e avança 1 na horizontal.
  // Ao refletir em y = x, o cateto vertical vira avanço horizontal e^a, e o
  // cateto horizontal vira subida vertical 1, dando inclinação 1 / e^a = 1 / x.
  const triA = lerpPt(aVal, ea, pRef);
  const triCorner = lerpPt(aVal, 2 * ea, pRef);
  const triEnd = lerpPt(aVal + 1, 2 * ea, pRef);
  const mirrorReady = pRef > 0.96;

  return (
    <div className={shared.wrapper} data-explorer="log-mirror-slope">
      <div ref={ref}>
        <CartesianPlane
          xMin={-1.5}
          xMax={6.2}
          yMin={-1.5}
          yMax={6.2}
          xUnit={46}
          yUnit={46}
          xStep={1}
          yStep={1}
          axisLabels={['x', 'y']}
          functions={[
            {f: (x) => Math.exp(x), domain: [-1.5, 1.85], tone: 1},
            {f: (x) => Math.log(x), domain: [0.22, 6.2], tone: 2},
          ]}
          lines={[
            {m: 1, n: 0, muted: true, dashed: true},
            {m: ea, n: ea * (1 - aVal), tone: 1, dashed: true},
            ...(mirrorReady
              ? [{m: invSlope, n: aVal - 1, tone: 2, dashed: true}]
              : []),
          ]}
          polygons={[
            {points: [[aVal, ea], [aVal + 1, ea], [aVal + 1, 2 * ea]], tone: 1},
            ...(pRef > 0.02
              ? [{points: [triA, triCorner, triEnd], tone: 2}]
              : []),
          ]}
          segments={[
            {
              from: [aVal, ea],
              to: [aVal + 1, ea],
              tone: 1,
              label: '1',
              dy: 15,
            },
            {
              from: [aVal + 1, ea],
              to: [aVal + 1, 2 * ea],
              tone: 1,
              label: mathNumber(ea, 2),
              dx: 24,
              dy: 0,
            },
            ...(pRef > 0.02
              ? [
                  {from: [aVal, ea], to: triA, muted: true, dashed: true},
                  {
                    from: triA,
                    to: triCorner,
                    tone: 2,
                    label: mirrorReady ? mathNumber(ea, 2) : undefined,
                    dy: 16,
                  },
                  {
                    from: triCorner,
                    to: triEnd,
                    tone: 2,
                    label: mirrorReady ? '1' : undefined,
                    dx: 16,
                    dy: 0,
                  },
                ]
              : []),
          ]}
          points={[
            {
              at: [aVal, ea],
              tone: 1,
              r: 5,
              label: `(${mathNumber(aVal, 2)},\\ ${mathNumber(ea, 2)})`,
              dx: -54,
              dy: 14,
            },
            ...(pRef > 0.02
              ? [
                  {
                    at: triA,
                    tone: 2,
                    r: 5,
                    label: mirrorReady
                      ? `(${mathNumber(ea, 2)},\\ ${mathNumber(aVal, 2)})`
                      : undefined,
                    dx: 6,
                    dy: 22,
                  },
                ]
              : []),
          ]}
          labels={[
            {at: [-0.9, 0.4], math: 'y = e^x', tone: 1, dy: -16},
            {at: [4.8, 1.57], math: 'y = \\ln x', tone: 2, dy: -18},
            {at: [4.9, 4.9], math: 'y = x', dx: -22, dy: -12},
          ]}
        />
      </div>

      <div className={shared.controls}>
        <div className={shared.buttons}>
          {PRESETS.map((preset) => {
            const selected = Math.abs(aVal - preset.a) < 0.02;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  stop();
                  setAVal(preset.a);
                }}
                style={
                  selected
                    ? {borderColor: 'var(--mv-tone-2)', fontWeight: 600}
                    : undefined
                }
              >
                {preset.label}
              </button>
            );
          })}
          <button type="button" onClick={() => play()}>
            Ver de novo
          </button>
        </div>

        <label className={shared.control}>
          <span>
            Ponto na exponencial <Formula math={`a = ${mathNumber(aVal, 2)}`} /> (no logaritmo:{' '}
            <Formula math={`x = e^a \\approx ${mathNumber(ea, 2)}`} />)
          </span>
          <input
            type="range"
            min="-0.6"
            max="1"
            step="0.02"
            value={aVal}
            onChange={(e) => {
              stop();
              setAVal(Number(e.target.value));
            }}
          />
        </label>
      </div>

      <div className={shared.readout}>
        <div className={shared.formula}>
          <Formula
            math={`(e^x)'\\text{ em }a = ${mathNumber(aVal, 2)}:\\ \\frac{${mathNumber(ea, 2)}}{1} = ${mathNumber(ea, 2)} \\qquad (\\ln x)'\\text{ em }x = ${mathNumber(ea, 2)}:\\ \\frac{1}{${mathNumber(ea, 2)}} \\approx ${mathNumber(invSlope, 3)}`}
          />
        </div>
      </div>

      <p className={shared.caption}>
        Na reta espelho y = x, coordenadas horizontais e verticais trocam de lugar: o triângulo que avança 1 e sobe e^a vira o triângulo que avança e^a e sobe 1, entregando inclinação 1/x para ln x.
      </p>
    </div>
  );
}
