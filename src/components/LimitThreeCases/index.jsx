import React, {useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import styles from './styles.module.css';

// As três contas do problema motivador que travam em 0/0 na substituição direta
// (mode="question" e mode="solved"), além do modo das quatro frações 0/0 com
// destinos diferentes (mode="four-zeros") na seção da indeterminação.

const fmtDec = (val, digits = 5) => {
  const r = Number(val.toFixed(digits));
  const clean = Object.is(r, -0) ? 0 : r;
  return String(clean).replace('.', '{,}');
};

const MOTIVATOR_CASES = [
  {
    id: 'car',
    button: '1. Carro: s(t) = t²',
    varName: 'h',
    titleTex: 'q_1(h) = \\frac{(2+h)^2 - 4}{h}',
    zeroSubTex: '\\frac{(2+0)^2 - 4}{0} = \\frac{4 - 4}{0} = \\frac{0}{0}',
    rewrittenTex: '4 + h \\quad (h \\neq 0)',
    limitTex: '4',
    holeQuestionLabel: '(0,\\ ?)',
    holeSolvedLabel: '(0,\\ 4)',
    meaning: 'Velocidade instantânea em t = 2 s: exatamente 4 m/s.',
    fn: (h) => 4 + h,
    digits: 3,
    xMin: -1.6,
    xMax: 1.6,
    yMin: 1.8,
    yMax: 6.2,
    xTicks: [-1, 1],
    yTicks: [
      {at: 2, tex: '2'},
      {at: 4, tex: '4'},
      {at: 6, tex: '6'},
    ],
    hole: [0, 4],
    holeLabelOffset: [38, 18],
    startSpan: 1.35,
    endSpan: 0.16,
  },
  {
    id: 'plate',
    button: '2. Placa: ℓ(A) = √A',
    varName: 'h',
    titleTex: 'q_2(h) = \\frac{\\sqrt{4+h} - 2}{h}',
    zeroSubTex: '\\frac{\\sqrt{4+0} - 2}{0} = \\frac{2 - 2}{0} = \\frac{0}{0}',
    rewrittenTex: '\\frac{1}{\\sqrt{4+h} + 2} \\quad (h \\neq 0)',
    limitTex: '\\frac{1}{4} = 0{,}25',
    holeQuestionLabel: '(0,\\ ?)',
    holeSolvedLabel: '\\left(0,\\ \\tfrac{1}{4}\\right)',
    meaning: 'Ritmo de crescimento do lado em A = 4 cm²: exatamente 0,25 cm por cm².',
    fn: (h) => 1 / (Math.sqrt(4 + h) + 2),
    digits: 5,
    xMin: -3.0,
    xMax: 3.0,
    yMin: 0.16,
    yMax: 0.37,
    xTicks: [-2, -1, 1, 2],
    yTicks: [
      {at: 0.2, tex: '0{,}20'},
      {at: 0.25, tex: '0{,}25'},
      {at: 0.3, tex: '0{,}30'},
      {at: 0.35, tex: '0{,}35'},
    ],
    hole: [0, 0.25],
    holeLabelOffset: [46, -20],
    startSpan: 2.6,
    endSpan: 0.32,
  },
  {
    id: 'printer',
    button: '3. Impressora: T(v) = 1/v',
    varName: 'h',
    titleTex: 'q_3(h) = \\frac{\\frac{1}{2+h} - \\frac{1}{2}}{h}',
    zeroSubTex: '\\frac{\\frac{1}{2} - \\frac{1}{2}}{0} = \\frac{0}{0}',
    rewrittenTex: '\\frac{-1}{2(2+h)} \\quad (h \\neq 0)',
    limitTex: '-\\frac{1}{4} = -0{,}25',
    holeQuestionLabel: '(0,\\ ?)',
    holeSolvedLabel: '\\left(0,\\ -\\tfrac{1}{4}\\right)',
    meaning: 'Queda do tempo por lote em v = 2 lotes/h: exatamente −0,25 h por lote/h.',
    fn: (h) => -1 / (2 * (2 + h)),
    digits: 5,
    xMin: -1.25,
    xMax: 1.65,
    yMin: -0.66,
    yMax: 0.08,
    xTicks: [-1, 1],
    yTicks: [
      {at: -0.5, tex: '-0{,}50'},
      {at: -0.25, tex: '-0{,}25'},
      {at: 0, tex: '0'},
    ],
    hole: [0, -0.25],
    holeLabelOffset: [48, 20],
    startSpan: 1.05,
    endSpan: 0.15,
  },
];

const FOUR_ZEROS_CASES = [
  {
    id: 'one',
    button: 'x / x (tende a 1)',
    varName: 'x',
    titleTex: 'f(x) = \\frac{x}{x}',
    zeroSubTex: '\\frac{0}{0}',
    rewrittenTex: '1 \\quad (x \\neq 0)',
    limitTex: '1',
    holeSolvedLabel: '(0,\\ 1)',
    meaning: 'Numerador e denominador são idênticos fora do zero: o quociente vale sempre 1.',
    fn: () => 1,
    digits: 3,
    xMin: -2.2,
    xMax: 2.2,
    yMin: -0.6,
    yMax: 2.4,
    xTicks: [-2, -1, 1, 2],
    yTicks: [
      {at: 1, tex: '1'},
      {at: 2, tex: '2'},
    ],
    hole: [0, 1],
    holeLabelOffset: [38, -20],
    startSpan: 1.8,
    endSpan: 0.24,
  },
  {
    id: 'five',
    button: '5x / x (tende a 5)',
    varName: 'x',
    titleTex: 'f(x) = \\frac{5x}{x}',
    zeroSubTex: '\\frac{0}{0}',
    rewrittenTex: '5 \\quad (x \\neq 0)',
    limitTex: '5',
    holeSolvedLabel: '(0,\\ 5)',
    meaning: 'O numerador é sempre o quíntuplo do denominador fora de zero: o limite é 5.',
    fn: () => 5,
    digits: 3,
    xMin: -2.2,
    xMax: 2.2,
    yMin: -1.0,
    yMax: 7.0,
    xTicks: [-2, -1, 1, 2],
    yTicks: [
      {at: 2, tex: '2'},
      {at: 5, tex: '5'},
    ],
    hole: [0, 5],
    holeLabelOffset: [38, -20],
    startSpan: 1.8,
    endSpan: 0.24,
  },
  {
    id: 'zero',
    button: 'x² / x (tende a 0)',
    varName: 'x',
    titleTex: 'f(x) = \\frac{x^2}{x}',
    zeroSubTex: '\\frac{0}{0}',
    rewrittenTex: 'x \\quad (x \\neq 0)',
    limitTex: '0',
    holeSolvedLabel: '(0,\\ 0)',
    meaning: 'O numerador encolhe muito mais rápido que o denominador: o limite é 0.',
    fn: (x) => x,
    digits: 3,
    xMin: -2.2,
    xMax: 2.2,
    yMin: -2.2,
    yMax: 2.2,
    xTicks: [-2, -1, 1, 2],
    yTicks: [
      {at: -1, tex: '-1'},
      {at: 1, tex: '1'},
    ],
    hole: [0, 0],
    holeLabelOffset: [40, 20],
    startSpan: 1.8,
    endSpan: 0.24,
  },
  {
    id: 'inf',
    button: 'x / x² (sem limite finito)',
    varName: 'x',
    titleTex: 'f(x) = \\frac{x}{x^2}',
    zeroSubTex: '\\frac{0}{0}',
    rewrittenTex: '\\frac{1}{x} \\quad (x \\neq 0)',
    limitTex: '\\text{não existe como número}',
    holeSolvedLabel: null,
    meaning: 'Depois de cancelar um x, sobra 1/x: dispara para lados opostos perto de zero.',
    fn: (x) => 1 / x,
    digits: 1,
    xMin: -2.2,
    xMax: 2.2,
    yMin: -4.5,
    yMax: 4.5,
    xTicks: [-2, -1, 1, 2],
    yTicks: [
      {at: -3, tex: '-3'},
      {at: 3, tex: '3'},
    ],
    hole: null,
    startSpan: 1.6,
    endSpan: 0.3,
    // À esquerda, 1/x passa logo abaixo do eixo, por cima de −2 e −1:
    // os números negativos vão para cima do eixo, onde não há curva.
    negTicksAbove: true,
  },
];

export default function LimitThreeCases({
  mode = 'question',
  initial = 0,
  caption,
}) {
  const cases = mode === 'four-zeros' ? FOUR_ZEROS_CASES : MOTIVATOR_CASES;
  const [idx, setIdx] = useState(Math.min(initial, cases.length - 1));
  const duration = 3.4;
  const {ref, t, play, playing} = useAnimation({duration});

  const item = cases[idx];
  const progress = stage(t, 0.25, duration - 0.2);
  const span = item.startSpan + (item.endSpan - item.startSpan) * progress;
  const xLeft = -span;
  const xRight = span;
  const yLeft = item.fn(xLeft);
  const yRight = item.fn(xRight);

  const W = 460;
  const H = 250;
  const PAD_L = 58;
  const PAD_R = 32;
  const PAD_T = 36;
  const PAD_B = 34;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const X = (v) => PAD_L + ((v - item.xMin) / (item.xMax - item.xMin)) * plotW;
  const Y = (v) => PAD_T + ((item.yMax - v) / (item.yMax - item.yMin)) * plotH;

  const axisY = Math.min(Math.max(Y(0), PAD_T), H - PAD_B);
  const axisX = Math.min(Math.max(X(0), PAD_L), W - PAD_R);

  const buildBranch = (a, b) => {
    const N = 80;
    const pts = [];
    for (let i = 0; i <= N; i += 1) {
      const xv = a + ((b - a) * i) / N;
      const yv = item.fn(xv);
      if (Number.isFinite(yv) && yv >= item.yMin - 0.5 && yv <= item.yMax + 0.5) {
        pts.push(`${X(xv).toFixed(1)} ${Y(yv).toFixed(1)}`);
      }
    }
    return pts.length > 1 ? `M ${pts.join(' L ')}` : '';
  };

  const gap = (item.xMax - item.xMin) * 0.018;
  const leftPath = buildBranch(item.xMin, -gap);
  const rightPath = buildBranch(gap, item.xMax);

  const probes = [-0.01, -0.001, 0, 0.001, 0.01];
  const holeLabel =
    mode === 'question' ? item.holeQuestionLabel : item.holeSolvedLabel;

  return (
    <div className={shared.wrapper} data-explorer="limit-three-cases">
      <figure ref={ref} className={styles.figure}>
        <svg
          className={styles.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label={`Gráfico de ${item.button} perto de zero`}
        >
          {/* Malha suave */}
          {item.xTicks.map((xv) => (
            <line
              key={`gx-${xv}`}
              x1={X(xv)}
              y1={PAD_T}
              x2={X(xv)}
              y2={H - PAD_B}
              stroke="var(--ifm-color-emphasis-200)"
              strokeWidth={1}
            />
          ))}
          {item.yTicks.map((yt) => (
            <line
              key={`gy-${yt.at}`}
              x1={PAD_L}
              y1={Y(yt.at)}
              x2={W - PAD_R}
              y2={Y(yt.at)}
              stroke="var(--ifm-color-emphasis-200)"
              strokeWidth={1}
            />
          ))}

          {/* Eixos */}
          <line
            x1={PAD_L - 6}
            y1={axisY}
            x2={W - PAD_R + 8}
            y2={axisY}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth={1.4}
          />
          <line
            x1={axisX}
            y1={H - PAD_B + 6}
            x2={axisX}
            y2={PAD_T - 8}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth={1.4}
          />

          {/* Assíntota vertical no caso 1/x */}
          {!item.hole && (
            <line
              x1={X(0)}
              y1={PAD_T}
              x2={X(0)}
              y2={H - PAD_B}
              stroke="var(--mv-tone-2)"
              strokeWidth={1.5}
              strokeDasharray="5 4"
            />
          )}

          {/* Números dos eixos */}
          {item.xTicks.map((xv) => (
            <SvgMath
              key={`tx-${xv}`}
              x={X(xv)}
              y={item.negTicksAbove && xv < 0 ? axisY - 12 : axisY + 16}
              math={String(xv)}
              fontSize={12}
              halo
            />
          ))}
          {item.yTicks.map((yt) => (
            <SvgMath
              key={`ty-${yt.at}`}
              x={PAD_L - 8}
              y={Y(yt.at)}
              math={yt.tex}
              anchor="end"
              space={PAD_L - 10}
              fontSize={12}
              halo
            />
          ))}

          {/* Rótulos dos eixos e título da curva */}
          <SvgMath
            x={W - PAD_R + 14}
            y={axisY - 12}
            math={item.varName}
            fontSize={13}
            halo
          />
          <SvgMath
            x={PAD_L + 10}
            y={16}
            math={item.titleTex}
            anchor="start"
            fontSize={13}
            tone={1}
          />

          {/* Ramos da curva */}
          {leftPath && (
            <path
              d={leftPath}
              fill="none"
              stroke="var(--mv-tone-1)"
              strokeWidth={2.6}
              strokeLinecap="round"
            />
          )}
          {rightPath && (
            <path
              d={rightPath}
              fill="none"
              stroke="var(--mv-tone-1)"
              strokeWidth={2.6}
              strokeLinecap="round"
            />
          )}

          {/* Guias tracejadas dos dois vizinhos até o eixo horizontal */}
          {Number.isFinite(yLeft) && yLeft >= item.yMin && yLeft <= item.yMax && (
            <>
              <line
                x1={X(xLeft)}
                y1={axisY}
                x2={X(xLeft)}
                y2={Y(yLeft)}
                stroke="var(--mv-tone-3)"
                strokeWidth={1.3}
                strokeDasharray="4 3"
              />
              <circle
                cx={X(xLeft)}
                cy={Y(yLeft)}
                r={5}
                fill="var(--mv-tone-3)"
              />
            </>
          )}
          {Number.isFinite(yRight) && yRight >= item.yMin && yRight <= item.yMax && (
            <>
              <line
                x1={X(xRight)}
                y1={axisY}
                x2={X(xRight)}
                y2={Y(yRight)}
                stroke="var(--mv-tone-3)"
                strokeWidth={1.3}
                strokeDasharray="4 3"
              />
              <circle
                cx={X(xRight)}
                cy={Y(yRight)}
                r={5}
                fill="var(--mv-tone-3)"
              />
            </>
          )}

          {/* Buraco aberto no ponto h = 0 */}
          {item.hole && (
            <g>
              <circle
                cx={X(item.hole[0])}
                cy={Y(item.hole[1])}
                r={6}
                fill="var(--mv-paper)"
                stroke="var(--mv-tone-2)"
                strokeWidth={2.4}
              />
              {holeLabel && (
                <SvgMath
                  x={X(item.hole[0]) + item.holeLabelOffset[0]}
                  y={Y(item.hole[1]) + item.holeLabelOffset[1]}
                  math={holeLabel}
                  fontSize={13}
                  tone={2}
                  halo
                />
              )}
            </g>
          )}
        </svg>

        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <strong>Substituição direta em 0: </strong>
          <Formula math={`${item.varName} = 0 \\implies ${item.zeroSubTex}`} />{' '}
          <span className={styles.badgeWarn}>trava em 0/0</span>
        </p>

        {mode !== 'question' && (
          <p className={shared.formula}>
            <strong>Forma reescrita: </strong>
            <Formula math={item.rewrittenTex} />
            {'  '}
            <span className={styles.badgeOk}>
              limite: <Formula math={item.limitTex} />
            </span>
          </p>
        )}

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>
                  <Formula math={item.varName} />
                </th>
                {probes.map((p) => (
                  <th key={p} className={p === 0 ? styles.holeRow : undefined}>
                    <Formula math={fmtDec(p, 3)} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Valor</strong>
                </td>
                {probes.map((p) => (
                  <td key={p} className={p === 0 ? styles.holeRow : undefined}>
                    {p === 0 ? (
                      'não existe (0/0)'
                    ) : (
                      <Formula math={fmtDec(item.fn(p), item.digits)} />
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {mode !== 'question' && <p className={styles.note}>{item.meaning}</p>}
      </div>

      <div className={shared.buttons}>
        {cases.map((c, j) => (
          <button
            key={c.id}
            type="button"
            className={j === idx ? styles.activeBtn : undefined}
            aria-pressed={j === idx}
            onClick={() => {
              setIdx(j);
              play();
            }}
          >
            {c.button}
          </button>
        ))}
        <button type="button" onClick={() => play()} disabled={playing}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
