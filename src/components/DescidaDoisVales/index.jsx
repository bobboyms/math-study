import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {caminho, num, numTex} from '../DescidaDados';

// Lição 1.3: numa perda com dois vales, a descida para no vale de onde partiu.
//
// f(w) = w⁴ − 4w² + w + 6 é uma perda inventada, só para ver o fenômeno.
// f'(w) = 4w³ − 8w + 1 zera em w ≈ −1,473 (vale fundo, f ≈ 0,556),
// w ≈ 0,126 (o topo do morro entre os dois, f ≈ 6,063) e w ≈ 1,347 (vale
// raso, f ≈ 3,381); raízes conferidas com numpy.roots. A descida usa η = 0,02
// e 300 passos; o aluno escolhe o ponto de partida w_0.

const f = (w) => w ** 4 - 4 * w ** 2 + w + 6;
const df = (w) => 4 * w ** 3 - 8 * w + 1;
const ETA = 0.02;
const VALE_FUNDO = [-1.473, 0.556];
const VALE_RASO = [1.347, 3.381];

export default function DescidaDoisVales({initial = 1.8, caption}) {
  const [w0, setW0] = useState(initial);
  const ws = caminho(ETA, w0, 300, df);
  const fim = ws[ws.length - 1];
  const noFundo = fim < 0;
  const mostrados = ws.slice(0, 14);

  return (
    <div className={shared.wrapper} data-explorer="descida-dois-vales">
      <CartesianPlane
        xMin={-2.2} xMax={2.2} yMin={0} yMax={13} xUnit={95} yUnit={20} xStep={0.5} yStep={2}
        axisLabels={['w', 'f(w)']}
        functions={[{f, domain: [-2.2, 2.2], tone: 1}]}
        points={[
          {at: VALE_FUNDO, tone: 3, r: 4.5, label: '\\text{vale fundo}', dy: -20},
          {at: VALE_RASO, tone: 3, r: 4.5, label: '\\text{vale raso}', dy: 22},
          ...mostrados.map((w, k) => ({at: [w, f(w)], tone: 2, r: k === 0 ? 6 : 3.5})),
          {at: [fim, f(fim)], tone: 2, r: 6},
        ]}
        labels={[{at: [w0, f(w0)], math: 'w_0', tone: 2, fontSize: 13, dy: -18}]}
      />

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>Ponto de partida: <Formula math={`w_0 = ${numTex(w0, 2)}`} /></span>
          <input type="range" min="-2" max="2" step="0.05" value={w0} onChange={(e) => setW0(Number(e.target.value))} />
        </label>
      </div>

      <div className={shared.readout}>
        <div className={shared.formula}>
          <Formula math={`f'(w) = 4w^3 - 8w + 1, \\quad \\eta = 0{,}02, \\quad w_{300} = ${numTex(fim, 3)}, \\quad f(w_{300}) = ${numTex(f(fim), 3)}`} />
        </div>
        <p className={shared.hint}>
          {noFundo
            ? `Partindo de ${num(w0, 2)}, a descida chega ao vale fundo, o menor valor de f.`
            : `Partindo de ${num(w0, 2)}, a descida para no vale raso: perto dali f′ fica quase zero, e os passos encolhem até quase parar. O vale fundo, com f ≈ 0,556, fica do outro lado do morro, e a descida nunca o vê.`}
        </p>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
