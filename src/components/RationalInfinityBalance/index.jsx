import React, {useId, useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import styles from './styles.module.css';

// Limite no infinito de funcoes racionais e divisao pelo maior grau do
// denominador (licao 9.4).
// Quatro casos nos botoes:
// 1. Mesmo grau -> razao dos coeficientes principais (3)
// 2. Grau menor no numerador -> 0
// 3. Grau maior no numerador -> +infinito (sem assintota horizontal)
// 4. Erro comum desmontado: curva (4x - 8)/(x^2 + 1) que cruza y = 0 em x = 2
//    e depois volta a encostar em y = 0.

const fmtTex = (v, digits = 3) => {
  const r = Number(v.toFixed(digits));
  const clean = Object.is(r, -0) ? 0 : r;
  return String(clean).replace('.', '{,}');
};

const CASES = [
  {
    id: 'same',
    btn: 'Mesmo grau (vai a 3)',
    origTex: '\\frac{6x^2 - 5x + 2}{2x^2 + 1}',
    divBy: 'x^2',
    rewrittenTex: '\\frac{6 - \\frac{5}{x} + \\frac{2}{x^2}}{2 + \\frac{1}{x^2}}',
    limitTex: '\\frac{6 - 0 + 0}{2 + 0} = 3',
    asymptote: 3,
    asymLabel: 'y = 3',
    xMin: 0,
    xMax: 40,
    yMin: 0,
    yMax: 4,
    yTicks: [1, 2, 3, 4],
    eval: (x) => (6 * x * x - 5 * x + 2) / (2 * x * x + 1),
    bars: (x) => [
      {label: '6', val: 6, max: 6, fixed: true, tone: 1},
      {label: '\\frac{5}{x}', val: 5 / x, max: 5, fixed: false, tone: 2},
      {label: '\\frac{2}{x^2}', val: 2 / (x * x), max: 5, fixed: false, tone: 2},
      {label: '2', val: 2, max: 6, fixed: true, tone: 3},
      {label: '\\frac{1}{x^2}', val: 1 / (x * x), max: 5, fixed: false, tone: 2},
    ],
    summary:
      'Graus iguais (2 em cima e 2 embaixo): após dividir por x², as três frações com x embaixo murcham até zero e sobra a razão 6/2 = 3.',
  },
  {
    id: 'smaller',
    btn: 'Grau menor em cima (vai a 0)',
    origTex: '\\frac{5x + 2}{x^2 + 1}',
    divBy: 'x^2',
    rewrittenTex: '\\frac{\\frac{5}{x} + \\frac{2}{x^2}}{1 + \\frac{1}{x^2}}',
    limitTex: '\\frac{0 + 0}{1 + 0} = 0',
    asymptote: 0,
    asymLabel: 'y = 0',
    xMin: 0,
    xMax: 40,
    yMin: -0.4,
    yMax: 4,
    yTicks: [0, 1, 2, 3],
    eval: (x) => (5 * x + 2) / (x * x + 1),
    bars: (x) => [
      {label: '\\frac{5}{x}', val: 5 / x, max: 5, fixed: false, tone: 2},
      {label: '\\frac{2}{x^2}', val: 2 / (x * x), max: 5, fixed: false, tone: 2},
      {label: '1', val: 1, max: 5, fixed: true, tone: 3},
      {label: '\\frac{1}{x^2}', val: 1 / (x * x), max: 5, fixed: false, tone: 2},
    ],
    summary:
      'Grau menor no numerador (1 contra 2): ao dividir por x², todo o numerador fica com x embaixo e murcha até zero, enquanto o denominador vai para 1.',
  },
  {
    id: 'larger',
    btn: 'Grau maior em cima (sobe sem fim)',
    origTex: '\\frac{x^2 + 2}{x + 1}',
    divBy: 'x',
    rewrittenTex: '\\frac{x + \\frac{2}{x}}{1 + \\frac{1}{x}}',
    limitTex: '+\\infty\\text{ (sem assíntota horizontal)}',
    asymptote: null,
    asymLabel: null,
    xMin: 0,
    xMax: 40,
    yMin: 0,
    yMax: 42,
    yTicks: [10, 20, 30, 40],
    eval: (x) => (x * x + 2) / (x + 1),
    bars: (x) => [
      {label: 'x', val: x, max: 40, fixed: true, tone: 1},
      {label: '\\frac{2}{x}', val: 2 / x, max: 2, fixed: false, tone: 2},
      {label: '1', val: 1, max: 4, fixed: true, tone: 3},
      {label: '\\frac{1}{x}', val: 1 / x, max: 2, fixed: false, tone: 2},
    ],
    summary:
      'Grau maior no numerador (2 contra 1): dividindo por x (maior grau do denominador), sobra x livre em cima sobre algo perto de 1. O quociente cresce sem teto.',
  },
  {
    id: 'cross',
    btn: 'Cruza a assíntota (vai a 0)',
    origTex: '\\frac{4x - 8}{x^2 + 1}',
    divBy: 'x^2',
    rewrittenTex: '\\frac{\\frac{4}{x} - \\frac{8}{x^2}}{1 + \\frac{1}{x^2}}',
    limitTex: '\\frac{0 - 0}{1 + 0} = 0',
    asymptote: 0,
    asymLabel: 'y = 0',
    crossPoint: [2, 0],
    xMin: 0.8,
    xMax: 40,
    yMin: -1.4,
    yMax: 0.85,
    yTicks: [-1, -0.5, 0, 0.5],
    eval: (x) => (4 * x - 8) / (x * x + 1),
    bars: (x) => [
      {label: '\\frac{4}{x}', val: 4 / x, max: 4, fixed: false, tone: 2},
      {label: '\\frac{8}{x^2}', val: 8 / (x * x), max: 8, fixed: false, tone: 2},
      {label: '1', val: 1, max: 4, fixed: true, tone: 3},
      {label: '\\frac{1}{x^2}', val: 1 / (x * x), max: 4, fixed: false, tone: 2},
    ],
    summary:
      'Desmontando o mito: a curva cruza a própria assíntota horizontal y = 0 em x = 2, sobe até perto de 0,47 e depois volta a se colar em y = 0 por cima.',
  },
];

export default function RationalInfinityBalance({
  initialCase = 0,
  initialX = 25,
  caption,
}) {
  const [caseIdx, setCaseIdx] = useState(initialCase);
  const [xSel, setXSel] = useState(initialX);
  const uid = useId().replace(/:/g, '-');
  const duration = 3.2;
  const {ref, t, play, playing} = useAnimation({duration});

  const c = CASES[caseIdx];
  const k = playing ? ease(Math.max(0, t - 0.15) / (duration - 0.15)) : 1;
  const xTarget = xSel <= 1.5 ? 25 : xSel;
  const xNow = playing ? Number((1 + (xTarget - 1) * k).toFixed(1)) : xSel;
  const fx = c.eval(xNow);

  // -------------------------------------------------------------------------
  // Grafico esquerdo
  const GW = 340;
  const GH = 228;
  const padL = 44;
  const padR = 20;
  const padT = 24;
  const padB = 32;
  const plotW = GW - padL - padR;
  const plotH = GH - padT - padB;
  const ySpan = c.yMax - c.yMin;

  const X = (x) => padL + ((x - c.xMin) / (c.xMax - c.xMin)) * plotW;
  const Y = (y) => padT + ((c.yMax - y) / ySpan) * plotH;

  const pts = [];
  const N = 150;
  for (let i = 0; i <= N; i += 1) {
    const xv = c.xMin + ((c.xMax - c.xMin) * i) / N;
    const yv = Math.max(c.yMin - ySpan * 0.15, Math.min(c.yMax + ySpan * 0.15, c.eval(xv)));
    pts.push(`${i === 0 ? 'M' : 'L'} ${X(xv).toFixed(1)} ${Y(yv).toFixed(1)}`);
  }

  const xTicks = [10, 20, 30, 40];
  const yAxisZero = Math.min(padT + plotH, Math.max(padT, Y(0)));

  // -------------------------------------------------------------------------
  // Barras das parcelas a direita
  const TW = 265;
  const TH = 228;
  const bars = c.bars(xNow);
  const rowStart = 42;
  const rowGap = 35;
  const barLeft = 66;
  const barMaxW = 122;

  return (
    <div className={shared.wrapper} data-explorer="rational-infinity-balance">
      <figure
        className={styles.figure}
        ref={ref}
        aria-label="Limite no infinito e parcelas após dividir pelo maior grau do denominador"
      >
        <div className={styles.row}>
          <svg
            className={styles.plotSvg}
            viewBox={`0 0 ${GW} ${GH}`}
            role="img"
            aria-label="Gráfico da função racional para x crescendo"
          >
            <defs>
              <clipPath id={`rib-clip-${uid}`}>
                <rect x={padL} y={padT} width={plotW} height={plotH} />
              </clipPath>
            </defs>

            {xTicks.map((xt) => (
              <line
                key={`gx-${xt}`}
                x1={X(xt)}
                y1={padT}
                x2={X(xt)}
                y2={padT + plotH}
                stroke="var(--ifm-color-emphasis-200)"
                strokeWidth={1}
              />
            ))}
            {c.yTicks.map((yt) => (
              <line
                key={`gy-${yt}`}
                x1={padL}
                y1={Y(yt)}
                x2={padL + plotW}
                y2={Y(yt)}
                stroke="var(--ifm-color-emphasis-200)"
                strokeWidth={1}
              />
            ))}

            {/* Eixos */}
            <line
              x1={padL}
              y1={yAxisZero}
              x2={padL + plotW + 6}
              y2={yAxisZero}
              stroke="var(--ifm-color-emphasis-600)"
              strokeWidth={1.4}
            />
            <line
              x1={padL}
              y1={padT + plotH}
              x2={padL}
              y2={padT - 6}
              stroke="var(--ifm-color-emphasis-600)"
              strokeWidth={1.4}
            />

            {c.asymptote !== null && (
              <>
                <line
                  x1={padL}
                  y1={Y(c.asymptote)}
                  x2={padL + plotW}
                  y2={Y(c.asymptote)}
                  stroke="var(--mv-tone-3)"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
                {/* Com y = 0, a curva chega por cima e o nome x do eixo fica
                    na ponta da reta: o rótulo vai para baixo dela. */}
                <SvgMath
                  x={padL + plotW - 6}
                  y={c.asymptote === 0 ? Y(c.asymptote) + 12 : Y(c.asymptote) - 13}
                  math={c.asymLabel}
                  fontSize={11.5}
                  tone={3}
                  anchor="end"
                  halo
                />
              </>
            )}

            {xTicks.map((xt) => (
              <SvgMath
                key={`tx-${xt}`}
                x={X(xt)}
                y={padT + plotH + 16}
                math={String(xt)}
                fontSize={11}
              />
            ))}
            {c.yTicks.map((yt) => (
              <SvgMath
                key={`ty-${yt}`}
                x={padL - 7}
                y={Y(yt)}
                math={fmtTex(yt, 1)}
                fontSize={11}
                anchor="end"
              />
            ))}

            {/* O nome x vai depois da ponta do eixo: acima dela a curva chega
                quase rente ao eixo nos casos que tendem a 0 */}
            <SvgMath x={padL + plotW + 10} y={yAxisZero} math="x" fontSize={12.5} anchor="start" halo />
            <SvgMath x={padL + 8} y={12} math="f(x)" fontSize={12} anchor="start" />

            <g clipPath={`url(#rib-clip-${uid})`}>
              <path
                d={pts.join(' ')}
                fill="none"
                stroke="var(--mv-tone-1)"
                strokeWidth={2.4}
                strokeLinejoin="round"
              />
            </g>

            {c.crossPoint && (
              <g>
                <circle
                  cx={X(c.crossPoint[0])}
                  cy={Y(c.crossPoint[1])}
                  r={4.8}
                  fill="var(--mv-paper)"
                  stroke="var(--mv-tone-3)"
                  strokeWidth={2.2}
                />
                <SvgMath
                  x={X(c.crossPoint[0]) + 8}
                  y={Y(c.crossPoint[1]) + 17}
                  math={'\\text{cruza em } (2,\\ 0)'}
                  fontSize={11}
                  tone={3}
                  anchor="start"
                  halo
                />
              </g>
            )}

            <circle
              cx={X(xNow)}
              cy={Y(Math.max(c.yMin, Math.min(c.yMax, fx)))}
              r={5}
              fill="var(--mv-tone-2)"
              stroke="var(--mv-paper)"
              strokeWidth={1.5}
            />
          </svg>

          <svg
            className={styles.termsSvg}
            viewBox={`0 0 ${TW} ${TH}`}
            role="img"
            aria-label="Tamanho de cada parcela depois de dividir pelo maior grau do denominador"
          >
            <SvgMath
              x={TW / 2}
              y={14}
              math={`\\text{Parcelas após dividir por } ${c.divBy}`}
              fontSize={11.5}
            />

            {bars.map((b, idx) => {
              const cy = rowStart + idx * rowGap;
              const ratio = Math.min(1, Math.max(0, b.val / b.max));
              const w = b.val > 0 ? Math.max(2, ratio * barMaxW) : 0;
              return (
                <g key={b.label}>
                  <SvgMath
                    x={barLeft - 10}
                    y={cy}
                    math={b.label}
                    fontSize={12}
                    tone={b.tone}
                    anchor="end"
                    space={barLeft - 12}
                  />
                  <rect
                    x={barLeft}
                    y={cy - 9}
                    width={barMaxW}
                    height={18}
                    rx={3}
                    fill="var(--ifm-color-emphasis-100)"
                  />
                  <rect
                    x={barLeft}
                    y={cy - 9}
                    width={w}
                    height={18}
                    rx={3}
                    fill={`var(--mv-tone-${b.tone})`}
                    fillOpacity={b.fixed ? 0.3 : 0.45}
                    stroke={`var(--mv-tone-${b.tone})`}
                    strokeWidth={1.3}
                  />
                  <SvgMath
                    x={barLeft + barMaxW + 8}
                    y={cy}
                    math={fmtTex(b.val, b.val < 0.1 && b.val > 0 ? 3 : 2)}
                    fontSize={11.5}
                    tone={b.tone}
                    anchor="start"
                    space={TW - (barLeft + barMaxW + 8)}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Valor de x: <strong>{fmtTex(xNow, 1).replace('{,}', ',')}</strong> (f(x) ={' '}
            <strong>{fmtTex(fx, 3).replace('{,}', ',')}</strong>)
          </span>
          <input
            type="range"
            min={1}
            max={40}
            step={0.5}
            value={xNow}
            disabled={playing}
            onChange={(e) => setXSel(Number(e.target.value))}
            aria-label="Valor de x"
          />
        </label>
      </div>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula
            math={`\\lim_{x \\to +\\infty} ${c.origTex} = \\lim_{x \\to +\\infty} ${c.rewrittenTex} = ${c.limitTex}`}
          />
        </p>
        <p>{c.summary}</p>
      </div>

      <div className={shared.buttons}>
        {CASES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={idx === caseIdx ? styles.active : undefined}
            aria-pressed={idx === caseIdx}
            disabled={playing}
            onClick={() => {
              setCaseIdx(idx);
              if (xSel < 5) setXSel(25);
              play();
            }}
          >
            {item.btn}
          </button>
        ))}
        <button
          type="button"
          disabled={playing}
          onClick={() => {
            if (xSel < 5) setXSel(25);
            play();
          }}
        >
          Ver de novo
        </button>
      </div>
    </div>
  );
}
