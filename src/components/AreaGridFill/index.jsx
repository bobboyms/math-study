import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Um retângulo sendo coberto por placas quadradas, fila por fila, de baixo
// para cima.
//
// É animado porque "base vezes altura" é o resumo de um processo: encher uma
// fila de `cols` placas, depois outra igual, e mais outra, até `rows` filas. O
// aluno vê as filas iguais se empilhando antes de ver a multiplicação.
//
// `cols` e `rows` podem ter vírgula (o piso de 4,5 por 3,2). Nesse caso a
// última coluna e a última fila são de placas cortadas, pintadas no segundo
// tom, e `overhang` desenha em tracejado o pedaço de cada placa que passou da
// parede e foi cortado fora: é a perda de corte.
//
// Quadro final: o retângulo coberto, com a contagem (`formula`) embaixo.

const EPS = 1e-9;

function Dim({x1, y1, x2, y2, label, vertical, side = 1}) {
  // Cota de duas pontas, com o rótulo ao lado (para fora da figura).
  const head = 5;
  const lines = vertical ? (
    <>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.25} />
      <path d={`M ${x1} ${y1} l ${-head / 1.6} ${head} l ${head * 1.25} 0 Z`} fill="var(--ifm-color-emphasis-700)" />
      <path d={`M ${x2} ${y2} l ${-head / 1.6} ${-head} l ${head * 1.25} 0 Z`} fill="var(--ifm-color-emphasis-700)" />
    </>
  ) : (
    <>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.25} />
      <path d={`M ${x1} ${y1} l ${head} ${-head / 1.6} l 0 ${head * 1.25} Z`} fill="var(--ifm-color-emphasis-700)" />
      <path d={`M ${x2} ${y2} l ${-head} ${-head / 1.6} l 0 ${head * 1.25} Z`} fill="var(--ifm-color-emphasis-700)" />
    </>
  );
  return (
    <g>
      {lines}
      {vertical ? (
        <SvgMath x={x1 - 8 * side} y={(y1 + y2) / 2} math={label} anchor={side > 0 ? 'end' : 'start'} space={x1 - 10} fontSize={14} halo />
      ) : (
        <SvgMath x={(x1 + x2) / 2} y={y1 + 16 * side} math={label} fontSize={14} halo />
      )}
    </g>
  );
}

