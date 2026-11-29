import React, {useId, useState} from 'react';
import shared from '../mathviz/explorer.module.css';
import Formula, {mathNumber} from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import useAnimation, {ease} from '../mathviz/useAnimation';

const W = 560;
const H = 310;
const PAD_L = 52;
const PAD_R = 26;
const PAD_T = 22;
const PAD_B = 42;
const PLOT_W = W - PAD_L - PAD_R;
const PLOT_H = H - PAD_T - PAD_B;

const X_MIN = -2.2;
const X_MAX = 2.2;
const Y_MIN = -1.7;
const Y_MAX = 2.2;

const sx = (x) => PAD_L + ((x - X_MIN) / (X_MAX - X_MIN)) * PLOT_W;
const sy = (y) => PAD_T + ((Y_MAX - y) / (Y_MAX - Y_MIN)) * PLOT_H;

// u em [0, 100]: u = 0 -> |h| = 1.5; u = 68.52 -> |h| = 0.01; u = 100 -> |h| = 0.001
const MIN_H = 0.001;
const MAX_H = 1.5;
const uToH = (u) => MAX_H * Math.pow(MIN_H / MAX_H, u / 100);
const FINAL_ANIM_U = (Math.log(0.01 / MAX_H) / Math.log(MIN_H / MAX_H)) * 100;

const CASES = [
  {
    id: 'corner',
    button: '1. Bico: |x|',
    formula: 'f(x) = \\lvert x \\rvert \\text{ em } a = 0',
    f0: 0,
    evalLeft: (x) => Math.abs(x),
    evalRight: (x) => Math.abs(x),
    continuous: true,
    verdict:
      'Não existe f\'(0): a secante esquerda fica travada em inclinação -1 e a direita em +1.',
  },
  {
    id: 'vertical',
    button: '2. Tangente vertical: ∛x',
    formula: 'f(x) = \\sqrt[3]{x} \\text{ em } a = 0',
    f0: 0,
    evalLeft: (x) => Math.cbrt(x),
    evalRight: (x) => Math.cbrt(x),
    continuous: true,
    verdict:
      'Não existe f\'(0): as duas secantes giram até a vertical (inclinação cresce para +∞, que não é número).',
  },
  {
    id: 'jump',
    button: '3. Salto em x = 0',
    formula:
      'f(x) = \\begin{cases} 0{,}5x - 0{,}5, & x < 0 \\\\ 0{,}5x + 0{,}5, & x \\ge 0 \\end{cases}',
    f0: 0.5,
    leftLimit: -0.5,
    evalLeft: (x) => 0.5 * x - 0.5,
    evalRight: (x) => 0.5 * x + 0.5,
    continuous: false,
    verdict:
      'Não existe f\'(0): o degrau de altura 1 força a secante esquerda a empinar sem limite (+∞).',
  },
  {
    id: 'smooth',
    button: '4. Curva suave: x²',
    formula: 'f(x) = x^2 \\text{ em } a = 0',
    f0: 0,
    evalLeft: (x) => x * x,
    evalRight: (x) => x * x,
    continuous: true,
    verdict:
      'Existe f\'(0) = 0: as duas secantes laterais giram e se encontram na mesma tangente horizontal.',
  },
];

function samplePath(fn, x0, x1, steps = 90) {
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const x = x0 + ((x1 - x0) * i) / steps;
    const y = fn(x);
    pts.push(`${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(2)} ${sy(y).toFixed(2)}`);
  }
  return pts.join(' ');
}

function lineEndpoints(y0, slope) {
  // Reta y = y0 + slope * x nos limites da janela
  if (Math.abs(slope) > 80) {
    const dxTop = (Y_MAX - y0) / slope;
    const dxBot = (Y_MIN - y0) / slope;
    return [
      [dxBot, Y_MIN],
      [dxTop, Y_MAX],
    ];
  }
  return [
    [X_MIN, y0 + slope * X_MIN],
    [X_MAX, y0 + slope * X_MAX],
  ];
}

