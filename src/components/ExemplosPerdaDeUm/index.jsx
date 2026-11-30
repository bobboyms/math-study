import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {HORAS, KWH, prever, tnum, pnum} from '../ExemplosRetaComBotao/aquecedor';

// A perda de um exemplo, na lição 1.2.
//
// À esquerda: os usos, a reta y_chapeu = w x e, no exemplo escolhido, o erro
// e_i = y_i - y_chapeu_i como segmento vertical verde. À direita: o gráfico da
// perda contra o erro, l = e², com o ponto (e_i, e_i²) do exemplo escolhido. Ao
// mexer em w, o erro muda à esquerda e o ponto anda sobre a parábola à
// direita: erro com sinal trocado dá a mesma perda, erro dobrado dá perda
// quatro vezes maior, e erro menor que 1 dá perda menor que o próprio erro.

const E_MAX = 5.5;

export default function ExemplosPerdaDeUm({initial = 3, initialW = 1.2, caption}) {
  const [i, setI] = useState(initial);
  const [w, setW] = useState(initialW);
  const k = i - 1;
  const x = HORAS[k];
  const y = KWH[k];
  const yp = prever(w, x);
  const e = y - yp;
  const l = e * e;

  const pointsL = HORAS.map((h, j) => ({
    at: [h, KWH[j]],
    tone: j === k ? 3 : 1,
    r: j === k ? 6 : 4.5,
    // o exemplo escolhido leva o rótulo e_i no lugar do número
    label: j === k ? undefined : String(j + 1),
    dx: -12,
    dy: -6,
    fontSize: 12,
  }));
  pointsL.push({at: [x, yp], tone: 2, open: true, r: 5});
  const segL = Math.abs(e) > 0.02 ? [{from: [x, yp], to: [x, y], tone: 3}] : [];
  // rótulo do erro do lado em que a reta se afasta: à esquerda quando o ponto
  // está acima da reta (ela sobe para a direita), à direita quando está abaixo
  const labL = [
    e >= 0
      ? {at: [x, (y + yp) / 2], math: `e_{${i}}`, tone: 3, dx: -9, anchor: 'end', fontSize: 14}
      : {at: [x, (y + yp) / 2], math: `e_{${i}}`, tone: 3, dx: 9, anchor: 'start', fontSize: 14},
  ];

  const cabe = Math.abs(e) <= E_MAX;
  const segR = cabe ? [{from: [e, 0], to: [e, l], muted: true, dashed: true}] : [];
  const ptsR = cabe ? [{at: [e, l], tone: 3, r: 6}] : [];

  return (
    <div className={shared.wrapper} data-explorer="exemplos-perda-de-um">
      <div className={shared.plots}>
        <CartesianPlane
          xMin={0}
          xMax={6}
          yMin={0}
          yMax={13}
          xUnit={44}
          yUnit={20}
          xStep={1}
          yStep={1}
          yLabelEvery={2}
          lines={[{m: w, n: 0, tone: 2}]}
          segments={segL}
          points={pointsL}
          labels={labL}
          axisLabels={['\\text{h}', '\\text{kWh}']}
        />
        <CartesianPlane
          xMin={-E_MAX}
          xMax={E_MAX}
          yMin={0}
          yMax={31}
          xUnit={34}
          yUnit={8.5}
          xStep={1}
          yStep={5}
          xLabelEvery={1}
          xTicks={[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((at) => ({at}))}
          functions={[{f: (u) => u * u, tone: 3}]}
          segments={segR}
          points={ptsR}
          labels={[{at: [3.6, 26], math: '\\ell = e^2', tone: 3, anchor: 'end'}]}
          axisLabels={['e', '\\ell']}
        />
      </div>
      <p className={shared.caption}>
        {caption ??
          'À esquerda, o erro do exemplo escolhido (verde): consumo medido menos previsão. À direita, a perda desse exemplo, o erro ao quadrado: o ponto verde anda sobre a parábola quando você muda w. Erros de sinais opostos e mesmo tamanho caem na mesma altura.'}
      </p>

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula
            math={`e_{${i}} = y_{${i}} - \\hat{y}_{${i}} = ${tnum(y)} - ${tnum(w)} \\times ${x} = ${tnum(e)}`}
          />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\ell_{${i}} = e_{${i}}^2 = ${e < -1e-9 ? `(${tnum(e)})` : tnum(e)}^2 = ${tnum(l, 4)}`} />
        </p>
        <p>
          {Math.abs(e) < 0.005
            ? 'Erro zero: a reta passa exatamente por este ponto, e a perda dele é zero.'
            : e > 0
              ? 'Erro positivo: o uso consumiu mais do que a reta prevê (ponto acima da reta).'
              : 'Erro negativo: o uso consumiu menos do que a reta prevê (ponto abaixo da reta).'}
          {Math.abs(e) > 0.005 && Math.abs(e) < 1 ? ' Como o erro tem tamanho menor que 1, a perda fica menor que o tamanho dele.' : ''}
          {cabe ? '' : ' Este erro passa de 5,5 e o ponto sai do gráfico da direita.'}
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Parâmetro: <strong>w = {pnum(w)}</strong> (kW)
          </span>
          <input
            type="range"
            min={0}
            max={2.5}
            step={0.05}
            value={w}
            onChange={(ev) => setW(Number(ev.target.value))}
            aria-label="Parâmetro w do modelo, em kW"
          />
        </label>
      </div>
      <div className={shared.buttons}>
        {HORAS.map((h, j) => (
          <button key={h} type="button" aria-pressed={j === k} onClick={() => setI(j + 1)}>
            {`exemplo ${j + 1}`}
          </button>
        ))}
      </div>
    </div>
  );
}
