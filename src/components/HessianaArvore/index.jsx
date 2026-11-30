import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import useAnimation, {stage} from '../mathviz/useAnimation';
import shared from '../mathviz/explorer.module.css';

// Derivar duas vezes (lição 9.39).
//
// Árvore em três andares: a função no topo, as duas derivadas parciais no
// meio e as quatro derivadas de segunda ordem embaixo. Cada seta é uma
// derivação: azul é "derive em x", laranja é "derive em y". A animação desce
// um andar de cada vez e, no fim, marca em verde as duas derivadas mistas,
// que neste exemplo deram o mesmo resultado.

const W = 480;
const H = 300;
const BOX_H = 34;
const tone = (k) => `var(--mv-tone-${k})`;

const DEFAULT = {
  f: 'f = x^3 y + 2y^2',
  fx: 'f_x = 3x^2 y',
  fy: 'f_y = x^3 + 4y',
  fxx: 'f_{xx} = 6xy',
  fxy: 'f_{xy} = 3x^2',
  fyx: 'f_{yx} = 3x^2',
  fyy: 'f_{yy} = 4',
};

function Node({x, y, w, math, opacity, highlight}) {
  return (
    <g opacity={opacity}>
      <rect
        x={x - w / 2}
        y={y - BOX_H / 2}
        width={w}
        height={BOX_H}
        rx={6}
        fill={highlight ? tone(3) : 'var(--mv-paper)'}
        fillOpacity={highlight ? 0.16 : 1}
        stroke={highlight ? tone(3) : 'var(--ifm-color-emphasis-500)'}
        strokeWidth={highlight ? 2.2 : 1.2}
      />
      <SvgMath x={x} y={y} math={math} fontSize={14} space={w} />
    </g>
  );
}

function Edge({from, to, k, progress, label, side}) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const y1b = y1 + BOX_H / 2;
  const y2b = y2 - BOX_H / 2 - 2;
  const ex = x1 + (x2 - x1) * progress;
  const ey = y1b + (y2b - y1b) * progress;
  const ang = Math.atan2(y2b - y1b, x2 - x1);
  const s = 7;
  const head = `M ${ex} ${ey} L ${ex - s * Math.cos(ang - 0.45)} ${ey - s * Math.sin(ang - 0.45)} L ${ex - s * Math.cos(ang + 0.45)} ${ey - s * Math.sin(ang + 0.45)} Z`;
  const mx = (x1 + x2) / 2;
  const my = (y1b + y2b) / 2;
  if (progress <= 0) return null;
  return (
    <g>
      <line x1={x1} y1={y1b} x2={ex} y2={ey} stroke={tone(k)} strokeWidth={2.2} />
      <path d={head} fill={tone(k)} />
      {progress > 0.5 && (
        <SvgMath x={mx + (side === 'left' ? -10 : 10)} y={my - 4} anchor={side === 'left' ? 'end' : 'start'} math={label} fontSize={13} tone={k} space={60} />
      )}
    </g>
  );
}

export default function HessianaArvore({formulas = DEFAULT, caption}) {
  const F = {...DEFAULT, ...formulas};
  const {ref, t, play, playing} = useAnimation({duration: 4.6});
  const p1 = stage(t, 0.2, 1.3);
  const n1 = stage(t, 1.1, 1.5);
  const p2 = stage(t, 1.8, 2.9);
  const n2 = stage(t, 2.7, 3.1);
  const hi = t >= 3.5;

  const top = [W / 2, 34];
  const mid = [
    [W / 2 - 120, 140],
    [W / 2 + 120, 140],
  ];
  const leafY = 252;
  const leaves = [
    [60, leafY],
    [180, leafY],
    [300, leafY],
    [420, leafY],
  ];
  const dx = '\\tfrac{\\partial}{\\partial x}';
  const dy = '\\tfrac{\\partial}{\\partial y}';

  return (
    <div className={shared.wrapper} data-explorer="hessiana-arvore">
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Árvore das derivadas: a função no topo, as duas derivadas parciais no meio e as quatro derivadas de segunda ordem embaixo."
        >
          <Edge from={top} to={mid[0]} k={1} progress={p1} label={dx} side="left" />
          <Edge from={top} to={mid[1]} k={2} progress={p1} label={dy} side="right" />
          <Edge from={mid[0]} to={leaves[0]} k={1} progress={p2} label={dx} side="left" />
          <Edge from={mid[0]} to={leaves[1]} k={2} progress={p2} label={dy} side="right" />
          <Edge from={mid[1]} to={leaves[2]} k={1} progress={p2} label={dx} side="left" />
          <Edge from={mid[1]} to={leaves[3]} k={2} progress={p2} label={dy} side="right" />
          <Node x={top[0]} y={top[1]} w={170} math={F.f} opacity={1} />
          <Node x={mid[0][0]} y={mid[0][1]} w={128} math={F.fx} opacity={n1} />
          <Node x={mid[1][0]} y={mid[1][1]} w={140} math={F.fy} opacity={n1} />
          <Node x={leaves[0][0]} y={leafY} w={108} math={F.fxx} opacity={n2} />
          <Node x={leaves[1][0]} y={leafY} w={108} math={F.fxy} opacity={n2} highlight={hi} />
          <Node x={leaves[2][0]} y={leafY} w={108} math={F.fyx} opacity={n2} highlight={hi} />
          <Node x={leaves[3][0]} y={leafY} w={108} math={F.fyy} opacity={n2} />
          {hi && (
            <SvgMath x={(leaves[1][0] + leaves[2][0]) / 2} y={leafY + 32} math={'\\text{as duas mistas}'} fontSize={13} tone={3} space={180} />
          )}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.buttons}>
        <button type="button" disabled={playing} onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
