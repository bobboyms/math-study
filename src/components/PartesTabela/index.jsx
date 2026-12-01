import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// A tabela das partes (lição 9.49).
//
// Coluna da esquerda: u e as derivadas sucessivas. Coluna da direita: v' e as
// primitivas sucessivas. Cada seta diagonal é o termo u v de uma rodada, com
// o sinal da coluna de sinais (+, −, +, ...), porque cada rodada carrega o
// menos da fórmula. A animação acende uma linha e uma seta de cada vez.
// Como a tabela termina:
//   'zero'  a derivada chega a 0: a resposta é a soma das diagonais;
//   'uma'   para depois de uma ou mais rodadas: a seta horizontal é a
//           integral que sobra (sinal da linha × integral do produto);
//   'volta' a seta horizontal devolve a integral do começo (resolver como
//           equação).
// Os casos prontos estão em CASOS; `rows`, `end`, `start` e `result` montam
// uma tabela nova (LaTeX com barra dupla na MDX).

const toneVar = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-800)';
const W = 400;
const ROW = 58;
const TOP = 62;
const XS = 46;
const XD = 150;
const XI = 300;

const CASOS = {
  xex: {
    start: '\\int x\\,e^x\\,dx',
    rows: [['x', 'e^x'], ['1', 'e^x'], ['0', 'e^x']],
    end: 'zero',
    result: '\\int x\\,e^x\\,dx = x\\,e^x - e^x + C = (x - 1)\\,e^x + C',
  },
  'xex-uma': {
    start: '\\int x\\,e^x\\,dx',
    rows: [['x', 'e^x'], ['1', 'e^x']],
    end: 'uma',
    result: '\\int x\\,e^x\\,dx = x\\,e^x - \\int 1 \\times e^x\\,dx',
  },
  'xex-ruim': {
    start: '\\int x\\,e^x\\,dx',
    rows: [['e^x', 'x'], ['e^x', '\\tfrac{x^2}{2}']],
    end: 'uma',
    result: '\\int x\\,e^x\\,dx = e^x\\,\\tfrac{x^2}{2} - \\int e^x\\,\\tfrac{x^2}{2}\\,dx',
  },
  x2ex: {
    start: '\\int x^2\\,e^x\\,dx',
    rows: [['x^2', 'e^x'], ['2x', 'e^x'], ['2', 'e^x'], ['0', 'e^x']],
    end: 'zero',
    result: '\\int x^2\\,e^x\\,dx = x^2\\,e^x - 2x\\,e^x + 2\\,e^x + C = (x^2 - 2x + 2)\\,e^x + C',
  },
  exsen: {
    start: 'I = \\int e^x \\sen x\\,dx',
    rows: [['\\sen x', 'e^x'], ['\\cos x', 'e^x'], ['-\\sen x', 'e^x']],
    end: 'volta',
    result: 'I = e^x \\sen x - e^x \\cos x + \\int (-\\sen x)\\,e^x\\,dx = e^x \\sen x - e^x \\cos x - I',
  },
  vendas: {
    start: '\\int t\\,e^{-t/2}\\,dt',
    rows: [['t', 'e^{-t/2}'], ['1', '-2\\,e^{-t/2}'], ['0', '4\\,e^{-t/2}']],
    end: 'zero',
    result: '\\int t\\,e^{-t/2}\\,dt = -2t\\,e^{-t/2} - 4\\,e^{-t/2} + C = -2\\,(t + 2)\\,e^{-t/2} + C',
  },
  x2sen: {
    start: '\\int x^2 \\sen x\\,dx',
    rows: [['x^2', '\\sen x'], ['2x', '-\\cos x'], ['2', '-\\sen x'], ['0', '\\cos x']],
    end: 'zero',
    result: '\\int x^2 \\sen x\\,dx = -x^2 \\cos x + 2x \\sen x + 2 \\cos x + C',
  },
};

function Arrow({x1, y1, x2, y2, tone, width = 1.8}) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = x2 - 9 * Math.cos(ang);
  const hy = y2 - 9 * Math.sin(ang);
  const px = 4.5 * Math.sin(ang);
  const py = -4.5 * Math.cos(ang);
  return (
    <g>
      <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={toneVar(tone)} strokeWidth={width} />
      <path d={`M ${x2} ${y2} L ${hx + px} ${hy + py} L ${hx - px} ${hy - py} Z`} fill={toneVar(tone)} />
    </g>
  );
}

export default function PartesTabela({caso = 'xex', rows, end, start, result, caption, explorer}) {
  const C = CASOS[caso] || {};
  const R = rows || C.rows;
  const fim = end || C.end;
  const ini = start || C.start;
  const res = result || C.result;
  const n = R.length;
  const STEP = 0.8;
  const duration = n * STEP + 0.8;
  const {ref, t, play} = useAnimation({duration});
  const H = TOP + ROW * (n - 1) + 34;
  const yRow = (k) => TOP + ROW * k;
  const sign = (k) => (k % 2 === 0 ? '+' : '-');
  const showRow = (k) => stage(t, k * STEP, k * STEP + 0.35);
  const showArrow = (k) => stage(t, k * STEP + 0.4, k * STEP + 0.75);
  const nDiag = n - 1;
  const last = n - 1;

  return (
    <div className={shared.wrapper} data-explorer={explorer || `partes-tabela-${caso}`}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Tabela das partes para ${ini}: à esquerda, u e as derivadas; à direita, v linha e as primitivas; setas diagonais com sinais alternados.`}
        >
          <SvgMath x={XS} y={22} math="\text{sinal}" fontSize={13} space={70} />
          <SvgMath x={XD} y={22} math="\text{derive}" fontSize={13} space={110} />
          <SvgMath x={XI} y={22} math="\text{integre}" fontSize={13} space={110} />
          <line x1={14} y1={38} x2={W - 14} y2={38} stroke={INK} strokeWidth={0.8} opacity={0.6} />
          {R.map(([d, i], k) => {
            const o = showRow(k);
            const isZero = fim === 'zero' && k === last;
            return (
              <g key={`r${k}`} opacity={o}>
                {!isZero && (
                  <SvgMath x={XS} y={yRow(k)} math={sign(k)} fontSize={21} tone={k % 2 ? 2 : 1} space={40} />
                )}
                <SvgMath x={XD} y={yRow(k)} math={d} fontSize={16} space={120} />
                <SvgMath x={XI} y={yRow(k)} math={i} fontSize={16} space={130} />
              </g>
            );
          })}
          {Array.from({length: nDiag}, (_, k) => k)
            .map((k) => {
              const o = showArrow(k);
              return (
                <g key={`a${k}`} opacity={o}>
                  <Arrow x1={XD + 26} y1={yRow(k) + 8} x2={XI - 34} y2={yRow(k + 1) - 9} tone={k % 2 ? 2 : 1} />
                </g>
              );
            })}
          {fim !== 'zero' && (
            <g opacity={showArrow(last)}>
              <Arrow x1={XD + 36} y1={yRow(last)} x2={XI - 42} y2={yRow(last)} tone={last % 2 ? 2 : 1} width={1.6} />
              <SvgMath x={(XD + XI) / 2 - 3} y={yRow(last) + 15} math="\int" fontSize={14} tone={last % 2 ? 2 : 1} space={40} />
            </g>
          )}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula} style={{opacity: stage(t, duration - 0.6, duration)}}>
          <Formula math={res} />
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
