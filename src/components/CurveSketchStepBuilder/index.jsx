import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

const tnum = (v, d = 2) => Number(v.toFixed(d)).toString().replace('.', '{,}');
const pnum = (v, d = 2) => Number(v.toFixed(d)).toString().replace('-', '−').replace('.', ',');

const CASES = {
  cubic: {
    label: 'Cúbica: x³ − 3x² + 2',
    tex: 'f(x) = x^3 - 3x^2 + 2',
    d1Tex: "f'(x) = 3x(x - 2)",
    d2Tex: "f''(x) = 6(x - 1)",
    box: {xMin: -2.4, xMax: 4.4, yMin: -6, yMax: 6, xUnit: 50, yUnit: 28, xStep: 1, yStep: 2},
    fn: (x) => x * x * x - 3 * x * x + 2,
    d1: (x) => 3 * x * (x - 2),
    d2: (x) => 6 * (x - 1),
    domains: [[-1.4, 3.4]],
    stage1Pts: [
      {at: [-0.732, 0], tone: 1},
      {at: [1, 0], tone: 1},
      {at: [2.732, 0], tone: 1},
      {at: [0, 2], label: '(0,\\ 2)', tone: 1, dx: 30, dy: -14},
    ],
    asymptotes: [],
    tailLabels: [
      {at: [0.2, -4.8], math: 'x \\to -\\infty:\\ y \\to -\\infty', tone: 3, anchor: 'start', fontSize: 12},
      {at: [3.1, 4.8], math: 'x \\to +\\infty:\\ y \\to +\\infty', tone: 3, anchor: 'end', fontSize: 12},
    ],
    extrema: [
      {at: [0, 2], label: '\\text{máx }(0,\\ 2)', tone: 2, dx: 48, dy: -16},
      {at: [2, -2], label: '\\text{mín }(2,\\ -2)', tone: 2, dx: 46, dy: 14},
    ],
    tangents: [
      {from: [-0.75, 2], to: [0.75, 2], tone: 2, dashed: true},
      {from: [1.25, -2], to: [2.75, -2], tone: 2, dashed: true},
    ],
    inflections: [{at: [1, 0], label: '\\text{infl. }(1,\\ 0)', tone: 3, dx: 44, dy: -14}],
    notes: [
      'Domínio real inteiro. Raízes em −0,73; 1 e 2,73, mais o corte vertical em (0, 2).',
      'Polinômio não tem assíntotas: o termo x³ leva a ponta esquerda a −∞ e a direita a +∞.',
      "Sinal de f': positiva antes de 0, negativa entre 0 e 2, positiva depois. Topo (0, 2) e vale (2, −2).",
      "Sinal de f'': negativa antes de 1 (barriga para baixo) e positiva depois (para cima). Inflexão em (1, 0).",
      'Curva completa: cada trecho liga os pontos marcados obedecendo à subida/descida e à concavidade.',
    ],
  },
  rational: {
    label: 'Racional: x²/(x + 1)',
    tex: 'p(x) = \\frac{x^2}{x + 1}',
    d1Tex: "p'(x) = \\frac{x(x + 2)}{(x + 1)^2}",
    d2Tex: "p''(x) = \\frac{2}{(x + 1)^3}",
    box: {xMin: -6.5, xMax: 5.5, yMin: -9, yMax: 7, xUnit: 38, yUnit: 24, xStep: 1, yStep: 2},
    fn: (x) => (x * x) / (x + 1),
    d1: (x) => (x * (x + 2)) / ((x + 1) * (x + 1)),
    d2: (x) => 2 / Math.pow(x + 1, 3),
    domains: [[-6.5, -1.14], [-0.88, 5.5]],
    stage1Pts: [{at: [0, 0], label: '(0,\\ 0)', tone: 1, dx: 28, dy: -16}],
    cutX: -1,
    asymptotes: [{x: -1, dashed: true, tone: 2}, {m: 1, n: -1, dashed: true, tone: 3}],
    tailLabels: [
      {at: [-1, 5.8], math: 'x = -1', tone: 2, dx: -34, dy: 0},
      {at: [3.4, 4.8], math: 'y = x - 1', tone: 3, dy: 0},
    ],
    extrema: [
      {at: [-2, -4], label: '\\text{máx }(-2,\\ -4)', tone: 2, dx: -108, dy: -8},
      {at: [0, 0], label: '\\text{mín }(0,\\ 0)', tone: 2, dx: 44, dy: 46},
    ],
    tangents: [
      {from: [-3.1, -4], to: [-0.9, -4], tone: 2, dashed: true},
      {from: [-0.85, 0], to: [1.1, 0], tone: 2, dashed: true},
    ],
    inflections: [],
    notes: [
      'Domínio: x ≠ −1 (coluna proibida separa dois ramos). Único toque nos eixos na origem (0, 0).',
      'Assíntota vertical x = −1 (−∞ à esquerda, +∞ à direita) e oblíqua y = x − 1 vinda da divisão.',
      "Sinal de p': máximo local (−2, −4) no ramo esquerdo e mínimo local (0, 0) no ramo direito.",
      "Sinal de p'': para baixo à esquerda de −1 e para cima à direita. Sem inflexão (x = −1 está fora do domínio).",
      'Curva completa: os dois ramos respeitam as assíntotas nas pontas e as tangentes horizontais nas viradas.',
    ],
  },
  exp: {
    label: 'Exponencial: x e⁻ˣ',
    tex: 'k(x) = x e^{-x}',
    d1Tex: "k'(x) = e^{-x}(1 - x)",
    d2Tex: "k''(x) = e^{-x}(x - 2)",
    box: {xMin: -1.3, xMax: 6.2, yMin: -2.5, yMax: 1.0, xUnit: 56, yUnit: 78, xStep: 1, yStep: 0.5},
    fn: (x) => x * Math.exp(-x),
    d1: (x) => Math.exp(-x) * (1 - x),
    d2: (x) => Math.exp(-x) * (x - 2),
    domains: [[-0.95, 6.2]],
    stage1Pts: [{at: [0, 0], label: '(0,\\ 0)', tone: 1, dx: -26, dy: -14}],
    asymptotes: [{m: 0, n: 0, dashed: true, tone: 3}],
    tailLabels: [{at: [4.8, 0.33], math: 'y = 0\\ (x \\to +\\infty)', tone: 3}],
    extrema: [{at: [1, Math.exp(-1)], label: '(1;\\ 0{,}37)', tone: 2, dx: 0, dy: -16}],
    tangents: [{from: [0.3, Math.exp(-1)], to: [1.7, Math.exp(-1)], tone: 2, dashed: true}],
    inflections: [{at: [2, 2 * Math.exp(-2)], label: '(2;\\ 0{,}27)', tone: 3, dx: 36, dy: -16}],
    notes: [
      'Domínio real inteiro. Como e⁻ˣ nunca zera, o único corte nos eixos é (0, 0).',
      'À direita, eˣ vence x e a curva cola em y = 0 por cima; à esquerda, vai para −∞ sem assíntota.',
      "Sinal de k': sobe até x = 1 e desce depois. Pico global em (1; 0,37).",
      "Sinal de k'': troca de negativa para positiva em x = 2. Inflexão (2; 0,27), onde a queda é mais rápida.",
      'Curva completa: pico arredondado em x = 1, mudança de curvatura em x = 2 e cauda encostando em y = 0.',
    ],
  },
};

