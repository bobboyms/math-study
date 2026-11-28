import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// O paralelogramo que vira retângulo: recortar e deslizar.
//
// 1. Aparece a linha de corte: a perpendicular à base que desce do canto de
//    cima à esquerda. Ela é a altura h.
// 2. O triângulo que ficou à esquerda do corte (segundo tom) desliza para a
//    direita, uma distância igual à base, e encaixa no vão do outro lado.
// 3. Sobra um retângulo de base b e altura h. O contorno tracejado mostra de
//    onde o triângulo saiu.
//
// Nada foi acrescentado nem retirado, por isso a área do retângulo é a área
// do paralelogramo. O corte único funciona quando o pé da perpendicular cai
// sobre a base (deslocamento `s` menor que a base `b`); o texto da lição trata
// o outro caso.
//
// Quadro final: o retângulo, com b e h anotados.

const UNIT = 52;
const PADL = 44;
const PADR = 40;
const PADT = 26;
const PADB = 48;
const DURATION = 3.4;

export default function AreaParallelogramCut({
  b = 4,
  s = 1.4,
  h = 2.4,
  caption = 'O triângulo à esquerda da linha de corte desliza para a direita, uma distância igual à base, e encaixa no vão. A figura vira um retângulo de base b e altura h, com a mesma área.',
}) {
  const {ref, t, play} = useAnimation({duration: DURATION});
  const cut = stage(t, 0.25, 1.0); // a linha de corte desce
  const move = stage(t, 1.3, DURATION - 0.2); // o triângulo desliza

  const W = PADL + (b + s) * UNIT + PADR;
  const H = PADT + h * UNIT + PADB;
  const P = (x, y) => [PADL + x * UNIT, PADT + (h - y) * UNIT];
  const path = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${P(x, y).join(' ')}`).join(' ') + ' Z';

  const dx = move * b;
  const body = [[s, 0], [b, 0], [b + s, h], [s, h]];
  const piece = [[0 + dx, 0], [s + dx, 0], [s + dx, h]];
  const ghost = [[0, 0], [s, 0], [s, h]];

  const [cx, cyTop] = P(s, h);
  const [, cyBot] = P(s, 0);
  const cutEnd = cyTop + (cyBot - cyTop) * cut;

  // A base anotada acompanha a figura: de [0, b] para [s, b + s].
  const baseMid = b / 2 + move * s;
  const [bx, by] = P(baseMid, 0);
  const done = t >= DURATION - 1e-6;

  // Rótulo do lado inclinado, que some quando o triângulo sai do lugar.
  const [lx, ly] = P(s / 2, h / 2);
  const len = Math.hypot(s, h);
  const lOff = [(-h / len) * 16, (-s / len) * 16];

  return (
    <div className={shared.wrapper} data-explorer="area-parallelogram-cut">
      <figure ref={ref} className={geo.figure}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label="Paralelogramo cortado pela altura; o triângulo da esquerda desliza para a direita e a figura vira um retângulo."
        >
          {move > 0.02 && (
            <path d={path(ghost)} fill="none" stroke="var(--mv-guide)" strokeWidth={1.4} strokeDasharray="5 4" />
          )}
          <path d={path(body)} style={{fill: 'var(--mv-tone-1)', fillOpacity: 'var(--mv-fill-opacity)', stroke: 'var(--mv-tone-1)', strokeWidth: 2, strokeLinejoin: 'round'}} />
          <path d={path(piece)} style={{fill: 'var(--mv-tone-2)', fillOpacity: 0.3, stroke: 'var(--mv-tone-2)', strokeWidth: 2, strokeLinejoin: 'round'}} />

          {/* linha de corte = altura */}
          {cut > 0 && (
            <line x1={cx} y1={cyTop} x2={cx} y2={cutEnd} stroke="var(--mv-tone-3)" strokeWidth={2.2} strokeDasharray="6 4" />
          )}
          {cut >= 1 && (
            <>
              <path d={`M ${cx + 12} ${cyBot} L ${cx + 12} ${cyBot - 12} L ${cx} ${cyBot - 12}`} fill="none" stroke="var(--mv-tone-3)" strokeWidth={1.6} />
              <SvgMath x={cx + 20} y={(cyTop + cyBot) / 2} math="h" anchor="start" space={30} tone={3} fontSize={16} halo />
            </>
          )}
          {move < 0.15 && (
            <g opacity={1 - move / 0.15}>
              <SvgMath x={lx + lOff[0]} y={ly + lOff[1]} math="\ell" tone={2} fontSize={16} />
            </g>
          )}
          <SvgMath x={bx} y={by + 20} math="b" tone={1} fontSize={16} />
        </svg>
        <figcaption className={geo.caption}>{caption}</figcaption>
      </figure>
      <div className={shared.formula} style={{textAlign: 'center'}}>
        <Formula math={done ? 'A_{\\text{paralelogramo}} = A_{\\text{retângulo}} = b \\times h' : 'A_{\\text{paralelogramo}} = \\;?'} />
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Recortar e deslizar de novo
        </button>
      </div>
    </div>
  );
}
