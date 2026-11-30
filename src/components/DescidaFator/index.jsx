import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {caminho, FUNDO, numTex} from '../DescidaDados';

// Lição 1.3: nesta parábola, cada passo multiplica a distância ao fundo pelo
// mesmo fator r = 1 − 22η.
//
// Cada barra é d_k = w_k − 1,5 (a distância ao fundo, com sinal: abaixo do
// eixo quando w_k está à esquerda de 1,5). As barras vêm do laço da descida
// (`caminho`, DescidaDados), e não da fórmula r^k: o painel mostra que a razão
// entre duas barras vizinhas é sempre o mesmo número, e que esse número é
// 1 − 22η. Partida w_0 = 0, então d_0 = −1,5.

const K = 8;
const PRESETS = [
  {eta: 0.01, tex: '0{,}01'},
  {eta: 0.02, tex: '0{,}02'},
  {eta: 1 / 22, tex: '\\tfrac{1}{22}'},
  {eta: 0.08, tex: '0{,}08'},
  {eta: 1 / 11, tex: '\\tfrac{1}{11}'},
  {eta: 0.1, tex: '0{,}1'},
];

export default function DescidaFator({initial = 0.02, caption}) {
  const [eta, setEta] = useState(initial);
  const ws = caminho(eta, 0, K);
  const ds = ws.map((w) => w - FUNDO);
  const r = 1 - 22 * eta;
  const razao = Math.abs(ds[0]) > 1e-12 ? ds[1] / ds[0] : 0;

  // A barra do passo k fica em x = k + 1: em x = 0 ela cobriria o eixo
  // vertical e os números dele. O número de cada passo vai no alto, porque
  // embaixo do eixo as barras negativas cobririam a numeração.
  const barras = ds.map((d, k) => ({
    points: [[k + 0.68, 0], [k + 1.32, 0], [k + 1.32, d], [k + 0.68, d]],
    tone: d < 0 ? 2 : 3,
  }));
  const numeros = ds.map((d, k) => ({at: [k + 1, 1.82], math: `k = ${k}`, fontSize: 12}));

  const presetTex = PRESETS.find((p) => Math.abs(p.eta - eta) < 1e-9);
  const etaTex = presetTex ? presetTex.tex : numTex(eta, 3);
  let veredito;
  if (r >= 1 - 1e-9) veredito = 'η = 0 dá r = 1: o passo é zero, e w não sai do lugar.';
  else if (Math.abs(r) < 1e-9) veredito = 'r = 0: a primeira barra já é zero. A descida chega ao fundo em um passo.';
  else if (Math.abs(r) < 1) veredito = r > 0
    ? 'r está entre 0 e 1: cada barra é uma fração da anterior, do mesmo lado. As barras encolhem até sumir.'
    : 'r está entre −1 e 0: cada barra troca de lado e encolhe. A descida oscila e converge.';
  else if (Math.abs(r + 1) < 1e-9) veredito = 'r = −1: as barras trocam de lado e mantêm o tamanho. A descida não chega nem foge.';
  else veredito = 'r é menor que −1: cada barra troca de lado e cresce. A descida diverge.';

  return (
    <div className={shared.wrapper} data-explorer="descida-fator">
      <CartesianPlane
        xMin={-0.2} xMax={9.6} yMin={-1.7} yMax={2} xUnit={48} yUnit={66} xStep={1} yStep={0.5}
        xTicks={[]}
        yTicks={[-1.5, -1, -0.5, 0.5, 1, 1.5].map((v) => ({at: v, label: String(v).replace('.', '{,}')}))}
        axisLabels={['', 'w_k - 1{,}5']}
        polygons={barras}
        labels={numeros}
      />

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>Taxa de aprendizado: <Formula math={`\\eta = ${etaTex}`} /></span>
          <input type="range" min="0" max="0.1" step="0.001" value={eta} onChange={(e) => setEta(Number(e.target.value))} />
        </label>
      </div>

      <div className={shared.buttons}>
        {PRESETS.map((p) => (
          <button key={p.tex} type="button" onClick={() => setEta(p.eta)}>
            <Formula math={`\\eta = ${p.tex}`} />
          </button>
        ))}
      </div>

      <div className={shared.readout}>
        <div className={shared.formula}>
          <Formula math={`\\frac{w_1 - 1{,}5}{w_0 - 1{,}5} = \\frac{${numTex(ds[1], 4)}}{${numTex(ds[0], 4)}} = ${numTex(razao, 4)} \\qquad 1 - 22\\eta = ${numTex(r, 4)}`} />
        </div>
        <div className={shared.formula}>
          <Formula math={`w_k - 1{,}5:\\quad ${ds.slice(0, 4).map((d) => numTex(d, 4)).join(';\\ ')};\\ \\ldots`} />
        </div>
        <p className={shared.hint}>{veredito}</p>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
