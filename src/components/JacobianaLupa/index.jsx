import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import styles from '../LinearGridMorph/styles.module.css';
import {num, numText, toneVar} from '../JacobianaTabela/matriz';
import {TH0, apply, curva, det, niceLength, polyArea, radar} from './mapas';

// A jacobiana vista com lupa (lição 9.36). Dois painéis:
// - à esquerda, a entrada: uma caixa de passos em volta do ponto p, dividida
//   numa malha 4 × 4;
// - à direita, a saída: para onde a função leva essa malha (linhas
//   amostradas, que saem curvas) e para onde a jacobiana a levaria (linhas
//   retas).
// O deslizante encolhe a caixa. As duas janelas encolhem junto com ela, como
// uma lupa: a malha ocupa sempre o mesmo tamanho na tela, e o que muda é
// quanto a malha verdadeira se afasta da malha da jacobiana.
//
// mode="erro": malha verdadeira no tom 1, malha da jacobiana tracejada no tom
// 2, e o painel mede a maior distância entre nós correspondentes.
// mode="colunas": o quadradinho no tom 3, os passos em x e em y no tom 1 e 2
// (na entrada) e as colunas da jacobiana vezes esses passos (na saída); o
// painel compara a previsão com a função e a área com |det J|.

const PRESETS = {
  radar: {
    map: radar,
    p0: [10, TH0],
    half: [0.1, 0.01],
    outHalf: 0.18,
    inNames: ['r', '\\theta'],
    outNames: ['x', 'y'],
    unitOut: 'km',
    digitsIn: [2, 4],
    slider: {min: 1, max: 50, step: 1, initial: 30},
    sliderLabel: (s) => `Tamanho da caixa: Δr até ±${numText(0.1 * s, 1)} km e Δθ até ±${numText(0.01 * s, 2)} rad`,
  },
  curva: {
    map: curva,
    p0: [2, 1],
    half: [0.5, 0.5],
    outHalf: 3.0,
    inNames: ['x', 'y'],
    outNames: ['u', 'v'],
    unitOut: '',
    digitsIn: [3, 3],
    slider: {min: 0.05, max: 1, step: 0.05, initial: 0.6},
    sliderLabel: (s) => `Lado do quadradinho: h = ${numText(s, 2)}`,
  },
};

const N = 4; // células por lado
const SAMPLES = 24;

