import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {numTex, igualOuAprox} from '../probabilidade/distribuicoes';

// 12.14 Covariância e correlação: a variância de uma soma de n variáveis é a
// soma das n² células de uma grade. A célula (i, j) guarda Cov(Xi, Xj): na
// diagonal, Cov(Xi, Xi) = Var(Xi) (tom 3); fora dela, a covariância de duas
// parcelas diferentes (tom 1 se positiva, tom 2 se negativa, sem cor se 0).
// Botões trocam o cenário (por exemplo, retiradas com e sem reposição); o
// painel soma a diagonal, o resto e o total.
//
// Cada cenário: {botao, n, diag, fora, diagTex?, foraTex?, nome?}.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';

export default function GradeDeCovariancias({cenarios, inicial = 0, explorer = 'grade-de-covariancias', caption}) {
  const [qual, setQual] = useState(inicial);
  const c = cenarios[qual];
  const n = c.n;
  const nome = c.nome ?? 'X';
  const lado = Math.min(96, 300 / n);
  const M = 40;
  const W = M + n * lado + 10;
  const H = M + n * lado + 10;
  const tex = (v, t) => t ?? numTex(v, 4);
  const somaDiag = n * c.diag;
  const somaFora = n * (n - 1) * c.fora;
  const total = somaDiag + somaFora;
  const corFora = Math.abs(c.fora) < 1e-12 ? null : c.fora > 0 ? 1 : 2;

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W + 40}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Grade ${n} por ${n} com as variâncias na diagonal e as covariâncias fora dela.`}
        >
          {Array.from({length: n}, (_, i) => (
            <g key={`n${i}`}>
              <SvgMath x={M + (i + 0.5) * lado} y={M - 14} math={`${nome}_{${i + 1}}`} fontSize={14} space={lado} />
              <SvgMath x={M - 8} y={M + (i + 0.5) * lado} anchor="end" math={`${nome}_{${i + 1}}`} fontSize={14} space={M} />
            </g>
          ))}
          {Array.from({length: n}, (_, i) =>
            Array.from({length: n}, (__, j) => {
              const diag = i === j;
              const k = diag ? 3 : corFora;
              return (
                <g key={`c${i}${j}`}>
                  <rect
                    x={M + j * lado}
                    y={M + i * lado}
                    width={lado}
                    height={lado}
                    fill={k ? tone(k) : 'none'}
                    fillOpacity={0.18}
                    stroke={INK}
                    strokeWidth={1}
                  />
                  <SvgMath
                    x={M + (j + 0.5) * lado}
                    y={M + (i + 0.5) * lado}
                    math={diag ? tex(c.diag, c.diagTex) : tex(c.fora, c.foraTex)}
                    fontSize={lado > 70 ? 14 : 12}
                    tone={k ?? undefined}
                    space={lado - 4}
                  />
                </g>
              );
            }),
          )}
        </svg>
        <p className={shared.legend} style={{textAlign: 'center', margin: '0.4rem 0 0'}}>
          <span style={{color: tone(3)}}>■</span> diagonal: <Formula math={`\\operatorname{Var}(${nome}_i)`} /> &nbsp;
          <span style={{color: tone(1)}}>■</span>/<span style={{color: tone(2)}}>■</span> fora: <Formula math={`\\operatorname{Cov}(${nome}_i, ${nome}_j)`} /> positiva/negativa
        </p>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`\\text{diagonal: } ${n} \\times ${tex(c.diag, c.diagTex)} ${igualOuAprox(somaDiag, 4)} ${numTex(somaDiag, 4)}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\text{fora da diagonal: } ${n * (n - 1)} \\times ${c.fora < 0 && !c.foraTex ? `(${tex(c.fora)})` : c.fora < 0 ? `\\left(${c.foraTex}\\right)` : tex(c.fora, c.foraTex)} ${igualOuAprox(somaFora, 4)} ${numTex(somaFora, 4)}`} />
        </p>
        <p className={shared.formula}>
          <Formula math={`\\operatorname{Var}(${nome}_1 + \\ldots + ${nome}_{${n}}) = \\text{soma das } ${n * n} \\text{ células} ${igualOuAprox(total, 4)} ${numTex(total, 4)}`} />
        </p>
      </div>

      {cenarios.length > 1 && (
        <div className={shared.buttons}>
          {cenarios.map((cc, i) => (
            <button
              key={cc.botao}
              type="button"
              aria-pressed={qual === i}
              onClick={() => setQual(i)}
              style={qual === i ? {borderColor: tone(1), fontWeight: 700} : undefined}
            >
              {cc.botao}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
