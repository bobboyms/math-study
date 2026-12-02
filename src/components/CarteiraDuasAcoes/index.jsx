import React, {useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {criarSorteio} from '../probabilidade/sorteio';
import {numTex, igualOuAprox} from '../probabilidade/distribuicoes';

// 12.14 Covariância e correlação, problema motivador: uma carteira meio a
// meio em duas ações, cada uma com retorno esperado `media` e desvio-padrão
// `desvio` (em % ao ano), e correlação ρ entre os retornos (deslizante).
//
// Em cima, anos sorteados (semente fixa): para cada ano, a barra da ação A
// (tom 1), a da ação B (tom 2) e a da carteira, a média das duas (tom 3).
// Os retornos são A = m + s z1 e B = m + s (ρ z1 + √(1 − ρ²) z2), com z1 e z2
// normais padrão independentes. Embaixo, o desvio-padrão da carteira em
// função de ρ, s √((1 + ρ)/2), com a marca no ρ escolhido e três pontos de
// referência (ρ = 0,5, 0 e −0,5).

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const W = 480;
const PL = 44;
const PR = 14;
const P = W - PL - PR;

export default function CarteiraDuasAcoes({
  rho: rhoInicial = 0.5,
  media = 8,
  desvio = 20,
  anos = 10,
  seed = 3,
  referencias = [0.5, 0, -0.5],
  explorer = 'carteira-duas-acoes',
  caption,
}) {
  const [rho, setRho] = useState(rhoInicial);
  const [semente, setSemente] = useState(seed);
  const zs = useMemo(() => {
    const r = criarSorteio(semente);
    return Array.from({length: anos}, () => [r.normal(), r.normal()]);
  }, [semente, anos]);
  const c = Math.sqrt(Math.max(0, 1 - rho * rho));
  const dados = zs.map(([z1, z2]) => {
    const A = media + desvio * z1;
    const B = media + desvio * (rho * z1 + c * z2);
    return [A, B, (A + B) / 2];
  });
  const sigmaC = (r) => desvio * Math.sqrt((1 + r) / 2);

  // painel de cima: barras por ano
  const yMin = -50;
  const yMax = 70;
  const H1 = 170;
  const T1 = 12;
  const Y1 = (v) => T1 + ((yMax - Math.max(yMin, Math.min(yMax, v))) / (yMax - yMin)) * H1;
  const grupo = P / anos;
  const bw = Math.min(11, (grupo - 6) / 3);

  // painel de baixo: curva sigma(ρ)
  const T2 = T1 + H1 + 52;
  const H2 = 120;
  const X2 = (r) => PL + ((r + 1) / 2) * P;
  const Y2 = (s) => T2 + H2 - (s / desvio) * H2 * 0.92;
  const curva = Array.from({length: 121}, (_, i) => {
    const r = -1 + (2 * i) / 120;
    return `${i ? 'L' : 'M'} ${X2(r).toFixed(1)} ${Y2(sigmaC(r)).toFixed(1)}`;
  }).join(' ');
  const H = T2 + H2 + 34;

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Retornos sorteados de duas ações e da carteira meio a meio, ano a ano, e o desvio-padrão da carteira em função da correlação."
        >
          {/* barras por ano */}
          {[-40, -20, 0, 20, 40, 60].map((v) => (
            <g key={`g${v}`}>
              <line x1={PL} x2={PL + P} y1={Y1(v)} y2={Y1(v)} stroke={v === 0 ? INK : GRID} strokeWidth={v === 0 ? 1 : 0.7} />
              <SvgMath x={PL - 5} y={Y1(v)} anchor="end" math={`${numTex(v)}\\%`} fontSize={11} space={44} />
            </g>
          ))}
          <line x1={PL} x2={PL + P} y1={Y1(media)} y2={Y1(media)} stroke={INK} strokeDasharray="4 3" strokeWidth={1} />
          {dados.map((linha, i) => {
            const x0 = PL + i * grupo + (grupo - 3 * bw) / 2;
            return (
              <g key={`a${i}`}>
                {linha.map((v, j) => {
                  const y0 = Y1(0);
                  const y1 = Y1(v);
                  return <rect key={j} x={x0 + j * bw} y={Math.min(y0, y1)} width={bw - 1} height={Math.abs(y1 - y0)} fill={tone(j + 1)} opacity={j === 2 ? 1 : 0.6} />;
                })}
                <SvgMath x={PL + (i + 0.5) * grupo} y={T1 + H1 + 12} math={`${i + 1}`} fontSize={10} space={20} />
              </g>
            );
          })}
          <SvgMath x={PL + P / 2} y={T1 + H1 + 28} math="\text{ano sorteado}" fontSize={11} space={200} />

          {/* curva do desvio da carteira */}
          {[0, 5, 10, 15, 20].map((v) => (
            <g key={`h${v}`}>
              <line x1={PL} x2={PL + P} y1={Y2(v)} y2={Y2(v)} stroke={GRID} strokeWidth={0.7} />
              <SvgMath x={PL - 5} y={Y2(v)} anchor="end" math={`${v}\\%`} fontSize={11} space={44} />
            </g>
          ))}
          {[-1, -0.5, 0, 0.5, 1].map((r) => (
            <SvgMath key={`r${r}`} x={X2(r)} y={T2 + H2 + 12} math={numTex(r, 1)} fontSize={11} space={40} />
          ))}
          <SvgMath x={PL + P} y={T2 + H2 + 26} anchor="end" math="\rho" fontSize={13} space={40} />
          <SvgMath x={PL + 4} y={T2 - 10} anchor="start" math="\text{desvio-padrão da carteira}" fontSize={11} space={260} />
          <path d={curva} fill="none" stroke={tone(3)} strokeWidth={2.2} />
          {referencias.map((r) => (
            <g key={`ref${r}`}>
              <circle cx={X2(r)} cy={Y2(sigmaC(r))} r={3.5} fill="var(--mv-paper)" stroke={INK} strokeWidth={1.3} />
              <SvgMath x={X2(r) - 6} y={Y2(sigmaC(r)) - 12} anchor="end" math={`${numTex(sigmaC(r), 1)}\\%`} fontSize={11} halo space={60} />
            </g>
          ))}
          <line x1={X2(rho)} x2={X2(rho)} y1={T2} y2={T2 + H2} stroke={tone(3)} strokeDasharray="3 3" />
          <circle cx={X2(rho)} cy={Y2(sigmaC(rho))} r={5.5} fill={tone(3)} />
        </svg>
        <p className={shared.legend} style={{textAlign: 'center', margin: '0.4rem 0 0'}}>
          <span style={{color: tone(1)}}>■</span> ação A &nbsp; <span style={{color: tone(2)}}>■</span> ação B &nbsp;
          <span style={{color: tone(3)}}>■</span> carteira (metade em cada) &nbsp; <span>┄</span> retorno esperado, {numTex(media)}%
        </p>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula
            math={`\\rho = ${numTex(rho, 2)}:\\quad \\text{desvio da carteira} ${igualOuAprox(sigmaC(rho), 1)} ${numTex(sigmaC(rho), 1)}\\%\\ \\text{ao ano}\\quad (\\text{cada ação: } ${numTex(desvio)}\\%)`}
          />
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Quanto as duas ações andam juntas: <Formula math={`\\rho = ${numTex(rho, 2)}`} />
          </span>
          <input type="range" min={-1} max={1} step={0.05} value={rho} onChange={(e) => setRho(Number(e.target.value))} aria-label="correlação rho" />
        </label>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => setSemente((v) => v + 1)}>
          Sortear outros anos
        </button>
      </div>
    </div>
  );
}
