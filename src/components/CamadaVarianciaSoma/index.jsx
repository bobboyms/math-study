import React, {useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {criarSorteio} from '../probabilidade/sorteio';
import {numTex, igualOuAprox} from '../probabilidade/distribuicoes';

// 12.14 Covariância e correlação, uso: a saída z = w1 x1 + ... + wn xn de um
// neurônio no começo do treino. Entradas xi normais de média 0 e variância 1;
// pesos wi normais de média 0 e variância Var(w), todos independentes. Cada
// ponto é um neurônio sorteado (semente fixa), na reta de z, com um pequeno
// espalhamento vertical só para os pontos não se cobrirem. A faixa (tom 3) vai
// de −σ a σ, com σ² = n Var(w) Var(x), o valor da teoria. Deslizante em n;
// botões: Var(w) = 1 ou Var(w) = 1/n. Pontos fora da janela ficam presos na
// borda, e o painel conta quantos.

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';
const W = 480;
const PL = 16;
const PR = 16;
const P = W - PL - PR;
const NMAX = 400;

export default function CamadaVarianciaSoma({
  n: nInicial = 100,
  neuronios = 300,
  janela = 60,
  seed = 5,
  normalizar: normInicial = false,
  explorer = 'camada-variancia-soma',
  caption,
}) {
  const [n, setN] = useState(nInicial);
  const [norm, setNorm] = useState(normInicial);
  const [semente, setSemente] = useState(seed);
  // somas acumuladas com pesos de variância 1: s[k][m] = soma dos m primeiros produtos
  const {somas, jitter} = useMemo(() => {
    const r = criarSorteio(semente);
    const s = [];
    const j = [];
    for (let k = 0; k < neuronios; k += 1) {
      const linha = new Float64Array(NMAX + 1);
      for (let m = 1; m <= NMAX; m += 1) linha[m] = linha[m - 1] + r.normal() * r.normal();
      s.push(linha);
      j.push(r.uniforme(-1, 1));
    }
    return {somas: s, jitter: j};
  }, [semente, neuronios]);
  const varW = norm ? 1 / n : 1;
  const zs = somas.map((linha) => Math.sqrt(varW) * linha[n]);
  const sigma = Math.sqrt(n * varW);
  const media = zs.reduce((a, v) => a + v, 0) / zs.length;
  const dp = Math.sqrt(zs.reduce((a, v) => a + (v - media) ** 2, 0) / zs.length);
  const fora = zs.filter((v) => Math.abs(v) > janela).length;

  const X = (v) => PL + ((Math.max(-janela, Math.min(janela, v)) + janela) / (2 * janela)) * P;
  const YC = 72;
  const ALT = 40;
  const H = YC + ALT + 48;
  const ticks = [];
  for (let v = -janela; v <= janela + 1e-9; v += janela / 3) ticks.push(Math.round(v));

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label="Saídas de neurônios sorteados na reta, com a faixa de um desvio-padrão em volta de zero."
        >
          <rect x={X(-sigma)} y={YC - ALT - 6} width={Math.max(1, X(sigma) - X(-sigma))} height={2 * ALT + 12} fill={tone(3)} fillOpacity={0.16} stroke={tone(3)} strokeWidth={1} />
          {ticks.map((v) => (
            <g key={`t${v}`}>
              <line x1={X(v)} x2={X(v)} y1={YC + ALT + 8} y2={YC + ALT + 13} stroke={INK} />
              <SvgMath x={X(v)} y={YC + ALT + 24} math={numTex(v)} fontSize={11} space={40} />
            </g>
          ))}
          <line x1={PL} x2={PL + P} y1={YC + ALT + 8} y2={YC + ALT + 8} stroke={INK} />
          <line x1={X(0)} x2={X(0)} y1={YC - ALT - 10} y2={YC + ALT + 8} stroke={GRID} />
          {zs.map((v, k) => (
            <circle key={k} cx={X(v)} cy={YC + jitter[k] * ALT} r={2.4} fill={Math.abs(v) > janela ? tone(2) : tone(1)} opacity={0.6} />
          ))}
          <SvgMath x={PL + P} y={YC + ALT + 38} anchor="end" math="z" fontSize={13} space={30} />
          <SvgMath x={X(0)} y={YC - ALT - 18} math={`\\text{faixa } {-\\sigma} \\text{ a } \\sigma`} fontSize={11} tone={3} halo space={200} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>

      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula
            math={`\\operatorname{Var}(z) = n \\operatorname{Var}(w) \\operatorname{Var}(x) = ${n} \\times ${norm ? `\\tfrac{1}{${n}}` : '1'} \\times 1 = ${numTex(n * varW, 4)},\\quad \\sigma ${igualOuAprox(sigma, 2)} ${numTex(sigma, 2)}`}
          />
        </p>
        <p className={shared.formula}>
          Nos <Formula math={`${neuronios}`} /> neurônios sorteados: desvio-padrão <Formula math={`${igualOuAprox(dp, 2)} ${numTex(dp, 2)}`} />
          {fora > 0 && (
            <>
              ; <span style={{color: tone(2)}}>{fora} fora da janela (presos na borda)</span>
            </>
          )}
          .
        </p>
      </div>

      <div className={shared.controls}>
        <label className={shared.control}>
          <span>
            Número de entradas: <Formula math={`n = ${n}`} />
          </span>
          <input type="range" min={1} max={NMAX} step={1} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="número de entradas n" />
        </label>
      </div>
      <div className={shared.buttons}>
        {[
          [false, 'Var(w) = 1'],
          [true, 'Var(w) = 1/n'],
        ].map(([v, rot]) => (
          <button
            key={rot}
            type="button"
            aria-pressed={norm === v}
            onClick={() => setNorm(v)}
            style={norm === v ? {borderColor: tone(1), fontWeight: 700} : undefined}
          >
            {rot}
          </button>
        ))}
        <button type="button" onClick={() => setSemente((v) => v + 1)}>
          Sortear de novo
        </button>
      </div>
    </div>
  );
}
