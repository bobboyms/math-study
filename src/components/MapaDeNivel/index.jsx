import React, {useId, useMemo, useRef, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';
import {
  safe,
  sampleGrid,
  gridRange,
  isoSegments,
  joinSegments,
  lineLength,
  clipByPredicate,
  clipByValue,
  bisect,
  numericGrad,
  niceLevels,
  numText,
  numTex,
  pairTex,
  eqTex,
} from './contorno';
import styles from './styles.module.css';

// Mapa de curvas de nível de f(x, y) no plano (Cálculo 2).
//
// As curvas f = c saem de quadrados que andam (marching squares) numa grade
// de n células no lado maior. Cada curva leva o seu valor escrito em cima, num
// lugar escolhido para não cobrir outra curva nem outro rótulo; quando não há
// lugar, o rótulo daquela curva não é escrito. As faixas coloridas (`bands`)
// pintam cada faixa entre dois níveis com o mesmo tom, mais forte quanto mais
// alto.
//
// Um valor de f que não é número (NaN) marca um ponto fora do domínio: a
// região fica cinza, com a borda tracejada.
//
// Por cima do mapa: pontos, setas (o gradiente num ponto), campo de setas,
// trajetória (animada passo a passo), descida do gradiente com deslizante de
// η, curva de restrição g(x, y) = c e região sombreada por desigualdade. Com
// `drag`, um ponto arrastável e um painel com as coordenadas, o valor de f e
// o gradiente.
//
// As duas escalas são iguais (1 unidade em x tem o mesmo tamanho na tela que
// 1 unidade em y): só assim o gradiente aparece perpendicular à curva de
// nível.

const toneVar = (t) => (t ? `var(--mv-tone-${t})` : 'var(--mv-guide)');

function niceStep(v) {
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 5, 10].map((m) => m * p).find((s) => s >= v * 0.999);
}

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

const asList = (v) => (v ? (Array.isArray(v) ? v : [v]) : []);

// Nome do eixo em texto simples para os deslizantes: usa o rótulo do eixo
// quando ele é uma letra ou um nome curto (w, b, m, n), e x ou y nos outros casos.
function nomeEixo(axisLabels, i) {
  const r = axisLabels && axisLabels[i];
  return typeof r === 'string' && /^[A-Za-z][A-Za-z0-9_]{0,3}$/.test(r) ? r : (i === 0 ? 'x' : 'y');
}

