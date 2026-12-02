import React, {useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {numTex} from '../probabilidade/distribuicoes';

// 12.8 Variância e desvio-padrão: as duas aplicações do motivador.
//
// Retorno em um ano, em %: a aplicação A vale 4, 5, 6, 7 ou 8, e a B vale
// -14, -4, 6, 16 ou 26, com as mesmas chances 0,05, 0,3, 0,3, 0,3, 0,05.
// As duas têm esperança 6; A tem desvio-padrão 1 e B, 10 (B = 10A - 54).
//
// Modos:
// - `comparar` (padrão): as duas distribuições na mesma régua, uma embaixo
//   da outra (A no tom 1, B no tom 3), com a esperança tracejada; com
//   `faixa`, a faixa μ ± σ de cada uma no tom 2;
// - `regua`: uma aplicação por vez (botões), com duas réguas alinhadas: a do
//   retorno em % e a da distância em desvios-padrão, z = (x - 6)/σ. As
//   barras são as mesmas nas duas aplicações, porque B é A esticada em
//   volta de 6.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const PROBS = [0.05, 0.3, 0.3, 0.3, 0.05];
const APLIC = [
  {nome: 'A', valores: [4, 5, 6, 7, 8], sigma: 1, tom: 1, rotulos: [4, 8]},
  {nome: 'B', valores: [-14, -4, 6, 16, 26], sigma: 10, tom: 3, rotulos: [-14, -4, 6, 16, 26]},
];
const MU = 6;
const W = 520;

function Comparar({faixa}) {
  const PL = 40;
  const PR = 16;
  const x0 = -17;
  const x1 = 29;
  const X = (v) => PL + ((v - x0) / (x1 - x0)) * (W - PL - PR);
  const ALT = 74;
  const PMAX = 0.3;
  const bases = [112, 232];
  const H = 262;
  const larg = 7;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
      role="img"
      aria-label="As distribuições do retorno das aplicações A e B na mesma régua: A concentrada entre 4 e 8, B espalhada entre -14 e 26, as duas com esperança 6."
    >
      {APLIC.map((ap, k) => {
        const yb = bases[k];
        return (
          <g key={ap.nome}>
            {faixa && (
              <>
                <rect x={X(MU - ap.sigma)} y={yb - ALT - 12} width={X(MU + ap.sigma) - X(MU - ap.sigma)} height={ALT + 12} fill={tone(2)} opacity={0.18} />
                <line x1={X(MU - ap.sigma)} x2={X(MU + ap.sigma)} y1={yb} y2={yb} stroke={tone(2)} strokeWidth={4} />
                <SvgMath
                  x={k === 0 ? X(MU + ap.sigma) + 6 : X(MU - ap.sigma) - 6}
                  y={k === 0 ? yb - ALT + 4 : yb - ALT / 2}
                  anchor={k === 0 ? 'start' : 'end'}
                  math={`\\mu \\pm \\sigma = 6 \\pm ${ap.sigma}`}
                  fontSize={11}
                  tone={2}
                  halo
                  space={140}
                />
              </>
            )}
            <line x1={PL - 6} x2={W - PR} y1={yb} y2={yb} stroke={INK} />
            <SvgMath x={14} y={yb - ALT / 2} math={`\\text{${ap.nome}}`} fontSize={16} tone={ap.tom} space={28} />
            {ap.valores.map((v, i) => {
              const h = (PROBS[i] / PMAX) * ALT;
              return <rect key={v} x={X(v) - larg / 2} y={yb - h} width={larg} height={h} fill={tone(ap.tom)} opacity={0.9} />;
            })}
            {k === 1 &&
              ap.valores.map((v, i) => (
                <SvgMath key={`p${v}`} x={X(v)} y={yb - (PROBS[i] / PMAX) * ALT - 10} math={numTex(PROBS[i], 2)} fontSize={11} halo space={50} />
              ))}
            {ap.rotulos.map((v) => (
              <SvgMath key={`r${v}`} x={X(v)} y={yb + 13} math={`${numTex(v)}\\%`} fontSize={11} halo space={50} />
            ))}
          </g>
        );
      })}
      <line x1={X(MU)} x2={X(MU)} y1={18} y2={bases[1]} stroke={INK} strokeWidth={1.3} strokeDasharray="5 4" />
      {/* a linha da média passa pelo rótulo da barra em 6: redesenha o rótulo por cima (com halo) */}
      <SvgMath x={X(MU)} y={bases[1] - (PROBS[2] / PMAX) * ALT - 10} math={numTex(PROBS[2], 2)} fontSize={11} halo space={50} />
      <SvgMath x={X(MU)} y={10} math="\mathbb{E} = 6\%" fontSize={12} halo space={120} />
      <line x1={X(0)} x2={X(0)} y1={bases[1] - 4} y2={bases[1] + 4} stroke={INK} />
    </svg>
  );
}

