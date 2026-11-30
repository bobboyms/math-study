import React from 'react';
import CartesianPlane from '../CartesianPlane';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {HORAS, KWH} from '../ExemplosRetaComBotao/aquecedor';

// Problema motivador da lição 1.2 (Aprender com exemplos).
//
// Animação: a tomada registra os cinco usos do aquecedor, um de cada vez; cada
// uso vira um ponto (horas, kWh) que aparece no gráfico com o seu número. Por
// fim surge o tracejado vertical em 6 horas, com a pergunta: quantos kWh? O
// quadro final mostra os cinco pontos e a pergunta, sem resposta.

export default function ExemplosMedicoes({caption}) {
  const duration = 4.2;
  const {ref, t, play, playing} = useAnimation({duration});

  const points = [];
  HORAS.forEach((x, i) => {
    const s = stage(t, 0.3 + 0.55 * i, 0.75 + 0.55 * i);
    if (s <= 0) return;
    points.push({
      at: [x, KWH[i]],
      tone: 1,
      r: 5 * s,
      label: s > 0.9 ? String(i + 1) : undefined,
      dx: -12,
      dy: -6,
      fontSize: 12,
    });
  });

  const pergunta = stage(t, 3.2, 3.9);
  const segments = [];
  const labels = [];
  if (pergunta > 0) {
    segments.push({from: [6, 0], to: [6, 10.5 * pergunta], muted: true, dashed: true});
  }
  if (pergunta > 0.95) {
    labels.push({at: [6, 10.5], math: '6\\text{ h: quantos kWh?}', tone: 2, dy: -12, anchor: 'end', dx: 8});
  }

  return (
    <div className={shared.wrapper} data-explorer="exemplos-medicoes">
      <div ref={ref}>
        <CartesianPlane
          xMin={0}
          xMax={7}
          yMin={0}
          yMax={11}
          xUnit={58}
          yUnit={26}
          xStep={1}
          yStep={1}
          yLabelEvery={2}
          segments={segments}
          points={points}
          labels={labels}
          axisLabels={['\\text{h}', '\\text{kWh}']}
          caption={
            caption ??
            'Cada uso medido pela tomada é um ponto: horas de uso na horizontal, consumo em kWh na vertical. Os cinco pontos quase formam uma reta que sai da origem, mas não exatamente. O tracejado em 6 horas é a pergunta: nenhum uso tão longo foi medido.'
          }
        />
      </div>
      <div className={shared.buttons}>
        <button type="button" disabled={playing} onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