export default function AreaGridFill({
  cols,
  rows,
  cell = 36,
  bLabel,
  hLabel,
  rowTotals = false,
  overhang = false,
  live = false,
  formula,
  caption,
  button = 'Cobrir de novo',
  ariaLabel = 'Retângulo sendo coberto por placas quadradas, uma fila de cada vez.',
}) {
  const fullCols = Math.floor(cols + EPS);
  const fullRows = Math.floor(rows + EPS);
  const partW = cols - fullCols > EPS ? cols - fullCols : 0;
  const partH = rows - fullRows > EPS ? rows - fullRows : 0;
  const nCols = fullCols + (partW ? 1 : 0);
  const nRows = fullRows + (partH ? 1 : 0);

  const rowDur = Math.min(0.7, 3.4 / nRows);
  const START = 0.3;
  const duration = START + nRows * rowDur + 0.2;
  const {ref, t, play} = useAnimation({duration});

  const extraTop = overhang && partH ? (1 - partH) * cell : 0;
  const extraRight = overhang && partW ? (1 - partW) * cell : 0;
  const L = hLabel ? 96 : 20;
  const T = 14 + extraTop;
  const R = 18 + extraRight + (rowTotals ? 44 : 0);
  const Bm = bLabel ? 46 : 16;
  const w = cols * cell;
  const h = rows * cell;
  const W = L + w + R;
  const H = T + h + Bm;
  const x0 = L;
  const y0 = T + h; // fundo do retângulo

  // Quantas filas já estão completas, para o contador.
  let done = 0;
  for (let k = 0; k < nRows; k += 1) {
    if (t >= START + (k + 1) * rowDur - 1e-6) done = k + 1;
  }

  const cells = [];
  const ghosts = [];
  for (let k = 0; k < nRows; k += 1) {
    const p = stage(t, START + k * rowDur, START + (k + 1) * rowDur);
    const ch = k < fullRows ? cell : partH * cell;
    const cy = y0 - k * cell - ch;
    for (let j = 0; j < nCols; j += 1) {
      const op = Math.max(0, Math.min(1, p * nCols - j));
      if (op <= 0) continue;
      const cw = j < fullCols ? cell : partW * cell;
      const cx = x0 + j * cell;
      const cut = j >= fullCols || k >= fullRows;
      cells.push(
        <rect
          key={`c-${k}-${j}`}
          x={cx + 1.2}
          y={cy + 1.2}
          width={Math.max(0, cw - 2.4)}
          height={Math.max(0, ch - 2.4)}
          rx={1.5}
          opacity={op}
          style={{
            fill: `var(--mv-tone-${cut ? 2 : 1})`,
            fillOpacity: 'var(--mv-fill-opacity)',
            stroke: `var(--mv-tone-${cut ? 2 : 1})`,
            strokeWidth: 1.25,
          }}
        />,
      );
      if (overhang && cut) {
        // O pedaço da placa inteira que passou da parede.
        const gx = j >= fullCols ? x0 + w : cx;
        const gw = j >= fullCols ? (1 - partW) * cell : cw;
        const fullCy = y0 - (k + 1) * cell;
        // Placa da última coluna: sobra à direita, na altura da placa.
        if (j >= fullCols) {
          ghosts.push(
            <rect key={`gr-${k}-${j}`} x={gx + 1.2} y={(k >= fullRows ? fullCy : cy) + 1.2} width={gw - 2.4} height={(k >= fullRows ? cell : ch) - 2.4} opacity={op}
              fill="none" stroke="var(--mv-tone-2)" strokeWidth={1.1} strokeDasharray="4 3" />,
          );
        }
        // Placa da última fila: sobra acima da parede de cima.
        if (k >= fullRows) {
          ghosts.push(
            <rect key={`gt-${k}-${j}`} x={cx + 1.2} y={fullCy + 1.2} width={(j >= fullCols ? cell : cw) - 2.4} height={(1 - partH) * cell - 2.4} opacity={op}
              fill="none" stroke="var(--mv-tone-2)" strokeWidth={1.1} strokeDasharray="4 3" />,
          );
        }
      }
    }
  }

  const totals = [];
  if (rowTotals && !partW) {
    for (let k = 0; k < Math.min(done, fullRows); k += 1) {
      totals.push(
        <SvgMath key={`t-${k}`} x={x0 + w + 12} y={y0 - k * cell - cell / 2} math={`${(k + 1) * fullCols}`} anchor="start" space={40} fontSize={13} tone={k + 1 === fullRows ? 1 : undefined} />,
      );
    }
  }

  const finished = t >= duration - 1e-6;
  let shown = null;
  if (finished && formula) shown = formula;
  else if (live && !partW && !partH) shown = `${done} \\times ${fullCols} = ${done * fullCols}`;

  return (
    <div className={shared.wrapper} data-explorer="area-grid-fill">
      <figure ref={ref} className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label={ariaLabel}
        >
          {ghosts}
          {cells}
          {/* contorno do retângulo (a parede, no caso do piso) */}
          <rect x={x0} y={T} width={w} height={h} fill="none" stroke="var(--ifm-font-color-base)" strokeWidth={2.2} />
          {overhang && (partW || partH) && t > START + (nRows - 0.5) * rowDur && (
            <SvgMath x={x0 + w / 2} y={T - extraTop / 2} math="\text{sobra do corte}" tone={2} fontSize={12} halo />
          )}
          {totals}
          {bLabel && <Dim x1={x0} y1={y0 + 18} x2={x0 + w} y2={y0 + 18} label={bLabel} />}
          {hLabel && <Dim x1={x0 - 14} y1={y0} x2={x0 - 14} y2={T} label={hLabel} vertical />}
        </svg>
        {caption && <figcaption className={geo.caption}>{caption}</figcaption>}
      </figure>
      {shown && (
        <div className={shared.formula} style={{textAlign: 'center'}}>
          <Formula math={shown} />
        </div>
      )}
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          {button}
        </button>
      </div>
    </div>
  );
}
