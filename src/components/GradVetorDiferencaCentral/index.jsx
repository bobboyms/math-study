import React, {useId, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import geo from '../GeoFigure/styles.module.css';

// Diferença de um lado só contra diferença central (lição 9.37).
//
// O gráfico é a fatia de uma função de duas variáveis com a outra entrada
// parada: g(t) = t² + 6t é f(x₁, x₂) = x₁² + 3x₁x₂ com x₂ = 2, e a derivada em
// t = 1 é 8. A secante de um lado só, de a até a + h, fica torta; a secante
// central, de a − h até a + h, fica paralela à tangente em toda parábola,
// qualquer que seja h. O botão da cúbica mostra que, fora das parábolas, a
// central também erra, mas muito menos.

const CASES = {
  parabola: {
    label: 'Parábola: g(t) = t² + 6t',
    tex: 'g(t) = t^2 + 6t',
    g: (t) => t * t + 6 * t,
    dg: (t) => 2 * t + 6,
    a: 1,
    win: {x0: -0.4, x1: 2.4, y0: -4, y1: 22},
    yTicks: [0, 5, 10, 15, 20],
  },
  cubica: {
    label: 'Cúbica: g(t) = t³',
    tex: 'g(t) = t^3',
    g: (t) => t * t * t,
    dg: (t) => 3 * t * t,
    a: 1,
    win: {x0: -0.4, x1: 2.4, y0: -2, y1: 14},
    yTicks: [0, 5, 10],
  },
};

const W = 460;
const H = 336;
const PAD = {l: 40, r: 14, t: 14, b: 50};
const tone = (k) => `var(--mv-tone-${k})`;

const num = (v, d = 2) => {
  const r = Number(v.toFixed(d));
  return String(Object.is(r, -0) ? 0 : r).replace('.', '{,}');
};

export default function GradVetorDiferencaCentral({initialCase = 'parabola', initialH = 1, caption}) {
  const uid = useId().replace(/:/g, '');
  const [kind, setKind] = useState(initialCase);
  const [h, setH] = useState(initialH);
  const c = CASES[kind];
  const {x0, x1, y0, y1} = c.win;
  const X = (t) => PAD.l + ((t - x0) / (x1 - x0)) * (W - PAD.l - PAD.r);
  const Y = (v) => PAD.t + ((y1 - v) / (y1 - y0)) * (H - PAD.t - PAD.b);
  const a = c.a;
  const ga = c.g(a);
  const exact = c.dg(a);
  const one = (c.g(a + h) - ga) / h;
  const central = (c.g(a + h) - c.g(a - h)) / (2 * h);

  const curve = [];
  for (let i = 0; i <= 120; i += 1) {
    const t = x0 + ((x1 - x0) * i) / 120;
    curve.push(`${i ? 'L' : 'M'} ${X(t).toFixed(1)} ${Y(c.g(t)).toFixed(1)}`);
  }
  const line = (slope, px, py) => {
    const ya = py + slope * (x0 - px);
    const yb = py + slope * (x1 - px);
    return {x1: X(x0), y1: Y(ya), x2: X(x1), y2: Y(yb)};
  };
  const tan = line(exact, a, ga);
  const sec1 = line(one, a, ga);
  const sec2 = line(central, a - h, c.g(a - h));
  const pts = [
    {t: a - h, k: 1},
    {t: a, k: 0},
    {t: a + h, k: 0},
  ];

  return (
    <div className={shared.wrapper} data-explorer="grad-vetor-diferenca-central">
      <figure className={geo.figure} style={{margin: 0}}>
        <svg
          className={geo.svg}
          viewBox={`0 0 ${W} ${H}`}
          style={{maxWidth: `${W}px`}}
          role="img"
          aria-label={`Gráfico de ${c.label}, com a tangente em t = 1, a secante de um lado só e a secante central, para h = ${num(h, 1)}.`}
        >
          <defs>
            <clipPath id={`clip${uid}`}>
              <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} />
            </clipPath>
          </defs>
          {/* eixos */}
          <line x1={PAD.l} x2={W - PAD.r} y1={Y(0)} y2={Y(0)} stroke="var(--ifm-color-emphasis-500)" strokeWidth={1} />
          <line x1={X(0)} x2={X(0)} y1={PAD.t} y2={H - PAD.b} stroke="var(--ifm-color-emphasis-500)" strokeWidth={1} />
          {c.yTicks.map((v) => (
            <g key={v}>
              <line x1={X(0) - 4} x2={X(0) + 4} y1={Y(v)} y2={Y(v)} stroke="var(--ifm-color-emphasis-500)" />
              {v !== 0 && <SvgMath x={X(0) - 8} y={Y(v)} anchor="end" math={String(v)} fontSize={11} space={30} />}
            </g>
          ))}
          <SvgMath x={W - PAD.r - 4} y={Y(0) - 12} anchor="end" math={'t'} fontSize={13} space={30} />

          <g clipPath={`url(#clip${uid})`}>
            <path d={curve.join(' ')} fill="none" stroke="var(--ifm-font-color-base)" strokeWidth={2} />
            <line {...tan} stroke="var(--ifm-color-emphasis-700)" strokeWidth={1.6} strokeDasharray="6 5" />
            <line {...sec1} stroke={tone(2)} strokeWidth={2} />
            <line {...sec2} stroke={tone(1)} strokeWidth={2} />
          </g>

          {/* marcas no eixo t */}
          {pts.map(({t}, i) => (
            <g key={i}>
              <line x1={X(t)} x2={X(t)} y1={Y(0)} y2={Y(c.g(t))} stroke="var(--ifm-color-emphasis-400)" strokeDasharray="2 3" />
              <circle cx={X(t)} cy={Y(c.g(t))} r={4.5} fill="var(--mv-paper)" stroke="var(--ifm-font-color-base)" strokeWidth={1.8} />
            </g>
          ))}
          {/* Com h pequeno os três rótulos não cabem lado a lado: o "a" desce
              uma linha e os outros dois se afastam para fora das marcas. */}
          {X(a + h) - X(a) > 40 ? (
            <>
              <SvgMath x={X(a - h)} y={H - 30} math={'a - h'} fontSize={12} />
              <SvgMath x={X(a)} y={H - 30} math={'a'} fontSize={12} />
              <SvgMath x={X(a + h)} y={H - 30} math={'a + h'} fontSize={12} />
            </>
          ) : (
            <>
              <SvgMath x={X(a - h) - 3} y={H - 30} anchor="end" math={'a - h'} fontSize={12} space={60} />
              <SvgMath x={X(a)} y={H - 12} math={'a'} fontSize={12} />
              <SvgMath x={X(a + h) + 3} y={H - 30} anchor="start" math={'a + h'} fontSize={12} space={60} />
            </>
          )}
          <SvgMath x={W - PAD.r - 6} y={Y(y0 + 0.3 * (y1 - y0))} anchor="end" math={c.tex} fontSize={14} space={200} halo />
        </svg>
        <figcaption className={geo.caption}>
          {caption ??
            'Tracejada, a tangente em a = 1, cuja inclinação é a derivada. Laranja, a secante de um lado só, de a até a + h. Azul, a secante central, de a − h até a + h. Na parábola, a azul fica paralela à tangente para todo h; na cúbica, ela entorta um pouco, bem menos que a laranja.'}
        </figcaption>
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`\\text{tangente (derivada): } g'(1) = ${num(exact, 4)}`} />
        </p>
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula math={`\\text{um lado só: } \\frac{g(a + h) - g(a)}{h} = ${num(one, 4)}`} />
        </p>
        <p className={shared.formula} style={{color: tone(1)}}>
          <Formula math={`\\text{central: } \\frac{g(a + h) - g(a - h)}{2h} = ${num(central, 4)}`} />
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>h = {num(h, 1).replace('{,}', ',')}</span>
          <input type="range" min={0.1} max={1} step={0.1} value={h} onChange={(e) => setH(Number(e.target.value))} aria-label="tamanho do passo h" />
        </label>
      </div>
      <div className={shared.buttons}>
        {Object.entries(CASES).map(([key, cs]) => (
          <button key={key} type="button" aria-pressed={key === kind} onClick={() => setKind(key)}>
            {cs.label}
          </button>
        ))}
      </div>
    </div>
  );
}
