import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// A esfera e o cilindro que a envolve (raio r, altura 2r): a relação de
// Arquimedes.
//
// mode="volume" (animado): o cilindro está cheio de água até a boca. A esfera
//   desce e encaixa, e a água que ela empurra transborda. Depois a esfera sai,
//   e a água que ficou ocupa um terço do cilindro: a esfera tinha empurrado
//   para fora os outros dois terços. O nível é calculado a cada quadro:
//   a água que sobrou é fixa (1/3 do cilindro) e, enquanto a esfera sai, o
//   nível L resolve πr²L − (calota da esfera abaixo de L) = 1/3 do cilindro.
// mode="surface" (estático): a esfera no cilindro, com a parede do cilindro
//   destacada, e ao lado a parede desenrolada: um retângulo de 2πr por 2r.

const DURATION = 4.4;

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

function Dim({x1, y1, x2, y2, tone = 3}) {
  const color = `var(--mv-tone-${tone})`;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.4} />
      <path d={arrowHead(x1, y1, x1 - x2, y1 - y2)} fill={color} />
      <path d={arrowHead(x2, y2, x2 - x1, y2 - y1)} fill={color} />
    </g>
  );
}

function Sphere({cx, cy, R, ry}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={R} fill="var(--mv-paper)" />
      <circle cx={cx} cy={cy} r={R} fill="var(--mv-tone-2)" fillOpacity={0.22} stroke="var(--mv-tone-2)" strokeWidth={2} />
      <path d={`M ${cx - R} ${cy} A ${R} ${ry} 0 0 0 ${cx + R} ${cy}`} fill="none" stroke="var(--mv-tone-2)" strokeWidth={1.3} />
      <path d={`M ${cx - R} ${cy} A ${R} ${ry} 0 0 1 ${cx + R} ${cy}`} fill="none" stroke="var(--mv-tone-2)" strokeWidth={1.1} strokeDasharray="4 4" opacity={0.7} />
    </g>
  );
}

// Volume da calota de profundidade d (0 ≤ d ≤ 2R) de uma esfera de raio R.
const cap = (R, d) => {
  const x = Math.max(0, Math.min(2 * R, d));
  return (Math.PI * x * x * (3 * R - x)) / 3;
};

function VolumeMode({caption}) {
  const {ref, t, play} = useAnimation({duration: DURATION});
  const done = t >= DURATION - 1e-6;
  const R = 52;
  const RY = 15;
  const W = 340;
  const H = 330;
  const cx = 150;
  const base = 300;
  const top = base - 2 * R;
  const above = top - 12 - R; // centro da esfera fora do cilindro, acima dele

  const down = stage(t, 0.3, 1.9);
  const up = stage(t, 2.4, 3.8);
  const cy = down < 1 ? above + down * (base - R - above) : base - R - up * (base - R - above);

  // Nível da água (em pixels de altura a partir do fundo).
  const cylVol = Math.PI * R * R * 2 * R;
  let level;
  if (up <= 0) {
    level = 2 * R; // cheio até a boca: o que a esfera empurra transborda
  } else {
    const water = cylVol / 3;
    const bottom = base - (cy + R); // altura do ponto mais baixo da esfera
    let lo = 0;
    let hi = 2 * R;
    for (let i = 0; i < 40; i += 1) {
      const mid = (lo + hi) / 2;
      const w = Math.PI * R * R * mid - cap(R, mid - bottom);
      if (w < water) lo = mid;
      else hi = mid;
    }
    level = (lo + hi) / 2;
  }
  const ly = base - level;
  const spilling = down > 0.02 && down < 0.999 && cy + R > top;

  return (
    <div className={shared.wrapper} data-explorer="volume-sphere-cylinder">
      <figure ref={ref} className={geo.figure}>
        <svg className={geo.svg} viewBox={`0 0 ${W} ${H}`} style={{maxWidth: `${W}px`}} role="img" aria-label="Uma esfera entra num cilindro cheio de água, do mesmo raio e com altura igual ao diâmetro. A água transborda. Quando a esfera sai, sobra água em um terço do cilindro.">
          {/* esfera primeiro: a água da frente fica por cima dela, e a esfera
              aparece mergulhada */}
          <Sphere cx={cx} cy={cy} R={R} ry={RY} />

          {/* água */}
          <path
            d={`M ${cx - R} ${ly} L ${cx - R} ${base} A ${R} ${RY} 0 0 0 ${cx + R} ${base} L ${cx + R} ${ly} A ${R} ${RY} 0 0 1 ${cx - R} ${ly} Z`}
            fill="var(--mv-tone-1)"
            fillOpacity={0.22}
          />
          <ellipse cx={cx} cy={ly} rx={R} ry={RY} fill="var(--mv-tone-1)" fillOpacity={0.28} stroke="var(--mv-tone-1)" strokeWidth={1.3} />
          {spilling && (
            <g stroke="var(--mv-tone-1)" strokeWidth={3} strokeLinecap="round" opacity={0.8}>
              <path d={`M ${cx - R} ${top} q -8 6 -10 40`} fill="none" />
              <path d={`M ${cx + R} ${top} q 8 6 10 40`} fill="none" />
            </g>
          )}
          {/* marcas dos terços */}
          {[1, 2].map((m) => {
            const y = base - (m * 2 * R) / 3;
            return <path key={m} d={`M ${cx - R} ${y} A ${R} ${RY} 0 0 0 ${cx + R} ${y}`} fill="none" stroke="var(--mv-tone-3)" strokeWidth={1.2} strokeDasharray="5 4" opacity={done ? 1 : 0.35} />;
          })}

          {/* cilindro */}
          <path d={`M ${cx - R} ${top} L ${cx - R} ${base} A ${R} ${RY} 0 0 0 ${cx + R} ${base} L ${cx + R} ${top}`} fill="none" stroke="var(--ifm-font-color-base)" strokeWidth={2} strokeLinejoin="round" />
          <path d={`M ${cx - R} ${base} A ${R} ${RY} 0 0 1 ${cx + R} ${base}`} fill="none" stroke="var(--mv-guide)" strokeWidth={1.2} strokeDasharray="5 4" />
          <ellipse cx={cx} cy={top} rx={R} ry={RY} fill="none" stroke="var(--ifm-font-color-base)" strokeWidth={2} />

          <Dim x1={cx + R + 16} y1={top} x2={cx + R + 16} y2={base} />
          <SvgMath x={cx + R + 24} y={(top + base) / 2} math="2r" anchor="start" tone={3} fontSize={14} halo />
          {done && (
            <g>
              <SvgMath x={cx - R - 10} y={base - R / 3} math="\text{sobrou } \tfrac{1}{3}" anchor="end" tone={1} fontSize={13} halo />
              <line x1={cx} y1={cy} x2={cx + R} y2={cy} stroke="var(--mv-tone-3)" strokeWidth={1.4} />
              <SvgMath x={cx + R + 8} y={cy} math="r" anchor="start" tone={3} fontSize={14} />
            </g>
          )}
        </svg>
        <figcaption className={geo.caption}>{caption}</figcaption>
      </figure>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Mergulhar de novo
        </button>
      </div>
    </div>
  );
}

