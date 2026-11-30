import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {HORAS, KWH, W_MELHOR, treinar, somaXY, somaXX, tnum, pnum} from '../ExemplosRetaComBotao/aquecedor';

// Experimento da lição 1.2: um uso medido errado.
//
// Os botões escolhem qual uso foi medido errado; o deslizante dá o consumo
// registrado para ele. A reta cinza tracejada é a treinada com os dados certos
// (w = 1,5); a laranja é a treinada com o dado errado, pela fórmula
// w = soma x y / soma x². A bolinha vazia cinza marca o valor certo do uso
// alterado, e o ponto verde, o valor registrado. O painel refaz a conta e a
// previsão para 6 horas.

export default function ExemplosDadoErrado({initialUse = 5, initialValue = 15, caption}) {
  const [i, setI] = useState(initialUse);
  const [v, setV] = useState(initialValue);
  const k = i - 1;
  const ys = KWH.map((y, j) => (j === k ? v : y));
  const w = treinar(HORAS, ys);
  const sxy = somaXY(HORAS, ys);
  const mudou = Math.abs(v - KWH[k]) > 1e-9;

  const points = HORAS.map((x, j) => ({
    at: [x, ys[j]],
    tone: j === k ? 3 : 1,
    r: j === k ? 6 : 4.5,
    label: String(j + 1),
    dx: -12,
    dy: -6,
    fontSize: 12,
  }));
  if (mudou) points.push({at: [HORAS[k], KWH[k]], tone: 0, open: true, r: 5});

  return (
    <div className={shared.wrapper} data-explorer="exemplos-dado-errado">
      <CartesianPlane
        xMin={0}
        xMax={6.5}
        yMin={0}
        yMax={17}
        xUnit={62}
        yUnit={18}
        xStep={1}
        yStep={1}
        yLabelEvery={2}
        lines={[
          {m: W_MELHOR, n: 0, muted: true, dashed: true},
          {m: w, n: 0, tone: 2},
        ]}
        points={points}
        labels={[{at: [3, 3 * w], math: `\\hat{y} = ${tnum(w, 3)}\\,x`, tone: 2, anchor: 'end', dx: -12, dy: -12}]}
        axisLabels={['\\text{h}', '\\text{kWh}']}
        caption={
          caption ??
          'O ponto verde é o uso com o consumo registrado no deslizante; a bolinha vazia marca o valor certo. Tracejada, a reta treinada com os dados certos (ŷ = 1,5x); em laranja, a reta treinada com o dado errado.'
        }
      />

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula
            math={`w = \\frac{\\sum x_i y_i}{\\sum x_i^2} = \\frac{${tnum(sxy, 2)}}{${somaXX()}} = ${tnum(w, 4)}`}
          />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\text{previsão para 6 h: } ${tnum(w, 4)} \\times 6 = ${tnum(6 * w, 2)}\\text{ kWh}`} />
        </p>
        <p>Com os dados certos, a previsão era 9 kWh.</p>
        <p>
          No numerador, o consumo do uso {i} entra multiplicado pelas horas dele, {HORAS[k]}. Por isso cada kWh a mais
          registrado nesse uso aumenta o numerador em {HORAS[k]} e o w em {pnum(HORAS[k] / somaXX(), 4)}.
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Consumo registrado no uso {i}: <strong>{pnum(v, 1)} kWh</strong> (o certo é {pnum(KWH[k])})
          </span>
          <input
            type="range"
            min={0}
            max={16}
            step={0.1}
            value={v}
            onChange={(e) => setV(Number(e.target.value))}
            aria-label={`Consumo registrado no uso ${i}, em kWh`}
          />
        </label>
      </div>
      <div className={shared.buttons}>
        {HORAS.map((x, j) => (
          <button
            key={x}
            type="button"
            aria-pressed={j === k}
            onClick={() => {
              setI(j + 1);
              setV(15);
            }}
          >
            {`erro no uso ${j + 1}`}
          </button>
        ))}
        <button type="button" onClick={() => setV(KWH[k])}>
          Voltar ao valor certo
        </button>
      </div>
    </div>
  );
}
