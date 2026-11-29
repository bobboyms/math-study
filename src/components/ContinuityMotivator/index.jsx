import React, {useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';
import styles from './styles.module.css';

// Problema motivador da licao 9.5 (Continuidade):
// Compara lado a lado o frete por faixa (salto em 5 kg, nunca passa por R$ 30)
// e o aquecimento continuo de um forno (de 25 C a 200 C, passa obrigatoriamente
// por 100 C), alem de uma aba que antecipa o polinomio P(x) = x^3 - 2x - 5
// mudando de sinal entre x = 2 e x = 3.

const T_OVEN = (t) => 25 + 175 * Math.sin((Math.PI * t) / 20);
const T_HIT = (20 / Math.PI) * Math.asin((100 - 25) / 175); // ~2.8197 min
const P_CUBIC = (x) => x * x * x - 2 * x - 5;
const P_ROOT = 2.09455148;

const fmtTex = (v, d = 2) => {
  const r = Number(v.toFixed(d));
  const clean = Object.is(r, -0) ? 0 : r;
  return String(clean).replace('.', '{,}');
};

const fmtTxt = (v, d = 2) => {
  const r = Number(v.toFixed(d));
  const clean = Object.is(r, -0) ? 0 : r;
  return String(clean).replace('-', '−').replace('.', ',');
};

function samplePath(fn, a, b, X, Y, steps = 90) {
  if (b <= a + 1e-6) return '';
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const x = a + ((b - a) * i) / steps;
    pts.push(`${X(x).toFixed(1)} ${Y(fn(x)).toFixed(1)}`);
  }
  return `M ${pts.join(' L ')}`;
}

