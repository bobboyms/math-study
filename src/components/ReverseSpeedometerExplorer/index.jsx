import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';

// Explorador multi-modo da lição 9.23 (A integral como área):
// - 'motivator': anima o carro em [0, 3] e compara v(t) = 6, v(t) = 2t e v(t) = t²;
// - 'sigma': destaca a fatia i sob v(t) = t² e escreve a soma com notação sigma;
// - 'integral': anima n crescendo até 100 para mostrar a soma virando integral.

const CASES = {
  const: {
    button: 'Constante: v(t) = 6',
    v: () => 6,
    s: (t) => 6 * t,
    labelAt: [1.5, 3.0],
    labelMath: '\\text{retângulo} = 6 \\times 3 = 18',
    formula: 'v(t) = 6 \\implies \\text{distância} = 6 \\times 3 = 18\\text{ m}',
    note: 'Com velocidade constante, distância é base vezes altura: um retângulo de área 18.',
  },
  linear: {
    button: 'Reta: v(t) = 2t',
    v: (t) => 2 * t,
    s: (t) => t * t,
    labelAt: [2.05, 1.8],
    labelMath: '\\text{triângulo} = \\frac{3 \\times 6}{2} = 9',
    formula: 'v(t) = 2t \\implies \\text{distância} = \\frac{3 \\times 6}{2} = 9\\text{ m}',
    note: 'A velocidade cresce em linha reta de 0 a 6 m/s: a região sob o gráfico é um triângulo de área 9.',
  },
  quad: {
    button: 'Curva: v(t) = t²',
    v: (t) => t * t,
    s: (t) => (t * t * t) / 3,
    labelAt: [2.2, 1.4],
    labelMath: '\\text{área curva} = \\text{?}',
    formula: 'v(t) = t^2 \\implies \\text{distância em } [0, 3] = \\text{área sob a parábola} = \\text{?}',
    note: 'Aos 3 s o painel marca 9 m/s, mas o carro começou parado. O lado superior é curvo: falta medir essa área.',
  },
};

const texNum = (v, d = 3) => Number(v).toFixed(d).replace(/\.?0+$/, '').replace('.', '{,}');
const ptNum = (v, d = 3) => Number(v).toFixed(d).replace(/\.?0+$/, '').replace('.', ',');

