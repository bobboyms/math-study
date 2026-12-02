import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import useAnimation, {stage} from '../mathviz/useAnimation';
import shared from '../mathviz/explorer.module.css';
import {numTex, igualOuAprox} from '../probabilidade/distribuicoes';

// 12.8 Variância e desvio-padrão: a prova da desigualdade de Markov.
//
// X ≥ 0 com uma distribuição dada (barras). A animação troca X pela variável
// Y = a·1{X ≥ a}: as barras com valor a partir de a (tom 2) deslizam até a, e
// as barras abaixo de a (tom 1) deslizam até 0, empilhando-se. Nenhum valor
// aumenta, então a esperança (o triângulo embaixo do eixo) só pode descer:
// E[Y] = a·P(X ≥ a) ≤ E[X]. Os contornos tracejados guardam as barras
// originais. Deslizante em a (inteiro); mover o deslizante mostra direto o
// quadro final.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const W = 520;
const PL = 44;
const PR = 16;
const PT = 34;
const H = 270;
const PB = 58;
const DUR = 3.6;

export default function MarkovEmpurrar({
  valores,
  probs,
  a: aInicial = 4,
  faixaA = [1, 6, 1],
  nome = 'X',
  explorer = 'markov-empurrar',
  caption,
}) {
  const [a, setA] = useState(aInicial);
  const [mexeu, setMexeu] = useState(false);
  const anim = useAnimation({duration: DUR});
  const t = mexeu ? DUR : anim.t;
  const s = stage(t, 0.5, 2.6);

  const media = valores.reduce((acc, v, i) => acc + v * probs[i], 0);
  const pCauda = valores.reduce((acc, v, i) => acc + (v >= a - 1e-9 ? probs[i] : 0), 0);
  const pAbaixo = 1 - pCauda;
  const mediaY = a * pCauda;
  const mediaAgora = media + (mediaY - media) * s;

  const vMax = Math.max(...valores);
  const x0 = -0.7;
  const x1 = vMax + 0.7;
  const X = (v) => PL + ((v - x0) / (x1 - x0)) * (W - PL - PR);
  const pMax = Math.max(...probs);
  const topo = Math.max(pMax, pAbaixo, pCauda) * 1.12;
  const yBase = H - PB;
  const Y = (p) => yBase - (p / topo) * (yBase - PT);
  const larg = Math.min(36, ((W - PL - PR) / (x1 - x0)) * 0.6);

  // destino de cada barra e o deslocamento na pilha
  let pilha0 = 0;
  let pilhaA = 0;
  const barras = valores.map((v, i) => {
    const cauda = v >= a - 1e-9;
    const destino = cauda ? a : 0;
    const offset = cauda ? pilhaA : pilha0;
    if (cauda) pilhaA += probs[i];
    else pilha0 += probs[i];
    return {v, p: probs[i], cauda, destino, offset};
  });

  const marcasY = [0.25, 0.5, 0.75, 1].filter((m) => m < topo);
  const yTri = yBase + 30;

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}} ref={anim.ref}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Barras da distribuição de ${nome}; as barras a partir de a deslizam até a, as de baixo deslizam até 0, e a esperança desce.`}
        >
          {marcasY.map((m) => (
            <g key={`m${m}`}>
              <line x1={PL} x2={W - PR} y1={Y(m)} y2={Y(m)} stroke={GRID} strokeWidth={0.8} />
              <SvgMath x={PL - 6} y={Y(m)} anchor="end" math={numTex(m, 2)} fontSize={11} space={40} />
            </g>
          ))}
          <line x1={PL} x2={PL} y1={PT - 6} y2={yBase} stroke={INK} />
          <line x1={PL} x2={W - PR} y1={yBase} y2={yBase} stroke={INK} />
          {/* linha de a */}
          <line x1={X(a)} x2={X(a)} y1={PT - 14} y2={yBase} stroke={tone(2)} strokeWidth={1.3} strokeDasharray="5 4" />
          <SvgMath x={X(a)} y={PT - 22} math={`a = ${numTex(a)}`} fontSize={12} tone={2} halo space={90} />
          {/* contornos das barras originais */}
          {barras.map((bb) => (
            <rect
              key={`c${bb.v}`}
              x={X(bb.v) - larg / 2}
              y={Y(bb.p)}
              width={larg}
              height={yBase - Y(bb.p)}
              fill="none"
              stroke={bb.cauda ? tone(2) : tone(1)}
              strokeWidth={1}
              strokeDasharray="3 3"
              opacity={s > 0.02 ? 0.75 : 0}
            />
          ))}
          {/* barras que deslizam */}
          {barras.map((bb) => {
            const xc = bb.v + (bb.destino - bb.v) * s;
            const off = bb.offset * s;
            return (
              <rect
                key={`b${bb.v}`}
                x={X(xc) - larg / 2}
                y={Y(off + bb.p)}
                width={larg}
                height={Y(off) - Y(off + bb.p)}
                fill={bb.cauda ? tone(2) : tone(1)}
                fillOpacity={0.8}
                stroke="var(--mv-paper)"
                strokeWidth={1}
              />
            );
          })}
          {s > 0.98 && (
            <>
              <SvgMath x={X(0)} y={Y(pAbaixo) - 10} math={numTex(pAbaixo, 2)} fontSize={11} tone={1} halo space={60} />
              <SvgMath x={X(a)} y={Y(pCauda) - 10} math={numTex(pCauda, 2)} fontSize={11} tone={2} halo space={60} />
            </>
          )}
          {/* eixo */}
          {valores.map((v) => (
            <SvgMath key={`x${v}`} x={X(v)} y={yBase + 12} math={numTex(v)} fontSize={11} space={40} />
          ))}
          {/* esperanças */}
          <path d={`M ${X(media)} ${yTri - 9} l -6 10 l 12 0 Z`} fill={INK} opacity={s > 0.02 ? 0.35 : 1} />
          <path d={`M ${X(mediaAgora)} ${yTri - 9} l -6 10 l 12 0 Z`} fill={s > 0.02 ? tone(2) : INK} />
          <SvgMath
            x={X(media) + 9}
            y={yTri + 12}
            anchor="start"
            math={`\\mathbb{E}[${nome}] = ${numTex(media, 2)}`}
            fontSize={12}
            halo
            space={140}
          />
          {s > 0.98 && (
            <SvgMath
              x={X(mediaY) - 9}
              y={yTri + 12}
              anchor="end"
              math={`\\mathbb{E}[Y] = ${numTex(mediaY, 2)}`}
              fontSize={12}
              tone={2}
              halo
              space={140}
            />
          )}
        </svg>
        <p className={shared.legend} style={{textAlign: 'center', margin: '0.4rem 0 0'}}>
          <span style={{color: tone(1)}}>▮</span> valores abaixo de <Formula math="a" />, que vão para 0 &nbsp;{' '}
          <span style={{color: tone(2)}}>▮</span> valores a partir de <Formula math="a" />, que vão para <Formula math="a" />
        </p>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula math={`P(${nome} \\ge ${numTex(a)}) = ${numTex(pCauda, 4)}`} />
        </p>
        <p className={shared.formula}>
          <Formula
            math={`\\mathbb{E}[Y] = a\\,P(${nome} \\ge a) = ${numTex(a)} \\times ${numTex(pCauda, 4)} = ${numTex(mediaY, 4)} \\ \\le\\ \\mathbb{E}[${nome}] = ${numTex(media, 4)}`}
          />
        </p>
        <p className={shared.formula}>
          <Formula
            math={`\\text{Markov: } P(${nome} \\ge ${numTex(a)}) \\le \\frac{\\mathbb{E}[${nome}]}{a} = \\frac{${numTex(media, 4)}}{${numTex(a)}} ${igualOuAprox(media / a, 4)} ${numTex(media / a, 4)}`}
          />
        </p>
      </div>
      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            <Formula math={`a = ${numTex(a)}`} />
          </span>
          <input
            type="range"
            min={faixaA[0]}
            max={faixaA[1]}
            step={faixaA[2]}
            value={a}
            onChange={(e) => {
              setMexeu(true);
              setA(Number(e.target.value));
            }}
            aria-label="valor de a"
          />
        </label>
      </div>
      <div className={shared.buttons}>
        <button
          type="button"
          onClick={() => {
            setMexeu(false);
            anim.play();
          }}
        >
          Ver de novo
        </button>
      </div>
    </div>
  );
}
