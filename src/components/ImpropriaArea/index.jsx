import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import useAnimation from '../mathviz/useAnimation';
import shared from '../mathviz/explorer.module.css';
import styles from './styles.module.css';

// Lição 9.50 (e 9.51). A área de uma ponta fixa até uma ponta que anda, com o
// valor da integral no painel e numa régua. É a figura das integrais
// impróprias: a ponta que anda vai ao infinito (tipo 1) ou encosta no ponto
// onde a função dispara (tipo 2), e a régua mostra se o valor encosta num
// número ou passa de qualquer marca.
//
// Genérica: a função, o intervalo, a janela e a régua vêm por props. Uma ou
// duas curvas, no mesmo desenho (`layout="overlay"`, uma por cima da outra)
// ou em dois desenhos lado a lado (`layout="side"`), sempre com as mesmas
// pontas. Um parâmetro opcional (`param`) ganha o seu deslizante, e cada
// função recebe o valor dele como último argumento.

const PAD = {l: 34, r: 14, t: 18, b: 40};

const isFn = (v) => typeof v === 'function';

// Número com vírgula decimal, em LaTeX. Milhares com espaço fino.
export function texNum(v, d = 4) {
  if (!Number.isFinite(v)) return v > 0 ? '+\\infty' : v < 0 ? '-\\infty' : '?';
  const r = Number(Number(v).toFixed(d));
  const clean = Object.is(r, -0) ? 0 : r;
  let [int, dec] = String(Math.abs(clean)).split('.');
  if (int.length > 3) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  return `${clean < 0 ? '-' : ''}${int}${dec ? `{,}${dec}` : ''}`;
}

// Ponta do intervalo com três algarismos significativos (o deslizante em
// escala logarítmica não pode mostrar 316,2277...).
export function endNum(v) {
  const a = Math.abs(v);
  if (a === 0) return '0';
  const mag = Math.floor(Math.log10(a));
  const d = Math.max(0, 2 - mag);
  return texNum(Number(v.toFixed(Math.min(d, 6))), Math.min(d, 6));
}

// Rótulo de botão em texto simples: vírgula, menos tipográfico, milhar com espaço.
const plainNum = (v) => texNum(v, 6).replace('{,}', ',').replace(/\\,/g, '\u2009').replace('-', '\u2212');
const plainSym = (s) => s.replace('\\varepsilon', 'ε').replace('\\lambda', 'λ');

function snap(v) {
  const a = Math.abs(v);
  if (a === 0) return 0;
  const mag = Math.floor(Math.log10(a));
  const f = 10 ** (mag - 2);
  return Math.round(v / f) * f;
}

// Simpson composto; com a ponta de baixo positiva e um intervalo longo, os
// nós ficam em escala geométrica (1/x de 1 a 1 000, 1/√x de 0,0001 a 1).
function integrate(f, lo, hi, n = 600) {
  if (hi === lo) return 0;
  if (hi < lo) return -integrate(f, hi, lo, n);
  const geo = lo > 0 && hi / lo > 20;
  const nodes = [];
  for (let i = 0; i <= n; i += 1) {
    nodes.push(geo ? lo * (hi / lo) ** (i / n) : lo + ((hi - lo) * i) / n);
  }
  let s = 0;
  for (let i = 0; i < n; i += 1) {
    const a = nodes[i];
    const b = nodes[i + 1];
    const m = (a + b) / 2;
    s += ((b - a) / 6) * (f(a) + 4 * f(m) + f(b));
  }
  return s;
}

