import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';

// As cartas devolvidas ao acaso (lição 12.7, Esperança).
//
// n pessoas escreveram uma carta cada; as cartas voltam embaralhadas, uma
// para cada pessoa, com as n! ordens igualmente prováveis. A grade tem uma
// linha por ordem (resultado ω) e uma coluna por pessoa; a célula mostra o
// número da carta que a pessoa recebeu e fica pintada (tom 1) quando é a
// própria. À direita, a soma da linha: X(ω), quantas pessoas receberam a
// própria carta. Embaixo, a soma da coluna: em quantas ordens a pessoa i
// recebe a própria carta, que é (n − 1)! para toda pessoa.
// Somar a grade por linhas e por colunas dá o mesmo total: é a linearidade
// E[X] = E[1_{A_1}] + … + E[1_{A_n}] escrita como contagem.
// Botões: n = 3 e n = 4.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-800)';
const GRID = 'var(--ifm-color-emphasis-300)';

function permutacoes(n) {
  const out = [];
  const rec = (pref, resto) => {
    if (resto.length === 0) out.push(pref);
    resto.forEach((v, i) => rec([...pref, v], [...resto.slice(0, i), ...resto.slice(i + 1)]));
  };
  rec([], Array.from({length: n}, (_, i) => i + 1));
  return out;
}

const fat = (n) => (n <= 1 ? 1 : n * fat(n - 1));

export default function CartasDevolvidas({n: nInicial = 3, opcoes = [3, 4], caption, explorer = 'cartas-devolvidas'}) {
  const [n, setN] = useState(nInicial);
  const perms = permutacoes(n);
  const CW = 46;
  const CH = n <= 3 ? 26 : 18;
  const X0 = 96;
  const Y0 = 52;
  const W = X0 + n * CW + 70;
  const H = Y0 + perms.length * CH + 44;
  const fs = n <= 3 ? 13 : 11;

  const linhas = perms.map((pm) => pm.filter((v, i) => v === i + 1).length);
  const colunas = Array.from({length: n}, (_, i) => perms.filter((pm) => pm[i] === i + 1).length);
  const total = linhas.reduce((s, v) => s + v, 0);
  const nf = fat(n);
  // linhas agrupadas pelo valor de X: k × (quantas linhas têm X = k)
  const porValor = Array.from({length: n + 1}, (_, k) => n - k)
    .map((k) => [k, linhas.filter((v) => v === k).length])
    .filter(([, q]) => q > 0)
    .map(([k, q]) => `${k} \\times ${q}`)
    .join(' + ');

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${Math.round(W * 1.15)}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Grade com as ${nf} ordens possíveis das ${n} cartas, uma por linha, e uma coluna por pessoa. As células pintadas são as pessoas que receberam a própria carta. Cada linha soma de 0 a ${n}; cada coluna soma ${fat(n - 1)}.`}
        >
          <SvgMath x={X0 + (n * CW) / 2} y={Y0 - 34} math={'\\text{pessoa}'} fontSize={12} space={n * CW} />
          <SvgMath x={X0 - 10} y={Y0 - 13} math={'\\text{ordem } \\omega'} anchor="end" fontSize={12} space={X0} />
          {Array.from({length: n}, (_, i) => (
            <SvgMath key={`h${i}`} x={X0 + i * CW + CW / 2} y={Y0 - 13} math={String(i + 1)} fontSize={12} space={CW} />
          ))}
          <SvgMath x={X0 + n * CW + 36} y={Y0 - 13} math={'X(\\omega)'} fontSize={12} tone={1} space={66} />

          {perms.map((pm, r) => {
            const y = Y0 + r * CH;
            return (
              <g key={`r${r}`}>
                <SvgMath x={X0 - 10} y={y + CH / 2} math={`(${pm.join(',\\,')})`} anchor="end" fontSize={fs - 1} space={X0} />
                {pm.map((v, i) => {
                  const propria = v === i + 1;
                  return (
                    <g key={`c${i}`}>
                      <rect
                        x={X0 + i * CW}
                        y={y}
                        width={CW}
                        height={CH}
                        fill={propria ? tone(1) : 'none'}
                        fillOpacity={propria ? 0.4 : 0}
                        stroke={GRID}
                        strokeWidth={1}
                      />
                      <SvgMath x={X0 + i * CW + CW / 2} y={y + CH / 2} math={propria ? `\\mathbf{${v}}` : String(v)} fontSize={fs} space={CW} />
                    </g>
                  );
                })}
                <SvgMath x={X0 + n * CW + 36} y={y + CH / 2} math={String(linhas[r])} fontSize={fs} tone={1} space={60} />
              </g>
            );
          })}
          <line x1={X0} y1={Y0 + perms.length * CH + 4} x2={X0 + n * CW} y2={Y0 + perms.length * CH + 4} stroke={INK} strokeWidth={1.2} />
          <line x1={X0 + n * CW + 8} y1={Y0} x2={X0 + n * CW + 8} y2={Y0 + perms.length * CH} stroke={INK} strokeWidth={1.2} />
          {colunas.map((v, i) => (
            <SvgMath key={`s${i}`} x={X0 + i * CW + CW / 2} y={Y0 + perms.length * CH + 20} math={String(v)} fontSize={13} tone={2} space={CW} />
          ))}
          <SvgMath x={X0 - 10} y={Y0 + perms.length * CH + 20} math={'\\text{soma}'} anchor="end" fontSize={12} tone={2} space={X0} />
          <SvgMath x={X0 + n * CW + 36} y={Y0 + perms.length * CH + 20} math={String(total)} fontSize={13} space={60} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula} style={{color: tone(1)}}>
          <Formula math={`\\text{por linhas: } \\frac{${porValor}}{${nf}} = \\frac{${total}}{${nf}} = ${total / nf}`} />
        </p>
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula math={`\\text{por colunas: } \\frac{${colunas.join(' + ')}}{${nf}} = ${n} \\times \\frac{${fat(n - 1)}}{${nf}} = ${n} \\times \\frac{1}{${n}} = 1`} />
        </p>
      </div>
      <div className={shared.buttons}>
        {opcoes.map((k) => (
          <button key={k} type="button" onClick={() => setN(k)} aria-pressed={k === n}>
            {k} pessoas
          </button>
        ))}
      </div>
    </div>
  );
}
