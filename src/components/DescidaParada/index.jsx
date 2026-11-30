import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {derivada, caminho, FUNDO, num, numTex} from '../DescidaDados';

// Lição 1.3: quando parar. Um critério escolhido por quem treina.
//
// Eixo vertical em escala logarítmica de base 10: cada linha da malha é 10
// vezes menor que a de cima. Cada ponto é o tamanho da derivada |L'(w_k)| no
// passo k, com η = 0,02 e w_0 = 0 (calculado com `caminho` e `derivada`, de
// DescidaDados). Como |L'(w_k)| = 33 × 0,56^k, os pontos caem numa reta. O
// aluno escolhe a tolerância; a figura marca o primeiro passo em que
// |L'(w_k)| fica abaixo dela, que é onde o laço `descer_ate_parar` da lição
// para. Conferido com Python: tolerância 0,001 para em k = 18.

const ETA = 0.02;
const N = 32;
const ws = caminho(ETA, 0, N);
const logs = ws.map((w) => Math.log10(Math.abs(derivada(w))));
// O CartesianPlane desenha o eixo x na altura y = 0. Para ele ficar embaixo
// do gráfico (e não no meio, na linha do 1), tudo sobe 7,3 no desenho: a
// altura desenhada é log10 |L'| + 7,3, e os rótulos dizem o valor de verdade.
const SOBE = 7.3;

const yTicks = [];
for (let n = -7; n <= 2; n += 1) yTicks.push({at: n + SOBE, label: n === 0 ? '1' : n === 1 ? '10' : `10^{${n}}`});

export default function DescidaParada({initial = -3, caption}) {
  const [expo, setExpo] = useState(initial);
  const tol = 10 ** expo;
  const kPara = logs.findIndex((v) => v < expo);
  const tolTex = expo === 0 ? '1' : `10^{${expo}}`;

  const pontos = logs.map((v, k) => ({
    at: [k, v + SOBE],
    tone: k === kPara ? 2 : 1,
    r: k === kPara ? 6 : 3,
  }));

  return (
    <div className={shared.wrapper} data-explorer="descida-parada">
      <CartesianPlane
        xMin={-0.5} xMax={33} yMin={0} yMax={9.5} xUnit={15} yUnit={26} xStep={5} yStep={1} padding={52}
        yTicks={yTicks}
        axisLabels={['k', "\\lvert L'(w_k) \\rvert"]}
        lines={[
          {m: 0, n: expo + SOBE, tone: 2, dashed: true},
          ...(kPara >= 0 ? [{x: kPara, tone: 2, dashed: true}] : []),
        ]}
        points={pontos}
        labels={[{at: [32.5, expo + SOBE], math: `\\text{tolerância } ${tolTex}`, tone: 2, fontSize: 12, dy: -12, anchor: 'end'}]}
      />

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>Tolerância: <Formula math={`${tolTex} = ${numTex(tol, 7)}`} /></span>
          <input type="range" min="-6" max="-1" step="1" value={expo} onChange={(e) => setExpo(Number(e.target.value))} />
        </label>
      </div>

      <div className={shared.readout}>
        <div className={shared.formula}>
          <Formula math={`\\lvert L'(w_{${kPara}}) \\rvert = ${numTex(Math.abs(derivada(ws[kPara])), 7)} < ${numTex(tol, 7)}, \\quad w_{${kPara}} = ${numTex(ws[kPara], 8)}`} />
        </div>
        <p className={shared.hint}>
          {`O laço para no passo ${kPara}. Ali w está a ${num(Math.abs(ws[kPara] - FUNDO), 9)} do fundo. Cada tolerância 10 vezes menor custa uns 4 passos a mais: a reta desce uma linha da malha a cada 4 passos.`}
        </p>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
