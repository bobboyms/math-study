import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

const tnum = (v, d = 2) => Number(v.toFixed(d)).toString().replace('.', '{,}');
const pnum = (v, d = 2) => Number(v.toFixed(d)).toString().replace('-', '−').replace('.', ',');

const SYM_CASES = {
  odd: {
    label: 'Ímpar: q(x) = x/(x² + 1)',
    tex: 'q(-x) = \\frac{-x}{(-x)^2 + 1} = -q(x)\\quad (\\text{ímpar})',
    box: {xMin: -4.8, xMax: 4.8, yMin: -0.85, yMax: 0.85, xUnit: 44, yUnit: 120, xStep: 1, yStep: 0.5},
    fn: (x) => x / (x * x + 1),
    maxX: 4.2,
    defaultX: 1,
    kind: 'odd',
    note: 'Giro de meia volta na origem: calculando o máximo (1; 0,5) e a inflexão (1,73; 0,43) para x > 0, você ganha (−1; −0,5) e (−1,73; −0,43) sem nova conta.',
  },
  even: {
    label: 'Par: s(x) = x⁴ − 2x²',
    tex: 's(-x) = (-x)^4 - 2(-x)^2 = s(x)\\quad (\\text{par})',
    box: {xMin: -2.2, xMax: 2.2, yMin: -1.5, yMax: 2.5, xUnit: 82, yUnit: 58, xStep: 1, yStep: 1},
    fn: (x) => x ** 4 - 2 * x * x,
    maxX: 1.75,
    defaultX: 1,
    kind: 'even',
    note: 'Espelho no eixo vertical: o mínimo (1, −1) e a inflexão (0,58; −0,56) do lado direito viram (−1, −1) e (−0,58; −0,56) na mesma altura.',
  },
  none: {
    label: 'Sem simetria: f(x) = x³ − 3x² + 2',
    tex: 'f(-x) = -x^3 - 3x^2 + 2 \\neq \\pm f(x)\\quad (\\text{sem simetria})',
    box: {xMin: -2.2, xMax: 3.6, yMin: -5, yMax: 5, xUnit: 56, yUnit: 30, xStep: 1, yStep: 2},
    fn: (x) => x * x * x - 3 * x * x + 2,
    maxX: 2.1,
    defaultX: 1.4,
    kind: 'none',
    note: 'Contraexemplo: espelhar o lado direito no eixo vertical produziria a bolinha vazia em (−x₀, f(x₀)), fora da curva verdadeira. Aqui os dois lados exigem conta.',
  },
};

const TAIL_CASES = {
  oblique: {
    label: 'Oblíqua: p(x) = x²/(x + 1)',
    tex: 'p(x) = (x - 1) + \\frac{1}{x + 1}',
    box: {xMin: -6.2, xMax: 6.2, yMin: -8.5, yMax: 7.5, xUnit: 34, yUnit: 22, xStep: 2, yStep: 2},
    fn: (x) => (x * x) / (x + 1),
    guide: (x) => x - 1,
    domains: [[-6.2, -1.16], [-0.86, 6.2]],
    lines: [{x: -1, dashed: true, tone: 2}, {m: 1, n: -1, dashed: true, tone: 3}],
    labels: [
      {at: [-1, 6.3], math: 'x = -1', tone: 2, dx: -34, dy: 0},
      {at: [3.8, 5.2], math: 'y = x - 1', tone: 3, dy: 0},
    ],
    xRange: [-5.5, 5.5, 0.25],
    defaultX: 3.5,
    note: 'A folga vertical entre a curva e a reta y = x − 1 vale 1/(x + 1): encolhe rumo a zero nas pontas, mas nunca zera.',
  },
  damping: {
    label: 'Amortecimento: k(x) = x e⁻ˣ',
    tex: 'k(x) = \\frac{x}{e^x}\\to 0\\text{ quando }x \\to +\\infty',
    box: {xMin: -1.2, xMax: 6.5, yMin: -2.2, yMax: 1.0, xUnit: 54, yUnit: 82, xStep: 1, yStep: 0.5},
    fn: (x) => x * Math.exp(-x),
    guide: () => 0,
    domains: [[-0.9, 6.5]],
    lines: [{m: 0, n: 0, dashed: true, tone: 3}],
    labels: [{at: [4.9, 0.16], math: 'y = 0', tone: 3}],
    xRange: [0.5, 6.0, 0.25],
    defaultX: 3.5,
    note: 'Para x grande, e⁻ˣ esmaga o fator x: depois do pico em x = 1 e da inflexão em x = 2, a cauda cola em y = 0 por cima.',
  },
  cross: {
    label: 'Cruza a horizontal: (x² − x)/(x² + 1)',
    tex: 'h(x) = \\frac{x^2 - x}{x^2 + 1} = 1 - \\frac{x + 1}{x^2 + 1}',
    box: {xMin: -5.5, xMax: 5.5, yMin: -0.6, yMax: 1.6, xUnit: 38, yUnit: 110, xStep: 1, yStep: 0.5},
    fn: (x) => (x * x - x) / (x * x + 1),
    guide: () => 1,
    domains: [[-5.5, 5.5]],
    lines: [{m: 0, n: 1, dashed: true, tone: 3}],
    labels: [{at: [4.2, 1.15], math: 'y = 1', tone: 3}],
    xRange: [-5.0, 5.0, 0.25],
    defaultX: -1.0,
    note: 'Assíntota horizontal rege só o infinito: em x = −1 a curva cruza y = 1 sem contradição, vindo por cima à esquerda e chegando por baixo à direita.',
  },
};

