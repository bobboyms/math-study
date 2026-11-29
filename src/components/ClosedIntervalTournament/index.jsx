import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

const cubic = (x) => x * x * x - 3 * x;
const cusp = (x) => 2 * Math.abs(x - 0.5) - 1;

const TOURNAMENT_CASES = [
  {
    button: '[−1,5; 2,5] (ponta vence)',
    formula: 'f(x) = x^3 - 3x \\text{ em } [-1{,}5;\\ 2{,}5]',
    fn: cubic, a: -1.5, b: 2.5, yMin: -4, yMax: 9.5, yUnit: 17, yStep: 2,
    candidates: [
      {x: -1.5, reason: 'ponta esquerda', verdict: 'mínimo local, não global', win: false, dx: -48, dy: -12},
      {x: -1, reason: "f'(−1) = 0", verdict: 'máximo local (perde para a ponta)', win: false, dy: -16},
      {x: 1, reason: "f'(1) = 0", verdict: 'mínimo local e global', win: true},
      {x: 2.5, reason: 'ponta direita', verdict: 'máximo global', win: true},
    ],
  },
  {
    button: '[−2; 1,5] (empate no mínimo)',
    formula: 'f(x) = x^3 - 3x \\text{ em } [-2;\\ 1{,}5]',
    fn: cubic, a: -2, b: 1.5, yMin: -4, yMax: 4.5, yUnit: 26, yStep: 2,
    candidates: [
      {x: -2, reason: 'ponta esquerda', verdict: 'mínimo global (empate)', win: true},
      {x: -1, reason: "f'(−1) = 0", verdict: 'máximo local e global', win: true},
      {x: 1, reason: "f'(1) = 0", verdict: 'mínimo local e global (empate)', win: true},
      {x: 1.5, reason: 'ponta direita', verdict: 'máximo local, não global', win: false, dx: 50, dy: 30},
    ],
  },
  {
    button: '[1,2; 2,5] (só pontas)',
    formula: 'f(x) = x^3 - 3x \\text{ em } [1{,}2;\\ 2{,}5]',
    fn: cubic, a: 1.2, b: 2.5, yMin: -4, yMax: 9.5, yUnit: 17, yStep: 2,
    candidates: [
      {x: 1.2, reason: 'ponta esquerda (críticos −1 e 1 fora)', verdict: 'mínimo global', win: true},
      {x: 2.5, reason: 'ponta direita', verdict: 'máximo global', win: true},
    ],
  },
  {
    button: 'Caso com bico [−1; 2,5]',
    formula: 'g(x) = 2\\lvert x - 0{,}5 \\rvert - 1 \\text{ em } [-1;\\ 2{,}5]',
    fn: cusp, a: -1, b: 2.5, yMin: -2.5, yMax: 4.5, yUnit: 30, yStep: 1,
    candidates: [
      {x: -1, reason: 'ponta esquerda', verdict: 'máximo local, não global', win: false, dx: -40, dy: 12},
      {x: 0.5, reason: "g'(0,5) não existe (bico)", verdict: 'mínimo local e global', win: true},
      {x: 2.5, reason: 'ponta direita', verdict: 'máximo global', win: true},
    ],
  },
];

const WEIERSTRASS_CASES = [
  {
    button: 'Contínua em [−1,5; 2,5]',
    formula: 'f(x) = x^3 - 3x \\text{ em } [-1{,}5;\\ 2{,}5]',
    note: 'Hipóteses cumpridas: contínua e intervalo fechado. O máximo (8,125) e o mínimo (−2) são atingidos.',
    xMin: -2.5, xMax: 3, yMin: -4, yMax: 9.5, yUnit: 17, yStep: 2, probeMin: -1.5, probeMax: 2.5,
    fn: cubic, fns: [{f: cubic, domain: [-1.5, 2.5], tone: 1}],
    pts: [
      {at: [1, -2], tone: 3, r: 5.5, label: '\\text{mín. } {-2}', dy: 18},
      {at: [2.5, 8.125], tone: 3, r: 5.5, label: '\\text{máx. } 8{,}125', dx: -44, dy: -14},
    ],
  },
  {
    button: 'Sem ponta: 1/x em ]0; 2,5]',
    formula: 'f(x) = \\frac{1}{x} \\text{ em } ]0;\\ 2{,}5]',
    note: 'Intervalo sem a ponta 0: aproxime x de 0 e veja f(x) superar qualquer teto. Não existe máximo global.',
    xMin: -0.5, xMax: 3, yMin: 0, yMax: 10, yUnit: 20, yStep: 2, probeMin: 0.1, probeMax: 2.5,
    fn: (x) => 1 / x, fns: [{f: (x) => 1 / x, domain: [0.08, 2.5], tone: 1}],
    pts: [{at: [2.5, 0.4], tone: 3, r: 5, label: '\\text{mín. } 0{,}4', dy: -16}],
  },
  {
    button: 'Com salto em [0; 2]',
    formula: 'f(x) = 3x \\text{ para } 0 \\le x < 2, \\quad f(2) = 1',
    note: 'Intervalo fechado, mas f pula em x = 2: chega perto de 6 sem nunca atingir 6. Não existe máximo global.',
    xMin: -0.5, xMax: 2.6, yMin: 0, yMax: 7, yUnit: 28, yStep: 2, probeMin: 0, probeMax: 2,
    fn: (x) => (x < 1.999 ? 3 * x : 1), fns: [{f: (x) => 3 * x, domain: [0, 1.99], tone: 1}],
    pts: [
      {at: [0, 0], tone: 3, r: 5, label: '\\text{mín. } 0', dx: 30, dy: 16},
      {at: [2, 6], tone: 2, open: true, r: 5.5, label: '(2,\\ 6)\\text{ aberto}', dx: -42, dy: -14},
      {at: [2, 1], tone: 1, r: 5.5, label: 'f(2) = 1', dx: -30, dy: 18},
    ],
  },
];

