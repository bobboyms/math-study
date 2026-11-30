import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import useAnimation, {ease} from '../mathviz/useAnimation';
import {num, numText} from '../mathviz/projection';
import shared from '../mathviz/explorer.module.css';
import styles from './styles.module.css';

// A fatia varrendo o sólido (lição 9.44, integrais iteradas).
//
// À esquerda, o sólido embaixo de z = f(x, y) sobre o retângulo
// [x0, x1] × [y0, y1], em projeção ortogonal. Um plano vertical corta o
// sólido em u = s (u é x quando cut = 'x', e y quando cut = 'y'): a parte já
// varrida (u ≤ s) sai cheia, no tom 1; a face do corte, no tom 2; a parte que
// falta varrer, só com as arestas tracejadas.
//
// À direita (panel):
// - 'fatia': a face do corte vista de frente, a curva v ↦ f na posição s e a
//   área embaixo dela; tracejadas, as fatias das duas pontas;
// - 'area': o gráfico da área da fatia, A(u), com a região embaixo dele de
//   u0 até s pintada no tom 1 (é o volume já varrido) e a altura A(s) no tom 2.
//
// As áreas e os volumes do painel são calculados por Simpson (exatos para
// polinômios de grau até 3 em cada letra).

const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
const unit = (p) => {
  const n = Math.hypot(p[0], p[1], p[2]) || 1;
  return [p[0] / n, p[1] / n, p[2] / n];
};

function simpson(g, lo, hi, n = 48) {
  if (Math.abs(hi - lo) < 1e-12) return 0;
  const h = (hi - lo) / n;
  let s = g(lo) + g(hi);
  for (let i = 1; i < n; i += 1) s += (i % 2 ? 4 : 2) * g(lo + i * h);
  return (s * h) / 3;
}

const pts = (list) => list.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
export const eqs = (v, d = 2) => (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-6 ? '=' : '\\approx');

