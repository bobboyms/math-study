import React, {useMemo, useRef, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';
import {sampleGrid, isoSegments, joinSegments, numTex, pairTex, safe} from '../MapaDeNivel/contorno';
import styles from './styles.module.css';

// A bússola da derivada direcional (lição 9.35, Derivada direcional e
// gradiente).
//
// À esquerda (em cima, no celular), o mapa de curvas de nível de f perto de
// um ponto P, com a seta unitária u saindo de P. O aluno gira a seta pelo
// deslizante ou arrastando no mapa. À direita, um de dois gráficos:
//
// - mode="perfil": o perfil da caminhada reta que sai de P na direção u, a
//   função de uma variável s ↦ f(P + s u), com a reta tangente em s = 0. A
//   inclinação dessa tangente é a derivada direcional D_u f(P), medida aqui
//   por diferença central ao longo de u (e não pela fórmula do gradiente).
//   Com `showSum`, o painel escreve também f_x u_1 + f_y u_2, para comparar.
//
// - mode="cosseno": a derivada direcional como função do ângulo φ da seta,
//   de 0° a 360°, com o ponto da direção atual. Para f diferenciável, a curva
//   é ‖∇f‖ cos θ (θ = ângulo entre u e ∇f): máximo na direção do gradiente,
//   zero nas duas direções da curva de nível, mínimo na direção oposta. No
//   mapa aparecem a seta do gradiente, o ângulo θ e a curva de nível que
//   passa por P. Na entrada, a seta dá uma volta inteira e desenha a curva
//   (useAnimation; “Ver de novo” repete). Com `formula`, a curva tracejada
//   ∇f(P) · u é desenhada por cima: para uma função não diferenciável (o
//   contraexemplo x²y/(x² + y²) na origem), as duas não coincidem.
//
// A derivada medida é sempre numérica, pela definição: (f(P + hu) − f(P − hu))/(2h)
// com h pequeno. O gradiente vem de `grad` ou, sem ela, de diferenças
// centrais nos eixos.

const toneVar = (t) => (t ? `var(--mv-tone-${t})` : 'var(--mv-guide)');
const INK = 'var(--ifm-color-emphasis-700)';
const GUIDE = 'var(--mv-guide)';
const CONTOUR = 'var(--ifm-color-emphasis-500)';
const RAD = Math.PI / 180;

function arrowHead(x1, y1, x2, y2, size = 10) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const bx = x2 - ux * size;
  const by = y2 - uy * size;
  const nx = -uy * size * 0.45;
  const ny = ux * size * 0.45;
  return `M ${x2.toFixed(1)} ${y2.toFixed(1)} L ${(bx + nx).toFixed(1)} ${(by + ny).toFixed(1)} L ${(bx - nx).toFixed(1)} ${(by - ny).toFixed(1)} Z`;
}

function niceStep(v) {
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= v * 0.999);
}

const par = (v, d) => (v < 0 && Math.abs(Number(v.toFixed(d))) > 0 ? `(${numTex(v, d)})` : numTex(v, d));
const eq = (v, d) => (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-6 ? '=' : '\\approx');
const mod360 = (a) => ((a % 360) + 360) % 360;
const degTex = (a) => `${Math.round(a)}^\\circ`;