export default function SymmetryAndTailExplorer({mode = 'symmetry', caption}) {
  const [symKey, setSymKey] = useState('odd');
  const [tailKey, setTailKey] = useState('oblique');
  const [xSym, setXSym] = useState(1);
  const [xTail, setXTail] = useState(3.5);
  const duration = 2.2;
  const {t, play, playing} = useAnimation({duration, autoplay: false});

  if (mode === 'tails') {
    const c = TAIL_CASES[tailKey];
    const safeX = tailKey === 'oblique' && Math.abs(xTail + 1) < 0.2 ? -0.5 : xTail;
    const yVal = c.fn(safeX);
    const gVal = c.guide(safeX);
    const gap = yVal - gVal;
    const inside = yVal >= c.box.yMin && yVal <= c.box.yMax;
    return (
      <div className={shared.wrapper} data-explorer="tail-explorer">
        <CartesianPlane
          {...c.box}
          lines={c.lines}
          functions={c.domains.map((domain) => ({f: c.fn, domain, tone: 1}))}
          segments={inside ? [{from: [safeX, gVal], to: [safeX, yVal], tone: 2}] : []}
          points={[
            ...(tailKey === 'cross' ? [{at: [-1, 1], label: '(-1,\\ 1)', tone: 2, dx: -30, dy: -16}] : []),
            ...(inside ? [{at: [safeX, yVal], tone: 1, r: 5}, {at: [safeX, gVal], tone: 3, open: true, r: 5}] : []),
          ]}
          labels={c.labels}
          axisLabels={['x', 'y']}
          caption={caption ?? 'Guias das pontas: mova x rumo às bordas e acompanhe no segmento laranja como a diferença vertical até a assíntota encolhe.'}
        />
        <div className={shared.readout} aria-live="polite" aria-atomic="true">
          <p className={shared.formula}>
            <Formula math={`${c.tex}\\qquad \\lvert f(${tnum(safeX)}) - (${tnum(gVal)}) \\rvert = ${tnum(Math.abs(gap), 3)}`} />
          </p>
          <p>{c.note}</p>
        </div>
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>Abscissa de teste: <strong>x = {pnum(safeX)}</strong> (folga = {pnum(gap, 3)})</span>
            <input type="range" min={c.xRange[0]} max={c.xRange[1]} step={c.xRange[2]} value={xTail} onChange={(e) => setXTail(Number(e.target.value))} aria-label="Escolher abscissa x para medir a distância até a assíntota" />
          </label>
        </div>
        <div className={shared.buttons}>
          {Object.entries(TAIL_CASES).map(([key, item]) => (
            <button key={key} type="button" aria-pressed={tailKey === key} onClick={() => { setTailKey(key); setXTail(item.defaultX); }}>{item.label}</button>
          ))}
        </div>
      </div>
    );
  }

  const c = SYM_CASES[symKey];
  const x0 = Math.min(xSym, c.maxX);
  const yPos = c.fn(x0);
  const yNeg = c.fn(-x0);
  const leftSpan = Math.max(0.05, c.maxX * (playing ? stage(t, 0, duration) : 1));
  const mirrorSegment =
    c.kind === 'even' ? [{from: [-x0, yPos], to: [x0, yPos], tone: 3, dashed: true}]
    : c.kind === 'odd' ? [{from: [-x0, yNeg], to: [x0, yPos], tone: 3, dashed: true}]
    : [{from: [-x0, yPos], to: [x0, yPos], muted: true, dashed: true}, {from: [-x0, yPos], to: [-x0, yNeg], tone: 2, dashed: true}];

  return (
    <div className={shared.wrapper} data-explorer="symmetry-explorer">
      <CartesianPlane
        {...c.box}
        functions={[{f: c.fn, domain: [0, c.maxX], tone: 1}, {f: c.fn, domain: [-leftSpan, 0], tone: 2}]}
        segments={mirrorSegment}
        points={[
          {at: [x0, yPos], label: `(${tnum(x0)};\\ ${tnum(yPos)})`, tone: 1, dx: 38, dy: -14},
          {at: [-x0, yNeg], label: `(${tnum(-x0)};\\ ${tnum(yNeg)})`, tone: 2, dx: -42, dy: 16},
          ...(c.kind === 'none' ? [{at: [-x0, yPos], tone: 3, open: true, r: 5}] : []),
          ...(c.kind === 'odd' ? [{at: [0, 0], tone: 3, r: 4}] : []),
        ]}
        axisLabels={['x', 'y']}
        caption={caption ?? 'Simetria no esboço: em azul, o lado direito calculado (x ≥ 0); em laranja, o lado esquerdo. Na par e na ímpar, metade das contas entrega a outra metade.'}
      />
      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula math={`${c.tex}\\qquad x_0 = ${tnum(x0)}:\\ (${tnum(x0)};\\ ${tnum(yPos)})\\text{ e }(${tnum(-x0)};\\ ${tnum(yNeg)})`} />
        </p>
        <p>{c.note}</p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>Abscissa positiva: <strong>x₀ = {pnum(x0)}</strong></span>
          <input type="range" min={0.2} max={c.maxX} step={0.1} value={x0} disabled={playing} onChange={(e) => setXSym(Number(e.target.value))} aria-label="Escolher abscissa positiva x0" />
        </label>
      </div>
      <div className={shared.buttons}>
        {Object.entries(SYM_CASES).map(([key, item]) => (
          <button key={key} type="button" disabled={playing} aria-pressed={symKey === key} onClick={() => { setSymKey(key); setXSym(item.defaultX); }}>{item.label}</button>
        ))}
        <button type="button" disabled={playing} onClick={play}>Animar metade esquerda</button>
      </div>
    </div>
  );
}
