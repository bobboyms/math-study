import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// O cilindro como pilha de moedas, e a pilha inclinada.
//
// Sem `lean`: as moedas caem uma a uma e formam a pilha reta. Cada moeda é uma
// fatia igual à base; a pilha é um cilindro de altura h.
//
// Com `lean`: duas pilhas com as MESMAS moedas. A da esquerda fica reta; a da
// direita escorrega, cada moeda um pouco mais que a de baixo, até ficar
// inclinada. As moedas não mudam, então o volume não muda. A altura h é
// medida na vertical (perpendicular à base) nas duas; o lado inclinado da
// pilha da direita é mais comprido que h, e não é ele que entra na conta.

const N = 12;
const COIN = 10; // espessura de uma moeda, em pixels
const RX = 46;
const RY = 14;
const BASE_Y = 196;
const DURATION = 3.6;

function arrowHead(x, y, dx, dy, size = 6) {
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const bx = x - ux * size;
  const by = y - uy * size;
  const nx = -uy * size * 0.5;
  const ny = ux * size * 0.5;
  return `M ${x} ${y} L ${bx + nx} ${by + ny} L ${bx - nx} ${by - ny} Z`;
}

function Coin({cx, y, tone = 1}) {
  // y é a face de baixo da moeda; a de cima fica COIN pixels acima.
  const top = y - COIN;
  const color = `var(--mv-tone-${tone})`;
  return (
    <g>
      <path
        d={`M ${cx - RX} ${top} L ${cx - RX} ${y} A ${RX} ${RY} 0 0 0 ${cx + RX} ${y} L ${cx + RX} ${top} Z`}
        fill="var(--mv-paper)"
      />
      <path
        d={`M ${cx - RX} ${top} L ${cx - RX} ${y} A ${RX} ${RY} 0 0 0 ${cx + RX} ${y} L ${cx + RX} ${top} Z`}
        fill={color}
        fillOpacity={0.3}
        stroke={color}
        strokeWidth={1.3}
      />
      <ellipse cx={cx} cy={top} rx={RX} ry={RY} fill="var(--mv-paper)" />
      <ellipse cx={cx} cy={top} rx={RX} ry={RY} fill={color} fillOpacity={0.16} stroke={color} strokeWidth={1.3} />
    </g>
  );
}

function HeightMark({x, top, label = 'h'}) {
  return (
    <g>
      <line x1={x} y1={top} x2={x} y2={BASE_Y} stroke="var(--mv-tone-3)" strokeWidth={1.5} />
      <path d={arrowHead(x, top, 0, -1)} fill="var(--mv-tone-3)" />
      <path d={arrowHead(x, BASE_Y, 0, 1)} fill="var(--mv-tone-3)" />
      <SvgMath x={x + 8} y={(top + BASE_Y) / 2} math={label} anchor="start" tone={3} fontSize={15} halo />
    </g>
  );
}