export default function ClosedIntervalTournament({mode = 'tournament', initialCase = 0, caption}) {
  const [idx, setIdx] = useState(initialCase);
  const [probe, setProbe] = useState(0.5);

  if (mode === 'weierstrass') {
    const item = WEIERSTRASS_CASES[idx] || WEIERSTRASS_CASES[0];
    const px = Math.min(item.probeMax, Math.max(item.probeMin, probe));
    const py = item.fn(px);
    return (
      <div className={shared.wrapper} data-explorer="closed-interval-weierstrass">
        <CartesianPlane
          xMin={item.xMin} xMax={item.xMax} yMin={item.yMin} yMax={item.yMax}
          xUnit={58} yUnit={item.yUnit} yStep={item.yStep} axisLabels={['x', 'f(x)']}
          functions={item.fns}
          segments={[{from: [px, 0], to: [px, Math.min(py, item.yMax)], dashed: true, tone: 2}]}
          points={[...item.pts, {at: [px, Math.min(py, item.yMax)], tone: 2, r: 5}]}
        />
        <div className={shared.controls}>
          <label className={shared.control}>
            <span>Testar entrada no intervalo: <Formula math={`x = ${mathNumber(px, 2)}, \\quad f(x) \\approx ${mathNumber(py, 2)}`} /></span>
            <input type="range" min={item.probeMin} max={item.probeMax} step="0.02" value={px} onChange={(e) => setProbe(Number(e.target.value))} />
          </label>
        </div>
        <div className={shared.readout}>
          <div className={shared.formula}><Formula math={item.formula} /></div>
          <p className={shared.hint}>{item.note}</p>
        </div>
        <div className={shared.buttons}>
          {WEIERSTRASS_CASES.map((c, i) => (
            <button key={c.button} type="button" onClick={() => { setIdx(i); setProbe((c.probeMin + c.probeMax) / 2); }}>{c.button}</button>
          ))}
        </div>
        {caption && <p className={shared.caption}>{caption}</p>}
      </div>
    );
  }

  const cur = TOURNAMENT_CASES[idx] || TOURNAMENT_CASES[0];
  const vals = cur.candidates.map((c) => cur.fn(c.x));
  const maxVal = Math.max(...vals);
  const minVal = Math.min(...vals);
  const cellPad = {padding: '0.35rem'};

  return (
    <div className={shared.wrapper} data-explorer="closed-interval-tournament">
      <CartesianPlane
        xMin={-2.8} xMax={3.1} yMin={cur.yMin} yMax={cur.yMax}
        xUnit={54} yUnit={cur.yUnit} yStep={cur.yStep} axisLabels={['x', 'f(x)']}
        functions={[
          {f: cur.fn, domain: [-2.7, 3.0], dashed: true, tone: 0},
          {f: cur.fn, domain: [cur.a, cur.b], tone: 1},
        ]}
        lines={[
          {x: cur.a, dashed: true, muted: true},
          {x: cur.b, dashed: true, muted: true},
          {m: 0, n: maxVal, dashed: true, tone: 3},
          {m: 0, n: minVal, dashed: true, tone: 3},
        ]}
        points={cur.candidates.map((c) => {
          const y = cur.fn(c.x);
          return {
            at: [c.x, y], tone: c.win ? 3 : 2, r: c.win ? 6 : 4.5,
            label: `(${mathNumber(c.x, 1)};\\ ${mathNumber(y, 3)})`,
            dx: c.dx ?? (c.x > 1.8 ? -36 : c.x < -1.3 ? -44 : 0),
            dy: c.dy ?? (y >= (maxVal + minVal) / 2 ? -16 : 18),
          };
        })}
      />

      <div className={shared.readout}>
        <div className={shared.formula}><Formula math={cur.formula} /></div>
        <div style={{overflowX: 'auto'}}>
          <table style={{width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem'}}>
            <thead>
              <tr>
                <th style={{...cellPad, textAlign: 'left'}}><Formula math="x" /></th>
                <th style={{...cellPad, textAlign: 'left'}}>Por que é candidato</th>
                <th style={{...cellPad, textAlign: 'right'}}>Valor</th>
                <th style={{...cellPad, textAlign: 'left'}}>Veredicto no recorte</th>
              </tr>
            </thead>
            <tbody>
              {cur.candidates.map((c) => (
                <tr key={c.x} style={{borderTop: '1px solid var(--ifm-color-emphasis-300)', fontWeight: c.win ? 600 : 400, color: c.win ? 'var(--mv-tone-3)' : 'inherit'}}>
                  <td style={cellPad}><Formula math={mathNumber(c.x, 2)} /></td>
                  <td style={cellPad}>{c.reason}</td>
                  <td style={{...cellPad, textAlign: 'right'}}><Formula math={mathNumber(cur.fn(c.x), 3)} /></td>
                  <td style={cellPad}>{c.verdict}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={shared.buttons}>
        {TOURNAMENT_CASES.map((c, i) => (
          <button key={c.button} type="button" onClick={() => setIdx(i)}>{c.button}</button>
        ))}
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