export default function MapaDeNivel({
  f,
  x: xr = [-3, 3],
  y: yr = [-3, 3],
  levels = 8,
  n = 64,
  width = 420,
  unit,
  yUnit,
  padding = 34,
  bands = false,
  bandTone = 1,
  lineTone = 1,
  curveLabels = true,
  labelDigits = 2,
  axes = true,
  axisLabels = ['x', 'y'],
  step,
  yStep,
  numbers = true,
  grid = false,
  domain = true,
  grad,
  fname = 'f',
  gradScale = 1,
  points = [],
  arrows = [],
  segments = [],
  labels = [],
  field,
  drag,
  path,
  paths = [],
  descent,
  constraint,
  region,
  caption,
  explorer = 'mapa-de-nivel',
  ariaLabel,
}) {
  const [x0, x1] = xr;
  const [y0, y1] = yr;
  const u = unit ?? (width - 2 * padding) / (x1 - x0);
  const viewW = 2 * padding + (x1 - x0) * u;
  // escala vertical: igual à horizontal, a não ser que a lição peça `yUnit`
  const uy = yUnit ?? u;
  const viewH = 2 * padding + (y1 - y0) * uy;
  const X = (x) => padding + (x - x0) * u;
  const Y = (y) => padding + (y1 - y) * uy;
  const P = (p) => [X(p[0]), Y(p[1])];
  const inBox = (p) => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1;
  const gradAt = (x, y) => (grad ? grad(x, y) : numericGrad(f, x, y, 1e-5 * Math.max(x1 - x0, y1 - y0)));
  const clipId = `mapa-clip${useId().replace(/:/g, '-')}`;

  // células quadradas na tela, `n` no lado maior do desenho
  const cellPx = Math.max((x1 - x0) * u, (y1 - y0) * uy) / n;
  const nx = Math.max(2, Math.round(((x1 - x0) * u) / cellPx));
  const ny = Math.max(2, Math.round(((y1 - y0) * uy) / cellPx));
  // Com escalas iguais, o mesmo passo nos dois eixos (como sempre foi). Com
  // `yUnit`, cada eixo escolhe o seu passo pela própria faixa.
  const tickStep = step ?? niceStep((yUnit ? x1 - x0 : Math.max(x1 - x0, y1 - y0)) / 6);
  const tickStepY = yStep ?? (yUnit ? niceStep((y1 - y0) / 6) : tickStep);

  // ---------------------------------------------------------------------
  // O mapa em si: curvas, faixas, domínio. Não muda quando o ponto anda.
  const M = useMemo(() => {
    const G = sampleGrid(f, xr, yr, nx, ny);
    const [lo, hi] = gridRange(G);
    const raw = typeof levels === 'number' ? niceLevels(lo, hi, levels) : levels;
    const lv = raw
      .map((item) => (typeof item === 'number' ? {c: item} : item))
      .filter((item) => Number.isFinite(item.c))
      .sort((p, q) => p.c - q.c);
    const curves = lv.map((item) => ({...item, lines: joinSegments(isoSegments(G, item.c, f))}));

    // faixas e domínio, célula por célula; as células inteiras de uma faixa
    // só são juntadas em retângulos por linha
    const shapes = [];
    const values = lv.map((item) => item.c);
    const bandOf = (v) => {
      let k = 0;
      while (k < values.length && v >= values[k]) k += 1;
      return k;
    };
    const ok = (x, y) => Number.isFinite(safe(f, x, y));
    const notOk = (x, y) => !ok(x, y);
    const border = [];
    let anyNaN = false;
    for (let j = 0; j < ny; j += 1) {
      let run = null;
      const flush = () => {
        if (run) {
          shapes.push({rect: [run.i0, j, run.i1, j + 1], band: run.band});
          run = null;
        }
      };
      for (let i = 0; i < nx; i += 1) {
        const C = [
          [G.xs[i], G.ys[j]],
          [G.xs[i + 1], G.ys[j]],
          [G.xs[i + 1], G.ys[j + 1]],
          [G.xs[i], G.ys[j + 1]],
        ];
        const v = [G.V[i][j], G.V[i + 1][j], G.V[i + 1][j + 1], G.V[i][j + 1]];
        const flags = v.map(Number.isFinite);
        const all = flags.every(Boolean);
        const none = !flags.some(Boolean);
        if (!all) anyNaN = true;
        // célula inteira numa faixa só, ou inteira fora do domínio
        const kind = none ? 'out' : all && bands && new Set(v.map(bandOf)).size === 1 ? bandOf(v[0]) : null;
        if (kind !== null && (bands || kind === 'out')) {
          if (run && run.band === kind && run.i1 === i) run.i1 = i + 1;
          else {
            flush();
            run = {i0: i, i1: i + 1, band: kind};
          }
          continue;
        }
        flush();
        if (!all) {
          shapes.push({poly: clipByPredicate(C, notOk, flags.map((b) => !b)), band: 'out'});
          const hits = [];
          for (let k = 0; k < 4; k += 1) {
            if (flags[k] !== flags[(k + 1) % 4]) {
              hits.push(flags[k] ? bisect(C[k], C[(k + 1) % 4], ok) : bisect(C[(k + 1) % 4], C[k], ok));
            }
          }
          if (hits.length === 2) border.push(hits);
        }
        if (bands && !none) {
          const base = all ? C : clipByPredicate(C, ok, flags);
          if (base.length < 3) continue;
          const poly = base.map((p, k) => ({p, v: all ? v[k] : safe(f, p[0], p[1])}));
          const ks = poly.map((q) => bandOf(q.v));
          for (let k = Math.min(...ks); k <= Math.max(...ks); k += 1) {
            let piece = poly;
            if (k > 0) piece = clipByValue(piece, values[k - 1], true);
            if (k < values.length && piece.length) piece = clipByValue(piece, values[k], false);
            if (piece.length >= 3) shapes.push({poly: piece.map((q) => q.p), band: k});
          }
        }
      }
      flush();
    }
    return {G, lo, hi, curves, shapes, nBands: values.length, border, anyNaN};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f, x0, x1, y0, y1, nx, ny, bands, typeof levels === 'number' ? levels : JSON.stringify(levels.map((l) => (typeof l === 'number' ? l : l.c)))]);

  const constraints = asList(constraint);
  const C = useMemo(
    () =>
      constraints.map((item) => {
        const G = sampleGrid(item.g, xr, yr, nx, ny);
        return joinSegments(isoSegments(G, item.c ?? 0, item.g));
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [constraints.map((item) => item.g).join('|'), constraints.map((item) => item.c).join('|'), x0, x1, y0, y1, nx, ny],
  );

  const R = useMemo(() => {
    if (!region) return null;
    const shapes = [];
    const edge = [];
    const ok = (x, y) => Boolean(region.inside(x, y));
    const xs = [];
    const ys = [];
    for (let i = 0; i <= nx; i += 1) xs.push(x0 + ((x1 - x0) * i) / nx);
    for (let j = 0; j <= ny; j += 1) ys.push(y0 + ((y1 - y0) * j) / ny);
    const F = xs.map((x) => ys.map((y) => ok(x, y)));
    for (let j = 0; j < ny; j += 1) {
      let run = null;
      for (let i = 0; i < nx; i += 1) {
        const Cc = [
          [xs[i], ys[j]],
          [xs[i + 1], ys[j]],
          [xs[i + 1], ys[j + 1]],
          [xs[i], ys[j + 1]],
        ];
        const flags = [F[i][j], F[i + 1][j], F[i + 1][j + 1], F[i][j + 1]];
        if (flags.every(Boolean)) {
          if (run && run.i1 === i) run.i1 = i + 1;
          else {
            if (run) shapes.push({rect: [run.i0, j, run.i1, j + 1]});
            run = {i0: i, i1: i + 1};
          }
          continue;
        }
        if (run) shapes.push({rect: [run.i0, j, run.i1, j + 1]});
        run = null;
        if (!flags.some(Boolean)) continue;
        shapes.push({poly: clipByPredicate(Cc, ok, flags)});
        const hits = [];
        for (let k = 0; k < 4; k += 1) {
          if (flags[k] !== flags[(k + 1) % 4]) {
            hits.push(flags[k] ? bisect(Cc[k], Cc[(k + 1) % 4], ok) : bisect(Cc[(k + 1) % 4], Cc[k], ok));
          }
        }
        if (hits.length === 2) edge.push(hits);
      }
      if (run) shapes.push({rect: [run.i0, j, run.i1, j + 1]});
    }
    return {shapes, edge, xs, ys};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [region && region.inside, x0, x1, y0, y1, nx, ny]);

  // ---------------------------------------------------------------------
  // Estado: ponto arrastado, η da descida.
  const snap = drag?.snap ?? 0.1;
  const snapTo = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(v / snap) * snap));
  const [pt, setPt] = useState(drag ? drag.at : [0, 0]);
  const [eta, setEta] = useState(descent ? descent.eta : 0.1);
  const svgRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const allPaths = [...asList(path), ...paths];
  const descentPath = useMemo(() => {
    if (!descent) return null;
    const pts = [descent.from];
    const steps = descent.steps ?? 20;
    const big = 4 * Math.max(x1 - x0, y1 - y0);
    for (let k = 0; k < steps; k += 1) {
      const [px, py] = pts[pts.length - 1];
      const g = gradAt(px, py);
      const q = [px - eta * g[0], py - eta * g[1]];
      if (!q.every(Number.isFinite) || Math.abs(q[0] - (x0 + x1) / 2) > big || Math.abs(q[1] - (y0 + y1) / 2) > big) break;
      pts.push(q);
    }
    return pts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [descent && descent.from[0], descent && descent.from[1], descent && descent.steps, eta, f, grad]);
  if (descent) allPaths.push({points: descentPath, tone: descent.tone ?? 2, animate: descent.animate ?? true, dots: true, label: descent.label, duration: descent.duration});

  const animated = allPaths.some((p) => p.animate);
  const longest = Math.max(1, ...allPaths.map((p) => (p.points ? p.points.length - 1 : 1)));
  const DUR = allPaths.reduce((m, p) => Math.max(m, p.duration ?? 0), 0) || Math.min(6, Math.max(2, 0.35 * longest));
  const {ref, t, total, playing, play} = useAnimation({duration: DUR, autoplay: animated});

  // ---------------------------------------------------------------------
  // Desenho.
  const pathD = (line) => line.map((p, k) => `${k ? 'L' : 'M'} ${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' ');
  const bandFill = (k) =>
    k === 'out'
      ? 'color-mix(in oklab, var(--mv-guide) 34%, var(--mv-paper))'
      : `color-mix(in oklab, var(--mv-tone-${bandTone}) ${Math.round(6 + (44 * k) / Math.max(1, M.nBands))}%, var(--mv-paper))`;

  // eixos e números
  const axisX = Math.min(Math.max(Y(0), padding), viewH - padding);
  const axisY = Math.min(Math.max(X(0), padding), viewW - padding);
  const ticksX = [];
  const ticksY = [];
  for (let v = Math.ceil(x0 / tickStep - 1e-9) * tickStep; v <= x1 + 1e-9; v += tickStep) {
    const r = Number(v.toFixed(8));
    if (Math.abs(r) > 1e-9) ticksX.push(r);
  }
  for (let v = Math.ceil(y0 / tickStepY - 1e-9) * tickStepY; v <= y1 + 1e-9; v += tickStepY) {
    const r = Number(v.toFixed(8));
    if (Math.abs(r) > 1e-9) ticksY.push(r);
  }

  // Obstáculos para os rótulos das curvas: números dos eixos, pontos, setas.
  const obstacles = [];
  if (axes && numbers) {
    ticksX.forEach((v) => obstacles.push([X(v), axisX + 14, 12]));
    ticksY.forEach((v) => obstacles.push([axisY - 14, Y(v), 12]));
  }
  points.forEach((p) => obstacles.push([...P(p.at), 16]));
  if (drag) obstacles.push([...P(drag.at), 18]);
  arrows.forEach((a) => {
    if (a.from) obstacles.push([...P(a.from), 12]);
  });
  allPaths.forEach((p) => (p.points || []).forEach((q) => obstacles.push([...P(q), 5])));

  // Rótulo de cada curva: entre os pontos candidatos sobre ela, o que fica
  // mais longe das outras curvas e dos rótulos já postos.
  const curveLabelList = useMemo(() => {
    if (!curveLabels) return [];
    const placed = [];
    const out = [];
    const verts = M.curves.map((cv) => cv.lines.flatMap((line) => line.map(P)));
    const extra = C.map((lines) => lines.flatMap((line) => line.map(P)));
    M.curves.forEach((cv, idx) => {
      if (cv.label === false) return;
      const text = cv.label ?? numText(cv.c, labelDigits);
      const w = text.length * 7.2 + 4;
      const hgt = 14;
      const lines = [...cv.lines].sort((p, q) => lineLength(q) - lineLength(p)).slice(0, 3);
      let best = null;
      lines.forEach((line) => {
        const stride = Math.max(1, Math.floor(line.length / 40));
        for (let k = 0; k < line.length; k += stride) {
          const [cx, cy] = P(line[k]);
          if (cx - w / 2 < padding + 2 || cx + w / 2 > viewW - padding - 2 || cy - hgt / 2 < padding + 2 || cy + hgt / 2 > viewH - padding - 2) continue;
          // nunca em cima de um eixo (o número se confundiria com os do eixo)
          if (axes && (Math.abs(cy - axisX) < hgt / 2 + 12 || Math.abs(cx - axisY) < w / 2 + 10)) continue;
          const hx = w / 2 + 3;
          const hy = hgt / 2 + 3;
          let blocked = false;
          let clear = 40;
          const test = (list) => {
            for (const [vx, vy] of list) {
              const ddx = Math.abs(vx - cx);
              const ddy = Math.abs(vy - cy);
              if (ddx < hx && ddy < hy) {
                blocked = true;
                return;
              }
              const dd = Math.hypot(Math.max(0, ddx - w / 2), Math.max(0, ddy - hgt / 2));
              if (dd < clear) clear = dd;
            }
          };
          verts.forEach((list, j) => {
            if (j !== idx && !blocked) test(list);
          });
          extra.forEach((list) => {
            if (!blocked) test(list);
          });
          if (blocked) continue;
          for (const [ox, oy, r] of obstacles) {
            if (Math.abs(ox - cx) < w / 2 + r && Math.abs(oy - cy) < hgt / 2 + r) blocked = true;
          }
          for (const q of placed) {
            if (Math.abs(q[0] - cx) < (w + q[2]) / 2 + 6 && Math.abs(q[1] - cy) < hgt + 4) blocked = true;
          }
          if (blocked) continue;
          const spread = placed.length ? Math.min(...placed.map((q) => Math.hypot(q[0] - cx, q[1] - cy))) : 80;
          const score = clear + 0.4 * Math.min(spread, 90);
          if (!best || score > best.score) best = {score, cx, cy, w};
        }
      });
      if (best) {
        placed.push([best.cx, best.cy, best.w]);
        out.push({x: best.cx, y: best.cy, w: best.w, text, tone: cv.tone ?? lineTone});
      }
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [M, C, curveLabels, labelDigits, u, uy, padding]);

  // ponto arrastado
  const toMath = (e) => {
    const svg = svgRef.current;
    if (!svg || !svg.getScreenCTM) return null;
    const p = svg.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse());
    return [x0 + (q.x - padding) / u, y1 - (q.y - padding) / uy];
  };
  const setDrag = (q) => setPt([snapTo(q[0], x0, x1), snapTo(q[1], y0, y1)]);
  const onKey = (e) => {
    const d = {ArrowLeft: [-snap, 0], ArrowRight: [snap, 0], ArrowUp: [0, snap], ArrowDown: [0, -snap]}[e.key];
    if (!d) return;
    e.preventDefault();
    setDrag([pt[0] + d[0], pt[1] + d[1]]);
  };

  const showGrad = drag && (drag.gradient ?? Boolean(grad));
  const fP = drag ? safe(f, pt[0], pt[1]) : NaN;
  const gP = drag && showGrad && Number.isFinite(fP) ? gradAt(pt[0], pt[1]) : null;
  const dragLevel = drag && drag.level && Number.isFinite(fP) ? joinSegments(isoSegments(M.G, fP, f)) : [];

  const arrow = (from, to, tone, key, widthPx = 2.4, dashed = false) => {
    const [ax, ay] = P(from);
    const [bx, by] = P(to);
    const len = Math.hypot(bx - ax, by - ay);
    if (len < 2) return null;
    const head = Math.min(10, len * 0.5);
    const ux = (bx - ax) / len;
    const uy = (by - ay) / len;
    return (
      <g key={key}>
        <line x1={ax} y1={ay} x2={bx - ux * head * 0.8} y2={by - uy * head * 0.8} stroke={toneVar(tone)} strokeWidth={widthPx} strokeDasharray={dashed ? '5 4' : undefined} />
        <path d={arrowHead(ax, ay, bx, by, head)} fill={toneVar(tone)} />
      </g>
    );
  };

  // campo de setas
  const fieldArrows = [];
  if (field) {
    const st = field.step ?? tickStep / 2;
    const vecs = [];
    for (let x = x0 + st / 2; x < x1; x += st) {
      for (let y = y0 + st / 2; y < y1; y += st) {
        const v = field.F ? field.F(x, y) : gradAt(x, y);
        if (v && Number.isFinite(v[0]) && Number.isFinite(v[1])) vecs.push([x, y, v]);
      }
    }
    const maxLen = Math.max(1e-12, ...vecs.map(([, , v]) => Math.hypot(v[0], v[1])));
    const scale = field.scale ?? (0.42 * st) / maxLen;
    vecs.forEach(([x, y, v], k) => {
      const len = Math.hypot(v[0], v[1]);
      if (len < 1e-12) return;
      const s = field.normalize ? (0.42 * st) / len : scale;
      const a = [x - (v[0] * s) / 2, y - (v[1] * s) / 2];
      const b = [x + (v[0] * s) / 2, y + (v[1] * s) / 2];
      const [ax, ay] = P(a);
      const [bx, by] = P(b);
      const L = Math.hypot(bx - ax, by - ay);
      if (L < 3) return;
      const hd = Math.min(6, L * 0.45);
      fieldArrows.push(
        <g key={`fa${k}`} opacity={field.opacity ?? 0.85}>
          <line x1={ax} y1={ay} x2={bx - ((bx - ax) / L) * hd * 0.7} y2={by - ((by - ay) / L) * hd * 0.7} stroke={toneVar(field.tone ?? 0)} strokeWidth={1.3} />
          <path d={arrowHead(ax, ay, bx, by, hd)} fill={toneVar(field.tone ?? 0)} />
        </g>,
      );
    });
  }

  // trajetórias (com animação passo a passo)
  const animOn = animated && (playing || t < total);
  const pathEls = allPaths.map((p, idx) => {
    const pts = p.points || [];
    if (pts.length === 0) return null;
    const tone = p.tone ?? 3;
    // passos já dados (com ponto) e, no meio da animação, o trecho do passo
    // seguinte que já foi percorrido (sem ponto)
    let done = pts;
    let shown = pts;
    if (p.animate && animOn) {
      const s = (t / total) * (pts.length - 1);
      const kk = Math.min(pts.length - 1, Math.floor(s));
      done = pts.slice(0, kk + 1);
      shown = done;
      if (kk < pts.length - 1) {
        const a = pts[kk];
        const b = pts[kk + 1];
        const fr = s - kk;
        shown = [...done, [a[0] + (b[0] - a[0]) * fr, a[1] + (b[1] - a[1]) * fr]];
      }
    }
    return (
      <g key={`path${idx}`}>
        <path d={pathD(shown)} fill="none" stroke={toneVar(tone)} strokeWidth={p.width ?? 2.4} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={p.dashed ? '6 5' : undefined} />
        {p.dots !== false &&
          done.map((q, k) => (
            <circle key={k} cx={X(q[0])} cy={Y(q[1])} r={k === 0 ? 4.5 : 3.2} fill={toneVar(tone)} stroke="var(--mv-paper)" strokeWidth={1} />
          ))}
      </g>
    );
  });
  // rótulo de cada trajetória, fora do recorte do gráfico
  const pathLabels = allPaths.map((p, idx) => {
    const pts = p.points || [];
    const at = pts[Math.min(pts.length - 1, p.labelAt ?? 0)];
    if (!p.label || !at || !inBox(at)) return null;
    return <SvgMath key={`pl${idx}`} x={X(at[0]) + (p.dx ?? 0)} y={Y(at[1]) + (p.dy ?? -16)} math={p.label} tone={p.tone ?? 3} fontSize={14} halo />;
  });

  const constraintEls = constraints.map((item, idx) => {
    const lines = C[idx] || [];
    const tone = item.tone ?? 3;
    let labelEl = null;
    if (item.label) {
      let at = item.labelAt;
      if (!at && lines.length) {
        const line = [...lines].sort((p, q) => lineLength(q) - lineLength(p))[0];
        at = line[Math.floor((line.length - 1) * 0.2)];
      }
      if (at) {
        labelEl = <SvgMath x={X(at[0]) + (item.dx ?? 0)} y={Y(at[1]) + (item.dy ?? -16)} math={item.label} tone={tone} fontSize={14} halo />;
      }
    }
    return {
      line: (
        <g key={`cs${idx}`}>
          {lines.map((line, k) => (
            <path key={k} d={pathD(line)} fill="none" stroke={toneVar(tone)} strokeWidth={item.width ?? 3} strokeDasharray={item.dashed ? '7 5' : undefined} strokeLinecap="round" />
          ))}
        </g>
      ),
      label: labelEl && <g key={`csl${idx}`}>{labelEl}</g>,
    };
  });

  const rectOf = ([i0, j0, i1, j1], xs, ys) => {
    const xa = X(xs[i0]);
    const xb = X(xs[i1]);
    const ya = Y(ys[j1]);
    const yb = Y(ys[j0]);
    return {x: xa, y: ya, width: xb - xa, height: yb - ya};
  };
  const polyStr = (poly) => poly.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(' ');

  const interactive = Boolean(drag) || Boolean(descent && descent.slider) || animated;

  const svg = (
    <svg
      ref={svgRef}
      className={styles.svg}
      viewBox={`0 0 ${viewW.toFixed(1)} ${viewH.toFixed(1)}`}
      style={{maxWidth: `${Math.round(viewW)}px`}}
      role="img"
      aria-label={ariaLabel ?? caption ?? `Mapa de curvas de nível de ${fname}(x, y)`}
      onPointerMove={(e) => {
        if (!dragging) return;
        const q = toMath(e);
        if (q) setDrag(q);
      }}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={padding} y={padding} width={viewW - 2 * padding} height={viewH - 2 * padding} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        {/* faixas e domínio */}
        {M.shapes.map((s, k) => {
          if (s.band !== 'out' && !bands) return null;
          const fill = bandFill(s.band);
          const op = s.band === 'out' && !domain ? 0 : 1;
          if (op === 0) return null;
          if (s.rect) {
            const r = rectOf(s.rect, M.G.xs, M.G.ys);
            return <rect key={`b${k}`} {...r} fill={fill} fillOpacity={op} stroke={fill} strokeOpacity={op} strokeWidth={0.6} />;
          }
          return <polygon key={`b${k}`} points={polyStr(s.poly)} fill={fill} fillOpacity={op} stroke={fill} strokeOpacity={op} strokeWidth={0.6} />;
        })}

        {/* região sombreada */}
        {R &&
          R.shapes.map((s, k) => {
            const fill = toneVar(region.tone ?? 2);
            const op = region.opacity ?? 0.22;
            if (s.rect) {
              const r = rectOf(s.rect, R.xs, R.ys);
              return <rect key={`r${k}`} {...r} fill={fill} fillOpacity={op} />;
            }
            return <polygon key={`r${k}`} points={polyStr(s.poly)} fill={fill} fillOpacity={op} />;
          })}

        {grid &&
          ticksX.concat([0]).map((v) => <line key={`gx${v}`} x1={X(v)} y1={padding} x2={X(v)} y2={viewH - padding} stroke="var(--ifm-color-emphasis-300)" strokeWidth={1} />)}
        {grid &&
          ticksY.concat([0]).map((v) => <line key={`gy${v}`} x1={padding} y1={Y(v)} x2={viewW - padding} y2={Y(v)} stroke="var(--ifm-color-emphasis-300)" strokeWidth={1} />)}
      </g>

      {axes && (
        <g>
          <line className={styles.axis} x1={padding - 8} y1={axisX} x2={viewW - padding + 10} y2={axisX} />
          <line className={styles.axis} x1={axisY} y1={viewH - padding + 8} x2={axisY} y2={padding - 10} />
          <path className={styles.axisHead} d={arrowHead(padding, axisX, viewW - padding + 12, axisX, 8)} />
          <path className={styles.axisHead} d={arrowHead(axisY, viewH - padding, axisY, padding - 12, 8)} />
        </g>
      )}

      <g clipPath={`url(#${clipId})`}>
        {/* borda do domínio */}
        {domain &&
          M.border.map(([a, b], k) => (
            <line key={`db${k}`} x1={X(a[0])} y1={Y(a[1])} x2={X(b[0])} y2={Y(b[1])} stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.4} strokeDasharray="4 3" />
          ))}
        {R &&
          region.outline !== false &&
          R.edge.map(([a, b], k) => (
            <line key={`re${k}`} x1={X(a[0])} y1={Y(a[1])} x2={X(b[0])} y2={Y(b[1])} stroke={toneVar(region.tone ?? 2)} strokeWidth={2} strokeLinecap="round" />
          ))}

        {/* curvas de nível */}
        {M.curves.map((cv, k) => (
          <g key={`cv${k}`}>
            {cv.lines.map((line, q) => (
              <path
                key={q}
                d={pathD(line)}
                fill="none"
                stroke={toneVar(cv.tone ?? lineTone)}
                strokeWidth={cv.width ?? (cv.tone ? 2.6 : 1.6)}
                strokeDasharray={cv.dashed ? '6 4' : undefined}
                strokeLinejoin="round"
              />
            ))}
          </g>
        ))}

        {dragLevel.map((line, q) => (
          <path key={`dl${q}`} d={pathD(line)} fill="none" stroke={toneVar(drag.levelTone ?? 3)} strokeWidth={2.4} strokeDasharray="6 4" />
        ))}

        {constraintEls.map((c) => c.line)}
        {fieldArrows}
        {pathEls}
      </g>

      {axes && numbers && (
        <g>
          {ticksX.map((v) => (
            <g key={`tx${v}`}>
              <line className={styles.axis} x1={X(v)} y1={axisX - 4} x2={X(v)} y2={axisX + 4} />
              <text className={styles.number} x={X(v)} y={axisX + 17} textAnchor="middle">
                {numText(v)}
              </text>
            </g>
          ))}
          {ticksY.map((v) => (
            <g key={`ty${v}`}>
              <line className={styles.axis} x1={axisY - 4} y1={Y(v)} x2={axisY + 4} y2={Y(v)} />
              <text className={styles.number} x={axisY - 8} y={Y(v) + 4.5} textAnchor="end">
                {numText(v)}
              </text>
            </g>
          ))}
        </g>
      )}
      {axes && axisLabels && (
        <g>
          <SvgMath x={viewW - padding + 12} y={axisX - 15} math={axisLabels[0]} fontSize={15} halo />
          <SvgMath x={axisY + 16} y={padding - 10} math={axisLabels[1]} fontSize={15} halo />
        </g>
      )}

      {/* valor de cada curva */}
      {/* o fundo da cor do papel interrompe a curva embaixo do número */}
      {curveLabelList.map((lb, k) => (
        <g key={`cl${k}`}>
          <rect x={lb.x - lb.w / 2} y={lb.y - 8} width={lb.w} height={16} rx={3} fill="var(--mv-paper)" />
          <text className={styles.levelLabel} x={lb.x} y={lb.y + 0.5} textAnchor="middle" dominantBaseline="central" style={{fill: toneVar(lb.tone)}}>
            {lb.text}
          </text>
        </g>
      ))}
      {constraintEls.map((c) => c.label)}
      {pathLabels}
      {R && region.label && region.labelAt && (
        <SvgMath x={X(region.labelAt[0])} y={Y(region.labelAt[1])} math={region.label} tone={region.tone ?? 2} fontSize={14} halo />
      )}

      {segments.map((s, k) => {
        const [ax, ay] = P(s.from);
        const [bx, by] = P(s.to);
        return <line key={`sg${k}`} x1={ax} y1={ay} x2={bx} y2={by} stroke={s.tone ? toneVar(s.tone) : 'var(--ifm-color-emphasis-700)'} strokeWidth={s.width ?? 1.6} strokeDasharray={s.dashed ? '5 4' : undefined} />;
      })}

      {arrows.map((a, k) => {
        const from = a.from;
        let to = a.to;
        if (!to && a.vec) to = [from[0] + a.vec[0], from[1] + a.vec[1]];
        if (!to && a.grad) {
          const g = gradAt(from[0], from[1]);
          const s = a.scale ?? gradScale;
          to = [from[0] + s * g[0], from[1] + s * g[1]];
        }
        if (!to) return null;
        const [bx, by] = P(to);
        const [ax, ay] = P(from);
        const len = Math.hypot(bx - ax, by - ay) || 1;
        return (
          <g key={`ar${k}`}>
            {arrow(from, to, a.tone ?? 2, `a${k}`, a.width ?? 2.4, a.dashed)}
            {a.label && (
              <SvgMath x={bx + (a.dx ?? ((bx - ax) / len) * 14)} y={by + (a.dy ?? ((by - ay) / len) * 14)} math={a.label} tone={a.tone ?? 2} fontSize={14} halo />
            )}
          </g>
        );
      })}

      {points.map((p, k) => {
        const [sx, sy] = P(p.at);
        const tone = p.tone ?? 2;
        let g = null;
        if (p.grad) {
          const v = gradAt(p.at[0], p.at[1]);
          const s = p.scale ?? gradScale;
          g = arrow(p.at, [p.at[0] + s * v[0], p.at[1] + s * v[1]], p.gradTone ?? tone, `pg${k}`);
        }
        return (
          <g key={`pt${k}`}>
            {g}
            <circle cx={sx} cy={sy} r={p.r ?? 5} fill={toneVar(tone)} stroke="var(--mv-paper)" strokeWidth={1.5} />
            {p.label && <SvgMath x={sx + (p.dx ?? 0)} y={sy + (p.dy ?? -17)} math={p.label} tone={tone} fontSize={14} halo />}
          </g>
        );
      })}

      {labels.map((lb, k) => (
        <SvgMath key={`lb${k}`} x={X(lb.at[0]) + (lb.dx ?? 0)} y={Y(lb.at[1]) + (lb.dy ?? 0)} math={lb.math} tone={lb.tone} anchor={lb.anchor ?? 'middle'} fontSize={lb.fontSize ?? 14} halo />
      ))}

      {drag && (
        <g>
          {gP && arrow(pt, [pt[0] + (drag.scale ?? gradScale) * gP[0], pt[1] + (drag.scale ?? gradScale) * gP[1]], drag.gradTone ?? 2, 'dg', 2.6)}
          <g
            className={styles.handle}
            tabIndex={0}
            role="slider"
            aria-label={`Ponto ${drag.label ?? 'P'}: arraste ou use as setas do teclado`}
            aria-valuetext={`(${numText(pt[0])}; ${numText(pt[1])})`}
            onKeyDown={onKey}
            onPointerDown={(e) => {
              e.preventDefault();
              svgRef.current?.setPointerCapture?.(e.pointerId);
              setDragging(true);
            }}
          >
            <circle cx={X(pt[0])} cy={Y(pt[1])} r={7} fill={toneVar(drag.tone ?? 2)} stroke="var(--mv-paper)" strokeWidth={2} />
            <circle cx={X(pt[0])} cy={Y(pt[1])} r={20} fill="transparent" />
          </g>
          <SvgMath x={X(pt[0]) + (drag.dx ?? 0)} y={Y(pt[1]) + (drag.dy ?? -19)} math={drag.label ?? 'P'} tone={drag.tone ?? 2} fontSize={15} halo />
        </g>
      )}
    </svg>
  );

  if (!interactive) {
    return (
      <figure className={styles.figure}>
        {svg}
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
    );
  }

  // painel
  const lines = [];
  if (drag) {
    const name = drag.label ?? 'P';
    lines.push(`${name} = ${pairTex(pt)}`);
    lines.push(Number.isFinite(fP) ? `${fname}(${name}) ${eqTex(fP)} ${numTex(fP)}` : `${fname}(${name}) \\text{ não existe: o ponto está fora do domínio}`);
    if (gP) {
      lines.push(`\\nabla ${fname}(${name}) ${eqTex(gP[0]) === '=' && eqTex(gP[1]) === '=' ? '=' : '\\approx'} ${pairTex(gP)}`);
      if (drag.norm) {
        const nn = Math.hypot(gP[0], gP[1]);
        lines.push(`\\lVert \\nabla ${fname}(${name}) \\rVert ${eqTex(nn)} ${numTex(nn)}`);
      }
    }
    if (drag.readout) asList(drag.readout(pt[0], pt[1])).forEach((s) => lines.push(s));
  }
  if (descent && descentPath) {
    const K = descentPath.length - 1;
    const last = descentPath[K];
    const fl = safe(f, last[0], last[1]);
    lines.push(`\\eta = ${numTex(eta, 3)}`);
    if (K < (descent.steps ?? 20)) lines.push(`\\text{a trajetória saiu do mapa no passo } ${K + 1}`);
    else {
      const exactPt = eqTex(last[0], 3) === '=' && eqTex(last[1], 3) === '=';
      lines.push(`\\text{ponto depois de } ${K} \\text{ passos} ${exactPt ? '=' : '\\approx'} ${pairTex(last, 3)}`);
      lines.push(`\\text{valor de } ${fname} \\text{ nesse ponto} ${eqTex(fl, 3)} ${numTex(fl, 3)}`);
    }
    if (descent.readout) asList(descent.readout(descentPath, eta)).forEach((s) => lines.push(s));
  }

  return (
    <div className={shared.wrapper} data-explorer={explorer} ref={ref}>
      <figure className={styles.inner}>
        {svg}
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      {lines.length > 0 && (
        <div className={shared.readout} aria-live="polite">
          {lines.map((s, k) => (
            <p key={k} className={shared.formula}>
              <Formula math={s} />
            </p>
          ))}
        </div>
      )}
      <div className={shared.controls}>
        {drag && drag.sliders !== false && (
          <>
            <label className={shared.control}>
              <span>
                Coordenada {nomeEixo(axisLabels, 0)} de {drag.labelText ?? drag.label ?? 'P'}: <strong>{numText(pt[0])}</strong>
              </span>
              <input type="range" min={x0} max={x1} step={snap} value={pt[0]} onChange={(e) => setDrag([Number(e.target.value), pt[1]])} aria-label={`Coordenada ${nomeEixo(axisLabels, 0)} do ponto`} />
            </label>
            <label className={shared.control}>
              <span>
                Coordenada {nomeEixo(axisLabels, 1)} de {drag.labelText ?? drag.label ?? 'P'}: <strong>{numText(pt[1])}</strong>
              </span>
              <input type="range" min={y0} max={y1} step={snap} value={pt[1]} onChange={(e) => setDrag([pt[0], Number(e.target.value)])} aria-label={`Coordenada ${nomeEixo(axisLabels, 1)} do ponto`} />
            </label>
          </>
        )}
        {descent && descent.slider && (
          <label className={shared.control}>
            <span>
              Taxa de aprendizado: <strong>η = {numText(eta, 3)}</strong>
            </span>
            <input
              type="range"
              min={descent.slider[0]}
              max={descent.slider[1]}
              step={descent.slider[2] ?? niceStep((descent.slider[1] - descent.slider[0]) / 50)}
              value={eta}
              disabled={playing}
              onChange={(e) => setEta(Number(e.target.value))}
              aria-label="Taxa de aprendizado"
            />
          </label>
        )}
      </div>
      {animated && (
        <div className={shared.buttons}>
          <button type="button" disabled={playing} onClick={() => play()}>
            Ver de novo
          </button>
        </div>
      )}
    </div>
  );
}