export default function ReverseSpeedometerExplorer({mode = 'motivator', initialCase = 'quad', caption}) {
  const [kind, setKind] = useState(initialCase);
  const [nSlices, setNSlices] = useState(mode === 'integral' ? 12 : 6);
  const [focusIdx, setFocusIdx] = useState(3);

  const duration = 2.4;
  const {ref, t, play, playing} = useAnimation({duration, autoplay: mode === 'motivator'});
  const prog = stage(t, 0, duration);
  const activeCase = CASES[kind] ?? CASES.quad;
  const tau = mode === 'motivator' ? 3 * prog : 3;

  const n = mode === 'integral' && playing ? Math.max(4, Math.round(4 + 96 * prog)) : nSlices;
  const safeIdx = Math.min(focusIdx, n);
  const dt = 3 / n;
  const polygons = [];
  const segments = [];
  const points = [];
  const labels = [];

  if (mode === 'motivator') {
    if (tau > 0.02) {
      const curvePts = Array.from({length: 29}, (_, k) => {
        const x = (tau * k) / 28;
        return [x, activeCase.v(x)];
      });
      polygons.push({points: [[0, 0], ...curvePts, [tau, 0]], tone: 2});
    }
    const vy = activeCase.v(tau);
    segments.push({from: [tau, 0], to: [tau, vy], tone: 1, dashed: true});
    points.push({at: [tau, vy], tone: 1, label: `(${texNum(tau, 1)},\\ ${texNum(vy, 1)})`, dx: tau > 2.3 ? -54 : 10, dy: -12});
    if (tau > 2.5) labels.push({at: activeCase.labelAt, math: activeCase.labelMath, tone: 2});
  } else {
    let sum = 0;
    for (let i = 1; i <= n; i += 1) {
      const x0 = (i - 1) * dt;
      const x1 = i * dt;
      const h = x1 * x1;
      sum += h * dt;
      const isFocus = mode === 'sigma' && i === safeIdx;
      polygons.push({points: [[x0, 0], [x0, h], [x1, h], [x1, 0]], tone: isFocus ? 3 : 2});
      if (isFocus) {
        // t* fica acima e à esquerda do ponto, onde a curva passa por baixo;
        // perto do eixo vertical, sobe para cima dos primeiros degraus.
        points.push({at: [x1, h], tone: 3});
        labels.push(
          x1 >= 0.9
            ? {at: [x1, h], math: `t_{${i}}^* = ${texNum(x1, 2)}`, tone: 3, fontSize: 13, anchor: 'end', dx: -6, dy: -16}
            : {at: [0.1, 1.8], math: `t_{${i}}^* = ${texNum(x1, 2)}`, tone: 3, fontSize: 13, anchor: 'start'},
        );
        // A fatia é estreita demais para o rótulo: ele fica no canto livre,
        // abaixo da soma, ligado à fatia pela cor verde.
        labels.push({at: [0.8, 6.0], math: `f(t_{${i}}^*)\\Delta t`, tone: 3});
      }
    }
    labels.push({
      at: [0.85, 7.6],
      // Curto nos dois modos: com “n = 100 ⟹” na frente, o rótulo cobria o eixo.
      math: `S_{${n}} = ${texNum(sum, 3)}`,
      tone: 1,
    });
  }

  const rightSum = (27 * (n + 1) * (2 * n + 1)) / (6 * n * n);
  const tStar = safeIdx * dt;
  const sliceArea = tStar * tStar * dt;
  const carPos = activeCase.s(tau);
  const trackX = (m) => 36 + (m / 18) * 444;

  const defaultCaption = {
    motivator: 'A pista acima anima o carro de t = 0 s até t = 3 s, e o gráfico abaixo sombreia a área sob v(t). Compare retângulo, triângulo e curva.',
    sigma: 'A parábola v(t) = t² em [0, 3] fatiada em n retângulos pela direita. Escolha a fatia i para ver sua área na soma escrita com sigma.',
    integral: 'Quando n cresce, a largura Δt = 3/n encolhe, os degraus encostam na parábola e a soma de Riemann converge para a integral igual a 9.',
  }[mode];

  return (
    <div className={shared.wrapper} ref={ref} data-explorer={`reverse-speedometer-${mode}`}>
      {mode === 'motivator' && (
        <svg viewBox="0 0 520 70" role="img" aria-label="Pista do veículo nos primeiros 3 segundos" style={{width: '100%', height: 'auto', display: 'block', marginBottom: '0.4rem'}}>
          <line x1="36" y1="44" x2="480" y2="44" stroke="var(--mv-guide)" strokeWidth="3" />
          <line x1="36" y1="44" x2={trackX(carPos)} y2="44" stroke="var(--mv-tone-2)" strokeWidth="5" />
          {[0, 9, 18].map((mark) => (
            <g key={mark} transform={`translate(${trackX(mark)}, 44)`}>
              <line y1="-6" y2="6" stroke="var(--ifm-color-emphasis-700)" strokeWidth="1.5" />
              <text y="20" textAnchor="middle" fontSize="12" fill="var(--ifm-color-emphasis-800)">
                {mark === 9 && kind === 'quad' ? '? m' : `${mark} m`}
              </text>
            </g>
          ))}
          <g transform={`translate(${trackX(carPos)}, 32)`}>
            <rect x="-14" y="-10" width="28" height="12" rx="4" fill="var(--mv-tone-1)" />
            <circle cx="-8" cy="4" r="4" fill="var(--ifm-color-emphasis-900)" />
            <circle cx="8" cy="4" r="4" fill="var(--ifm-color-emphasis-900)" />
          </g>
          <text x="36" y="15" fontSize="12.5" fill="var(--ifm-font-color-base)">
            {`Tempo: t = ${ptNum(tau, 1)} s | Painel: v = ${ptNum(activeCase.v(tau), 1)} m/s | Posição: ${kind === 'quad' && tau > 2.8 ? 'área curva a calcular' : `${ptNum(carPos, 1)} m`}`}
          </text>
        </svg>
      )}

      <CartesianPlane
        xMin={-0.35}
        xMax={3.45}
        yMin={-0.9}
        yMax={9.8}
        xUnit={88}
        yUnit={22}
        xStep={1}
        yStep={3}
        polygons={polygons}
        segments={segments}
        points={points}
        labels={labels}
        functions={[{f: mode === 'motivator' ? activeCase.v : (x) => x * x, domain: [0, 3.2], tone: 1}]}
        axisLabels={['t\\text{ (s)}', 'v\\text{ (m/s)}']}
        caption={caption ?? defaultCaption}
      />

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        {mode === 'motivator' && (
          <>
            <p className={shared.formula}><Formula math={activeCase.formula} /></p>
            <p>{activeCase.note}</p>
          </>
        )}
        {mode === 'sigma' && (
          <>
            <p className={shared.formula}>
              <Formula math={`\\text{Fatia } i = ${safeIdx}: \\quad f(t_{${safeIdx}}^*) \\times \\Delta t = (${texNum(tStar, 2)})^2 \\times ${texNum(dt, 2)} = ${texNum(sliceArea, 4)}`} />
            </p>
            <p className={shared.formula}>
              <Formula math={`\\sum_{i=1}^{${n}} f(t_i^*)\\,\\Delta t = ${texNum(rightSum, 4)} \\quad \\xrightarrow{n \\to +\\infty} \\quad \\int_0^3 t^2\\,dt = 9`} />
            </p>
          </>
        )}
        {mode === 'integral' && (
          <>
            <p className={shared.formula}>
              <Formula math={`\\Delta t = \\frac{3}{${n}} = ${texNum(dt, 4)} \\implies \\sum_{i=1}^{${n}} (t_i^*)^2\\,\\Delta t = ${texNum(rightSum, 4)} \\;\\longrightarrow\\; \\int_0^3 t^2\\,dt = 9`} />
            </p>
            <p>
              Excesso sobre 9: <strong>{ptNum(rightSum - 9, 4)} m</strong>. Quando <Formula math="n \to +\infty" />, o excesso zera, o <Formula math="\sum" /> vira <Formula math="\int_0^3" /> e <Formula math="\Delta t" /> vira <Formula math="dt" />.
            </p>
          </>
        )}
      </div>

      {mode === 'sigma' && (
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>Fatia destacada: <strong>i = {safeIdx}</strong> de {n}</span>
            <input type="range" min={1} max={n} step={1} value={safeIdx} onChange={(e) => setFocusIdx(Number(e.target.value))} aria-label="Escolher a fatia i na soma de Riemann" />
          </label>
        </div>
      )}

      <div className={shared.buttons}>
        {mode === 'motivator' && (
          <>
            {Object.entries(CASES).map(([key, cfg]) => (
              <button key={key} type="button" aria-pressed={kind === key} onClick={() => { setKind(key); play(); }}>
                {cfg.button}
              </button>
            ))}
            <button type="button" onClick={() => play()} disabled={playing}>Repetir percurso</button>
          </>
        )}
        {mode === 'sigma' && [3, 6, 10].map((c) => (
          <button key={c} type="button" aria-pressed={nSlices === c} onClick={() => { setNSlices(c); setFocusIdx((cur) => Math.min(cur, c)); }}>
            n = {c} fatias
          </button>
        ))}
        {mode === 'integral' && (
          <>
            {[4, 12, 40, 100].map((c) => (
              <button key={c} type="button" disabled={playing} aria-pressed={!playing && nSlices === c} onClick={() => setNSlices(c)}>
                n = {c}
              </button>
            ))}
            <button type="button" disabled={playing} onClick={() => { setNSlices(100); play(); }}>
              Animar n crescendo até 100
            </button>
          </>
        )}
      </div>
    </div>
  );
}
