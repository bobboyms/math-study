import React, {useState} from 'react';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import ArvoreProbabilidades from '../ArvoreProbabilidades';
import {numTex, igualOuAprox} from '../probabilidade/distribuicoes';
import styles from './styles.module.css';

// 12.9 Distribuição binomial: a árvore de três ensaios independentes
// (ArvoreProbabilidades, componente-base) com botões que agrupam os caminhos
// pelo número de sucessos. O botão k destaca os caminhos com exatamente k
// sucessos; a árvore soma as folhas destacadas, e a linha de baixo mostra a
// mesma soma escrita como (número de caminhos) × (chance de um caminho):
// C(3, k) p^k (1 - p)^(3 - k).
//
// A árvore interna vai sem `data-explorer` (explorer={null}), para a captura
// de figuras pegar o conjunto uma vez só, com os botões.

const tone = (k) => `var(--mv-tone-${k})`;
const C3 = [1, 3, 3, 1];

export default function BinomialCaminhos({
  p = 0.05,
  sucesso = 'D',
  fracasso = 'N',
  nomesBotoes = ['nenhuma defeituosa', '1 defeituosa', '2 defeituosas', '3 defeituosas'],
  inicial = 1,
  casas = 6,
  explorer = 'binomial-caminhos',
  caption,
}) {
  const [k, setK] = useState(inicial);
  const q = 1 - p;
  const umCaminho = p ** k * q ** (3 - k);
  const total = C3[k] * umCaminho;
  const pTex = numTex(p, casas);
  const qTex = numTex(q, casas);
  const linha =
    `\\binom{3}{${k}} \\times ${pTex}^{${k}} \\times ${qTex}^{${3 - k}}` +
    ` ${igualOuAprox(umCaminho, casas)} ${C3[k]} \\times ${numTex(umCaminho, casas)}` +
    ` ${igualOuAprox(total, casas)} ${numTex(total, casas)}`;

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <div className={styles.dentro}>
        <ArvoreProbabilidades
          ramos={[
            {rotulo: sucesso, p},
            {rotulo: fracasso, p: q},
          ]}
          niveis={3}
          juntar=""
          casas={casas}
          destaque={(r) => r.filter((x) => x === sucesso).length === k}
          somaDestaque
          somaTex={`P(X = ${k})`}
          explorer={null}
          caption={caption}
        />
      </div>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula math={linha} />
        </p>
        <p style={{margin: 0}}>
          {C3[k] === 1 ? 'Um caminho' : `${C3[k]} caminhos`} com {k} {k === 1 ? 'sucesso' : 'sucessos'},{' '}
          {C3[k] === 1 ? 'com a chance' : 'cada um com a mesma chance'}{' '}
          <Formula math={`${pTex}^{${k}} \\times ${qTex}^{${3 - k}}`} />.
        </p>
      </div>
      <div className={shared.buttons}>
        {nomesBotoes.map((nome, i) => (
          <button
            key={nome}
            type="button"
            aria-pressed={k === i}
            onClick={() => setK(i)}
            style={k === i ? {borderColor: tone(2), fontWeight: 700} : undefined}
          >
            {nome}
          </button>
        ))}
      </div>
    </div>
  );
}
