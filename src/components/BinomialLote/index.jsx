import React, {useMemo, useState} from 'react';
import SvgMath from '../mathviz/SvgMath';
import Formula from '../mathviz/Formula';
import shared from '../mathviz/explorer.module.css';
import {criarSorteio, misturarSemente} from '../probabilidade/sorteio';
import {numTex} from '../probabilidade/distribuicoes';

// Motivador da 12.9 Distribuição binomial: uma máquina produz peças com
// chance `p` de defeito, cada peça independente das outras, e as peças saem em
// lotes de `n`. O cliente recusa o lote com `limite` ou mais defeituosas.
//
// Em cima, o último lote fabricado: peças boas no tom 1 (contorno), as
// defeituosas no tom 2 (cheias, com uma rachadura). Embaixo, a frequência de
// cada número de defeituosas entre todos os lotes já fabricados, com as
// barras dos lotes recusados no tom 2. O painel dá quantos lotes foram
// fabricados e a fração dos recusados.
//
// Sorteio com semente (src/components/probabilidade/sorteio.js): o lote i
// usa a semente misturarSemente(semente, i). Com a semente 14, o 100.º lote
// (o último dos 100 iniciais) tem 2 defeituosas e é recusado. A figura começa com `inicial`
// lotes já fabricados (padrão 100), para o gráfico de baixo já ter forma; os
// botões fabricam mais lotes ou sorteiam tudo de novo (troca a semente).

const tone = (k) => `var(--mv-tone-${k})`;
const INK = 'var(--ifm-color-emphasis-700)';
const GRID = 'var(--ifm-color-emphasis-200)';

const W = 460;
const POR_LINHA = 10;
const LADO = 32;
const VAO = 9;
const Y_LOTE = 10;

function fabricar(semente, i, n, p) {
  const s = criarSorteio(misturarSemente(semente, i));
  const pecas = [];
  for (let j = 0; j < n; j += 1) pecas.push(s.bernoulli(p));
  return pecas;
}

