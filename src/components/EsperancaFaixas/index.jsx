import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {numTex, igualOuAprox, marcas} from '../probabilidade/distribuicoes';

// A esperança como área de faixas (lição 12.7, Esperança).
//
// Cada resultado ω do espaço amostral vira uma faixa vertical de LARGURA
// P({ω}) (as larguras somam 1) e ALTURA X(ω). A área total das faixas é
// Σ X(ω)·P({ω}), a esperança calculada resultado por resultado.
//
//   modo="agrupar": as faixas começam na ordem dada (a ordem dos resultados)
//     e deslizam até ficarem ordenadas pela altura. Faixas de mesma altura
//     encostam e formam um retângulo de altura x e largura p(x): a área não
//     muda, e a soma por resultados vira a soma por valores Σ x·p(x).
//   modo="soma": cada faixa tem duas peças empilhadas, X(ω) embaixo (tom 1) e
//     Y(ω) em cima (tom 2). A área de baixo é E[X], a de cima é E[Y], e a
//     altura total de cada faixa é X(ω) + Y(ω): a área inteira é E[X + Y].
//     A figura não usa nada sobre a relação entre X e Y.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-800)';
const GRID = 'var(--ifm-color-emphasis-200)';
const PAPEL = 'var(--mv-paper)';
const W = 480;
const L = 50;
const R = W - 16;
const YT = 26;
const YB = 216;