export default function NonDiffThreeCases({initialCase = 'corner', caption}) {
  const clipId = useId();
  const {ref, t, play, stop} = useAnimation({duration: 3.4});
  const [caseId, setCaseId] = useState(initialCase);
  const [manualU, setManualU] = useState(null);

  const current = CASES.find((c) => c.id === caseId) || CASES[0];
  const animU = FINAL_ANIM_U * ease(t / 3.4);
  const u = manualU !== null ? manualU : animU;
  const absH = uToH(u);

  const f0 = current.f0;
  const yLeft = current.evalLeft(-absH);
  const yRight = current.evalRight(absH);
  const mLeft = (yLeft - f0) / -absH;
  const mRight = (yRight - f0) / absH;

  const [[lx1, ly1], [lx2, ly2]] = lineEndpoints(f0, mLeft);
  const [[rx1, ry1], [rx2, ry2]] = lineEndpoints(f0, mRight);

  const digitsH = absH < 0.01 ? 3 : absH < 0.1 ? 3 : 2;
  const digitsM = Math.abs(mLeft) >= 100 || Math.abs(mRight) >= 100 ? 1 : 3;

  return (
    <div className={shared.wrapper} data-explorer="non-diff-three-cases">
      <div className={shared.buttons} style={{marginTop: 0, marginBottom: '0.75rem'}}>
        {CASES.map((item) => {
          const active = item.id === current.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setCaseId(item.id);
                setManualU(null);
                play();
              }}
              style={
                active
                  ? {
                      borderColor: 'var(--mv-tone-1)',
                      fontWeight: 700,
                    }
                  : undefined
              }
            >
              {item.button}
            </button>
          );
        })}
      </div>

      <figure ref={ref}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{width: '100%', height: 'auto', display: 'block'}}
          role="img"
          aria-label={`Secantes laterais aproximando-se de x = 0 para ${current.button}`}
        >
          <defs>
            <clipPath id={clipId}>
              <rect x={PAD_L} y={PAD_T} width={PLOT_W} height={PLOT_H} />
            </clipPath>
          </defs>

          {/* Grade leve */}
          {[-2, -1, 1, 2].map((xv) => (
            <g key={`gx-${xv}`}>
              <line
                x1={sx(xv)}
                y1={PAD_T}
                x2={sx(xv)}
                y2={PAD_T + PLOT_H}
                stroke="var(--ifm-color-emphasis-200)"
                strokeDasharray="3 3"
              />
              <SvgMath
                x={sx(xv)}
                y={sy(0) + 18}
                math={String(xv)}
                fontSize={12}
                halo
                space={40}
              />
            </g>
          ))}
          {[-1, 1, 2].map((yv) => (
            <g key={`gy-${yv}`}>
              <line
                x1={PAD_L}
                y1={sy(yv)}
                x2={PAD_L + PLOT_W}
                y2={sy(yv)}
                stroke="var(--ifm-color-emphasis-200)"
                strokeDasharray="3 3"
              />
              <SvgMath
                x={sx(0) - 10}
                y={sy(yv)}
                math={String(yv)}
                anchor="end"
                fontSize={12}
                halo
                space={40}
              />
            </g>
          ))}

          {/* Eixos */}
          <line
            x1={PAD_L}
            y1={sy(0)}
            x2={PAD_L + PLOT_W}
            y2={sy(0)}
            stroke="var(--ifm-color-emphasis-500)"
            strokeWidth={1.4}
          />
          <line
            x1={sx(0)}
            y1={PAD_T}
            x2={sx(0)}
            y2={PAD_T + PLOT_H}
            stroke="var(--ifm-color-emphasis-500)"
            strokeWidth={1.4}
          />
          <SvgMath
            x={PAD_L + PLOT_W - 6}
            y={sy(0) - 12}
            math="x"
            anchor="end"
            fontSize={13}
            halo
            space={30}
          />
          <SvgMath
            x={sx(0) + 12}
            y={PAD_T + 10}
            math="y"
            anchor="start"
            fontSize={13}
            halo
            space={30}
          />

          <g clipPath={`url(#${clipId})`}>
            {/* Posicao-limite vertical tracejada no caso da raiz cubica */}
            {current.id === 'vertical' && (
              <line
                x1={sx(0)}
                y1={PAD_T}
                x2={sx(0)}
                y2={PAD_T + PLOT_H}
                stroke="var(--mv-tone-1)"
                strokeWidth={2}
                strokeDasharray="6 4"
                opacity={0.75}
              />
            )}

            {/* Curva da funcao */}
            {current.id === 'vertical' ? (
              <>
                <path
                  d={samplePath(
                    (uVal) => -Math.pow(-uVal, 1 / 3),
                    X_MIN,
                    -0.0002,
                    80,
                  )}
                  fill="none"
                  stroke="var(--mv-tone-1)"
                  strokeWidth={2.8}
                />
                <path
                  d={samplePath(
                    (uVal) => Math.pow(uVal, 1 / 3),
                    0.0002,
                    X_MAX,
                    80,
                  )}
                  fill="none"
                  stroke="var(--mv-tone-1)"
                  strokeWidth={2.8}
                />
              </>
            ) : current.id === 'jump' ? (
              <>
                <path
                  d={samplePath(current.evalLeft, X_MIN, -0.005, 50)}
                  fill="none"
                  stroke="var(--mv-tone-1)"
                  strokeWidth={2.8}
                />
                <path
                  d={samplePath(current.evalRight, 0, X_MAX, 50)}
                  fill="none"
                  stroke="var(--mv-tone-1)"
                  strokeWidth={2.8}
                />
              </>
            ) : (
              <path
                d={samplePath(current.evalRight, X_MIN, X_MAX, 110)}
                fill="none"
                stroke="var(--mv-tone-1)"
                strokeWidth={2.8}
              />
            )}

            {/* Reta secante direita (h > 0): continua em tone-2 */}
            <line
              x1={sx(rx1)}
              y1={sy(ry1)}
              x2={sx(rx2)}
              y2={sy(ry2)}
              stroke="var(--mv-tone-2)"
              strokeWidth={2.2}
            />

            {/* Reta secante esquerda (h < 0): tracejada em tone-3 */}
            <line
              x1={sx(lx1)}
              y1={sy(ly1)}
              x2={sx(lx2)}
              y2={sy(ly2)}
              stroke="var(--mv-tone-3)"
              strokeWidth={2.4}
              strokeDasharray="7 5"
            />

            {/* Pontos laterais (-|h|, f(-|h|)) e (+|h|, f(+|h|)) */}
            <circle
              cx={sx(-absH)}
              cy={sy(yLeft)}
              r={5.5}
              fill="var(--mv-tone-3)"
              stroke="var(--mv-paper)"
              strokeWidth={1.5}
            />
            <circle
              cx={sx(absH)}
              cy={sy(yRight)}
              r={5.5}
              fill="var(--mv-tone-2)"
              stroke="var(--mv-paper)"
              strokeWidth={1.5}
            />

            {/* Bolinha aberta no salto */}
            {!current.continuous && (
              <circle
                cx={sx(0)}
                cy={sy(current.leftLimit)}
                r={5.5}
                fill="var(--mv-paper)"
                stroke="var(--mv-tone-1)"
                strokeWidth={2.2}
              />
            )}

            {/* Ponto central (0, f(0)) */}
            <circle
              cx={sx(0)}
              cy={sy(f0)}
              r={6}
              fill="var(--mv-tone-1)"
              stroke="var(--mv-paper)"
              strokeWidth={2}
            />
          </g>

          {/* Legenda compacta na faixa de baixo, fora da área do gráfico: nos
              cantos de cima, |x| e x² passavam por cima dela. */}
          <SvgMath
            x={PAD_L + 10}
            y={H - 12}
            math={`m_{-} = ${mathNumber(mLeft, digitsM)}`}
            anchor="start"
            tone={3}
            fontSize={14}
            halo
            space={180}
          />
          <SvgMath
            x={PAD_L + PLOT_W - 10}
            y={H - 12}
            math={`m_{+} = ${mathNumber(mRight, digitsM)}`}
            anchor="end"
            tone={2}
            fontSize={14}
            halo
            space={180}
          />
          <SvgMath
            x={sx(0)}
            y={H - 12}
            math={`\\lvert h \\rvert = ${mathNumber(absH, digitsH)}`}
            anchor="middle"
            fontSize={13}
            halo
            space={160}
          />
        </svg>
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Encolher <Formula math="\lvert h \rvert" /> pelos dois lados até{' '}
            <Formula math="0" /> (atual:{' '}
            <Formula math={`\\lvert h \\rvert = ${mathNumber(absH, digitsH)}`} />)
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={0.5}
            value={u}
            onChange={(e) => {
              stop();
              setManualU(Number(e.target.value));
            }}
          />
        </label>
      </div>

      <div className={shared.buttons}>
        <button
          type="button"
          onClick={() => {
            setManualU(null);
            play();
          }}
        >
          Ver de novo
        </button>
      </div>

      <div className={shared.readout}>
        <p>
          <strong>Função analisada:</strong> <Formula math={current.formula} />
        </p>
        <div className={shared.parameterGrid}>
          <p
            style={{
              borderLeft: '3px solid var(--mv-tone-3)',
              paddingLeft: '0.6rem',
            }}
          >
            <strong>Secante esquerda</strong> (tracejada,{' '}
            <Formula math={`h = -${mathNumber(absH, digitsH)}`} />
            ): inclinação{' '}
            <Formula math={`m_{-} = ${mathNumber(mLeft, digitsM)}`} />
          </p>
          <p
            style={{
              borderLeft: '3px solid var(--mv-tone-2)',
              paddingLeft: '0.6rem',
            }}
          >
            <strong>Secante direita</strong> (contínua,{' '}
            <Formula math={`h = +${mathNumber(absH, digitsH)}`} />
            ): inclinação{' '}
            <Formula math={`m_{+} = ${mathNumber(mRight, digitsM)}`} />
          </p>
        </div>
        <p>
          <strong>Conclusão em x = 0:</strong> {current.verdict}
        </p>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
