import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';

// Dois gráficos sincronizados na mesma vertical: em cima, f(x) com o ponto x
// deslizando e mostrando o triângulo de inclinação m = f'(x) da reta tangente;
// embaixo, o ponto (x, m) deixando o rastro do gráfico da função derivada f'(x).

const DURATION = 3.2;
const W = 560;
const H = 424;

const GX0 = 64;
const GX1 = 522;
const TOP1 = 28;
const BOT1 = 190;
const TOP2 = 238;
const BOT2 = 396;

const CASES = [
  {
    key: 'x2',
    button: 'x² → 2x',
    fLabel: 'f(x) = x^2',
    // Desloca o rótulo para a direita: no canto esquerdo a parábola passa
    // por cima dele.
    fLabelDx: 100,
    dfLabel: "f'(x) = 2x",
    f: (x) => x * x,
    df: (x) => 2 * x,
    xMin: -2.4,
    xMax: 2.4,
    curveMin: -2.3,
    curveMax: 2.3,
    scanMin: -2,
    scanMax: 2,
    initialX: 1.5,
    step: 0.05,
    xTicks: [-2, -1, 1, 2],
    y1Min: -0.7,
    y1Max: 4.8,
    y1Ticks: [1, 2, 3, 4],
    y2Min: -4.6,
    y2Max: 4.6,
    y2Ticks: [-4, -2, 2, 4],
  },
  {
    key: 'x3',
    button: 'x³ → 3x²',
    fLabel: 'f(x) = x^3',
    dfLabel: "f'(x) = 3x^2",
    f: (x) => x * x * x,
    df: (x) => 3 * x * x,
    xMin: -1.9,
    xMax: 1.9,
    curveMin: -1.68,
    curveMax: 1.68,
    scanMin: -1.6,
    scanMax: 1.6,
    initialX: 1.2,
    step: 0.05,
    xTicks: [-1.5, -1, 1, 1.5],
    y1Min: -4.8,
    y1Max: 4.8,
    y1Ticks: [-4, -2, 2, 4],
    y2Min: -1.0,
    y2Max: 8.6,
    y2Ticks: [2, 4, 6, 8],
  },
  {
    key: 'sqrt',
    button: '√x → 1/(2√x)',
    fLabel: 'f(x) = \\sqrt{x}',
    dfLabel: "f'(x) = \\frac{1}{2\\sqrt{x}}",
    f: (x) => Math.sqrt(Math.max(0, x)),
    df: (x) => 1 / (2 * Math.sqrt(x)),
    xMin: -0.35,
    xMax: 4.4,
    curveMin: 0,
    curveMax: 4.25,
    dfCurveMin: 0.16,
    scanMin: 0.25,
    scanMax: 4,
    initialX: 3,
    step: 0.05,
    xTicks: [1, 2, 3, 4],
    y1Min: -0.35,
    y1Max: 2.3,
    y1Ticks: [1, 2],
    y2Min: -0.2,
    y2Max: 1.35,
    y2Ticks: [0.5, 1],
  },
  {
    key: 'inv',
    button: '1/x → −1/x²',
    fLabel: 'f(x) = \\frac{1}{x}',
    dfLabel: "f'(x) = -\\frac{1}{x^2}",
    f: (x) => 1 / x,
    df: (x) => -1 / (x * x),
    xMin: -0.35,
    xMax: 3.9,
    curveMin: 0.38,
    curveMax: 3.75,
    dfCurveMin: 0.48,
    scanMin: 0.5,
    scanMax: 3.5,
    initialX: 2,
    step: 0.05,
    xTicks: [1, 2, 3],
    y1Min: -0.35,
    y1Max: 2.8,
    y1Ticks: [1, 2],
    y2Min: -4.6,
    y2Max: 0.65,
    y2Ticks: [-4, -2],
  },
];

