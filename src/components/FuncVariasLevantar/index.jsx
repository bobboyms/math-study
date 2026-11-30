import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Do chão à superfície (lição 9.29): o gráfico de P(d, t) = 5 + 2d + 0,5t
// construído ponto a ponto.
//
// 1. Os pares (d, t) da tabela aparecem como pontos no chão (o plano dt).
// 2. Cada ponto sobe até a altura P(d, t), deixando uma haste tracejada.
//    As colunas sobem uma depois da outra, da distância 0 até 10 km.
// 3. A malha liga os pontos de cima: eles estão todos num mesmo plano
//    inclinado, o gráfico da função.
// 4. As corridas A (10 km, 15 min) e B (10 km, 40 min) ganham rótulo com o
//    preço.
//
// Câmera ortogonal, como na Superficie3D: azimute φ em torno do eixo vertical
// e elevação ε.

const DEG = Math.PI / 180;
const W = 500;
const PAD = 30;
const PAD_L = 64;
const PAD_R = 150;
const D_MAX = 10;
const T_MAX = 40;
const P_MAX = 50;
const ASPECT = [1.25, 1.1, 1];
const VIEW = [-62, 22];
const DS = [0, 2, 4, 6, 8, 10];
const TS = [0, 10, 20, 30, 40];
const SPECIAL = [
  {d: 10, t: 15, name: 'A', tone: 1},
  {d: 10, t: 40, name: 'B', tone: 2},
];
const price = (d, t) => 5 + 2 * d + 0.5 * t;
const toneVar = (k) => `var(--mv-tone-${k})`;

const RISE0 = 0.9;
const RISE_GAP = 0.32;
const RISE_LEN = 1.1;
const MESH0 = RISE0 + RISE_GAP * (DS.length - 1) + RISE_LEN + 0.1;
const DURATION = MESH0 + 1.6;

function camera(az, el) {
  const a = az * DEG;
  const e = el * DEG;
  return {
    right: [-Math.sin(a), Math.cos(a), 0],
    up: [-Math.sin(e) * Math.cos(a), -Math.sin(e) * Math.sin(a), Math.cos(e)],
  };
}

const CAM = camera(VIEW[0], VIEW[1]);
const norm3 = (d, t, p) => [(d / D_MAX) * ASPECT[0], (t / T_MAX) * ASPECT[1], (p / P_MAX) * ASPECT[2]];
const raw = (d, t, p) => {
  const q = norm3(d, t, p);
  return [
    q[0] * CAM.right[0] + q[1] * CAM.right[1] + q[2] * CAM.right[2],
    -(q[0] * CAM.up[0] + q[1] * CAM.up[1] + q[2] * CAM.up[2]),
  ];
};

// Moldura: as pontas dos eixos e os cantos da caixa.
const EXT = [
  raw(0, 0, 0),
  raw(D_MAX * 1.22, 0, 0),
  raw(0, T_MAX * 1.12, 0),
  raw(0, 0, P_MAX * 1.12),
  raw(D_MAX, T_MAX, 0),
  raw(D_MAX, T_MAX, price(D_MAX, T_MAX)),
  raw(D_MAX, 0, price(D_MAX, 0)),
];
const XMIN = Math.min(...EXT.map((p) => p[0]));
const XMAX = Math.max(...EXT.map((p) => p[0]));
const YMIN = Math.min(...EXT.map((p) => p[1]));
const YMAX = Math.max(...EXT.map((p) => p[1]));
const SCALE = (W - PAD_L - PAD_R) / (XMAX - XMIN);
const H = Math.round((YMAX - YMIN) * SCALE + 2 * PAD);
const proj = (d, t, p) => {
  const r = raw(d, t, p);
  return [PAD_L + (r[0] - XMIN) * SCALE, PAD + (r[1] - YMIN) * SCALE];
};
const pts = (list) => list.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');

function Arrow({from, to}) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const s = 9;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - ux * 4} y2={y2 - uy * 4} stroke="var(--ifm-font-color-base)" strokeWidth={1.4} />
      <path
        d={`M ${x2} ${y2} L ${x2 - ux * s - uy * s * 0.45} ${y2 - uy * s + ux * s * 0.45} L ${x2 - ux * s + uy * s * 0.45} ${y2 - uy * s - ux * s * 0.45} Z`}
        fill="var(--ifm-font-color-base)"
      />
    </g>
  );
}

