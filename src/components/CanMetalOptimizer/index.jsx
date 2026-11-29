import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import GeoFigure from '../GeoFigure';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

const R_OPT = Math.cbrt(500 / Math.PI);
const H_OPT = 1000 / (Math.PI * R_OPT * R_OPT);
const S_OPT = 2 * Math.PI * R_OPT * R_OPT + 2000 / R_OPT;

const clean = (v) => (Math.abs(v) < 1e-9 ? 0 : v);
const tnum = (v, d = 2) => clean(v).toFixed(d).replace('.', '{,}');
const pnum = (v, d = 2) => clean(v).toFixed(d).replace('.', ',');

const heightOf = (r) => 1000 / (Math.PI * r * r);
const lidsOf = (r) => 2 * Math.PI * r * r;
const wallOf = (r) => 2000 / r;
const surfOf = (r) => lidsOf(r) + wallOf(r);
const derivOf = (r) => 4 * Math.PI * r - 2000 / (r * r);

function cylinderGeometry(r, h) {
  const ry = Math.max(0.7, r * 0.24);
  const steps = 28;
  const topPts = [];
  for (let i = 0; i < steps; i += 1) {
    const a = (2 * Math.PI * i) / steps;
    topPts.push([r * Math.cos(a), h + ry * Math.sin(a)]);
  }
  const bodyPts = [];
  for (let i = 0; i <= steps / 2; i += 1) {
    const a = Math.PI + (Math.PI * i) / (steps / 2);
    bodyPts.push([r * Math.cos(a), ry * Math.sin(a)]);
  }
  bodyPts.push([r, h], [-r, h]);
  return {
    polygons: [
      {points: bodyPts, tone: 3},
      {points: topPts, tone: 2},
    ],
    segments: [
      {from: [0, h], to: [r, h], tone: 2},
      {from: [r + 1.5, 0], to: [r + 1.5, h], tone: 3},
    ],
    labels: [
      {at: [r * 0.4, h + ry + 3], math: 'r', tone: 2, fontSize: 13, halo: false},
      {at: [r + 3.2, h * 0.5], math: 'h', tone: 3, fontSize: 13},
      {at: [0, -3.5], math: '1000\\text{ cm}^3', tone: 0, fontSize: 12},
    ],
  };
}

