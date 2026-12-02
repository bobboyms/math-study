import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {numTex, igualOuAprox} from '../probabilidade/distribuicoes';

// Contar nomes contra dar pesos (lição 12.2, Probabilidade com pesos).
//
// Duas barras de comprimento 1, uma acima da outra, cortadas em faixas, uma
// por resultado. Na de cima, as faixas têm o mesmo tamanho: é o modelo da
// 10.10, em que cada resultado vale 1/n. Na de baixo, cada faixa tem o
// comprimento do seu peso. A animação começa com a barra de baixo igual à de
// cima e alarga ou estreita cada faixa até o peso dela: é o gesto de trocar a
// contagem por pesos. As faixas do evento ficam no tom 1; as outras, cinza.
// O painel compara a chance do evento pelas duas contas.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const CINZA = 'var(--ifm-color-emphasis-300)';
const W = 360;
const X0 = 20;
const LARG = 320;
const ALT = 40;
const Y1 = 34;
const Y2 = 150;
const H = 236;

function faixas(larguras) {
  let x = X0;
  return larguras.map((w) => {
    const f = {x, w: w * LARG};
    x += w * LARG;
    return f;
  });
}

function Barra({y, larguras, resultados, evento, rotulosPeso}) {
  const fs = faixas(larguras);
  return (
    <g>
      {fs.map((f, i) => (
        <rect
          key={`r${i}`}
          x={f.x}
          y={y}
          width={Math.max(f.w, 0)}
          height={ALT}
          fill={evento.includes(i) ? tone(1) : CINZA}
          fillOpacity={evento.includes(i) ? 0.38 : 0.45}
          stroke={INK}
          strokeWidth={1.2}
        />
      ))}
      {fs.map((f, i) => {
        const cabe = f.w >= resultados[i].nome.length * 7.4 + 8;
        const cx = Math.min(Math.max(f.x + f.w / 2, X0 + 14), X0 + LARG - 14);
        return (
          <g key={`t${i}`}>
            {cabe ? (
              <SvgMath x={f.x + f.w / 2} y={y + ALT / 2} math={`\\text{${resultados[i].nome}}`} fontSize={13} space={f.w} />
            ) : (
              <SvgMath x={cx} y={y + ALT + 34} math={`\\text{${resultados[i].nome}}`} fontSize={12} space={90} />
            )}
            <SvgMath x={cx} y={y + ALT + 15} math={rotulosPeso[i]} fontSize={13} space={70} />
          </g>
        );
      })}
    </g>
  );
}

export default function PesosDaProbabilidade({
  resultados,
  evento = [],
  eventoTex = 'E',
  rotuloIguais = 'pesos iguais: contar nomes',
  rotuloPesos = 'pesos diferentes: faixa do tamanho do peso',
  caption,
  explorer = 'pesos-da-probabilidade',
}) {
  const n = resultados.length;
  const {ref, t, play} = useAnimation({duration: 3.2});
  const s = stage(t, 0.5, 2.9);
  const iguais = resultados.map(() => 1 / n);
  const pesos = resultados.map((r) => r.peso);
  const agora = iguais.map((u, i) => u + (pesos[i] - u) * s);
  const texPeso = (r) => r.tex ?? numTex(r.peso, 4);
  const fracN = `\\tfrac{1}{${n}}`;

  const nEvento = evento.length;
  const pContagem = nEvento / n;
  const pPesos = evento.reduce((soma, i) => soma + pesos[i], 0);
  const somaTex = evento.map((i) => texPeso(resultados[i])).join(' + ');

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: '520px', height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Duas barras de comprimento 1 cortadas em faixas, uma por resultado: em cima, faixas iguais; embaixo, cada faixa do tamanho do seu peso."
        >
          <SvgMath x={X0} y={Y1 - 16} anchor="start" math={`\\text{${rotuloIguais}}`} fontSize={13} space={LARG} />
          <Barra y={Y1} larguras={iguais} resultados={resultados} evento={evento} rotulosPeso={resultados.map(() => fracN)} />
          <SvgMath x={X0} y={Y2 - 16} anchor="start" math={`\\text{${rotuloPesos}}`} fontSize={13} space={LARG} />
          <Barra
            y={Y2}
            larguras={agora}
            resultados={resultados}
            evento={evento}
            rotulosPeso={resultados.map((r) => (s >= 1 ? texPeso(r) : ''))}
          />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula
            math={`\\text{contando nomes: } P(${eventoTex}) = \\frac{${nEvento}}{${n}} ${igualOuAprox(pContagem, 3)} ${numTex(pContagem, 3)}`}
          />
        </p>
        <p className={shared.formula} style={{color: tone(1)}}>
          <Formula math={`\\text{somando pesos: } P(${eventoTex}) = ${somaTex} ${igualOuAprox(pPesos, 4)} ${numTex(pPesos, 4)}`} />
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
