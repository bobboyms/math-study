import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import styles from './styles.module.css';

// Sobreposição e vão: os dois jeitos de errar um corte.
//
// Três escolhas de peças para a mesma sala em L (6 m por 4 m, sem o canto de
// 2 m por 1,5 m). Na certa, cada ponto do L está em exatamente uma peça. Na
// sobreposição, um canto de 4 m por 2,5 m está nas duas peças e entra duas
// vezes na soma. No vão, quem trocou a altura 2,5 pela profundidade do
// entalhe (1,5) deixou uma faixa de 2 m por 1 m fora de todas as peças.
//
// O contorno do L fica sempre por cima, para o aluno comparar as peças com a
// figura de verdade.

const U = 36;
const X0 = -0.5;
const Y1 = 4.5;
const VW = 7 * U;
const VH = 5.2 * U;
const X = (x) => (x - X0) * U;
const Y = (y) => (Y1 - y) * U;

const L = [[0, 0], [6, 0], [6, 2.5], [4, 2.5], [4, 4], [0, 4]];

const CASES = {
  certo: {
    button: 'Corte certo',
    pieces: [
      {r: [0, 0, 6, 2.5], tone: 1, label: '15', at: [3, 1.25]},
      {r: [0, 2.5, 4, 4], tone: 2, label: '6', at: [2, 3.25]},
    ],
    pieceText: 'Peças: ',
    pieceMath: '6 \\times 2{,}5 = 15 \\quad\\text{e}\\quad 4 \\times 1{,}5 = 6',
    sum: '15 + 6 = 21\\ \\text{m}^2',
    verdict:
      'Cada ponto do L está em exatamente uma peça: nenhuma região contada duas vezes, nenhuma esquecida. A soma é a área do L.',
    ok: true,
  },
  sobreposicao: {
    button: 'Peças que se sobrepõem',
    pieces: [
      {r: [0, 0, 6, 2.5], tone: 1, label: '15', at: [5, 1.25]},
      {r: [0, 0, 4, 4], tone: 2, label: '16', at: [2, 3.25]},
    ],
    extra: {r: [0, 0, 4, 2.5], label: '\\text{nas duas: } 10', at: [2, 1.25]},
    pieceText: 'Peças: ',
    pieceMath: '6 \\times 2{,}5 = 15 \\quad\\text{e}\\quad 4 \\times 4 = 16',
    sum: '15 + 16 = 31\\ \\text{m}^2',
    verdict:
      'O canto de 4 m por 2,5 m (10 m²) está nas duas peças, então entrou duas vezes na soma: 31 m² são 10 m² a mais. Tirando a repetição, 31 − 10 = 21.',
    ok: false,
  },
  vao: {
    button: 'Peças que deixam vão',
    pieces: [
      {r: [0, 0, 4, 4], tone: 1, label: '16', at: [2, 2]},
      {r: [4, 0, 6, 1.5], tone: 2, label: '3', at: [5, 0.75]},
    ],
    extra: {r: [4, 1.5, 6, 2.5], label: '\\text{vão: } 2', at: [5, 2]},
    pieceText: 'Peças: ',
    pieceMath: '4 \\times 4 = 16 \\quad\\text{e}\\quad 2 \\times 1{,}5 = 3',
    sum: '16 + 3 = 19\\ \\text{m}^2',
    verdict:
      'A peça da direita usou 1,5 m de altura, que é a profundidade do entalhe, e não a altura daquele trecho do L (2,5 m). A faixa de 2 m por 1 m (2 m²) ficou fora de todas as peças: 19 m² são 2 m² a menos. Com a altura certa, 16 + 2 × 2,5 = 21.',
    ok: false,
  },
};

const ORDER = ['certo', 'sobreposicao', 'vao'];

function rectProps([x0, y0, x1, y1]) {
  return {x: X(x0), y: Y(y1), width: (x1 - x0) * U, height: (y1 - y0) * U};
}

export default function CompositeCutCheck({initial = 'certo'}) {
  const [mode, setMode] = useState(initial);
  const c = CASES[mode];
  const gap = mode === 'vao';

  return (
    <div className={shared.wrapper} data-explorer="composite-cut-check">
      <div className={shared.buttons} role="group" aria-label="Escolha das peças">
        {ORDER.map((key) => (
          <button
            key={key}
            type="button"
            className={mode === key ? styles.active : undefined}
            aria-pressed={mode === key}
            onClick={() => setMode(key)}
          >
            {CASES[key].button}
          </button>
        ))}
      </div>
      <figure className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${VW} ${VH}`}
          style={{maxWidth: `${VW}px`}}
          role="img"
          aria-label={`Sala em L com duas peças desenhadas por cima. ${c.verdict}`}
        >
          {c.pieces.map((p, i) => (
            <rect
              key={i}
              {...rectProps(p.r)}
              fill={`var(--mv-tone-${p.tone})`}
              fillOpacity={0.2}
              stroke={`var(--mv-tone-${p.tone})`}
              strokeWidth={2}
              strokeDasharray={i === 1 ? '7 4' : undefined}
            />
          ))}
          {c.extra && (
            <rect
              {...rectProps(c.extra.r)}
              fill={gap ? 'none' : 'var(--mv-tone-3)'}
              fillOpacity={gap ? undefined : 0.45}
              stroke="var(--mv-tone-3)"
              strokeWidth={2.5}
              strokeDasharray={gap ? '4 3' : undefined}
            />
          )}
          <polygon
            points={L.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}
            fill="none"
            stroke="var(--ifm-font-color-base)"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          {c.pieces.map((p, i) => (
            <SvgMath key={i} x={X(p.at[0])} y={Y(p.at[1])} math={p.label} tone={p.tone} fontSize={16} halo />
          ))}
          {c.extra && (
            <SvgMath x={X(c.extra.at[0])} y={Y(c.extra.at[1])} math={c.extra.label} tone={3} fontSize={13} halo />
          )}
        </svg>
      </figure>
      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p>
          {c.pieceText}
          <Formula math={c.pieceMath} />
        </p>
        <p>
          Soma das peças: <Formula math={c.sum} />
        </p>
        <p className={c.ok ? styles.ok : styles.warning}>{c.verdict}</p>
      </div>
    </div>
  );
}