function Regua({ap}) {
  const PL = 30;
  const PR = 30;
  const zMax = 2.5;
  const X = (z) => PL + ((z + zMax) / (2 * zMax)) * (W - PL - PR);
  const ALT = 80;
  const base = 104;
  const y2 = 168;
  const H = 200;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
      role="img"
      aria-label={`Distribuição da aplicação ${ap.nome} com duas réguas alinhadas: o retorno em porcentagem e a distância à média em desvios-padrão.`}
    >
      <rect x={X(-1)} y={base - ALT - 8} width={X(1) - X(-1)} height={ALT + 8} fill={tone(2)} opacity={0.15} />
      {ap.valores.map((v, i) => {
        const z = (v - MU) / ap.sigma;
        const h = (PROBS[i] / 0.3) * ALT;
        return (
          <g key={v}>
            <rect x={X(z) - 13} y={base - h} width={26} height={h} fill={tone(ap.tom)} opacity={0.9} />
            <SvgMath x={X(z)} y={base - h - 10} math={numTex(PROBS[i], 2)} fontSize={11} halo space={50} />
            <line x1={X(z)} x2={X(z)} y1={base} y2={y2} stroke={INK} strokeWidth={0.8} strokeDasharray="2 3" />
            <SvgMath x={X(z)} y={base + 14} math={`${numTex(v)}\\%`} fontSize={12} tone={ap.tom} halo space={60} />
            <SvgMath x={X(z)} y={y2 + 14} math={`z = ${numTex(z)}`} fontSize={12} halo space={70} />
          </g>
        );
      })}
      <line x1={PL - 10} x2={W - PR + 10} y1={base} y2={base} stroke={INK} />
      <line x1={PL - 10} x2={W - PR + 10} y1={y2} y2={y2} stroke={INK} />
      {[-2, -1, 0, 1, 2].map((z) => (
        <line key={`t${z}`} x1={X(z)} x2={X(z)} y1={y2 - 4} y2={y2 + 4} stroke={INK} />
      ))}
      <SvgMath x={X(-1) - 18} y={base - ALT + 12} anchor="end" math="\mu \pm \sigma" fontSize={12} tone={2} halo space={70} />
    </svg>
  );
}

export default function AplicacoesMesmoRetorno({modo = 'comparar', faixa = false, inicial = 0, explorer = 'aplicacoes-mesmo-retorno', caption}) {
  const [qual, setQual] = useState(inicial);
  const ap = APLIC[qual];
  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        {modo === 'regua' ? <Regua ap={ap} /> : <Comparar faixa={faixa} />}
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        {modo === 'regua' ? (
          <p className={shared.formula}>
            <Formula math={`z = \\frac{x - \\mu}{\\sigma} = \\frac{x - 6}{${ap.sigma}}: \\quad ${ap.valores.map((v) => `${numTex(v)} \\mapsto ${numTex((v - MU) / ap.sigma)}`).join(',\\ ')}`} />
          </p>
        ) : (
          <p className={shared.formula}>
            <Formula
              math={
                faixa
                  ? '\\mathbb{E}[A] = \\mathbb{E}[B] = 6\\%,\\qquad \\sigma_A = 1 \\text{ p.p.},\\quad \\sigma_B = 10 \\text{ p.p.}'
                  : '\\mathbb{E}[A] = \\mathbb{E}[B] = 6\\%'
              }
            />
          </p>
        )}
      </div>
      {modo === 'regua' && (
        <div className={shared.buttons}>
          {APLIC.map((aa, i) => (
            <button
              key={aa.nome}
              type="button"
              aria-pressed={qual === i}
              onClick={() => setQual(i)}
              style={qual === i ? {borderColor: tone(aa.tom), fontWeight: 700} : undefined}
            >
              Aplicação {aa.nome}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
