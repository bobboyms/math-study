import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import GeoFigure from '../GeoFigure';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

const L_FENCE = 100;
const X_FENCE_OPT = 25;
const X_DIST_OPT = Math.sqrt(2.5);

const clean = (v) => (Math.abs(v) < 1e-9 ? 0 : v);
const tnum = (v, d = 2) => clean(v).toFixed(d).replace('.', '{,}');
const pnum = (v, d = 2) => clean(v).toFixed(d).replace('.', ',');

const fenceY = (x) => L_FENCE - 2 * x;
const fenceArea = (x) => x * (L_FENCE - 2 * x);
const bigD = (x) => x * x + (x * x - 3) * (x * x - 3);
const smallD = (x) => Math.sqrt(bigD(x));

export default function OptimizationModelExplorer({
  mode = 'fence',
  initialX,
  caption,
}) {
  const isFence = mode === 'fence';
  const targetOpt = isFence ? X_FENCE_OPT : X_DIST_OPT;
  const startX = initialX ?? (isFence ? 15 : 0.4);

  const [xState, setXState] = useState(startX);
  const [fromX, setFromX] = useState(startX);

  const duration = 1.6;
  const {t, play, playing} = useAnimation({duration, autoplay: false});
  const k = stage(t, 0, duration);
  const x = playing ? fromX + (targetOpt - fromX) * k : xState;

  const animateToOpt = (goal = targetOpt) => {
    const origin = Math.abs(xState - goal) < 0.08 ? (isFence ? 10 : 0) : xState;
    setFromX(origin);
    setXState(goal);
    play();
  };

  const yFence = fenceY(x);
  const area = fenceArea(x);
  const dSq = bigD(x);
  const dist = smallD(x);
  const dSqDeriv = 2 * x * (2 * x * x - 5);

  const defaultCaption = isFence
    ? 'À esquerda, o cercado na margem do rio com 100 m de tela: escolher x fixa automaticamente y = 100 - 2x. À direita, a parábola A(x) = 100x - 2x² no domínio físico ]0, 50[, com máximo em x = 25 m e y = 50 m.'
    : 'À esquerda, o segmento que liga (0, 3) ao ponto Q = (x, x²) da parábola. À direita, o quadrado da distância D(x) (curva cheia) e a distância d(x) (tracejada): as duas atingem máximo local em x = 0 e mínimo nos mesmos pontos x ≈ ±1,58.';

  return (
    <div className={shared.wrapper} data-explorer={`optimization-model-${mode}`}>
      {isFence ? (
        <div className={shared.plots}>
          <GeoFigure
            unit={2.2}
            padding={18}
            bounds={[-8, -14, 108, 58]}
            polygons={[
              {
                points: [
                  [50 - yFence / 2, 0],
                  [50 + yFence / 2, 0],
                  [50 + yFence / 2, x],
                  [50 - yFence / 2, x],
                ],
                tone: 2,
              },
            ]}
            segments={[
              {from: [-6, 0], to: [106, 0], tone: 1},
              {from: [50 - yFence / 2, 0], to: [50 - yFence / 2, x], tone: 2},
              {from: [50 - yFence / 2, x], to: [50 + yFence / 2, x], tone: 2},
              {from: [50 + yFence / 2, x], to: [50 + yFence / 2, 0], tone: 2},
            ]}
            labels={[
              {at: [50, -7.5], math: '\\text{rio (sem cerca)}', tone: 1, fontSize: 12},
              {at: [50 - yFence / 2 - 5.5, x / 2], math: 'x', tone: 2, fontSize: 13},
              {at: [50 + yFence / 2 + 5.5, x / 2], math: 'x', tone: 2, fontSize: 13},
              {at: [50, x + 5.5], math: `y = ${tnum(yFence, 0)}\\text{ m}`, tone: 2, fontSize: 12},
            ]}
          />
          <CartesianPlane
            xMin={-4}
            xMax={54}
            yMin={-200}
            yMax={1450}
            xUnit={4.6}
            yUnit={0.13}
            xStep={10}
            yStep={400}
            functions={[
              {f: fenceArea, domain: [-4, 0], tone: 0, dashed: true},
              {f: fenceArea, domain: [50, 54], tone: 0, dashed: true},
              {f: fenceArea, domain: [0, 50], tone: 1},
            ]}
            segments={[{from: [x, 0], to: [x, area], tone: 2, dashed: true}]}
            points={[
              {at: [0, 0], tone: 1, open: true, r: 4},
              {at: [50, 0], tone: 1, open: true, r: 4},
              {at: [25, 1250], tone: 1, open: true, r: 5, label: '(25;\\ 1250)', dx: 8, dy: -14},
              {at: [x, area], tone: 2, r: 5},
            ]}
            padding={52}
            axisLabels={['x\\text{ (m)}', 'A\\text{ (m}^2\\text{)}']}
          />
        </div>
      ) : (
        <div className={shared.plots}>
          <CartesianPlane
            xMin={-2.5}
            xMax={2.5}
            yMin={-0.5}
            yMax={5.5}
            xUnit={36}
            yUnit={36}
            xStep={1}
            yStep={1}
            functions={[{f: (u) => u * u, domain: [-2.3, 2.3], tone: 1}]}
            segments={[{from: [0, 3], to: [x, x * x], tone: 3}]}
            points={[
              {at: [0, 3], tone: 2, r: 5, label: '(0,\\ 3)', dx: 28, dy: -12},
              {
                at: [x, x * x],
                tone: 3,
                r: 5,
                label: 'Q',
                dx: x >= 0 ? 10 : -16,
                dy: 8,
              },
            ]}
            labels={[{at: [1.85, 4.7], math: 'y = x^2', tone: 1, fontSize: 12}]}
            axisLabels={['x', 'y']}
          />
          <CartesianPlane
            xMin={-2.4}
            xMax={2.4}
            yMin={0}
            yMax={10.5}
            xUnit={52}
            yUnit={20}
            xStep={1}
            yStep={2}
            functions={[
              {f: bigD, domain: [-2.2, 2.2], tone: 2},
              {f: smallD, domain: [-2.3, 2.3], tone: 3, dashed: true},
            ]}
            lines={[
              {x: -X_DIST_OPT, dashed: true, tone: 0},
              {x: X_DIST_OPT, dashed: true, tone: 0},
            ]}
            segments={[{from: [x, 0], to: [x, dSq], muted: true, dashed: true}]}
            points={[
              {at: [0, 9], tone: 2, open: true, r: 4},
              {at: [X_DIST_OPT, 2.75], tone: 2, open: true, r: 5},
              {at: [X_DIST_OPT, Math.sqrt(2.75)], tone: 3, open: true, r: 5},
              {at: [x, dSq], tone: 2, r: 5},
              {at: [x, dist], tone: 3, r: 5},
            ]}
            labels={[
              {at: [0.65, 8.6], math: 'D(x) = d^2', tone: 2, fontSize: 12},
              {at: [0.65, 3.6], math: 'd(x) = \\sqrt{D}', tone: 3, fontSize: 12},
            ]}
            axisLabels={['x', '\\text{valor}']}
          />
        </div>
      )}

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        {isFence ? (
          <>
            <p className={shared.formula}>
              <Formula
                math={`x = ${tnum(x, 1)}\\text{ m}, \\quad y = 100 - 2x = ${tnum(yFence, 1)}\\text{ m}, \\quad A(x) = 100x - 2x^2 = ${tnum(area, 1)}\\text{ m}^2`}
              />
            </p>
            <p className={shared.formula}>
              <Formula
                math={`\\text{Domínio físico: } ]0,\\ 50[ \\quad \\text{e derivada } A'(x) = 100 - 4x = ${tnum(100 - 4 * x, 1)}\\text{ m}`}
              />
            </p>
          </>
        ) : (
          <>
            <p className={shared.formula}>
              <Formula
                math={`Q = (${tnum(x)};\\ ${tnum(x * x)}), \\quad d(x) = \\sqrt{D(x)} = ${tnum(dist)}, \\quad D(x) = x^2 + (x^2 - 3)^2 = ${tnum(dSq)}`}
              />
            </p>
            <p className={shared.formula}>
              <Formula
                math={`D'(x) = 2x(2x^2 - 5) = ${tnum(dSqDeriv)} \\quad \\text{zera em } x = 0\\text{ (máximo local) e em } x = \\pm\\sqrt{\\frac{5}{2}} \\approx \\pm 1{,}58\\text{ (mínimos)}`}
              />
            </p>
          </>
        )}
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            {isFence ? (
              <>
                Lado perpendicular ao rio: <strong>x = {pnum(x, 1)} m</strong> (dentro de ]0, 50[)
              </>
            ) : (
              <>
                Abscissa na parábola: <strong>x = {pnum(x)}</strong>
              </>
            )}
          </span>
          <input
            type="range"
            min={isFence ? 2 : -2.1}
            max={isFence ? 48 : 2.1}
            step={isFence ? 0.5 : 0.02}
            value={x}
            disabled={playing}
            onChange={(e) => setXState(Number(e.target.value))}
            aria-label={isFence ? 'Lado x perpendicular ao rio em metros' : 'Coordenada x do ponto Q na parábola'}
          />
        </label>
      </div>

      <div className={shared.buttons}>
        {isFence ? (
          <>
            <button type="button" disabled={playing} onClick={() => animateToOpt(25)}>
              Animar até o ótimo (x = 25 m)
            </button>
            <button type="button" disabled={playing} onClick={() => setXState(10)}>
              Faixa rasa (x = 10 m)
            </button>
            <button type="button" disabled={playing} onClick={() => setXState(33.5)}>
              Quase quadrado (x = 33,5 m)
            </button>
            <button type="button" disabled={playing} onClick={() => setXState(45)}>
              Corredor fundo (x = 45 m)
            </button>
          </>
        ) : (
          <>
            <button type="button" disabled={playing} onClick={() => animateToOpt(X_DIST_OPT)}>
              Animar até o ponto mais próximo (+1,58)
            </button>
            <button type="button" disabled={playing} onClick={() => setXState(0)}>
              Vértice x = 0 (máximo local)
            </button>
            <button type="button" disabled={playing} onClick={() => setXState(-X_DIST_OPT)}>
              Ponto simétrico (-1,58)
            </button>
          </>
        )}
      </div>

      <p className={shared.caption}>{caption ?? defaultCaption}</p>
    </div>
  );
}
