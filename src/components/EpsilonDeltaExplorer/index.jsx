import React, {useId, useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import styles from '../LimitSpeedometer/styles.module.css';

// Máquina de peças f(x) = 3x - 1 com alvo L = 5 em a = 2 (lição 9.2).
// O cliente escolhe a tolerância exigida na saída (eps = 0,6, 0,3 ou 0,15) e o
// aluno ajusta a tolerância da regulagem delta na entrada.
// Verde quando delta <= eps / 3 (toda a faixa vertical cabe na faixa horizontal);
// laranja nos trechos que escapam quando delta > eps / 3.

const EPS_OPTIONS = [0.6, 0.3, 0.15];

const fmtTex = (val, maxDigits = 3) => {
  const r = Number(val.toFixed(maxDigits));
  const clean = Object.is(r, -0) ? 0 : r;
  return String(clean).replace('.', '{,}');
};

const fmtUi = (val, maxDigits = 2) => {
  const r = Number(val.toFixed(maxDigits));
  const clean = Object.is(r, -0) ? 0 : r;
  return String(clean).replace('-', '−').replace('.', ',');
};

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

export default function EpsilonDeltaExplorer({
  initialEps = 0.3,
  initialDelta = 0.1,
  caption,
}) {
  const [eps, setEps] = useState(initialEps);
  const [deltaSel, setDeltaSel] = useState(initialDelta);
  const uid = useId().replace(/:/g, '-');
  const duration = 3.0;
  const {ref, t: at, play, playing} = useAnimation({duration});

  const maxValidDelta = Number((eps / 3).toFixed(4));

  // Na animação, delta começa largo (0,28) mostrando o escape laranja e vai
  // apertando até deltaSel (que por padrão é eps / 3 = 0,10, 100% aprovado!).
  const startAnimDelta = Math.max(0.28, maxValidDelta + 0.12);
  // Arredondado ao passo do deslizante (0,01): com o delta cru, o painel
  // mostrava δ = 0,25 e 3 × 0,25 = 0,76 nos quadros do meio.
  const deltaNow = playing
    ? Math.round((startAnimDelta + ease(at / duration) * (deltaSel - startAnimDelta)) * 100) / 100
    : deltaSel;

  const fits = deltaNow <= maxValidDelta + 1e-6;
  const safeHalf = Math.min(deltaNow, maxValidDelta);

  const W = 460;
  const H = 286;
  const PL = 58;
  const PR = 28;
  const PT = 24;
  const PB = 38;
  const xMin = 1.55;
  const xMax = 2.45;
  const yMin = 3.65;
  const yMax = 6.35;
  const xu = (W - PL - PR) / (xMax - xMin);
  const yu = (H - PT - PB) / (yMax - yMin);
  const X = (xv) => PL + (xv - xMin) * xu;
  const Y = (yv) => PT + (yMax - yv) * yu;
  const f = (xv) => 3 * xv - 1;

  const epsDigits = eps === 0.15 ? 2 : 1;
  const yLabelPad = eps === 0.15 ? 4 : 0;
  const narrowDelta = deltaNow < 0.08;

  return (
    <div className={shared.wrapper} data-explorer="epsilon-delta-explorer">
      <figure
        className={styles.figure}
        ref={ref}
        aria-label="Faixa de tolerância na saída e faixa de regulagem na entrada para f(x) = 3x menos 1"
      >
        <svg
          className={styles.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label="Gráfico das faixas épsilon e delta em torno do ponto (2, 5)"
        >
          <defs>
            <clipPath id={`clip-${uid}`}>
              <rect x={PL} y={PT} width={W - PL - PR} height={H - PT - PB} />
            </clipPath>
          </defs>

          <g clipPath={`url(#clip-${uid})`}>
            {/* Faixa horizontal exigida na saída: (5 - eps, 5 + eps) */}
            <rect
              x={PL}
              y={Y(5 + eps)}
              width={W - PL - PR}
              height={Y(5 - eps) - Y(5 + eps)}
              fill="var(--mv-tone-1)"
              fillOpacity={0.11}
            />
            <line
              x1={PL}
              y1={Y(5 + eps)}
              x2={W - PR}
              y2={Y(5 + eps)}
              stroke="var(--mv-tone-1)"
              strokeWidth={1.3}
              strokeDasharray="5 4"
            />
            <line
              x1={PL}
              y1={Y(5 - eps)}
              x2={W - PR}
              y2={Y(5 - eps)}
              stroke="var(--mv-tone-1)"
              strokeWidth={1.3}
              strokeDasharray="5 4"
            />

            {/* Faixa vertical de regulagem na entrada: (2 - delta, 2 + delta) */}
            <rect
              x={X(2 - deltaNow)}
              y={PT}
              width={X(2 + deltaNow) - X(2 - deltaNow)}
              height={H - PT - PB}
              fill={fits ? 'var(--mv-tone-3)' : 'var(--mv-tone-2)'}
              fillOpacity={0.11}
            />
            <line
              x1={X(2 - deltaNow)}
              y1={PT}
              x2={X(2 - deltaNow)}
              y2={H - PB}
              stroke={fits ? 'var(--mv-tone-3)' : 'var(--mv-tone-2)'}
              strokeWidth={1.4}
              strokeDasharray="5 4"
            />
            <line
              x1={X(2 + deltaNow)}
              y1={PT}
              x2={X(2 + deltaNow)}
              y2={H - PB}
              stroke={fits ? 'var(--mv-tone-3)' : 'var(--mv-tone-2)'}
              strokeWidth={1.4}
              strokeDasharray="5 4"
            />

            {/* Guias centrais de x = 2 e y = 5 */}
            <line
              x1={X(2)}
              y1={PT}
              x2={X(2)}
              y2={H - PB}
              stroke="var(--mv-guide)"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            <line
              x1={PL}
              y1={Y(5)}
              x2={W - PR}
              y2={Y(5)}
              stroke="var(--mv-guide)"
              strokeWidth={1}
              strokeDasharray="3 3"
            />

            {/* Reta base f(x) = 3x - 1 */}
            <line
              x1={X(xMin)}
              y1={Y(f(xMin))}
              x2={X(xMax)}
              y2={Y(f(xMax))}
              stroke="var(--mv-tone-1)"
              strokeWidth={2}
              opacity={0.5}
            />

            {/* Trecho aprovado em verde: dentro de delta E dentro de eps */}
            <line
              x1={X(2 - safeHalf)}
              y1={Y(f(2 - safeHalf))}
              x2={X(2 + safeHalf)}
              y2={Y(f(2 + safeHalf))}
              stroke="var(--mv-tone-3)"
              strokeWidth={4.4}
            />

            {/* Trechos em laranja que escapam da faixa eps quando delta > eps / 3 */}
            {!fits && (
              <>
                <line
                  x1={X(2 - deltaNow)}
                  y1={Y(f(2 - deltaNow))}
                  x2={X(2 - maxValidDelta)}
                  y2={Y(f(2 - maxValidDelta))}
                  stroke="var(--mv-tone-2)"
                  strokeWidth={4.8}
                />
                <line
                  x1={X(2 + maxValidDelta)}
                  y1={Y(f(2 + maxValidDelta))}
                  x2={X(2 + deltaNow)}
                  y2={Y(f(2 + deltaNow))}
                  stroke="var(--mv-tone-2)"
                  strokeWidth={4.8}
                />
                <circle
                  cx={X(2 - deltaNow)}
                  cy={Y(f(2 - deltaNow))}
                  r={4.5}
                  fill="var(--mv-tone-2)"
                />
                <circle
                  cx={X(2 + deltaNow)}
                  cy={Y(f(2 + deltaNow))}
                  r={4.5}
                  fill="var(--mv-tone-2)"
                />
              </>
            )}

            {/* Bola vazia em (2, 5): x != 2 */}
            <circle
              cx={X(2)}
              cy={Y(5)}
              r={5.8}
              fill="var(--mv-paper)"
              stroke="var(--mv-tone-3)"
              strokeWidth={2.3}
            />
          </g>

          {/* Moldura dos eixos */}
          <line
            x1={PL}
            y1={H - PB}
            x2={W - PR + 6}
            y2={H - PB}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth={1.4}
          />
          <path d={arrowHead(W - PR + 8, H - PB, 1, 0)} fill="var(--ifm-color-emphasis-600)" />
          <line
            x1={PL}
            y1={H - PB}
            x2={PL}
            y2={PT - 6}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth={1.4}
          />
          <path d={arrowHead(PL, PT - 8, 0, -1)} fill="var(--ifm-color-emphasis-600)" />

          {/* Rótulos do eixo vertical: 5 - eps, 5, 5 + eps */}
          <SvgMath
            x={PL - 7}
            y={Y(5 + eps) - yLabelPad}
            math={fmtTex(5 + eps, epsDigits)}
            fontSize={11}
            tone={1}
            anchor="end"
            halo
          />
          <SvgMath
            x={PL - 7}
            y={Y(5)}
            math="5"
            fontSize={12}
            anchor="end"
            halo
          />
          <SvgMath
            x={PL - 7}
            y={Y(5 - eps) + yLabelPad}
            math={fmtTex(5 - eps, epsDigits)}
            fontSize={11}
            tone={1}
            anchor="end"
            halo
          />

          {/* Rótulos do eixo horizontal: 2 - delta, 2 (bola aberta), 2 + delta */}
          <circle
            cx={X(2)}
            cy={H - PB}
            r={4}
            fill="var(--mv-paper)"
            stroke="var(--ifm-color-emphasis-700)"
            strokeWidth={1.8}
          />
          <SvgMath x={X(2)} y={H - PB + 16} math="2" fontSize={12} halo />
          <SvgMath
            x={narrowDelta ? X(2 - deltaNow) - 4 : X(2 - deltaNow)}
            y={H - PB + 16}
            math={fmtTex(2 - deltaNow, 2)}
            fontSize={11}
            tone={fits ? 3 : 2}
            anchor={narrowDelta ? 'end' : 'middle'}
            halo
          />
          <SvgMath
            x={narrowDelta ? X(2 + deltaNow) + 4 : X(2 + deltaNow)}
            y={H - PB + 16}
            math={fmtTex(2 + deltaNow, 2)}
            fontSize={11}
            tone={fits ? 3 : 2}
            anchor={narrowDelta ? 'start' : 'middle'}
            halo
          />

          <SvgMath x={W - PR + 4} y={H - PB - 12} math="x" fontSize={12} anchor="end" halo />
          <SvgMath x={PL + 8} y={PT + 4} math="f(x)=3x-1" fontSize={12} anchor="start" tone={1} halo />

          {/* Rótulo de status dentro da área livre do gráfico (canto superior esquerdo) */}
          <SvgMath
            x={PL + 12}
            y={PT + 28}
            math={`\\varepsilon = ${fmtTex(eps, epsDigits)}`}
            fontSize={12}
            tone={1}
            anchor="start"
            halo
          />
          <SvgMath
            x={W - PR - 10}
            y={H - PB - 22}
            math={
              fits
                ? `\\delta = ${fmtTex(deltaNow, 2)}\\ \\text{(cabe!)}`
                : `\\delta = ${fmtTex(deltaNow, 2)}\\ \\text{(escapa!)}`
            }
            fontSize={12}
            tone={fits ? 3 : 2}
            anchor="end"
            halo
          />
        </svg>

        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Regulagem na entrada: <strong>δ = {fmtUi(deltaNow, 2)}</strong>{' '}
            (máximo permitido para este ε: δ = {fmtUi(maxValidDelta, 2)})
          </span>
          <input
            type="range"
            min={0.02}
            max={0.35}
            step={0.01}
            value={Number(deltaNow.toFixed(2))}
            disabled={playing}
            onChange={(e) => setDeltaSel(Number(e.target.value))}
            aria-label="Tolerância delta na entrada"
          />
        </label>
      </div>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula
            math={`\\text{Exigência na peça: } \\lvert f(x) - 5 \\rvert < ${fmtTex(eps, epsDigits)} \\iff 3\\lvert x - 2 \\rvert < ${fmtTex(eps, epsDigits)} \\iff \\lvert x - 2 \\rvert < ${fmtTex(maxValidDelta, 2)}`}
          />
        </p>
        <div className={fits ? styles.bannerOk : styles.bannerWarn}>
          <p className={shared.formula}>
            <Formula
              math={`0 < \\lvert x - 2 \\rvert < ${fmtTex(deltaNow, 2)} \\implies \\lvert f(x) - 5 \\rvert < 3 \\times ${fmtTex(deltaNow, 2)} = ${fmtTex(3 * deltaNow, 2)}`}
            />
          </p>
          <p>
            {fits
              ? `Aprovado: toda entrada x na faixa ]${fmtUi(2 - deltaNow, 2)}; ${fmtUi(2 + deltaNow, 2)}[, exceto x = 2, produz peça entre ${fmtUi(5 - 3 * deltaNow, 2)} e ${fmtUi(5 + 3 * deltaNow, 2)}, dentro da faixa exigida ]${fmtUi(5 - eps, epsDigits)}; ${fmtUi(5 + eps, epsDigits)}[.`
              : `Reprovado: a regulagem δ = ${fmtUi(deltaNow, 2)} é larga demais. Uma entrada como x = ${fmtUi(2 + deltaNow - 0.01, 2)} está dentro de δ, mas produz f(x) = ${fmtUi(f(2 + deltaNow - 0.01), 2)}, fora da faixa ]${fmtUi(5 - eps, epsDigits)}; ${fmtUi(5 + eps, epsDigits)}[. Aperte δ para ${fmtUi(maxValidDelta, 2)} ou menos!`}
          </p>
        </div>
      </div>

      <div className={shared.buttons}>
        {EPS_OPTIONS.map((ev) => (
          <button
            key={`eps-${ev}`}
            type="button"
            className={Math.abs(eps - ev) < 1e-6 ? styles.active : undefined}
            aria-pressed={Math.abs(eps - ev) < 1e-6}
            disabled={playing}
            onClick={() => {
              setEps(ev);
            }}
          >
            Exigir ε = {fmtUi(ev, ev === 0.15 ? 2 : 1)}
          </button>
        ))}
        <button
          type="button"
          disabled={playing}
          onClick={() => setDeltaSel(maxValidDelta)}
        >
          Usar δ = ε/3 ({fmtUi(maxValidDelta, 2)})
        </button>
        <button
          type="button"
          onClick={() => {
            setDeltaSel(maxValidDelta);
            play();
          }}
          disabled={playing}
        >
          Ver de novo
        </button>
      </div>
    </div>
  );
}
