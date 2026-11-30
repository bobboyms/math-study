import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Problema motivador da lição 9.29: duas corridas de aplicativo com a mesma
// distância e preços diferentes.
//
// Os dois carros saem juntos e andam os mesmos 10 km. O carro A pega a rua
// livre e chega em 15 minutos; o carro B pega trânsito e leva 40 minutos. O
// taxímetro de cada um soma R$ 5,00 de saída, R$ 2,00 por km e R$ 0,50 por
// minuto. No quadro final os dois marcam 10 km, e os preços são R$ 32,50 e
// R$ 45,00: a distância sozinha não decide o preço.

const W = 480;
const H = 262;
const ROAD = [52, 292];
const LANES = [
  {key: 'A', y: 104, tone: 1, minutes: 15, note: '\\text{rua livre}'},
  {key: 'B', y: 198, tone: 2, minutes: 40, note: '\\text{trânsito lento}'},
];
const DIST = 10;
const T0 = 0.4;
const RUN = 5;
const DURATION = T0 + RUN + 0.8;
const toneVar = (k) => `var(--mv-tone-${k})`;

const money = (v) => v.toFixed(2).replace('.', '{,}');
const km = (v) => v.toFixed(1).replace('.', '{,}');

function Car({x, y, tone}) {
  const c = toneVar(tone);
  return (
    <g>
      <path
        d={`M ${x - 17} ${y + 3} L ${x - 17} ${y - 4} L ${x - 9} ${y - 5} L ${x - 4} ${y - 12} L ${x + 8} ${y - 12} L ${x + 13} ${y - 5} L ${x + 17} ${y - 4} L ${x + 17} ${y + 3} Z`}
        fill={c}
        stroke={c}
        strokeWidth={1}
        strokeLinejoin="round"
      />
      <circle cx={x - 9} cy={y + 4} r={4} fill="var(--mv-paper)" stroke={c} strokeWidth={2} />
      <circle cx={x + 9} cy={y + 4} r={4} fill="var(--mv-paper)" stroke={c} strokeWidth={2} />
    </g>
  );
}

export default function FuncVariasCorrida({caption}) {
  const {ref, t, play, playing} = useAnimation({duration: DURATION});
  // Minutos simulados: de 0 a 40 durante RUN segundos.
  const tau = 40 * Math.min(1, Math.max(0, (t - T0) / RUN));
  const final = stage(t, DURATION - 0.7, DURATION - 0.1);

  return (
    <div className={shared.wrapper} data-explorer="func-varias-corrida">
      <figure ref={ref} className={geo.figure} style={{margin: 0}}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label="Duas corridas de 10 km. A corrida A, na rua livre, leva 15 minutos e custa 32,50 reais. A corrida B, no trânsito, leva 40 minutos e custa 45 reais."
        >
          <SvgMath x={W / 2} y={14} fontSize={13} math={'\\text{tarifa do aplicativo}'} />
          <SvgMath x={88} y={36} fontSize={13} math={'\\text{R\\$ 5,00 de saída}'} />
          <SvgMath x={240} y={36} fontSize={13} math={'+\\ \\text{R\\$ 2,00 por km}'} />
          <SvgMath x={392} y={36} fontSize={13} math={'+\\ \\text{R\\$ 0,50 por minuto}'} />
          {LANES.map((lane) => {
            const done = tau >= lane.minutes;
            // O taxímetro anda em passos: minutos inteiros e décimos de km.
            // O preço é calculado com os números mostrados, para a conta do
            // painel fechar em qualquer quadro.
            const minutes = Math.floor(Math.min(tau, lane.minutes) + 1e-9);
            const exactD = (DIST * Math.min(tau, lane.minutes)) / lane.minutes;
            const d = Math.round(exactD * 10) / 10;
            const price = 5 + 2 * d + 0.5 * minutes;
            const carX = ROAD[0] + ((ROAD[1] - ROAD[0]) * exactD) / DIST;
            const y = lane.y;
            const boxX = 318;
            const strong = done ? 1 : 0;
            return (
              <g key={lane.key}>
                <SvgMath x={18} y={y - 2} math={`\\textbf{${lane.key}}`} fontSize={17} tone={lane.tone} />
                <SvgMath x={(ROAD[0] + ROAD[1]) / 2} y={y - 30} math={lane.note} fontSize={12} />
                {/* a rua */}
                <line x1={ROAD[0]} x2={ROAD[1]} y1={y + 10} y2={y + 10} stroke="var(--mv-guide)" strokeWidth={6} strokeLinecap="round" />
                <line x1={ROAD[0]} x2={ROAD[1]} y1={y + 10} y2={y + 10} stroke="var(--mv-paper)" strokeWidth={1.2} strokeDasharray="8 8" />
                <line x1={ROAD[0]} x2={ROAD[0]} y1={y + 4} y2={y + 22} stroke="var(--mv-guide)" strokeWidth={2} />
                <line x1={ROAD[1]} x2={ROAD[1]} y1={y + 4} y2={y + 22} stroke="var(--mv-guide)" strokeWidth={2} />
                <SvgMath x={ROAD[0]} y={y + 32} math={'0'} fontSize={12} />
                <SvgMath x={ROAD[1]} y={y + 32} math={'10\\ \\text{km}'} fontSize={12} />
                <Car x={carX} y={y} tone={lane.tone} />
                {/* taxímetro */}
                <rect
                  x={boxX}
                  y={y - 30}
                  width={150}
                  height={56}
                  rx={7}
                  fill={toneVar(lane.tone)}
                  fillOpacity={0.08 + 0.1 * strong}
                  stroke={toneVar(lane.tone)}
                  strokeWidth={1.2 + strong}
                />
                <SvgMath
                  x={boxX + 75}
                  y={y - 13}
                  fontSize={13}
                  math={`${km(d)}\\ \\text{km} \\quad ${minutes}\\ \\text{min}`}
                />
                <SvgMath
                  x={boxX + 75}
                  y={y + 11}
                  fontSize={17}
                  tone={lane.tone}
                  math={`\\text{R\\$ } ${money(price)}`}
                />
              </g>
            );
          })}
          <g opacity={final}>
            <SvgMath
              x={W / 2}
              y={H - 10}
              fontSize={13}
              math={'\\text{mesma distância, preços diferentes}'}
            />
          </g>
        </svg>
        <figcaption className={geo.caption}>
          {caption ??
            'Os dois carros andam os mesmos 10 km. O A chega em 15 minutos; o B leva 40. O taxímetro de cada um soma a saída, os quilômetros e os minutos.'}
        </figcaption>
      </figure>
      <div className={shared.buttons}>
        <button type="button" disabled={playing} onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
