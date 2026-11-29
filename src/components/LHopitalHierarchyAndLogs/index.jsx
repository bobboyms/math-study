import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Explorador de aplicacao repetida (x^2 / e^x) e de potencia indeterminada 0^0 (x^x)
// da licao 9.22 (Regra de L'Hopital).
// Modos:
// - 'repeated': mostra as tres etapas x^2/e^x -> 2x/e^x -> 2/e^x para x -> +infinito,
//   destacando o grau do numerador caindo ate constante enquanto e^x permanece e^x.
// - 'power': traca y = x^x = e^(x ln x) e ln y = x ln x para x -> 0+, destacando o
//   minimo em x = e^(-1) ~ 0,368 e a subida de volta ate o buraco aberto em (0, 1).

const texNum = (v, d = 4) => Number(v.toFixed(d)).toString().replace('.', '{,}');
const ptNum = (v, d = 4) => Number(v.toFixed(d)).toString().replace('-', '−').replace('.', ',');

const STAGES = [
  {
    step: 0,
    button: 'Original: x² / eˣ',
    q: (x) => (x * x) / Math.exp(x),
    numVal: (x) => x * x,
    tex: '\\lim_{x \\to +\\infty} \\frac{x^2}{e^x} \\quad \\left(\\text{forma } \\frac{+\\infty}{+\\infty}\\right)',
    status: 'Grau 2 no numerador: os dois crescem sem parar, então a forma ainda é indeterminada.',
    tone: 1,
    curveLabel: 'x^2/e^x',
    labelAt: [2.0, 0.54],
    dy: -16,
  },
  {
    step: 1,
    button: '1ª aplicação: 2x / eˣ',
    q: (x) => (2 * x) / Math.exp(x),
    numVal: (x) => 2 * x,
    tex: '\\lim_{x \\to +\\infty} \\frac{2x}{e^x} \\quad \\left(\\text{ainda } \\frac{+\\infty}{+\\infty}\\right)',
    status: 'Primeira derivada separada: x² virou 2x (grau caiu para 1), enquanto eˣ continuou eˣ. Ainda é indeterminada.',
    tone: 2,
    curveLabel: '2x/e^x',
    labelAt: [1.05, 0.74],
    dy: -15,
  },
  {
    step: 2,
    button: '2ª aplicação: 2 / eˣ',
    q: (x) => 2 / Math.exp(x),
    numVal: () => 2,
    tex: '\\lim_{x \\to +\\infty} \\frac{2}{e^x} = 0 \\quad \\left(\\text{constante sobre } +\\infty\\right)',
    status: 'Segunda derivada separada: 2x virou a constante fixa 2 e eˣ continuou crescendo sem parar. O limite está decidido: 0.',
    tone: 3,
    curveLabel: '2/e^x',
    labelAt: [0.45, 1.28],
    dy: -14,
  },
];

const INV_E = Math.exp(-1);
const MIN_XX = Math.exp(-INV_E);