export default function ContinuityMotivator({
  initial = 'compare',
  caption,
}) {
  const [view, setView] = useState(initial);
  const [progSel, setProgSel] = useState(1);
  const duration = 3.6;
  const {ref, t: at, play, playing} = useAnimation({duration});

  const progAnim = Math.min(1, Math.max(0, (at - 0.2) / (duration - 0.35)));
  const prog = playing ? progAnim : progSel;

  // Escalas do modo comparativo (Frete x Forno)
  const CW = 318;
  const CH = 232;
  const PL = 48;
  const PR = 20;
  const PT = 30;
  const PB = 36;
  const plotW = CW - PL - PR;
  const plotH = CH - PT - PB;

  // Frete: x em [0, 10] kg, y em [0, 42] R$
  const Xf = (x) => PL + (x / 10) * plotW;
  const Yf = (y) => PT + plotH - (y / 42) * plotH;
  const wCur = 10 * prog;
  const priceCur = wCur <= 5 ? 20 : 35;

  // Forno: t em [0, 10] min, T em [0, 225] C
  const Xo = (t) => PL + (t / 10) * plotW;
  const Yo = (temp) => PT + plotH - (temp / 225) * plotH;
  const tCur = 10 * prog;
  const tempCur = T_OVEN(tCur);
  const crossedOven = tCur >= T_HIT - 1e-4;

  // Escalas do modo polinomio: x em [1.85, 3.1], y em [-4, 18]
  const PW = 500;
  const PH = 236;
  const PPL = 50;
  const PPR = 24;
  const PPT = 28;
  const PPB = 36;
  const pPlotW = PW - PPL - PPR;
  const pPlotH = PH - PPT - PPB;
  const Xp = (x) => PPL + ((x - 1.85) / (3.1 - 1.85)) * pPlotW;
  const Yp = (y) => PPT + pPlotH - ((y - -4) / (18 - -4)) * pPlotH;
  const xPolyCur = 2 + prog;
  const yPolyCur = P_CUBIC(xPolyCur);
  const crossedRoot = xPolyCur >= P_ROOT - 1e-4;

  return (
    <div className={shared.wrapper} data-explorer="continuity-motivator">
      <figure
        className={styles.figure}
        ref={ref}
        aria-label="Comparação entre grandeza com salto e grandeza contínua"
      >
        {view === 'compare' ? (
          <div className={styles.row}>
            {/* Grafico 1: Frete com salto */}
            <svg
              className={styles.svg}
              viewBox={`0 0 ${CW} ${CH}`}
              style={{maxWidth: `${CW}px`}}
              role="img"
              aria-label="Preço do frete por faixa de peso, com salto em 5 quilos"
            >
              {[2, 4, 6, 8, 10].map((xg) => (
                <line
                  key={`fgx-${xg}`}
                  x1={Xf(xg)}
                  y1={PT}
                  x2={Xf(xg)}
                  y2={PT + plotH}
                  stroke="var(--ifm-color-emphasis-200)"
                  strokeWidth={1}
                />
              ))}
              {[10, 20, 30, 40].map((yg) => (
                <line
                  key={`fgy-${yg}`}
                  x1={PL}
                  y1={Yf(yg)}
                  x2={PL + plotW}
                  y2={Yf(yg)}
                  stroke="var(--ifm-color-emphasis-200)"
                  strokeWidth={1}
                />
              ))}
              <line
                x1={PL}
                y1={Yf(0)}
                x2={PL + plotW}
                y2={Yf(0)}
                stroke="var(--ifm-color-emphasis-600)"
                strokeWidth={1.4}
              />
              <line
                x1={Xf(0)}
                y1={PT}
                x2={Xf(0)}
                y2={PT + plotH}
                stroke="var(--ifm-color-emphasis-600)"
                strokeWidth={1.4}
              />

              <SvgMath x={(PL + CW - PR) / 2} y={13} math="\text{Frete: pula em } 5\text{ kg}" fontSize={12} />
              <SvgMath x={PL - 6} y={PT - 10} math="\text{R\$}" fontSize={11} anchor="end" />
              <SvgMath x={PL + plotW} y={Yf(0) - 10} math="\text{kg}" fontSize={11} anchor="end" halo />

              {[0, 5, 10].map((xt) => (
                <SvgMath key={`fxt-${xt}`} x={Xf(xt)} y={Yf(0) + 16} math={String(xt)} fontSize={11} />
              ))}
              {[20, 30, 35].map((yt) => (
                <SvgMath key={`fyt-${yt}`} x={PL - 7} y={Yf(yt)} math={String(yt)} fontSize={11} anchor="end" />
              ))}

              {/* Meta R$ 30 */}
              <line
                x1={PL}
                y1={Yf(30)}
                x2={PL + plotW}
                y2={Yf(30)}
                stroke="var(--mv-tone-3)"
                strokeWidth={1.8}
                strokeDasharray="6 4"
              />
              <SvgMath
                x={PL + plotW - 4}
                y={Yf(30) + 13}
                math="\text{meta: R\$ } 30"
                fontSize={11}
                tone={3}
                anchor="end"
                halo
              />

              {/* Trilha completa suave ao fundo */}
              <line x1={Xf(0)} y1={Yf(20)} x2={Xf(5)} y2={Yf(20)} stroke="var(--mv-tone-1)" strokeWidth={2.5} opacity={0.22} />
              <line x1={Xf(5)} y1={Yf(35)} x2={Xf(10)} y2={Yf(35)} stroke="var(--mv-tone-1)" strokeWidth={2.5} opacity={0.22} />

              {/* Trecho percorrido */}
              {wCur > 0 && (
                <line
                  x1={Xf(0)}
                  y1={Yf(20)}
                  x2={Xf(Math.min(5, wCur))}
                  y2={Yf(20)}
                  stroke="var(--mv-tone-1)"
                  strokeWidth={3.2}
                />
              )}
              {wCur > 5 && (
                <line
                  x1={Xf(5)}
                  y1={Yf(35)}
                  x2={Xf(wCur)}
                  y2={Yf(35)}
                  stroke="var(--mv-tone-1)"
                  strokeWidth={3.2}
                />
              )}

              {/* Vao do salto em x = 5 */}
              {wCur >= 5 && (
                <>
                  <line
                    x1={Xf(5)}
                    y1={Yf(20)}
                    x2={Xf(5)}
                    y2={Yf(35)}
                    stroke="var(--mv-tone-2)"
                    strokeWidth={1.5}
                    strokeDasharray="3 3"
                  />
                  <circle cx={Xf(5)} cy={Yf(20)} r={4.5} fill="var(--mv-tone-1)" />
                  <circle cx={Xf(5)} cy={Yf(35)} r={4.5} fill="var(--mv-paper)" stroke="var(--mv-tone-1)" strokeWidth={2.2} />
                  {/* Marca em (5, 30) mostrando que a meta passa no vazio */}
                  <line x1={Xf(5) - 4.5} y1={Yf(30) - 4.5} x2={Xf(5) + 4.5} y2={Yf(30) + 4.5} stroke="var(--mv-tone-2)" strokeWidth={2} />
                  <line x1={Xf(5) - 4.5} y1={Yf(30) + 4.5} x2={Xf(5) + 4.5} y2={Yf(30) - 4.5} stroke="var(--mv-tone-2)" strokeWidth={2} />
                  <SvgMath
                    x={Xf(5)}
                    y={Yf(10)}
                    math="\text{pula o R\$ } 30"
                    fontSize={11}
                    tone={2}
                    halo
                  />
                </>
              )}

              <circle cx={Xf(wCur)} cy={Yf(priceCur)} r={5.5} fill="var(--mv-tone-2)" />
            </svg>

            {/* Grafico 2: Forno sem salto */}
            <svg
              className={styles.svg}
              viewBox={`0 0 ${CW} ${CH}`}
              style={{maxWidth: `${CW}px`}}
              role="img"
              aria-label="Temperatura do forno subindo de 25 a 200 graus sem saltos"
            >
              {[2, 4, 6, 8, 10].map((tg) => (
                <line
                  key={`ogx-${tg}`}
                  x1={Xo(tg)}
                  y1={PT}
                  x2={Xo(tg)}
                  y2={PT + plotH}
                  stroke="var(--ifm-color-emphasis-200)"
                  strokeWidth={1}
                />
              ))}
              {[50, 100, 150, 200].map((yg) => (
                <line
                  key={`ogy-${yg}`}
                  x1={PL}
                  y1={Yo(yg)}
                  x2={PL + plotW}
                  y2={Yo(yg)}
                  stroke="var(--ifm-color-emphasis-200)"
                  strokeWidth={1}
                />
              ))}
              <line
                x1={PL}
                y1={Yo(0)}
                x2={PL + plotW}
                y2={Yo(0)}
                stroke="var(--ifm-color-emphasis-600)"
                strokeWidth={1.4}
              />
              <line
                x1={Xo(0)}
                y1={PT}
                x2={Xo(0)}
                y2={PT + plotH}
                stroke="var(--ifm-color-emphasis-600)"
                strokeWidth={1.4}
              />

              <SvgMath x={(PL + CW - PR) / 2} y={13} math="\text{Forno: sobe sem salto}" fontSize={12} />
              <SvgMath x={PL - 6} y={PT - 10} math="{}^\circ\text{C}" fontSize={11} anchor="end" />
              <SvgMath x={PL + plotW} y={Yo(0) - 10} math="\text{min}" fontSize={11} anchor="end" halo />

              {[0, 5, 10].map((tt) => (
                <SvgMath key={`oxt-${tt}`} x={Xo(tt)} y={Yo(0) + 16} math={String(tt)} fontSize={11} />
              ))}
              {[25, 100, 200].map((yt) => (
                <SvgMath key={`oyt-${yt}`} x={PL - 7} y={Yo(yt)} math={String(yt)} fontSize={11} anchor="end" />
              ))}

              {/* Meta 100 C */}
              <line
                x1={PL}
                y1={Yo(100)}
                x2={PL + plotW}
                y2={Yo(100)}
                stroke="var(--mv-tone-3)"
                strokeWidth={1.8}
                strokeDasharray="6 4"
              />
              <SvgMath
                x={PL + plotW - 4}
                y={Yo(100) - 12}
                math="\text{meta: } 100\,^\circ\text{C}"
                fontSize={11}
                tone={3}
                anchor="end"
                halo
              />

              {/* Curva completa suave ao fundo */}
              <path
                d={samplePath(T_OVEN, 0, 10, Xo, Yo)}
                fill="none"
                stroke="var(--mv-tone-1)"
                strokeWidth={2.5}
                opacity={0.22}
              />

              {/* Curva percorrida */}
              {tCur > 0.02 && (
                <path
                  d={samplePath(T_OVEN, 0, tCur, Xo, Yo)}
                  fill="none"
                  stroke="var(--mv-tone-1)"
                  strokeWidth={3.2}
                />
              )}

              <circle cx={Xo(0)} cy={Yo(25)} r={4} fill="var(--mv-tone-1)" />
              {tCur >= 9.98 && <circle cx={Xo(10)} cy={Yo(200)} r={4} fill="var(--mv-tone-1)" />}

              {/* Cruzamento garantido em 100 C */}
              {crossedOven && (
                <>
                  <line
                    x1={Xo(T_HIT)}
                    y1={Yo(100)}
                    x2={Xo(T_HIT)}
                    y2={Yo(0)}
                    stroke="var(--mv-tone-3)"
                    strokeWidth={1.5}
                    strokeDasharray="4 3"
                  />
                  <circle cx={Xo(T_HIT)} cy={Yo(100)} r={5.2} fill="var(--mv-tone-3)" />
                  <SvgMath
                    x={Xo(T_HIT) + 8}
                    y={Yo(48)}
                    math="t \approx 2{,}82\text{ min}"
                    fontSize={11}
                    tone={3}
                    anchor="start"
                    halo
                  />
                </>
              )}

              <circle cx={Xo(tCur)} cy={Yo(tempCur)} r={5.5} fill="var(--mv-tone-2)" />
            </svg>
          </div>
        ) : (
          /* Modo Polinomio: x^3 - 2x - 5 em [2, 3] */
          <svg
            className={styles.svg}
            viewBox={`0 0 ${PW} ${PH}`}
            style={{maxWidth: `${PW}px`}}
            role="img"
            aria-label="Polinômio x ao cubo menos 2x menos 5 cruzando o eixo horizontal entre 2 e 3"
          >
            {[2, 2.25, 2.5, 2.75, 3].map((xg) => (
              <line
                key={`pgx-${xg}`}
                x1={Xp(xg)}
                y1={PPT}
                x2={Xp(xg)}
                y2={PPT + pPlotH}
                stroke="var(--ifm-color-emphasis-200)"
                strokeWidth={1}
              />
            ))}
            {[-4, 0, 4, 8, 12, 16].map((yg) => (
              <line
                key={`pgy-${yg}`}
                x1={PPL}
                y1={Yp(yg)}
                x2={PPL + pPlotW}
                y2={Yp(yg)}
                stroke="var(--ifm-color-emphasis-200)"
                strokeWidth={1}
              />
            ))}

            {/* Eixo y = 0 destacado como meta */}
            <line
              x1={PPL}
              y1={Yp(0)}
              x2={PPL + pPlotW}
              y2={Yp(0)}
              stroke="var(--mv-tone-3)"
              strokeWidth={2}
              strokeDasharray="6 4"
            />
            <line
              x1={PPL}
              y1={PPT}
              x2={PPL}
              y2={PPT + pPlotH}
              stroke="var(--ifm-color-emphasis-600)"
              strokeWidth={1.4}
            />

            <SvgMath x={(PPL + PW - PPR) / 2} y={13} math="P(x) = x^3 - 2x - 5 \text{ entre } x = 2 \text{ e } x = 3" fontSize={12} />
            <SvgMath x={PPL + pPlotW - 4} y={Yp(0) - 13} math="\text{meta da raiz: } y = 0" fontSize={11} tone={3} anchor="end" halo />

            {[2, 2.5, 3].map((xt) => (
              <SvgMath key={`pxt-${xt}`} x={Xp(xt)} y={Yp(-4) + 16} math={fmtTex(xt, 1)} fontSize={11} />
            ))}
            {/* Sem o −1: a 8 px do 0, os dois se encavalavam; o −1 já está no
                rótulo P(2) = −1 */}
            {[0, 8, 16].map((yt) => (
              <SvgMath key={`pyt-${yt}`} x={PPL - 7} y={Yp(yt)} math={String(yt)} fontSize={11} anchor="end" />
            ))}

            <path
              d={samplePath(P_CUBIC, 1.9, 3.03, Xp, Yp)}
              fill="none"
              stroke="var(--mv-tone-1)"
              strokeWidth={2.4}
              opacity={0.24}
            />
            {xPolyCur > 2.002 && (
              <path
                d={samplePath(P_CUBIC, 2, xPolyCur, Xp, Yp)}
                fill="none"
                stroke="var(--mv-tone-1)"
                strokeWidth={3.3}
              />
            )}

            <circle cx={Xp(2)} cy={Yp(-1)} r={4.5} fill="var(--mv-tone-1)" />
            <SvgMath x={Xp(2) + 8} y={Yp(-1) + 14} math="P(2) = -1" fontSize={11} tone={1} anchor="start" halo />

            <circle cx={Xp(3)} cy={Yp(16)} r={4.5} fill="var(--mv-tone-1)" />
            <SvgMath x={Xp(3) - 10} y={Yp(16) + 4} math="P(3) = 16" fontSize={11} tone={1} anchor="end" halo />

            {crossedRoot && (
              <>
                <circle cx={Xp(P_ROOT)} cy={Yp(0)} r={5.5} fill="var(--mv-tone-3)" />
                {/* Rótulo bem acima do ponto: logo acima da meta, a curva subia
                    por dentro dele */}
                <SvgMath
                  x={Xp(P_ROOT) - 30}
                  y={Yp(0) - 44}
                  math="c \approx 2{,}095\ (\text{raiz real})"
                  fontSize={11}
                  tone={3}
                  anchor="start"
                  halo
                />
              </>
            )}

            <circle cx={Xp(xPolyCur)} cy={Yp(yPolyCur)} r={5.5} fill="var(--mv-tone-2)" />
          </svg>
        )}

        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            {view === 'compare'
              ? `Percorrer os dois gráficos: ${fmtTxt(wCur, 1)} kg no frete e ${fmtTxt(tCur, 1)} min no forno`
              : `Percorrer o intervalo [2, 3]: x = ${fmtTxt(xPolyCur, 2)}`}
          </span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={prog}
            disabled={playing}
            onChange={(e) => setProgSel(Number(e.target.value))}
            aria-label="Posição ao longo do gráfico"
          />
        </label>
      </div>

      <div className={shared.readout} aria-live="polite">
        {view === 'compare' ? (
          <>
            <p className={shared.formula}>
              <span className={styles.tone1}>Frete em {fmtTxt(wCur, 1)} kg: </span>
              <Formula math={`\\text{R\\$ } ${priceCur}`} />
              {'  ·  '}
              <span className={styles.tone3}>Forno em {fmtTxt(tCur, 1)} min: </span>
              <Formula math={`${fmtTex(tempCur, 1)}\\,^\\circ\\text{C}`} />
            </p>
            <p>
              No frete, o preço salta de R$ 20 para R$ 35 logo após 5 kg: nenhum pacote paga R$ 30. No forno, a temperatura sobe sem saltos de 25 °C até 200 °C e cruza obrigatoriamente a marca de 100 °C perto de 2,82 min.
            </p>
          </>
        ) : (
          <>
            <p className={shared.formula}>
              <Formula math={`P(${fmtTex(xPolyCur, 2)}) = (${fmtTex(xPolyCur, 2)})^3 - 2 \\times ${fmtTex(xPolyCur, 2)} - 5 = ${fmtTex(yPolyCur, 2)}`} />
            </p>
            <p>
              O polinômio se comporta como o forno: não dá saltos. Como vale −1 em x = 2 (abaixo de zero) e 16 em x = 3 (acima de zero), a curva cruza a altura zero em algum ponto c entre 2 e 3, mesmo sem ter raiz racional.
            </p>
          </>
        )}
      </div>

      <div className={shared.buttons}>
        <button
          type="button"
          className={view === 'compare' ? styles.active : undefined}
          aria-pressed={view === 'compare'}
          disabled={playing}
          onClick={() => {
            setView('compare');
            setProgSel(1);
            play();
          }}
        >
          Frete contra forno
        </button>
        <button
          type="button"
          className={view === 'polynomial' ? styles.active : undefined}
          aria-pressed={view === 'polynomial'}
          disabled={playing}
          onClick={() => {
            setView('polynomial');
            setProgSel(1);
            play();
          }}
        >
          Polinômio x³ − 2x − 5
        </button>
        <button
          type="button"
          disabled={playing}
          onClick={() => {
            setProgSel(1);
            play();
          }}
        >
          Ver de novo
        </button>
      </div>
    </div>
  );
}