export default function FuncVariasLevantar({caption}) {
  const {ref, t, play, playing} = useAnimation({duration: DURATION});
  const floorIn = stage(t, 0, 0.6);
  const rise = (d) => stage(t, RISE0 + RISE_GAP * DS.indexOf(d), RISE0 + RISE_GAP * DS.indexOf(d) + RISE_LEN);
  const meshIn = stage(t, MESH0, MESH0 + 0.8);
  const labelIn = stage(t, MESH0 + 0.7, MESH0 + 1.4);

  const O = proj(0, 0, 0);
  const floor = [proj(0, 0, 0), proj(D_MAX, 0, 0), proj(D_MAX, T_MAX, 0), proj(0, T_MAX, 0)];
  const plane = [
    proj(0, 0, price(0, 0)),
    proj(D_MAX, 0, price(D_MAX, 0)),
    proj(D_MAX, T_MAX, price(D_MAX, T_MAX)),
    proj(0, T_MAX, price(0, T_MAX)),
  ];

  const grid = [];
  DS.forEach((d) => TS.forEach((tt) => grid.push({d, t: tt})));
  const all = [...grid, ...SPECIAL.filter((s) => !grid.some((g) => g.d === s.d && g.t === s.t))];
  const toneOf = (p) => SPECIAL.find((s) => s.d === p.d && s.t === p.t)?.tone;

  return (
    <div className={shared.wrapper} data-explorer="func-varias-levantar">
      <figure ref={ref} className={geo.figure} style={{margin: 0}}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label="Os pares (distância, tempo) são pontos do chão. Cada ponto sobe até a altura do preço, e os pontos de cima formam um plano inclinado: o gráfico do preço."
        >
          {/* chão */}
          <polygon points={pts(floor)} fill="var(--ifm-color-emphasis-200)" fillOpacity={0.5} stroke="var(--mv-guide)" strokeWidth={1} />
          {TS.map((tt) => (
            <line key={`ft${tt}`} x1={proj(0, tt, 0)[0]} y1={proj(0, tt, 0)[1]} x2={proj(D_MAX, tt, 0)[0]} y2={proj(D_MAX, tt, 0)[1]} stroke="var(--mv-guide)" strokeWidth={0.6} strokeOpacity={0.6} />
          ))}
          {DS.map((d) => (
            <line key={`fd${d}`} x1={proj(d, 0, 0)[0]} y1={proj(d, 0, 0)[1]} x2={proj(d, T_MAX, 0)[0]} y2={proj(d, T_MAX, 0)[1]} stroke="var(--mv-guide)" strokeWidth={0.6} strokeOpacity={0.6} />
          ))}

          {/* eixos */}
          <Arrow from={O} to={proj(D_MAX * 1.2, 0, 0)} />
          <Arrow from={O} to={proj(0, T_MAX * 1.1, 0)} />
          <Arrow from={O} to={proj(0, 0, P_MAX * 1.1)} />
          <SvgMath x={proj(D_MAX * 1.2, 0, 0)[0] - 4} y={proj(D_MAX * 1.2, 0, 0)[1] + 14} anchor="end" fontSize={14} math={'d\\ (\\text{km})'} />
          <SvgMath x={proj(0, 0, P_MAX * 1.1)[0] + 8} y={proj(0, 0, P_MAX * 1.1)[1]} anchor="start" fontSize={14} math={'P\\ (\\text{R\\$})'} />
          {[10].map((d) => (
            <SvgMath key={`td${d}`} x={proj(d, 0, 0)[0] - 8} y={proj(d, 0, 0)[1] + 4} anchor="end" fontSize={12} math={`${d}`} />
          ))}
          {[20, 40].map((p) => (
            <g key={`tp${p}`}>
              <line x1={proj(0, 0, p)[0] - 4} x2={proj(0, 0, p)[0] + 4} y1={proj(0, 0, p)[1]} y2={proj(0, 0, p)[1]} stroke="var(--ifm-font-color-base)" strokeWidth={1.2} />
              <SvgMath x={proj(0, 0, p)[0] - 8} y={proj(0, 0, p)[1]} anchor="end" fontSize={12} math={`${p}`} />
            </g>
          ))}

          {/* o plano, por baixo das hastes */}
          <polygon points={pts(plane)} fill={toneVar(1)} fillOpacity={0.13 * meshIn} stroke="none" />

          {/* hastes e pontos do chão */}
          {all.map((p) => {
            const s = rise(p.d) * floorIn;
            const base = proj(p.d, p.t, 0);
            const top = proj(p.d, p.t, price(p.d, p.t) * rise(p.d));
            const tone = toneOf(p);
            return (
              <g key={`s${p.d}-${p.t}`} opacity={floorIn}>
                {s > 0.001 && (
                  <line x1={base[0]} y1={base[1]} x2={top[0]} y2={top[1]} stroke={tone ? toneVar(tone) : 'var(--mv-guide)'} strokeWidth={tone ? 1.5 : 1} strokeDasharray="3 3" />
                )}
                <circle cx={base[0]} cy={base[1]} r={tone ? 3 : 2.2} fill={tone ? toneVar(tone) : 'var(--mv-guide)'} />
              </g>
            );
          })}

          {/* malha do plano */}
          <g opacity={meshIn}>
            {TS.map((tt) => (
              <line key={`mt${tt}`} x1={proj(0, tt, price(0, tt))[0]} y1={proj(0, tt, price(0, tt))[1]} x2={proj(D_MAX, tt, price(D_MAX, tt))[0]} y2={proj(D_MAX, tt, price(D_MAX, tt))[1]} stroke={toneVar(1)} strokeWidth={1.3} />
            ))}
            {DS.map((d) => (
              <line key={`md${d}`} x1={proj(d, 0, price(d, 0))[0]} y1={proj(d, 0, price(d, 0))[1]} x2={proj(d, T_MAX, price(d, T_MAX))[0]} y2={proj(d, T_MAX, price(d, T_MAX))[1]} stroke={toneVar(1)} strokeWidth={1.3} />
            ))}
          </g>

          {/* pontos que sobem */}
          {all.map((p) => {
            const r = rise(p.d);
            if (r <= 0.001) return null;
            const top = proj(p.d, p.t, price(p.d, p.t) * r);
            const tone = toneOf(p);
            return (
              <circle
                key={`p${p.d}-${p.t}`}
                cx={top[0]}
                cy={top[1]}
                r={tone ? 5 : 3.4}
                fill={toneVar(tone ?? 1)}
                stroke="var(--mv-paper)"
                strokeWidth={tone ? 1.5 : 1}
              />
            );
          })}

          {/* nome e números do eixo t: ficam embaixo do plano, então vão por cima, com halo */}
          <SvgMath x={proj(0, T_MAX * 1.1, 0)[0] + 6} y={proj(0, T_MAX * 1.1, 0)[1] - 10} anchor="start" fontSize={14} halo math={'t\\ (\\text{min})'} />
          <SvgMath x={proj(0, T_MAX, 0)[0] - 6} y={proj(0, T_MAX, 0)[1] + 10} anchor="end" fontSize={12} halo math={'40'} />

          {/* rótulos das corridas */}
          <g opacity={labelIn}>
            {SPECIAL.map((s) => {
              const top = proj(s.d, s.t, price(s.d, s.t));
              return (
                <SvgMath
                  key={`l${s.name}`}
                  x={top[0] + (s.name === 'A' ? 10 : -10)}
                  y={top[1] + (s.name === 'A' ? 4 : -16)}
                  anchor={s.name === 'A' ? 'start' : 'end'}
                  fontSize={13}
                  tone={s.tone}
                  halo
                  math={`${s.name}:\\ P(${s.d},\\ ${s.t}) = ${String(price(s.d, s.t).toFixed(2)).replace('.', '{,}')}`}
                />
              );
            })}
          </g>
        </svg>
        <figcaption className={geo.caption}>
          {caption ??
            'Cada par (d, t) é um ponto do chão. O ponto sobe até a altura P(d, t), o preço da corrida. Os pontos de cima ficam todos num mesmo plano inclinado: o gráfico da função.'}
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
