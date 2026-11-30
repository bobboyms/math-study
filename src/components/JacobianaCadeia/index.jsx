import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import styles from '../LinearGridMorph/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {MatrixSvg, toneVar} from '../JacobianaTabela/matriz';

// A regra da cadeia com jacobianas (lição 9.36), no exemplo
// f(x, y) = (x² − y, xy) = (u, v) e g(u, v) = (uv, u + v²) = (z, w), no ponto
// (x, y) = (2, 1), onde (u, v) = (3, 2).
//
// Em cima, a árvore de dependências: x e y alimentam u e v, que alimentam z e
// w. Cada botão escolhe uma casa da jacobiana da composta; a animação acende
// o caminho que passa por u (tom 1), depois o que passa por v (tom 2), e por
// fim a soma (tom 3). Embaixo, o produto J_g J_f com as mesmas cores: a linha
// da saída em J_g, a coluna da entrada em J_f e a casa do resultado.

const JF = [
  [4, -1],
  [1, 2],
];
const JG = [
  [2, 3],
  [1, 4],
];
const JR = [
  [11, 4],
  [8, 7],
];
const IN = ['x', 'y'];
const MID = ['u', 'v'];
const OUT = ['z', 'w'];
const VAL = {x: 2, y: 1, u: 3, v: 2, z: 6, w: 7};
const tex = (n) => (n < 0 ? `-${-n}` : `${n}`);
const paren = (n) => (n < 0 ? `(${tex(n)})` : tex(n));