const STEP_LABELS = ['1. Domínio/cortes', '2. Assíntotas', "3. Sinal de f'", "4. Sinal de f''", '5. Curva'];

export default function CurveSketchStepBuilder({mode = 'builder', initialFn = 'cubic', caption}) {
  const [fnKey, setFnKey] = useState(mode === 'motivator' ? 'rational' : initialFn);
  const [step, setStep] = useState(5);
  const [revealed, setRevealed] = useState(true);
  const [probeX, setProbeX] = useState(mode === 'motivator' ? -2 : 0.4);
  const duration = 3.2;
  const {t, play, playing} = useAnimation({duration, autoplay: false});

  if (mode === 'motivator') {
    const c = CASES.rational;
    const showExact = playing ? stage(t, 0.2, duration) > 0.35 : revealed;
    const safeX = Math.abs(probeX + 1) < 0.15 ? -0.8 : probeX;
    const py = c.fn(safeX);
    const s1 = c.d1(safeX);
    const s2 = c.d2(safeX);
    const samplePts = [
      {at: [-3, -4.5], label: '(-3;\\ -4{,}5)', tone: 1, dx: 0, dy: 44},
      {at: [-1.5, -4.5], label: '(-1{,}5;\\ -4{,}5)', tone: 1, dx: 44, dy: 16},
      {at: [1, 0.5], label: '(1;\\ 0{,}5)', tone: 1, dx: -2, dy: -26},
    ];
    return (
      <div className={shared.wrapper} data-explorer="sketch-motivator">
        <CartesianPlane
          {...c.box}
          lines={c.asymptotes}
          functions={showExact ? c.domains.map((domain) => ({f: c.fn, domain, tone: 1})) : []}
          segments={[
            ...(!showExact ? [{from: [-3, -4.5], to: [-1.5, -4.5], tone: 3, dashed: true}] : c.tangents),
            ...(py >= -9 && py <= 7 ? [{from: [safeX, 0], to: [safeX, py], muted: true, dashed: true}] : []),
          ]}
          points={[
            ...samplePts,
            ...(showExact ? c.extrema : [{at: [0, 0], label: '(0,\\ 0)', tone: 1, dx: 28, dy: -16}]),
            ...(py >= -9 && py <= 7 ? [{at: [safeX, py], tone: 3, open: true, r: 6}] : []),
          ]}
          labels={c.tailLabels}
          axisLabels={['x', 'y']}
          caption={caption ?? 'Em p(x) = x²/(x + 1), testar (−3; −4,5) e (−1,5; −4,5) dá a mesma altura duas vezes sem revelar onde o ramo esquerdo vira.'}
        />
        <div className={shared.readout} aria-live="polite" aria-atomic="true">
          <p className={shared.formula}>
            <Formula math={`x = ${tnum(safeX)}:\\quad p(x) = ${tnum(py)},\\quad p'(x) = ${tnum(s1)},\\quad p''(x) = ${tnum(s2)}`} />
          </p>
          <p>
            {showExact
              ? `Em x = ${pnum(safeX)}, a curva ${s1 > 0 ? 'sobe' : s1 < 0 ? 'desce' : 'tem tangente horizontal'} e faz barriga para ${s2 > 0 ? 'cima' : 'baixo'}.`
              : 'Sem derivadas: temos só as assíntotas e alguns pontos soltos. Onde exatamente cada ramo vira?'}
          </p>
        </div>
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>Inspecionar abscissa: <strong>x = {pnum(safeX)}</strong></span>
            <input type="range" min={-5.5} max={4.5} step={0.25} value={probeX} onChange={(e) => setProbeX(Number(e.target.value))} aria-label="Escolher abscissa x na função racional" />
          </label>
        </div>
        <div className={shared.buttons}>
          <button type="button" aria-pressed={!showExact} onClick={() => setRevealed(false)}>Antes do cálculo (só pontos e assíntotas)</button>
          <button type="button" aria-pressed={showExact} onClick={() => setRevealed(true)}>Com cálculo (viradas e concavidade)</button>
          <button type="button" disabled={playing} onClick={() => { setRevealed(true); play(); }}>Animar revelação</button>
        </div>
      </div>
    );
  }

  if (mode === 'concavity') {
    const c = CASES.cubic;
    const y0 = c.fn(probeX);
    const m = c.d1(probeX);
    const c2 = c.d2(probeX);
    const regime =
      Math.abs(m) < 1e-9 ? 'Tangente horizontal (f′ = 0): aqui a curva para de subir ou de descer'
      : Math.abs(c2) < 1e-9 ? 'Inflexão (f″ = 0 e f″ troca de sinal): aqui a barriga muda de lado'
      : m >= 0 && c2 < 0 ? 'Sobe perdendo força (f′ > 0 e f″ < 0)'
      : m < 0 && c2 < 0 ? 'Desce ganhando força (f′ < 0 e f″ < 0)'
      : m < 0 && c2 >= 0 ? 'Desce perdendo força (f′ < 0 e f″ > 0)'
      : 'Sobe ganhando força (f′ > 0 e f″ > 0)';
    return (
      <div className={shared.wrapper} data-explorer="sketch-concavity">
        <CartesianPlane
          {...c.box}
          functions={[{f: c.fn, domain: [-1.4, 3.4], tone: 1}]}
          lines={[{x: 1, dashed: true, muted: true}]}
          segments={[{from: [probeX - 0.65, y0 - 0.65 * m], to: [probeX + 0.65, y0 + 0.65 * m], tone: 2, dashed: true}]}
          points={[...c.extrema, ...c.inflections, {at: [probeX, y0], tone: 2, open: true, r: 6}]}
          axisLabels={['x', 'y']}
          caption={caption ?? 'Os quatro regimes de (f′, f″) na cúbica f(x) = x³ − 3x² + 2.'}
        />
        <div className={shared.readout} aria-live="polite" aria-atomic="true">
          <p className={shared.formula}>
            <Formula math={`x = ${tnum(probeX)}:\\quad f'(x) = ${tnum(m)},\\quad f''(x) = ${tnum(c2)}`} />
          </p>
          <p><strong>{regime}.</strong> À esquerda de x = 1 a curva fica abaixo da tangente; à direita de x = 1 fica acima.</p>
        </div>
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>Ponto na curva: <strong>x = {pnum(probeX)}</strong></span>
            <input type="range" min={-1.1} max={3.1} step={0.1} value={probeX} onChange={(e) => setProbeX(Number(e.target.value))} aria-label="Escolher ponto x na cúbica" />
          </label>
        </div>
        <div className={shared.buttons}>
          {[
            {x: -0.6, label: 'x = −0,6 (sobe, f″ < 0)'},
            {x: 0.5, label: 'x = 0,5 (desce, f″ < 0)'},
            {x: 1.5, label: 'x = 1,5 (desce, f″ > 0)'},
            {x: 2.6, label: 'x = 2,6 (sobe, f″ > 0)'},
          ].map((p) => (
            <button key={p.x} type="button" aria-pressed={Math.abs(probeX - p.x) < 0.05} onClick={() => setProbeX(p.x)}>{p.label}</button>
          ))}
        </div>
      </div>
    );
  }

  const c = CASES[fnKey];
  const curStep = playing ? Math.min(5, Math.max(1, Math.ceil((t / duration) * 5))) : step;
  const lines = [];
  if (curStep === 1 && c.cutX !== undefined) lines.push({x: c.cutX, dashed: true, muted: true});
  if (curStep >= 2) lines.push(...c.asymptotes);
  const basePts = curStep >= 3 ? c.stage1Pts.filter((p) => !c.extrema.some((e) => e.at[0] === p.at[0] && e.at[1] === p.at[1])) : c.stage1Pts;
  const points = [...basePts, ...(curStep >= 3 ? c.extrema : []), ...(curStep >= 4 ? c.inflections : [])];

  return (
    <div className={shared.wrapper} data-explorer="sketch-builder">
      <CartesianPlane
        {...c.box}
        lines={lines}
        functions={curStep >= 5 ? c.domains.map((domain) => ({f: c.fn, domain, tone: 1})) : []}
        segments={curStep >= 3 ? c.tangents : []}
        points={points}
        labels={curStep >= 2 ? c.tailLabels : []}
        axisLabels={['x', 'y']}
        caption={caption ?? 'Construtor de esboço em 5 etapas: acenda uma restrição por vez até que só reste uma curva possível.'}
      />
      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}><Formula math={`${c.tex},\\qquad ${c.d1Tex},\\qquad ${c.d2Tex}`} /></p>
        <p><strong>Etapa {curStep} de 5:</strong> {c.notes[curStep - 1]}</p>
      </div>
      <div className={shared.buttons}>
        {Object.entries(CASES).map(([key, item]) => (
          <button key={key} type="button" disabled={playing} aria-pressed={fnKey === key} onClick={() => { setFnKey(key); setStep(5); }}>{item.label}</button>
        ))}
      </div>
      <div className={shared.buttons}>
        {STEP_LABELS.map((lbl, idx) => (
          <button key={lbl} type="button" disabled={playing} aria-pressed={curStep === idx + 1} onClick={() => setStep(idx + 1)}>{lbl}</button>
        ))}
        <button type="button" disabled={playing} onClick={() => { setStep(5); play(); }}>Animar etapas 1 a 5</button>
      </div>
    </div>
  );
}
