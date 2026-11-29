import React, {useId, useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import styles from '../LimitSpeedometer/styles.module.css';

// Limites laterais (x -> a- e x -> a+) e existência do limite (lição 9.2).
// Três casos:
//   - 'agree': (x² - 4)/(x - 2) em x = 2 (esquerda -> 4, direita -> 4, limite = 4)
//   - 'sign': |x|/x em x = 0 (esquerda -> -1, direita -> +1, não existe)
//   - 'freight': frete T(p) em p = 50 (esquerda -> 58, direita -> 50, não existe)
// Anima dois pontos caminhando simultaneamente pela esquerda e pela direita até o alvo.

const CASES = [
  {key: 'agree', label: 'Acordo: (x² − 4)/(x − 2) em 2'},
  {key: 'sign', label: 'Salto de sinal: |x|/x em 0'},
  {key: 'freight', label: 'Frete da loja em R$ 50'},
];

const fmtTex = (val, maxDigits = 2) => {
  const r = Number(val.toFixed(maxDigits));
  const clean = Object.is(r, -0) ? 0 : r;
  return String(clean).replace('.', '{,}');
};

const fmtUi = (val, maxDigits = 2) => {
  const r = Number(val.toFixed(maxDigits));
  const clean = Object.is(r, -0) ? 0 : r;
  return String(clean).replace('-', '−').replace('.', ',');
};

// Valores em reais sempre com dois centavos: R$ 47,20, não R$ 47,2.
const fmtMoney = (val) => val.toFixed(2).replace('.', ',');

function arrowHead(x, y, dx, dy, size = 6) {
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const bx = x - ux * size;
  const by = y - uy * size;
  const nx = -uy * size * 0.5;
  const ny = ux * size * 0.5;
  return `M ${x.toFixed(1)} ${y.toFixed(1)} L ${(bx + nx).toFixed(1)} ${(by + ny).toFixed(1)} L ${(bx - nx).toFixed(1)} ${(by - ny).toFixed(1)} Z`;
}

export default function LimitSidesCompare({
  initialCase = 'agree',
  caption,
}) {
  const [caseKey, setCaseKey] = useState(initialCase);
  // Fração da distância ao alvo (de 0.05 = colado no alvo a 1 = longe do alvo)
  const [distFrac, setDistFrac] = useState(0.14);
  const uid = useId().replace(/:/g, '-');
  const duration = 3.2;
  const {ref, t: at, play, playing} = useAnimation({duration});

  // Na animação, os dois pontos partem de longe (fração 1) e caminham juntos até 0,14.
  const frac = playing ? 1 - ease(at / duration) * (1 - 0.14) : distFrac;

  const W = 440;
  const H = 272;
  const PL = 48;
  const PR = 28;
  const PT = 24;
  const PB = 34;

  // Configuração geométrica e algébrica por caso
  let cfg;
  if (caseKey === 'agree') {
    const d = Math.max(0.02, frac * 1.8);
    const xL = 2 - d;
    const xR = 2 + d;
    cfg = {
      xMin: -0.4,
      xMax: 4.4,
      yMin: -0.5,
      yMax: 6.8,
      axisAtOrigin: true,
      xTicks: [1, 2, 3, 4],
      yTicks: [2, 6],
      // A reta corta o eixo y bem no 2: sem esse número, para que o halo
      // não abra na reta um vão parecido com um buraco
      yLabelSkip: [2],
      xAxisLabel: 'x',
      yAxisLabel: 'y',
      a: 2,
      xL,
      yL: xL + 2,
      xR,
      yR: xR + 2,
      distDisplay: `${fmtUi(d, 2)}`,
      leftFormula: `\\lim_{x \\to 2^{-}} \\dfrac{x^2 - 4}{x - 2} = 4`,
      rightFormula: `\\lim_{x \\to 2^{+}} \\dfrac{x^2 - 4}{x - 2} = 4`,
      conclusionTex: '\\lim_{x \\to 2} \\dfrac{x^2 - 4}{x - 2} = 4\\ \\text{(existe: os dois lados concordam)}',
      exists: true,
      note: `À distância ${fmtUi(d, 2)} de 2: pela esquerda f(${fmtUi(xL, 2)}) = ${fmtUi(xL + 2, 2)}; pela direita f(${fmtUi(xR, 2)}) = ${fmtUi(xR + 2, 2)}. Os dois lados convergem para 4.`,
    };
  } else if (caseKey === 'sign') {
    const d = Math.max(0.02, frac * 2.4);
    const xL = -d;
    const xR = d;
    cfg = {
      xMin: -3,
      xMax: 3,
      yMin: -1.8,
      yMax: 1.8,
      axisAtOrigin: true,
      xTicks: [-2, -1, 1, 2],
      yTicks: [],
      xAxisLabel: 'x',
      yAxisLabel: 'y',
      a: 0,
      xL,
      yL: -1,
      xR,
      yR: 1,
      distDisplay: `${fmtUi(d, 2)}`,
      leftFormula: '\\lim_{x \\to 0^{-}} \\dfrac{\\lvert x \\rvert}{x} = -1',
      rightFormula: '\\lim_{x \\to 0^{+}} \\dfrac{\\lvert x \\rvert}{x} = 1',
      conclusionTex: '\\lim_{x \\to 0} \\dfrac{\\lvert x \\rvert}{x}\\ \\text{não existe } (-1 \\neq 1)',
      exists: false,
      note: `À distância ${fmtUi(d, 2)} de 0: pela esquerda g(${fmtUi(xL, 2)}) = −1; pela direita g(+${fmtUi(xR, 2)}) = +1. Cada lateral existe, mas eles apontam para alturas diferentes.`,
    };
  } else {
    const d = Math.max(0.2, frac * 20);
    const xL = 50 - d;
    const xR = 50 + d;
    cfg = {
      xMin: 25,
      xMax: 75,
      yMin: 30,
      yMax: 72,
      axisAtOrigin: false,
      xTicks: [30, 40, 50, 60, 70],
      yTicks: [35, 65],
      xAxisLabel: 'p\\ (\\text{R\\$})',
      yAxisLabel: 'T(p)',
      a: 50,
      xL,
      yL: xL + 8,
      xR,
      yR: xR,
      distDisplay: `R$ ${fmtMoney(d)}`,
      leftFormula: '\\lim_{p \\to 50^{-}} T(p) = 58',
      rightFormula: '\\lim_{p \\to 50^{+}} T(p) = 50',
      conclusionTex: '\\lim_{p \\to 50} T(p)\\ \\text{não existe } (58 \\neq 50),\\ \\text{embora } T(50) = 58',
      exists: false,
      note: `Pedidos a R$ ${fmtMoney(d)} da fronteira: um pedido de R$ ${fmtMoney(xL)} paga R$ ${fmtMoney(xL + 8)} (com frete), e um de R$ ${fmtMoney(xR)} paga R$ ${fmtMoney(xR)} (sem frete).`,
    };
  }

  const xu = (W - PL - PR) / (cfg.xMax - cfg.xMin);
  const yu = (H - PT - PB) / (cfg.yMax - cfg.yMin);
  const X = (xv) => PL + (xv - cfg.xMin) * xu;
  const Y = (yv) => PT + (cfg.yMax - yv) * yu;
  const axX = cfg.axisAtOrigin ? X(0) : PL;
  const axY = cfg.axisAtOrigin ? Y(0) : H - PB;

  return (
    <div className={shared.wrapper} data-explorer="limit-sides-compare">
      <figure
        className={styles.figure}
        ref={ref}
        aria-label="Comparação entre o limite pela esquerda e o limite pela direita"
      >
        <svg
          className={styles.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label="Dois pontos aproximando-se do ponto alvo pela esquerda e pela direita"
        >
          <defs>
            <clipPath id={`clip-${uid}`}>
              <rect x={PL} y={PT} width={W - PL - PR} height={H - PT - PB} />
            </clipPath>
          </defs>

          {cfg.xTicks.map((xv) => (
            <line
              key={`gx-${xv}`}
              x1={X(xv)}
              y1={PT}
              x2={X(xv)}
              y2={H - PB}
              stroke="var(--ifm-color-emphasis-200)"
              strokeWidth={1}
            />
          ))}
          {cfg.yTicks.map((yv) => (
            <line
              key={`gy-${yv}`}
              x1={PL}
              y1={Y(yv)}
              x2={W - PR}
              y2={Y(yv)}
              stroke="var(--ifm-color-emphasis-200)"
              strokeWidth={1}
            />
          ))}

          {/* Eixos */}
          <line
            x1={PL}
            y1={axY}
            x2={W - PR + 6}
            y2={axY}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth={1.4}
          />
          <path d={arrowHead(W - PR + 8, axY, 1, 0)} fill="var(--ifm-color-emphasis-600)" />
          <line
            x1={axX}
            y1={H - PB}
            x2={axX}
            y2={PT - 6}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth={1.4}
          />
          <path d={arrowHead(axX, PT - 8, 0, -1)} fill="var(--ifm-color-emphasis-600)" />

          {cfg.xTicks.map((xv) => (
            <SvgMath key={`lx-${xv}`} x={X(xv)} y={axY + 15} math={String(xv)} fontSize={11} />
          ))}

          {/* Desenho específico de cada caso */}
          <g clipPath={`url(#clip-${uid})`}>
            {caseKey === 'agree' && (
              <>
                <line
                  x1={X(-0.4)}
                  y1={Y(1.6)}
                  x2={X(1.94)}
                  y2={Y(3.94)}
                  stroke="var(--mv-tone-1)"
                  strokeWidth={2.8}
                />
                <line
                  x1={X(2.06)}
                  y1={Y(4.06)}
                  x2={X(4.4)}
                  y2={Y(6.4)}
                  stroke="var(--mv-tone-2)"
                  strokeWidth={2.8}
                />
                <line
                  x1={axX}
                  y1={Y(4)}
                  x2={X(2)}
                  y2={Y(4)}
                  stroke="var(--mv-tone-3)"
                  strokeWidth={1.4}
                  strokeDasharray="4 4"
                />
              </>
            )}

            {caseKey === 'sign' && (
              <>
                <line
                  x1={X(-3)}
                  y1={Y(-1)}
                  x2={X(-0.07)}
                  y2={Y(-1)}
                  stroke="var(--mv-tone-1)"
                  strokeWidth={2.8}
                />
                <line
                  x1={X(0.07)}
                  y1={Y(1)}
                  x2={X(3)}
                  y2={Y(1)}
                  stroke="var(--mv-tone-2)"
                  strokeWidth={2.8}
                />
              </>
            )}

            {caseKey === 'freight' && (
              <>
                <line
                  x1={X(25)}
                  y1={Y(33)}
                  x2={X(50)}
                  y2={Y(58)}
                  stroke="var(--mv-tone-1)"
                  strokeWidth={2.8}
                />
                <line
                  x1={X(50.6)}
                  y1={Y(50.6)}
                  x2={X(75)}
                  y2={Y(75)}
                  stroke="var(--mv-tone-2)"
                  strokeWidth={2.8}
                />
                <line
                  x1={axX}
                  y1={Y(58)}
                  x2={X(50)}
                  y2={Y(58)}
                  stroke="var(--mv-tone-1)"
                  strokeWidth={1.3}
                  strokeDasharray="4 4"
                />
                <line
                  x1={axX}
                  y1={Y(50)}
                  x2={X(50)}
                  y2={Y(50)}
                  stroke="var(--mv-tone-2)"
                  strokeWidth={1.3}
                  strokeDasharray="4 4"
                />
              </>
            )}
          </g>

          {/* Tracejados verticais dos dois viajantes, antes dos rótulos de
              fronteira, para que o halo dos rótulos fique por cima deles */}
          <line
            x1={X(cfg.xL)}
            y1={axY}
            x2={X(cfg.xL)}
            y2={Y(cfg.yL)}
            stroke="var(--mv-tone-1)"
            strokeWidth={1.2}
            strokeDasharray="3 3"
          />
          <line
            x1={X(cfg.xR)}
            y1={axY}
            x2={X(cfg.xR)}
            y2={Y(cfg.yR)}
            stroke="var(--mv-tone-2)"
            strokeWidth={1.2}
            strokeDasharray="3 3"
          />

          {/* Números do eixo y e nomes dos eixos depois das retas e dos
              tracejados: a reta do acordo corta o eixo y em 2, e o tracejado
              do frete passa pelo nome p (R$) quando o pedido chega a 70 */}
          {cfg.yTicks.filter((yv) => !cfg.yLabelSkip?.includes(yv)).map((yv) => (
            <SvgMath
              key={`ly-${yv}`}
              x={axX - 8}
              y={Y(yv)}
              math={String(yv)}
              fontSize={11}
              anchor="end"
              halo
            />
          ))}
          <SvgMath x={W - PR + 4} y={axY - 13} math={cfg.xAxisLabel} fontSize={12} anchor="end" halo />
          <SvgMath x={axX + 8} y={PT + 4} math={cfg.yAxisLabel} fontSize={12} anchor="start" halo />

          {/* Pontos e rótulos de fronteira */}
          {caseKey === 'agree' && (
            <>
              <SvgMath x={axX - 8} y={Y(4)} math="4" fontSize={12} tone={3} anchor="end" halo />
              <circle
                cx={X(2)}
                cy={Y(4)}
                r={5.8}
                fill="var(--mv-paper)"
                stroke="var(--mv-tone-3)"
                strokeWidth={2.3}
              />
              <SvgMath
                x={X(2) + 12}
                y={Y(4) + 15}
                math="\text{os dois lados} \to 4"
                fontSize={12}
                tone={3}
                anchor="start"
                halo
              />
            </>
          )}

          {caseKey === 'sign' && (
            <>
              <circle
                cx={X(0)}
                cy={Y(-1)}
                r={5.6}
                fill="var(--mv-paper)"
                stroke="var(--mv-tone-1)"
                strokeWidth={2.3}
              />
              <circle
                cx={X(0)}
                cy={Y(1)}
                r={5.6}
                fill="var(--mv-paper)"
                stroke="var(--mv-tone-2)"
                strokeWidth={2.3}
              />
              <SvgMath
                x={X(0) + 12}
                y={Y(-1)}
                math="x \to 0^{-}: -1"
                fontSize={12}
                tone={1}
                anchor="start"
                halo
              />
              <SvgMath
                x={X(0) - 12}
                y={Y(1)}
                math="x \to 0^{+}: +1"
                fontSize={12}
                tone={2}
                anchor="end"
                halo
              />
            </>
          )}

          {caseKey === 'freight' && (
            <>
              <SvgMath x={axX - 8} y={Y(58)} math="58" fontSize={12} tone={1} anchor="end" halo />
              <SvgMath x={axX - 8} y={Y(50)} math="50" fontSize={12} tone={2} anchor="end" halo />
              <circle cx={X(50)} cy={Y(58)} r={5.6} fill="var(--mv-tone-1)" />
              <circle
                cx={X(50)}
                cy={Y(50)}
                r={5.6}
                fill="var(--mv-paper)"
                stroke="var(--mv-tone-2)"
                strokeWidth={2.3}
              />
              <SvgMath
                x={X(50) - 10}
                y={Y(58) - 14}
                math="(50,\ 58)"
                fontSize={11}
                tone={1}
                anchor="end"
                halo
              />
              <SvgMath
                x={X(50) + 12}
                y={Y(50) + 14}
                math="(50,\ 50)"
                fontSize={11}
                tone={2}
                anchor="start"
                halo
              />
            </>
          )}

          {/* Dois viajantes: azul pela esquerda, laranja pela direita
              (os tracejados ficam por baixo dos rótulos, desenhados antes) */}
          <circle cx={X(cfg.xL)} cy={Y(cfg.yL)} r={5.5} fill="var(--mv-tone-1)" />
          <circle cx={X(cfg.xR)} cy={Y(cfg.yR)} r={5.5} fill="var(--mv-tone-2)" />
        </svg>

        {caption && caseKey === initialCase && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Distância até o ponto alvo: <strong>{cfg.distDisplay}</strong> (arraste para a esquerda para encostar no alvo)
          </span>
          <input
            type="range"
            min={0.02}
            max={1}
            step={0.02}
            value={Number(frac.toFixed(2))}
            disabled={playing}
            onChange={(e) => setDistFrac(Number(e.target.value))}
            aria-label="Distância dos dois lados até o ponto alvo"
          />
        </label>
      </div>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <span className={styles.c1}>Pela esquerda: </span>
          <Formula math={cfg.leftFormula} />
          {'\u2003\u2003'}
          <span className={styles.c2}>Pela direita: </span>
          <Formula math={cfg.rightFormula} />
        </p>
        <div className={cfg.exists ? styles.bannerOk : styles.bannerWarn}>
          <p className={shared.formula}>
            <Formula math={cfg.conclusionTex} />
          </p>
          <p>{cfg.note}</p>
        </div>
      </div>

      <div className={shared.buttons}>
        {CASES.map((c) => (
          <button
            key={c.key}
            type="button"
            className={caseKey === c.key ? styles.active : undefined}
            aria-pressed={caseKey === c.key}
            disabled={playing}
            onClick={() => {
              setCaseKey(c.key);
              play();
            }}
          >
            {c.label}
          </button>
        ))}
        <button type="button" onClick={() => play()} disabled={playing}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
