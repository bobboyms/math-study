import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';

// xᵀAx como uma tabela de parcelas a_jk x_j x_k (lição 9.37).
//
// A casa (j, k) guarda a parcela a_jk x_j x_k. Ao escolher a coordenada x_i,
// acendem as casas que dependem dela: a linha i (onde x_i é o fator da
// esquerda, azul) e a coluna i (onde x_i é o fator de cima, laranja). A casa
// da diagonal está nas duas (verde) e contribui 2a_ii x_i, um a_ii x_i por
// lista. Somando a linha dá (Ax)_i; somando a coluna dá (Aᵀx)_i.

const DEFAULT_A = [
  [1, 2, 0],
  [0, 3, 1],
  [2, 0, 1],
];
const DEFAULT_X = [1, -1, 2];
const CW = 116;
const CH = 58;
const LEFT = 56;
const TOP = 52;
const tone = (k) => `var(--mv-tone-${k})`;

const par = (v) => (v < 0 ? `(${v})` : `${v}`);
const plusTerms = (terms) =>
  terms
    .map((s, i) => (i === 0 ? s : s.startsWith('-') ? ` - ${s.slice(1)}` : ` + ${s}`))
    .join('');

export default function GradVetorTabela({A = DEFAULT_A, x = DEFAULT_X, caption}) {
  const n = A.length;
  const [sel, setSel] = useState(0);
  const W = LEFT + n * CW + 12;
  const H = TOP + n * CH + 12;
  const f = (v) => v.reduce((s, vj, j) => s + v.reduce((t, vk, k) => t + A[j][k] * vj * vk, 0), 0);

  const Ax = A.map((row) => row.reduce((s, a, k) => s + a * x[k], 0));
  const ATx = A[0].map((_, k) => A.reduce((s, row, j) => s + row[k] * x[j], 0));
  const grad = Ax.map((v, i) => v + ATx[i]);
  const h = 1e-3;
  const cd = x.map((_, i) => {
    const up = x.map((v, k) => (k === i ? v + h : v));
    const dn = x.map((v, k) => (k === i ? v - h : v));
    return (f(up) - f(dn)) / (2 * h);
  });

  const i = sel;
  const rowSym = A[i].map((_, k) => `a_{${i + 1}${k + 1}}x_${k + 1}`);
  const colSym = A.map((_, j) => `a_{${j + 1}${i + 1}}x_${j + 1}`);
  const rowNum = A[i].map((a, k) => `${a} \\times ${par(x[k])}`);
  const colNum = A.map((row, j) => `${row[i]} \\times ${par(x[j])}`);

  return (
    <div className={shared.wrapper} data-explorer="grad-vetor-tabela">
      <figure className={geo.figure} style={{margin: 0}}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label={`Tabela das parcelas de x transposto A x. A coordenada x${i + 1} aparece na linha ${i + 1} e na coluna ${i + 1}.`}
        >
          {x.map((v, k) => (
            <SvgMath key={`c${k}`} x={LEFT + k * CW + CW / 2} y={TOP - 30} math={`x_${k + 1} = ${v}`} fontSize={13} tone={k === i ? 2 : undefined} />
          ))}
          {x.map((v, j) => (
            <SvgMath key={`r${j}`} x={LEFT - 8} y={TOP + j * CH + CH / 2} anchor="end" math={`x_${j + 1}`} fontSize={14} tone={j === i ? 1 : undefined} space={LEFT - 8} />
          ))}
          {A.map((row, j) =>
            row.map((a, k) => {
              const inRow = j === i;
              const inCol = k === i;
              const k0 = inRow && inCol ? 3 : inRow ? 1 : inCol ? 2 : 0;
              const fill = k0 ? tone(k0) : 'none';
              let deriv = null;
              if (inRow && inCol) deriv = `2a_{${i + 1}${i + 1}}x_${i + 1} = ${2 * a * x[i]}`;
              else if (inRow) deriv = `a_{${i + 1}${k + 1}}x_${k + 1} = ${a * x[k]}`;
              else if (inCol) deriv = `a_{${j + 1}${i + 1}}x_${j + 1} = ${a * x[j]}`;
              const cx = LEFT + k * CW + CW / 2;
              const cy = TOP + j * CH;
              return (
                <g key={`${j}${k}`}>
                  <rect x={LEFT + k * CW} y={cy} width={CW} height={CH} fill={fill} fillOpacity={k0 ? 0.18 : 0} stroke="var(--ifm-color-emphasis-500)" strokeWidth={1} />
                  <SvgMath x={cx} y={cy + 18} math={`a_{${j + 1}${k + 1}}x_${j + 1}x_${k + 1}`} fontSize={14} />
                  {deriv ? (
                    <SvgMath x={cx} y={cy + 40} math={`\\to ${deriv}`} fontSize={12} tone={k0} />
                  ) : (
                    <SvgMath x={cx} y={cy + 40} math={`${a} \\times ${par(x[j])} \\times ${par(x[k])}`} fontSize={11} />
                  )}
                </g>
              );
            }),
          )}
        </svg>
        <figcaption className={geo.caption}>
          {caption ??
            'Cada casa é uma parcela de xᵀAx. Escolha a coordenada: acendem a linha dela (azul) e a coluna dela (laranja); a casa da diagonal, verde, está nas duas. A seta mostra a derivada de cada casa acesa. As casas apagadas não têm essa coordenada e têm derivada zero.'}
        </figcaption>
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula} style={{color: tone(1)}}>
          <Formula math={`\\text{linha ${i + 1}: } ${rowSym.join(' + ')} = ${plusTerms(rowNum)} = ${Ax[i]} = (A\\vec{x})_${i + 1}`} />
        </p>
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula math={`\\text{coluna ${i + 1}: } ${colSym.join(' + ')} = ${plusTerms(colNum)} = ${ATx[i]} = (A^{\\mathsf{T}}\\vec{x})_${i + 1}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\frac{\\partial f}{\\partial x_${i + 1}} = ${Ax[i]} + ${par(ATx[i])} = ${grad[i]}; \\quad \\text{diferença central: } ${Number(cd[i].toFixed(4)).toString().replace('.', '{,}')}`} />
        </p>
      </div>
      <div className={shared.buttons}>
        {x.map((_, k) => (
          <button key={k} type="button" aria-pressed={k === i} onClick={() => setSel(k)}>
            Derivar em x{['₁', '₂', '₃', '₄'][k]}
          </button>
        ))}
      </div>
    </div>
  );
}
