import React from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import useAnimation, {stage} from '../mathviz/useAnimation';
import {numTex, igualOuAprox} from '../probabilidade/distribuicoes';

// Probabilidade total e Bayes como área (lição 12.5).
//
// O quadrado tem área 1 e é cortado em faixas verticais, uma por causa (a
// partição): a largura da faixa é P(B_i). Dentro de cada faixa, o pedaço de
// baixo, de altura P(A | B_i), é A ∩ B_i, com área P(B_i) P(A | B_i).
//
// A animação faz duas coisas, em etapas:
// 1. (probabilidade total) cada pedaço vira uma faixa de altura 1 com a mesma
//    área, e as faixas se encostam a partir da esquerda: juntas, elas têm
//    largura P(A), a soma das áreas;
// 2. (Bayes, só com ate="bayes") o retângulo de largura P(A) se estica até
//    ocupar o quadrado todo: A vira o novo todo, e a faixa de cada causa passa
//    a ter largura P(B_i | A).
//
// O quadro final é o que ensina: com ate="total", as faixas encostadas e a
// chave “P(A)” embaixo; com ate="bayes", o quadrado inteiro repartido pelas
// chances das causas dado A.

const tone = (k) => (k ? `var(--mv-tone-${k})` : 'var(--ifm-color-emphasis-600)');
const INK = 'var(--ifm-color-emphasis-700)';
const W = 340;
const S0X = 25;
const S0Y = 34;
const L = 290;
const H = S0Y + L + 52;

const px = (u) => S0X + u * L;
const py = (w) => S0Y + (1 - w) * L;
const lerp = (a, b, s) => a + (b - a) * s;
const lerpRet = (r, q, s) => r.map((v, i) => lerp(v, q[i], s));

function Ret({r, ...rest}) {
  return <rect x={px(r[0])} y={py(r[3])} width={Math.max(0, (r[1] - r[0]) * L)} height={Math.max(0, (r[3] - r[2]) * L)} {...rest} />;
}

