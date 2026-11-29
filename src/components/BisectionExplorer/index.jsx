import React, {useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';
import styles from './styles.module.css';

// Metodo da bissecao aplicado ao polinomio P(x) = x^3 - 2x - 5 em [2, 3].
// Anima os cortes de 0 a 6 e permite avancar/voltar passo a passo, mostrando
// tanto o encolhimento do intervalo no eixo x quanto uma lupa do corte atual
// com os sinais nas pontas e a tabela de precisao.

const P = (x) => x * x * x - 2 * x - 5;
const TRUE_ROOT = 2.09455148;
const MAX_STEP = 6;

const HISTORY = (() => {
  const list = [
    {
      k: 0,
      prevA: 2,
      prevB: 3,
      m: null,
      pm: null,
      keepLeft: true,
      a: 2,
      b: 3,
      width: 1,
      fracTex: '1',
    },
  ];
  let a = 2;
  let b = 3;
  for (let k = 1; k <= MAX_STEP; k += 1) {
    const m = 0.5 * (a + b);
    const pm = P(m);
    const keepLeft = (P(a) < 0) !== (pm < 0);
    const nextA = keepLeft ? a : m;
    const nextB = keepLeft ? m : b;
    list.push({
      k,
      prevA: a,
      prevB: b,
      m,
      pm,
      keepLeft,
      a: nextA,
      b: nextB,
      width: nextB - nextA,
      fracTex: `\\frac{1}{${2 ** k}}`,
    });
    a = nextA;
    b = nextB;
  }
  return list;
})();

const fmtExact = (v) => String(Number(v.toFixed(6))).replace('.', ',');
const fmtExactTex = (v) => String(Number(v.toFixed(6))).replace('.', '{,}');
const fmtFixed = (v, d = 4) => {
  const s = v.toFixed(d).replace('.', ',');
  return v < 0 ? s.replace('-', '−') : `+${s}`;
};
const fmtFixedTex = (v, d = 4) => {
  const s = v.toFixed(d).replace('.', '{,}');
  return v >= 0 ? `+${s}` : s;
};

function buildCurvePath(X, Y, x0, x1, steps = 100) {
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const x = x0 + ((x1 - x0) * i) / steps;
    pts.push(`${X(x).toFixed(1)} ${Y(P(x)).toFixed(1)}`);
  }
  return `M ${pts.join(' L ')}`;
}

