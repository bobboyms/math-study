import React from 'react';
import estilo from './styles.module.css';

// Lição 9.52: dois ou três gráficos lado a lado, com uma legenda comum.
//
// Os gráficos são passados como filhos (em geral, CartesianPlane com a sua
// própria legenda curta). No celular, ficam um embaixo do outro. Serve para as
// figuras que comparam casos: os três destinos de uma sequência, a ponte entre
// f(x) e f(n), a sequência com teto e a sem teto.

export default function SequenciasPaineis({colunas = 2, caption, children}) {
  return (
    <figure className={estilo.figura}>
      <div className={colunas === 3 ? estilo.tres : estilo.duas}>{children}</div>
      {caption && <figcaption className={estilo.legenda}>{caption}</figcaption>}
    </figure>
  );
}
