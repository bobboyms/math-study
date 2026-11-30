import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {HORAS, KWH, W_MELHOR, prever, tnum, pnum} from '../ExemplosRetaComBotao/aquecedor';

// O problema do aquecedor resolvido, na lição 1.2.
//
// A reta treinada, y_chapeu = 1,5 x, sobre os cinco usos. A faixa azul clara
// marca as durações que foram medidas (de 1 a 5 horas). O deslizante escolhe
// a duração de um uso novo; a bolinha vazia é a previsão. Fora da faixa, o
// painel avisa que a conta sai, mas nenhum uso medido daquele tamanho a apoia.

const H_MIN = Math.min(...HORAS);
const H_MAX = Math.max(...HORAS);

export default function ExemplosPrevisao({initial = 6, caption}) {
  const [h, setH] = useState(initial);
  const yp = prever(W_MELHOR, h);
  const dentro = h >= H_MIN && h <= H_MAX;

  return (
    <div className={shared.wrapper} data-explorer="exemplos-previsao">
      <CartesianPlane
        xMin={0}
        xMax={10.5}
        yMin={0}
        yMax={16.5}
        xUnit={40}
        yUnit={19}
        xStep={1}
        yStep={1}
        yLabelEvery={2}
        polygons={[{points: [[H_MIN, 0], [H_MAX, 0], [H_MAX, 16.5], [H_MIN, 16.5]], tone: 1}]}
        lines={[{m: W_MELHOR, n: 0, tone: 2}]}
        segments={[
          {from: [h, 0], to: [h, yp], muted: true, dashed: true},
          {from: [0, yp], to: [h, yp], muted: true, dashed: true},
        ]}
        points={[
          ...HORAS.map((x, i) => ({at: [x, KWH[i]], tone: 1, r: 4.5})),
          {at: [h, yp], tone: 2, open: true, r: 6, label: `(${tnum(h)};\\ ${tnum(yp)})`, dx: h > 8 ? -42 : 40, dy: h > 8 ? -14 : 16},
        ]}
        labels={[
          {at: [3, 15.5], math: '\\text{usos medidos}', tone: 1, fontSize: 13},
          {at: [9.6, 14.4], math: '\\hat{y} = 1{,}5\\,x', tone: 2, anchor: 'end', dx: -10},
        ]}
        axisLabels={['\\text{h}', '\\text{kWh}']}
        caption={
          caption ??
          'A reta treinada, ŷ = 1,5x. A faixa azul clara vai de 1 a 5 horas: são as durações que a tomada mediu. Escolha a duração de um uso novo; a bolinha vazia é a previsão.'
        }
      />

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula math={`\\hat{y} = 1{,}5 \\times ${tnum(h)} = ${tnum(yp)}\\text{ kWh}`} />
        </p>
        <p>
          {dentro
            ? `${pnum(h)} horas está dentro da faixa medida (de 1 a 5 horas).`
            : h < H_MIN
              ? `${pnum(h)} hora está abaixo do menor uso medido (1 hora). A conta sai, mas nenhum uso tão curto foi medido.`
              : `${pnum(h)} horas está fora da faixa medida: ${pnum(h - H_MAX)} ${h - H_MAX === 1 ? 'hora' : 'horas'} além do uso mais longo (5 horas). A conta sai, mas só vale se o aquecedor continuar puxando a mesma potência por mais tempo, e nenhum uso medido confirma isso.`}
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Duração do uso novo: <strong>{pnum(h)} h</strong>
          </span>
          <input
            type="range"
            min={0.5}
            max={10}
            step={0.5}
            value={h}
            onChange={(e) => setH(Number(e.target.value))}
            aria-label="Duração do uso novo, em horas"
          />
        </label>
      </div>
    </div>
  );
}
