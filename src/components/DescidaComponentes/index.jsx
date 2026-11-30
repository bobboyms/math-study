import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// Lição 9.41 (Descida do gradiente): na perda do aquecedor com dois
// parâmetros, L(w, b) = 11w² + 6wb + b² − 33w − 9,04b + 24,772, a descida a
// partir da origem, vista nas duas direções dos autovetores da hessiana
// H = [[22, 6], [6, 2]].
//
// O componente roda o laço de verdade, p_{k+1} = p_k − η ∇L(p_k), e projeta a
// diferença p_k − p* (p* = (1,47; 0,11), o mínimo) em cada autovetor:
//   através do vale: u = (0,9637; 0,2669), λ = 12 + √136 ≈ 23,66;
//   ao longo do vale: u = (0,2669; −0,9637), λ = 12 − √136 ≈ 0,338.
// Cada barra é a parte que sobra da componente inicial, c_k ÷ c_0. O painel
// mostra a razão entre as duas primeiras barras ao lado de 1 − ηλ: as duas
// contas dão o mesmo número, o que é o teorema da lição.
//
// Conferido com $C2/venv/bin/python (l41/c2.py): componentes iniciais
// −1,446 (através) e −0,2864 (ao longo); com η = 0,08 os fatores são
// −0,893 e 0,973.

const K = 12;
const RAIZ = Math.sqrt(136);
const LAMBDAS = [12 + RAIZ, 12 - RAIZ];
const N1 = Math.hypot(6, LAMBDAS[0] - 22);
const U_ATRAVES = [6 / N1, (LAMBDAS[0] - 22) / N1];
const U_AO_LONGO = [U_ATRAVES[1], -U_ATRAVES[0]];
const MIN = [1.47, 0.11];
const grad = (w, b) => [22 * w + 6 * b - 33, 6 * w + 2 * b - 9.04];

const PRESETS = [
  {eta: 0.02, tex: '0{,}02'},
  {eta: 0.04, tex: '0{,}04'},
  {eta: 0.08, tex: '0{,}08'},
  {eta: 1 / 12, tex: '\\tfrac{1}{12}'},
  {eta: 0.09, tex: '0{,}09'},
];

function numTex(v, casas = 3) {
  let t = v.toFixed(casas);
  if (t.includes('.')) t = t.replace(/0+$/, '').replace(/\.$/, '');
  if (t === '-0') t = '0';
  return t.replace('.', '{,}');
}

function componentes(eta) {
  let p = [0, 0];
  const ca = [];
  const cl = [];
  for (let k = 0; k <= K; k += 1) {
    const d = [p[0] - MIN[0], p[1] - MIN[1]];
    ca.push(d[0] * U_ATRAVES[0] + d[1] * U_ATRAVES[1]);
    cl.push(d[0] * U_AO_LONGO[0] + d[1] * U_AO_LONGO[1]);
    const g = grad(p[0], p[1]);
    p = [p[0] - eta * g[0], p[1] - eta * g[1]];
  }
  return [ca.map((c) => c / ca[0]), cl.map((c) => c / cl[0]), ca, cl];
}

function veredito(r) {
  if (Math.abs(r) < 1e-9) return 'o fator é zero: essa parte some no primeiro passo';
  if (r >= 1 - 1e-9) return 'o fator é 1: essa parte não muda';
  if (r > 0) return 'o fator está entre 0 e 1: a parte encolhe, sempre do mesmo lado';
  if (r > -1 + 1e-9) return 'o fator está entre −1 e 0: a parte troca de lado e encolhe';
  if (Math.abs(r + 1) < 1e-9) return 'o fator é −1: a parte troca de lado e mantém o tamanho';
  return 'o fator é menor que −1: a parte troca de lado e cresce, e a descida diverge';
}

function Grafico({fracoes, titulo}) {
  const barras = fracoes.map((r, k) => {
    const h = Math.max(-1.45, Math.min(1.45, r));
    return {points: [[k + 0.66, 0], [k + 1.34, 0], [k + 1.34, h], [k + 0.66, h]], tone: r < 0 ? 2 : 3};
  });
  const numeros = [0, 4, 8, 12].map((k) => ({at: [k + 1, 1.32], math: `k = ${k}`, fontSize: 12}));
  return (
    <div>
      <p className={shared.formula} style={{margin: '0.4rem 0 0'}}>
        <Formula math={titulo} />
      </p>
      <CartesianPlane
        xMin={-0.9}
        xMax={13.8}
        yMin={-1.45}
        yMax={1.45}
        xUnit={27}
        yUnit={58}
        xStep={1}
        yStep={0.5}
        xTicks={[]}
        yTicks={[-1, -0.5, 0.5, 1].map((v) => ({at: v, label: String(v).replace('.', '{,}')}))}
        axisLabels={['', '']}
        polygons={barras}
        labels={numeros}
      />
    </div>
  );
}

export default function DescidaComponentes({initial = 0.08, caption}) {
  const [eta, setEta] = useState(initial);
  const [fa, fl, ca, cl] = componentes(eta);
  const ra = 1 - eta * LAMBDAS[0];
  const rl = 1 - eta * LAMBDAS[1];
  const preset = PRESETS.find((p) => Math.abs(p.eta - eta) < 1e-9);
  const etaTex = preset ? preset.tex : numTex(eta, 4);

  return (
    <div className={shared.wrapper} data-explorer="descida-componentes">
      <Grafico fracoes={fa} titulo={'\\text{através do vale } (\\lambda \\approx 23{,}66)\\text{: } c_k \\div c_0'} />
      <Grafico fracoes={fl} titulo={'\\text{ao longo do vale } (\\lambda \\approx 0{,}338)\\text{: } c_k \\div c_0'} />

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Taxa de aprendizado: <Formula math={`\\eta = ${etaTex}`} />
          </span>
          <input
            type="range"
            min="0.005"
            max="0.095"
            step="0.0005"
            value={eta}
            onChange={(e) => setEta(Number(e.target.value))}
            aria-label="Taxa de aprendizado"
          />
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
          <Formula math={`\\text{através: } \\frac{c_1}{c_0} = \\frac{${numTex(ca[1], 4)}}{${numTex(ca[0], 4)}} \\approx ${numTex(fa[1], 3)}`} />
        </div>
        <div className={shared.formula}>
          <Formula math={`1 - 23{,}66\\,\\eta \\approx ${numTex(ra, 3)}`} />
        </div>
        <p className={shared.hint}>Através do vale, {veredito(ra)}.</p>
        <div className={shared.formula}>
          <Formula math={`\\text{ao longo: } \\frac{c_1}{c_0} = \\frac{${numTex(cl[1], 4)}}{${numTex(cl[0], 4)}} \\approx ${numTex(fl[1], 3)}`} />
        </div>
        <div className={shared.formula}>
          <Formula math={`1 - 0{,}338\\,\\eta \\approx ${numTex(rl, 3)}`} />
        </div>
        <p className={shared.hint}>Ao longo do vale, {veredito(rl)}.</p>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
