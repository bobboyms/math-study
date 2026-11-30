import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {perda, derivada, FUNDO, num, numTex, recortar} from '../DescidaDados';

const JANELA = [-0.5, 3.5, 0, 46];

// Lição 1.3: o sinal de L'(w) diz para que lado a perda desce.
//
// O aluno arrasta w sobre a parábola L(w) = 11w² − 33w + 24,772 (calculada a
// partir dos dados do aquecedor, em DescidaDados). A figura mostra a reta
// tangente no ponto, com uma ponta de seta no lado em que a perda diminui,
// que é o lado contrário ao sinal de L'(w).

export default function DescidaLadoDoPasso({initial = 0.5, caption}) {
  const [w, setW] = useState(initial);
  const L = perda(w);
  const d = derivada(w);
  const plano = Math.abs(d) < 1e-9;
  const tom = plano ? 1 : d < 0 ? 2 : 3;
  const lado = plano ? 0 : d < 0 ? 1 : -1;

  // Trecho da tangente: largura fixa em w, recortada pela janela do gráfico.
  const dw = 0.45;
  // A tangente vira uma seta que sai do ponto e aponta para o lado que desce
  // (o lado contrário ao sinal de L'(w)); o trecho do outro lado fica liso.
  const atras = plano ? null : recortar([w, L], [w - dw * lado, L - d * dw * lado], JANELA);
  const frente = plano
    ? recortar([w - dw, L], [w + dw, L], JANELA)
    : recortar([w, L], [w + dw * lado, L + d * dw * lado], JANELA);
  const tangente = [
    ...(atras ? [{from: atras[0], to: atras[1], tone: tom}] : []),
    ...(frente ? [{from: frente[0], to: frente[1], tone: tom, arrow: !plano}] : []),
  ];
  const wTex = w < 0 ? `(${numTex(w, 2)})` : numTex(w, 2);

  let leitura;
  if (plano) {
    leitura = 'L′(w) = 0: a tangente é horizontal. Nenhum lado desce; este é o fundo.';
  } else if (d < 0) {
    leitura = `L′(w) = ${num(d, 2)} é negativa: a tangente desce para a direita. Aumentar w diminui a perda.`;
  } else {
    leitura = `L′(w) = ${num(d, 2)} é positiva: a tangente sobe para a direita, então desce para a esquerda. Diminuir w diminui a perda.`;
  }

  return (
    <div className={shared.wrapper} data-explorer="descida-lado-do-passo">
      <CartesianPlane
        xMin={-0.5} xMax={3.5} yMin={0} yMax={46} xUnit={95} yUnit={5.6} xStep={0.5} yStep={10}
        axisLabels={['w', 'L(w)']}
        functions={[{f: perda, domain: [-0.5, 3.5], tone: 1}]}
        segments={tangente}
        points={[
          {at: [FUNDO, perda(FUNDO)], tone: 1, r: 4.5, label: '\\text{fundo}', dy: -16},
          {at: [w, L], tone: tom, r: 6},
        ]}
      />

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>Arraste o peso: <Formula math={`w = ${numTex(w, 2)}`} /></span>
          <input type="range" min="-0.5" max="3.5" step="0.05" value={w} onChange={(e) => setW(Number(e.target.value))} />
        </label>
      </div>

      <div className={shared.readout}>
        <div className={shared.formula}>
          <Formula math={`L'(w) = 22w - 33 = 22 \\times ${wTex} - 33 = ${numTex(d, 2)}`} />
        </div>
        <p className={shared.hint}>{leitura}</p>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
