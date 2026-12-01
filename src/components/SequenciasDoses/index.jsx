import React from 'react';
import CartesianPlane from '../CartesianPlane';
import shared from '../mathviz/explorer.module.css';
import useAnimation from '../mathviz/useAnimation';

// Lição 9.52: o remédio que se acumula com doses repetidas.
//
// Dose de 200 mg a cada 6 horas; a meia-vida é de 6 horas, então entre duas
// doses o corpo elimina metade (r = 1/2). A quantidade no corpo logo depois da
// dose n é a_n, com a_1 = 200 e a_{n+1} = a_n / 2 + 200: 200, 300, 350, 375...
// Entre as doses, a curva cai como a exponencial da 6.3, a_n × 2^(−s/6).
//
// A animação desenha o tempo passando: a curva cai, a dose seguinte dá o
// salto, e cada pico ganha um ponto (os termos a_n). Com `equilibrio`, o
// quadro final mostra as retas tracejadas de 400 mg (picos) e 200 mg (logo
// antes de cada dose). Os números batem com $AG/fatos.md e com a 9.53.

const DOSE = 200;
const PERIODO = 6;

export function termosDose(n) {
  const a = [DOSE];
  for (let k = 1; k < n; k += 1) a.push(a[k - 1] / 2 + DOSE);
  return a;
}

export default function SequenciasDoses({
  doses = 4,
  equilibrio = false,
  rotulos = 4,
  explorer = 'sequencias-doses',
  caption,
}) {
  const duracao = Math.min(5, 0.8 * doses + 0.6);
  const {ref, t, play} = useAnimation({duration: duracao});
  const a = termosDose(doses);
  const tMax = PERIODO * doses;
  const T = (t / duracao) * tMax;

  const functions = [];
  const segments = [];
  const points = [];
  a.forEach((pico, i) => {
    const inicio = PERIODO * i;
    if (T < inicio - 1e-9) return;
    const fim = Math.min(inicio + PERIODO, T);
    if (fim > inicio + 1e-6) {
      functions.push({
        f: (s) => pico * 2 ** (-(s - inicio) / PERIODO),
        domain: [inicio, fim],
        tone: 1,
      });
    }
    const antes = i === 0 ? 0 : a[i - 1] / 2;
    segments.push({from: [inicio, antes], to: [inicio, pico], tone: 1});
    points.push({
      at: [inicio, pico],
      tone: 2,
      r: 5,
      label: i < rotulos ? `a_${i + 1}` : undefined,
      dx: i === 0 ? 14 : 0,
      dy: -16,
    });
  });

  const lines = equilibrio
    ? [
        {m: 0, n: 400, tone: 3, dashed: true},
        {m: 0, n: 200, muted: true, dashed: true},
      ]
    : [];
  const folga = equilibrio ? 6 : 2;
  const labels = equilibrio
    ? [
        {at: [tMax + folga - 0.5, 400], math: '400', tone: 3, anchor: 'end', dy: -12, fontSize: 13},
        {at: [tMax + folga - 0.5, 200], math: '200', anchor: 'end', dy: -12, fontSize: 13},
      ]
    : [];

  const xUnit = 520 / (tMax + folga + 1);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <div ref={ref}>
        <CartesianPlane
          xMin={0}
          xMax={tMax + folga}
          yMin={0}
          yMax={460}
          xUnit={xUnit}
          yUnit={0.56}
          xStep={PERIODO}
          yStep={100}
          xLabelEvery={doses > 6 ? 2 : 1}
          axisLabels={['t\\ (\\text{h})', '\\text{mg}']}
          functions={functions}
          segments={segments}
          points={points}
          lines={lines}
          labels={labels}
        />
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