export default function DirecionalBussola({
  f,
  grad,
  at = [0, 0],
  x: xr = [-1, 1],
  y: yr = [-1, 1],
  levels = [],
  levelLabels = [],
  n = 80,
  mode = 'perfil',
  phi: phi0 = 0,
  step = 5,
  uLen = 1,
  gradScale = 1,
  showGrad,
  showLevel,
  showSum = false,
  formula = false,
  normLine = true,
  sRange = 1,
  zRange,
  fname = 'f',
  pointLabel = 'P',
  pointDx = -14,
  pointDy = -14,
  points = [],
  axisLabels = ['x', 'y'],
  sLabel = 's',
  rateUnit = '',
  digits = 1,
  uDigits = 3,
  tick = 1,
  sweep,
  caption,
  explorer = 'direcional-bussola',
  ariaLabel,
}) {
  const cosseno = mode === 'cosseno';
  const withGrad = showGrad ?? cosseno;
  const withLevel = showLevel ?? cosseno;
  const withSweep = sweep ?? cosseno;
  const [a, b] = at;
  const [x0, x1] = xr;
  const [y0, y1] = yr;
  const hNum = 1e-5 * Math.max(x1 - x0, y1 - y0);
  const F = (x, y) => safe(f, x, y);
  const f0 = F(a, b);

  const G = useMemo(() => {
    if (grad) return grad(a, b);
    return [(F(a + hNum, b) - F(a - hNum, b)) / (2 * hNum), (F(a, b + hNum) - F(a, b - hNum)) / (2 * hNum)];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f, grad, a, b]);
  const normG = Math.hypot(G[0], G[1]);
  const hasG = normG > 1e-9;
  const phiG = hasG ? mod360(Math.atan2(G[1], G[0]) / RAD) : 0;

  // derivada direcional medida pela definição, ao longo de u
  const measured = (deg) => {
    const c = Math.cos(deg * RAD);
    const s = Math.sin(deg * RAD);
    return (F(a + hNum * c, b + hNum * s) - F(a - hNum * c, b - hNum * s)) / (2 * hNum);
  };
  const byFormula = (deg) => G[0] * Math.cos(deg * RAD) + G[1] * Math.sin(deg * RAD);

  // ---------------------------------------------------------------------
  // estado: o ângulo da seta (graus, a partir do leste, anti-horário)
  const [phi, setPhi] = useState(phi0);
  const [user, setUser] = useState(false);
  const duration = 4;
  const anim = useAnimation({duration, autoplay: withSweep});
  const animating = withSweep && !user && anim.t < duration;
  const shownPhi = animating ? mod360(phi0 + (360 * anim.t) / duration) : phi;
  const traced = animating ? (360 * anim.t) / duration : 360;

  const snap = (deg) => mod360(Math.round(deg / step) * step);

  // ---------------------------------------------------------------------
  // mapa
  const MW = 340;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 34;
  const U = (MW - padL - padR) / (x1 - x0);
  const MH = padT + padB + (y1 - y0) * U;
  const MX = (x) => padL + (x - x0) * U;
  const MY = (y) => padT + (y1 - y) * U;

  const contours = useMemo(() => {
    const nx = n;
    const ny = Math.max(2, Math.round((n * (y1 - y0)) / (x1 - x0)));
    const grid = sampleGrid(f, xr, yr, nx, ny);
    const main = levels.map((c) => ({c, lines: joinSegments(isoSegments(grid, c, f))}));
    const own = withLevel && Number.isFinite(f0) ? joinSegments(isoSegments(grid, f0, f)) : [];
    return {main, own};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f, x0, x1, y0, y1, n, levels.join(','), withLevel, f0]);

  const linePath = (line) => `M ${line.map((p) => `${MX(p[0]).toFixed(1)} ${MY(p[1]).toFixed(1)}`).join(' L ')}`;
  const clipMap = `${explorer}-clip-mapa`;
  const clipGraph = `${explorer}-clip-graf`;

  const svgRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const angleFromPointer = (e) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const r = svg.getBoundingClientRect();
    const px = ((e.clientX - r.left) * MW) / r.width;
    const py = ((e.clientY - r.top) * MH) / r.height;
    const dx = px - MX(a);
    const dy = MY(b) - py;
    if (Math.hypot(dx, dy) < 4) return null;
    return snap(Math.atan2(dy, dx) / RAD);
  };

  const uc = Math.cos(shownPhi * RAD);
  const us = Math.sin(shownPhi * RAD);
  const Px = MX(a);
  const Py = MY(b);
  const tipU = [MX(a + uLen * uc), MY(b + uLen * us)];
  const tipG = [MX(a + gradScale * G[0]), MY(b + gradScale * G[1])];

  // ângulo θ entre u e ∇f (0 a 180°)
  let theta = 0;
  if (hasG) {
    theta = Math.acos(Math.max(-1, Math.min(1, (uc * G[0] + us * G[1]) / normG))) / RAD;
  }
  const arcR = 26;
  let arc = null;
  if (cosseno && withGrad && hasG && theta > 1.5) {
    // do gradiente até u pelo lado menor
    let d = mod360(shownPhi - phiG);
    let start = phiG;
    let sweepDeg = d;
    if (d > 180) {
      start = shownPhi;
      sweepDeg = 360 - d;
    }
    const a0 = start * RAD;
    const a1 = (start + sweepDeg) * RAD;
    const p0 = [Px + arcR * Math.cos(a0), Py - arcR * Math.sin(a0)];
    const p1 = [Px + arcR * Math.cos(a1), Py - arcR * Math.sin(a1)];
    const mid = (start + sweepDeg / 2) * RAD;
    arc = {
      d: `M ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A ${arcR} ${arcR} 0 0 0 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`,
      label: [Px + (arcR + 13) * Math.cos(mid), Py - (arcR + 13) * Math.sin(mid)],
    };
  }

  const ticksX = [];
  for (let v = Math.ceil(x0 / tick - 1e-9) * tick; v <= x1 + 1e-9; v += tick) ticksX.push(Number(v.toFixed(6)));
  const ticksY = [];
  for (let v = Math.ceil(y0 / tick - 1e-9) * tick; v <= y1 + 1e-9; v += tick) ticksY.push(Number(v.toFixed(6)));

  const mapa = (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${MW} ${MH.toFixed(1)}`}
      className={`${styles.svg} ${styles.mapa}`}
      style={{maxWidth: 420}}
      role="img"
      aria-label={`Mapa de curvas de nível perto do ponto ${pointLabel}, com a seta u saindo dele${cosseno ? ' e a seta do gradiente' : ''}.`}
      onPointerDown={(e) => {
        const v = angleFromPointer(e);
        if (v === null) return;
        anim.stop();
        setUser(true);
        setDragging(true);
        svgRef.current?.setPointerCapture?.(e.pointerId);
        setPhi(v);
      }}
      onPointerMove={(e) => {
        if (!dragging) return;
        const v = angleFromPointer(e);
        if (v !== null) setPhi(v);
      }}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
    >
      <defs>
        <clipPath id={clipMap}>
          <rect x={MX(x0)} y={MY(y1)} width={(x1 - x0) * U} height={(y1 - y0) * U} />
        </clipPath>
      </defs>
      <rect x={MX(x0)} y={MY(y1)} width={(x1 - x0) * U} height={(y1 - y0) * U} fill="none" stroke={GUIDE} strokeWidth={1} />
      <g clipPath={`url(#${clipMap})`}>
        {contours.main.map(({c, lines}) =>
          lines.map((line, k) => <path key={`c${c}-${k}`} d={linePath(line)} fill="none" stroke={CONTOUR} strokeWidth={1.4} />),
        )}
        {contours.own.map((line, k) => (
          <path key={`own-${k}`} d={linePath(line)} fill="none" stroke={toneVar(3)} strokeWidth={2.2} strokeDasharray="6 4" />
        ))}
        {!cosseno && (
          <line
            x1={MX(a - 3 * (x1 - x0) * uc)}
            y1={MY(b - 3 * (x1 - x0) * us)}
            x2={MX(a + 3 * (x1 - x0) * uc)}
            y2={MY(b + 3 * (x1 - x0) * us)}
            stroke={toneVar(2)}
            strokeWidth={1.4}
            strokeDasharray="5 4"
          />
        )}
        {/* círculo de raio uLen: a ponta de u corre sobre ele */}
        <circle cx={Px} cy={Py} r={uLen * U} fill="none" stroke={GUIDE} strokeWidth={1} strokeDasharray="2 4" />
      </g>
      {levelLabels.map((l, k) => (
        <SvgMath key={`ll${k}`} x={MX(l.at[0])} y={MY(l.at[1])} math={l.math ?? String(l.c)} fontSize={12} halo />
      ))}
      {/* eixos: números embaixo e à esquerda */}
      {ticksX.map((v) => (
        <SvgMath key={`tx${v}`} x={MX(v)} y={MY(y0) + 13} math={numTex(v, 2)} fontSize={12} />
      ))}
      {ticksY.map((v) => (
        <SvgMath key={`ty${v}`} x={MX(x0) - 5} y={MY(v)} math={numTex(v, 2)} fontSize={12} anchor="end" />
      ))}
      <SvgMath x={MX(x1)} y={MY(y0) + 27} math={axisLabels[0]} fontSize={13} anchor="end" />
      <SvgMath x={MX(x0) + 4} y={MY(y1) + 10} math={axisLabels[1]} fontSize={13} anchor="start" halo />

      {points.map((p, k) => (
        <g key={`p${k}`}>
          <circle cx={MX(p.at[0])} cy={MY(p.at[1])} r={4} fill={p.tone ? toneVar(p.tone) : INK} />
          {p.label && <SvgMath x={MX(p.at[0]) + (p.dx ?? 0)} y={MY(p.at[1]) + (p.dy ?? -14)} math={p.label} fontSize={13} halo />}
        </g>
      ))}

      {arc && (
        <g>
          <path d={arc.d} fill="none" stroke={INK} strokeWidth={1.4} />
          <SvgMath x={arc.label[0]} y={arc.label[1]} math="\theta" fontSize={14} halo />
        </g>
      )}
      {withGrad && hasG && (
        <g>
          <line x1={Px} y1={Py} x2={tipG[0]} y2={tipG[1]} stroke={toneVar(1)} strokeWidth={2.6} />
          <path d={arrowHead(Px, Py, tipG[0], tipG[1], 11)} fill={toneVar(1)} />
          <SvgMath
            x={tipG[0] + 16 * Math.cos(phiG * RAD)}
            y={tipG[1] - 14 * Math.sin(phiG * RAD)}
            math={`\\nabla ${fname}`}
            tone={1}
            fontSize={14}
            halo
          />
        </g>
      )}
      <line x1={Px} y1={Py} x2={tipU[0]} y2={tipU[1]} stroke={toneVar(2)} strokeWidth={2.6} />
      <path d={arrowHead(Px, Py, tipU[0], tipU[1], 11)} fill={toneVar(2)} />
      <SvgMath x={tipU[0] + 14 * uc} y={tipU[1] - 13 * us} math="\vec{u}" tone={2} fontSize={14} halo />
      <circle cx={Px} cy={Py} r={5} fill={INK} stroke="var(--mv-paper)" strokeWidth={1.5} />
      <SvgMath x={Px + pointDx} y={Py + pointDy} math={pointLabel} fontSize={14} halo />
    </svg>
  );

  // ---------------------------------------------------------------------
  // gráfico da direita
  const GW = 400;
  const gL = 54;
  const gR = 16;
  const gT = 18;
  const gB = 44;
  const GH = 280;
  const plotW = GW - gL - gR;
  const plotH = GH - gT - gB;

  // faixa de altura do perfil, a mesma para todas as direções
  const zr = useMemo(() => {
    if (cosseno) return null;
    if (zRange) return zRange;
    let lo = Infinity;
    let hi = -Infinity;
    for (let k = 0; k < 72; k += 1) {
      const c = Math.cos(k * 5 * RAD);
      const s = Math.sin(k * 5 * RAD);
      for (let j = 0; j <= 40; j += 1) {
        const t = -sRange + (2 * sRange * j) / 40;
        const v = F(a + t * c, b + t * s);
        if (Number.isFinite(v)) {
          lo = Math.min(lo, v);
          hi = Math.max(hi, v);
        }
      }
    }
    const pad = 0.08 * (hi - lo || 1);
    return [lo - pad, hi + pad];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cosseno, zRange, f, a, b, sRange]);

  const curveD = useMemo(() => {
    if (!cosseno) return null;
    const out = [];
    for (let k = 0; k <= 180; k += 1) out.push({deg: 2 * k, v: measured(2 * k)});
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cosseno, f, a, b]);
  const Mrange = useMemo(() => {
    if (!cosseno) return 1;
    let m = 0;
    curveD.forEach((p) => {
      if (Number.isFinite(p.v)) m = Math.max(m, Math.abs(p.v));
    });
    if (formula) m = Math.max(m, normG);
    return (m || 1) * 1.22;
  }, [cosseno, curveD, formula, normG]);

  const Dm = measured(shownPhi);
  const Df = byFormula(shownPhi);

  let grafico;
  if (cosseno) {
    const GX = (deg) => gL + (deg / 360) * plotW;
    const GY = (v) => gT + plotH / 2 - (v / Mrange) * (plotH / 2);
    let d = '';
    let pen = false;
    curveD.forEach((p) => {
      const ok = mod360(p.deg - phi0) <= traced + 1e-9 || (traced >= 360 - 1e-9);
      if (!ok || !Number.isFinite(p.v)) {
        pen = false;
        return;
      }
      d += `${pen ? 'L' : 'M'} ${GX(p.deg).toFixed(1)} ${GY(p.v).toFixed(1)} `;
      pen = true;
    });
    let dForm = '';
    if (formula) {
      for (let k = 0; k <= 180; k += 1) dForm += `${k ? 'L' : 'M'} ${GX(2 * k).toFixed(1)} ${GY(byFormula(2 * k)).toFixed(1)} `;
    }
    const zeros = hasG ? [mod360(phiG + 90), mod360(phiG - 90)] : [];
    grafico = (
      <svg viewBox={`0 0 ${GW} ${GH}`} className={styles.svg} style={{maxWidth: 480}} role="img" aria-label="Gráfico da derivada direcional em função do ângulo da seta u.">
        <defs>
          <clipPath id={clipGraph}>
            <rect x={gL} y={gT} width={plotW} height={plotH} />
          </clipPath>
        </defs>
        {/* eixos */}
        <line x1={gL} y1={GY(0)} x2={gL + plotW} y2={GY(0)} stroke={INK} strokeWidth={1.3} />
        <line x1={gL} y1={gT} x2={gL} y2={gT + plotH} stroke={INK} strokeWidth={1.3} />
        {[0, 90, 180, 270, 360].map((v) => (
          <g key={`gx${v}`}>
            <line x1={GX(v)} y1={GY(0) - 3} x2={GX(v)} y2={GY(0) + 3} stroke={INK} strokeWidth={1.2} />
            <SvgMath x={GX(v)} y={gT + plotH + 14} math={`${v}^\\circ`} fontSize={12} />
          </g>
        ))}
        <line x1={gL} y1={gT + plotH} x2={gL + plotW} y2={gT + plotH} stroke={GUIDE} strokeWidth={1} />
        <SvgMath x={gL + plotW} y={gT + plotH + 31} math="\varphi\ (\text{ângulo de } \vec{u})" fontSize={13} anchor="end" />
        <SvgMath x={gL - 6} y={GY(0)} math="0" fontSize={12} anchor="end" />
        <SvgMath x={gL + 6} y={gT + 4} math={`D_{\\vec{u}} ${fname}(${pointLabel})`} fontSize={13} anchor="start" halo />
        {hasG && normLine && (
          <g>
            <line x1={gL} y1={GY(normG)} x2={gL + plotW} y2={GY(normG)} stroke={toneVar(1)} strokeWidth={1} strokeDasharray="4 4" />
            <line x1={gL} y1={GY(-normG)} x2={gL + plotW} y2={GY(-normG)} stroke={toneVar(1)} strokeWidth={1} strokeDasharray="4 4" />
            <SvgMath x={gL - 6} y={GY(normG)} math={numTex(normG, 0)} fontSize={12} anchor="end" tone={1} />
            <SvgMath x={gL - 6} y={GY(-normG)} math={numTex(-normG, 0)} fontSize={12} anchor="end" tone={1} />
          </g>
        )}
        {!(hasG && normLine) && (
          <g>
            <SvgMath x={gL - 6} y={GY(Mrange / 1.22)} math={numTex(Mrange / 1.22, digits)} fontSize={12} anchor="end" />
            <SvgMath x={gL - 6} y={GY(-Mrange / 1.22)} math={numTex(-Mrange / 1.22, digits)} fontSize={12} anchor="end" />
            <line x1={gL - 3} y1={GY(Mrange / 1.22)} x2={gL} y2={GY(Mrange / 1.22)} stroke={INK} strokeWidth={1.2} />
            <line x1={gL - 3} y1={GY(-Mrange / 1.22)} x2={gL} y2={GY(-Mrange / 1.22)} stroke={INK} strokeWidth={1.2} />
          </g>
        )}
        {hasG && withGrad && (
          <g>
            <line x1={GX(phiG)} y1={gT} x2={GX(phiG)} y2={gT + plotH} stroke={toneVar(1)} strokeWidth={1} strokeDasharray="2 3" />
            <SvgMath x={GX(phiG) + (phiG > 300 ? -6 : 6)} y={GY(normG) - 12} math={`\\text{rumo de } \\nabla ${fname}`} fontSize={12} tone={1} anchor={phiG > 300 ? 'end' : 'start'} halo />
            {zeros.map((z) => (
              <circle key={`z${z}`} cx={GX(z)} cy={GY(0)} r={4} fill={toneVar(3)} />
            ))}
          </g>
        )}
        <g clipPath={`url(#${clipGraph})`}>
          {formula && <path d={dForm} fill="none" stroke={toneVar(3)} strokeWidth={2} strokeDasharray="6 4" />}
          <path d={d} fill="none" stroke={toneVar(1)} strokeWidth={2.4} />
        </g>
        <line x1={GX(shownPhi)} y1={GY(0)} x2={GX(shownPhi)} y2={GY(Dm)} stroke={toneVar(2)} strokeWidth={1.4} strokeDasharray="3 3" />
        <circle cx={GX(shownPhi)} cy={GY(Dm)} r={6} fill={toneVar(2)} stroke="var(--mv-paper)" strokeWidth={2} />
      </svg>
    );
  } else {
    const S = sRange;
    const [z0, z1] = zr;
    const GX = (s) => gL + ((s + S) / (2 * S)) * plotW;
    const GY = (v) => gT + plotH - ((v - z0) / (z1 - z0)) * plotH;
    let d = '';
    for (let j = 0; j <= 160; j += 1) {
      const t = -S + (2 * S * j) / 160;
      const v = F(a + t * uc, b + t * us);
      if (Number.isFinite(v)) d += `${d ? 'L' : 'M'} ${GX(t).toFixed(1)} ${GY(v).toFixed(1)} `;
    }
    const tl = 0.55 * S;
    const zStep = niceStep((z1 - z0) / 4);
    const zt = [];
    for (let v = Math.ceil(z0 / zStep) * zStep; v <= z1 + 1e-9; v += zStep) zt.push(Number(v.toFixed(8)));
    const sTicks = [-S, -S / 2, 0, S / 2, S];
    grafico = (
      <svg viewBox={`0 0 ${GW} ${GH}`} className={styles.svg} style={{maxWidth: 480}} role="img" aria-label="Perfil da caminhada reta que sai do ponto na direção u, com a reta tangente no ponto.">
        <defs>
          <clipPath id={clipGraph}>
            <rect x={gL} y={gT} width={plotW} height={plotH} />
          </clipPath>
        </defs>
        <line x1={gL} y1={gT + plotH} x2={gL + plotW} y2={gT + plotH} stroke={INK} strokeWidth={1.3} />
        <line x1={gL} y1={gT} x2={gL} y2={gT + plotH} stroke={INK} strokeWidth={1.3} />
        {zt.map((v) => (
          <g key={`zt${v}`}>
            <line x1={gL - 3} y1={GY(v)} x2={gL} y2={GY(v)} stroke={INK} strokeWidth={1.2} />
            <SvgMath x={gL - 6} y={GY(v)} math={numTex(v, 2)} fontSize={12} anchor="end" />
          </g>
        ))}
        {sTicks.map((v) => (
          <g key={`st${v}`}>
            <line x1={GX(v)} y1={gT + plotH} x2={GX(v)} y2={gT + plotH + 3} stroke={INK} strokeWidth={1.2} />
            <SvgMath x={GX(v)} y={gT + plotH + 14} math={numTex(v, 2)} fontSize={12} />
          </g>
        ))}
        <SvgMath x={gL + plotW} y={gT + plotH + 31} math={sLabel} fontSize={13} anchor="end" />
        <SvgMath x={gL + 6} y={gT + 4} math={`${fname}(${pointLabel} + s\\,\\vec{u})`} fontSize={13} anchor="start" halo />
        <line x1={GX(0)} y1={gT} x2={GX(0)} y2={gT + plotH} stroke={GUIDE} strokeWidth={1} strokeDasharray="3 4" />
        <g clipPath={`url(#${clipGraph})`}>
          <path d={d} fill="none" stroke={toneVar(2)} strokeWidth={2.4} />
          <line x1={GX(-tl)} y1={GY(f0 - Dm * tl)} x2={GX(tl)} y2={GY(f0 + Dm * tl)} stroke={toneVar(3)} strokeWidth={2} />
        </g>
        <circle cx={GX(0)} cy={GY(f0)} r={5.5} fill={INK} stroke="var(--mv-paper)" strokeWidth={1.5} />
        <SvgMath x={GX(0) + 10} y={GY(f0) + 16} math={pointLabel} fontSize={13} anchor="start" halo />
      </svg>
    );
  }

  // ---------------------------------------------------------------------
  // painel
  const uTex = pairTex([uc, us], uDigits);
  const linhas = [];
  linhas.push(
    `\\varphi = ${degTex(shownPhi)}: \\quad \\vec{u} = (\\cos ${degTex(shownPhi)},\\ \\sen ${degTex(shownPhi)}) ${
      Math.abs(uc * 1000 - Math.round(uc * 1000)) < 1e-6 && Math.abs(us * 1000 - Math.round(us * 1000)) < 1e-6 ? '=' : '\\approx'
    } ${uTex}`,
  );
  linhas.push(`\\text{inclinação medida na fatia: } D_{\\vec{u}} ${fname}(${pointLabel}) ${eq(Dm, digits)} ${numTex(Dm, digits)}${rateUnit}`);
  if (showSum || formula) {
    linhas.push(
      `${fname}_x\\,u_1 + ${fname}_y\\,u_2 ${eq(Df, digits)} ${par(G[0], digits)} \\times ${par(uc, uDigits)} + ${par(G[1], digits)} \\times ${par(us, uDigits)} ${eq(Df, digits)} ${numTex(Df, digits)}`,
    );
  }
  if (cosseno && hasG) {
    linhas.push(
      `\\theta = ${degTex(theta)}: \\quad \\lVert \\nabla ${fname} \\rVert \\cos\\theta ${eq(normG * Math.cos(theta * RAD), digits)} ${numTex(normG, digits)} \\times ${par(Math.cos(theta * RAD), 3)} ${eq(normG * Math.cos(theta * RAD), digits)} ${numTex(normG * Math.cos(theta * RAD), digits)}`,
    );
  }

  return (
    <div className={shared.wrapper} data-explorer={explorer} ref={anim.ref}>
      <figure style={{margin: 0}} aria-label={ariaLabel}>
        <div className={styles.duas}>
          <div>{mapa}</div>
          <div>{grafico}</div>
        </div>
        {caption && (
          <figcaption className={shared.caption} style={{textAlign: 'center'}}>
            {caption}
          </figcaption>
        )}
      </figure>
      <div className={shared.readout} aria-live="polite">
        {linhas.map((m, k) => (
          <p key={`r${k}`} className={shared.formula}>
            <Formula math={m} />
          </p>
        ))}
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Girar a seta u (ou arrastar no mapa): <strong>φ = {Math.round(shownPhi)}°</strong>, a partir do leste
          </span>
          <input
            type="range"
            min={0}
            max={360 - step}
            step={step}
            value={animating ? mod360(Math.round(shownPhi / step) * step) : phi}
            onChange={(e) => {
              anim.stop();
              setUser(true);
              setPhi(Number(e.target.value));
            }}
            aria-label="Ângulo da seta u, em graus, a partir do leste"
          />
        </label>
        {withSweep && (
          <div className={shared.buttons}>
            <button
              type="button"
              onClick={() => {
                setUser(false);
                setPhi(phi0);
                anim.play();
              }}
            >
              Ver de novo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