function samplePath(fn, a, b, gx, gy, steps = 80) {
  if (b <= a + 1e-6) return '';
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const x = a + ((b - a) * i) / steps;
    const y = fn(x);
    if (Number.isFinite(y)) {
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${gx(x).toFixed(2)} ${gy(y).toFixed(2)}`);
    }
  }
  return pts.join(' ');
}

export default function DerivativeFunctionTracer({
  initialCase = 'x2',
  caption,
}) {
  const startIdx = Math.max(
    0,
    CASES.findIndex((c) => c.key === initialCase),
  );
  const [caseIdx, setCaseIdx] = useState(startIdx);
  const cfg = CASES[caseIdx];
  const [xVal, setXVal] = useState(cfg.initialX);
  const {ref, t, play, playing} = useAnimation({duration: DURATION});

  const selectCase = (idx) => {
    setCaseIdx(idx);
    setXVal(CASES[idx].initialX);
    play();
  };

  const shownX = playing
    ? cfg.scanMin + ease(t / DURATION) * (xVal - cfg.scanMin)
    : xVal;

  const gx = (x) => GX0 + ((x - cfg.xMin) / (cfg.xMax - cfg.xMin)) * (GX1 - GX0);
  const gy1 = (y) =>
    BOT1 - ((y - cfg.y1Min) / (cfg.y1Max - cfg.y1Min)) * (BOT1 - TOP1);
  const gy2 = (y) =>
    BOT2 - ((y - cfg.y2Min) / (cfg.y2Max - cfg.y2Min)) * (BOT2 - TOP2);

  const fx = cfg.f(shownX);
  const mx = cfg.df(shownX);

  const axis1Y = gy1(0);
  const axis2Y = gy2(0);
  const axisX = gx(0);

  // Pequeno segmento de reta tangente e triângulo de inclinação no gráfico superior.
  const span = (cfg.xMax - cfg.xMin) * 0.13;
  const xLeft = Math.max(cfg.xMin + 0.05, shownX - span);
  const xRight = Math.min(cfg.xMax - 0.05, shownX + span);
  const clampY1 = (v) => Math.max(cfg.y1Min, Math.min(cfg.y1Max, v));

  const triDir = shownX + span * 0.75 > cfg.scanMax ? -1 : 1;
  const dxTri = triDir * (cfg.xMax - cfg.xMin) * 0.085;
  const xTri = shownX + dxTri;
  const yTri = clampY1(fx + mx * dxTri);

  const fullTopPath = samplePath(cfg.f, cfg.curveMin, cfg.curveMax, gx, gy1, 90);
  const fullBotPath = samplePath(
    cfg.df,
    cfg.dfCurveMin ?? cfg.curveMin,
    cfg.curveMax,
    gx,
    gy2,
    90,
  );
  const tracedBotPath = samplePath(cfg.df, cfg.scanMin, shownX, gx, gy2, 70);

  const px = gx(shownX);
  const pyTop = gy1(fx);
  const pyBot = gy2(mx);

  // Rótulo do ponto (x, m): do lado de dentro da faixa e acima ou abaixo do
  // ponto conforme a curva f'(x) daquele lado. Se ela fica mais alta ali (como
  // 1/(2√x) à esquerda do ponto), o rótulo vai para baixo, senão cobriria o
  // traço; e nunca em cima do eixo x (−1/x² fica logo abaixo dele).
  const labelLeft = shownX > (cfg.scanMin + cfg.scanMax) / 2;

  // Rótulo m acima do ponto, do lado em que a curva desce (a tangente com
  // m < 0 desce para a direita): do outro lado a curva sobe por dentro dele,
  // como em 1/x com x = 3. Perto da borda direita, volta para a esquerda.
  const mLabelRight =
    (Math.abs(mx) < 1e-9 ? !labelLeft : mx < 0) && px + 100 < GX1 + 30;
  const probeM = cfg.df(shownX + (labelLeft ? -1 : 1) * (cfg.xMax - cfg.xMin) * 0.12);
  let labelAbove = !(Number.isFinite(probeM) && probeM > mx);
  const hitsAxis2 = (yc) => Math.abs(yc - axis2Y) < 14;
  if (labelAbove && hitsAxis2(pyBot - 14)) labelAbove = false;
  else if (!labelAbove && hitsAxis2(pyBot + 15)) labelAbove = true;
  const labelBotY = Math.min(BOT2 - 12, Math.max(TOP2 + 14, labelAbove ? pyBot - 14 : pyBot + 15));

  const defaultCaption =
    'Em cada abscissa x, a inclinação m da reta tangente no gráfico de cima vira a altura f\'(x) = m do ponto no gráfico de baixo, traçando a função derivada.';

  return (
    <div className={shared.wrapper} data-explorer="derivative-function-tracer">
      <figure ref={ref} style={{margin: '0 0 0.75rem'}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{
            display: 'block',
            width: '100%',
            maxWidth: `${W}px`,
            height: 'auto',
            margin: '0 auto',
          }}
          role="img"
          aria-label="Dois gráficos alinhados verticalmente mostrando f de x em cima e o rastro da função derivada f linha de x embaixo."
        >
          {/* Malha vertical compartilhada entre os dois gráficos */}
          {cfg.xTicks.map((xt) => (
            <g key={`x-${xt}`}>
              <line
                x1={gx(xt)}
                y1={TOP1}
                x2={gx(xt)}
                y2={BOT1}
                stroke="var(--mv-guide)"
                strokeWidth={0.75}
                strokeDasharray="2 5"
              />
              <line
                x1={gx(xt)}
                y1={TOP2}
                x2={gx(xt)}
                y2={BOT2}
                stroke="var(--mv-guide)"
                strokeWidth={0.75}
                strokeDasharray="2 5"
              />
              <line
                x1={gx(xt)}
                y1={axis1Y - 3.5}
                x2={gx(xt)}
                y2={axis1Y + 3.5}
                stroke="var(--ifm-color-emphasis-700)"
                strokeWidth={1.2}
              />
              <line
                x1={gx(xt)}
                y1={axis2Y - 3.5}
                x2={gx(xt)}
                y2={axis2Y + 3.5}
                stroke="var(--ifm-color-emphasis-700)"
                strokeWidth={1.2}
              />
              <SvgMath
                x={gx(xt)}
                y={BOT2 + 16}
                math={mathNumber(xt, 1)}
                fontSize={11}
                halo
              />
            </g>
          ))}

          {/* Malha horizontal superior */}
          {cfg.y1Ticks.map((yt) => (
            <g key={`y1-${yt}`}>
              <line
                x1={GX0}
                y1={gy1(yt)}
                x2={GX1}
                y2={gy1(yt)}
                stroke="var(--mv-guide)"
                strokeWidth={0.75}
                strokeDasharray="2 5"
              />
              <SvgMath
                x={GX0 - 8}
                y={gy1(yt)}
                math={mathNumber(yt, 1)}
                anchor="end"
                fontSize={11}
                space={48}
                halo
              />
            </g>
          ))}

          {/* Malha horizontal inferior */}
          {cfg.y2Ticks.map((yt) => (
            <g key={`y2-${yt}`}>
              <line
                x1={GX0}
                y1={gy2(yt)}
                x2={GX1}
                y2={gy2(yt)}
                stroke="var(--mv-guide)"
                strokeWidth={0.75}
                strokeDasharray="2 5"
              />
              <SvgMath
                x={GX0 - 8}
                y={gy2(yt)}
                math={mathNumber(yt, 1)}
                anchor="end"
                fontSize={11}
                space={48}
                halo
              />
            </g>
          ))}

          {/* Linha vertical sincronizando a abscissa x nos dois gráficos, antes
              dos títulos: com x perto de −1,5 ela passava por cima de f'(x) */}
          <line
            x1={px}
            y1={pyTop}
            x2={px}
            y2={pyBot}
            stroke="var(--mv-tone-2)"
            strokeWidth={1.3}
            strokeDasharray="4 4"
            strokeOpacity={0.75}
          />

          {/* Eixos do gráfico superior */}
          <line
            x1={GX0}
            y1={axis1Y}
            x2={GX1 + 14}
            y2={axis1Y}
            stroke="var(--ifm-color-emphasis-700)"
            strokeWidth={1.4}
          />
          <line
            x1={axisX}
            y1={BOT1}
            x2={axisX}
            y2={TOP1 - 8}
            stroke="var(--ifm-color-emphasis-700)"
            strokeWidth={1.4}
          />
          <SvgMath
            x={GX0 + 8 + (cfg.fLabelDx ?? 0)}
            y={TOP1 - 8}
            math={cfg.fLabel}
            anchor="start"
            tone={1}
            fontSize={13}
            space={180}
            halo
          />
          <SvgMath
            x={GX1 + 18}
            y={axis1Y}
            math="x"
            fontSize={12}
          />

          {/* Eixos do gráfico inferior */}
          <line
            x1={GX0}
            y1={axis2Y}
            x2={GX1 + 14}
            y2={axis2Y}
            stroke="var(--ifm-color-emphasis-700)"
            strokeWidth={1.4}
          />
          <line
            x1={axisX}
            y1={BOT2}
            x2={axisX}
            y2={TOP2 - 8}
            stroke="var(--ifm-color-emphasis-700)"
            strokeWidth={1.4}
          />
          <SvgMath
            x={GX0 + 8}
            y={TOP2 - 10}
            math={cfg.dfLabel}
            anchor="start"
            tone={3}
            fontSize={13}
            space={200}
            halo
          />
          <SvgMath
            x={GX1 + 18}
            y={axis2Y}
            math="x"
            fontSize={12}
          />

          {/* Curva f(x) em cima */}
          <path
            d={fullTopPath}
            fill="none"
            stroke="var(--mv-tone-1)"
            strokeWidth={2.5}
          />

          {/* Triângulo e segmento de tangente em (x, f(x)) */}
          <line
            x1={px}
            y1={pyTop}
            x2={gx(xTri)}
            y2={pyTop}
            stroke="var(--mv-tone-2)"
            strokeWidth={1.4}
          />
          <line
            x1={gx(xTri)}
            y1={pyTop}
            x2={gx(xTri)}
            y2={gy1(yTri)}
            stroke="var(--mv-tone-2)"
            strokeWidth={1.8}
          />
          <line
            x1={gx(xLeft)}
            y1={gy1(clampY1(fx + mx * (xLeft - shownX)))}
            x2={gx(xRight)}
            y2={gy1(clampY1(fx + mx * (xRight - shownX)))}
            stroke="var(--mv-tone-2)"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
          <circle
            cx={px}
            cy={pyTop}
            r={4.8}
            fill="var(--mv-tone-2)"
            stroke="var(--mv-paper)"
            strokeWidth={1.4}
          />
          <SvgMath
            x={px + (mLabelRight ? 10 : -10)}
            y={Math.max(TOP1 + 8, pyTop - 14)}
            math={`m = ${mathNumber(mx, 2)}`}
            anchor={mLabelRight ? 'start' : 'end'}
            tone={2}
            fontSize={12}
            space={110}
            halo
          />

          {/* Guia completa e rastro traçado de f'(x) embaixo */}
          <path
            d={fullBotPath}
            fill="none"
            stroke="var(--mv-guide)"
            strokeWidth={1.6}
            strokeDasharray="3 4"
          />
          {tracedBotPath && (
            <path
              d={tracedBotPath}
              fill="none"
              stroke="var(--mv-tone-3)"
              strokeWidth={2.8}
              strokeLinecap="round"
            />
          )}
          <circle
            cx={px}
            cy={pyBot}
            r={5.2}
            fill="var(--mv-tone-3)"
            stroke="var(--mv-tone-2)"
            strokeWidth={1.8}
          />
          <SvgMath
            x={px + (labelLeft ? -10 : 10)}
            y={labelBotY}
            math={`(${mathNumber(shownX, 2)};\\ ${mathNumber(mx, 2)})`}
            anchor={labelLeft ? 'end' : 'start'}
            tone={3}
            fontSize={12}
            space={125}
            halo
          />
        </svg>
        <figcaption className={shared.caption}>
          {caption ?? defaultCaption}
        </figcaption>
      </figure>

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p>
          Em <Formula math={`x = ${mathNumber(shownX, 2)}`} />: a altura na curva
          original é <Formula math={`f(${mathNumber(shownX, 2)}) = ${mathNumber(fx, 2)}`} />{' '}
          e a inclinação da tangente é{' '}
          <Formula math={`m = f'(${mathNumber(shownX, 2)}) = ${mathNumber(mx, 2)}`} />.
          O gráfico de baixo marca o ponto{' '}
          <Formula math={`(${mathNumber(shownX, 2)};\\ ${mathNumber(mx, 2)})`} />.
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Ponto <Formula math={`x = ${mathNumber(xVal, 2)}`} />
          </span>
          <input
            type="range"
            min={cfg.scanMin}
            max={cfg.scanMax}
            step={cfg.step}
            value={xVal}
            disabled={playing}
            onChange={(e) => setXVal(Number(e.target.value))}
            aria-label="Valor de x"
          />
        </label>
      </div>

      <div className={shared.buttons}>
        {CASES.map((c, idx) => (
          <button
            key={c.key}
            type="button"
            onClick={() => selectCase(idx)}
            disabled={playing}
            aria-pressed={idx === caseIdx}
          >
            {c.button}
          </button>
        ))}
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
