import React, {useId, useRef, useState} from 'react';
import Formula from '../mathviz/Formula';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {ease} from '../mathviz/useAnimation';
import styles from './styles.module.css';

// Limite infinito num ponto e assintota vertical em x = 2 (licao 9.4).
// Tres funcoes: 1/(x - 2), 1/(x - 2)^2 e -1/(x - 2)^2.
// Tres distancias ate 2: 0,5; 0,1; 0,01. A escala vertical acompanha o disparo
// dos pontos com zoom animado, mostrando que nao ha teto nem fundo.

const FUNCS = [
  {
    id: 'odd',
    btnTex: '\\dfrac{1}{x - 2}',
    tex: '\\frac{1}{x - 2}',
    eval: (x) => 1 / (x - 2),
    limitTex: '\\lim_{x \\to 2^{-}} \\frac{1}{x - 2} = -\\infty \\quad\\text{e}\\quad \\lim_{x \\to 2^{+}} \\frac{1}{x - 2} = +\\infty',
    note: 'Denominador com expoente ímpar muda de sinal ao passar por 2: o ramo da esquerda desce sem fundo e o da direita sobe sem teto.',
    mode: 'both',
  },
  {
    id: 'posSq',
    btnTex: '\\dfrac{1}{(x - 2)^2}',
    tex: '\\frac{1}{(x - 2)^2}',
    eval: (x) => 1 / ((x - 2) * (x - 2)),
    limitTex: '\\lim_{x \\to 2} \\frac{1}{(x - 2)^2} = +\\infty',
    note: 'O quadrado (x − 2)² é positivo dos dois lados de 2: os dois ramos sobem juntos, e o limite infinito vale sem separar os lados.',
    mode: 'up',
  },
  {
    id: 'negSq',
    btnTex: '-\\dfrac{1}{(x - 2)^2}',
    tex: '-\\frac{1}{(x - 2)^2}',
    eval: (x) => -1 / ((x - 2) * (x - 2)),
    limitTex: '\\lim_{x \\to 2} \\left(-\\frac{1}{(x - 2)^2}\\right) = -\\infty',
    note: 'Numerador −1 negativo sobre quadrado positivo: os dois lados dão quociente negativo enorme e descem juntos.',
    mode: 'down',
  },
];

const STEPS = [
  {d: 0.5, text: '0,5', leftX: '1{,}5', rightX: '2{,}5'},
  {d: 0.1, text: '0,1', leftX: '1{,}9', rightX: '2{,}1'},
  {d: 0.01, text: '0,01', leftX: '1{,}99', rightX: '2{,}01'},
];

function niceStep(span) {
  const half = span / 2;
  const p = 10 ** Math.floor(Math.log10(Math.max(1e-6, half)));
  for (const m of [0.2, 0.5, 1, 2, 5, 10]) {
    if (half / (m * p) <= 3.2) return m * p;
  }
  return 10 * p;
}

const fmtValTex = (v) => {
  const r = Math.round(v * 100) / 100;
  const sign = r < 0 ? '-' : '';
  const abs = Math.abs(r);
  if (Math.abs(abs - Math.round(abs)) < 1e-9) {
    const s = String(Math.round(abs)).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
    return `${sign}${s}`;
  }
  return `${sign}${String(abs).replace('.', '{,}')}`;
};