function Plot({
  curves, lo, hi, win, width, height, variable, symbols, moving, clipId, axisLabels, p,
}) {
  const W = width;
  const H = height;
  const {xMin, xMax, yMin, yMax} = win;
  const X = (x) => PAD.l + ((x - xMin) / (xMax - xMin)) * (W - PAD.l - PAD.r);
  const Y = (y) => PAD.t + ((yMax - y) / (yMax - yMin)) * (H - PAD.t - PAD.b);
  const span = yMax - yMin;
  const clampY = (y) => Math.max(yMin - span, Math.min(yMax + span, y));
  const xStep = win.xStep ?? 1;
  const yStep = win.yStep ?? 1;
  const xTicks =
    win.xTicks ??
    Array.from({length: Math.floor((xMax - Math.max(xMin, 0)) / xStep) + 1}, (_, i) => Math.max(xMin, 0) + i * xStep)
      .concat(xMin < 0 ? Array.from({length: Math.floor(-xMin / xStep)}, (_, i) => -(i + 1) * xStep) : [])
      .filter((v) => Math.abs(v) > 1e-9)
      .map((v) => ({at: v, label: texNum(v, 3)}));
  const yTicks =
    win.yTicks ??
    Array.from({length: Math.floor((yMax - Math.max(yMin, 0)) / yStep) + 1}, (_, i) => Math.max(yMin, 0) + i * yStep)
      .concat(yMin < 0 ? Array.from({length: Math.floor(-yMin / yStep)}, (_, i) => -(i + 1) * yStep) : [])
      .filter((v) => Math.abs(v) > 1e-9)
      .map((v) => ({at: v, label: texNum(v, 3)}));
  const y0 = Y(Math.max(yMin, Math.min(yMax, 0)));
  const x0 = X(Math.max(xMin, Math.min(xMax, 0)));
  const plotClip = `${clipId}-plot`;
  const upClip = `${clipId}-up`;
  const downClip = `${clipId}-down`;

  const curvePath = (f) => {
    const N = 420;
    let d = '';
    let pen = false;
    for (let i = 0; i <= N; i += 1) {
      const x = xMin + ((xMax - xMin) * i) / N;
      const y = f(x, p);
      if (!Number.isFinite(y)) {
        pen = false;
        continue;
      }
      d += `${pen ? 'L' : 'M'} ${X(x).toFixed(2)} ${Y(clampY(y)).toFixed(2)} `;
      pen = true;
    }
    return d;
  };

  const areaPath = (f) => {
    const a = Math.max(lo, xMin);
    const b = Math.min(hi, xMax);
    if (b <= a) return '';
    const N = 320;
    const geo = a > 0 && b / a > 20;
    let d = `M ${X(a).toFixed(2)} ${Y(0).toFixed(2)} `;
    for (let i = 0; i <= N; i += 1) {
      const x = geo ? a * (b / a) ** (i / N) : a + ((b - a) * i) / N;
      const y = f(x, p);
      d += `L ${X(x).toFixed(2)} ${Y(clampY(Number.isFinite(y) ? y : yMax + span)).toFixed(2)} `;
    }
    d += `L ${X(b).toFixed(2)} ${Y(0).toFixed(2)} Z`;
    return d;
  };

  const ends = [];
  if (moving === 'upper' || moving === 'both') ends.push({x: hi, sym: symbols[1]});
  if (moving === 'lower' || moving === 'both') ends.push({x: lo, sym: symbols[0]});

  return (
    <svg className={styles.svg} viewBox={`0 0 ${W} ${H}`} style={{maxWidth: `${W}px`}} role="img" aria-hidden="true">
      <defs>
        <clipPath id={plotClip}>
          <rect x={PAD.l} y={PAD.t - 2} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b + 2} />
        </clipPath>
        <clipPath id={upClip}>
          <rect x={0} y={0} width={W} height={Y(0)} />
        </clipPath>
        <clipPath id={downClip}>
          <rect x={0} y={Y(0)} width={W} height={H} />
        </clipPath>
        {curves.map((c, i) => (
          <pattern key={i} id={`${clipId}-hatch-${i}`} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1={0} y1={0} x2={0} y2={7} style={{stroke: `var(--mv-tone-${c.tone ?? i + 1})`}} strokeWidth={2} />
          </pattern>
        ))}
      </defs>
      {/* malha */}
      {xTicks.map((t) => (
        <line key={`gx${t.at}`} x1={X(t.at)} y1={PAD.t} x2={X(t.at)} y2={H - PAD.b} stroke="var(--ifm-color-emphasis-200)" strokeWidth={1} />
      ))}
      {yTicks.map((t) => (
        <line key={`gy${t.at}`} x1={PAD.l} y1={Y(t.at)} x2={W - PAD.r} y2={Y(t.at)} stroke="var(--ifm-color-emphasis-200)" strokeWidth={1} />
      ))}
      {/* áreas */}
      <g clipPath={`url(#${plotClip})`}>
        {curves.map((c, i) => {
          const d = areaPath(c.f);
          const tone = `var(--mv-tone-${c.tone ?? i + 1})`;
          return (
            <g key={`a${i}`}>
              <path d={d} clipPath={`url(#${upClip})`} style={{fill: tone}} fillOpacity={curves.length > 1 && i === 0 ? 0.22 : 0.3} />
              <path d={d} clipPath={`url(#${downClip})`} fill={`url(#${clipId}-hatch-${i})`} fillOpacity={0.55} />
            </g>
          );
        })}
      </g>
      {/* eixos */}
      <line x1={PAD.l} y1={y0} x2={W - PAD.r + 6} y2={y0} stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.2} />
      <line x1={x0} y1={H - PAD.b} x2={x0} y2={PAD.t - 6} stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.2} />
      {xTicks.map((t) => (
        <SvgMath key={`tx${t.at}`} x={X(t.at)} y={y0 + 12} math={t.label} fontSize={11} space={44} />
      ))}
      {yTicks.map((t) => (
        <SvgMath key={`ty${t.at}`} x={x0 - 5} y={Y(t.at)} anchor="end" math={t.label} fontSize={11} space={Math.max(30, x0 - 2)} />
      ))}
      {/* curvas */}
      <g clipPath={`url(#${plotClip})`}>
        {curves.map((c, i) => (
          <path key={`c${i}`} d={curvePath(c.f)} fill="none" style={{stroke: `var(--mv-tone-${c.tone ?? i + 1})`}} strokeWidth={2.4} strokeLinejoin="round" />
        ))}
      </g>
      {/* pontas que andam */}
      {ends.map((e) => {
        const inside = e.x >= xMin && e.x <= xMax;
        if (!inside) {
          const right = e.x > xMax;
          const xe = right ? W - PAD.r : PAD.l;
          return (
            <g key={`e${e.sym}`}>
              <SvgMath x={right ? xe - 2 : xe + 2} y={PAD.t + 8} anchor={right ? 'end' : 'start'} math={`${e.sym} = ${endNum(e.x)} ${right ? '\\to' : '\\leftarrow'}`} fontSize={12} halo space={140} />
            </g>
          );
        }
        const fy = curves.map((c) => c.f(e.x, p)).filter(Number.isFinite);
        const top = fy.length ? Math.max(0, ...fy) : 0;
        const bot = fy.length ? Math.min(0, ...fy) : 0;
        return (
          <g key={`e${e.sym}`}>
            <line x1={X(e.x)} y1={Y(clampY(Math.min(top, yMax)))} x2={X(e.x)} y2={Y(Math.max(bot, yMin))} stroke="var(--ifm-color-emphasis-800)" strokeWidth={1.4} strokeDasharray="4 3" />
            <SvgMath x={X(e.x)} y={y0 + 27} math={e.sym} fontSize={13} halo space={30} />
          </g>
        );
      })}
      {axisLabels && (
        <>
          <SvgMath x={W - 4} y={y0 - 10} anchor="end" math={axisLabels[0] ?? variable} fontSize={13} space={30} />
          <SvgMath x={x0 + 8} y={PAD.t - 6} anchor="start" math={axisLabels[1] ?? 'y'} fontSize={13} space={40} />
        </>
      )}
      {curves.map((c, i) => (c.labelAt ? (
        <SvgMath key={`l${i}`} x={X(c.labelAt[0])} y={Y(c.labelAt[1])} anchor={c.labelAnchor ?? 'start'} math={isFn(c.label) ? c.label(p) : c.label} fontSize={13} tone={c.tone ?? i + 1} halo space={140} />
      ) : null))}
    </svg>
  );
}

