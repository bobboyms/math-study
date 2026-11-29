import React, {useState} from 'react';
import shared from '../mathviz/explorer.module.css';
import Formula, {mathNumber} from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import useAnimation, {stage, fmt} from '../mathviz/useAnimation';

const RECIPROCAL_CASES = {
  parabola: {
    id: 'parabola',
    label: 'g(x) = x² + 1',
    gLatex: 'g(x) = x^2 + 1',
    recLatex: '\\frac{1}{g(x)} = \\frac{1}{x^2 + 1}',
    xMin: -2.0,
    xMax: 2.0,
    initialX: 1.0,
    gYMin: 0,
    gYMax: 6.6,
    rYMin: 0,
    rYMax: 1.25,
    g: (x) => x * x + 1,
    gp: (x) => 2 * x,
  },
  line: {
    id: 'line',
    label: 'g(x) = x (x > 0)',
    gLatex: 'g(x) = x',
    recLatex: '\\frac{1}{g(x)} = \\frac{1}{x}',
    xMin: 0.5,
    xMax: 3.0,
    initialX: 1.2,
    gYMin: 0,
    gYMax: 4.2,
    rYMin: 0,
    rYMax: 2.8,
    g: (x) => x,
    gp: () => 1,
  },
};

const QUOTIENT_CASES = {
  homographic: {
    id: 'homographic',
    label: 'x / (x + 1)',
    qLatex: 'q(x) = \\frac{x}{x + 1}',
    xMin: -0.4,
    xMax: 3.6,
    initialX: 1.0,
    yMin: -0.8,
    yMax: 1.2,
    f: (x) => x,
    fp: () => 1,
    g: (x) => x + 1,
    gp: () => 1,
  },
  rational: {
    id: 'rational',
    label: 'x / (x² + 1)',
    qLatex: 'q(x) = \\frac{x}{x^2 + 1}',
    xMin: -2.5,
    xMax: 2.5,
    initialX: 0.4,
    yMin: -1.0,
    yMax: 0.75,
    f: (x) => x,
    fp: () => 1,
    g: (x) => x * x + 1,
    gp: (x) => 2 * x,
  },
};

function buildCurvePath(fn, xMin, xMax, sx, sy, yMin, yMax, steps = 120) {
  const parts = [];
  let penDown = false;
  for (let i = 0; i <= steps; i += 1) {
    const x = xMin + ((xMax - xMin) * i) / steps;
    const y = fn(x);
    if (!Number.isFinite(y) || y < yMin - 0.5 || y > yMax + 0.5) {
      penDown = false;
      continue;
    }
    const px = sx(x).toFixed(2);
    const py = sy(y).toFixed(2);
    parts.push(`${penDown ? 'L' : 'M'} ${px} ${py}`);
    penDown = true;
  }
  return parts.join(' ');
}

function clippedTangentSegment(x0, y0, slope, halfSpan, xMin, xMax, yMin, yMax) {
  let xA = Math.max(xMin, x0 - halfSpan);
  let xB = Math.min(xMax, x0 + halfSpan);
  const clampXForY = (targetY) =>
    Math.abs(slope) < 1e-9 ? x0 : x0 + (targetY - y0) / slope;

  const checkPoint = (xVal) => {
    const yVal = y0 + slope * (xVal - x0);
    if (yVal < yMin) return clampXForY(yMin);
    if (yVal > yMax) return clampXForY(yMax);
    return xVal;
  };

  xA = Math.max(xMin, Math.min(xMax, checkPoint(xA)));
  xB = Math.max(xMin, Math.min(xMax, checkPoint(xB)));
  return {
    x1: xA,
    y1: y0 + slope * (xA - x0),
    x2: xB,
    y2: y0 + slope * (xB - x0),
  };
}

