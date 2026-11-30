import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {W_MELHOR, risco, tnum, pnum} from '../ExemplosRetaComBotao/aquecedor';

// Procurar o melhor w numa grade, na lição 1.2.
//
// O gráfico de L(w) em laranja claro e, sobre ele, os pontos de uma grade de
// n valores de w igualmente espaçados entre 0 e 2,5 (como np.linspace(0, 2.5,
// n)). O menor dos pontos da grade fica verde; o fundo de verdade da parábola,
// em w = 1,5, fica marcado com uma bolinha vazia. O deslizante muda n: a
// grade só acha o fundo exato quando 1,5 cai num dos pontos dela.

const A = 0;
const B = 2.5;

export default function ExemplosGrade({initial = 8, caption}) {
  const [n, setN] = useState(initial);
  const grade = Array.from({length: n}, (_, k) => A + ((B - A) * k) / (n - 1));
  const valores = grade.map((w) => risco(w));
  let melhor = 0;
  valores.forEach((v, k) => {
    if (v < valores[melhor]) melhor = k;
  });
  const wg = grade[melhor];
  const acertou = Math.abs(wg - W_MELHOR) < 1e-9;

  const points = grade.map((w, k) => ({at: [w, valores[k]], tone: k === melhor ? 3 : 1, r: k === melhor ? 6 : 4}));
  points.push({at: [W_MELHOR, risco(W_MELHOR)], tone: 2, open: true, r: 7});

  return (
    <div className={shared.wrapper} data-explorer="exemplos-grade">
      <CartesianPlane
        xMin={A}
        xMax={B + 0.15}
        yMin={0}
        yMax={26}
        xUnit={160}
        yUnit={11}
        xStep={0.5}
        yStep={5}
        functions={[{f: risco, tone: 2, dashed: true}]}
        points={points}
        axisLabels={['w', 'L(w)']}
        caption={
          caption ??
          'Os pontos azuis são os valores de w da grade, cada um com o seu L(w). O verde é o menor deles. A bolinha vazia laranja é o fundo de verdade da parábola, em w = 1,5. Com muitos pontos, o verde fica perto do fundo; mas acrescentar um ponto pode afastá-lo (de 6 para 7 pontos, por exemplo).'
        }
      />

      <div className={shared.readout} aria-live="polite" aria-atomic="true">
        <p className={shared.formula}>
          <Formula
            math={`\\text{melhor da grade: } w = ${tnum(wg, 4)},\\ L = ${tnum(valores[melhor], 4)} \\qquad \\text{fundo: } w = 1{,}5,\\ L = 0{,}022`}
          />
        </p>
        <p>
          Espaço entre dois pontos da grade: {pnum(B / (n - 1), 4)}.{' '}
          {acertou
            ? 'Com esta grade, o 1,5 é um dos pontos testados, e a busca acha o fundo exato.'
            : 'O 1,5 não está entre os pontos testados: a grade acha o melhor dos pontos que testou, e não o fundo.'}
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Número de pontos da grade: <strong>n = {n}</strong>
          </span>
          <input
            type="range"
            min={2}
            max={30}
            step={1}
            value={n}
            onChange={(e) => setN(Number(e.target.value))}
            aria-label="Número de pontos da grade"
          />
        </label>
      </div>
    </div>
  );
}