function Gauge({rows, gMin, gMax, width}) {
  const W = width;
  const rowH = 30;
  const H = rows.length * rowH + 20;
  const L = 16;
  const R = W - 16;
  const G = (v) => L + ((v - gMin) / (gMax - gMin)) * (R - L);
  const zero = G(Math.max(gMin, Math.min(gMax, 0)));
  return (
    <svg className={styles.gauge} viewBox={`0 0 ${W} ${H}`} style={{maxWidth: `${W}px`}} role="img" aria-hidden="true">
      {rows.map((r, i) => {
        const yb = 8 + i * rowH + 12;
        const v = Number.isFinite(r.value) ? r.value : r.value > 0 ? gMax : gMin;
        const over = v > gMax;
        const under = v < gMin;
        const vc = Math.max(gMin, Math.min(gMax, v));
        const tone = `var(--mv-tone-${r.tone})`;
        return (
          <g key={i}>
            <rect x={L} y={yb - 6} width={R - L} height={12} rx={3} fill="var(--ifm-color-emphasis-200)" />
            <rect x={Math.min(zero, G(vc))} y={yb - 6} width={Math.abs(G(vc) - zero)} height={12} rx={3} style={{fill: tone}} />
            {over && <path d={`M ${R + 2} ${yb - 8} L ${R + 12} ${yb} L ${R + 2} ${yb + 8} Z`} style={{fill: tone}} />}
            {under && <path d={`M ${L - 2} ${yb - 8} L ${L - 12} ${yb} L ${L - 2} ${yb + 8} Z`} style={{fill: tone}} />}
            {Number.isFinite(r.limit) && r.limit >= gMin && r.limit <= gMax && (
              <>
                <line x1={G(r.limit)} y1={yb - 11} x2={G(r.limit)} y2={yb + 11} stroke="var(--ifm-font-color-base)" strokeWidth={2} />
              </>
            )}
          </g>
        );
      })}
      <SvgMath x={L} y={H - 8} math={texNum(gMin, 3)} fontSize={11} space={60} />
      <SvgMath x={R} y={H - 8} math={texNum(gMax, 3)} fontSize={11} space={60} />
      {gMin < 0 && gMax > 0 && <SvgMath x={zero} y={H - 8} math="0" fontSize={11} space={30} />}
      {rows.map((r, i) => (Number.isFinite(r.limit) && r.limit >= gMin && r.limit <= gMax && r.limitTex !== false ? (
        <SvgMath key={`lim${i}`} x={G(r.limit)} y={H - 8} math={r.limitTex ?? texNum(r.limit, 2)} fontSize={11} halo space={80} />
      ) : null))}
    </svg>
  );
}