function line(P, pts) {
  return `M ${pts.map((p) => {
    const q = P(p);
    return `${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
  }).join(' L ')}`;
}

function Arrow({P, from, to, tone, width = 2.6}) {
  const a = P(from);
  const b = P(to);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (len < 4) return null;
  const ux = (b[0] - a[0]) / len;
  const uy = (b[1] - a[1]) / len;
  const h = Math.min(10, len * 0.5);
  const e = [b[0] - ux * h * 0.8, b[1] - uy * h * 0.8];
  const bx = b[0] - ux * h;
  const by = b[1] - uy * h;
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={toneVar(tone)} strokeWidth={width} strokeLinecap="round" />
      <path d={`M ${b[0]} ${b[1]} L ${bx - uy * h * 0.5} ${by + ux * h * 0.5} L ${bx + uy * h * 0.5} ${by - ux * h * 0.5} Z`} fill={toneVar(tone)} />
    </g>
  );
}

export default function JacobianaLupa({preset = 'radar', mode = 'erro', initial, caption, label = 'Uma malha pequena em volta do ponto e a sua imagem'}) {
  const S = PRESETS[preset];
  const [s, setS] = useState(initial ?? S.slider.initial);
  const {F, J: Jf} = S.map;
  const p0 = S.p0;
  const a = S.half[0] * s;
  const b = S.half[1] * s;
  const F0 = F(p0);
  const J = Jf(p0);
  const ks = [];
  for (let k = 0; k <= N; k += 1) ks.push(-1 + (2 * k) / N);

  // ---------- painel da entrada
  const IW = 230;
  const IH = 230;
  const ipad = 34;
  const hx = 1.5 * a;
  const hy = 1.5 * b;
  const PI = (p) => [IW / 2 + ((p[0] - p0[0]) / hx) * (IW / 2 - ipad), IH / 2 - ((p[1] - p0[1]) / hy) * (IH / 2 - ipad)];
  const inLines = [];
  ks.forEach((k) => {
    inLines.push([[p0[0] + a * k, p0[1] - b], [p0[0] + a * k, p0[1] + b]]);
    inLines.push([[p0[0] - a, p0[1] + b * k], [p0[0] + a, p0[1] + b * k]]);
  });
  const boxIn = [PI([p0[0] - a, p0[1] - b]), PI([p0[0] + a, p0[1] + b])];

  // ---------- painel da saída
  const OW = 280;
  const OH = 280;
  const opad = 18;
  const R = S.outHalf * s;
  const PO = (p) => [OW / 2 + ((p[0] - F0[0]) / R) * (OW / 2 - opad), OH / 2 - ((p[1] - F0[1]) / R) * (OH / 2 - opad)];
  const unitPx = (OW / 2 - opad) / R;
  const trueAt = (u, v) => F([p0[0] + a * u, p0[1] + b * v]);
  const linAt = (u, v) => {
    const d = apply(J, [a * u, b * v]);
    return [F0[0] + d[0], F0[1] + d[1]];
  };
  const trueLines = [];
  const linLines = [];
  ks.forEach((k) => {
    const c1 = [];
    const c2 = [];
    for (let i = 0; i <= SAMPLES; i += 1) {
      const w = -1 + (2 * i) / SAMPLES;
      c1.push(trueAt(k, w));
      c2.push(trueAt(w, k));
    }
    trueLines.push(c1, c2);
    linLines.push([linAt(k, -1), linAt(k, 1)], [linAt(-1, k), linAt(1, k)]);
  });

  // Medidas para o painel de números.
  let E = 0;
  let D = 0;
  ks.forEach((u) =>
    ks.forEach((v) => {
      const t = trueAt(u, v);
      const l = linAt(u, v);
      E = Math.max(E, Math.hypot(t[0] - l[0], t[1] - l[1]));
      D = Math.max(D, Math.hypot(l[0] - F0[0], l[1] - F0[1]));
    }),
  );
  const boundary = [];
  const B = 60;
  for (let i = 0; i < B; i += 1) boundary.push(trueAt(-1 + (2 * i) / B, -1));
  for (let i = 0; i < B; i += 1) boundary.push(trueAt(1, -1 + (2 * i) / B));
  for (let i = 0; i < B; i += 1) boundary.push(trueAt(1 - (2 * i) / B, 1));
  for (let i = 0; i < B; i += 1) boundary.push(trueAt(-1, 1 - (2 * i) / B));
  const areaRatio = polyArea(boundary) / (4 * a * b);

  const bar = niceLength(R * 0.6);
  const colunas = mode === 'colunas';
  const stepX = apply(J, [a, 0]);
  const stepY = apply(J, [0, b]);
  const realX = trueAt(1, 0);
  const realY = trueAt(0, 1);
  const pairTex = (p, d = 3) => {
    const x = num(p[0], d);
    const y = num(p[1], d);
    const sep = x.includes('{,}') || y.includes('{,}') ? ';\\ ' : ',\\ ';
    return `(${x}${sep}${y})`;
  };
  const rel = (p) => [p[0] - F0[0], p[1] - F0[1]];

  const textColor = 'var(--ifm-color-emphasis-800)';

  return (
    <div className={shared.wrapper} data-explorer="jacobiana-lupa">
      <figure className={styles.figure}>
        <div className={styles.row}>
          <svg className={styles.svg} viewBox={`0 0 ${IW} ${IH}`} style={{maxWidth: `${IW}px`}} role="img" aria-label="Entrada: a caixa de passos em volta do ponto">
            <rect x={1} y={1} width={IW - 2} height={IH - 2} rx={6} fill="none" stroke="var(--ifm-color-emphasis-300)" />
            <text x={10} y={18} fontSize={12.5} fill={textColor}>entrada</text>
            {colunas && (
              <rect
                x={boxIn[0][0]}
                y={boxIn[1][1]}
                width={boxIn[1][0] - boxIn[0][0]}
                height={boxIn[0][1] - boxIn[1][1]}
                fill="var(--mv-tone-3)"
                fillOpacity="var(--mv-fill-opacity)"
              />
            )}
            {inLines.map((ln, i) => (
              <path key={i} d={line(PI, ln)} fill="none" stroke={colunas ? toneVar(3) : toneVar(1)} strokeWidth={1.4} />
            ))}
            <circle cx={PI(p0)[0]} cy={PI(p0)[1]} r={4} fill="var(--ifm-color-emphasis-800)" />
            {colunas && (
              <>
                <Arrow P={PI} from={p0} to={[p0[0] + a, p0[1]]} tone={1} />
                <Arrow P={PI} from={p0} to={[p0[0], p0[1] + b]} tone={2} />
              </>
            )}
            {/* valores das bordas da caixa */}
            <SvgMath x={boxIn[0][0]} y={boxIn[0][1] + 14} math={num(p0[0] - a, S.digitsIn[0])} fontSize={11.5} space={70} />
            <SvgMath x={boxIn[1][0]} y={boxIn[0][1] + 14} math={num(p0[0] + a, S.digitsIn[0])} fontSize={11.5} space={70} />
            <SvgMath x={boxIn[0][0] - 4} y={boxIn[0][1]} anchor="end" math={num(p0[1] - b, S.digitsIn[1])} fontSize={11.5} space={34} />
            <SvgMath x={boxIn[0][0] - 4} y={boxIn[1][1]} anchor="end" math={num(p0[1] + b, S.digitsIn[1])} fontSize={11.5} space={34} />
            <SvgMath x={(boxIn[0][0] + boxIn[1][0]) / 2} y={IH - 14} math={S.inNames[0]} fontSize={14} />
            <SvgMath x={14} y={IH / 2} math={S.inNames[1]} fontSize={14} />
          </svg>
          <svg className={styles.svg} viewBox={`0 0 ${OW} ${OH}`} style={{maxWidth: `${OW}px`}} role="img" aria-label={label}>
            <defs>
              <clipPath id={`lupa-${preset}-${mode}`}>
                <rect x={2} y={2} width={OW - 4} height={OH - 4} rx={6} />
              </clipPath>
            </defs>
            <rect x={1} y={1} width={OW - 2} height={OH - 2} rx={6} fill="none" stroke="var(--ifm-color-emphasis-300)" />
            <text x={10} y={18} fontSize={12.5} fill={textColor}>saída</text>
            <g clipPath={`url(#lupa-${preset}-${mode})`}>
              {colunas && (
                <path
                  d={`${line(PO, boundary)} Z`}
                  fill="var(--mv-tone-3)"
                  fillOpacity="var(--mv-fill-opacity)"
                  stroke="none"
                />
              )}
              {colunas ? (
                <path
                  d={`${line(PO, [linAt(-1, -1), linAt(1, -1), linAt(1, 1), linAt(-1, 1)])} Z`}
                  fill="none"
                  stroke="var(--ifm-color-emphasis-700)"
                  strokeWidth={1.4}
                  strokeDasharray="5 4"
                />
              ) : (
                linLines.map((ln, i) => (
                  <path key={`l${i}`} d={line(PO, ln)} fill="none" stroke={toneVar(2)} strokeWidth={1.5} strokeDasharray="5 4" />
                ))
              )}
              {trueLines.map((ln, i) => (
                <path key={`t${i}`} d={line(PO, ln)} fill="none" stroke={colunas ? toneVar(3) : toneVar(1)} strokeWidth={1.5} />
              ))}
              <circle cx={PO(F0)[0]} cy={PO(F0)[1]} r={4} fill="var(--ifm-color-emphasis-800)" />
              {colunas && (
                <>
                  <Arrow P={PO} from={F0} to={[F0[0] + stepX[0], F0[1] + stepX[1]]} tone={1} />
                  <Arrow P={PO} from={F0} to={[F0[0] + stepY[0], F0[1] + stepY[1]]} tone={2} />
                  <circle cx={PO(realX)[0]} cy={PO(realX)[1]} r={4.5} fill="var(--mv-paper)" stroke={toneVar(1)} strokeWidth={2} />
                  <circle cx={PO(realY)[0]} cy={PO(realY)[1]} r={4.5} fill="var(--mv-paper)" stroke={toneVar(2)} strokeWidth={2} />
                </>
              )}
            </g>
            {/* barra de escala */}
            <line x1={14} y1={OH - 16} x2={14 + bar * unitPx} y2={OH - 16} stroke="var(--ifm-color-emphasis-800)" strokeWidth={2} />
            <line x1={14} y1={OH - 20} x2={14} y2={OH - 12} stroke="var(--ifm-color-emphasis-800)" strokeWidth={2} />
            <line x1={14 + bar * unitPx} y1={OH - 20} x2={14 + bar * unitPx} y2={OH - 12} stroke="var(--ifm-color-emphasis-800)" strokeWidth={2} />
            <SvgMath
              x={20 + bar * unitPx}
              y={OH - 16}
              anchor="start"
              math={`${num(bar, 3)}${S.unitOut ? `\\text{ ${S.unitOut}}` : ''}`}
              fontSize={11.5}
              halo
              space={90}
            />
          </svg>
        </div>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>{S.sliderLabel(s)}</span>
          <input
            type="range"
            min={S.slider.min}
            max={S.slider.max}
            step={S.slider.step}
            value={s}
            onChange={(e) => setS(Number(e.target.value))}
            aria-label="Tamanho da caixa"
          />
        </label>
      </div>
      <div className={shared.readout} aria-live="polite">
        {colunas ? (
          <>
            <p className={shared.formula}>
              <Formula
                math={`J = \\begin{bmatrix} ${num(J[0][0])} & ${num(J[0][1])} \\\\ ${num(J[1][0])} & ${num(J[1][1])} \\end{bmatrix},\\qquad \\lvert \\det J \\rvert = ${num(Math.abs(det(J)))}`}
              />
            </p>
            <p>
              <span className={styles.col1}>Passo ({numText(a, 3)}; 0) em {S.inNames[0]}</span>: a jacobiana prevê{' '}
              <Formula math={pairTex(stepX)} />, e a função anda <Formula math={pairTex(rel(realX))} /> (até a bolinha azul vazada).
            </p>
            <p>
              <span className={styles.col2}>Passo (0; {numText(b, 3)}) em {S.inNames[1]}</span>: a jacobiana prevê{' '}
              <Formula math={pairTex(stepY)} />, e a função anda <Formula math={pairTex(rel(realY))} /> (até a bolinha laranja vazada).
            </p>
            <p>
              <span className={styles.col3}>Área da imagem do quadradinho ÷ área do quadradinho</span>: {numText(areaRatio, 3)}. O
              paralelogramo tracejado tem exatamente {numText(Math.abs(det(J)), 2)} vezes a área do quadradinho.
            </p>
          </>
        ) : (
          <>
            <p>
              Maior passo na tela (malha da jacobiana): <strong>{numText(D, 3)} {S.unitOut}</strong>.
            </p>
            <p>
              Maior distância entre um nó da <span className={styles.col1}>malha verdadeira</span> e o nó correspondente da{' '}
              <span className={styles.col2}>malha da jacobiana</span>: <strong>{numText(E, 4)} {S.unitOut}</strong>, ou{' '}
              <strong>{numText((100 * E) / D, 1)}%</strong> do maior passo.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
