import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import styles from '../LinearGridMorph/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {toneVar} from '../JacobianaTabela/matriz';

// A retropropagação como produto de jacobianas (lição 9.36). A rede da lição:
// x = (1, 2) → camada z = Wx + b → ReLU → a → perda L = (a₁ − 2)² + (a₂ − 3)².
// A jacobiana da perda em relação a x é o produto J_L · J_ReLU · W, e o
// produto pode ser feito em duas ordens (os parênteses mudam de lugar, o
// resultado não muda):
// - começando pela perda (retropropagação): o que passa de um passo ao outro
//   é sempre uma linha, e cada passo é linha vezes matriz;
// - começando pela entrada: o passo do meio é matriz vezes matriz.
// Os botões escolhem a ordem; a animação acende, na rede de cima, as
// jacobianas já engolidas e mostra os passos um a um, com a contagem de
// multiplicações.

const M = {
  JL: '\\begin{bmatrix} -2 & -6 \\end{bmatrix}',
  JR: '\\begin{bmatrix} 1 & 0 \\\\ 0 & 0 \\end{bmatrix}',
  W: '\\begin{bmatrix} 2 & -1 \\\\ 1 & 1 \\end{bmatrix}',
  row1: '\\begin{bmatrix} -2 & 0 \\end{bmatrix}',
  mat1: '\\begin{bmatrix} 2 & -1 \\\\ 0 & 0 \\end{bmatrix}',
  res: '\\begin{bmatrix} -4 & 2 \\end{bmatrix}',
};

const ORDERS = {
  saida: {
    label: 'Começar pela perda (retropropagação)',
    tone: 1,
    steps: [
      {math: `${M.JL}\\,${M.JR} = ${M.row1}`, text: 'linha vezes matriz 2 × 2: 4 multiplicações', boxes: [2, 1]},
      {math: `${M.row1}\\,${M.W} = ${M.res}`, text: 'linha vezes matriz 2 × 2: 4 multiplicações', boxes: [2, 1, 0]},
    ],
    total: 'Total: 8 multiplicações. O que passa de um passo ao seguinte é sempre uma linha.',
  },
  entrada: {
    label: 'Começar pela entrada',
    tone: 2,
    steps: [
      {math: `${M.JR}\\,${M.W} = ${M.mat1}`, text: 'matriz 2 × 2 vezes matriz 2 × 2: 8 multiplicações', boxes: [0, 1]},
      {math: `${M.JL}\\,${M.mat1} = ${M.res}`, text: 'linha vezes matriz 2 × 2: 4 multiplicações', boxes: [0, 1, 2]},
    ],
    total: 'Total: 12 multiplicações. O passo do meio produziu uma matriz inteira.',
  },
};

export default function JacobianaRetro({caption, initial = 'saida'}) {
  const [order, setOrder] = useState(initial);
  const {ref, t, play, playing} = useAnimation({duration: 3.6});
  const O = ORDERS[order];
  const s1 = stage(t, 0.2, 0.9);
  const s2 = stage(t, 1.5, 2.2);
  const sT = stage(t, 2.8, 3.4);
  const lit = s2 > 0.5 ? O.steps[1].boxes : s1 > 0.5 ? O.steps[0].boxes : [];

  // ---------- a rede
  const W = 440;
  const H = 120;
  const y = 58;
  const nodes = [
    {x: 22, name: '\\vec{x}', val: '(1,\\ 2)'},
    {x: 160, name: '\\vec{z}', val: '(1,\\ -1)'},
    {x: 290, name: '\\vec{a}', val: '(1,\\ 0)'},
    {x: 418, name: 'L', val: '10'},
  ];
  const boxes = [
    {x: 91, label: 'W\\vec{x} + \\vec{b}', jac: 'W'},
    {x: 225, label: '\\text{ReLU}', jac: 'J_{\\text{ReLU}}'},
    {x: 354, label: '\\text{perda}', jac: 'J_L'},
  ];
  const textColor = 'var(--ifm-color-emphasis-800)';

  return (
    <div className={shared.wrapper} data-explorer="jacobiana-retro">
      <figure className={styles.figure} ref={ref}>
        <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} style={{maxWidth: `${W}px`}} role="img" aria-label="A rede: entrada, camada, ReLU e perda, com as jacobianas de cada etapa">
          {nodes.slice(0, 3).map((n, k) => (
            <line key={`l${k}`} x1={n.x + 14} y1={y} x2={nodes[k + 1].x - 16} y2={y} stroke="var(--ifm-color-emphasis-600)" strokeWidth={1.4} />
          ))}
          {boxes.map((b, k) => {
            const on = lit.includes(k);
            return (
              <g key={`b${k}`}>
                <rect x={b.x - 34} y={y - 17} width={68} height={34} rx={6} fill="var(--mv-paper)" />
                <rect
                  x={b.x - 34}
                  y={y - 17}
                  width={68}
                  height={34}
                  rx={6}
                  fill={on ? toneVar(O.tone) : 'var(--mv-paper)'}
                  fillOpacity={on ? 0.2 : 1}
                  stroke={on ? toneVar(O.tone) : 'var(--ifm-color-emphasis-700)'}
                  strokeWidth={on ? 2.4 : 1.4}
                />
                <SvgMath x={b.x} y={y} math={b.label} fontSize={13} space={68} />
                <SvgMath x={b.x} y={y + 34} math={b.jac} fontSize={13} tone={on ? O.tone : undefined} space={68} />
              </g>
            );
          })}
          {nodes.map((n) => (
            <g key={n.name}>
              <circle cx={n.x} cy={y} r={13} fill="var(--mv-paper)" stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.5} />
              <SvgMath x={n.x} y={y} math={n.name} fontSize={14} space={26} />
              <SvgMath x={n.x} y={y - 27} math={n.val} fontSize={11.5} space={70} />
            </g>
          ))}
          <text x={W / 2} y={H - 4} textAnchor="middle" fontSize={11.5} fill={textColor}>
            embaixo de cada etapa, a sua jacobiana
          </text>
        </svg>
        <div className={shared.readout} style={{width: '100%', margin: '0.4rem 0 0'}}>
          <p className={shared.formula} style={{textAlign: 'center'}}>
            <Formula math={`\\begin{bmatrix} \\frac{\\partial L}{\\partial x_1} & \\frac{\\partial L}{\\partial x_2} \\end{bmatrix} = J_L\\, J_{\\text{ReLU}}\\, W = ${M.JL}\\,${M.JR}\\,${M.W}`} />
          </p>
          {O.steps.map((st, k) => (
            <div key={k} style={{opacity: k === 0 ? s1 : s2, transition: 'none'}}>
              <p className={shared.formula} style={{textAlign: 'center', margin: 0}}>
                <span style={{color: toneVar(O.tone), fontWeight: 600}}>Passo {k + 1}: </span>
                <Formula math={st.math} />
              </p>
              <p style={{textAlign: 'center', margin: '0.1rem 0 0.3rem', fontSize: '0.9rem'}}>{st.text}</p>
            </div>
          ))}
          <p style={{opacity: sT, textAlign: 'center', fontWeight: 600}}>{O.total}</p>
        </div>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.buttons} role="group" aria-label="Escolha a ordem do produto">
        {Object.entries(ORDERS).map(([key, o]) => (
          <button
            key={key}
            type="button"
            className={key === order ? styles.active : undefined}
            aria-pressed={key === order}
            onClick={() => {
              setOrder(key);
              play();
            }}
          >
            {o.label}
          </button>
        ))}
        <button type="button" onClick={() => play()} disabled={playing}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
