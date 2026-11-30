import React, {useMemo, useRef, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';
import styles from './styles.module.css';

// Soma de Riemann dupla em 3D (lição 9.43).
//
// O retângulo [x0, x1] × [y0, y1] do chão é cortado numa grade de
// (base[0]·k) × (base[1]·k) quadradinhos. Sobre cada quadradinho sobe uma
// caixa (prisma) cuja altura é f lida num ponto escolhido dentro dele: o canto
// de menor x e menor y, o centro, o canto de maior x e maior y, ou um ponto
// sorteado (sorteio fixo, para a figura não mudar a cada visita). Altura
// negativa desce abaixo do chão, em outro tom.
//
// A soma S = Σ Σ f(ponto) ΔA é calculada a partir dos parâmetros e escrita no
// painel; o gráfico pequeno embaixo mostra S para cada k, com a reta do valor
// exato (prop `exact`). O deslizante muda k; os botões mudam o ponto.
//
// Câmera ortogonal como a do Superficie3D (azimute φ, elevação ε). Para as
// réguas ficarem nas bordas da frente, φ fica entre 10° e 80°: o canto
// (x0, y0) é o do fundo. As caixas são desenhadas do fundo para a frente.

const DEG = Math.PI / 180;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const AZ_RANGE = [10, 80];

function cameraOf(az, el) {
  const a = az * DEG;
  const e = el * DEG;
  return {
    right: [-Math.sin(a), Math.cos(a), 0],
    up: [-Math.sin(e) * Math.cos(a), -Math.sin(e) * Math.sin(a), Math.cos(e)],
    toward: [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)],
  };
}

// número em LaTeX com vírgula decimal
export const numTex = (v, digits = 2) => {
  const r = Number(Number(v).toFixed(digits));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};