export default function JacobianaCadeia({caption, initial = [0, 0]}) {
  const [cell, setCell] = useState(initial); // [i saída, j entrada]
  const {ref, t, play, playing} = useAnimation({duration: 3});
  const [i, j] = cell;
  const sA = stage(t, 0.1, 0.8);
  const sB = stage(t, 1.0, 1.7);
  const sR = stage(t, 1.9, 2.6);

  // ---------- árvore de dependências
  const W = 430;
  const H = 236;
  const cx = [56, 215, 374];
  const cy = [82, 186];
  const NR = 19;
  const edge = (x1, y1, x2, y2, on, tone, op, key, lab, labSide) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const L = Math.hypot(dx, dy);
    const ux = dx / L;
    const uy = dy / L;
    const a = [x1 + ux * NR, y1 + uy * NR];
    const b = [x2 - ux * (NR + 3), y2 - uy * (NR + 3)];
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    // rótulo afastado da linha, para o lado pedido (−1: acima, 1: abaixo)
    const nx = -uy * labSide;
    const ny = ux * labSide;
    const h = 9;
    return (
      <g key={key}>
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--mv-guide)" strokeWidth={1.2} strokeOpacity={0.7} />
        {on && (
          <g opacity={op}>
            <line x1={a[0]} y1={a[1]} x2={b[0] - ux * h * 0.8} y2={b[1] - uy * h * 0.8} stroke={toneVar(tone)} strokeWidth={3} strokeLinecap="round" />
            <path
              d={`M ${b[0]} ${b[1]} L ${b[0] - ux * h - uy * h * 0.5} ${b[1] - uy * h + ux * h * 0.5} L ${b[0] - ux * h + uy * h * 0.5} ${b[1] - uy * h - ux * h * 0.5} Z`}
              fill={toneVar(tone)}
            />
            <SvgMath x={mid[0] + nx * 15} y={mid[1] + ny * 15} math={lab} fontSize={14} tone={tone} halo space={40} />
          </g>
        )}
      </g>
    );
  };
  const edges = [];
  // primeira camada: entrada k → meio m, derivada JF[m][k]
  for (let k = 0; k < 2; k += 1) {
    for (let m = 0; m < 2; m += 1) {
      const on = k === j;
      const tone = m === 0 ? 1 : 2;
      const op = m === 0 ? sA : sB;
      const side = m === 0 ? -1 : 1;
      edges.push(edge(cx[0], cy[k], cx[1], cy[m], on, tone, op, `a${k}${m}`, tex(JF[m][k]), k === m ? side : m === 0 ? 1 : -1));
    }
  }
  // segunda camada: meio m → saída o, derivada JG[o][m]
  for (let m = 0; m < 2; m += 1) {
    for (let o = 0; o < 2; o += 1) {
      const on = o === i;
      const tone = m === 0 ? 1 : 2;
      const op = m === 0 ? sA : sB;
      const side = m === 0 ? -1 : 1;
      edges.push(edge(cx[1], cy[m], cx[2], cy[o], on, tone, op, `b${m}${o}`, tex(JG[o][m]), m === o ? side : m === 0 ? 1 : -1));
    }
  }
  const node = (x, y, name, active, tone) => (
    <g key={name}>
      <circle cx={x} cy={y} r={NR} fill="var(--mv-paper)" stroke={active ? toneVar(tone) : 'var(--ifm-color-emphasis-700)'} strokeWidth={active ? 2.6 : 1.5} />
      <SvgMath x={x} y={y} math={name} fontSize={16} space={2 * NR} />
      <SvgMath x={x} y={y + NR + 13} math={`${name} = ${VAL[name]}`} fontSize={12} space={70} />
    </g>
  );
  const textColor = 'var(--ifm-color-emphasis-800)';

  // ---------- produto de matrizes
  const cw = 40;
  const ch = 34;
  const mw = 2 * cw + 16 + 26;
  const gap = 34;
  const MW = 3 * mw + 2 * gap + 8;
  const MH = 24 + 2 * ch + 8 + 34;
  const xs = [4, 4 + mw + gap, 4 + 2 * (mw + gap)];
  const show = (a) => a >= 0.5;
  const jgTone = (r, c) => (r === i ? (c === 0 ? (show(sA) ? 1 : 0) : show(sB) ? 2 : 0) : 0);
  const jfTone = (r, c) => (c === j ? (r === 0 ? (show(sA) ? 1 : 0) : show(sB) ? 2 : 0) : 0);
  const jrTone = (r, c) => (r === i && c === j && show(sR) ? 3 : 0);
  const resEntries = JR.map((row, r) => row.map((v, c) => (r === i && c === j && !show(sR) ? '?' : tex(v))));
  const num = (k) => (k === 0 ? 1 : 2);

  const o = OUT[i];
  const inp = IN[j];
  const d = (a, b) => `\\frac{\\partial ${a}}{\\partial ${b}}`;
  // em duas linhas, para não quebrar no meio da conta no celular
  const formula = `\\displaystyle \\begin{aligned} ${d(o, inp)} &= \\underbrace{${d(o, 'u')}\\,${d('u', inp)}}_{\\text{por } u} + \\underbrace{${d(o, 'v')}\\,${d('v', inp)}}_{\\text{por } v} \\\\ &= ${tex(JG[i][0])} \\times ${paren(JF[0][j])} + ${tex(JG[i][1])} \\times ${paren(JF[1][j])} = ${tex(JR[i][j])} \\end{aligned}`;

  return (
    <div className={shared.wrapper} data-explorer="jacobiana-cadeia">
      <figure className={styles.figure} ref={ref}>
        <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} style={{maxWidth: `${W}px`}} role="img" aria-label="Árvore de dependências de x e y até z e w, passando por u e v">
          <text x={cx[0]} y={22} textAnchor="middle" fontSize={12.5} fill={textColor}>entrada</text>
          <text x={cx[1]} y={22} textAnchor="middle" fontSize={12.5} fill={textColor}>saída de f</text>
          <text x={cx[2]} y={22} textAnchor="middle" fontSize={12.5} fill={textColor}>saída de g</text>
          <SvgMath x={(cx[0] + cx[1]) / 2} y={36} math="f" fontSize={15} space={30} />
          <SvgMath x={(cx[1] + cx[2]) / 2} y={36} math="g" fontSize={15} space={30} />
          {edges}
          {IN.map((n, k) => node(cx[0], cy[k], n, k === j && sA > 0.5, 3))}
          {MID.map((n, k) => node(cx[1], cy[k], n, (k === 0 ? sA : sB) > 0.5, k === 0 ? 1 : 2))}
          {OUT.map((n, k) => node(cx[2], cy[k], n, k === i && sR > 0.5, 3))}
        </svg>
        <svg className={styles.svg} viewBox={`0 0 ${MW} ${MH}`} style={{maxWidth: `${MW}px`}} role="img" aria-label="O produto da jacobiana de g pela jacobiana de f">
          <MatrixSvg x={xs[0]} y={0} entries={JG.map((r) => r.map(tex))} cellW={cw} cellH={ch} cellTone={jgTone} rowLabels={OUT} colLabels={MID} labelW={26} fontSize={15} />
          <SvgMath x={xs[0] + mw + gap / 2} y={24 + 4 + ch} math="\times" fontSize={16} space={30} />
          <MatrixSvg x={xs[1]} y={0} entries={JF.map((r) => r.map(tex))} cellW={cw} cellH={ch} cellTone={jfTone} rowLabels={MID} colLabels={IN} labelW={26} fontSize={15} />
          <SvgMath x={xs[1] + mw + gap / 2} y={24 + 4 + ch} math="=" fontSize={16} space={30} />
          <MatrixSvg x={xs[2]} y={0} entries={resEntries} cellW={cw} cellH={ch} cellTone={jrTone} rowLabels={OUT} colLabels={IN} labelW={26} fontSize={15} />
          <SvgMath x={xs[0] + mw / 2 + 13} y={MH - 14} math="J_g(3,\ 2)" fontSize={13} space={mw} />
          <SvgMath x={xs[1] + mw / 2 + 13} y={MH - 14} math="J_f(2,\ 1)" fontSize={13} space={mw} />
          <SvgMath x={xs[2] + mw / 2 + 13} y={MH - 14} math="J_{g \circ f}(2,\ 1)" fontSize={13} space={mw} />
        </svg>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.buttons} role="group" aria-label="Escolha uma casa da jacobiana da composta">
        {[0, 1].map((r) =>
          [0, 1].map((c) => (
            <button
              key={`${r}${c}`}
              type="button"
              className={r === i && c === j ? styles.active : undefined}
              aria-pressed={r === i && c === j}
              onClick={() => {
                setCell([r, c]);
                play();
              }}
            >
              ∂{OUT[r]}/∂{IN[c]}
            </button>
          )),
        )}
        <button type="button" onClick={() => play()} disabled={playing}>
          Ver de novo
        </button>
      </div>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={formula} />
        </p>
        <p>
          A <span className={styles.col1}>parcela por u</span> e a <span className={styles.col2}>parcela por v</span> são os dois caminhos
          de {inp} até {o} na árvore. Na matriz, elas são a linha de {o} em J<sub>g</sub> vezes a coluna de {inp} em J<sub>f</sub>, casa a
          casa: o produto linha por coluna da entrada ({num(i)}, {num(j)}).
        </p>
      </div>
    </div>
  );
}
