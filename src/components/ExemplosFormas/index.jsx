import React from 'react';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {HORAS, KWH, prever} from '../ExemplosRetaComBotao/aquecedor';
import styles from './styles.module.css';

// O caminho dos números no cálculo do risco empírico, na lição 1.2.
//
// Cinco caixas, de cima para baixo: x, y_chapeu = w * x, erro = y - y_chapeu,
// perda = erro ** 2 e perda.mean(). Cada caixa mostra a linha de código, a
// forma do array e os valores para w = 1,2. Entre as caixas, a seta diz a
// operação. A animação acende uma caixa de cada vez, de cima para baixo; o
// quadro final mostra todas. Os valores saem de aquecedor.js.

const W = 1.2;
const fmt = (v) => {
  const r = Math.round(v * 1e4) / 1e4;
  return String(Object.is(r, -0) ? 0 : r);
};
const vetor = (vs) => `[${vs.map(fmt).join(', ')}]`;

export default function ExemplosFormas({caption}) {
  const duration = 4;
  const {ref, t, play, playing} = useAnimation({duration});

  const yChapeu = HORAS.map((x) => prever(W, x));
  const erro = KWH.map((y, i) => y - yChapeu[i]);
  const perda = erro.map((e) => e * e);
  const media = perda.reduce((s, p) => s + p, 0) / perda.length;

  const caixas = [
    {codigo: 'x', forma: '(5,)', valor: vetor(HORAS), nota: 'as horas dos cinco usos'},
    {codigo: 'y_chapeu = w * x', forma: '(5,)', valor: vetor(yChapeu), nota: 'o mesmo w multiplica cada hora', seta: 'vezes w = 1.2'},
    {codigo: 'erro = y - y_chapeu', forma: '(5,)', valor: vetor(erro), nota: 'posição com posição: y[0] - y_chapeu[0], e assim por diante', seta: 'y menos'},
    {codigo: 'perda = erro ** 2', forma: '(5,)', valor: vetor(perda), nota: 'cada erro ao quadrado, separado', seta: 'ao quadrado'},
    {codigo: 'perda.mean()', forma: '(): um número só', valor: fmt(media), nota: 'soma das cinco perdas dividida por 5', seta: 'média'},
  ];

  return (
    <div className={shared.wrapper} data-explorer="exemplos-formas">
      <div ref={ref} className={styles.coluna}>
        {caixas.map((c, i) => {
          const s = stage(t, 0.2 + 0.75 * i, 0.7 + 0.75 * i);
          return (
            <React.Fragment key={c.codigo}>
              {c.seta && (
                <div className={styles.seta} style={{opacity: s}}>
                  <span aria-hidden="true">↓</span> {c.seta}
                </div>
              )}
              <div className={`${styles.caixa} ${i === caixas.length - 1 ? styles.final : ''}`} style={{opacity: 0.15 + 0.85 * s}}>
                <div className={styles.topo}>
                  <code>{c.codigo}</code>
                  <span className={styles.forma}>forma {c.forma}</span>
                </div>
                <div className={styles.valor}>
                  <code>{c.valor}</code>
                </div>
                <div className={styles.nota}>{c.nota}</div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <p className={shared.caption}>
        {caption ??
          'O cálculo de L(1,2) no NumPy, uma operação por caixa. Até a perda, cada array tem forma (5,): um número por uso. Só a média junta os cinco num número só, de forma ().'}
      </p>
      <div className={shared.buttons}>
        <button type="button" disabled={playing} onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