export default function VolumeCoinStack({lean = false, shift = 4.5, caption}) {
  const {ref, t, play} = useAnimation({duration: DURATION});
  const topY = BASE_Y - N * COIN;

  if (!lean) {
    const W = 260;
    const H = 240;
    const cx = 110;
    // As moedas caem uma de cada vez: a moeda i começa a cair em i × gap.
    const gap = (DURATION - 0.9) / N;
    const coins = [];
    for (let i = 0; i < N; i += 1) {
      const p = stage(t, 0.2 + i * gap, 0.2 + i * gap + 0.45);
      if (p <= 0) continue;
      const restY = BASE_Y - i * COIN;
      coins.push(<Coin key={i} cx={cx} y={restY - (1 - p) * 60} />);
    }
    const done = t >= DURATION - 1e-6;
    return (
      <div className={shared.wrapper} data-explorer="volume-coin-stack">
        <figure ref={ref} className={geo.figure}>
          <svg className={geo.svg} viewBox={`0 0 ${W} ${H}`} style={{maxWidth: `${W}px`}} role="img" aria-label="Moedas iguais caindo uma sobre a outra até formar uma pilha cilíndrica.">
            <line x1={20} y1={BASE_Y + RY + 2} x2={W - 20} y2={BASE_Y + RY + 2} stroke="var(--mv-guide)" strokeWidth={1} />
            {coins}
            {done && (
              <g>
                {/* o raio na face de cima da última moeda */}
                <line x1={cx} y1={topY} x2={cx + RX} y2={topY} stroke="var(--mv-tone-2)" strokeWidth={1.5} />
                <path d={arrowHead(cx + RX, topY, 1, 0)} fill="var(--mv-tone-2)" />
                <circle cx={cx} cy={topY} r={2.2} fill="var(--mv-tone-2)" />
                <SvgMath x={cx + RX / 2} y={topY - 6} math="r" tone={2} fontSize={14} />
                <HeightMark x={cx + RX + 24} top={topY} />
                <SvgMath x={cx - RX - 8} y={topY + COIN / 2 - 2} math="\pi r^2" anchor="end" tone={1} fontSize={13} />
              </g>
            )}
          </svg>
          <figcaption className={geo.caption}>
            {caption ??
              'Doze moedas iguais, uma sobre a outra. Cada moeda é uma fatia igual à base, de área πr². A pilha é um cilindro de altura h.'}
          </figcaption>
        </figure>
        <div className={shared.buttons}>
          <button type="button" onClick={() => play()}>
            Empilhar de novo
          </button>
        </div>
      </div>
    );
  }

  // Pilha reta à esquerda; à direita, a mesma pilha escorregando.
  const W = 380;
  const H = 240;
  const cxL = 78;
  const cxR = 210;
  const s = stage(t, 0.4, 2.8);
  const done = t >= DURATION - 1e-6;
  const right = [];
  for (let i = 0; i < N; i += 1) {
    right.push(<Coin key={i} cx={cxR + i * shift * s} y={BASE_Y - i * COIN} />);
  }
  const left = [];
  for (let i = 0; i < N; i += 1) left.push(<Coin key={i} cx={cxL} y={BASE_Y - i * COIN} />);

  // Lado inclinado: da borda esquerda da moeda de baixo até a da moeda de cima.
  const slantX0 = cxR - RX;
  const slantX1 = cxR - RX + (N - 1) * shift * s;
  const topRight = cxR + (N - 1) * shift * s;

  return (
    <div className={shared.wrapper} data-explorer="volume-coin-stack-lean">
      <figure ref={ref} className={geo.figure}>
        <svg className={geo.svg} viewBox={`0 0 ${W} ${H}`} style={{maxWidth: `${W}px`}} role="img" aria-label="Duas pilhas com as mesmas doze moedas: uma reta e outra inclinada. As duas têm a mesma altura medida na vertical.">
          <line x1={14} y1={BASE_Y + RY + 2} x2={W - 14} y2={BASE_Y + RY + 2} stroke="var(--mv-guide)" strokeWidth={1} />
          {left}
          {right}
          <HeightMark x={cxL + RX + 18} top={topY} />
          {/* a altura da pilha inclinada: a vertical que desce do topo até o chão */}
          <line x1={topRight + RX + 16} y1={topY} x2={topRight + RX + 16} y2={BASE_Y} stroke="var(--mv-tone-3)" strokeWidth={1.5} />
          <path d={arrowHead(topRight + RX + 16, topY, 0, -1)} fill="var(--mv-tone-3)" />
          <path d={arrowHead(topRight + RX + 16, BASE_Y, 0, 1)} fill="var(--mv-tone-3)" />
          <SvgMath x={topRight + RX + 24} y={(topY + BASE_Y) / 2} math="h" anchor="start" tone={3} fontSize={15} halo />
          {done && (
            <g>
              <line x1={slantX0} y1={BASE_Y} x2={slantX1} y2={topY} stroke="var(--mv-tone-2)" strokeWidth={2.5} strokeDasharray="6 4" />
              <SvgMath x={slantX1 - 6} y={topY - 26} math="\text{lado inclinado} > h" tone={2} fontSize={13} halo />
            </g>
          )}
        </svg>
        <figcaption className={geo.caption}>
          {caption ??
            'As mesmas doze moedas em duas pilhas. A da direita escorrega até ficar inclinada, mas as moedas são as mesmas, então o volume é o mesmo. A altura h é medida na vertical, nas duas; o lado inclinado (tracejado) é mais comprido que h.'}
        </figcaption>
      </figure>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Inclinar de novo
        </button>
      </div>
    </div>
  );
}
