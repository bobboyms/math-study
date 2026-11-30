import React from 'react';
import CartesianPlane from '../CartesianPlane';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {HORAS, KWH, W_MELHOR, risco, curvaEmSegmentos, tnum, pnum} from '../ExemplosRetaComBotao/aquecedor';

// Na lição 1.2: cada perda, vista como função de w, é uma parábola, e a média
// das cinco também é.
//
// Animação: as cinco perdas l_i(w) = (y_i - w x_i)² aparecem uma de cada vez,
// em cinza, desenhadas da esquerda para a direita. Cada uma toca o zero em
// w = y_i / x_i (o w que acerta aquele uso em cheio) e é mais fechada quanto
// maior x_i, porque o coeficiente de w² é x_i². Por último, a média das cinco,
// L(w), em laranja, com o fundo em w = 1,5. O quadro final mostra as seis
// curvas.

const A = 1.1;
const B = 1.9;
const Y_MAX = 1.2;

const perdaDe = (i) => (w) => (KWH[i] - w * HORAS[i]) ** 2;

// Só as duas pontas levam rótulo: l_1 (a mais aberta, uso de 1 hora) na borda
// direita, e l_5 (a mais fechada, uso de 5 horas) onde ela sai pelo topo. As
// três do meio se cruzam com a média perto do topo, e rótulos ali se
// sobrepõem.
function lugarDoRotulo(i) {
  if (i === 0) return {at: [B, perdaDe(0)(B)], dx: -6, dy: -14, anchor: 'end'};
  if (i === 4) return {at: [KWH[4] / HORAS[4] + Math.sqrt(Y_MAX - 0.1) / HORAS[4], Y_MAX - 0.1], dx: 8, dy: 4, anchor: 'start'};
  return null;
}

export default function ExemplosMediaDeParabolas({caption}) {
  const duration = 4.4;
  const {ref, t, play, playing} = useAnimation({duration});

  const segments = [];
  const labels = [];
  HORAS.forEach((x, i) => {
    const s = stage(t, 0.2 + 0.5 * i, 0.7 + 0.5 * i);
    if (s <= 0) return;
    segments.push(
      ...curvaEmSegmentos(perdaDe(i), A, A + (B - A) * s, {passos: Math.max(2, Math.round(120 * s)), yMin: 0, yMax: Y_MAX, muted: true}),
    );
    const lugar = lugarDoRotulo(i);
    if (s > 0.98 && lugar) labels.push({math: `\\ell_{${i + 1}}`, fontSize: 14, ...lugar});
  });

  const media = stage(t, 2.9, 4.0);
  const functions = media > 0 ? [{f: risco, tone: 2, domain: [A, A + (B - A) * media]}] : [];
  const points = [];
  if (media > 0.98) {
    // o fundo da média: ponto, tracejado vertical até o topo e o rótulo lá em
    // cima, longe do emaranhado de curvas perto do eixo
    points.push({at: [W_MELHOR, risco(W_MELHOR)], tone: 2, r: 6});
    segments.push({from: [W_MELHOR, risco(W_MELHOR)], to: [W_MELHOR, Y_MAX], tone: 2, dashed: true});
    labels.push({at: [W_MELHOR, Y_MAX], math: `w = ${tnum(W_MELHOR)}`, tone: 2, dy: -14, fontSize: 14});
    labels.push({at: [1.5 - Math.sqrt((Y_MAX - 0.1 - risco(W_MELHOR)) / 11), Y_MAX - 0.1], math: 'L(w)', tone: 2, dx: -8, anchor: 'end', fontSize: 14});
  }

  return (
    <div className={shared.wrapper} data-explorer="exemplos-media-de-parabolas">
      <div ref={ref}>
        <CartesianPlane
          xMin={A}
          xMax={B}
          yMin={0}
          yMax={Y_MAX}
          xUnit={520}
          yUnit={250}
          xStep={0.1}
          yStep={0.2}
          functions={functions}
          segments={segments}
          points={points}
          labels={labels}
          axisLabels={['w', '\\text{perda}']}
          caption={
            caption ??
            'Em cinza, a perda de cada uso como função de w. Cada parábola toca o zero no w que acerta aquele uso em cheio, e é mais fechada quanto mais longo o uso: ℓ₁ (1 hora) é a mais aberta, ℓ₅ (5 horas) a mais fechada, e as outras três ficam entre elas. Em laranja, a média das cinco: o risco empírico L(w), com o fundo em w = 1,5.'
          }
        />
      </div>

      <table>
        <thead>
          <tr>
            <th>uso</th>
            <th>fundo da parábola (y ÷ x)</th>
            <th>coeficiente de w² (x²)</th>
          </tr>
        </thead>
        <tbody>
          {HORAS.map((x, i) => (
            <tr key={x}>
              <td>{i + 1}</td>
              <td>{pnum(KWH[i] / x, 3)}</td>
              <td>{x * x}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className={shared.buttons}>
        <button type="button" disabled={playing} onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