export default function LHopitalHierarchyAndLogs({
  mode = 'repeated',
  caption,
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [xLarge, setXLarge] = useState(3);
  const [xPos, setXPos] = useState(0.37);
  const [animStart, setAnimStart] = useState(0.8);

  const duration = 2.0;
  const {t, play, playing} = useAnimation({duration, autoplay: false});
  const k = stage(t, 0, duration);

  if (mode === 'power') {
    const xCur = playing ? animStart * Math.pow(0.004 / animStart, k) : xPos;
    const lnY = xCur * Math.log(xCur);
    const yVal = Math.exp(lnY);

    const sweepToZero = () => {
      const start = xPos > 0.15 ? xPos : 0.85;
      setAnimStart(start);
      setXPos(0.004);
      play();
    };

    return (
      <div className={shared.wrapper} data-explorer="lhopital-power">
        <CartesianPlane
          xMin={-0.15}
          xMax={1.55}
          yMin={-0.55}
          yMax={1.85}
          xUnit={195}
          yUnit={105}
          xStep={0.25}
          yStep={0.5}
          xLabelEvery={2}
          yLabelEvery={1}
          functions={[
            {f: (x) => Math.pow(x, x), tone: 1, domain: [0.0015, 1.55]},
            {f: (x) => x * Math.log(x), tone: 2, dashed: true, domain: [0.0015, 1.55]},
          ]}
          segments={[
            {from: [xCur, lnY], to: [xCur, yVal], muted: true, dashed: true},
            {from: [INV_E, 0], to: [INV_E, MIN_XX], tone: 3, dashed: true},
          ]}
          points={[
            {at: [0, 1], tone: 1, open: true, r: 5},
            {at: [0, 0], tone: 2, open: true, r: 5},
            {at: [INV_E, MIN_XX], tone: 3, r: 4},
            {at: [xCur, yVal], tone: 1, r: 5},
            {at: [xCur, lnY], tone: 2, r: 4},
          ]}
          labels={[
            {at: [1.22, Math.pow(1.22, 1.22)], math: 'y = x^x', tone: 1, dx: -28, dy: -14},
            // Acima da ponta direita da curva laranja e abaixo da azul: embaixo do
            // eixo, à direita, o rótulo apagava o eixo x.
            {at: [1.28, 0.82], math: '\\ln y = x \\ln x', tone: 2},
            {at: [INV_E, MIN_XX], math: '\\text{mín } (e^{-1};\\ 0{,}692)', tone: 3, dx: 72, dy: 16},
          ]}
          axisLabels={['x', 'y']}
          caption={
            caption ??
            'Gráfico de y = xˣ (azul) e de seu logaritmo ln y = x ln x (laranja tracejado). A curva desce até x = e⁻¹ ≈ 0,368, mas depois dá meia-volta e sobe até o buraco aberto em (0, 1).'
          }
        />

        <div className={shared.readout} aria-live="polite" aria-atomic="true">
          <p className={shared.formula}>
            <Formula
              math={`\\ln y = \\frac{\\ln x}{1/x} = ${texNum(lnY, 4)} \\;\\implies\\; y = e^{\\ln y} = e^{${texNum(lnY, 4)}} = ${texNum(yVal, 4)}`}
            />
          </p>
          <p>
            Em <strong>x = {ptNum(xCur, 4)}</strong>:{' '}
            {Math.abs(xCur - INV_E) <= 0.01
              ? 'praticamente no mínimo x = e⁻¹ ≈ 0,368, onde xˣ vale cerca de 0,692. Daqui para a esquerda, xˣ volta a subir rumo a 1.'
              : xCur > INV_E
              ? 'à direita do mínimo, diminuir x faz xˣ cair, o que engana quem para de testar cedo.'
              : 'à esquerda de e⁻¹ ≈ 0,368, o fator x vence ln x, leva x ln x para 0 e empurra xˣ de volta para e⁰ = 1.'}
          </p>
        </div>

        <div className={shared.controls}>
          <label className={shared.control}>
            <span>
              Valor de x (positivo, rumo a 0⁺): <strong>x = {ptNum(xCur, 4)}</strong>
            </span>
            <input
              type="range"
              min={0.004}
              max={1.4}
              step={0.004}
              value={xPos}
              disabled={playing}
              onChange={(e) => setXPos(Number(e.target.value))}
              aria-label="Valor positivo de x aproximando-se de zero pela direita"
            />
          </label>
        </div>

        <div className={shared.buttons}>
          <button type="button" disabled={playing} onClick={() => setXPos(0.8)}>
            x = 0,8
          </button>
          <button type="button" disabled={playing} onClick={() => setXPos(Number(INV_E.toFixed(3)))}>
            Mínimo (x ≈ 0,368)
          </button>
          <button type="button" disabled={playing} onClick={() => setXPos(0.05)}>
            x = 0,05
          </button>
          <button type="button" disabled={playing} onClick={() => setXPos(0.004)}>
            x = 0,004
          </button>
          <button type="button" disabled={playing} onClick={sweepToZero}>
            Animar x rumo a 0⁺
          </button>
        </div>
      </div>
    );
  }

  const cur = STAGES[stepIdx];
  const xEval = playing ? 1 + 6.5 * k : xLarge;
  const expVal = Math.exp(xEval);
  const numCur = cur.numVal(xEval);
  const qCur = cur.q(xEval);

  const sweepInfinity = () => {
    setXLarge(7.5);
    play();
  };

  return (
    <div className={shared.wrapper} data-explorer="lhopital-repeated">
      <CartesianPlane
        xMin={0}
        xMax={8}
        yMin={-0.15}
        yMax={2.05}
        xUnit={44}
        yUnit={110}
        xStep={1}
        yStep={0.5}
        xLabelEvery={1}
        yLabelEvery={1}
        functions={STAGES.map((s, idx) => ({
          f: s.q,
          tone: s.tone,
          dashed: idx !== stepIdx,
          muted: idx !== stepIdx,
          domain: [0, 8],
        }))}
        segments={[{from: [xEval, 0], to: [xEval, qCur], tone: cur.tone, dashed: true}]}
        points={[{at: [xEval, qCur], tone: cur.tone, r: 5}]}
        labels={[
          {
            at: cur.labelAt,
            math: cur.curveLabel,
            tone: cur.tone,
            dx: 24,
            dy: cur.dy,
          },
        ]}
        axisLabels={['x', 'y']}
        caption={
          caption ??
          'As três etapas da regra repetida em x²/eˣ: cada derivação separada reduz o grau do numerador (x² vira 2x, depois 2) enquanto eˣ permanece eˣ, levando todas as curvas para a assíntota y = 0.'
        }
      />

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula math={cur.tex} />
        </p>
        <p>{cur.status}</p>
        <p>
          Em <strong>x = {ptNum(xEval, 1)}</strong>: numerador = <strong>{ptNum(numCur, 2)}</strong>, denominador{' '}
          <Formula math={`e^{${texNum(xEval, 1)}} \\approx ${texNum(expVal, 1)}`} /> e quociente ={' '}
          <strong>{ptNum(qCur, 5)}</strong>.
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Avançar x rumo a +infinito: <strong>x = {ptNum(xEval, 1)}</strong>
          </span>
          <input
            type="range"
            min={0.5}
            max={7.5}
            step={0.5}
            value={xLarge}
            disabled={playing}
            onChange={(e) => setXLarge(Number(e.target.value))}
            aria-label="Valor de x crescendo para mais infinito"
          />
        </label>
      </div>

      <div className={shared.buttons}>
        {STAGES.map((s) => (
          <button
            key={s.step}
            type="button"
            disabled={playing}
            aria-pressed={stepIdx === s.step}
            onClick={() => setStepIdx(s.step)}
          >
            {s.button}
          </button>
        ))}
        <button type="button" disabled={playing} onClick={sweepInfinity}>
          Animar x crescendo
        </button>
      </div>
    </div>
  );
}
