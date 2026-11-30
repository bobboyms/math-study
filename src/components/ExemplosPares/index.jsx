import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {HORAS, KWH, tnum, pnum} from '../ExemplosRetaComBotao/aquecedor';

// Os dados da lição 1.2 como pares (x_i, y_i).
//
// Botões escolhem o exemplo i. O ponto escolhido fica laranja, com os
// tracejados até os dois eixos: o horizontal mede x_i (as horas), o vertical
// mede y_i (o consumo). O painel escreve o par na notação da lição e a posição
// do mesmo exemplo nos arrays do NumPy, que começam em 0.

export default function ExemplosPares({initial = 3, caption}) {
  const [i, setI] = useState(initial);
  const k = i - 1;
  const x = HORAS[k];
  const y = KWH[k];

  const points = HORAS.map((h, j) => ({
    at: [h, KWH[j]],
    tone: j === k ? 2 : 1,
    r: j === k ? 7 : 5,
    label: String(j + 1),
    dx: -12,
    dy: -6,
    fontSize: 12,
  }));

  const segments = [
    {from: [x, 0], to: [x, y], muted: true, dashed: true},
    {from: [0, y], to: [x, y], muted: true, dashed: true},
  ];
  const labels = [
    {at: [x / 2, y], math: `x_{${i}} = ${tnum(x)}`, tone: 2, dy: -14, fontSize: 14},
    {at: [x, y / 2], math: `y_{${i}} = ${tnum(y)}`, tone: 2, dx: 10, anchor: 'start', fontSize: 14},
  ];

  return (
    <div className={shared.wrapper} data-explorer="exemplos-pares">
      <CartesianPlane
        xMin={0}
        xMax={6}
        yMin={0}
        yMax={8.5}
        xUnit={66}
        yUnit={32}
        xStep={1}
        yStep={1}
        segments={segments}
        points={points}
        labels={labels}
        axisLabels={['\\text{h}', '\\text{kWh}']}
        caption={
          caption ??
          'Escolha um exemplo. O tracejado horizontal vai do eixo vertical até o ponto e mede as horas (x); o vertical vai do eixo horizontal até o ponto e mede o consumo (y). Os dois números juntos são um exemplo.'
        }
      />

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula math={`\\text{exemplo } i = ${i}: \\quad (x_{${i}},\\ y_{${i}}) = (${tnum(x)};\\ ${tnum(y)})`} />
        </p>
        <p>
          O uso {i} durou {pnum(x)} {x === 1 ? 'hora' : 'horas'} e consumiu {pnum(y)} kWh. No NumPy, o mesmo exemplo está
          na posição {k}: <code>x[{k}]</code> vale {pnum(x)} e <code>y[{k}]</code> vale {pnum(y)}.
        </p>
      </div>

      <div className={shared.buttons}>
        {HORAS.map((h, j) => (
          <button key={h} type="button" aria-pressed={j === k} onClick={() => setI(j + 1)}>
            {`i = ${j + 1}`}
          </button>
        ))}
      </div>
    </div>
  );
}