export default function CanMetalOptimizer({
  mode = 'search',
  initialR,
  caption,
}) {
  const startR = initialR ?? (mode === 'solved' ? R_OPT : 3.5);
  const [rState, setRState] = useState(startR);
  const [fromR, setFromR] = useState(startR);
  const [tries, setTries] = useState([
    {r: 3, h: heightOf(3), s: surfOf(3)},
    {r: 8, h: heightOf(8), s: surfOf(8)},
  ]);

  const duration = 1.8;
  const {t, play, playing} = useAnimation({duration, autoplay: false});
  const k = stage(t, 0, duration);
  const r = playing ? fromR + (R_OPT - fromR) * k : rState;
  const h = heightOf(r);
  const s = surfOf(r);
  const lids = lidsOf(r);
  const wall = wallOf(r);
  const ds = derivOf(r);

  const cyl = cylinderGeometry(r, h);
  if (mode === 'solved') {
    cyl.polygons.unshift({
      points: [[-R_OPT, 0], [R_OPT, 0], [R_OPT, H_OPT], [-R_OPT, H_OPT]],
      tone: 0,
    });
  }

  const recordTry = () => {
    const rRound = Number(r.toFixed(1));
    if (tries.some((item) => Math.abs(item.r - rRound) < 0.05)) return;
    const next = [...tries, {r: rRound, h: heightOf(rRound), s: surfOf(rRound)}];
    next.sort((a, b) => a.r - b.r);
    setTries(next);
  };

  const animateToOptimum = () => {
    setFromR(Math.abs(rState - R_OPT) < 0.15 ? 3.0 : rState);
    setRState(R_OPT);
    play();
  };

  const bestTry = tries.reduce((best, item) => (item.s < best.s ? item : best), tries[0]);

  const functions = [{f: surfOf, domain: [2.0, 10.6], tone: 1}];
  const labels = [{at: [3.2, 960], math: 'S(r)', tone: 1, fontSize: 13}];
  const lines = [];
  // Posição do rótulo do ponto móvel conforme o trecho da curva, para que ele
  // não cubra a curva, as tentativas em r = 3 e r = 8 nem o rótulo S(r).
  let labelDx = 0;
  let labelDy = -30;
  if (r > 7.6) {
    labelDx = -44;
    labelDy = -14;
  } else if (r < 2.9) {
    labelDx = 52;
    labelDy = 2;
  } else if (r < 4.9) {
    labelDx = 44;
    labelDy = -28;
  }
  const points = [
    {
      at: [r, s],
      tone: 1,
      label: mode === 'search' ? `(${tnum(r, 1)};\\ ${tnum(s, 0)})` : undefined,
      dx: labelDx,
      dy: labelDy,
    },
  ];

  if (mode === 'search') {
    tries.forEach((tr) => {
      points.push({at: [tr.r, tr.s], tone: 2, open: true, r: 4});
    });
  } else {
    functions.push(
      {f: lidsOf, domain: [0, 10.6], tone: 2, dashed: true},
      {f: wallOf, domain: [2.0, 10.6], tone: 3, dashed: true},
    );
    lines.push({x: R_OPT, dashed: true, tone: 0});
    points.push({
      at: [R_OPT, S_OPT],
      tone: 2,
      r: 5,
      // Rótulo curto: o par (5,42; 553,58) não cabia entre as curvas sem cobrir
      // a lateral 2000/r e a vertical do ótimo; os números estão no painel.
      label: '\\text{mín.}',
      dx: 20,
      dy: 21,
    });
    labels.push(
      {at: [10.5, 540], math: '2\\pi r^2', tone: 2, fontSize: 12},
      {at: [9.3, 145], math: '\\tfrac{2000}{r}', tone: 3, fontSize: 12},
    );
  }

  const defaultCaption =
    mode === 'search'
      ? 'À esquerda, a lata de 1000 cm³ em escala real: aumentar o raio r achata a altura h. À direita, a folha total S(r). Guarde tentativas na tabela para cercar o menor gasto de metal.'
      : 'A superfície S(r) soma as duas tampas (2πr², que cresce com r) e a lateral (2000/r, que cai com r). O mínimo exato ocorre onde as duas taxas se compensam: r ≈ 5,42 cm e h = 2r ≈ 10,84 cm.';

  return (
    <div className={shared.wrapper} data-explorer={`can-metal-${mode}`}>
      <div className={shared.plots}>
        <GeoFigure
          unit={3.5}
          padding={16}
          bounds={[-11.5, -5.5, 15, 54.5]}
          polygons={cyl.polygons}
          segments={cyl.segments}
          labels={cyl.labels}
        />
        <CartesianPlane
          xMin={0}
          xMax={11}
          yMin={0}
          yMax={1100}
          xUnit={27}
          yUnit={0.21}
          xStep={2}
          yStep={200}
          functions={functions}
          lines={lines}
          segments={[{from: [r, 0], to: [r, s], tone: 1, dashed: true}]}
          points={points}
          labels={labels}
          padding={52}
          axisLabels={['r\\text{ (cm)}', 'S\\text{ (cm}^2\\text{)}']}
        />
      </div>

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula
            math={`r = ${tnum(r)}\\text{ cm}, \\quad h = \\frac{1000}{\\pi r^2} = ${tnum(h)}\\text{ cm}, \\quad S(r) = ${tnum(lids, 1)} + ${tnum(wall, 1)} = ${tnum(s)}\\text{ cm}^2`}
          />
        </p>

        {mode === 'solved' && (
          <p className={shared.formula}>
            <Formula
              math={`S'(r) = 4\\pi r - \\frac{2000}{r^2} = ${tnum(ds, 1)}\\text{ cm}^2/\\text{cm} \\quad \\text{e mínimo exato em } r = \\sqrt[3]{\\frac{500}{\\pi}} \\approx 5{,}42\\text{ cm}\\; (S \\approx 553{,}58\\text{ cm}^2)`}
            />
          </p>
        )}

        {mode === 'search' && (
          <>
            <p>
              Menor superfície registrada na tabela: <strong>{pnum(bestTry.s, 1)} cm²</strong> (em r = {pnum(bestTry.r, 1)} cm, h = {pnum(bestTry.h, 1)} cm).
            </p>
            <table>
              <thead>
                <tr>
                  <th>raio r (cm)</th>
                  <th>altura h (cm)</th>
                  <th>metal S (cm²)</th>
                </tr>
              </thead>
              <tbody>
                {tries.map((item) => (
                  <tr key={item.r}>
                    <td>{pnum(item.r, 1)}</td>
                    <td>{pnum(item.h, 1)}</td>
                    <td>
                      <strong>{pnum(item.s, 1)}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Raio da lata: <strong>r = {pnum(r)} cm</strong> (altura automática h = {pnum(h)} cm)
          </span>
          <input
            type="range"
            min={2.5}
            max={10}
            step={mode === 'search' ? 0.1 : 0.05}
            value={r}
            disabled={playing}
            onChange={(e) => setRState(Number(e.target.value))}
            aria-label="Raio r da lata em centímetros"
          />
        </label>
      </div>

      <div className={shared.buttons}>
        {mode === 'search' ? (
          <>
            <button type="button" onClick={recordTry}>
              Guardar tentativa na tabela
            </button>
            {[3, 5, 6, 8].map((val) => (
              <button key={val} type="button" onClick={() => setRState(val)}>
                r = {val} cm
              </button>
            ))}
            {tries.length > 2 && (
              <button
                type="button"
                onClick={() =>
                  setTries([
                    {r: 3, h: heightOf(3), s: surfOf(3)},
                    {r: 8, h: heightOf(8), s: surfOf(8)},
                  ])
                }
              >
                Reiniciar tabela
              </button>
            )}
          </>
        ) : (
          <>
            <button type="button" disabled={playing} onClick={animateToOptimum}>
              Animar até o mínimo exato
            </button>
            <button type="button" disabled={playing} onClick={() => setRState(3)}>
              Tubo fino (r = 3 cm)
            </button>
            <button type="button" disabled={playing} onClick={() => setRState(R_OPT)}>
              Ótimo (r ≈ 5,42 cm)
            </button>
            <button type="button" disabled={playing} onClick={() => setRState(9)}>
              Lata larga (r = 9 cm)
            </button>
          </>
        )}
      </div>

      <p className={shared.caption}>{caption ?? defaultCaption}</p>
    </div>
  );
}
