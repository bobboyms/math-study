import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import estilo from './styles.module.css';
import useAnimation from '../mathviz/useAnimation';
import {perda, caminho, FUNDO, num, numTex, recortar} from '../DescidaDados';

// Lição 1.3: a taxa de aprendizado η decide se a descida chega ao fundo.
//
// O aluno escolhe η (deslizante ou botões com os valores do plano: 0,01;
// 0,04; 0,05; 0,08; 0,1). À esquerda, os passos sobre a parábola da perda,
// cada um uma corda de (w_k, L(w_k)) até (w_{k+1}, L(w_{k+1})). À direita, o
// valor de w_k em cada passo k, com o fundo w = 1,5 tracejado. Ao apertar um
// botão, os passos são desenhados um por um; o deslizante mostra direto o
// desenho completo. Os números saem de `caminho` (DescidaDados), sempre a
// partir de w_0 = 0, e batem com a tabela do plano (seção 5).

const PRESETS = [
  {eta: 0.01, nome: 'lento'},
  {eta: 0.04, nome: 'rápido'},
  {eta: 0.05, nome: 'passa e volta'},
  {eta: 0.08, nome: 'oscila devagar'},
  {eta: 0.1, nome: 'diverge'},
];

const N = 10;
const ESQ = [-1.2, 4.2, 0, 82];
const DIR = [0, 10.5, -2, 5];
const dentro = (p, [x0, x1, y0, y1]) => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1;

function comportamento(eta, ws) {
  const r = 1 - 22 * eta;
  const dist = Math.abs(ws[N] - FUNDO);
  if (Math.abs(r) < 1e-9) return 'w chega a 1,5 em um passo só. É um caso especial desta parábola.';
  if (r > 0) return `w sobe em direção a 1,5 sem nunca passar dele. Depois de ${N} passos, falta ${num(dist, 4)} para o fundo.`;
  if (r > -1) return `w passa do fundo e volta, cada vez mais perto: oscila e converge. Depois de ${N} passos, a distância ao fundo é ${num(dist, 4)}.`;
  if (Math.abs(r + 1) < 1e-9) return 'w pula de um lado para o outro do fundo, sempre à mesma distância: não chega nem foge.';
  return `Cada passo passa do fundo e cai mais longe do que estava: a descida diverge. Depois de ${N} passos, a distância ao fundo é ${num(dist, 2)}.`;
}

export default function DescidaTaxa({initial = 0.01, caption}) {
  const [eta, setEta] = useState(initial);
  const [animar, setAnimar] = useState(true);
  const {ref, t, play, stop} = useAnimation({duration: 3});

  const ws = caminho(eta, 0, N);
  const Ls = ws.map(perda);
  const visiveis = animar ? Math.min(N, Math.floor((t / 3) * N + 1e-9)) : N;

  const cordas = [];
  const linhaK = [];
  for (let k = 0; k < visiveis; k += 1) {
    const c = recortar([ws[k], Ls[k]], [ws[k + 1], Ls[k + 1]], ESQ);
    if (c) cordas.push({from: c[0], to: c[1], tone: 2, arrow: dentro([ws[k + 1], Ls[k + 1]], ESQ)});
    const d = recortar([k, ws[k]], [k + 1, ws[k + 1]], DIR);
    if (d) linhaK.push({from: d[0], to: d[1], tone: 2});
  }
  const pontosEsq = ws.slice(0, visiveis + 1).map((w, k) => ({at: [w, Ls[k]], tone: 2, r: k === 0 ? 5 : 3.5}))
    .filter((p) => dentro(p.at, ESQ));
  const pontosDir = ws.slice(0, visiveis + 1).map((w, k) => ({at: [k, w], tone: 2, r: 3.5}))
    .filter((p) => dentro(p.at, DIR));

  const escolher = (valor) => {
    setEta(valor);
    setAnimar(true);
    play();
  };

  return (
    <div className={shared.wrapper} data-explorer="descida-taxa">
      <div ref={ref} className={estilo.duas}>
        <CartesianPlane
          xMin={ESQ[0]} xMax={ESQ[1]} yMin={0} yMax={ESQ[3]} xUnit={56} yUnit={2.5} xStep={1} yStep={20}
          axisLabels={['w', 'L(w)']}
          functions={[{f: perda, domain: [ESQ[0], ESQ[1]], tone: 1}]}
          segments={cordas}
          points={[{at: [FUNDO, perda(FUNDO)], tone: 1, r: 4}, ...pontosEsq]}
          caption="Os passos sobre a parábola da perda."
        />
        <CartesianPlane
          xMin={DIR[0]} xMax={DIR[1]} yMin={DIR[2]} yMax={DIR[3]} xUnit={29} yUnit={29} xStep={1} yStep={1} xLabelEvery={2}
          axisLabels={['k', 'w_k']}
          lines={[{m: 0, n: FUNDO, tone: 1, dashed: true}]}
          segments={linhaK}
          points={pontosDir}
          labels={[{at: [10.2, FUNDO], math: '1{,}5', tone: 1, fontSize: 12, dy: -12, anchor: 'end'}]}
          caption="O valor de w em cada passo k; o tracejado é o fundo."
        />
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>Taxa de aprendizado: <Formula math={`\\eta = ${numTex(eta, 3)}`} /></span>
          <input
            type="range" min="0.005" max="0.1" step="0.005" value={eta}
            onChange={(e) => { stop(); setAnimar(false); setEta(Number(e.target.value)); }}
          />
        </label>
      </div>

      <div className={shared.buttons}>
        {PRESETS.map((p) => (
          <button key={p.eta} type="button" onClick={() => escolher(p.eta)}>
            {`η = ${num(p.eta, 2)} (${p.nome})`}
          </button>
        ))}
      </div>

      <div className={shared.readout}>
        <div className={shared.formula}>
          <Formula math={`w_1, \\ldots, w_5 = ${ws.slice(1, 6).map((w) => numTex(w, 4)).join(';\\ ')}`} />
        </div>
        <p className={shared.hint}>{comportamento(eta, ws)}</p>
      </div>

      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
