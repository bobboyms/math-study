import React, {useId, useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import styles from './styles.module.css';

// Velocímetro de s(t) = t² perto de t = 2 s (lição 9.2, Limite de uma função).
// No topo, a pista horizontal marca s(2) = 4 m e s(2 + h). Abaixo, o gráfico
// de s(t) = t² com a secante e o gráfico da velocidade média 4 + h com buraco
// em h = 0.

const PRESETS = [-0.5, -0.1, -0.01, 0, 0.01, 0.1, 0.5];

const fmtTex = (val, maxDigits = 4) => {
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

export default function LimitSpeedometer({
  mode = 'question',
  initialH,
  caption,
}) {
  const solved = mode === 'solved';
  const defaultH = initialH ?? (solved ? 0.35 : 0.6);
  const [hSel, setHSel] = useState(defaultH);
  const uid = useId().replace(/:/g, '-');
  const duration = 3.8;
  const {ref, t: at, play, playing} = useAnimation({duration});

  // Na animação, h aproxima-se de 0 pela direita (+1 -> +0,06) e depois pela
  // esquerda (-1 -> -0,06). Ao terminar (t = duration, !playing), pousa em hSel.
  let hNow = hSel;
  if (playing) {
    if (at < 1.8) {
      const k = ease(at / 1.8);
      hNow = 1 - k * (1 - 0.06);
    } else if (at < 3.5) {
      const k = ease((at - 1.8) / 1.7);
      hNow = -1 + k * (1 - 0.06);
    } else {
      const k = ease((at - 3.5) / 0.3);
      hNow = -0.06 + k * (hSel - -0.06);
    }
    // Arredondado ao passo do deslizante (0,01): com o h cru, o painel dos
    // quadros do meio mostrava contas que não fechavam (4 − 0,78 = 3,219).
    // (sem pousar em 0 no meio do caminho, que mostraria o painel do buraco)
    const hRound = Math.round(hNow * 100) / 100;
    hNow = hRound === 0 ? Math.sign(hNow || 1) * 0.01 : hRound;
  }

  const isZero = Math.abs(hNow) < 1e-6;
  const t2 = 2 + hNow;
  const s2 = t2 * t2;
  const ds = s2 - 4;
  const vMed = 4 + hNow;

  // -----------------------------------------------------------------------
  // 1. Pista horizontal no topo (s de 0 a 10 m)
  const TW = 460;
  const TH = 88;
  const TPAD = 34;
  const SX = (s) => TPAD + (s / 10) * (TW - TPAD * 2);
  const trackY = 50;

  // -----------------------------------------------------------------------
  // 2. Gráfico da posição s(t) = t² (t de -0,2 a 3,3; s de -0,8 a 10,2)
  const GW = 320;
  const GH = 236;
  const PL = 38;
  const PR = 22;
  const PT = 22;
  const PB = 28;
  const tMin = -0.2;
  const tMax = 3.3;
  const sMin = -0.8;
  const sMax = 10.2;
  const xu1 = (GW - PL - PR) / (tMax - tMin);
  const yu1 = (GH - PT - PB) / (sMax - sMin);
  const X1 = (t) => PL + (t - tMin) * xu1;
  const Y1 = (s) => PT + (sMax - s) * yu1;

  const parabolaPts = [];
  for (let i = 0; i <= 80; i += 1) {
    const tv = 0 + (3.2 * i) / 80;
    parabolaPts.push(`${X1(tv).toFixed(1)} ${Y1(tv * tv).toFixed(1)}`);
  }
  const parabolaD = `M ${parabolaPts.join(' L ')}`;

  // Reta secante por (2, 4) de inclinação vMed = 4 + hNow
  const secY = (tv) => 4 + vMed * (tv - 2);
  // Reta tangente por (2, 4) de inclinação 4 (no modo resolvido)
  const tanY = (tv) => 4 + 4 * (tv - 2);

  // -----------------------------------------------------------------------
  // 3. Gráfico da velocidade média v_méd(h) = 4 + h (h de -1,2 a 1,2; v de -0,4 a 5,8)
  const hMin = -1.2;
  const hMax = 1.2;
  const vMin = -0.4;
  const vMax = 5.8;
  const xu2 = (GW - PL - PR) / (hMax - hMin);
  const yu2 = (GH - PT - PB) / (vMax - vMin);
  const X2 = (hv) => PL + (hv - hMin) * xu2;
  const Y2 = (vv) => PT + (vMax - vv) * yu2;

  const signH = hNow >= 0 ? '+' : '';
  const hDigits = Math.abs(hNow) > 0 && Math.abs(hNow) < 0.05 ? 2 : 2;

  return (
    <div className={shared.wrapper} data-explorer="limit-speedometer">
      <figure
        className={styles.figure}
        ref={ref}
        aria-label="Pista do veículo e gráficos da posição e da velocidade média"
      >
        {/* Pista horizontal */}
        <svg
          className={styles.svg}
          viewBox={`0 0 ${TW} ${TH}`}
          style={{maxWidth: `${TW}px`}}
          role="img"
          aria-label="Pista horizontal marcando a posição em t = 2 s e em t = 2 + h"
        >
          <line
            x1={SX(0)}
            y1={trackY}
            x2={SX(10) + 10}
            y2={trackY}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth={2}
          />
          <path
            d={arrowHead(SX(10) + 12, trackY, 1, 0, 7)}
            fill="var(--ifm-color-emphasis-600)"
          />
          {[0, 2, 6, 8, 10].map((m) => (
            <g key={`tm-${m}`}>
              <line
                x1={SX(m)}
                y1={trackY - 4}
                x2={SX(m)}
                y2={trackY + 4}
                stroke="var(--ifm-color-emphasis-500)"
                strokeWidth={1.3}
              />
              <SvgMath x={SX(m)} y={trackY + 18} math={String(m)} fontSize={11} />
            </g>
          ))}
          <SvgMath
            x={SX(10) + 8}
            y={trackY - 18}
            math="s\ (\text{m})"
            fontSize={12}
            anchor="end"
          />

          {/* Marca fixa em s(2) = 4 m */}
          <line
            x1={SX(4)}
            y1={trackY - 14}
            x2={SX(4)}
            y2={trackY + 6}
            stroke="var(--mv-tone-1)"
            strokeWidth={2}
            strokeDasharray="3 3"
          />
          <circle cx={SX(4)} cy={trackY} r={4.5} fill="var(--mv-tone-1)" />
          <SvgMath
            x={SX(4)}
            y={trackY + 20}
            math="s(2)=4"
            fontSize={12}
            tone={1}
            halo
          />

          {/* Trecho percorrido entre 4 e s(2+h) */}
          {!isZero && (
            <line
              x1={SX(4)}
              y1={trackY}
              x2={SX(s2)}
              y2={trackY}
              stroke="var(--mv-tone-2)"
              strokeWidth={4}
              opacity={0.75}
            />
          )}

          {/* Veículo em s(2 + h) */}
          <g transform={`translate(${SX(s2).toFixed(1)}, ${(trackY - 11).toFixed(1)})`}>
            <rect
              x={-12}
              y={-7}
              width={24}
              height={12}
              rx={3}
              fill={isZero ? 'var(--mv-paper)' : 'var(--mv-tone-2)'}
              stroke="var(--mv-tone-2)"
              strokeWidth={1.8}
            />
            <circle cx={-7} cy={7} r={3} fill="var(--ifm-color-emphasis-700)" />
            <circle cx={7} cy={7} r={3} fill="var(--ifm-color-emphasis-700)" />
          </g>
          <SvgMath
            x={Math.min(TW - 58, Math.max(58, SX(s2)))}
            y={15}
            math={
              isZero
                ? 'h = 0:\\ \\Delta s = 0'
                : `s(${fmtTex(t2, 2)}) \\approx ${fmtTex(s2, 2)}\\text{ m}`
            }
            fontSize={12}
            tone={2}
            halo
          />
        </svg>

        {/* Dois gráficos lado a lado */}
        <div className={styles.row}>
          {/* Gráfico 1: s(t) = t² e secante */}
          <svg
            className={styles.svg}
            viewBox={`0 0 ${GW} ${GH}`}
            style={{maxWidth: `${GW}px`}}
            role="img"
            aria-label="Gráfico da posição s(t) = t ao quadrado com a reta secante"
          >
            <defs>
              <clipPath id={`clip1-${uid}`}>
                <rect x={PL} y={PT} width={GW - PL - PR} height={GH - PT - PB} />
              </clipPath>
            </defs>

            {[1, 2, 3].map((tv) => (
              <line
                key={`g1x-${tv}`}
                x1={X1(tv)}
                y1={PT}
                x2={X1(tv)}
                y2={GH - PB}
                stroke="var(--ifm-color-emphasis-200)"
                strokeWidth={1}
              />
            ))}
            {[2, 4, 6, 8, 10].map((sv) => (
              <line
                key={`g1y-${sv}`}
                x1={PL}
                y1={Y1(sv)}
                x2={GW - PR}
                y2={Y1(sv)}
                stroke="var(--ifm-color-emphasis-200)"
                strokeWidth={1}
              />
            ))}

            <line
              x1={PL}
              y1={Y1(0)}
              x2={GW - PR + 6}
              y2={Y1(0)}
              stroke="var(--ifm-color-emphasis-600)"
              strokeWidth={1.4}
            />
            <path
              d={arrowHead(GW - PR + 8, Y1(0), 1, 0)}
              fill="var(--ifm-color-emphasis-600)"
            />
            <line
              x1={X1(0)}
              y1={GH - PB}
              x2={X1(0)}
              y2={PT - 6}
              stroke="var(--ifm-color-emphasis-600)"
              strokeWidth={1.4}
            />
            <path
              d={arrowHead(X1(0), PT - 8, 0, -1)}
              fill="var(--ifm-color-emphasis-600)"
            />

            {[1, 2, 3].map((tv) => (
              <SvgMath key={`l1x-${tv}`} x={X1(tv)} y={Y1(0) + 14} math={String(tv)} fontSize={11} />
            ))}
            {[4, 8].map((sv) => (
              <SvgMath
                key={`l1y-${sv}`}
                x={X1(0) - 7}
                y={Y1(sv)}
                math={String(sv)}
                fontSize={11}
                anchor="end"
              />
            ))}
            <SvgMath x={GW - PR + 4} y={Y1(0) - 12} math="t" fontSize={12} anchor="end" halo />
            <SvgMath x={X1(0) + 8} y={PT + 4} math="s(t)=t^2" fontSize={12} anchor="start" tone={1} halo />

            <g clipPath={`url(#clip1-${uid})`}>
              <path
                d={parabolaD}
                fill="none"
                stroke="var(--mv-tone-1)"
                strokeWidth={2.5}
              />
              {solved && (
                <line
                  x1={X1(tMin)}
                  y1={Y1(tanY(tMin))}
                  x2={X1(tMax)}
                  y2={Y1(tanY(tMax))}
                  stroke="var(--mv-tone-3)"
                  strokeWidth={1.8}
                  strokeDasharray="5 4"
                />
              )}
              {!isZero && (
                <>
                  <line
                    x1={X1(tMin)}
                    y1={Y1(secY(tMin))}
                    x2={X1(tMax)}
                    y2={Y1(secY(tMax))}
                    stroke="var(--mv-tone-2)"
                    strokeWidth={2}
                  />
                  <line
                    x1={X1(2)}
                    y1={Y1(4)}
                    x2={X1(t2)}
                    y2={Y1(4)}
                    stroke="var(--mv-guide)"
                    strokeWidth={1.3}
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={X1(t2)}
                    y1={Y1(4)}
                    x2={X1(t2)}
                    y2={Y1(s2)}
                    stroke="var(--mv-guide)"
                    strokeWidth={1.3}
                    strokeDasharray="3 3"
                  />
                </>
              )}
            </g>

            <circle cx={X1(2)} cy={Y1(4)} r={4.8} fill="var(--mv-tone-1)" />
            {!isZero ? (
              <circle cx={X1(t2)} cy={Y1(s2)} r={5} fill="var(--mv-tone-2)" />
            ) : (
              <circle
                cx={X1(2)}
                cy={Y1(4)}
                r={7}
                fill="none"
                stroke="var(--mv-tone-2)"
                strokeWidth={2}
              />
            )}
            <SvgMath
              x={X1(2) - 8}
              y={Y1(4) - 12}
              math="(2,\ 4)"
              fontSize={11}
              tone={1}
              anchor="end"
              halo
            />
            {solved && (
              <SvgMath
                x={X1(3.5)}
                y={Y1(2.2)}
                math="\text{tangente: inclinação }4"
                fontSize={11}
                tone={3}
                anchor="end"
                halo
              />
            )}
          </svg>

          {/* Gráfico 2: velocidade média v_méd(h) = 4 + h com buraco em h = 0 */}
          <svg
            className={styles.svg}
            viewBox={`0 0 ${GW} ${GH}`}
            style={{maxWidth: `${GW}px`}}
            role="img"
            aria-label="Gráfico da velocidade média 4 + h com buraco em h = 0"
          >
            <defs>
              <clipPath id={`clip2-${uid}`}>
                <rect x={PL} y={PT} width={GW - PL - PR} height={GH - PT - PB} />
              </clipPath>
            </defs>

            {[-1, 1].map((hv) => (
              <line
                key={`g2x-${hv}`}
                x1={X2(hv)}
                y1={PT}
                x2={X2(hv)}
                y2={GH - PB}
                stroke="var(--ifm-color-emphasis-200)"
                strokeWidth={1}
              />
            ))}
            {[2, 4, 5].map((vv) => (
              <line
                key={`g2y-${vv}`}
                x1={PL}
                y1={Y2(vv)}
                x2={GW - PR}
                y2={Y2(vv)}
                stroke="var(--ifm-color-emphasis-200)"
                strokeWidth={1}
              />
            ))}

            <line
              x1={PL}
              y1={Y2(0)}
              x2={GW - PR + 6}
              y2={Y2(0)}
              stroke="var(--ifm-color-emphasis-600)"
              strokeWidth={1.4}
            />
            <path
              d={arrowHead(GW - PR + 8, Y2(0), 1, 0)}
              fill="var(--ifm-color-emphasis-600)"
            />
            <line
              x1={X2(0)}
              y1={GH - PB}
              x2={X2(0)}
              y2={PT - 6}
              stroke="var(--ifm-color-emphasis-600)"
              strokeWidth={1.4}
            />
            <path
              d={arrowHead(X2(0), PT - 8, 0, -1)}
              fill="var(--ifm-color-emphasis-600)"
            />

            {[-1, 1].map((hv) => (
              <SvgMath key={`l2x-${hv}`} x={X2(hv)} y={Y2(0) + 14} math={String(hv)} fontSize={11} />
            ))}
            {[2, 5].map((vv) => (
              <SvgMath
                key={`l2y-${vv}`}
                x={X2(0) - 8}
                y={Y2(vv)}
                math={String(vv)}
                fontSize={11}
                anchor="end"
              />
            ))}
            <SvgMath
              x={X2(0) - 8}
              y={Y2(4)}
              math="4"
              fontSize={12}
              tone={solved ? 3 : 2}
              anchor="end"
              halo
            />
            <SvgMath x={GW - PR + 4} y={Y2(0) - 12} math="h" fontSize={12} anchor="end" halo />
            <SvgMath
              x={X2(-1.12)}
              y={PT + 6}
              math="v_{\text{méd}}(h)=4+h"
              fontSize={12}
              anchor="start"
              tone={1}
              halo
            />

            <g clipPath={`url(#clip2-${uid})`}>
              <line
                x1={X2(-1.15)}
                y1={Y2(2.85)}
                x2={X2(-0.04)}
                y2={Y2(3.96)}
                stroke="var(--mv-tone-1)"
                strokeWidth={2.5}
              />
              <line
                x1={X2(0.04)}
                y1={Y2(4.04)}
                x2={X2(1.15)}
                y2={Y2(5.15)}
                stroke="var(--mv-tone-1)"
                strokeWidth={2.5}
              />
            </g>

            {/* Setas de aproximação pelos dois lados */}
            {!playing && (
              <>
                <line
                  x1={X2(-0.55)}
                  y1={Y2(3.45) - 10}
                  x2={X2(-0.26)}
                  y2={Y2(3.74) - 10}
                  stroke="var(--mv-tone-3)"
                  strokeWidth={1.8}
                />
                <path
                  d={arrowHead(X2(-0.24), Y2(3.76) - 10, 1, -1 * (yu2 / xu2), 6)}
                  fill="var(--mv-tone-3)"
                />
                <line
                  x1={X2(0.55)}
                  y1={Y2(4.55) - 10}
                  x2={X2(0.26)}
                  y2={Y2(4.26) - 10}
                  stroke="var(--mv-tone-3)"
                  strokeWidth={1.8}
                />
                <path
                  d={arrowHead(X2(0.24), Y2(4.24) - 10, -1, 1 * (yu2 / xu2), 6)}
                  fill="var(--mv-tone-3)"
                />
              </>
            )}

            {/* Tracejado do ponto atual quando h != 0 */}
            {!isZero && (
              <>
                <line
                  x1={X2(hNow)}
                  y1={Y2(0)}
                  x2={X2(hNow)}
                  y2={Y2(vMed)}
                  stroke="var(--mv-tone-2)"
                  strokeWidth={1.3}
                  strokeDasharray="3 3"
                />
                <circle cx={X2(hNow)} cy={Y2(vMed)} r={5} fill="var(--mv-tone-2)" />
              </>
            )}

            {/* Buraco em (0, 4) */}
            <circle
              cx={X2(0)}
              cy={Y2(4)}
              r={5.8}
              fill="var(--mv-paper)"
              stroke={solved ? 'var(--mv-tone-3)' : 'var(--mv-tone-2)'}
              strokeWidth={2.3}
            />
            <SvgMath
              x={X2(0.08)}
              y={Y2(4) + 22}
              math={solved ? '\\lim_{h\\to 0}(4+h)=4\\text{ m/s}' : '\\text{buraco }(0,\\ 4)'}
              fontSize={11}
              tone={solved ? 3 : 2}
              anchor="start"
              halo
            />
          </svg>
        </div>

        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Intervalo de tempo <strong>h = {fmtUi(hNow, Math.abs(hNow) > 0 && Math.abs(hNow) < 0.05 ? 2 : 2)} s</strong>{' '}
            (segundo instante: t = {fmtUi(t2, 2)} s)
          </span>
          <input
            type="range"
            min={-1}
            max={1}
            step={0.01}
            value={Number(hNow.toFixed(2))}
            disabled={playing}
            onChange={(e) => setHSel(Number(e.target.value))}
            aria-label="Intervalo de tempo h, em segundos"
          />
        </label>
      </div>

      <div className={shared.readout} aria-live="polite">
        {isZero ? (
          <div className={solved ? styles.bannerOk : styles.bannerWarn}>
            <p className={shared.formula}>
              <Formula math="h = 0:\quad \dfrac{(2+0)^2 - 4}{0} = \dfrac{0}{0}\ \text{(a divisão não existe)}" />
            </p>
            <p>
              {solved
                ? 'Em h = 0 não há secante nem velocidade média, mas os vizinhos dos dois lados convergem para o mesmo número: o limite vale 4 m/s.'
                : 'Com h = 0 os dois instantes coincidem e a fração trava em 0 dividido por 0. Mesmo assim, tanto pela esquerda quanto pela direita, as velocidades médias apontam para 4 m/s.'}
            </p>
          </div>
        ) : (
          <p className={shared.formula}>
            <Formula
              math={`v_{\\text{méd}}(${fmtTex(hNow, hDigits)}) = \\dfrac{(2 ${signH} ${fmtTex(hNow, hDigits)})^2 - 4}{${fmtTex(hNow, hDigits)}} = \\dfrac{${fmtTex(ds, 4)}}{${fmtTex(hNow, hDigits)}} = 4 ${signH} ${fmtTex(hNow, hDigits)} = ${fmtTex(vMed, 3)}\\ \\text{m/s}`}
            />
          </p>
        )}
        {solved && (
          <p className={shared.formula}>
            <span className={styles.c3}>Velocidade no instante t = 2 s: </span>
            <Formula math="v(2) = \lim_{h \to 0} \dfrac{(2+h)^2 - 4}{h} = \lim_{h \to 0} (4 + h) = 4\ \text{m/s}" />
          </p>
        )}
      </div>

      <div className={shared.buttons}>
        {PRESETS.map((val) => {
          const active = !playing && Math.abs(hSel - val) < 1e-6;
          const label =
            val === 0
              ? 'h = 0 (buraco)'
              : `h = ${val > 0 ? '+' : ''}${fmtUi(val, Math.abs(val) < 0.05 ? 2 : 1)}`;
          return (
            <button
              key={String(val)}
              type="button"
              className={active ? styles.active : undefined}
              aria-pressed={active}
              disabled={playing}
              onClick={() => setHSel(val)}
            >
              {label}
            </button>
          );
        })}
        <button type="button" onClick={() => play()} disabled={playing}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