export default function BisectionExplorer({initial = MAX_STEP, caption}) {
  const [stepSel, setStepSel] = useState(initial);
  const [manual, setManual] = useState(false);
  const duration = 4.2;
  const {ref, t, play, playing} = useAnimation({
    duration,
    onFrame: () => setManual(false),
  });

  const animStep = Math.min(initial, Math.floor((t / duration) * (initial + 0.99)));
  const curStep = playing ? animStep : manual ? stepSel : initial;
  const state = HISTORY[curStep];

  const W = 500;
  const H = 312;
  const PL = 50;
  const PR = 26;
  const PT = 20;
  const plotBottom = 186;
  const plotW = W - PL - PR;
  const plotH = plotBottom - PT;
  const xMin = 1.92;
  const xMax = 3.08;
  const yMin = -3.5;
  const yMax = 17.5;

  const X = (x) => PL + ((x - xMin) / (xMax - xMin)) * plotW;
  const Y = (y) => PT + plotH - ((y - yMin) / (yMax - yMin)) * plotH;

  // Coordenadas da lupa inferior
  const zoomLeft = 64;
  const zoomRight = 436;
  const zoomMid = 0.5 * (zoomLeft + zoomRight);
  const zoomY = 258;
  const zA = curStep === 0 ? 2 : state.prevA;
  const zB = curStep === 0 ? 3 : state.prevB;
  const Xz = (x) => zoomLeft + ((x - zA) / (zB - zA)) * (zoomRight - zoomLeft);

  return (
    <div className={shared.wrapper} data-explorer="bisection-explorer">
      <figure
        className={styles.figure}
        ref={ref}
        aria-label="Método da bisseção cercando a raiz de P de x igual a x ao cubo menos 2x menos 5"
      >
        <svg
          className={styles.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label={`Gráfico e lupa do corte ${curStep} da bisseção em [2, 3]`}
        >
          {/* Grade do grafico superior */}
          {[2, 2.25, 2.5, 2.75, 3].map((xg) => (
            <line
              key={`gx-${xg}`}
              x1={X(xg)}
              y1={PT}
              x2={X(xg)}
              y2={plotBottom}
              stroke="var(--ifm-color-emphasis-200)"
              strokeWidth={1}
            />
          ))}
          {[0, 5, 10, 15].map((yg) => (
            <line
              key={`gy-${yg}`}
              x1={PL}
              y1={Y(yg)}
              x2={PL + plotW}
              y2={Y(yg)}
              stroke="var(--ifm-color-emphasis-200)"
              strokeWidth={1}
            />
          ))}

          {/* Eixos */}
          <line
            x1={PL}
            y1={Y(0)}
            x2={PL + plotW}
            y2={Y(0)}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth={1.4}
          />
          <line
            x1={PL}
            y1={PT}
            x2={PL}
            y2={plotBottom}
            stroke="var(--ifm-color-emphasis-600)"
            strokeWidth={1.4}
          />

          {/* Números do eixo x um pouco mais baixos: o ponto (2, −1) fica
              logo abaixo do eixo, em cima do número 2 */}
          {[2, 2.5, 3].map((xt) => (
            <SvgMath key={`xt-${xt}`} x={X(xt)} y={Y(0) + 21} math={fmtExactTex(xt)} fontSize={11} halo />
          ))}
          {[0, 8, 16].map((yt) => (
            <SvgMath key={`yt-${yt}`} x={PL - 7} y={Y(yt)} math={String(yt)} fontSize={11} anchor="end" />
          ))}
          <SvgMath x={PL + plotW - 4} y={Y(0) - 11} math="x" fontSize={12} anchor="end" />
          <SvgMath x={PL + 8} y={PT + 8} math="P(x)" fontSize={12} anchor="start" />

          {/* Barra do intervalo atual [a_k, b_k] sobre o eixo x */}
          <line
            x1={X(2)}
            y1={Y(0)}
            x2={X(3)}
            y2={Y(0)}
            stroke="var(--mv-guide)"
            strokeWidth={4}
            opacity={0.35}
          />
          <line
            x1={X(state.a)}
            y1={Y(0)}
            x2={X(state.b)}
            y2={Y(0)}
            stroke="var(--mv-tone-3)"
            strokeWidth={6}
          />

          {/* Curva P(x) */}
          <path
            d={buildCurvePath(X, Y, 1.95, 3.03)}
            fill="none"
            stroke="var(--mv-tone-1)"
            strokeWidth={2.8}
          />

          <circle cx={X(2)} cy={Y(-1)} r={4} fill="var(--mv-tone-1)" />
          <circle cx={X(3)} cy={Y(16)} r={4} fill="var(--mv-tone-1)" />

          {/* Pontos medios anteriores na curva */}
          {HISTORY.slice(1, curStep + 1).map((item) => (
            <g key={`mk-${item.k}`}>
              <line
                x1={X(item.m)}
                y1={Y(0)}
                x2={X(item.m)}
                y2={Y(item.pm)}
                stroke="var(--mv-guide)"
                strokeWidth={1.1}
                strokeDasharray="3 3"
              />
              <circle
                cx={X(item.m)}
                cy={Y(item.pm)}
                r={item.k === curStep ? 5 : 3.5}
                fill={item.k === curStep ? 'var(--mv-tone-2)' : 'var(--mv-tone-3)'}
                opacity={item.k === curStep ? 1 : 0.65}
              />
            </g>
          ))}

          {/* Raiz verdadeira */}
          <circle cx={X(TRUE_ROOT)} cy={Y(0)} r={4.5} fill="var(--mv-tone-2)" />
          <SvgMath
            x={X(TRUE_ROOT) + 12}
            y={PT + 20}
            math={`\\text{intervalo atual: largura } ${state.fracTex}`}
            fontSize={11.5}
            tone={3}
            anchor="start"
            halo
          />

          {/* Divisoria e Lupa do corte atual */}
          <line
            x1={24}
            y1={204}
            x2={W - 24}
            y2={204}
            stroke="var(--ifm-color-emphasis-300)"
            strokeWidth={1}
          />

          <SvgMath
            x={W / 2}
            y={221}
            math={
              curStep === 0
                ? '\\text{Início: sinais opostos nas pontas de } [2,\\ 3]'
                : `\\text{Lupa no corte } ${curStep}\\text{: o meio divide } [${fmtExactTex(zA)};\\ ${fmtExactTex(zB)}] \\text{ em duas metades}`
            }
            fontSize={11.5}
          />

          {curStep === 0 ? (
            <line
              x1={zoomLeft}
              y1={zoomY}
              x2={zoomRight}
              y2={zoomY}
              stroke="var(--mv-tone-3)"
              strokeWidth={5}
            />
          ) : (
            <>
              {/* Metade esquerda */}
              <line
                x1={zoomLeft}
                y1={zoomY}
                x2={zoomMid}
                y2={zoomY}
                stroke={state.keepLeft ? 'var(--mv-tone-3)' : 'var(--mv-guide)'}
                strokeWidth={state.keepLeft ? 5.5 : 2.2}
                strokeDasharray={state.keepLeft ? undefined : '5 4'}
              />
              {/* Metade direita */}
              <line
                x1={zoomMid}
                y1={zoomY}
                x2={zoomRight}
                y2={zoomY}
                stroke={!state.keepLeft ? 'var(--mv-tone-3)' : 'var(--mv-guide)'}
                strokeWidth={!state.keepLeft ? 5.5 : 2.2}
                strokeDasharray={!state.keepLeft ? undefined : '5 4'}
              />
            </>
          )}

          {/* Marcadores das pontas e do meio na lupa */}
          <circle cx={zoomLeft} cy={zoomY} r={5} fill="var(--mv-tone-1)" />
          <circle cx={zoomRight} cy={zoomY} r={5} fill="var(--mv-tone-1)" />
          <SvgMath x={zoomLeft} y={240} math="P < 0\ (-)" fontSize={11} tone={1} anchor="start" />
          <SvgMath x={zoomRight} y={240} math="P > 0\ (+)" fontSize={11} tone={1} anchor="end" />
          <SvgMath x={zoomLeft} y={278} math={fmtExactTex(zA)} fontSize={11} anchor="start" />
          <SvgMath x={zoomRight} y={278} math={fmtExactTex(zB)} fontSize={11} anchor="end" />

          {curStep >= 1 && (
            <>
              <circle cx={zoomMid} cy={zoomY} r={5.5} fill="var(--mv-tone-2)" />
              <SvgMath
                x={zoomMid}
                y={240}
                math={state.pm > 0 ? `P(m_${curStep}) > 0\\ (+)` : `P(m_${curStep}) < 0\\ (-)`}
                fontSize={11}
                tone={2}
              />
              <SvgMath
                x={zoomMid}
                y={278}
                math={`m_${curStep} = ${fmtExactTex(state.m)}`}
                fontSize={11}
                tone={2}
              />
              <SvgMath
                x={state.keepLeft ? 0.5 * (zoomLeft + zoomMid) : 0.5 * (zoomMid + zoomRight)}
                y={297}
                math="\text{mantém sinais opostos}"
                fontSize={11}
                tone={3}
              />
              <SvgMath
                x={!state.keepLeft ? 0.5 * (zoomLeft + zoomMid) : 0.5 * (zoomMid + zoomRight)}
                y={297}
                math="\text{mesmo sinal: sai}"
                fontSize={10.5}
              />
            </>
          )}

          {/* Posicao verdadeira da raiz dentro da lupa */}
          <circle cx={Xz(TRUE_ROOT)} cy={zoomY} r={4.2} fill="var(--mv-paper)" stroke="var(--mv-tone-2)" strokeWidth={2.2} />
        </svg>

        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          {curStep === 0 ? (
            <Formula math="P(2) = -1 < 0,\quad P(3) = 16 > 0 \;\Rightarrow\; \text{raiz em } [2;\ 3],\ \text{erro máximo } = 1" />
          ) : (
            <Formula
              math={`m_${curStep} = ${fmtExactTex(state.m)},\\quad P(m_${curStep}) \\approx ${fmtFixedTex(state.pm, 4)} \\;\\Rightarrow\\; [${fmtExactTex(state.a)};\\ ${fmtExactTex(state.b)}],\\ \\text{erro máx. } = ${state.fracTex} = ${fmtExactTex(state.width)}`}
            />
          )}
        </p>

        <div className={styles.tableWrap}>
          <table>
            <thead>
              <tr>
                <th>Corte</th>
                <th>Ponto médio m</th>
                <th>P(m)</th>
                <th>Novo intervalo [a, b]</th>
                <th>Erro máx. (largura)</th>
              </tr>
            </thead>
            <tbody>
              <tr className={curStep === 0 ? styles.currentRow : undefined}>
                <td>0 (início)</td>
                <td>ainda sem corte</td>
                <td>P(2) = −1, P(3) = +16</td>
                <td>[2; 3]</td>
                <td>1</td>
              </tr>
              {HISTORY.slice(1, curStep + 1).map((row) => (
                <tr key={row.k} className={row.k === curStep ? styles.currentRow : undefined}>
                  <td>{row.k}</td>
                  <td>{fmtExact(row.m)}</td>
                  <td>{fmtFixed(row.pm, 4)}</td>
                  <td style={{whiteSpace: 'nowrap'}}>
                    [{fmtExact(row.a)}; {fmtExact(row.b)}]
                  </td>
                  <td>{fmtExact(row.width)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={shared.buttons}>
        <button
          type="button"
          disabled={playing || curStep <= 0}
          onClick={() => {
            setStepSel(Math.max(0, curStep - 1));
            setManual(true);
          }}
        >
          Corte anterior
        </button>
        <button
          type="button"
          disabled={playing || curStep >= MAX_STEP}
          onClick={() => {
            setStepSel(Math.min(MAX_STEP, curStep + 1));
            setManual(true);
          }}
        >
          Próximo corte
        </button>
        <button
          type="button"
          disabled={playing || curStep === 0}
          onClick={() => {
            setStepSel(0);
            setManual(true);
          }}
        >
          Voltar ao início
        </button>
        <button
          type="button"
          disabled={playing}
          onClick={() => {
            setManual(false);
            play();
          }}
        >
          Ver de novo
        </button>
      </div>
    </div>
  );
}
