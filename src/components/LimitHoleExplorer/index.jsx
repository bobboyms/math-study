import React, {useId, useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import styles from '../LimitSpeedometer/styles.module.css';

// O limite olha a vizinhança e não depende de f(a) (lição 9.2).
// Desenha f(x) = (x² - 4)/(x - 2) perto de x = 2 com deslizante de x e 3 botões
// para o que acontece exatamente em x = 2:
//   - 'hole': sem valor em 2 (buraco vazio em (2, 4))
//   - 'moved': redefinida com f(2) = 7 (buraco em (2, 4) e bola cheia em (2, 7))
//   - 'filled': tapada com f(2) = 4 (bola cheia em (2, 4))
// No modo 'compare', compara f(x) = (x² - 4)/(x - 2) com g(x) = x + 2 lado a lado.

const CASES = [
  {key: 'hole', label: 'Sem valor em x = 2'},
  {key: 'moved', label: 'Redefinida: f(2) = 7'},
  {key: 'filled', label: 'Tapada: f(2) = 4'},
];

const QUICK_X = [1.9, 1.99, 2, 2.01, 2.1];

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

export default function LimitHoleExplorer({
  mode = 'neighbors',
  initialCase = 'hole',
  initialX = 1.6,
  caption,
}) {
  const compareMode = mode === 'compare';
  const [pointCase, setPointCase] = useState(initialCase);
  const [xSel, setXSel] = useState(initialX);
  const uid = useId().replace(/:/g, '-');
  const duration = 3.2;
  const {ref, t: at, play, playing} = useAnimation({duration});

  // Na animação, x passeia pela esquerda até perto de 2 e depois pela direita.
  let xNow = xSel;
  if (playing) {
    if (at < 1.5) {
      const k = ease(at / 1.5);
      xNow = 0.4 + k * (1.92 - 0.4);
    } else if (at < 2.9) {
      const k = ease((at - 1.5) / 1.4);
      xNow = 3.6 - k * (3.6 - 2.08);
    } else {
      const k = ease((at - 2.9) / 0.3);
      xNow = 2.08 + k * (xSel - 2.08);
    }
  }

  const activeCase = compareMode ? 'hole' : pointCase;
  const atTwo = Math.abs(xNow - 2) < 1e-6;
  const yLine = xNow + 2;

  const W = 440;
  const H = 276;
  const PL = 42;
  const PR = 28;
  const PT = 22;
  const PB = 30;
  const xMin = -0.4;
  const xMax = 4.4;
  const yMin = -0.6;
  const yMax = 7.8;
  const xu = (W - PL - PR) / (xMax - xMin);
  const yu = (H - PT - PB) / (yMax - yMin);
  const X = (xv) => PL + (xv - xMin) * xu;
  const Y = (yv) => PT + (yMax - yv) * yu;

  let yCurrent = yLine;
  let hasPoint = true;
  if (atTwo) {
    if (activeCase === 'hole') hasPoint = false;
    else if (activeCase === 'moved') yCurrent = 7;
    else yCurrent = 4;
  }

  // "f(2) não existe", e não "f(2) = não existe": a igualdade pede um número.
  const fAtTwoTex =
    activeCase === 'hole'
      ? 'f(2)\\ \\text{não existe}'
      : activeCase === 'moved'
        ? 'f(2) = 7'
        : 'f(2) = 4';

  return (
    <div className={shared.wrapper} data-explorer="limit-hole-explorer">
      <figure
        className={styles.figure}
        ref={ref}
        aria-label="Gráfico de (x ao quadrado menos 4) dividido por (x menos 2) perto de x = 2"
      >
        <svg
          className={styles.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label="Vizinhança de x = 2 apontando para a altura 4"
        >
          <defs>
            <clipPath id={`clip-${uid}`}>
              <rect x={PL} y={PT} width={W - PL - PR} height={H - PT - PB} />
            </clipPath>
          </defs>

          {[1, 2, 3, 4].map((xv) => (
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
          {[2, 4, 6, 7].map((yv) => (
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

          {/* Guias do alvo (2, 4) */}
          <line
            x1={X(2)}
            y1={Y(0)}
            x2={X(2)}
            y2={Y(4)}
            stroke="var(--mv-tone-3)"
            strokeWidth={1.4}
            strokeDasharray="4 4"
          />
          <line
            x1={X(0)}
            y1={Y(4)}
            x2={X(2)}
            y2={Y(4)}
            stroke="var(--mv-tone-3)"
            strokeWidth={1.4}
            strokeDasharray="4 4"
          />

          {/* Eixos */}
          <line
            x1={PL}
            y1={Y(0)}
            x2={W - PR + 6}
            y2={Y(0)}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth={1.4}
          />
          <path d={arrowHead(W - PR + 8, Y(0), 1, 0)} fill="var(--ifm-color-emphasis-600)" />
          <line
            x1={X(0)}
            y1={H - PB}
            x2={X(0)}
            y2={PT - 6}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth={1.4}
          />
          <path d={arrowHead(X(0), PT - 8, 0, -1)} fill="var(--ifm-color-emphasis-600)" />

          {[1, 2, 3, 4].map((xv) => (
            <SvgMath key={`lx-${xv}`} x={X(xv)} y={Y(0) + 15} math={String(xv)} fontSize={11} />
          ))}
          {/* Sem o número 2: a reta corta o eixo y bem em cima dele, e o halo
              abria na reta um vão que parecia um buraco */}
          {[6, 7].map((yv) => (
            <SvgMath
              key={`ly-${yv}`}
              x={X(0) - 8}
              y={Y(yv)}
              math={String(yv)}
              fontSize={11}
              anchor="end"
            />
          ))}
          <SvgMath
            x={X(0) - 8}
            y={Y(4)}
            math="4"
            fontSize={12}
            tone={3}
            anchor="end"
            halo
          />
          <SvgMath x={W - PR + 4} y={Y(0) - 12} math="x" fontSize={12} anchor="end" halo />
          <SvgMath x={X(0) + 8} y={PT + 4} math="y" fontSize={12} anchor="start" halo />

          {/* Reta y = x + 2 */}
          <g clipPath={`url(#clip-${uid})`}>
            {compareMode && (
              <line
                x1={X(xMin)}
                y1={Y(xMin + 2)}
                x2={X(xMax)}
                y2={Y(xMax + 2)}
                stroke="var(--mv-tone-3)"
                strokeWidth={5}
                opacity={0.28}
              />
            )}
            <line
              x1={X(xMin)}
              y1={Y(xMin + 2)}
              x2={X(1.94)}
              y2={Y(3.94)}
              stroke="var(--mv-tone-1)"
              strokeWidth={2.6}
            />
            <line
              x1={X(2.06)}
              y1={Y(4.06)}
              x2={X(xMax)}
              y2={Y(xMax + 2)}
              stroke="var(--mv-tone-1)"
              strokeWidth={2.6}
            />
          </g>

          {/* Ponto atual escolhido pelo deslizante */}
          {hasPoint ? (
            <>
              <line
                x1={X(xNow)}
                y1={Y(0)}
                x2={X(xNow)}
                y2={Y(yCurrent)}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.3}
                strokeDasharray="3 3"
              />
              <line
                x1={X(0)}
                y1={Y(yCurrent)}
                x2={X(xNow)}
                y2={Y(yCurrent)}
                stroke="var(--mv-tone-2)"
                strokeWidth={1.3}
                strokeDasharray="3 3"
              />
              <circle cx={X(xNow)} cy={Y(yCurrent)} r={5.2} fill="var(--mv-tone-2)" />
            </>
          ) : (
            <line
              x1={X(2)}
              y1={Y(0)}
              x2={X(2)}
              y2={Y(4)}
              stroke="var(--mv-tone-2)"
              strokeWidth={1.8}
              strokeDasharray="3 3"
            />
          )}

          {/* O que acontece exatamente em x = 2 */}
          {activeCase === 'filled' ? (
            <>
              <circle cx={X(2)} cy={Y(4)} r={5.6} fill="var(--mv-tone-3)" />
              <SvgMath
                x={X(2) + 12}
                y={Y(4) + 15}
                math="f(2)=4"
                fontSize={12}
                tone={3}
                anchor="start"
                halo
              />
            </>
          ) : (
            <>
              <circle
                cx={X(2)}
                cy={Y(4)}
                r={5.8}
                fill="var(--mv-paper)"
                stroke="var(--mv-tone-1)"
                strokeWidth={2.3}
              />
              <SvgMath
                x={X(2) + 12}
                y={Y(4) + 15}
                math="\text{vizinhos} \to 4"
                fontSize={12}
                tone={3}
                anchor="start"
                halo
              />
            </>
          )}

          {activeCase === 'moved' && (
            <>
              <circle cx={X(2)} cy={Y(7)} r={5.6} fill="var(--mv-tone-2)" />
              <SvgMath
                x={X(2) + 12}
                y={Y(7)}
                math="(2,\ 7):\ f(2)=7"
                fontSize={12}
                tone={2}
                anchor="start"
                halo
              />
            </>
          )}

          {compareMode && (
            <SvgMath
              x={X(2.9)}
              y={Y(6.7)}
              math="g(x)=x+2\ \text{(sem buraco)}"
              fontSize={11}
              tone={3}
              anchor="middle"
              halo
            />
          )}
        </svg>

        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Entrada <strong>x = {fmtUi(xNow, Math.abs(xNow - 2) > 0 && Math.abs(xNow - 2) < 0.05 ? 2 : 2)}</strong>
            {atTwo ? ' (exatamente no ponto 2)' : ' (vizinho de 2)'}
          </span>
          <input
            type="range"
            min={0}
            max={4}
            step={0.01}
            value={Number(xNow.toFixed(2))}
            disabled={playing}
            onChange={(e) => setXSel(Number(e.target.value))}
            aria-label="Valor de x perto de 2"
          />
        </label>
      </div>

      <div className={shared.readout} aria-live="polite">
        {compareMode ? (
          <>
            <p className={shared.formula}>
              <span className={styles.c1}>Fração original: </span>
              <Formula
                math={
                  atTwo
                    ? 'f(2) = \\dfrac{2^2 - 4}{2 - 2} = \\dfrac{0}{0}\\ \\text{(não existe)}'
                    : `f(${fmtTex(xNow, 2)}) = \\dfrac{${fmtTex(xNow, 2)}^2 - 4}{${fmtTex(xNow, 2)} - 2} = ${fmtTex(yLine, 2)}`
                }
              />
            </p>
            <p className={shared.formula}>
              <span className={styles.c3}>Forma simplificada: </span>
              <Formula math={`g(${fmtTex(xNow, 2)}) = ${fmtTex(xNow, 2)} + 2 = ${fmtTex(yLine, 2)}`} />
            </p>
            <p>
              {atTwo
                ? 'Em x = 2 as duas funções diferem: f(2) não existe e g(2) = 4. Mas o limite ignora x = 2 e olha somente os vizinhos, então os dois limites valem 4.'
                : 'Para todo x diferente de 2, cancelar (x − 2) é dividir por um número não nulo: f(x) e g(x) entregam exatamente o mesmo valor.'}
            </p>
          </>
        ) : (
          <>
            <p className={shared.formula}>
              <Formula
                math={
                  atTwo
                    ? `\\text{Em } x = 2:\\quad ${fAtTwoTex}`
                    : `\\text{Vizinho } x = ${fmtTex(xNow, 2)}:\\quad f(${fmtTex(xNow, 2)}) = ${fmtTex(yCurrent, 2)}`
                }
              />
            </p>
            <p className={shared.formula}>
              <span className={styles.c3}>Limite nos três casos: </span>
              <Formula math={`\\lim_{x \\to 2} f(x) = 4,\\qquad ${fAtTwoTex}`} />
            </p>
            <p>
              {activeCase === 'hole' &&
                'Sem valor em x = 2: há um buraco em (2, 4), mas todos os vizinhos apontam para 4. O limite existe e vale 4.'}
              {activeCase === 'moved' &&
                'Ponto fora do lugar: f(2) vale 7, mas qualquer vizinho perto de 2 continua perto da altura 4. Mudar f(2) não mudou o limite.'}
              {activeCase === 'filled' &&
                'Buraco tapado: agora f(2) = 4 coincide com o limite 4. A reta fica sem interrupção (contínua em x = 2).'}
            </p>
          </>
        )}
      </div>

      <div className={shared.buttons}>
        {!compareMode &&
          CASES.map((c) => (
            <button
              key={c.key}
              type="button"
              className={pointCase === c.key ? styles.active : undefined}
              aria-pressed={pointCase === c.key}
              disabled={playing}
              onClick={() => setPointCase(c.key)}
            >
              {c.label}
            </button>
          ))}
        {QUICK_X.map((xv) => (
          <button
            key={`qx-${xv}`}
            type="button"
            className={!playing && Math.abs(xSel - xv) < 1e-6 ? styles.active : undefined}
            aria-pressed={!playing && Math.abs(xSel - xv) < 1e-6}
            disabled={playing}
            onClick={() => setXSel(xv)}
          >
            x = {fmtUi(xv, 2)}
          </button>
        ))}
        <button type="button" onClick={() => play()} disabled={playing}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
