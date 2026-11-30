import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import styles from '../LinearGridMorph/styles.module.css';
import {MatrixSvg, matrixSize, toneVar} from './matriz';

// A matriz jacobiana como tabela (lição 9.36): uma linha por saída, uma
// coluna por entrada. À esquerda, o diagrama das ligações: cada entrada liga
// a cada saída, e cada ligação é uma derivada parcial. À direita, a matriz.
// Os botões destacam uma linha (as ligações que chegam a uma saída: tom 1) ou
// uma coluna (as ligações que saem de uma entrada: tom 2), no diagrama e na
// matriz ao mesmo tempo.
//
// Cada preset: {label, formula, inputs, outputs, inputsText, outputsText,
// entries, cellW, rowNote, colNote, atPoint}. `inputs` e `outputs` em LaTeX;
// `inputsText` e `outputsText` em texto comum, para os botões.

const NODE_R = 17;
const GAP = 58;

function Ligacoes({inputs, outputs, sel}) {
  const n = inputs.length;
  const m = outputs.length;
  const rows = Math.max(m, n);
  const H = rows * GAP + 46;
  const W = 250;
  const xi = 52;
  const xo = W - 52;
  const yAt = (k, count) => 46 + (rows - count) * (GAP / 2) + k * GAP + GAP / 2 - 6;
  const edges = [];
  for (let j = 0; j < n; j += 1) {
    for (let i = 0; i < m; i += 1) {
      const on = (sel.kind === 'row' && sel.idx === i) || (sel.kind === 'col' && sel.idx === j);
      const tone = on ? (sel.kind === 'row' ? 1 : 2) : 0;
      const y1 = yAt(j, n);
      const y2 = yAt(i, m);
      edges.push(
        <line
          key={`e${j}-${i}`}
          x1={xi + NODE_R}
          y1={y1}
          x2={xo - NODE_R - 6}
          y2={y2}
          stroke={on ? toneVar(tone) : 'var(--mv-guide)'}
          strokeWidth={on ? 3 : 1.3}
          strokeOpacity={on ? 1 : 0.7}
          markerEnd={undefined}
        />,
      );
      if (on) {
        const ex = xo - NODE_R - 2;
        const len = Math.hypot(ex - (xi + NODE_R), y2 - y1);
        const ux = (ex - (xi + NODE_R)) / len;
        const uy = (y2 - y1) / len;
        const s = 9;
        edges.push(
          <path
            key={`h${j}-${i}`}
            d={`M ${ex} ${y2} L ${ex - ux * s - uy * s * 0.5} ${y2 - uy * s + ux * s * 0.5} L ${ex - ux * s + uy * s * 0.5} ${y2 - uy * s - ux * s * 0.5} Z`}
            fill={toneVar(tone)}
          />,
        );
      }
    }
  }
  const node = (cx, cy, math, on, tone, key) => (
    <g key={key}>
      <circle
        cx={cx}
        cy={cy}
        r={NODE_R}
        fill="var(--mv-paper)"
        stroke={on ? toneVar(tone) : 'var(--ifm-color-emphasis-700)'}
        strokeWidth={on ? 2.6 : 1.5}
      />
      <SvgMath x={cx} y={cy} math={math} fontSize={15} tone={on ? tone : undefined} space={2 * NODE_R} />
    </g>
  );
  return (
    <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} style={{maxWidth: `${W}px`}} role="img" aria-label="Ligações entre as entradas e as saídas">
      <text x={xi} y={18} textAnchor="middle" fontSize={13} fill="var(--ifm-color-emphasis-800)">entradas</text>
      <text x={xo} y={18} textAnchor="middle" fontSize={13} fill="var(--ifm-color-emphasis-800)">saídas</text>
      {edges}
      {inputs.map((lb, j) => node(xi, yAt(j, n), lb, sel.kind === 'col' && sel.idx === j, 2, `i${j}`))}
      {outputs.map((lb, i) => node(xo, yAt(i, m), lb, sel.kind === 'row' && sel.idx === i, 1, `o${i}`))}
    </svg>
  );
}

