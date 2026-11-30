import React from 'react';
import SvgMath from '../mathviz/SvgMath';

// Peças de desenho comuns às figuras da lição 9.36 (matriz jacobiana):
// JacobianaTabela, JacobianaCadeia e JacobianaRetro.
//
// A matriz é desenhada em SVG, casa por casa, e não com o \begin{bmatrix} do
// KaTeX, porque as figuras pintam linhas, colunas e casas com os tons do site
// (--mv-tone-1..3), e o KaTeX não aceita cor vinda de variável CSS.

export const toneVar = (tone) =>
  tone ? `var(--mv-tone-${tone})` : 'var(--ifm-color-emphasis-700)';

// Matriz com colchetes. `entries` é uma lista de linhas, cada casa um texto em
// LaTeX. `cellTone(i, j)` devolve o tom da casa (0 ou nada: sem destaque).
// `rowLabels` vão à esquerda e `colLabels` em cima, fora dos colchetes.
// Devolve também a largura e a altura ocupadas, para quem monta a figura.
export function matrixSize({entries, cellW = 56, cellH = 34, rowLabels, colLabels, labelW = 30, labelH = 24}) {
  const m = entries.length;
  const n = entries[0].length;
  const w = n * cellW + 16 + (rowLabels ? labelW : 0);
  const h = m * cellH + 8 + (colLabels ? labelH : 0);
  return {w, h, m, n};
}

export function MatrixSvg({
  x,
  y,
  entries,
  cellW = 56,
  cellH = 34,
  cellTone,
  rowLabels,
  colLabels,
  labelTone,
  labelW = 30,
  labelH = 24,
  fontSize = 14,
  opacity = 1,
}) {
  const m = entries.length;
  const n = entries[0].length;
  const left = x + (rowLabels ? labelW : 0) + 8;
  const top = y + (colLabels ? labelH : 0) + 4;
  const W = n * cellW;
  const H = m * cellH;
  const bracket = (side) => {
    const bx = side === 'l' ? left - 4 : left + W + 4;
    const d = side === 'l' ? 6 : -6;
    return `M ${bx + d} ${top - 2} L ${bx} ${top - 2} L ${bx} ${top + H + 2} L ${bx + d} ${top + H + 2}`;
  };
  const cells = [];
  for (let i = 0; i < m; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const tone = cellTone ? cellTone(i, j) : 0;
      const cx = left + j * cellW;
      const cy = top + i * cellH;
      cells.push(
        <g key={`c${i}-${j}`}>
          {tone ? (
            <rect
              x={cx + 2}
              y={cy + 2}
              width={cellW - 4}
              height={cellH - 4}
              rx={5}
              fill={toneVar(tone)}
              fillOpacity={0.18}
              stroke={toneVar(tone)}
              strokeWidth={1.6}
            />
          ) : null}
          <SvgMath x={cx + cellW / 2} y={cy + cellH / 2} math={entries[i][j]} fontSize={fontSize} space={cellW} />
        </g>,
      );
    }
  }
  return (
    <g opacity={opacity}>
      {cells}
      <path d={bracket('l')} fill="none" stroke="var(--ifm-color-emphasis-800)" strokeWidth={1.6} />
      <path d={bracket('r')} fill="none" stroke="var(--ifm-color-emphasis-800)" strokeWidth={1.6} />
      {rowLabels &&
        rowLabels.map((lb, i) => (
          <SvgMath
            key={`r${i}`}
            x={x + labelW - 4}
            y={top + i * cellH + cellH / 2}
            anchor="end"
            math={lb}
            fontSize={fontSize - 1}
            tone={labelTone ? labelTone('row', i) : undefined}
            space={labelW}
          />
        ))}
      {colLabels &&
        colLabels.map((lb, j) => (
          <SvgMath
            key={`k${j}`}
            x={left + j * cellW + cellW / 2}
            y={y + labelH / 2}
            math={lb}
            fontSize={fontSize - 1}
            tone={labelTone ? labelTone('col', j) : undefined}
            space={cellW}
          />
        ))}
    </g>
  );
}

// Número em texto comum, com vírgula decimal e o sinal de menos tipográfico.
export function numText(value, digits = 2) {
  const r = Number(Number(value).toFixed(digits));
  const v = Object.is(r, -0) ? 0 : r;
  return String(v).replace('.', ',').replace('-', '−');
}

// Número em LaTeX com vírgula decimal.
export function num(value, digits = 2) {
  const r = Number(Number(value).toFixed(digits));
  const v = Object.is(r, -0) ? 0 : r;
  return String(v).replace('.', '{,}');
}