function SurfaceMode({caption}) {
  const R = 30;
  const RY = 9;
  const W = 380;
  const H = 140;
  const cx = 56;
  const base = 100;
  const top = base - 2 * R;
  const rx0 = 140;
  const rw = 2 * Math.PI * R;
  return (
    <figure className={geo.figure}>
      <svg className={geo.svg} viewBox={`0 0 ${W} ${H}`} style={{maxWidth: `${W}px`}} role="img" aria-label="A esfera dentro do cilindro de raio r e altura 2r, com a parede do cilindro destacada, e a parede desenrolada num retângulo de 2 pi r por 2 r.">
        <path d={`M ${cx - R} ${top} L ${cx - R} ${base} A ${R} ${RY} 0 0 0 ${cx + R} ${base} L ${cx + R} ${top} A ${R} ${RY} 0 0 1 ${cx - R} ${top} Z`} fill="var(--mv-tone-1)" fillOpacity={0.16} stroke="var(--mv-tone-1)" strokeWidth={2.5} />
        <path d={`M ${cx - R} ${base} A ${R} ${RY} 0 0 1 ${cx + R} ${base}`} fill="none" stroke="var(--mv-tone-1)" strokeWidth={1.1} strokeDasharray="4 4" opacity={0.7} />
        <Sphere cx={cx} cy={base - R} R={R} ry={RY} />
        <ellipse cx={cx} cy={top} rx={R} ry={RY} fill="none" stroke="var(--mv-tone-1)" strokeWidth={2.5} />
        <line x1={cx} y1={base - R} x2={cx - R} y2={base - R} stroke="var(--mv-tone-3)" strokeWidth={1.4} />
        <SvgMath x={cx - R - 5} y={base - R} math="r" anchor="end" tone={3} fontSize={13} />

        {/* seta: desenrolar */}
        <path d={`M ${cx + R + 12} ${base - R} L ${rx0 - 12} ${base - R}`} stroke="var(--mv-guide)" strokeWidth={1.5} />
        <path d={arrowHead(rx0 - 12, base - R, 1, 0)} fill="var(--mv-guide)" />

        <rect x={rx0} y={top} width={rw} height={2 * R} fill="var(--mv-tone-1)" fillOpacity={0.16} stroke="var(--mv-tone-1)" strokeWidth={2} />
        <SvgMath x={rx0 + rw / 2} y={base - R} math="2\pi r \times 2r = 4\pi r^2" tone={1} fontSize={13} />
        <Dim x1={rx0} y1={base + 14} x2={rx0 + rw} y2={base + 14} />
        <SvgMath x={rx0 + rw / 2} y={base + 26} math="2\pi r" tone={3} fontSize={13} halo />
        <Dim x1={rx0 + rw + 12} y1={top} x2={rx0 + rw + 12} y2={base} />
        <SvgMath x={rx0 + rw + 18} y={base - R} math="2r" anchor="start" tone={3} fontSize={13} halo />
      </svg>
      {caption && <figcaption className={geo.caption}>{caption}</figcaption>}
    </figure>
  );
}

export default function VolumeSphereCylinder({mode = 'volume', caption}) {
  if (mode === 'surface') {
    return (
      <SurfaceMode
        caption={
          caption ??
          'A parede (azul) do cilindro que envolve a esfera, desenrolada, é um retângulo de 2πr por 2r. Arquimedes provou que a casca da esfera tem exatamente essa área: 4πr².'
        }
      />
    );
  }
  return (
    <VolumeMode
      caption={
        caption ??
        'O cilindro tem o raio da esfera e altura igual ao diâmetro, 2r, e está cheio de água. A esfera entra, a água que ela empurra transborda, e a esfera sai. Sobra água em um terço do cilindro: a esfera ocupava os outros dois terços.'
      }
    />
  );
}