export default function JacobianaTabela({presets, initialPreset = 0, initialSel = {kind: 'row', idx: 0}, caption, label = 'A jacobiana como tabela de derivadas parciais'}) {
  const [pi, setPi] = useState(initialPreset);
  const [sel, setSel] = useState(initialSel);
  const P = presets[pi];
  const m = P.outputs.length;
  const n = P.inputs.length;
  const cellW = P.cellW ?? 76;
  const cellH = 40;
  const size = matrixSize({entries: P.entries, cellW, cellH, rowLabels: true, colLabels: true});
  const MW = Math.max(size.w + 8, 160);
  const MH = size.h + 30;

  const cellTone = (i, j) => {
    if (sel.kind === 'row' && sel.idx === i) return 1;
    if (sel.kind === 'col' && sel.idx === j) return 2;
    return 0;
  };
  const labelTone = (kind, k) => {
    if (kind === 'row' && sel.kind === 'row' && sel.idx === k) return 1;
    if (kind === 'col' && sel.kind === 'col' && sel.idx === k) return 2;
    return undefined;
  };
  const d = (o, i) => `\\frac{\\partial ${o}}{\\partial ${i}}`;

  let math;
  let text;
  if (sel.kind === 'row') {
    const o = P.outputs[sel.idx];
    const parts = P.inputs.map((inp) => d(o, inp)).join(' & ');
    const vals = P.entries[sel.idx].join(' & ');
    math = `\\text{linha de } ${o}:\\quad \\begin{bmatrix} ${parts} \\end{bmatrix} = \\begin{bmatrix} ${vals} \\end{bmatrix}`;
    text = `A linha de ${P.outputsText[sel.idx]} junta as derivadas parciais dessa saída, uma para cada entrada. ${P.rowNote ?? ''}`;
  } else {
    const inp = P.inputs[sel.idx];
    const parts = P.outputs.map((o) => d(o, inp)).join(' \\\\[6pt] ');
    const vals = P.entries.map((row) => row[sel.idx]).join(' \\\\[6pt] ');
    math = `\\text{coluna de } ${inp}:\\quad \\begin{bmatrix} ${parts} \\end{bmatrix} = \\begin{bmatrix} ${vals} \\end{bmatrix}`;
    text = `A coluna de ${P.inputsText[sel.idx]} diz como cada saída reage quando só ${P.inputsText[sel.idx]} muda. ${P.colNote ?? ''}`;
  }

  return (
    <div className={shared.wrapper} data-explorer="jacobiana-tabela">
      <figure className={styles.figure}>
        {P.formula && (
          <div className={shared.formula} style={{textAlign: 'center'}}>
            <Formula math={P.formula} />
          </div>
        )}
        <div className={styles.row}>
          <Ligacoes inputs={P.inputs} outputs={P.outputs} sel={sel} />
          <svg className={styles.svg} viewBox={`0 0 ${MW} ${MH}`} style={{maxWidth: `${MW}px`}} role="img" aria-label={label}>
            <MatrixSvg
              x={4}
              y={4}
              entries={P.entries}
              cellW={cellW}
              cellH={cellH}
              cellTone={cellTone}
              labelTone={labelTone}
              rowLabels={P.outputs}
              colLabels={P.inputs}
              fontSize={15}
            />
            <text x={MW / 2 + 15} y={MH - 6} textAnchor="middle" fontSize={12.5} fill="var(--ifm-color-emphasis-800)">
              {`${m} ${m === 1 ? 'linha' : 'linhas'} × ${n} ${n === 1 ? 'coluna' : 'colunas'}`}
            </text>
          </svg>
        </div>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      {presets.length > 1 && (
        <div className={shared.buttons} role="group" aria-label="Escolha a função">
          {presets.map((p, i) => (
            <button
              key={p.label}
              type="button"
              className={i === pi ? styles.active : undefined}
              aria-pressed={i === pi}
              onClick={() => {
                setPi(i);
                // o caso “uma entrada” abre na coluna, onde está a nota dele
                setSel(p.colNote && !p.rowNote ? {kind: 'col', idx: 0} : {kind: 'row', idx: 0});
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}
      <div className={shared.buttons} role="group" aria-label="Destaque uma linha ou uma coluna">
        {P.outputsText.map((o, i) => (
          <button
            key={`r${i}`}
            type="button"
            className={sel.kind === 'row' && sel.idx === i ? styles.active : undefined}
            aria-pressed={sel.kind === 'row' && sel.idx === i}
            onClick={() => setSel({kind: 'row', idx: i})}
          >
            Linha de {o}
          </button>
        ))}
        {P.inputsText.map((inp, j) => (
          <button
            key={`k${j}`}
            type="button"
            className={sel.kind === 'col' && sel.idx === j ? styles.active : undefined}
            aria-pressed={sel.kind === 'col' && sel.idx === j}
            onClick={() => setSel({kind: 'col', idx: j})}
          >
            Coluna de {inp}
          </button>
        ))}
      </div>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={math} />
        </p>
        <p>{text}</p>
        {P.atPoint && (
          <p className={shared.formula}>
            <Formula math={P.atPoint} />
          </p>
        )}
      </div>
    </div>
  );
}
