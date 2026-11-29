import React, {useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import styles from './styles.module.css';

// Substituição direta e propriedades do limite:
// compara os casos em que as leis atravessam a expressão (polinômio, quociente
// com M != 0, inclusive com numerador zero) contra o contraexemplo M = 0, em que
// a lei do quociente não pode ser aplicada diretamente.

const fmt = (v, digits = 3) => {
  const r = Number(v.toFixed(digits));
  const clean = Object.is(r, -0) ? 0 : r;
  return String(clean).replace('.', '{,}');
};

const CASES = [
  {
    id: 'poly',
    button: 'Polinômio: x² + 2x (x → 3)',
    a: 3,
    exprTex: 'x^2 + 2x',
    topPartTex: '\\lim_{x \\to 3} x^2 = 9',
    botPartTex: '\\lim_{x \\to 3} 2x = 6',
    gateTex: '\\text{soma e potência}',
    verdictTex: '9 + 6 = 15',
    allowed: true,
    chainTex:
      '\\lim_{x \\to 3}(x^2 + 2x) = \\left(\\lim_{x \\to 3} x\\right)^2 + 2\\lim_{x \\to 3} x = 3^2 + 2 \\times 3 = 15',
    explain:
      'Polinômios usam apenas soma, constante e potência: o limite atravessa cada peça sem nenhuma restrição e coincide com o valor no ponto.',
    fn: (x) => x * x + 2 * x,
    xMin: 1.4,
    xMax: 4.4,
    yMin: 4,
    yMax: 28,
    xTicks: [2, 3, 4],
    yTicks: [10, 15, 20],
    targetY: 15,
    hole: false,
  },
  {
    id: 'quot-ok',
    button: 'Quociente válido: (x+1)/(x−1) (x → 2)',
    a: 2,
    exprTex: '\\frac{x + 1}{x - 1}',
    topPartTex: 'L = \\lim_{x \\to 2}(x+1) = 3',
    botPartTex: 'M = \\lim_{x \\to 2}(x-1) = 1',
    gateTex: 'M = 1 \\neq 0',
    verdictTex: '\\frac{L}{M} = \\frac{3}{1} = 3',
    allowed: true,
    chainTex:
      '\\lim_{x \\to 2}\\frac{x+1}{x-1} = \\frac{\\lim_{x \\to 2}(x+1)}{\\lim_{x \\to 2}(x-1)} = \\frac{3}{1} = 3',
    explain:
      'O denominador tende a M = 1, diferente de zero. A condição da propriedade do quociente é cumprida e a substituição direta entrega 3.',
    fn: (x) => (x + 1) / (x - 1),
    xMin: 1.25,
    xMax: 3.4,
    yMin: 0,
    yMax: 9,
    xTicks: [1.5, 2, 3],
    yTicks: [3, 6, 8],
    targetY: 3,
    hole: false,
  },
  {
    id: 'num-zero',
    button: 'Só numerador zera: (x²−9)/(x+3) (x → 3)',
    a: 3,
    exprTex: '\\frac{x^2 - 9}{x + 3}',
    topPartTex: 'L = \\lim_{x \\to 3}(x^2-9) = 0',
    botPartTex: 'M = \\lim_{x \\to 3}(x+3) = 6',
    gateTex: 'M = 6 \\neq 0',
    verdictTex: '\\frac{L}{M} = \\frac{0}{6} = 0',
    allowed: true,
    chainTex:
      '\\lim_{x \\to 3}\\frac{x^2-9}{x+3} = \\frac{3^2 - 9}{3 + 3} = \\frac{0}{6} = 0',
    explain:
      'Zero no numerador com 6 no denominador não é indeterminação: zero dividido por seis vale zero, e a substituição direta já resolve.',
    fn: (x) => (x * x - 9) / (x + 3),
    xMin: 1.2,
    xMax: 4.6,
    yMin: -2.2,
    yMax: 2.2,
    xTicks: [2, 3, 4],
    yTicks: [-1, 1, 2],
    targetY: 0,
    hole: false,
  },
  {
    id: 'counter',
    button: 'Contraexemplo (M = 0): (x²−4)/(x−2) (x → 2)',
    a: 2,
    exprTex: '\\frac{x^2 - 4}{x - 2}',
    topPartTex: 'L = \\lim_{x \\to 2}(x^2-4) = 0',
    botPartTex: 'M = \\lim_{x \\to 2}(x-2) = 0',
    gateTex: 'M = 0\\text{ (falha!)}',
    verdictTex: '\\text{lei bloqueada}',
    allowed: false,
    chainTex:
      '\\lim_{x \\to 2}(x - 2) = 0 \\implies \\text{a lei do quociente não se aplica diretamente}',
    explain:
      'Como M = 0, a propriedade do quociente não pode dividir L por M. O limite existe no gráfico (altura 4 no buraco), mas exige reescrever antes de substituir.',
    fn: (x) => x + 2,
    xMin: 0.4,
    xMax: 3.6,
    yMin: 1.5,
    yMax: 6.2,
    xTicks: [1, 2, 3],
    yTicks: [3, 4, 5],
    targetY: 4,
    hole: true,
  },
];

export default function LimitDirectAndLaws({initial = 1, caption}) {
  const [idx, setIdx] = useState(initial);
  const [delta, setDelta] = useState(0.15);
  const duration = 2.6;
  const {ref, t, play, playing} = useAnimation({duration});

  const item = CASES[idx];
  const s1 = stage(t, 0.1, 0.85);
  const s2 = stage(t, 0.9, 1.65);
  const s3 = stage(t, 1.7, 2.45);

  const xProbe = item.a + delta;
  const atPoint = Math.abs(delta) < 1e-6;
  const yProbe = atPoint && item.hole ? null : item.fn(xProbe);

  // Gráfico à esquerda
  const GW = 248;
  const GH = 216;
  const PAD_L = 38;
  const PAD_R = 20;
  const PAD_T = 26;
  const PAD_B = 32;
  const plotW = GW - PAD_L - PAD_R;
  const plotH = GH - PAD_T - PAD_B;

  const X = (v) => PAD_L + ((v - item.xMin) / (item.xMax - item.xMin)) * plotW;
  const Y = (v) => PAD_T + ((item.yMax - v) / (item.yMax - item.yMin)) * plotH;
  const axisY = Math.min(Math.max(Y(0), PAD_T), GH - PAD_B);

  const sampleCurve = (a, b) => {
    const N = 70;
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

  // Diagrama da lei à direita
  const DW = 276;
  const DH = 216;
  const statusTone = item.allowed ? 3 : 2;
  const statusVar = `var(--mv-tone-${statusTone})`;

  return (
    <div className={shared.wrapper} data-explorer="limit-direct-and-laws">
      <figure ref={ref} className={styles.figure}>
        <div className={styles.row}>
          <svg
            className={styles.svg}
            viewBox={`0 0 ${GW} ${GH}`}
            style={{maxWidth: `${GW}px`}}
            role="img"
            aria-label={`Gráfico de ${item.button}`}
          >
            {item.xTicks.map((xv) => (
              <line
                key={`gx-${xv}`}
                x1={X(xv)}
                y1={PAD_T}
                x2={X(xv)}
                y2={GH - PAD_B}
                stroke="var(--ifm-color-emphasis-200)"
                strokeWidth={1}
              />
            ))}
            {item.yTicks.map((yv) => (
              <line
                key={`gy-${yv}`}
                x1={PAD_L}
                y1={Y(yv)}
                x2={GW - PAD_R}
                y2={Y(yv)}
                stroke="var(--ifm-color-emphasis-200)"
                strokeWidth={1}
              />
            ))}
            <line
              x1={PAD_L - 4}
              y1={axisY}
              x2={GW - PAD_R + 6}
              y2={axisY}
              stroke="var(--ifm-color-emphasis-600)"
              strokeWidth={1.4}
            />
            <line
              x1={PAD_L}
              y1={GH - PAD_B + 4}
              x2={PAD_L}
              y2={PAD_T - 6}
              stroke="var(--ifm-color-emphasis-600)"
              strokeWidth={1.4}
            />
            {item.xTicks.map((xv) => (
              <SvgMath
                key={`tx-${xv}`}
                x={X(xv)}
                y={GH - PAD_B + 15}
                math={fmt(xv, 1)}
                fontSize={11}
                halo
              />
            ))}
            {item.yTicks.map((yv) => (
              <SvgMath
                key={`ty-${yv}`}
                x={PAD_L - 7}
                y={Y(yv)}
                math={String(yv)}
                anchor="end"
                space={PAD_L - 8}
                fontSize={11}
                halo
              />
            ))}

            {item.hole ? (
              <>
                <path
                  d={sampleCurve(item.xMin, item.a - 0.08)}
                  fill="none"
                  stroke="var(--mv-tone-1)"
                  strokeWidth={2.5}
                />
                <path
                  d={sampleCurve(item.a + 0.08, item.xMax)}
                  fill="none"
                  stroke="var(--mv-tone-1)"
                  strokeWidth={2.5}
                />
              </>
            ) : (
              <path
                d={sampleCurve(item.xMin, item.xMax)}
                fill="none"
                stroke="var(--mv-tone-1)"
                strokeWidth={2.5}
              />
            )}

            {/* Ponto no alvo x = a */}
            {item.hole ? (
              <circle
                cx={X(item.a)}
                cy={Y(item.targetY)}
                r={5.5}
                fill="var(--mv-paper)"
                stroke="var(--mv-tone-2)"
                strokeWidth={2.4}
              />
            ) : (
              <circle
                cx={X(item.a)}
                cy={Y(item.targetY)}
                r={5.5}
                fill="var(--mv-tone-3)"
              />
            )}

            {/* Rótulo acima do ponto, do lado em que a curva fica mais baixa
                que ele: a guia tracejada do ponto de teste nunca o atravessa. */}
            <SvgMath
              x={X(item.a) + (item.id === 'quot-ok' ? 32 : -32)}
              y={Y(item.targetY) - 18}
              math={`(${item.a},\\ ${item.targetY})`}
              fontSize={11}
              tone={item.hole ? 2 : 3}
              halo
            />

            {/* Ponto de teste xProbe */}
            {yProbe !== null && (
              <>
                <line
                  x1={X(xProbe)}
                  y1={GH - PAD_B}
                  x2={X(xProbe)}
                  y2={Y(yProbe)}
                  stroke="var(--mv-guide)"
                  strokeWidth={1.2}
                  strokeDasharray="4 3"
                />
                <circle
                  cx={X(xProbe)}
                  cy={Y(yProbe)}
                  r={4.5}
                  fill="var(--mv-tone-1)"
                  stroke="var(--mv-paper)"
                  strokeWidth={1.3}
                />
              </>
            )}
          </svg>

          {/* Fluxo das propriedades do limite */}
          <svg
            className={styles.svg}
            viewBox={`0 0 ${DW} ${DH}`}
            style={{maxWidth: `${DW}px`}}
            role="img"
            aria-label="Verificação da propriedade do limite"
          >
            {/* Peças separadas */}
            <g opacity={s1}>
              <rect
                x={14}
                y={12}
                width={248}
                height={38}
                rx={6}
                fill="var(--mv-tone-1)"
                fillOpacity={0.1}
                stroke="var(--mv-tone-1)"
                strokeWidth={1.4}
              />
              <SvgMath x={138} y={31} math={item.topPartTex} fontSize={13} tone={1} />

              <rect
                x={14}
                y={58}
                width={248}
                height={38}
                rx={6}
                fill={item.allowed ? 'var(--mv-tone-1)' : 'var(--mv-tone-2)'}
                fillOpacity={0.1}
                stroke={item.allowed ? 'var(--mv-tone-1)' : 'var(--mv-tone-2)'}
                strokeWidth={1.4}
              />
              <SvgMath
                x={138}
                y={77}
                math={item.botPartTex}
                fontSize={13}
                tone={item.allowed ? 1 : 2}
              />
            </g>

            {/* Portão da condição */}
            <g opacity={s2}>
              <line
                x1={138}
                y1={96}
                x2={138}
                y2={114}
                stroke="var(--ifm-color-emphasis-500)"
                strokeWidth={1.4}
              />
              <rect
                x={36}
                y={114}
                width={204}
                height={34}
                rx={17}
                fill={statusVar}
                fillOpacity={0.14}
                stroke={statusVar}
                strokeWidth={1.6}
              />
              <SvgMath
                x={138}
                y={131}
                math={item.gateTex}
                fontSize={12}
                tone={statusTone}
              />
            </g>

            {/* Resultado final */}
            <g opacity={s3}>
              <line
                x1={138}
                y1={148}
                x2={138}
                y2={166}
                stroke="var(--ifm-color-emphasis-500)"
                strokeWidth={1.4}
              />
              <rect
                x={20}
                y={166}
                width={236}
                height={40}
                rx={7}
                fill={statusVar}
                fillOpacity={0.16}
                stroke={statusVar}
                strokeWidth={1.8}
              />
              <SvgMath
                x={138}
                y={186}
                math={item.verdictTex}
                fontSize={14}
                tone={statusTone}
              />
            </g>
          </svg>
        </div>

        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Testar entrada perto de <Formula math={`a = ${item.a}`} />:{' '}
            <Formula math={`x = ${fmt(xProbe, 2)}`} />
          </span>
          <input
            type="range"
            min={-0.4}
            max={0.4}
            step={0.05}
            value={delta}
            onChange={(e) => setDelta(Number(e.target.value))}
            aria-label="Desvio em torno do ponto a"
          />
        </label>
      </div>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={item.chainTex} />{' '}
          <span className={item.allowed ? styles.okTag : styles.blockTag}>
            {item.allowed ? 'substituição direta vale' : 'exige reescrita'}
          </span>
        </p>
        <p className={shared.formula}>
          Em <Formula math={`x = ${fmt(xProbe, 2)}`} />, a expressão vale:{' '}
          {yProbe === null ? (
            <strong>não existe (divisão por zero em x = 2)</strong>
          ) : (
            <Formula math={fmt(yProbe, 4)} />
          )}
        </p>
        <p>{item.explain}</p>
      </div>

      <div className={shared.buttons}>
        {CASES.map((c, j) => (
          <button
            key={c.id}
            type="button"
            className={j === idx ? styles.activeBtn : undefined}
            aria-pressed={j === idx}
            onClick={() => {
              setIdx(j);
              setDelta(0.15);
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
