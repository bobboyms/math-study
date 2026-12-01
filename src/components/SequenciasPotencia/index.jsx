import React, {useState} from 'react';
import CartesianPlane from '../CartesianPlane';
import Formula, {mathNumber} from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// Lição 9.52: o destino de r^n conforme o r.
//
// Pontos (n, r^n) para n = 0 a 16, numa janela de −3 a 3. O aluno arrasta r de
// −1,5 a 1,5 (ou escolhe nos botões) e o painel diz o comportamento: tende a 0
// (|r| < 1), constante 1 (r = 1), alterna entre 1 e −1 sem limite (r = −1),
// cresce sem limite (r > 1), alterna crescendo em tamanho, sem limite
// (r < −1). Termos fora da janela não são desenhados, e o painel diz a partir
// de qual n eles saem.

const NMAX = 16;
const JANELA = 3;
const PRESETS = [0.5, -0.5, 0.9, 1, -1, 1.2, -1.2];

const virgula = (v, d = 2) => String(Number(v.toFixed(d))).replace('.', ',').replace('-', '−');

function comportamento(r) {
  const e = 1e-9;
  if (Math.abs(r) < e) return 'Com r = 0, todo termo de n = 1 em diante vale 0 (e r⁰ = 1, por convenção). O limite é 0.';
  if (Math.abs(r - 1) < e) return 'Com r = 1, todos os termos valem 1: a sequência é constante, e o limite é 1. Ela não “se aproxima sem chegar”: está no limite o tempo todo.';
  if (Math.abs(r + 1) < e) return 'Com r = −1, os termos alternam entre 1 e −1 para sempre. Não há limite: nenhuma faixa de raio menor que 1 cobre os dois valores.';
  if (Math.abs(r) < 1) {
    return r > 0
      ? 'Com 0 < r < 1, cada termo é uma fração do anterior, e os termos descem até 0 sem trocar de sinal. O limite é 0.'
      : 'Com −1 < r < 0, os termos trocam de sinal a cada passo e o tamanho deles encolhe: chegam a 0 pelos dois lados. O limite é 0.';
  }
  return r > 1
    ? 'Com r > 1, cada termo é maior que o anterior por um fator fixo, e os termos crescem sem limite: rⁿ → +∞.'
    : 'Com r < −1, os termos trocam de sinal a cada passo e o tamanho deles cresce sem limite. A sequência não tem limite: nem +∞, nem −∞.';
}

export default function SequenciasPotencia({inicial = 0.5, caption}) {
  const [r, setR] = useState(inicial);
  const termos = Array.from({length: NMAX + 1}, (_, n) => (n === 0 ? 1 : r ** n));
  const sai = termos.findIndex((v) => Math.abs(v) > JANELA);
  const points = termos
    .map((v, n) => ({at: [n, v], tone: 1, r: 4.5}))
    .filter((p) => Math.abs(p.at[1]) <= JANELA);

  return (
    <div className={shared.wrapper} data-explorer="sequencias-potencia">
      <CartesianPlane
        xMin={0}
        xMax={NMAX + 1}
        yMin={-JANELA}
        yMax={JANELA}
        xUnit={28}
        yUnit={42}
        xStep={1}
        yStep={1}
        xLabelEvery={2}
        axisLabels={['n', 'r^n']}
        lines={[
          {m: 0, n: 1, muted: true, dashed: true},
          {m: 0, n: -1, muted: true, dashed: true},
        ]}
        points={points}
      />
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Razão: <Formula math={`r = ${mathNumber(r, 2)}`} />
          </span>
          <input
            type="range"
            min="-1.5"
            max="1.5"
            step="0.05"
            value={r}
            onChange={(e) => setR(Number(e.target.value))}
          />
        </label>
      </div>
      <div className={shared.buttons}>
        {PRESETS.map((p) => (
          <button key={p} type="button" onClick={() => setR(p)}>
            {`r = ${virgula(p)}`}
          </button>
        ))}
      </div>
      <div className={shared.readout}>
        <div className={shared.formula}>
          <Formula
            math={`r^1, \\ldots, r^6 = ${termos
              .slice(1, 7)
              .map((v) => mathNumber(v, 4))
              .join(';\\ ')}`}
          />
        </div>
        <p className={shared.hint}>
          {comportamento(r)}
          {sai > 0 ? ` (De n = ${sai} em diante, os termos saem da janela, que vai de −3 a 3.)` : ''}
        </p>
      </div>
      {caption && <p className={shared.caption}>{caption}</p>}
    </div>
  );
}