export default function QuotientAndReciprocalExplorer({
  initialTab = 'reciprocal',
  caption,
}) {
  const [tab, setTab] = useState(
    initialTab === 'quotient' ? 'quotient' : 'reciprocal',
  );
  const [recCaseKey, setRecCaseKey] = useState('parabola');
  const [xRec, setXRec] = useState(RECIPROCAL_CASES.parabola.initialX);

  const [quotCaseKey, setQuotCaseKey] = useState('homographic');
  const [xQuot, setXQuot] = useState(QUOTIENT_CASES.homographic.initialX);
  const [showWrong, setShowWrong] = useState(true);

  const {ref, t, play} = useAnimation({duration: 2.8});
  const curveProg = stage(t, 0.0, 1.3);
  const tangProg = stage(t, 0.9, 2.6);

  const recCase = RECIPROCAL_CASES[recCaseKey];
  const quotCase = QUOTIENT_CASES[quotCaseKey];

  const handleRecCase = (key) => {
    setRecCaseKey(key);
    setXRec(RECIPROCAL_CASES[key].initialX);
  };

  const handleQuotCase = (key) => {
    setQuotCaseKey(key);
    setXQuot(QUOTIENT_CASES[key].initialX);
  };

  // --- Dados da Aba 1 (Inverso) ---
  const gx = recCase.g(xRec);
  const gpx = recCase.gp(xRec);
  const recVal = 1 / gx;
  const recSlope = -gpx / (gx * gx);

  const plotL = 64;
  const plotR = 524;
  const topT = 22;
  const topB = 152;
  const botT = 190;
  const botB = 320;

  const sxRec = (x) =>
    plotL + ((x - recCase.xMin) / (recCase.xMax - recCase.xMin)) * (plotR - plotL);
  const syG = (y) =>
    topB - ((y - recCase.gYMin) / (recCase.gYMax - recCase.gYMin)) * (topB - topT);
  const syR = (y) =>
    botB - ((y - recCase.rYMin) / (recCase.rYMax - recCase.rYMin)) * (botB - botT);

  const spanRec = (recCase.xMax - recCase.xMin) * 0.18 * tangProg;
  const segG = clippedTangentSegment(
    xRec,
    gx,
    gpx,
    spanRec,
    recCase.xMin,
    recCase.xMax,
    recCase.gYMin,
    recCase.gYMax,
  );
  const segR = clippedTangentSegment(
    xRec,
    recVal,
    recSlope,
    spanRec,
    recCase.xMin,
    recCase.xMax,
    recCase.rYMin,
    recCase.rYMax,
  );

  // --- Dados da Aba 2 (Quociente) ---
  const fxQ = quotCase.f(xQuot);
  const fpxQ = quotCase.fp(xQuot);
  const gxQ = quotCase.g(xQuot);
  const gpxQ = quotCase.gp(xQuot);
  const qVal = fxQ / gxQ;
  const numRightOrder = fpxQ * gxQ - fxQ * gpxQ;
  const numWrongOrder = fxQ * gpxQ - fpxQ * gxQ;
  const denomSq = gxQ * gxQ;
  const trueSlope = numRightOrder / denomSq;
  const wrongSlope = numWrongOrder / denomSq;

  const qTop = 24;
  const qBot = 312;
  const sxQuot = (x) =>
    plotL +
    ((x - quotCase.xMin) / (quotCase.xMax - quotCase.xMin)) * (plotR - plotL);
  const syQuot = (y) =>
    qBot -
    ((y - quotCase.yMin) / (quotCase.yMax - quotCase.yMin)) * (qBot - qTop);

  const spanQuot = (quotCase.xMax - quotCase.xMin) * 0.22 * tangProg;
  const segTrue = clippedTangentSegment(
    xQuot,
    qVal,
    trueSlope,
    spanQuot,
    quotCase.xMin,
    quotCase.xMax,
    quotCase.yMin,
    quotCase.yMax,
  );
  const segWrong = clippedTangentSegment(
    xQuot,
    qVal,
    wrongSlope,
    spanQuot,
    quotCase.xMin,
    quotCase.xMax,
    quotCase.yMin,
    quotCase.yMax,
  );

  return (
    <div
      className={shared.wrapper}
      data-explorer="quotient-and-reciprocal-explorer"
    >
      {/* Seleção de aba */}
      <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.6rem'}}>
        <button
          type="button"
          onClick={() => setTab('reciprocal')}
          style={{
            borderColor: tab === 'reciprocal' ? 'var(--mv-tone-1)' : undefined,
            fontWeight: tab === 'reciprocal' ? 600 : 400,
          }}
        >
          Aba 1: Derivada do inverso (1 / g)
        </button>
        <button
          type="button"
          onClick={() => setTab('quotient')}
          style={{
            borderColor: tab === 'quotient' ? 'var(--mv-tone-1)' : undefined,
            fontWeight: tab === 'quotient' ? 600 : 400,
          }}
        >
          Aba 2: Quociente (f / g) e erro da ordem
        </button>
      </div>

      {/* Seleção de função dentro da aba */}
      <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.75rem'}}>
        {tab === 'reciprocal'
          ? Object.values(RECIPROCAL_CASES).map((item) => {
              const active = item.id === recCaseKey;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleRecCase(item.id)}
                  style={{
                    borderColor: active ? 'var(--mv-tone-3)' : undefined,
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  {item.label}
                </button>
              );
            })
          : Object.values(QUOTIENT_CASES).map((item) => {
              const active = item.id === quotCaseKey;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleQuotCase(item.id)}
                  style={{
                    borderColor: active ? 'var(--mv-tone-3)' : undefined,
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  {item.label}
                </button>
              );
            })}
      </div>

      <figure ref={ref}>
        {tab === 'reciprocal' ? (
          <svg
            viewBox="0 0 560 344"
            width="100%"
            style={{
              maxWidth: '560px',
              height: 'auto',
              display: 'block',
              margin: '0 auto',
            }}
            role="img"
            aria-label="Gráficos sincronizados de g(x) e de 1 sobre g(x), mostrando inclinações com sinais opostos"
          >
            {/* Molduras e eixos */}
            <rect
              x={plotL}
              y={topT}
              width={plotR - plotL}
              height={topB - topT}
              fill="none"
              stroke="var(--ifm-color-emphasis-300)"
              strokeWidth={1}
            />
            <rect
              x={plotL}
              y={botT}
              width={plotR - plotL}
              height={botB - botT}
              fill="none"
              stroke="var(--ifm-color-emphasis-300)"
              strokeWidth={1}
            />

            {recCase.xMin < 0 && recCase.xMax > 0 && (
              <>
                <line
                  x1={sxRec(0)}
                  y1={topT}
                  x2={sxRec(0)}
                  y2={topB}
                  stroke="var(--ifm-color-emphasis-300)"
                  strokeWidth={1}
                />
                <line
                  x1={sxRec(0)}
                  y1={botT}
                  x2={sxRec(0)}
                  y2={botB}
                  stroke="var(--ifm-color-emphasis-300)"
                  strokeWidth={1}
                />
              </>
            )}

            {/* Linha vertical sincronizada entre os dois gráficos */}
            <line
              x1={sxRec(xRec)}
              y1={topT}
              x2={sxRec(xRec)}
              y2={botB}
              stroke="var(--ifm-color-emphasis-600)"
              strokeWidth={1.2}
              strokeDasharray="4 4"
            />

            {/* Curva superior: g(x) */}
            <path
              d={buildCurvePath(
                recCase.g,
                recCase.xMin,
                recCase.xMax,
                sxRec,
                syG,
                recCase.gYMin,
                recCase.gYMax,
              )}
              fill="none"
              stroke="var(--mv-tone-1)"
              strokeWidth={2.3}
              opacity={Math.max(0.25, curveProg)}
            />

            {/* Tangente em g(x) */}
            {tangProg > 0.05 && (
              <line
                x1={sxRec(segG.x1)}
                y1={syG(segG.y1)}
                x2={sxRec(segG.x2)}
                y2={syG(segG.y2)}
                stroke="var(--mv-tone-2)"
                strokeWidth={2.5}
              />
            )}
            <circle
              cx={sxRec(xRec)}
              cy={syG(gx)}
              r={4.5}
              fill="var(--mv-tone-1)"
            />

            {/* Rótulos do gráfico superior */}
            <SvgMath
              x={plotL + 10}
              y={topT + 18}
              anchor="start"
              math={recCase.gLatex}
              fontSize={13}
              tone={1}
              halo
              space={190}
            />
            <SvgMath
              x={plotR - 10}
              y={topT + 18}
              anchor="end"
              math={`g'(${mathNumber(xRec, 1)}) = ${mathNumber(gpx, 2)}`}
              fontSize={13}
              tone={2}
              halo
              space={210}
            />

            {/* Curva inferior: 1 / g(x) */}
            <path
              d={buildCurvePath(
                (x) => 1 / recCase.g(x),
                recCase.xMin,
                recCase.xMax,
                sxRec,
                syR,
                recCase.rYMin,
                recCase.rYMax,
              )}
              fill="none"
              stroke="var(--mv-tone-3)"
              strokeWidth={2.3}
              opacity={Math.max(0.25, curveProg)}
            />

            {/* Tangente em 1 / g(x) */}
            {tangProg > 0.05 && (
              <line
                x1={sxRec(segR.x1)}
                y1={syR(segR.y1)}
                x2={sxRec(segR.x2)}
                y2={syR(segR.y2)}
                stroke="var(--mv-tone-3)"
                strokeWidth={2.6}
              />
            )}
            <circle
              cx={sxRec(xRec)}
              cy={syR(recVal)}
              r={4.5}
              fill="var(--mv-tone-3)"
            />

            {/* Rótulos do gráfico inferior */}
            <SvgMath
              x={plotL + 10}
              y={botT + 20}
              anchor="start"
              math={recCase.recLatex}
              fontSize={13}
              tone={3}
              halo
              space={190}
            />
            <SvgMath
              x={plotR - 10}
              y={botT + 20}
              anchor="end"
              math={`-\\frac{g'}{g^2} = ${mathNumber(recSlope, 3)}`}
              fontSize={13}
              tone={3}
              halo
              space={220}
            />

            {/* Rótulo central entre os dois quadros */}
            <SvgMath
              x={(plotL + plotR) / 2}
              y={171}
              math={
                gpx > 0.02
                  ? 'g \\text{ sobe } (g\' > 0) \\implies \\frac{1}{g} \\text{ desce}'
                  : gpx < -0.02
                    ? 'g \\text{ desce } (g\' < 0) \\implies \\frac{1}{g} \\text{ sobe}'
                    : 'g\' = 0 \\implies \\text{as duas tangentes ficam horizontais}'
              }
              fontSize={12.5}
              halo
              space={360}
            />
          </svg>
        ) : (
          <svg
            viewBox="0 0 560 338"
            width="100%"
            style={{
              maxWidth: '560px',
              height: 'auto',
              display: 'block',
              margin: '0 auto',
            }}
            role="img"
            aria-label="Gráfico do quociente f sobre g com a reta tangente verdadeira e a reta de inclinação oposta quando a subtração no numerador é invertida"
          >
            <rect
              x={plotL}
              y={qTop}
              width={plotR - plotL}
              height={qBot - qTop}
              fill="none"
              stroke="var(--ifm-color-emphasis-300)"
              strokeWidth={1}
            />

            {/* Eixos x = 0 e y = 0 */}
            {quotCase.yMin < 0 && quotCase.yMax > 0 && (
              <line
                x1={plotL}
                y1={syQuot(0)}
                x2={plotR}
                y2={syQuot(0)}
                stroke="var(--ifm-color-emphasis-400)"
                strokeWidth={1.1}
              />
            )}
            {quotCase.xMin < 0 && quotCase.xMax > 0 && (
              <line
                x1={sxQuot(0)}
                y1={qTop}
                x2={sxQuot(0)}
                y2={qBot}
                stroke="var(--ifm-color-emphasis-400)"
                strokeWidth={1.1}
              />
            )}

            {/* Curva do quociente f(x)/g(x) */}
            <path
              d={buildCurvePath(
                (x) => quotCase.f(x) / quotCase.g(x),
                quotCase.xMin,
                quotCase.xMax,
                sxQuot,
                syQuot,
                quotCase.yMin,
                quotCase.yMax,
                150,
              )}
              fill="none"
              stroke="var(--mv-tone-1)"
              strokeWidth={2.4}
              opacity={Math.max(0.25, curveProg)}
            />

            {/* Reta errada (ordem trocada: fg' - f'g) */}
            {showWrong && tangProg > 0.05 && (
              <line
                x1={sxQuot(segWrong.x1)}
                y1={syQuot(segWrong.y1)}
                x2={sxQuot(segWrong.x2)}
                y2={syQuot(segWrong.y2)}
                stroke="var(--mv-tone-2)"
                strokeWidth={2.2}
                strokeDasharray="6 4"
              />
            )}

            {/* Reta tangente verdadeira (f'g - fg') */}
            {tangProg > 0.05 && (
              <line
                x1={sxQuot(segTrue.x1)}
                y1={syQuot(segTrue.y1)}
                x2={sxQuot(segTrue.x2)}
                y2={syQuot(segTrue.y2)}
                stroke="var(--mv-tone-3)"
                strokeWidth={2.7}
              />
            )}

            <circle
              cx={sxQuot(xQuot)}
              cy={syQuot(qVal)}
              r={4.8}
              fill="var(--mv-tone-1)"
            />

            {/* Legendas internas fixas com halo sem sobreposição */}
            <SvgMath
              x={plotL + 12}
              y={qTop + 22}
              anchor="start"
              math={quotCase.qLatex}
              fontSize={13.5}
              tone={1}
              halo
              space={190}
            />
            {/* Embaixo à direita: no alto, a curva e as tangentes passavam por trás dos rótulos */}
            <SvgMath
              x={plotR - 12}
              y={qBot - 52}
              anchor="end"
              math={`\\text{Certa } \\frac{f'g - fg'}{g^2} = ${mathNumber(trueSlope, 3)}`}
              fontSize={12.5}
              tone={3}
              halo
              space={250}
            />
            {showWrong && (
              <SvgMath
                x={plotR - 12}
                y={qBot - 18}
                anchor="end"
                math={`\\text{Trocada } \\frac{fg' - f'g}{g^2} = ${mathNumber(wrongSlope, 3)}`}
                fontSize={12.5}
                tone={2}
                halo
                space={250}
              />
            )}
          </svg>
        )}
      </figure>

      <div className={shared.controls}>
        {tab === 'reciprocal' ? (
          <label className={shared.control}>
            <span>
              Ponto <em>x</em>: <strong>{fmt(xRec, 1)}</strong>
            </span>
            <input
              type="range"
              min={recCase.xMin}
              max={recCase.xMax}
              step="0.1"
              value={xRec}
              onChange={(e) => setXRec(Number(e.target.value))}
            />
          </label>
        ) : (
          <label className={shared.control}>
            <span>
              Ponto <em>x</em>: <strong>{fmt(xQuot, 1)}</strong>
            </span>
            <input
              type="range"
              min={quotCase.xMin}
              max={quotCase.xMax}
              step="0.1"
              value={xQuot}
              onChange={(e) => setXQuot(Number(e.target.value))}
            />
          </label>
        )}
      </div>

      <div className={shared.readout}>
        {tab === 'reciprocal' ? (
          <>
            <div className={shared.formula}>
              <Formula
                math={`\\left(\\frac{1}{g}\\right)'(${mathNumber(xRec, 1)}) = -\\frac{g'(${mathNumber(xRec, 1)})}{\\left(g(${mathNumber(xRec, 1)})\\right)^2} = -\\frac{${mathNumber(gpx, 2)}}{(${mathNumber(gx, 2)})^2} = ${mathNumber(recSlope, 3)}`}
              />
            </div>
            <p className={shared.hint}>
              Como <Formula math={`g^2 = ${mathNumber(gx * gx, 2)} > 0`} /> não
              troca o sinal, o menos da fórmula inverte o sentido:{' '}
              {gpx > 0.02
                ? 'aqui g sobe e 1/g desce.'
                : gpx < -0.02
                  ? 'aqui g desce e 1/g sobe.'
                  : 'aqui g atinge um extremo horizontal e 1/g também.'}
            </p>
          </>
        ) : (
          <>
            <div className={shared.formula}>
              <Formula
                math={`q'(${mathNumber(xQuot, 1)}) = \\frac{f'g - fg'}{g^2} = \\frac{(${mathNumber(fpxQ, 2)})(${mathNumber(gxQ, 2)}) - (${mathNumber(fxQ, 2)})(${mathNumber(gpxQ, 2)})}{(${mathNumber(gxQ, 2)})^2} = \\frac{${mathNumber(numRightOrder, 2)}}{${mathNumber(denomSq, 4)}} = ${mathNumber(trueSlope, 3)}`}
              />
            </div>
            <p className={shared.hint}>
              Trocar a ordem do numerador para{' '}
              <Formula math="fg' - f'g" /> produz{' '}
              <Formula math={mathNumber(wrongSlope, 3)} />: a reta tracejada
              laranja aponta para o lado contrário ao movimento real da curva!
            </p>
          </>
        )}
      </div>

      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
        {tab === 'quotient' && (
          <button
            type="button"
            onClick={() => setShowWrong((v) => !v)}
            style={{
              borderColor: showWrong ? 'var(--mv-tone-2)' : undefined,
              fontWeight: showWrong ? 600 : 400,
            }}
          >
            {showWrong
              ? "Ocultar reta da ordem trocada (fg' - f'g)"
              : "Mostrar reta da ordem trocada (fg' - f'g)"}
          </button>
        )}
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