export default function IteradasFatia({
  f,
  x: xr = [0, 4],
  y: yr = [0, 3],
  zMax,
  cut = 'x',
  at,
  from,
  duration = 4,
  slider = true,
  panel = 'fatia',
  showSlice = true,
  view,
  aspect,
  axisLabels = ['x', 'y', 'z'],
  ticks = {},
  areaTicks = [],
  name = 'A',
  faceLabel,
  readout,
  cells = [16, 12],
  width = 420,
  caption,
  explorer = 'iteradas-fatia',
  ariaLabel,
}) {
  const ux = cut === 'x';
  const [ua, ub] = ux ? xr : yr;
  const [va, vb] = ux ? yr : xr;
  const uName = ux ? axisLabels[0] : axisLabels[1];
  const vName = ux ? axisLabels[1] : axisLabels[0];
  const F = (u, v) => (ux ? f(u, v) : f(v, u));
  const W = (u, v, z) => (ux ? [u, v, z] : [v, u, z]);
  const target = at ?? ub;
  const animated = from !== undefined && showSlice;

  const {ref, t, play} = useAnimation({duration, autoplay: animated});
  const [sUser, setSUser] = useState(null);
  // a animação anda em passos do deslizante: os números do painel ficam exatos
  const stepU = (ub - ua) / 40;
  const sAnim = animated ? Number((Math.round((from + (target - from) * ease(t / duration) - ua) / stepU) * stepU + ua).toFixed(6)) : target;
  const s = showSlice ? sUser ?? sAnim : ub;

  // área da fatia e volume varrido
  const area = (u) => simpson((v) => F(u, v), va, vb);
  const A = area(s);
  const V = simpson(area, ua, s, 32);

  // ---------------------------------------------------------------- 3D
  const zTop = zMax ?? 1.15 * Math.max(...[0, 0.25, 0.5, 0.75, 1].flatMap((p) => [0, 0.25, 0.5, 0.75, 1].map((q) => F(ua + p * (ub - ua), va + q * (vb - va)))));
  const lens = aspect ?? [xr[1] - xr[0], yr[1] - yr[0], zTop];
  const big = Math.max(...lens);
  const k = [lens[0] / big / (xr[1] - xr[0]), lens[1] / big / (yr[1] - yr[0]), lens[2] / big / zTop];
  const P = (w) => [(w[0] - xr[0]) * k[0], (w[1] - yr[0]) * k[1], w[2] * k[2]];
  const [az, el] = view ?? (ux ? [22, 26] : [62, 26]);
  const fi = (az * Math.PI) / 180;
  const ep = (el * Math.PI) / 180;
  const cam = [Math.cos(ep) * Math.cos(fi), Math.cos(ep) * Math.sin(fi), Math.sin(ep)];
  const right = [-Math.sin(fi), Math.cos(fi), 0];
  const upv = [-Math.sin(ep) * Math.cos(fi), -Math.sin(ep) * Math.sin(fi), Math.cos(ep)];
  const raw = (w) => {
    const p = P(w);
    return [dot(p, right), -dot(p, upv)];
  };
  const depth = (w) => dot(P(w), cam);

  const ext = [0.16 * (xr[1] - xr[0]), 0.16 * (yr[1] - yr[0]), 0.14 * zTop];
  const O = [xr[0], yr[0], 0];
  const tips = [
    [xr[1] + ext[0], yr[0], 0],
    [xr[0], yr[1] + ext[1], 0],
    [xr[0], yr[0], zTop + ext[2]],
  ];
  const fitPts = [...tips, O];
  [xr[0], xr[1]].forEach((a) => [yr[0], yr[1]].forEach((b) => [0, zTop].forEach((c) => fitPts.push([a, b, c]))));
  const rs = fitPts.map(raw);
  const pad = 30;
  const minX = Math.min(...rs.map((p) => p[0]));
  const maxX = Math.max(...rs.map((p) => p[0]));
  const minY = Math.min(...rs.map((p) => p[1]));
  const maxY = Math.max(...rs.map((p) => p[1]));
  const S = (width - 2 * pad) / (maxX - minX);
  const H = (maxY - minY) * S + 2 * pad;
  const SP = (w) => {
    const r = raw(w);
    return [pad + (r[0] - minX) * S, pad + (r[1] - minY) * S];
  };

  const [nu, nv] = cells;
  const light = unit([0.35, 0.25, 1]);
  const topCells = [];
  for (let i = 0; i < nu; i += 1) {
    const u0 = ua + ((ub - ua) * i) / nu;
    if (u0 >= s - 1e-9) break;
    const u1 = Math.min(ua + ((ub - ua) * (i + 1)) / nu, s);
    for (let j = 0; j < nv; j += 1) {
      const v0 = va + ((vb - va) * j) / nv;
      const v1 = va + ((vb - va) * (j + 1)) / nv;
      const q = [W(u0, v0, F(u0, v0)), W(u1, v0, F(u1, v0)), W(u1, v1, F(u1, v1)), W(u0, v1, F(u0, v1))];
      const nrm = unit(cross(sub(P(q[2]), P(q[0])), sub(P(q[3]), P(q[1]))));
      const up = nrm[2] < 0 ? nrm.map((c) => -c) : nrm;
      const b = Math.max(0, Math.min(1, 0.15 + 0.85 * dot(up, light)));
      const c = W((u0 + u1) / 2, (v0 + v1) / 2, F((u0 + u1) / 2, (v0 + v1) / 2));
      topCells.push({d: depth(c), pts: pts(q.map(SP)), b});
    }
  }
  topCells.sort((p, q) => p.d - q.d);

  // paredes do pedaço varrido: v = va, v = vb, u = ua; e a face u = s
  const m = 40;
  const wallAlongU = (v) => {
    const top = [];
    for (let i = 0; i <= m; i += 1) {
      const u = ua + ((s - ua) * i) / m;
      top.push(W(u, v, F(u, v)));
    }
    return [W(ua, v, 0), W(s, v, 0), ...top.reverse()];
  };
  const wallAlongV = (u) => {
    const top = [];
    for (let i = 0; i <= m; i += 1) {
      const v = va + ((vb - va) * i) / m;
      top.push(W(u, v, F(u, v)));
    }
    return {poly: [W(u, va, 0), W(u, vb, 0), ...top.reverse()], top: top.reverse()};
  };
  const eU = ux ? [1, 0, 0] : [0, 1, 0];
  const eV = ux ? [0, 1, 0] : [1, 0, 0];
  const facing = (n) => dot(n, cam) > 0;
  const walls = [];
  if (s > ua + 1e-9) {
    if (facing(eV)) walls.push(wallAlongU(vb));
    if (facing(eV.map((c) => -c))) walls.push(wallAlongU(va));
    if (facing(eU.map((c) => -c))) walls.push(wallAlongV(ua).poly);
  }
  const face = wallAlongV(s);

  // arestas do que falta varrer
  const ghost = [];
  if (showSlice && s < ub - 1e-9) {
    const along = (v) => {
      const out = [];
      for (let i = 0; i <= m; i += 1) {
        const u = s + ((ub - s) * i) / m;
        out.push(W(u, v, F(u, v)));
      }
      return out;
    };
    ghost.push(along(va), along(vb), wallAlongV(ub).top);
    ghost.push([W(ub, va, 0), W(ub, va, F(ub, va))], [W(ub, vb, 0), W(ub, vb, F(ub, vb))]);
  }

  const floor = [W(ua, va, 0), W(ub, va, 0), W(ub, vb, 0), W(ua, vb, 0)];
  const axisColor = 'var(--it-axis)';
  const arrow = (a, b) => {
    const [x1, y1] = SP(a);
    const [x2, y2] = SP(b);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const L = 8;
    const h1 = [x2 - L * Math.cos(ang - 0.4), y2 - L * Math.sin(ang - 0.4)];
    const h2 = [x2 - L * Math.cos(ang + 0.4), y2 - L * Math.sin(ang + 0.4)];
    return (
      <g key={`ax-${b.join('-')}`}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={axisColor} strokeWidth={1.3} />
        <polygon points={pts([[x2, y2], h1, h2])} fill={axisColor} />
      </g>
    );
  };
  const label = (w, math, dx, dy, key, tone, extra = {}) => {
    const [px, py] = SP(w);
    return <SvgMath key={key} x={px + dx} y={py + dy} math={math} tone={tone} fontSize={14} {...extra} />;
  };
  const faceCenter = W(s, (va + vb) / 2, F(s, (va + vb) / 2) * 0.45);
  const faceText = faceLabel ? (typeof faceLabel === 'function' ? faceLabel(s) : faceLabel) : `${name}(${num(s)})`;

  const scene = (
    <svg className={styles.scene} viewBox={`0 0 ${width} ${H.toFixed(1)}`} style={{maxWidth: `${width}px`}} role="img" aria-label={ariaLabel ?? caption}>
      <polygon points={pts(floor.map(SP))} fill="var(--it-floor)" stroke="var(--ifm-color-emphasis-500)" strokeWidth={1} />
      {tips.map((tp) => arrow(O, tp))}
      {topCells.map((c, i) => (
        <polygon key={`c${i}`} points={c.pts} fill={`color-mix(in oklab, var(--it-high) ${Math.round(c.b * 100)}%, var(--it-low))`} stroke="var(--it-mesh)" strokeWidth={0.6} strokeLinejoin="round" />
      ))}
      {walls.map((w, i) => (
        <polygon key={`w${i}`} points={pts(w.map(SP))} fill="var(--it-wall)" stroke="var(--it-low)" strokeWidth={0.8} strokeLinejoin="round" />
      ))}
      <polygon points={pts(face.poly.map(SP))} fill={showSlice ? 'var(--it-face)' : 'var(--it-wall)'} stroke={showSlice ? 'var(--mv-tone-2)' : 'var(--it-low)'} strokeWidth={showSlice ? 1.2 : 0.8} strokeLinejoin="round" />
      {showSlice && <polyline points={pts(face.top.map(SP))} fill="none" stroke="var(--mv-tone-2)" strokeWidth={3} strokeLinecap="round" />}
      {ghost.map((g, i) => (
        <polyline key={`g${i}`} points={pts(g.map(SP))} fill="none" stroke="var(--it-ghost)" strokeWidth={1.2} strokeDasharray="5 4" />
      ))}
      {label(tips[0], axisLabels[0], -10, 10, 'nx')}
      {label(tips[1], axisLabels[1], 12, 4, 'ny')}
      {label(tips[2], axisLabels[2], 0, -12, 'nz')}
      {(ticks.x ?? []).map((v) => label([v, yr[0], 0], num(v), -12, 12, `tx${v}`))}
      {(ticks.y ?? []).map((v) => label([xr[0], v, 0], num(v), 6, 14, `ty${v}`))}
      {showSlice && label(faceCenter, faceText, 0, 0, 'face', 2, {halo: true})}
    </svg>
  );

  // ---------------------------------------------------------------- 2D
  const W2 = 300;
  const H2 = 230;
  const pl = 44;
  const pr = 34;
  const pt = 18;
  const pb = 38;
  let plot = null;
  if (panel === 'fatia' && showSlice) {
    const X = (v) => pl + ((v - va) / (vb - va)) * (W2 - pl - pr);
    const Y = (z) => H2 - pb - (z / zTop) * (H2 - pt - pb);
    const curve = (u) => {
      const out = [];
      for (let i = 0; i <= 60; i += 1) {
        const v = va + ((vb - va) * i) / 60;
        out.push([X(v), Y(F(u, v))]);
      }
      return out;
    };
    const c = curve(s);
    const mid = (va + vb) / 2;
    plot = (
      <svg className={styles.scene} viewBox={`0 0 ${W2} ${H2}`} style={{maxWidth: `${W2}px`}} role="img" aria-label={`A face do corte vista de frente: a curva da fatia e a área embaixo dela, ${name}(${numText(s)}).`}>
        <polygon points={pts([[X(va), Y(0)], ...c, [X(vb), Y(0)]])} fill="var(--it-face)" stroke="none" />
        {[ua, ub].map((u) => (
          <polyline key={`e${u}`} points={pts(curve(u))} fill="none" stroke="var(--it-ghost)" strokeWidth={1.2} strokeDasharray="5 4" />
        ))}
        <polyline points={pts(c)} fill="none" stroke="var(--mv-tone-2)" strokeWidth={3} strokeLinecap="round" />
        <line x1={pl} y1={Y(0)} x2={W2 - 6} y2={Y(0)} stroke={axisColor} strokeWidth={1.3} />
        <line x1={pl} y1={Y(0)} x2={pl} y2={8} stroke={axisColor} strokeWidth={1.3} />
        {(ticks.y && ux ? ticks.y : ticks.x && !ux ? ticks.x : [vb]).map((v) => (
          <g key={`tv${v}`}>
            <line x1={X(v)} y1={Y(0)} x2={X(v)} y2={Y(0) + 5} stroke={axisColor} />
            <SvgMath x={X(v)} y={Y(0) + 16} math={num(v)} fontSize={13} />
          </g>
        ))}
        <SvgMath x={X(va)} y={Y(0) + 16} math={num(va)} fontSize={13} />
        {(ticks.z ?? []).map((z) => (
          <g key={`tz${z}`}>
            <line x1={pl - 5} y1={Y(z)} x2={pl} y2={Y(z)} stroke={axisColor} />
            <SvgMath x={pl - 8} y={Y(z)} math={num(z)} fontSize={13} anchor="end" space={40} />
          </g>
        ))}
        <SvgMath x={W2 - 14} y={Y(0) - 12} math={vName} fontSize={14} />
        <SvgMath x={pl + 14} y={10} math={axisLabels[2]} fontSize={14} />
        <SvgMath x={X(mid)} y={(Y(0) + Y(F(s, mid))) / 2} math={faceText} tone={2} fontSize={14} halo />
      </svg>
    );
  }
  if (panel === 'area' && showSlice) {
    const samples = [];
    for (let i = 0; i <= 48; i += 1) samples.push(ua + ((ub - ua) * i) / 48);
    const Avals = samples.map(area);
    const Atop = 1.15 * Math.max(...Avals, 1e-9);
    const X = (u) => pl + ((u - ua) / (ub - ua)) * (W2 - pl - pr);
    const Y = (z) => H2 - pb - (z / Atop) * (H2 - pt - pb);
    const curve = samples.map((u, i) => [X(u), Y(Avals[i])]);
    const swept = [[X(ua), Y(0)]];
    for (let i = 0; i <= 40; i += 1) {
      const u = ua + ((s - ua) * i) / 40;
      swept.push([X(u), Y(area(u))]);
    }
    swept.push([X(s), Y(0)]);
    plot = (
      <svg className={styles.scene} viewBox={`0 0 ${W2} ${H2}`} style={{maxWidth: `${W2}px`}} role="img" aria-label={`O gráfico da área da fatia, ${name}(${uName}); a região embaixo dele, até o corte, é o volume já varrido.`}>
        {s > ua + 1e-9 && <polygon points={pts(swept)} fill="var(--it-wall)" stroke="none" />}
        <polyline points={pts(curve)} fill="none" stroke="var(--mv-tone-2)" strokeWidth={2.4} />
        <line x1={X(s)} y1={Y(0)} x2={X(s)} y2={Y(A)} stroke="var(--mv-tone-2)" strokeWidth={3.2} />
        <circle cx={X(s)} cy={Y(A)} r={4.5} fill="var(--mv-tone-2)" />
        <line x1={pl} y1={Y(0)} x2={W2 - 6} y2={Y(0)} stroke={axisColor} strokeWidth={1.3} />
        <line x1={pl} y1={Y(0)} x2={pl} y2={8} stroke={axisColor} strokeWidth={1.3} />
        {[ua, ...(ux ? ticks.x ?? [ub] : ticks.y ?? [ub])].map((u) => (
          <g key={`tu${u}`}>
            <line x1={X(u)} y1={Y(0)} x2={X(u)} y2={Y(0) + 5} stroke={axisColor} />
            <SvgMath x={X(u)} y={Y(0) + 16} math={num(u)} fontSize={13} />
          </g>
        ))}
        {areaTicks.map((z) => (
          <g key={`ta${z}`}>
            <line x1={pl - 5} y1={Y(z)} x2={pl} y2={Y(z)} stroke={axisColor} />
            <SvgMath x={pl - 8} y={Y(z)} math={num(z)} fontSize={13} anchor="end" space={40} />
          </g>
        ))}
        <SvgMath x={W2 - 14} y={Y(0) - 12} math={uName} fontSize={14} />
        <SvgMath x={pl + 6} y={10} math={`${name}(${uName})`} fontSize={14} anchor="start" />
        {s > ua + 0.15 * (ub - ua) && <SvgMath x={(X(ua) + X(s)) / 2} y={Y(0) - 0.35 * (Y(0) - Y(area((ua + s) / 2)))} math="\text{volume}" tone={1} fontSize={13} halo />}
      </svg>
    );
  }

  const lines = readout
    ? readout(s, A, V)
    : [
        `\\text{corte em } ${uName} = ${num(s)}`,
        `${name}(${num(s)}) = \\int_{${num(va)}}^{${num(vb)}} f\\,d${vName} ${eqs(A)} ${num(A)}`,
        `\\text{volume de } ${uName} = ${num(ua)} \\text{ até } ${num(s)}\\text{: } ${eqs(V)} ${num(V)}`,
      ];

  return (
    <div className={shared.wrapper} data-explorer={explorer} ref={ref}>
      {plot ? (
        <div className={styles.plots}>
          <div>{scene}</div>
          <div>{plot}</div>
        </div>
      ) : (
        <div className={styles.single}>{scene}</div>
      )}
      {showSlice && lines.length > 0 && (
        <div className={shared.readout} aria-live="polite">
          {lines.map((l) => (
            <p key={l} className={shared.formula}>
              <Formula math={l} />
            </p>
          ))}
        </div>
      )}
      {showSlice && (slider || animated) && (
        <div className={shared.controls}>
          {slider && (
            <label className={shared.control}>
              <span>
                Posição do corte: <strong>{uName} = {numText(s)}</strong>
              </span>
              <input
                type="range"
                min={ua}
                max={ub}
                step={(ub - ua) / 40}
                value={s}
                onChange={(e) => setSUser(Number(e.target.value))}
                aria-label={`Posição do corte em ${uName}`}
              />
            </label>
          )}
          {animated && (
            <div className={shared.buttons}>
              <button
                type="button"
                onClick={() => {
                  setSUser(null);
                  play();
                }}
              >
                Ver de novo
              </button>
            </div>
          )}
        </div>
      )}
      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