export default function ProbabilidadeTotalBayes({
  causas,
  evento = 'A',
  pergunta,
  ate = 'bayes',
  casas = 4,
  explorer = 'probabilidade-total-bayes',
  caption,
}) {
  const bayes = ate === 'bayes';
  const anim = useAnimation({duration: bayes ? 5 : 3.2});
  const s2 = stage(anim.t, 0.8, 2.6);
  const s3 = bayes ? stage(anim.t, 3.0, 4.6) : 0;
  // rótulos: os do quadro inicial saem na primeira metade do movimento, e os
  // novos entram na segunda, para nunca haver dois rótulos no mesmo lugar
  const sai = Math.max(0, 1 - 2 * s2);
  const entra = Math.max(0, 2 * s2 - 1);

  // geometria: faixas da partição, pedaços de A e as posições de chegada
  let x = 0;
  let c = 0;
  const itens = causas.map((k, i) => {
    const conj = k.p * k.pA;
    const item = {...k, i, tone: k.tone ?? [1, 3, 2][i % 3], faixa: [x, x + k.p, 0, 1], pedaco: [x, x + k.p, 0, k.pA], meio: [c, c + conj, 0, 1], conj};
    x += k.p;
    c += conj;
    return item;
  });
  const pA = c;
  itens.forEach((it) => {
    it.fim = [it.meio[0] / pA, it.meio[1] / pA, 0, 1];
    it.agora = lerpRet(lerpRet(it.pedaco, it.meio, s2), it.fim, s3);
    it.post = it.conj / pA;
  });

  const nomeTex = (it) => it.tex ?? it.nome;
  const somaTex = itens.map((it) => `${numTex(it.p, casas)} \\times ${numTex(it.pA, casas)}`).join(' + ');
  const conjTex = itens.map((it) => numTex(it.conj, casas)).join(' + ');
  const alvo = pergunta == null ? null : itens[pergunta];
  const fimTotal = px(pA);

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure ref={anim.ref} style={{margin: 0}}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{display: 'block', width: '100%', maxWidth: '380px', height: 'auto', margin: '0 auto'}} role="img" aria-label={`Quadrado de área 1 cortado em faixas, uma por causa; os pedaços de ${evento} em cada faixa se juntam${bayes ? ' e depois ocupam o quadrado todo' : ''}.`}>
          {/* faixas da partição: somem quando os pedaços se transformam */}
          <g opacity={1 - s2}>
            {itens.map((it) => (
              <Ret key={`f${it.i}`} r={it.faixa} fill={tone(it.tone)} opacity={0.13} />
            ))}
          </g>
          {/* pedaços de A */}
          {itens.map((it) => (
            <Ret key={`p${it.i}`} r={it.agora} fill={tone(it.tone)} opacity={0.72} stroke={tone(it.tone)} strokeWidth={1.4} />
          ))}
          <g opacity={1 - s2}>
            {itens.map((it) => (
              <Ret key={`fs${it.i}`} r={it.faixa} fill="none" stroke={tone(it.tone)} strokeWidth={2} />
            ))}
          </g>
          <rect x={S0X} y={S0Y} width={L} height={L} fill="none" stroke={INK} strokeWidth={1.4} />

          {/* rótulos da partição (quadro inicial) */}
          <g opacity={sai}>
            {itens.map((it) => {
              const meioX = px((it.faixa[0] + it.faixa[1]) / 2);
              const larg = it.p * L;
              return (
                <g key={`rf${it.i}`}>
                  <SvgMath x={meioX} y={py(0.93)} math={nomeTex(it)} fontSize={17} tone={it.tone} halo space={larg} />
                  <SvgMath x={meioX} y={S0Y + L + 14} math={numTex(it.p, casas)} fontSize={13} space={larg} />
                  <SvgMath x={meioX} y={py(it.pA / 2)} math={numTex(it.pA, casas)} fontSize={13} halo space={larg} />
                </g>
              );
            })}
          </g>

          {/* nomes que acompanham as faixas novas */}
          <g opacity={entra}>
            {itens.map((it) => (
              <SvgMath key={`rn${it.i}`} x={px((it.agora[0] + it.agora[1]) / 2)} y={S0Y - 12} math={nomeTex(it)} fontSize={lerp(13, 16, s3)} tone={it.tone} space={Math.max(24, (it.agora[1] - it.agora[0]) * L)} />
            ))}
          </g>

          {/* chave da probabilidade total */}
          <g opacity={entra * (1 - s3)}>
            <path d={`M ${S0X} ${S0Y + L + 6} v 6 H ${fimTotal} v -6`} fill="none" stroke={INK} strokeWidth={1.4} />
            <SvgMath x={S0X} y={S0Y + L + 30} anchor="start" math={`P(${evento}) ${igualOuAprox(pA, casas)} ${numTex(pA, casas)}`} fontSize={15} space={L} />
          </g>

          {/* frações dado A (quadro final do Bayes) */}
          {bayes && (
            <g opacity={s3}>
              {itens.map((it) => {
                const larg = (it.fim[1] - it.fim[0]) * L;
                return <SvgMath key={`rb${it.i}`} x={px((it.fim[0] + it.fim[1]) / 2)} y={S0Y + L + 16} math={numTex(it.post, 3)} fontSize={13} space={larg} />;
              })}
              <SvgMath x={S0X + L / 2} y={S0Y + L + 38} math={`\\text{larguras: } P(B_i \\mid ${evento})`} fontSize={12} space={L} />
            </g>
          )}
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`P(${evento}) = ${somaTex} = ${conjTex} ${igualOuAprox(pA, casas)} ${numTex(pA, casas)}`} />
        </p>
        {bayes && alvo && (
          <p className={shared.formula} style={{color: tone(alvo.tone)}}>
            <Formula
              math={`P(${nomeTex(alvo)} \\mid ${evento}) = \\frac{P(${nomeTex(alvo)})\\,P(${evento} \\mid ${nomeTex(alvo)})}{P(${evento})} = \\frac{${numTex(alvo.conj, casas)}}{${numTex(pA, casas)}} ${igualOuAprox(alvo.post, casas)} ${numTex(alvo.post, casas)}`}
            />
          </p>
        )}
        {bayes && (
          <p className={shared.formula}>
            <Formula math={itens.map((it) => `P(${nomeTex(it)} \\mid ${evento}) ${igualOuAprox(it.post, casas)} ${numTex(it.post, casas)}`).join(',\\quad ')} />
          </p>
        )}
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => anim.play()}>
          Ver de novo
        </button>
      </div>
    </div>
  );
}