export default function BinomialLote({
  n = 20,
  p = 0.05,
  limite = 2,
  semente: sementeInicial = 14,
  maxBarra = 5,
  inicial = 100,
  explorer = 'binomial-lote',
  caption,
}) {
  const [semente, setSemente] = useState(sementeInicial);
  const [quantos, setQuantos] = useState(inicial);

  // contagens de defeituosas dos lotes 0, 1, ..., quantos - 1
  const contagens = useMemo(() => {
    const lista = [];
    for (let i = 0; i < quantos; i += 1) {
      lista.push(fabricar(semente, i, n, p).reduce((a, b) => a + b, 0));
    }
    return lista;
  }, [semente, quantos, n, p]);
  const ultimo = fabricar(semente, quantos - 1, n, p);
  const kUltimo = contagens[contagens.length - 1];
  const recusados = contagens.filter((k) => k >= limite).length;

  // ---- lote
  const linhas = Math.ceil(n / POR_LINHA);
  const largLote = POR_LINHA * LADO + (POR_LINHA - 1) * VAO;
  const xLote = (W - largLote) / 2;
  const fimLote = Y_LOTE + linhas * LADO + (linhas - 1) * VAO;

  // ---- frequências: 0, 1, ..., maxBarra - 1 e "maxBarra ou mais"
  const freq = Array(maxBarra + 1).fill(0);
  contagens.forEach((k) => {
    freq[Math.min(k, maxBarra)] += 1;
  });
  const HY0 = fimLote + 62; // topo do gráfico
  const HY1 = HY0 + 120; // eixo
  const PL = 60;
  const PR = 20;
  const yMax = 0.6;
  const Yf = (v) => HY1 - (Math.min(v, yMax) / yMax) * (HY1 - HY0);
  const larg = (W - PL - PR) / (maxBarra + 1);
  const Xc = (k) => PL + larg * (k + 0.5);
  const H = HY1 + 34;

  const lotesTex = quantos === 1 ? '1 \\text{ lote}' : `${numTex(quantos, 0)} \\text{ lotes}`;

  return (
    <div className={shared.wrapper} data-explorer={explorer}>
      <figure style={{margin: 0}}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          style={{display: 'block', width: '100%', maxWidth: `${W}px`, height: 'auto', margin: '0 auto'}}
          role="img"
          aria-label={`Último lote de ${n} peças, com ${kUltimo} defeituosas, e a frequência do número de defeituosas nos lotes já fabricados.`}
        >
          {ultimo.map((d, j) => {
            const col = j % POR_LINHA;
            const lin = Math.floor(j / POR_LINHA);
            const x = xLote + col * (LADO + VAO);
            const y = Y_LOTE + lin * (LADO + VAO);
            const c = tone(d ? 2 : 1);
            return (
              <g key={`p${j}`}>
                <rect x={x} y={y} width={LADO} height={LADO} rx={6} fill={c} fillOpacity={d ? 0.85 : 0.14} stroke={c} strokeWidth={1.8} />
                <circle cx={x + LADO / 2} cy={y + LADO / 2} r={6} fill="var(--mv-paper)" stroke={c} strokeWidth={1.4} />
                {d === 1 && (
                  <path
                    d={`M ${x + 6} ${y + 5} L ${x + 13} ${y + 13} L ${x + 10} ${y + 18} L ${x + 18} ${y + 27}`}
                    fill="none"
                    stroke="var(--mv-paper)"
                    strokeWidth={2}
                  />
                )}
              </g>
            );
          })}
          <SvgMath
            x={W / 2}
            y={fimLote + 18}
            math={`\\text{último lote: } ${kUltimo} \\text{ defeituosa${kUltimo === 1 ? '' : 's'}, } \\text{${kUltimo >= limite ? 'recusado' : 'aceito'}}`}
            fontSize={13.5}
            tone={kUltimo >= limite ? 2 : 1}
            space={W - 20}
          />

          {/* frequências */}
          {[0.2, 0.4, 0.6].map((v) => (
            <g key={`g${v}`}>
              <line x1={PL} x2={W - PR} y1={Yf(v)} y2={Yf(v)} stroke={GRID} strokeWidth={0.8} />
              <SvgMath x={PL - 6} y={Yf(v)} anchor="end" math={numTex(v, 1)} fontSize={11} space={44} />
            </g>
          ))}
          <line x1={PL} x2={PL} y1={HY0 - 4} y2={HY1} stroke={INK} />
          <line x1={PL} x2={W - PR} y1={HY1} y2={HY1} stroke={INK} />
          <SvgMath x={PL - 6} y={HY0 - 14} anchor="start" math="\text{fração dos lotes}" fontSize={11.5} space={160} />
          {freq.map((f, k) => {
            const fr = f / quantos;
            const rec = k >= limite;
            return (
              <g key={`f${k}`}>
                <rect
                  x={Xc(k) - larg * 0.32}
                  y={Yf(fr)}
                  width={larg * 0.64}
                  height={Math.max(0, HY1 - Yf(fr))}
                  fill={tone(rec ? 2 : 1)}
                  opacity={0.85}
                />
                <SvgMath x={Xc(k)} y={HY1 + 13} math={k === maxBarra ? `${k}+` : `${k}`} fontSize={11.5} space={50} />
              </g>
            );
          })}
          <SvgMath x={(PL + W - PR) / 2} y={HY1 + 28} math="\text{defeituosas no lote}" fontSize={11.5} space={200} />
        </svg>
        {caption && <figcaption className={shared.caption}>{caption}</figcaption>}
      </figure>
      <div className={shared.readout} aria-live="polite">
        <p className={shared.formula}>
          <Formula math={`\\text{fabricados: } ${lotesTex}`} />
        </p>
        <p className={shared.formula} style={{color: tone(2)}}>
          <Formula
            math={`\\text{recusados (${limite} ou mais defeituosas): } ${numTex(recusados, 0)},\\quad \\text{fração } \\frac{${numTex(recusados, 0)}}{${numTex(quantos, 0)}} ${
              Math.abs(recusados / quantos - Number((recusados / quantos).toFixed(3))) < 1e-12 ? '=' : '\\approx'
            } ${numTex(recusados / quantos, 3)}`}
          />
        </p>
      </div>
      <div className={shared.buttons}>
        <button type="button" onClick={() => setQuantos((q) => q + 1)}>
          Fabricar mais um lote
        </button>
        <button type="button" onClick={() => setQuantos((q) => q + 100)}>
          Fabricar mais 100 lotes
        </button>
        <button
          type="button"
          onClick={() => {
            setSemente((s) => s + 1);
            setQuantos(inicial);
          }}
        >
          Sortear tudo de novo
        </button>
      </div>
    </div>
  );
}
