import React, {useState} from 'react';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {numText, numTex} from '../MapaDeNivel/contorno';

// A planilha em volta da origem (lição 9.32, Limite e continuidade).
//
// Uma grade 5 × 5 de pontos (i·h, j·h), com i e j de −2 a 2, e o valor da
// função em cada um. A célula do centro, a origem, fica com “?”: ali a
// fórmula dá 0/0. Os botões trocam o passo h da grade (0,1; 0,01; 0,001),
// como um zoom em volta da origem; com mais de uma função, outros botões
// trocam a função. Para xy/(x² + y²) os números não mudam com o zoom (a
// função só depende da direção); para x²y/(x² + y²) eles encolhem junto
// com h.
//
// As células são pintadas pelo sinal (tom 1 positivo, tom 2 negativo), com
// a intensidade crescendo com o tamanho do valor, até `escala`.

const toneVar = (t) => `var(--mv-tone-${t})`;

function fundo(v, escala) {
  if (!Number.isFinite(v) || Math.abs(v) < 1e-12) return 'transparent';
  const p = Math.round(Math.min(1, Math.abs(v) / escala) * 38);
  return `color-mix(in srgb, ${toneVar(v > 0 ? 1 : 2)} ${p}%, transparent)`;
}

export default function LimContPlanilha({
  funcoes,
  passos = [0.1, 0.01, 0.001],
  inicial = 0,
  digits = 4,
  caption,
  explorer = 'lim-cont-planilha',
}) {
  const [ip, setIp] = useState(inicial);
  const [ifn, setIfn] = useState(0);
  const h = passos[ip];
  const fn = funcoes[ifn];
  const idx = [-2, -1, 0, 1, 2];
  const val = (i, j) => (i === 0 && j === 0 ? NaN : fn.f(i * h, j * h));

  let maior = -Infinity;
  let menor = Infinity;
  idx.forEach((i) =>
    idx.forEach((j) => {
      const v = val(i, j);
      if (Number.isFinite(v)) {
        maior = Math.max(maior, v);
        menor = Math.min(menor, v);
      }
    }),
  );
  const escala = fn.escala ?? 0.5;

  const th = {
    padding: '0.3rem 0.25rem',
    fontWeight: 600,
    textAlign: 'center',
    background: 'var(--ifm-color-emphasis-100)',
    border: '1px solid var(--ifm-color-emphasis-300)',
    whiteSpace: 'nowrap',
  };
  const td = {
    padding: '0.35rem 0.25rem',
    textAlign: 'center',
    border: '1px solid var(--ifm-color-emphasis-300)',
    fontVariantNumeric: 'tabular-nums',
    whiteSpace: 'nowrap',
  };

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: '0 0 0.75rem'}}>
        <div style={{overflowX: 'auto'}}>
          <table
            style={{
              display: 'table',
              width: '100%',
              maxWidth: 520,
              margin: '0 auto',
              borderCollapse: 'collapse',
              fontSize: '0.9rem',
              tableLayout: 'fixed',
            }}
            aria-label={`Valores de ${fn.nome ?? 'f'} numa grade 5 por 5 em volta da origem, com passo ${numText(h, 3)}`}
          >
            <thead>
              <tr>
                <th style={th}>
                  <Formula math="y \backslash x" />
                </th>
                {idx.map((i) => (
                  <th key={`hx${i}`} style={th}>
                    {numText(i * h, 3)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {idx
                .slice()
                .reverse()
                .map((j) => (
                  <tr key={`r${j}`}>
                    <th style={th}>{numText(j * h, 3)}</th>
                    {idx.map((i) => {
                      if (i === 0 && j === 0) {
                        return (
                          <td
                            key={`c${i}${j}`}
                            style={{
                              ...td,
                              fontWeight: 700,
                              color: toneVar(3),
                              outline: `2.5px solid ${toneVar(3)}`,
                              outlineOffset: -3,
                            }}
                          >
                            ?
                          </td>
                        );
                      }
                      const v = val(i, j);
                      return (
                        <td key={`c${i}${j}`} style={{...td, background: fundo(v, escala)}}>
                          {numText(v, digits)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        {caption && (
          <figcaption className={shared.caption} style={{textAlign: 'center'}}>
            {caption}
          </figcaption>
        )}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`${fn.nome ?? 'f'}(x, y) = ${fn.tex}`} />, passo{' '}
          <Formula math={`h = ${numTex(h, 3)}`} />: a grade vai de{' '}
          <Formula math={`-${numTex(2 * h, 3)}`} /> a <Formula math={numTex(2 * h, 3)} /> nos dois eixos.
        </p>
        <p className={shared.formula}>
          Em volta do <strong>?</strong>, o maior valor da grade é <Formula math={numTex(maior, digits)} /> e
          o menor é <Formula math={numTex(menor, digits)} />.
        </p>
      </div>
      {funcoes.length > 1 && (
        <div className={shared.buttons} role="group" aria-label="Escolher a função">
          {funcoes.map((g, k) => (
            <button
              key={`f${k}`}
              type="button"
              onClick={() => setIfn(k)}
              aria-pressed={k === ifn}
              style={k === ifn ? {borderColor: toneVar(1), fontWeight: 700} : undefined}
            >
              {g.botao}
            </button>
          ))}
        </div>
      )}
      <div className={shared.buttons} role="group" aria-label="Escolher o passo da grade">
        {passos.map((p, k) => (
          <button
            key={`p${k}`}
            type="button"
            onClick={() => setIp(k)}
            aria-pressed={k === ip}
            style={k === ip ? {borderColor: toneVar(1), fontWeight: 700} : undefined}
          >
            passo {numText(p, 3)}
          </button>
        ))}
      </div>
    </div>
  );
}