// sorteio fixo por quadradinho
function rand(seed) {
  let s = seed >>> 0;
  s = (s + 0x6d2b79f5) >>> 0;
  let t = s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function samplePoint(mode, xa, xb, ya, yb, i, j, k) {
  if (mode === 'sw') return [xa, ya];
  if (mode === 'ne') return [xb, yb];
  if (mode === 'rnd') {
    const u = rand(i * 7919 + j * 104729 + k * 31337 + 17);
    const v = rand(i * 15485863 + j * 32452843 + k * 49979687 + 3);
    return [xa + u * (xb - xa), ya + v * (yb - ya)];
  }
  return [(xa + xb) / 2, (ya + yb) / 2];
}

export function riemannSum(f, x, y, mx, my, mode, k = 1) {
  const dx = (x[1] - x[0]) / mx;
  const dy = (y[1] - y[0]) / my;
  let s = 0;
  for (let i = 0; i < mx; i += 1) {
    for (let j = 0; j < my; j += 1) {
      const xa = x[0] + i * dx;
      const ya = y[0] + j * dy;
      const [px, py] = samplePoint(mode, xa, xa + dx, ya, ya + dy, i, j, k);
      s += f(px, py) * dx * dy;
    }
  }
  return s;
}

const DEFAULT_LABELS = {
  sw: 'canto de menor x e menor y',
  c: 'centro',
  ne: 'canto de maior x e maior y',
  rnd: 'ponto sorteado',
};

export default function IntegralDuplaPrismas({
  f,
  x = [0, 3],
  y = [0, 2],
  base = [3, 2],
  k: k0 = 1,
  kMax = 6,
  slider = true,
  sample: sample0 = 'c',
  choices = true,
  choiceLabels = {},
  exact,
  digits = 2,
  unit = '',
  view = [35, 28],
  rotate = true,
  aspect = [1.5, 1, 0.8],
  z: zProp,
  axisLabels = ['x', 'y', 'z'],
  ticks = {},
  animate = false,
  chart = true,
  showSum = true,
  dots,
  tone = 1,
  negTone = 2,
  width = 460,
  caption,
  explorer = 'integral-dupla-prismas',
}) {
  const labels = {...DEFAULT_LABELS, ...choiceLabels};
  const [x0, x1] = x;
  const [y0, y1] = y;
  const [kState, setK] = useState(k0);
  const [mode, setMode] = useState(sample0);
  const [az, setAz] = useState(view[0]);
  const el = view[1];

  // escala vertical: inclui o chão (z = 0) e os valores de f
  const zr = useMemo(() => {
    if (zProp) return zProp;
    let lo = 0;
    let hi = 0;
    for (let i = 0; i <= 40; i += 1) {
      for (let j = 0; j <= 40; j += 1) {
        const v = f(x0 + ((x1 - x0) * i) / 40, y0 + ((y1 - y0) * j) / 40);
        if (Number.isFinite(v)) {
          lo = Math.min(lo, v);
          hi = Math.max(hi, v);
        }
      }
    }
    return [lo, hi];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f, x0, x1, y0, y1]);
  const [zLo, zHi] = zr;
  const sc = [aspect[0] / (x1 - x0), aspect[1] / (y1 - y0), aspect[2] / (zHi - zLo || 1)];
  const cen = [(x0 + x1) / 2, (y0 + y1) / 2, (zLo + zHi) / 2];
  const W = (p) => [(p[0] - cen[0]) * sc[0], (p[1] - cen[1]) * sc[1], (p[2] - cen[2]) * sc[2]];

  // moldura fixa para todas as vistas do arrasto
  const padL = 54;
  const pad = 34;
  const frame = useMemo(() => {
    const pts = [];
    [x0, x1].forEach((a) => [y0, y1].forEach((b) => [zLo, zHi].forEach((c) => pts.push(W([a, b, c])))));
    const views = [];
    if (rotate) for (let a = AZ_RANGE[0]; a <= AZ_RANGE[1]; a += 5) views.push(a);
    else views.push(view[0]);
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    views.forEach((a) => {
      const cam = cameraOf(a, el);
      pts.forEach((p) => {
        const sx = dot(p, cam.right);
        const sy = -dot(p, cam.up);
        minX = Math.min(minX, sx);
        maxX = Math.max(maxX, sx);
        minY = Math.min(minY, sy);
        maxY = Math.max(maxY, sy);
      });
    });
    const U = (width - padL - pad) / (maxX - minX);
    return {minX, minY, U, H: (maxY - minY) * U + 2 * pad + 8};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [x0, x1, y0, y1, zLo, zHi, rotate, view[0], el, width, aspect[0], aspect[1], aspect[2]]);

  // animação de entrada: k sobe de 1 até k0, um degrau de cada vez
  const STEP = 0.8;
  const DUR = animate ? STEP * (k0 - 1) + 0.8 : 0.01;
  const {ref, t, total, playing, play} = useAnimation({duration: DUR, autoplay: animate});
  const animOn = animate && (playing || t < total);
  const k = animOn ? clamp(1 + Math.floor(t / STEP), 1, k0) : kState;

  const cam = cameraOf(az, el);
  const {U} = frame;
  const S = (p) => {
    const w = W(p);
    return [(dot(w, cam.right) - frame.minX) * U + padL, (-dot(w, cam.up) - frame.minY) * U + pad];
  };
  const str = (list) => list.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

  const mx = base[0] * k;
  const my = base[1] * k;
  const dx = (x1 - x0) / mx;
  const dy = (y1 - y0) / my;
  const showDots = dots ?? mx * my <= 54;

  // caixas, do fundo para a frente
  const boxes = [];
  let sum = 0;
  for (let i = 0; i < mx; i += 1) {
    for (let j = 0; j < my; j += 1) {
      const xa = x0 + i * dx;
      const xb = xa + dx;
      const ya = y0 + j * dy;
      const yb = ya + dy;
      const p = samplePoint(mode, xa, xb, ya, yb, i, j, k);
      const h = f(p[0], p[1]);
      sum += h * dx * dy;
      const depth = dot(W([(xa + xb) / 2, (ya + yb) / 2, 0]), cam.toward);
      boxes.push({xa, xb, ya, yb, h, p, depth});
    }
  }
  boxes.sort((a, b) => a.depth - b.depth);

  const faceFill = (tn, kind) => {
    const c = `var(--mv-tone-${tn})`;
    if (kind === 'top') return `color-mix(in oklab, ${c} 52%, var(--pr-light))`;
    if (kind === 'a') return `color-mix(in oklab, ${c} 88%, var(--pr-light))`;
    return `color-mix(in oklab, ${c} 72%, var(--pr-dark))`;
  };

  const boxEls = boxes.map((b, idx) => {
    const tn = b.h >= 0 ? tone : negTone;
    const za = Math.min(0, b.h);
    const zb = Math.max(0, b.h);
    const faces = [];
    // lados virados para o aluno (normal com produto positivo com `toward`)
    if (cam.toward[0] > 0) faces.push(['a', [[b.xb, b.ya, za], [b.xb, b.yb, za], [b.xb, b.yb, zb], [b.xb, b.ya, zb]]]);
    else faces.push(['a', [[b.xa, b.ya, za], [b.xa, b.yb, za], [b.xa, b.yb, zb], [b.xa, b.ya, zb]]]);
    if (cam.toward[1] > 0) faces.push(['b', [[b.xa, b.yb, za], [b.xb, b.yb, za], [b.xb, b.yb, zb], [b.xa, b.yb, zb]]]);
    else faces.push(['b', [[b.xa, b.ya, za], [b.xb, b.ya, za], [b.xb, b.ya, zb], [b.xa, b.ya, zb]]]);
    faces.push(['top', [[b.xa, b.ya, zb], [b.xb, b.ya, zb], [b.xb, b.yb, zb], [b.xa, b.yb, zb]]]);
    const dotAt = S([b.p[0], b.p[1], b.h >= 0 ? b.h : 0]);
    return (
      <g key={idx}>
        {faces.map(([kind, q], m) => (
          <polygon
            key={m}
            points={str(q.map(S))}
            fill={faceFill(tn, kind)}
            stroke="var(--pr-edge)"
            strokeWidth={mx * my > 120 ? 0.4 : 0.8}
            strokeLinejoin="round"
          />
        ))}
        {showDots && b.h >= 0 && <circle cx={dotAt[0]} cy={dotAt[1]} r={3.2} fill="var(--pr-dot)" />}
      </g>
    );
  });

  // chão: retângulo e linhas da grade
  const floor = [S([x0, y0, 0]), S([x1, y0, 0]), S([x1, y1, 0]), S([x0, y1, 0])];
  const gridLines = [];
  for (let i = 1; i < mx; i += 1) gridLines.push([S([x0 + i * dx, y0, 0]), S([x0 + i * dx, y1, 0])]);
  for (let j = 1; j < my; j += 1) gridLines.push([S([x0, y0 + j * dy, 0]), S([x1, y0 + j * dy, 0])]);

  // réguas nas bordas da frente: x na borda y = y1, y na borda x = x1, z no canto (x1, y0)
  const xTicks = ticks.x ?? [];
  const yTicks = ticks.y ?? [];
  const zTicks = ticks.z ?? [];
  // com alturas negativas, as réguas ficam no fundo da caixa, abaixo das caixas laranja
  const zR = Math.min(0, zLo);
  const xEdge = [S([x0, y1, zR]), S([x1, y1, zR])];
  const yEdge = [S([x1, y0, zR]), S([x1, y1, zR])];
  const zBase = S([x1, y0, zLo]);
  const zTop = S([x1, y0, zHi]);
  // direção "para fora" de cada borda, na tela
  const outX = (() => {
    const a = S([x0, y1, zR]);
    const b = S([x0, y1 + 0.12 * (y1 - y0), zR]);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  })();
  const outY = (() => {
    const a = S([x1, y0, zR]);
    const b = S([x1 + 0.12 * (x1 - x0), y0, zR]);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  })();
  const tickNum = (v) => String(v).replace('.', '{,}').replace('-', '-');

  const overlay = (
    <g>
      <line x1={xEdge[0][0]} y1={xEdge[0][1]} x2={xEdge[1][0]} y2={xEdge[1][1]} stroke="var(--pr-axis)" strokeWidth={1.6} />
      <line x1={yEdge[0][0]} y1={yEdge[0][1]} x2={yEdge[1][0]} y2={yEdge[1][1]} stroke="var(--pr-axis)" strokeWidth={1.6} />
      <line x1={zBase[0]} y1={zBase[1]} x2={zTop[0]} y2={zTop[1]} stroke="var(--pr-axis)" strokeWidth={1.6} />
      {xTicks.map((v) => {
        const p = S([v, y1, zR]);
        return (
          <g key={`x${v}`}>
            <line x1={p[0]} y1={p[1]} x2={p[0] + outX[0] * 6} y2={p[1] + outX[1] * 6} stroke="var(--pr-axis)" strokeWidth={1.4} />
            <SvgMath x={p[0] + outX[0] * 17} y={p[1] + outX[1] * 17} math={tickNum(v)} fontSize={12} space={40} />
          </g>
        );
      })}
      {yTicks.map((v) => {
        const p = S([x1, v, zR]);
        return (
          <g key={`y${v}`}>
            <line x1={p[0]} y1={p[1]} x2={p[0] + outY[0] * 6} y2={p[1] + outY[1] * 6} stroke="var(--pr-axis)" strokeWidth={1.4} />
            <SvgMath x={p[0] + outY[0] * 17} y={p[1] + outY[1] * 17} math={tickNum(v)} fontSize={12} space={40} />
          </g>
        );
      })}
      {zTicks.map((v) => {
        const p = S([x1, y0, v]);
        return (
          <g key={`z${v}`}>
            <line x1={p[0] - 5} y1={p[1]} x2={p[0]} y2={p[1]} stroke="var(--pr-axis)" strokeWidth={1.4} />
            <SvgMath x={p[0] - 8} y={p[1]} anchor="end" math={tickNum(v)} fontSize={12} space={44} />
          </g>
        );
      })}
      {(() => {
        const m = S([x0 + 0.75 * (x1 - x0), y1, zR]);
        return <SvgMath x={m[0] + outX[0] * 40} y={m[1] + outX[1] * 40} math={axisLabels[0]} fontSize={14} space={120} />;
      })()}
      {(() => {
        const m = S([x1, y0 + 0.75 * (y1 - y0), zR]);
        return <SvgMath x={m[0] + outY[0] * 40} y={m[1] + outY[1] * 40} math={axisLabels[1]} fontSize={14} space={120} />;
      })()}
      <SvgMath x={zTop[0]} y={zTop[1] - 16} math={axisLabels[2]} fontSize={14} space={120} />
    </g>
  );

  // arrastar na horizontal gira (φ entre 10° e 80°)
  const drag = useRef(null);
  const onDown = (e) => {
    if (!rotate) return;
    drag.current = {x: e.clientX, az};
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    if (!drag.current) return;
    setAz(Math.round(clamp(drag.current.az - (e.clientX - drag.current.x) * 0.5, AZ_RANGE[0], AZ_RANGE[1])));
  };
  const onUp = () => {
    drag.current = null;
  };

  const svg = (
    <svg
      className={`${styles.scene} ${rotate ? styles.grab : ''}`}
      style={{maxWidth: `${width}px`}}
      viewBox={`0 0 ${width} ${frame.H.toFixed(1)}`}
      role="img"
      aria-label={caption ?? 'Caixas sobre os quadradinhos de um retângulo, com alturas dadas por uma função'}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <polygon points={str(floor)} fill="var(--pr-floor)" stroke="var(--pr-axis)" strokeWidth={1} />
      {gridLines.map((g, i) => (
        <line key={i} x1={g[0][0]} y1={g[0][1]} x2={g[1][0]} y2={g[1][1]} stroke="var(--pr-grid)" strokeWidth={0.8} />
      ))}
      {boxEls}
      {overlay}
    </svg>
  );

  // painel
  const area = dx * dy;
  const close = (v) => Math.abs(v - Number(v.toFixed(digits))) < 1e-9;
  const sumLine = `S = \\sum_{i=1}^{${mx}} \\sum_{j=1}^{${my}} f(x_{ij}^*,\\ y_{ij}^*)\\,\\Delta A ${close(sum) ? '=' : '\\approx'} ${numTex(sum, digits)}${unit}`;
  const gridLine = `${mx} \\times ${my} = ${mx * my} \\text{ quadradinhos}, \\quad \\Delta A = ${numTex(dx, 3)} \\times ${numTex(dy, 3)} ${close(area) ? '=' : '\\approx'} ${numTex(area, digits + 2)}`;
  const exactLine =
    exact !== undefined
      ? `\\text{valor exato: } ${numTex(exact, digits)}${unit}, \\quad \\text{diferença: } ${numTex(sum - exact, digits + 1)}`
      : null;

  // gráfico das somas para cada k
  const ks = [];
  for (let q = 1; q <= kMax; q += 1) ks.push(q);
  const allSums = useMemo(() => {
    const out = {};
    ['sw', 'c', 'ne', 'rnd'].forEach((m) => {
      out[m] = ks.map((q) => riemannSum(f, x, y, base[0] * q, base[1] * q, m, q));
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f, x0, x1, y0, y1, base[0], base[1], kMax]);
  const CW = 460;
  const CH = 150;
  const cl = 56;
  const cr = 18;
  const ct = 16;
  const cb = 40;
  const vals = [...allSums.sw, ...allSums.c, ...allSums.ne, ...allSums.rnd, ...(exact !== undefined ? [exact] : [])];
  const vLo = Math.min(...vals);
  const vHi = Math.max(...vals);
  const span = vHi - vLo || 1;
  const cx = (q) => cl + ((q - 1) / Math.max(1, kMax - 1)) * (CW - cl - cr);
  const cy = (v) => ct + (1 - (v - (vLo - 0.08 * span)) / (1.16 * span)) * (CH - ct - cb);
  const chartEl = chart && (
    <svg viewBox={`0 0 ${CW} ${CH}`} className={styles.chart} role="img" aria-label="Valor da soma para cada número de divisões">
      <line x1={cl} y1={CH - cb} x2={CW - cr} y2={CH - cb} stroke="var(--pr-axis)" strokeWidth={1.2} />
      <line x1={cl} y1={ct} x2={cl} y2={CH - cb} stroke="var(--pr-axis)" strokeWidth={1.2} />
      {exact !== undefined && (
        <g>
          <line x1={cl} y1={cy(exact)} x2={CW - cr} y2={cy(exact)} stroke="var(--mv-tone-3)" strokeWidth={1.8} strokeDasharray="6 4" />
          <SvgMath x={cl - 6} y={cy(exact)} anchor="end" math={numTex(exact, digits)} fontSize={12} tone={3} space={52} />
        </g>
      )}
      {ks.map((q, idx) => (
        <g key={q}>
          <SvgMath x={cx(q)} y={CH - cb + 13} math={String(base[0] * q * base[1] * q)} fontSize={11} space={44} />
          <circle
            cx={cx(q)}
            cy={cy(allSums[mode][idx])}
            r={q === k ? 6 : 3.6}
            fill={q === k ? `var(--mv-tone-${tone})` : 'var(--pr-axis)'}
            opacity={q <= k || !animOn ? 1 : 0.15}
          />
        </g>
      ))}
      <SvgMath x={(cl + CW - cr) / 2} y={CH - 9} math={'\\text{número de quadradinhos}'} fontSize={12} space={260} />
      <SvgMath x={cl + 6} y={ct - 4} anchor="start" math={'S'} fontSize={13} space={30} />
    </svg>
  );

  const interactive = slider || choices || rotate || animate;
  const figure = (
    <figure className={styles.inner}>
      {svg}
      {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
    </figure>
  );

  if (!interactive) {
    return (
      <div className={styles.plain}>
        {figure}
        {showSum && (
          <p className={shared.formula} style={{textAlign: 'center'}}>
            <Formula math={sumLine} />
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={shared.wrapper} data-explorer={explorer} ref={ref}>
      {figure}
      {showSum && (
        <div className={shared.readout} aria-live="polite">
          <p className={shared.formula}>
            <Formula math={gridLine} />
          </p>
          <p className={shared.formula}>
            <Formula math={sumLine} />
          </p>
          {exactLine && (
            <p className={shared.formula}>
              <Formula math={exactLine} />
            </p>
          )}
        </div>
      )}
      {chartEl}
      {choices && (
        <div className={shared.buttons} role="group" aria-label="Onde ler a altura em cada quadradinho">
          {['sw', 'c', 'ne', 'rnd'].map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={m === mode}
              disabled={animOn}
              style={m === mode ? {fontWeight: 700, borderColor: `var(--mv-tone-${tone})`} : undefined}
              onClick={() => setMode(m)}
            >
              {labels[m]}
            </button>
          ))}
        </div>
      )}
      {slider && (
        <div className={shared.controls} style={{marginTop: '0.8rem'}}>
          <label className={shared.control}>
            <span>
              Divisões: cada unidade cortada em <strong>{k}</strong> {k === 1 ? 'pedaço' : 'pedaços'}
            </span>
            <input
              type="range"
              min={1}
              max={kMax}
              step={1}
              value={k}
              disabled={animOn}
              onChange={(e) => setK(Number(e.target.value))}
              aria-label="Número de divisões de cada unidade"
            />
          </label>
        </div>
      )}
      {rotate && <p className={shared.hint}>Arraste o desenho na horizontal para girá-lo.</p>}
      {animate && (
        <div className={shared.buttons}>
          <button
            type="button"
            disabled={playing}
            onClick={() => {
              setK(k0);
              play();
            }}
          >
            Ver de novo
          </button>
        </div>
      )}
    </div>
  );
}