export default function VerticalAsymptoteZoom({
  initialFunc = 0,
  initialStep = 1,
  caption,
}) {
  const [fnIdx, setFnIdx] = useState(initialFunc);
  const [stepIdx, setStepIdx] = useState(initialStep);
  const fromD = useRef(STEPS[0].d);
  const uid = useId().replace(/:/g, '-');
  const duration = 2.2;
  const {ref, t, play, playing} = useAnimation({duration});

  const fn = FUNCS[fnIdx];
  const step = STEPS[stepIdx];

  const k = playing ? ease(t / duration) : 1;
  const d0 = fromD.current;
  const d1 = step.d;
  const d = d0 * (d1 / d0) ** k;

  const peakMag = Math.abs(fn.eval(2 + d));
  const bound = peakMag * 1.24;

  let yMin;
  let yMax;
  if (fn.mode === 'both') {
    yMin = -bound;
    yMax = bound;
  } else if (fn.mode === 'up') {
    yMin = -bound * 0.16;
    yMax = bound;
  } else {
    yMin = -bound;
    yMax = bound * 0.16;
  }

  const ySpan = yMax - yMin;
  const yStep = niceStep(ySpan);

  // Geometria do SVG
  const W = 460;
  const H = 268;
  const padL = 62;
  const padR = 26;
  const padT = 30;
  const padB = 32;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xMin = 0.4;
  const xMax = 3.6;

  const X = (x) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const Y = (y) => padT + ((yMax - y) / ySpan) * plotH;

  // Amostragem concentrada perto de x = 2 nos dois lados separadamente
  const sampleSide = (sign) => {
    const pts = [];
    const M = 110;
    const maxDist = 1.6;
    const minDist = 0.0005;
    for (let i = 0; i <= M; i += 1) {
      const u = i / M;
      const dist = sign < 0 ? maxDist * (1 - u) ** 2.2 + minDist : minDist + maxDist * u ** 2.2;
      const xv = 2 + sign * dist;
      const rawY = fn.eval(xv);
      const clampedY = Math.max(yMin - ySpan * 0.08, Math.min(yMax + ySpan * 0.08, rawY));
      pts.push(`${i === 0 ? 'M' : 'L'} ${X(xv).toFixed(1)} ${Y(clampedY).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const yTicks = [];
  const firstY = Math.ceil(yMin / yStep) * yStep;
  for (let y = firstY; y <= yMax + 1e-6; y += yStep) {
    const ry = Number(y.toFixed(6));
    if (Math.abs(ry) > 1e-6) yTicks.push(ry);
  }

  const valLeft = fn.eval(2 - d);
  const valRight = fn.eval(2 + d);
  const settled = !playing;

  const selectStep = (i) => {
    if (i === stepIdx) return;
    fromD.current = STEPS[stepIdx].d;
    setStepIdx(i);
    play();
  };

  const selectFunc = (i) => {
    if (i === fnIdx) return;
    setFnIdx(i);
    fromD.current = stepIdx === 0 ? 0.8 : STEPS[0].d;
    play();
  };

  const replay = () => {
    fromD.current = stepIdx === 0 ? 0.9 : STEPS[0].d;
    play();
  };

  return (
    <div className={shared.wrapper} data-explorer="vertical-asymptote-zoom">
      <figure
        className={styles.figure}
        ref={ref}
        aria-label="Zoom vertical na assíntota x = 2"
      >
        <svg
          className={styles.svg}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Gráfico com assíntota vertical em x = 2 e dois pontos aproximando-se pelos dois lados"
        >
          <defs>
            <clipPath id={`va-clip-${uid}`}>
              <rect x={padL} y={padT} width={plotW} height={plotH} />
            </clipPath>
          </defs>

          {[1, 2, 3].map((xt) => (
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
          {yTicks.map((yt) => (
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
            y1={Y(0)}
            x2={padL + plotW + 6}
            y2={Y(0)}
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

          {/* Assintota vertical x = 2 e rotulo no topo fora da area recortada */}
          <line
            x1={X(2)}
            y1={padT}
            x2={X(2)}
            y2={padT + plotH}
            stroke="var(--mv-tone-3)"
            strokeWidth={1.9}
            strokeDasharray="6 4"
          />
          <SvgMath x={X(2)} y={13} math="x = 2" fontSize={12.5} tone={3} />

          {[1, 2, 3].map((xt) => (
            <SvgMath
              key={`tx-${xt}`}
              x={X(xt)}
              y={padT + plotH + 16}
              math={String(xt)}
              fontSize={11.5}
              tone={xt === 2 ? 3 : undefined}
            />
          ))}

          {yTicks.map((yt) => (
            <SvgMath
              key={`ty-${yt}`}
              x={padL - 8}
              y={Y(yt)}
              math={fmtValTex(yt)}
              fontSize={11}
              anchor="end"
              space={padL - 8}
            />
          ))}

          <SvgMath x={padL + plotW + 2} y={Y(0) - 12} math="x" fontSize={13} anchor="end" halo />
          <SvgMath x={padL + 8} y={13} math="y" fontSize={12.5} anchor="start" />

          <g clipPath={`url(#va-clip-${uid})`}>
            <path d={sampleSide(-1)} fill="none" stroke="var(--mv-tone-1)" strokeWidth={2.4} />
            <path d={sampleSide(1)} fill="none" stroke="var(--mv-tone-1)" strokeWidth={2.4} />
          </g>

          {/* Pontos a distancia d antes e depois de 2 */}
          <circle
            cx={X(2 - d)}
            cy={Y(valLeft)}
            r={5}
            fill="var(--mv-tone-2)"
            stroke="var(--mv-paper)"
            strokeWidth={1.5}
          />
          <circle
            cx={X(2 + d)}
            cy={Y(valRight)}
            r={5}
            fill="var(--mv-tone-2)"
            stroke="var(--mv-paper)"
            strokeWidth={1.5}
          />

          {settled && (
            <>
              <SvgMath
                x={X(2 - d) - 9}
                y={Y(valLeft)}
                math={`(${step.leftX};\\ ${fmtValTex(fn.eval(2 - step.d))})`}
                fontSize={11.5}
                tone={2}
                anchor="end"
                space={X(2 - d) - padL - 4}
                halo
              />
              <SvgMath
                x={X(2 + d) + 9}
                y={Y(valRight)}
                math={`(${step.rightX};\\ ${fmtValTex(fn.eval(2 + step.d))})`}
                fontSize={11.5}
                tone={2}
                anchor="start"
                space={padL + plotW - X(2 + d) - 4}
                halo
              />
            </>
          )}
        </svg>

        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={fn.limitTex} />
        </p>
        <p>{fn.note}</p>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>distância até 2</th>
              <th>à esquerda (2 − d)</th>
              <th>à direita (2 + d)</th>
            </tr>
          </thead>
          <tbody>
            {STEPS.map((s, i) => (
              <tr key={s.text} className={i === stepIdx ? styles.rowActive : undefined}>
                <td>{s.text}</td>
                <td>
                  <Formula math={`f(${s.leftX}) = ${fmtValTex(fn.eval(2 - s.d))}`} />
                </td>
                <td>
                  <Formula math={`f(${s.rightX}) = ${fmtValTex(fn.eval(2 + s.d))}`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className={styles.groupLabel}>Função:</p>
      <div className={shared.buttons}>
        {FUNCS.map((f, i) => (
          <button
            key={f.id}
            type="button"
            className={i === fnIdx ? styles.active : undefined}
            aria-pressed={i === fnIdx}
            disabled={playing}
            onClick={() => selectFunc(i)}
          >
            <Formula math={f.btnTex} />
          </button>
        ))}
      </div>

      <p className={styles.groupLabel}>Distância até x = 2 (ajusta o eixo vertical):</p>
      <div className={shared.buttons}>
        {STEPS.map((s, i) => (
          <button
            key={s.text}
            type="button"
            className={i === stepIdx ? styles.active : undefined}
            aria-pressed={i === stepIdx}
            disabled={playing}
            onClick={() => selectStep(i)}
          >
            a {s.text} de 2
          </button>
        ))}
        <button type="button" disabled={playing} onClick={replay}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