export default function ImpropriaArea({
  curves,
  layout = 'overlay',
  moving = 'upper',
  fixed = 0,
  range = [1, 100],
  rangeLeft = [-10, 0],
  rangeRight = [0, 10],
  initial,
  log = false,
  step,
  symbol,
  variable = 'x',
  window: win = {xMin: 0, xMax: 10, yMin: 0, yMax: 1.2},
  width,
  height,
  gauge = {min: 0, max: 2},
  digits = 4,
  unit = '',
  param,
  presets = [],
  animate,
  axisLabels = ['x', 'y'],
  endLabels,
  caption,
  explorer = 'impropria-area',
}) {
  const both = moving === 'both';
  const init = initial ?? (both ? [rangeLeft[0], rangeRight[1]] : moving === 'upper' ? range[0] : range[1]);
  const [end, setEnd] = useState(both ? null : init);
  const [pair, setPair] = useState(both ? init : null);
  const [p, setP] = useState(param ? param.initial : undefined);

  const anim = animate && !both ? animate : null;
  const {ref, t, total, playing, play, stop} = useAnimation({duration: anim?.duration ?? 4, autoplay: !!anim});

  const sweep = (s) => {
    const from = anim.from;
    const to = init;
    if (log && from > 0 && to > 0) return from * (to / from) ** s;
    return from + (to - from) * s;
  };
  const shownEnd = anim && playing ? sweep(Math.min(1, t / total)) : end;

  let lo;
  let hi;
  if (both) [lo, hi] = pair;
  else if (moving === 'upper') [lo, hi] = [fixed, shownEnd];
  else [lo, hi] = [shownEnd, fixed];

  const sym = symbol ?? (both ? ['a', 'b'] : moving === 'upper' ? 'b' : '\\varepsilon');
  const symbols = both ? sym : moving === 'upper' ? [null, sym] : [sym, null];
  const loTex = both || moving === 'lower' ? endNum(lo) : texNum(lo, 4);
  const hiTex = both || moving === 'upper' ? endNum(hi) : texNum(hi, 4);

  const values = curves.map((c) => {
    if (c.F) return c.F(hi, p) - c.F(lo, p);
    return integrate((x) => c.f(x, p), lo, hi);
  });

  // deslizantes
  const toSlider = (v, [a, b]) => (log ? (Math.log(v / a) / Math.log(b / a)) * 1000 : v);
  const fromSlider = (s, [a, b]) => (log ? snap(a * (b / a) ** (s / 1000)) : s);
  const sliderProps = ([a, b]) => (log ? {min: 0, max: 1000, step: 1} : {min: a, max: b, step: step ?? (b - a) / 100});

  const onEnd = (v) => {
    if (playing) stop();
    setEnd(v);
  };

  const fmtUnit = unit ? `\\ \\text{${unit}}` : '';
  const dx = `\\,d${variable}`;
  const plotW = width ?? (layout === 'side' && curves.length > 1 ? 300 : 380);
  const plotH = height ?? (layout === 'side' && curves.length > 1 ? 220 : 240);
  const gaugeOf = (c) => c.gauge ?? gauge;

  const readoutLine = (c, i) => {
    const tone = c.tone ?? i + 1;
    const tex = isFn(c.tex) ? c.tex(p) : c.tex;
    const form = isFn(c.formTex) ? c.formTex(loTex, hiTex, p) : c.formTex;
    const v = values[i];
    const vt = texNum(v, digits);
    const exact = Math.abs(Number(v.toFixed(digits)) - v) < 1e-12;
    const math = `\\int_{${loTex}}^{${hiTex}} ${tex}${dx} ${form ? `= ${form} ` : ''}${exact ? '=' : '\\approx'} ${vt}${fmtUnit}`;
    const lim = isFn(c.limitText) ? c.limitText(p) : c.limitText;
    return (
      <div key={`r${i}`}>
        <p className={shared.formula}>
          {c.name && <span className={styles[`tone${tone}`]}>{c.name}: </span>}
          <Formula math={math} />
        </p>
        {lim && (
          <p className={styles.note}>
            {String(lim).split(/\$([^$]+)\$/).map((part, j) => (j % 2 ? <Formula key={j} math={part} /> : part))}
          </p>
        )}
      </div>
    );
  };

  const gaugeRows = (list) => list.map(({c, i}) => ({
    value: values[i],
    tone: c.tone ?? i + 1,
    limit: isFn(c.limit) ? c.limit(p) : c.limit,
    limitTex: isFn(c.limitTex) ? c.limitTex(p) : c.limitTex,
  }));

  const plotFor = (list, key) => {
    const w = list[0].c.window ?? win;
    const g = gaugeOf(list[0].c);
    return (
      <div key={key} className={styles.panel}>
        <Plot
          curves={list.map(({c}) => c)}
          lo={lo}
          hi={hi}
          win={w}
          width={plotW}
          height={plotH}
          variable={variable}
          symbols={symbols}
          moving={moving}
          clipId={`${explorer}-${key}`}
          axisLabels={axisLabels}
          p={p}
        />
        {g !== false && <Gauge rows={gaugeRows(list)} gMin={g.min} gMax={g.max} width={plotW} />}
      </div>
    );
  };

  const indexed = curves.map((c, i) => ({c, i}));
  const groups = layout === 'side' ? indexed.map((x) => [x]) : [indexed];
  const labels = endLabels ?? (both ? ['Ponta da esquerda', 'Ponta da direita'] : [moving === 'upper' ? 'Ponta de cima' : 'Ponta de baixo']);

  return (
    <div className={shared.wrapper} data-explorer={explorer} ref={ref}>
      <figure className={styles.figure}>
        <div className={layout === 'side' && curves.length > 1 ? styles.side : styles.single}>
          {groups.map((g, k) => plotFor(g, `p${k}`))}
        </div>
        {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.controls}>
        {param && (
          <label className={shared.control}>
            <span>
              {param.label ?? 'Parâmetro'}: <Formula math={`${param.tex} = ${texNum(p, 3)}`} />
            </span>
            <input type="range" min={param.min} max={param.max} step={param.step ?? 0.1} value={p} onChange={(e) => setP(Number(e.target.value))} aria-label={param.label ?? 'Parâmetro'} />
          </label>
        )}
        {!both && (
          <label className={shared.control}>
            <span>
              {labels[0]}: <Formula math={`${sym} = ${endNum(shownEnd)}`} />
            </span>
            <input type="range" {...sliderProps(range)} value={toSlider(shownEnd, range)} onChange={(e) => onEnd(fromSlider(Number(e.target.value), range))} aria-label={labels[0]} />
          </label>
        )}
        {both && (
          <>
            <label className={shared.control}>
              <span>
                {labels[0]}: <Formula math={`${sym[0]} = ${endNum(lo)}`} />
              </span>
              <input type="range" min={rangeLeft[0]} max={rangeLeft[1]} step={step ?? 0.5} value={lo} onChange={(e) => setPair([Number(e.target.value), hi])} aria-label={labels[0]} />
            </label>
            <label className={shared.control}>
              <span>
                {labels[1]}: <Formula math={`${sym[1]} = ${endNum(hi)}`} />
              </span>
              <input type="range" min={rangeRight[0]} max={rangeRight[1]} step={step ?? 0.5} value={hi} onChange={(e) => setPair([lo, Number(e.target.value)])} aria-label={labels[1]} />
            </label>
          </>
        )}
        {(presets.length > 0 || anim) && (
          <div className={shared.buttons}>
            {presets.map((v) => (
              <button
                key={String(v)}
                type="button"
                onClick={() => (both ? setPair(v) : onEnd(v))}
              >
                {both ? `${plainSym(sym[0])} = ${plainNum(v[0])}, ${plainSym(sym[1])} = ${plainNum(v[1])}` : `${plainSym(sym)} = ${plainNum(v)}`}
              </button>
            ))}
            {anim && (
              <button type="button" onClick={() => { setEnd(init); play(); }}>
                Ver de novo
              </button>
            )}
          </div>
        )}
      </div>
      <div className={shared.readout} aria-live="polite">
        {curves.map(readoutLine)}
      </div>
    </div>
  );
}