export default function EsperancaFaixas({
  modo = 'agrupar',
  resultados,
  nome = 'X',
  nomeY = 'Y',
  yMax: yMaxProp,
  rotuloY,
  valorTex = (v) => numTex(v, 2),
  linhas,
  caption,
  explorer = 'esperanca-faixas',
}) {
  const soma = modo === 'soma';
  const {ref, t, play} = useAnimation({duration: soma ? 3.4 : 3.4});
  const alturaTotal = (r) => (soma ? r.x + r.y : r.x);
  const yMax = yMaxProp ?? Math.max(...resultados.map(alturaTotal)) * 1.1;
  const X = (u) => L + u * (R - L);
  const Y = (v) => YB - (v / yMax) * (YB - YT);

  // posições: na ordem dada e na ordem por altura (estável)
  const inicio = [];
  let acc = 0;
  resultados.forEach((r) => {
    inicio.push(acc);
    acc += r.p;
  });
  const ordem = resultados.map((r, i) => i).sort((i, k) => resultados[i].x - resultados[k].x || i - k);
  const fim = new Array(resultados.length);
  acc = 0;
  ordem.forEach((i) => {
    fim[i] = acc;
    acc += resultados[i].p;
  });

  const sMove = soma ? 0 : stage(t, 0.7, 3.0);
  const sX = soma ? stage(t, 0.2, 1.5) : 1;
  const sY = soma ? stage(t, 1.9, 3.2) : 1;
  const pos = (i) => inicio[i] + (fim[i] - inicio[i]) * sMove;

  // grupos de mesma altura, para os rótulos do quadro final
  const grupos = [];
  ordem.forEach((i) => {
    const r = resultados[i];
    const g = grupos[grupos.length - 1];
    if (g && Math.abs(g.x - r.x) < 1e-12) g.p += r.p;
    else grupos.push({x: r.x, ini: fim[i], p: r.p});
  });

  const EX = resultados.reduce((s, r) => s + r.p * r.x, 0);
  const EY = soma ? resultados.reduce((s, r) => s + r.p * r.y, 0) : 0;
  const ticksY = marcas(0, yMax, 5).filter((v) => v <= yMax + 1e-9);
  const poucas = resultados.length <= 40;
  const H = soma ? YB + 50 : YB + 34;

  const painel =
    linhas ??
    (soma
      ? [
          {tom: 1, tex: `\\text{área de baixo} = \\mathbb{E}[${nome}] ${igualOuAprox(EX, 2)} ${numTex(EX, 2)}`},
          {tom: 2, tex: `\\text{área de cima} = \\mathbb{E}[${nomeY}] ${igualOuAprox(EY, 2)} ${numTex(EY, 2)}`},
          {tex: `\\text{área inteira} = \\mathbb{E}[${nome} + ${nomeY}] ${igualOuAprox(EX + EY, 2)} ${numTex(EX + EY, 2)}`},
        ]
      : [{tex: `\\text{área} = \\textstyle\\sum_{\\omega} ${nome}(\\omega)\\,P(\\{\\omega\\}) ${igualOuAprox(EX, 3)} ${numTex(EX, 3)}`}]);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={ref} style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W + 40}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={
            soma
              ? 'Uma faixa por resultado, de largura igual à chance dele, com duas peças empilhadas: o valor de X embaixo e o valor de Y em cima.'
              : 'Uma faixa por resultado, de largura igual à chance dele e altura igual ao valor da variável; as faixas deslizam até ficarem ordenadas pela altura, e as de mesma altura formam um retângulo.'
          }
        >
          {ticksY.map((v) => (
            <g key={`gy${v}`}>
              <line x1={L} y1={Y(v)} x2={R} y2={Y(v)} stroke={GRID} strokeWidth={1} />
              <SvgMath x={L - 6} y={Y(v)} math={valorTex(v)} anchor="end" fontSize={11} space={44} />
            </g>
          ))}
          {rotuloY && <SvgMath x={L - 30} y={YT - 14} math={rotuloY} anchor="start" fontSize={12} space={260} />}

          {resultados.map((r, i) => {
            const x0 = X(pos(i));
            const wd = X(r.p) - X(0);
            const hX = (YB - Y(r.x)) * sX;
            const hY = soma ? (Y(r.x) - Y(r.x + r.y)) * sY : 0;
            return (
              <g key={`f${i}`}>
                <rect x={x0} y={YB - hX} width={wd} height={Math.max(hX, 0)} fill={tone(1)} fillOpacity={0.45} stroke={poucas ? PAPEL : 'none'} strokeWidth={0.8} />
                {soma && <rect x={x0} y={YB - hX - hY} width={wd} height={Math.max(hY, 0)} fill={tone(2)} fillOpacity={0.45} stroke={PAPEL} strokeWidth={0.8} />}
              </g>
            );
          })}
          {/* contorno de cada faixa por cima, para separar resultados de mesma altura */}
          {poucas &&
            resultados.map((r, i) => {
              const x0 = X(pos(i));
              const wd = X(r.p) - X(0);
              const hT = (YB - Y(r.x)) * sX + (soma ? (Y(r.x) - Y(r.x + r.y)) * sY : 0);
              return <rect key={`c${i}`} x={x0} y={YB - hT} width={wd} height={Math.max(hT, 0)} fill="none" stroke={INK} strokeOpacity={0.35} strokeWidth={0.6} />;
            })}
          {poucas &&
            resultados.map((r, i) => (
              <line key={`m${i}`} x1={X(pos(i))} y1={YB} x2={X(pos(i))} y2={YB + 5} stroke={INK} strokeWidth={0.8} />
            ))}
          <line x1={L} y1={YB} x2={R} y2={YB} stroke={INK} strokeWidth={1.2} />
          <line x1={L} y1={YB} x2={L} y2={YT - 4} stroke={INK} strokeWidth={1.2} />
          <line x1={R} y1={YB} x2={R} y2={YB + 5} stroke={INK} strokeWidth={0.8} />

          {!soma &&
            sMove >= 1 &&
            grupos.map((g) => (
              <SvgMath key={`g${g.x}`} x={X(g.ini + g.p / 2)} y={Y(g.x) - 10} math={valorTex(g.x)} fontSize={11} tone={1} space={40} />
            ))}
          {!soma && (
            <SvgMath x={(L + R) / 2} y={YB + 22} math={'\\text{largura da faixa: chance do resultado}'} fontSize={12} space={260} />
          )}

          {soma &&
            resultados.map((r, i) => {
              const x0 = X(pos(i));
              const wd = X(r.p) - X(0);
              const mid = x0 + wd / 2;
              const cabeX = YB - Y(r.x) >= 18 && wd >= 34;
              const cabeY = Y(r.x) - Y(r.x + r.y) >= 18 && wd >= 34;
              return (
                <g key={`r${i}`}>
                  {cabeX && sX >= 1 && <SvgMath x={mid} y={(YB + Y(r.x)) / 2} math={valorTex(r.x)} fontSize={12} space={wd} />}
                  {cabeY && sY >= 1 && <SvgMath x={mid} y={(Y(r.x) + Y(r.x + r.y)) / 2} math={valorTex(r.y)} fontSize={12} space={wd} />}
                  <SvgMath x={mid} y={YB + 15} math={r.nome} fontSize={12} space={wd + 10} />
                  <SvgMath x={mid} y={YB + 33} math={r.pTex ?? numTex(r.p, 2)} fontSize={11} space={wd + 10} />
                </g>
              );
            })}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        {painel.map((li, k) => (
          <p key={`p${k}`} className={shared.formula} style={li.tom ? {color: tone(li.tom)} : undefined}>
            <Formula math={li.tex} />
          </p>
        ))}
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
